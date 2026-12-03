import * as THREE from 'three';
import type { NpcProfile } from './types';
import { createContactShadowTexture } from './pbrTextures';

export interface LiveNpcRuntime {
  index: number;
  profile: NpcProfile;
  x: number;
  y: number;
  z: number;
  yaw: number;
  walkPhase: number;
  speedRatio: number;
  patrolAngle: number;
  lastGreetTime: number;
  dirty: boolean;
  actionType?: 'none' | 'kick' | 'dive_left' | 'dive_right' | 'celebrate' | 'ref_signal' | 'cheer';
  actionProgress?: number; // 0..1
  torsoPitch?: number;
  jumpOffset?: number;
}

/** Smooth beveled torso geometry shared across all 2,000+ instanced crowd characters */
function createCrowdTorsoGeo(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.16, -0.24);
  shape.quadraticCurveTo(-0.21, 0.0, -0.20, 0.21);
  shape.quadraticCurveTo(0, 0.26, 0.20, 0.21);
  shape.quadraticCurveTo(0.21, 0.0, 0.16, -0.24);
  shape.quadraticCurveTo(0, -0.27, -0.16, -0.24);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 1,
    curveSegments: 4,
  });
  geo.center();
  return geo;
}

/**
 * Ultra-fast InstancedMesh PBR crowd renderer for 2,000+ NPCs in just 9 GPU draw calls!
 * Tracks dirty index ranges per frame so only actually moved NPCs upload matrices to the GPU
 * (reducing PCIe buffer upload traffic by 10x–50x per frame!).
 */
export class InstancedCrowdRenderer {
  public readonly group = new THREE.Group();
  private readonly count: number;

  private readonly shadowMesh: THREE.InstancedMesh;
  private readonly leftLegMesh: THREE.InstancedMesh;
  private readonly rightLegMesh: THREE.InstancedMesh;
  private readonly torsoMesh: THREE.InstancedMesh;
  private readonly leftArmMesh: THREE.InstancedMesh;
  private readonly rightArmMesh: THREE.InstancedMesh;
  private readonly headMesh: THREE.InstancedMesh;
  private readonly hairMesh: THREE.InstancedMesh;
  private readonly detailMesh: THREE.InstancedMesh;
  private readonly allMeshes: THREE.InstancedMesh[];

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly ownedTextures: THREE.Texture[] = [];

  // Coalesced multi-range dirty tracking for minimal partial GPU matrix uploads
  private readonly dirtyIndices: number[] = [];
  private readonly dirtyFlags: Uint8Array;
  private readonly rangeStarts: number[] = [];
  private readonly rangeCounts: number[] = [];

  // Reusable zero-GC math scratch objects
  private readonly _mat = new THREE.Matrix4();
  private readonly _partMat = new THREE.Matrix4();
  private readonly _rootMat = new THREE.Matrix4();
  private readonly _pos = new THREE.Vector3();
  private readonly _quat = new THREE.Quaternion();
  private readonly _partQuat = new THREE.Quaternion();
  private readonly _scale = new THREE.Vector3(1, 1, 1);
  private readonly _euler = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly _color = new THREE.Color();

  constructor(
    npcs: NpcProfile[],
    pbrMaps?: { fabricNormal?: THREE.CanvasTexture; fabricRough?: THREE.CanvasTexture },
  ) {
    this.count = npcs.length;
    this.dirtyFlags = new Uint8Array(this.count);

    const shadowGeo = new THREE.PlaneGeometry(0.92, 0.92);
    shadowGeo.rotateX(-Math.PI / 2);

    const legGeo = new THREE.CapsuleGeometry(0.082, 0.58, 3, 6);
    legGeo.translate(0, -0.34, 0);

    const torsoGeo = createCrowdTorsoGeo();

    const armGeo = new THREE.CapsuleGeometry(0.058, 0.34, 3, 6);
    armGeo.translate(0, -0.22, 0);

    const headGeo = new THREE.SphereGeometry(0.145, 8, 6);
    headGeo.scale(0.94, 1.12, 0.98);

    const hairGeo = new THREE.SphereGeometry(0.154, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.45);
    hairGeo.scale(0.98, 1.04, 1.05);
    hairGeo.rotateX(-0.24);

    const detailGeo = new THREE.CapsuleGeometry(0.125, 0.14, 3, 6);
    detailGeo.scale(1.1, 1.0, 0.65);

    this.geometries.push(
      shadowGeo,
      legGeo,
      torsoGeo,
      armGeo,
      headGeo,
      hairGeo,
      detailGeo,
    );

    const shadowTex = createContactShadowTexture();
    this.ownedTextures.push(shadowTex);

    const shadowMat = new THREE.MeshStandardMaterial({
      map: shadowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.62,
      roughness: 1.0,
      metalness: 0.0,
      depthWrite: false,
    });
    const clothMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      normalMap: pbrMaps?.fabricNormal ?? null,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughnessMap: pbrMaps?.fabricRough ?? null,
      roughness: 0.82,
      metalness: 0.03,
    });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.58,
      metalness: 0.01,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.66,
      metalness: 0.08,
    });
    const detailMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.5,
      metalness: 0.25,
    });

    this.materials.push(shadowMat, clothMat, pantsMat, skinMat, hairMat, detailMat);

    // Grounded soft Gaussian contact shadow beneath every NPC replaces 14,000+ shadow-map passes!
    const makeInst = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
      const m = new THREE.InstancedMesh(geo, mat, this.count);
      m.frustumCulled = false;
      m.castShadow = false;
      m.receiveShadow = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.group.add(m);
      return m;
    };

    this.shadowMesh = makeInst(shadowGeo, shadowMat);
    this.leftLegMesh = makeInst(legGeo, pantsMat);
    this.rightLegMesh = makeInst(legGeo, pantsMat);
    this.torsoMesh = makeInst(torsoGeo, clothMat);
    this.leftArmMesh = makeInst(armGeo, clothMat);
    this.rightArmMesh = makeInst(armGeo, clothMat);
    this.headMesh = makeInst(headGeo, skinMat);
    this.hairMesh = makeInst(hairGeo, hairMat);
    this.detailMesh = makeInst(detailGeo, detailMat);

    this.allMeshes = [
      this.shadowMesh,
      this.leftLegMesh,
      this.rightLegMesh,
      this.torsoMesh,
      this.leftArmMesh,
      this.rightArmMesh,
      this.headMesh,
      this.hairMesh,
      this.detailMesh,
    ];

    // Assign per-instance unique colors for all characters
    for (let i = 0; i < this.count; i++) {
      const p = npcs[i];
      this.leftLegMesh.setColorAt(i, this._color.set(p.pantsColor));
      this.rightLegMesh.setColorAt(i, this._color.set(p.pantsColor));
      this.torsoMesh.setColorAt(i, this._color.set(p.shirtColor));
      this.leftArmMesh.setColorAt(i, this._color.set(p.shirtColor));
      this.rightArmMesh.setColorAt(i, this._color.set(p.shirtColor));
      this.headMesh.setColorAt(i, this._color.set(p.skinColor));
      this.hairMesh.setColorAt(i, this._color.set(p.hairColor));
      this.detailMesh.setColorAt(
        i,
        this._color.set(p.isStaff ? '#d4af37' : '#334155'),
      );
    }

    for (let m = 1; m < this.allMeshes.length; m++) {
      const mesh = this.allMeshes[m];
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  public updateNpcTransform(npc: LiveNpcRuntime, elapsedSec: number): void {
    const i = npc.index;
    if (this.dirtyFlags[i] === 0) {
      this.dirtyFlags[i] = 1;
      this.dirtyIndices.push(i);
    }

    const isSeated = Boolean(npc.profile.seated);
    const sitDrop = isSeated ? -0.34 : 0;
    const action = npc.actionType ?? 'none';
    const actP = npc.actionProgress ?? 0;
    const jumpY = npc.jumpOffset ?? 0;
    const sprintLean = isSeated ? 0 : (npc.torsoPitch ?? 0);

    // Goalkeeper horizontal dive roll around local Z axis!
    const isDive = action === 'dive_left' || action === 'dive_right';
    const diveRoll = isDive
      ? (action === 'dive_left' ? 1 : -1) * Math.sin(Math.min(1, actP) * Math.PI) * 1.18
      : 0;
    const diveY = isDive ? Math.sin(Math.min(1, actP) * Math.PI) * 0.34 : 0;

    // Root transform at ground (x, y, z) rotated by yaw (plus dive roll if goalkeeper diving!)
    const sinY = Math.sin(npc.yaw);
    const cosY = Math.cos(npc.yaw);
    if (isDive) {
      this._euler.set(0, npc.yaw, diveRoll);
      this._quat.setFromEuler(this._euler);
      this._pos.set(npc.x, npc.y + diveY, npc.z);
      this._rootMat.compose(this._pos, this._quat, this._scale);
    } else {
      const re = this._rootMat.elements;
      re[0] = cosY;  re[4] = 0; re[8] = sinY;  re[12] = npc.x;
      re[1] = 0;     re[5] = 1; re[9] = 0;     re[13] = npc.y + jumpY;
      re[2] = -sinY; re[6] = 0; re[10] = cosY; re[14] = npc.z;
      re[3] = 0;     re[7] = 0; re[11] = 0;    re[15] = 1;
    }

    // Soft Gaussian contact shadow grounded at floor (always flat on turf even during jumps/dives!)
    const se = this._mat.elements;
    se[0] = cosY;  se[4] = 0; se[8] = sinY;  se[12] = npc.x;
    se[1] = 0;     se[5] = 1; se[9] = 0;     se[13] = npc.y + 0.022;
    se[2] = -sinY; se[6] = 0; se[10] = cosY; se[14] = npc.z;
    se[3] = 0;     se[7] = 0; se[11] = 0;    se[15] = 1;
    this.shadowMesh.setMatrixAt(i, this._mat);

    const swing = isSeated ? 0 : Math.sin(npc.walkPhase) * 0.62 * npc.speedRatio;
    let legAngleL = isSeated ? -1.25 : swing;
    let legAngleR = isSeated ? -1.25 : -swing;
    let armAngleL = isSeated ? -0.45 + Math.sin(elapsedSec * 1.4 + i) * 0.06 : -swing * 0.85;
    let armAngleR = isSeated ? -0.45 + Math.cos(elapsedSec * 1.6 + i) * 0.08 : swing * 0.85;
    let armRollL = 0;
    let armRollR = 0;
    let bodyPitch = sprintLean;

    if (action === 'kick') {
      // Realistic football wind-up -> crisp forward kicking strike!
      const whip = actP < 0.35 ? -(actP / 0.35) * 0.95 : -0.95 + ((actP - 0.35) / 0.65) * 2.25;
      legAngleR = whip;
      legAngleL = -0.25;
      armAngleL = 0.85;
      armAngleR = -0.65;
      armRollL = -0.35;
      armRollR = 0.35;
      bodyPitch = -0.14 * Math.sin(actP * Math.PI);
    } else if (isDive) {
      // Goalkeeper outstretched full-extension diving save!
      legAngleL = -0.35;
      legAngleR = 0.25;
      armAngleL = -2.85;
      armAngleR = -2.85;
      armRollL = -0.18;
      armRollR = 0.18;
    } else if (action === 'celebrate') {
      // Goal scorer celebration leap with arms raised high in V!
      const cheerWave = Math.sin(elapsedSec * 11 + i) * 0.22;
      armAngleL = -2.65 + cheerWave;
      armAngleR = -2.65 - cheerWave;
      armRollL = -0.45;
      armRollR = 0.45;
      bodyPitch = -0.08;
    } else if (action === 'ref_signal') {
      // Referee signaling goal / restart with official raised arm!
      armAngleR = -2.45;
      armRollR = 0.22;
    } else if (action === 'cheer') {
      // Seated stadium & mini-grada spectators cheering a goal!
      const bounce = Math.sin(elapsedSec * 10 + i * 0.7) * 0.35;
      armAngleL = -2.5 + bounce;
      armAngleR = -2.5 - bounce;
      armRollL = -0.35;
      armRollR = 0.35;
    }

    const headYaw = Math.sin(elapsedSec * 0.9 + i * 0.37) * 0.14;

    // Left Leg
    this._euler.set(legAngleL, 0, 0);
    this._partQuat.setFromEuler(this._euler);
    this._pos.set(-0.11, 0.78 + sitDrop, isSeated ? 0.08 : 0);
    this._partMat.compose(this._pos, this._partQuat, this._scale);
    this._mat.multiplyMatrices(this._rootMat, this._partMat);
    this.leftLegMesh.setMatrixAt(i, this._mat);

    // Right Leg
    this._euler.set(legAngleR, 0, 0);
    this._partQuat.setFromEuler(this._euler);
    this._pos.set(0.11, 0.78 + sitDrop, isSeated ? 0.08 : 0);
    this._partMat.compose(this._pos, this._partQuat, this._scale);
    this._mat.multiplyMatrices(this._rootMat, this._partMat);
    this.rightLegMesh.setMatrixAt(i, this._mat);

    // Beveled Sculpted Torso (fast direct copy when upright, tilted when sprinting/kicking!)
    if (Math.abs(bodyPitch) > 0.01 || isDive) {
      this._euler.set(bodyPitch, 0, 0);
      this._partQuat.setFromEuler(this._euler);
      this._pos.set(0, 1.05 + sitDrop, bodyPitch * 0.12);
      this._partMat.compose(this._pos, this._partQuat, this._scale);
      this._mat.multiplyMatrices(this._rootMat, this._partMat);
    } else {
      this._mat.copy(this._rootMat);
      this._mat.elements[13] = npc.y + jumpY + 1.05 + sitDrop;
    }
    this.torsoMesh.setMatrixAt(i, this._mat);

    // Left Arm
    this._euler.set(armAngleL, 0, armRollL);
    this._partQuat.setFromEuler(this._euler);
    this._pos.set(-0.275, 1.26 + sitDrop, bodyPitch * 0.16);
    this._partMat.compose(this._pos, this._partQuat, this._scale);
    this._mat.multiplyMatrices(this._rootMat, this._partMat);
    this.leftArmMesh.setMatrixAt(i, this._mat);

    // Right Arm
    this._euler.set(armAngleR, 0, armRollR);
    this._partQuat.setFromEuler(this._euler);
    this._pos.set(0.275, 1.26 + sitDrop, bodyPitch * 0.16);
    this._partMat.compose(this._pos, this._partQuat, this._scale);
    this._mat.multiplyMatrices(this._rootMat, this._partMat);
    this.rightArmMesh.setMatrixAt(i, this._mat);

    // Organic Sculpted Head
    this._euler.set(0, headYaw, 0);
    this._partQuat.setFromEuler(this._euler);
    this._pos.set(0, 1.56 + sitDrop, bodyPitch * 0.22);
    this._partMat.compose(this._pos, this._partQuat, this._scale);
    this._mat.multiplyMatrices(this._rootMat, this._partMat);
    this.headMesh.setMatrixAt(i, this._mat);

    // Contoured Hair Crown Dome
    this._pos.set(0, 1.592 + sitDrop, -0.018 + bodyPitch * 0.22);
    this._partMat.compose(this._pos, this._partQuat, this._scale);
    this._mat.multiplyMatrices(this._rootMat, this._partMat);
    this.hairMesh.setMatrixAt(i, this._mat);

    // Rounded Backpack (students) or Glasses accent (staff)
    if (npc.profile.hasBackpack && !isSeated) {
      this._mat.copy(this._rootMat);
      this._mat.elements[12] = npc.x + sinY * -0.18;
      this._mat.elements[13] = npc.y + jumpY + 1.05 + sitDrop;
      this._mat.elements[14] = npc.z + cosY * -0.18;
      this.detailMesh.setMatrixAt(i, this._mat);
    } else if (npc.profile.hasGlasses) {
      this._scale.set(0.68, 0.14, 0.18);
      this._pos.set(0, 1.57 + sitDrop, 0.14);
      this._partMat.compose(this._pos, this._partQuat, this._scale);
      this._mat.multiplyMatrices(this._rootMat, this._partMat);
      this.detailMesh.setMatrixAt(i, this._mat);
      this._scale.set(1, 1, 1);
    } else {
      this._scale.set(0.0001, 0.0001, 0.0001);
      this._pos.set(0, -10, 0);
      this._partMat.compose(this._pos, this._partQuat, this._scale);
      this.detailMesh.setMatrixAt(i, this._partMat);
      this._scale.set(1, 1, 1);
    }
  }

  public commitUpdates(): void {
    const dirtyLen = this.dirtyIndices.length;
    if (dirtyLen === 0) return;

    // Sort dirty indices ascending and coalesce nearby runs (gap <= 12) into tight GPU buffer sub-uploads!
    if (dirtyLen > 1) {
      this.dirtyIndices.sort((a, b) => a - b);
    }

    this.rangeStarts.length = 0;
    this.rangeCounts.length = 0;

    let runStart = this.dirtyIndices[0];
    let runEnd = runStart;
    this.dirtyFlags[runStart] = 0;

    for (let k = 1; k < dirtyLen; k++) {
      const idx = this.dirtyIndices[k];
      this.dirtyFlags[idx] = 0;
      if (idx <= runEnd + 12) {
        runEnd = idx;
      } else {
        this.rangeStarts.push(runStart * 16);
        this.rangeCounts.push((runEnd - runStart + 1) * 16);
        runStart = idx;
        runEnd = idx;
      }
    }
    this.rangeStarts.push(runStart * 16);
    this.rangeCounts.push((runEnd - runStart + 1) * 16);
    this.dirtyIndices.length = 0;

    const numRanges = this.rangeStarts.length;
    for (let m = 0; m < this.allMeshes.length; m++) {
      const attr = this.allMeshes[m].instanceMatrix;
      attr.clearUpdateRanges();
      for (let r = 0; r < numRanges; r++) {
        attr.addUpdateRange(this.rangeStarts[r], this.rangeCounts[r]);
      }
      attr.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.ownedTextures.forEach((t) => t.dispose());
  }
}
