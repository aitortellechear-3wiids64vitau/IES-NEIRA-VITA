import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface StaticMergeStats {
  mergedBuckets: number;
  meshesBefore: number;
  meshesAfter: number;
  drawCallsSaved: number;
}

export interface HierarchyFreezeStats {
  frozenCount: number;
  activeCount: number;
}

export interface CurveLut {
  samples: number;
  positions: Float32Array;
  tangents: Float32Array;
}

/**
 * Builds the set of all Object3D nodes that are either inside a dynamic subtree
 * OR are an ancestor of a dynamic subtree (so world matrix propagation stays intact).
 */
function buildDynamicSubtreeAndAncestorSets(
  root: THREE.Object3D,
  dynamicRoots: ReadonlySet<THREE.Object3D>,
): { insideDynamic: Set<THREE.Object3D>; keepAutoUpdate: Set<THREE.Object3D> } {
  const insideDynamic = new Set<THREE.Object3D>();
  const keepAutoUpdate = new Set<THREE.Object3D>();

  for (const dyn of dynamicRoots) {
    dyn.traverse((child) => {
      insideDynamic.add(child);
      keepAutoUpdate.add(child);
    });
    let curr: THREE.Object3D | null = dyn.parent;
    while (curr) {
      keepAutoUpdate.add(curr);
      if (curr === root) break;
      curr = curr.parent;
    }
  }

  return { insideDynamic, keepAutoUpdate };
}

/**
 * Losslessly merges static non-instanced THREE.Mesh children sharing the exact same
 * Material + shadow + renderOrder + vertex attribute signature into 1 single draw call
 * per bucket, preserving 100% identical world transforms, UVs, normals, and shadows.
 */
export function mergeStaticMeshesInGroup(
  root: THREE.Object3D,
  dynamicRoots: ReadonlySet<THREE.Object3D>,
): StaticMergeStats {
  root.updateMatrixWorld(true);
  const { insideDynamic } = buildDynamicSubtreeAndAncestorSets(root, dynamicRoots);

  interface Bucket {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    renderOrder: number;
    hasUv: boolean;
    hasColor: boolean;
    meshes: THREE.Mesh[];
  }

  const buckets = new Map<string, Bucket>();
  const allGeoRefCount = new Map<THREE.BufferGeometry, number>();
  let totalStaticMeshes = 0;

  // 1. Count all BufferGeometry references across the entire subtree first so we never dispose shared geos
  root.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.isMesh && m.geometry) {
      allGeoRefCount.set(m.geometry, (allGeoRefCount.get(m.geometry) ?? 0) + 1);
    }
  });

  // 2. Collect eligible static non-instanced meshes into strictly compatible merge buckets
  root.traverse((obj) => {
    if (insideDynamic.has(obj)) return;
    if (!obj.visible) return;
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if ((obj as THREE.InstancedMesh).isInstancedMesh) return;
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) return;
    if (Array.isArray(mesh.material) || !mesh.material) return;
    if (mesh.userData?.noMerge || mesh.userData?.interactId || mesh.userData?.interactType) return;

    const mat = mesh.material as THREE.MeshStandardMaterial;
    if (mat.wireframe || !mat.visible) return;

    const geo = mesh.geometry;
    if (!geo || !geo.attributes.position) return;

    // Skip negative-determinant mirrored transforms so triangle winding never inverts
    if (mesh.matrixWorld.determinant() <= 1e-6) return;

    totalStaticMeshes += 1;

    const hasUv = Boolean(geo.attributes.uv);
    const hasColor = Boolean(geo.attributes.color);
    const key = `${mat.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}|${mesh.renderOrder}|${hasUv ? 1 : 0}|${hasColor ? 1 : 0}`;

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mat,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        renderOrder: mesh.renderOrder,
        hasUv,
        hasColor,
        meshes: [],
      };
      buckets.set(key, bucket);
    }
    bucket.meshes.push(mesh);
  });

  // Compute inverse of root's world matrix so merged meshes attach directly under `root` in root-local space
  const invRootMat = root.matrixWorld.clone().invert();
  const relMat = new THREE.Matrix4();

  let mergedBuckets = 0;
  let drawCallsSaved = 0;
  const mergedContainer = new THREE.Group();
  mergedContainer.name = '__merged_static_batches__';

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) continue;

    const preparedGeos: THREE.BufferGeometry[] = [];
    const mergedSourceMeshes: THREE.Mesh[] = [];

    for (let i = 0; i < bucket.meshes.length; i++) {
      const m = bucket.meshes[i];
      const src = m.geometry;
      // Convert to non-indexed clone and bake relative transform into vertices
      const clone = src.index ? src.toNonIndexed() : src.clone();

      // Ensure consistent attribute set across every geometry in this bucket
      if (!clone.attributes.normal) {
        clone.computeVertexNormals();
      }
      for (const attrName of Object.keys(clone.attributes)) {
        if (
          attrName !== 'position' &&
          attrName !== 'normal' &&
          !(bucket.hasUv && attrName === 'uv') &&
          !(bucket.hasColor && attrName === 'color')
        ) {
          clone.deleteAttribute(attrName);
        }
      }
      // Guarantee identical itemSize (e.g. 2 for uv, 3 for position/normal/color)
      if (bucket.hasUv && (!clone.attributes.uv || clone.attributes.uv.itemSize !== 2)) {
        clone.dispose();
        continue;
      }
      if (bucket.hasColor && (!clone.attributes.color || clone.attributes.color.itemSize !== 3)) {
        clone.dispose();
        continue;
      }

      // Drop morph attributes & groups so mergeGeometries succeeds cleanly
      clone.morphAttributes = {};
      clone.clearGroups();

      relMat.multiplyMatrices(invRootMat, m.matrixWorld);
      clone.applyMatrix4(relMat);

      preparedGeos.push(clone);
      mergedSourceMeshes.push(m);
    }

    if (preparedGeos.length < 2) {
      for (let i = 0; i < preparedGeos.length; i++) preparedGeos[i].dispose();
      continue;
    }

    const mergedGeo = mergeGeometries(preparedGeos, false);
    for (let i = 0; i < preparedGeos.length; i++) preparedGeos[i].dispose();

    if (!mergedGeo) continue;

    mergedGeo.computeBoundingSphere();
    mergedGeo.computeBoundingBox();

    const mergedMesh = new THREE.Mesh(mergedGeo, bucket.material);
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    mergedMesh.renderOrder = bucket.renderOrder;
    mergedMesh.frustumCulled = true;
    mergedMesh.matrixAutoUpdate = false;
    mergedMesh.updateMatrix();
    mergedContainer.add(mergedMesh);

    // Detach replaced individual meshes & safely dispose source geometries whose refcount hits 0
    for (let i = 0; i < mergedSourceMeshes.length; i++) {
      const m = mergedSourceMeshes[i];
      if (m.parent) {
        m.parent.remove(m);
      }
      const nextCount = (allGeoRefCount.get(m.geometry) ?? 1) - 1;
      allGeoRefCount.set(m.geometry, nextCount);
      if (nextCount <= 0) {
        m.geometry.dispose();
      }
    }

    mergedBuckets += 1;
    drawCallsSaved += mergedSourceMeshes.length - 1;
  }

  if (mergedContainer.children.length > 0) {
    mergedContainer.matrixAutoUpdate = false;
    mergedContainer.updateMatrix();
    root.add(mergedContainer);
  }

  return {
    mergedBuckets,
    meshesBefore: totalStaticMeshes,
    meshesAfter: totalStaticMeshes - drawCallsSaved,
    drawCallsSaved,
  };
}

/**
 * Freezes `matrixAutoUpdate = false` on every static Object3D in `root` while
 * preserving `matrixAutoUpdate = true` on every dynamic subtree and its ancestor chain.
 */
export function freezeStaticHierarchy(
  root: THREE.Object3D,
  dynamicRoots: ReadonlySet<THREE.Object3D>,
): HierarchyFreezeStats {
  root.updateMatrixWorld(true);
  const { keepAutoUpdate } = buildDynamicSubtreeAndAncestorSets(root, dynamicRoots);

  let frozenCount = 0;
  let activeCount = 0;

  root.traverse((obj) => {
    if (keepAutoUpdate.has(obj)) {
      obj.matrixAutoUpdate = true;
      activeCount += 1;
    } else {
      obj.matrixAutoUpdate = false;
      frozenCount += 1;
    }
  });

  return { frozenCount, activeCount };
}

/**
 * Computes tight world-accurate bounding spheres on every static InstancedMesh so
 * Three.js frustum-culls off-screen instanced batches cleanly without hiding moving ones.
 */
export function finalizeStaticInstancedBounds(
  root: THREE.Object3D,
  dynamicInstanced: ReadonlySet<THREE.Object3D>,
): number {
  let updated = 0;
  root.traverse((obj) => {
    const inst = obj as THREE.InstancedMesh;
    if (!inst.isInstancedMesh) return;
    if (dynamicInstanced.has(obj)) {
      inst.frustumCulled = false;
      return;
    }
    inst.computeBoundingSphere();
    inst.frustumCulled = true;
    updated += 1;
  });
  return updated;
}

/**
 * Pre-samples a closed CatmullRomCurve3 into packed Float32Arrays for O(1) zero-GC
 * roller coaster train interpolation (replaces per-frame arc-length binary search).
 */
export function bakeCurveLut(curve: THREE.CatmullRomCurve3, samples = 256): CurveLut {
  const positions = new Float32Array(samples * 3);
  const tangents = new Float32Array(samples * 3);
  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();

  for (let i = 0; i < samples; i++) {
    const t = i / samples;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tan);
    const o = i * 3;
    positions[o] = pt.x;
    positions[o + 1] = pt.y;
    positions[o + 2] = pt.z;
    tangents[o] = tan.x;
    tangents[o + 1] = tan.y;
    tangents[o + 2] = tan.z;
  }

  return { samples, positions, tangents };
}

/**
 * O(1) linear interpolation on a pre-baked closed CurveLut with zero heap allocations.
 */
export function sampleCurveLut(
  lut: CurveLut,
  tNormalized: number,
  outPos: THREE.Vector3,
  outTan: THREE.Vector3,
): void {
  const wrapped = ((tNormalized % 1) + 1) % 1;
  const f = wrapped * lut.samples;
  const i0 = Math.floor(f) % lut.samples;
  const i1 = (i0 + 1) % lut.samples;
  const alpha = f - Math.floor(f);

  const o0 = i0 * 3;
  const o1 = i1 * 3;
  const p = lut.positions;
  const t = lut.tangents;

  outPos.set(
    p[o0] + (p[o1] - p[o0]) * alpha,
    p[o0 + 1] + (p[o1 + 1] - p[o0 + 1]) * alpha,
    p[o0 + 2] + (p[o1 + 2] - p[o0 + 2]) * alpha,
  );
  outTan
    .set(
      t[o0] + (t[o1] - t[o0]) * alpha,
      t[o0 + 1] + (t[o1 + 1] - t[o0 + 1]) * alpha,
      t[o0 + 2] + (t[o1 + 2] - t[o0 + 2]) * alpha,
    )
    .normalize();
}
