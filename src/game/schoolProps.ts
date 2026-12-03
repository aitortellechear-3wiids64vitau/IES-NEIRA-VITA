import * as THREE from 'three';
import {
  createBlackboardTexture,
  createLiveStadiumScoreboard,
  createSignTexture,
  createStadiumBoardTexture,
  type LiveStadiumScoreboard,
  type SchoolTextureBundle,
} from './textures';
import { buildDetailedGiantGym } from './gymBuilder';
import {
  ALL_FLOORS,
  BASKETBALL_COURTS,
  CAMPUS_OUTDOOR_BOUNDS,
  COURTYARD_BOUNDS,
  ELEVATOR_SHAFT,
  FLOOR_HEIGHT,
  FOOTBALL_COURTS,
  MAIN_STADIUM,
  MEGA_OFFICE_BOUNDS,
  OFFICE_WAITING_SEATS,
  OLYMPIC_POOL,
  PRINCIPAL_DESK_POS,
  SHOW_PAVILION,
  SWIMMING_POOLS,
  TENNIS_COURTS,
  type ClassroomSpec,
} from './schoolLayout';

/**
 * 10x EXPANDED MEGA PRINCIPAL'S OFFICE (50m x 40m = 2,000 m²!)
 * Includes grand walnut desk on a raised dais, monumental bookshelves, red carpet aisle,
 * and 6 rows x 6 seats = 36 waiting-room chairs where students sit waiting to be attended!
 */
export function buildMegaPrincipalOffice(
  parent: THREE.Group,
  textures: SchoolTextureBundle,
): void {
  const g = new THREE.Group();
  const deskX = PRINCIPAL_DESK_POS.x;
  const deskZ = PRINCIPAL_DESK_POS.z;

  const offW = MEGA_OFFICE_BOUNDS.maxX - MEGA_OFFICE_BOUNDS.minX; // 50m
  const offD = MEGA_OFFICE_BOUNDS.maxZ - MEGA_OFFICE_BOUNDS.minZ; // 40m
  const offCX = (MEGA_OFFICE_BOUNDS.minX + MEGA_OFFICE_BOUNDS.maxX) / 2; // -27
  const offCZ = (MEGA_OFFICE_BOUNDS.minZ + MEGA_OFFICE_BOUNDS.maxZ) / 2; // -23.5

  // Floor slab & roof for the extended North section of the 10x Office (Z in [-43.5, -18])
  textures.officeParquet.repeat.set(14, 11);
  textures.parquetNormal.repeat.set(14, 11);
  textures.parquetRough.repeat.set(14, 11);
  const parquet = new THREE.Mesh(
    new THREE.PlaneGeometry(offW - 0.3, offD - 0.3),
    new THREE.MeshStandardMaterial({
      map: textures.officeParquet,
      normalMap: textures.parquetNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: textures.parquetRough,
      color: 0xffffff,
      roughness: 0.34,
      metalness: 0.06,
    }),
  );
  parquet.rotation.x = -Math.PI / 2;
  parquet.position.set(offCX, 0.025, offCZ);
  parquet.receiveShadow = true;
  g.add(parquet);

  // Extended office roof/ceiling slab over the grand hall wing (Z from -43.8 to -17.8)
  const officeCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(offW + 0.6, 0.35, 26.2),
    new THREE.MeshStandardMaterial({
      map: textures.ceilingTile,
      normalMap: textures.ceilingNormal,
      normalScale: new THREE.Vector2(0.4, 0.4),
      color: 0xffffff,
      roughness: 0.85,
    }),
  );
  officeCeiling.position.set(offCX, FLOOR_HEIGHT + 0.12, -30.75);
  g.add(officeCeiling);

  // Grand crimson woven velvet carpet running down the entire 35m central aisle!
  const redCarpet = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 35.5),
    new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      normalMap: textures.fabricNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: textures.fabricRough,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );
  redCarpet.rotation.x = -Math.PI / 2;
  redCarpet.position.set(deskX, 0.045, -22.0);
  redCarpet.receiveShadow = true;
  g.add(redCarpet);

  // Executive Walnut Desk (Beveled Lacquered Slab + Brushed Brass + Sculpted Lathe Banker's Lamp)
  const deskGroup = new THREE.Group();
  deskGroup.position.set(deskX, 0, deskZ);

  const walnutMat = new THREE.MeshStandardMaterial({
    map: textures.woodDesk,
    normalMap: textures.woodNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    color: 0xffffff,
    roughness: 0.24,
    metalness: 0.08,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    normalMap: textures.fabricNormal,
    normalScale: new THREE.Vector2(0.3, 0.3),
    roughness: 0.56,
    metalness: 0.04,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a84e,
    normalMap: textures.metalNormal,
    normalScale: new THREE.Vector2(0.22, 0.22),
    roughnessMap: textures.metalRough,
    metalnessMap: textures.metalMetalness,
    roughness: 0.22,
    metalness: 0.92,
  });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xfaf6ee, roughness: 0.85 });

  // Beveled sculpted executive desktop using ExtrudeGeometry
  const topShape = new THREE.Shape();
  topShape.moveTo(-1.76, -0.6);
  topShape.lineTo(1.76, -0.6);
  topShape.lineTo(1.76, 0.6);
  topShape.lineTo(-1.76, 0.6);
  topShape.closePath();
  const beveledTopGeo = new THREE.ExtrudeGeometry(topShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.035,
    bevelSegments: 3,
  });
  beveledTopGeo.rotateX(-Math.PI / 2);
  const deskTop = new THREE.Mesh(beveledTopGeo, walnutMat);
  deskTop.position.y = 0.78;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  const leftPed = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.78, 1.15), walnutMat);
  leftPed.position.set(-1.3, 0.39, 0);
  leftPed.castShadow = true;
  leftPed.receiveShadow = true;
  const rightPed = leftPed.clone();
  rightPed.position.x = 1.3;
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 0.1), walnutMat);
  frontPanel.position.set(0, 0.39, 0.48);
  frontPanel.castShadow = true;
  frontPanel.receiveShadow = true;
  // Brushed brass desk inlays
  const brassStrip = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.04, 0.03), brassMat);
  brassStrip.position.set(0, 0.7, 0.54);
  deskGroup.add(leftPed, rightPed, frontPanel, brassStrip);

  // Leather blotter, stack of partes, stamp & Sculpted Lathe Banker's Lamp
  const blotter = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.02, 0.68), leatherMat);
  blotter.position.set(0, 0.895, -0.05);
  blotter.receiveShadow = true;
  const paperStack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.4), paperMat);
  paperStack.position.set(-0.98, 0.925, 0.08);
  paperStack.castShadow = true;
  const stampBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.04, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.28, metalness: 0.1 }),
  );
  stampBase.position.set(0.95, 0.905, 0.1);
  // Turned brass banker's lamp base (LatheGeometry)
  const lampLathePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.15, 0.0),
    new THREE.Vector2(0.14, 0.03),
    new THREE.Vector2(0.09, 0.055),
    new THREE.Vector2(0.035, 0.08),
    new THREE.Vector2(0.022, 0.36),
    new THREE.Vector2(0.032, 0.39),
  ];
  const lampBase = new THREE.Mesh(new THREE.LatheGeometry(lampLathePts, 14), brassMat);
  lampBase.position.set(1.35, 0.885, -0.32);
  lampBase.castShadow = true;
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.165, 0.24, 12, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0x15803d,
      emissive: 0x22c55e,
      emissiveIntensity: 0.9,
      roughness: 0.16,
      metalness: 0.15,
      side: THREE.DoubleSide,
    }),
  );
  lampShade.rotation.z = Math.PI / 2;
  lampShade.position.set(1.3, 1.29, -0.32);
  const nameplate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.11, 0.09), brassMat);
  nameplate.position.set(0, 0.935, 0.52);
  deskGroup.add(blotter, paperStack, stampBase, lampBase, lampShade, nameplate);

  // Executive Chair behind desk
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.64), leatherMat);
  chairSeat.position.set(0, 0.5, -1.05);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.82, 0.14), leatherMat);
  chairBack.position.set(0, 0.95, -1.32);
  deskGroup.add(chairSeat, chairBack);
  g.add(deskGroup);

  // Giant Institutional Crest Plaque behind the Principal's Desk (Z = -43.2)
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 2.4, 0.12),
    new THREE.MeshStandardMaterial({
      map: textures.crestPlaque,
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.28,
    }),
  );
  plaque.position.set(deskX, 2.5, -43.15);
  g.add(plaque);

  // Grand Law/Education Library Bookshelves lining the North, West, and East walls (Instanced!)
  const shelfCoords: Array<[number, number, number]> = [
    [-46, -42.9, 0], [-39, -42.9, 0], [-15, -42.9, 0], [-8, -42.9, 0],
    [-51.3, -34, Math.PI / 2], [-51.3, -24, Math.PI / 2], [-51.3, -14, Math.PI / 2],
    [-2.7, -34, -Math.PI / 2], [-2.7, -24, -Math.PI / 2], [-2.7, -14, -Math.PI / 2],
  ];
  const shelfInst = new THREE.InstancedMesh(new THREE.BoxGeometry(5.2, 3.2, 0.6), walnutMat, shelfCoords.length);
  shelfInst.castShadow = false;
  shelfInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  shelfCoords.forEach(([sx, sz, rot], idx) => {
    dummy.position.set(sx, 1.6, sz);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    shelfInst.setMatrixAt(idx, dummy.matrix);
  });
  shelfInst.instanceMatrix.needsUpdate = true;
  g.add(shelfInst);

  // =========================================================================
  // 36 WAITING-ROOM SEATS IN NEAT ROWS INSIDE THE MEGA PRINCIPAL'S OFFICE!
  // (InstancedMesh -> 2 draw calls for all 36 seats!)
  // =========================================================================
  const waitSeatMat = new THREE.MeshStandardMaterial({
    color: 0x3b2618,
    normalMap: textures.woodNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.48,
  });
  const waitCushionMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    normalMap: textures.fabricNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughnessMap: textures.fabricRough,
    roughness: 0.82,
  });
  const seatBaseInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.76, 0.44, 0.62),
    waitSeatMat,
    OFFICE_WAITING_SEATS.length,
  );
  seatBaseInst.castShadow = false;
  seatBaseInst.receiveShadow = true;
  const seatBackInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.76, 0.62, 0.1),
    waitCushionMat,
    OFFICE_WAITING_SEATS.length,
  );
  seatBackInst.castShadow = false;
  seatBackInst.receiveShadow = true;
  OFFICE_WAITING_SEATS.forEach((seat, idx) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(seat.x, 0.22, seat.z + 0.04);
    dummy.updateMatrix();
    seatBaseInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(seat.x, 0.68, seat.z + 0.34);
    dummy.updateMatrix();
    seatBackInst.setMatrixAt(idx, dummy.matrix);
  });
  seatBaseInst.instanceMatrix.needsUpdate = true;
  seatBackInst.instanceMatrix.needsUpdate = true;
  g.add(seatBaseInst, seatBackInst);

  // Warm overhead ceiling light panels across the 10x Mega Office (subtle bloom emissive > 1.0)
  const officeLightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff3d6,
    emissiveIntensity: 1.32,
    roughness: 0.18,
  });
  const oLights: Array<[number, number]> = [];
  for (let ox = -44; ox <= -10; ox += 11) {
    for (let oz = -38; oz <= -10; oz += 11) {
      oLights.push([ox, oz]);
    }
  }
  const oLightInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.08, 0.9), officeLightMat, oLights.length);
  oLights.forEach(([ox, oz], idx) => {
    dummy.position.set(ox, FLOOR_HEIGHT - 0.14, oz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    oLightInst.setMatrixAt(idx, dummy.matrix);
  });
  oLightInst.instanceMatrix.needsUpdate = true;
  g.add(oLightInst);

  parent.add(g);
}

/**
 * Builds tiled Bathrooms (Baños / Aseos) on ALL 20 FLOORS via InstancedMesh!
 * Each bathroom has 4 toilet stalls, porcelain sinks, countertops, mirrors, and blue floor tiles.
 */
export function buildAllBathrooms(parent: THREE.Group): void {
  const g = new THREE.Group();
  const dummy = new THREE.Object3D();

  const tileFloorMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.35 });
  const stallMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 });
  const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.18 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.08, metalness: 0.9 });

  const floorCount = ALL_FLOORS.length;
  const floorTileInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(13.4, 14.0), tileFloorMat, floorCount);
  const stallWallInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 2.2, 2.6), stallMat, floorCount * 5);
  const stallDoorInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 2.05, 0.1), stallMat, floorCount * 4);
  const toiletInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.55, 0.65), porcelainMat, floorCount * 4);
  const sinkCounterInst = new THREE.InstancedMesh(new THREE.BoxGeometry(6.8, 0.85, 0.72), porcelainMat, floorCount);
  const mirrorInst = new THREE.InstancedMesh(new THREE.BoxGeometry(6.4, 1.15, 0.08), mirrorMat, floorCount);

  let sWallIdx = 0;
  let sDoorIdx = 0;
  let toiletIdx = 0;

  ALL_FLOORS.forEach((fl, idx) => {
    const fy = fl * FLOOR_HEIGHT;
    const cx = fl === 0 ? 45 : 40;

    // Blue bathroom tile floor
    dummy.position.set(cx, fy + 0.022, -10.75);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    floorTileInst.setMatrixAt(idx, dummy.matrix);

    // 4 Stalls along North wall (Z = -16.4)
    dummy.rotation.set(0, 0, 0);
    for (let s = 0; s < 5; s++) {
      dummy.position.set(cx - 4.4 + s * 2.2, fy + 1.1, -16.4);
      dummy.updateMatrix();
      stallWallInst.setMatrixAt(sWallIdx++, dummy.matrix);
    }
    for (let s = 0; s < 4; s++) {
      const sx = cx - 3.3 + s * 2.2;
      dummy.position.set(sx, fy + 1.05, -15.1);
      dummy.updateMatrix();
      stallDoorInst.setMatrixAt(sDoorIdx++, dummy.matrix);

      dummy.position.set(sx, fy + 0.28, -16.8);
      dummy.updateMatrix();
      toiletInst.setMatrixAt(toiletIdx++, dummy.matrix);
    }

    // Sink counter & mirror flush along the East wall (X = 52) leaving the bathroom center wide open!
    dummy.rotation.set(0, Math.PI / 2, 0);
    dummy.position.set(51.35, fy + 0.425, -10.5);
    dummy.updateMatrix();
    sinkCounterInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(51.68, fy + 1.72, -10.5);
    dummy.updateMatrix();
    mirrorInst.setMatrixAt(idx, dummy.matrix);
    dummy.rotation.set(0, 0, 0);
  });

  floorTileInst.instanceMatrix.needsUpdate = true;
  stallWallInst.instanceMatrix.needsUpdate = true;
  stallDoorInst.instanceMatrix.needsUpdate = true;
  toiletInst.instanceMatrix.needsUpdate = true;
  sinkCounterInst.instanceMatrix.needsUpdate = true;
  mirrorInst.instanceMatrix.needsUpdate = true;

  g.add(floorTileInst, stallWallInst, stallDoorInst, toiletInst, sinkCounterInst, mirrorInst);
  parent.add(g);
}

/**
 * Builds ALL 156 CLASSROOMS (1º ESO A..Z through 2º Bach A..Z) across 20 floors
 * using InstancedMesh so 936 desks + 936 chairs + 156 teacher desks + 156 blackboards
 * render in ONLY ~12 GPU draw calls!
 */
export function buildAll156Classrooms(
  parent: THREE.Group,
  specs: ClassroomSpec[],
  maxAnisotropy: number,
): THREE.CanvasTexture[] {
  const createdTextures: THREE.CanvasTexture[] = [];
  const g = new THREE.Group();
  const dummy = new THREE.Object3D();

  const woodMat = new THREE.MeshStandardMaterial({ color: 0xc2935b, roughness: 0.55 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.45 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.7 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.72 });

  // 6 shared high-res course chalkboards (one per course level 1º ESO .. 2º Bach -> 6 instanced meshes!)
  const courseList = ['1º ESO', '2º ESO', '3º ESO', '4º ESO', '1º Bach', '2º Bach'];
  const boardInfos: Record<string, string[]> = {
    '1º ESO': ['Bienvenidos a 1º ESO (Grupos A–Z)', 'Lengua, Matemáticas e Inglés', 'Respetad las normas del centro'],
    '2º ESO': ['2º ESO · Siglo de Oro y Álgebra', 'Ecuaciones y análisis sintáctico', 'Prohibido usar móvil en clase'],
    '3º ESO': ['3º ESO · Física, Biología y Tecnología', 'F = m · a · La célula eucariota', 'Trabajo en grupo para el viernes'],
    '4º ESO': ['4º ESO · Filosofía, Economía e Informática', 'Pensamiento crítico y algoritmos', 'Orientación hacia Bachillerato'],
    '1º Bach': ['1º BACHILLERATO (Grupos A–Z)', 'Derivadas, Historia Contemporánea', 'Simulacro de parcial este jueves'],
    '2º Bach': ['2º BACHILLERATO · SELECTIVIDAD EBAU', 'Repaso intensivo de todas las materias', '¡Mucho ánimo, promoción 2026!'],
  };

  const totalStations = specs.length * 6; // 156 * 6 = 936 stations!
  const deskTopInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.07, 0.66), woodMat, totalStations);
  const deskFrameInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.36, 0.68, 0.54), metalMat, totalStations);
  const chairInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), seatMat, totalStations);
  const teacherDeskInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.75, 0.76, 0.8), darkWoodMat, specs.length);
  const boardFrameInst = new THREE.InstancedMesh(new THREE.BoxGeometry(4.4, 1.75, 0.08), darkWoodMat, specs.length);

  // Per-course InstancedMesh for chalkboard faces (6 draw calls for all 156 boards!)
  const boardFaceGeo = new THREE.PlaneGeometry(4.18, 1.54);
  const courseBoardInsts = new Map<string, { mesh: THREE.InstancedMesh; cursor: number }>();
  for (const c of courseList) {
    const tex = createBlackboardTexture(`${c.toUpperCase()} · IES ADRIAN NEIRA`, boardInfos[c], maxAnisotropy);
    createdTextures.push(tex);
    const count = specs.filter((s) => s.course === c).length;
    const inst = new THREE.InstancedMesh(
      boardFaceGeo,
      new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: 0.85 }),
      Math.max(1, count),
    );
    courseBoardInsts.set(c, { mesh: inst, cursor: 0 });
    g.add(inst);
  }

  let stationIdx = 0;

  specs.forEach((spec, specIdx) => {
    const fy = spec.floor * FLOOR_HEIGHT;

    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);

    // Blackboard frame + face
    dummy.position.set(spec.centerX, fy + 1.95, -17.74);
    dummy.updateMatrix();
    boardFrameInst.setMatrixAt(specIdx, dummy.matrix);

    const bEntry = courseBoardInsts.get(spec.course);
    if (bEntry) {
      dummy.position.set(spec.centerX, fy + 1.95, -17.68);
      dummy.updateMatrix();
      bEntry.mesh.setMatrixAt(bEntry.cursor++, dummy.matrix);
    }

    // Teacher's desk
    dummy.position.set(spec.centerX - 1.9, fy + 0.38, -15.4);
    dummy.updateMatrix();
    teacherDeskInst.setMatrixAt(specIdx, dummy.matrix);

    // 6 Student desks & chairs aligned exactly to the 6 seated students in schoolLayout.ts!
    for (let s = 0; s < 6; s++) {
      const row = Math.floor(s / 3);
      const col = s % 3;
      const sx = spec.centerX - 2.8 + col * 2.8;
      const sz = -11.8 + row * 2.7;

      dummy.position.set(sx, fy + 0.74, sz - 0.44);
      dummy.updateMatrix();
      deskTopInst.setMatrixAt(stationIdx, dummy.matrix);

      dummy.position.set(sx, fy + 0.34, sz - 0.44);
      dummy.updateMatrix();
      deskFrameInst.setMatrixAt(stationIdx, dummy.matrix);

      dummy.position.set(sx, fy + 0.22, sz + 0.04);
      dummy.updateMatrix();
      chairInst.setMatrixAt(stationIdx, dummy.matrix);

      stationIdx++;
    }
  });

  deskTopInst.instanceMatrix.needsUpdate = true;
  deskFrameInst.instanceMatrix.needsUpdate = true;
  chairInst.instanceMatrix.needsUpdate = true;
  teacherDeskInst.instanceMatrix.needsUpdate = true;
  boardFrameInst.instanceMatrix.needsUpdate = true;
  courseBoardInsts.forEach((entry) => {
    entry.mesh.instanceMatrix.needsUpdate = true;
  });

  g.add(deskTopInst, deskFrameInst, chairInst, teacherDeskInst, boardFrameInst);
  parent.add(g);
  return createdTextures;
}

export function buildTeachersLounge(parent: THREE.Group): void {
  const g = new THREE.Group();
  g.position.set(-40, 0, 7.8);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78492a, roughness: 0.45 });
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.86 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.85 });

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.1, 1.8), woodMat);
  tableTop.position.set(0, 0.78, 0);
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.74, 1.1), woodMat);
  tableBase.position.set(0, 0.37, 0);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.92, 0.8), woodMat);
  counter.position.set(-8.5, 0.46, 2.8);
  const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.56, 0.5), metalMat);
  espresso.position.set(-8.5, 1.2, 2.8);
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.82, 0.95), sofaMat);
  sofa.position.set(7.5, 0.41, 3.0);

  g.add(tableTop, tableBase, counter, espresso, sofa);
  parent.add(g);
}

export function buildCafeteria(parent: THREE.Group, textures: SchoolTextureBundle): void {
  const g = new THREE.Group();
  const counterWood = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.48 });
  const marbleTop = new THREE.MeshStandardMaterial({ color: 0xf1ece3, roughness: 0.25 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.75 });
  const stoolMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5 });

  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.98, 5.8), counterWood);
  counterBase.position.set(-24.3, 0.49, 7.6);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 6.0), marbleTop);
  counterTop.position.set(-24.3, 1.02, 7.6);
  const menuBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 1.85),
    new THREE.MeshStandardMaterial({ map: textures.cafeteriaMenu, color: 0xffffff, roughness: 0.8 }),
  );
  menuBoard.rotation.y = Math.PI / 2;
  menuBoard.position.set(-27.72, 2.35, 7.6);
  g.add(counterBase, counterTop, menuBoard);

  for (const tx of [-19.5, -15.0, -12.0]) {
    for (const tz of [6.0, 9.4]) {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.07, 12), marbleTop);
      top.position.set(tx, 0.78, tz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.25, 0.76, 8), metalMat);
      pole.position.set(tx, 0.38, tz);
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.48, 8), stoolMat);
      stool.position.set(tx + 0.9, 0.24, tz);
      g.add(top, pole, stool);
    }
  }
  parent.add(g);
}

export function buildComedor(parent: THREE.Group, textures: SchoolTextureBundle): void {
  const g = new THREE.Group();
  const tableTopMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.35 });
  const benchMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.28, metalness: 0.8 });

  for (const tx of [15.5, 24.5]) {
    for (const tz of [6.0, 9.4]) {
      const top = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 1.15), tableTopMat);
      top.position.set(tx, 0.76, tz);
      const bench1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 0.36), benchMat);
      bench1.position.set(tx, 0.44, tz - 0.88);
      const bench2 = bench1.clone();
      bench2.position.z = tz + 0.88;
      g.add(top, bench1, bench2);
    }
  }

  const serving = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.96, 6.2), metalMat);
  serving.position.set(31.1, 0.48, 7.6);
  const menu = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 1.85),
    new THREE.MeshStandardMaterial({ map: textures.comedorMenu, color: 0xffffff, roughness: 0.75 }),
  );
  menu.rotation.y = -Math.PI / 2;
  menu.position.set(31.72, 2.35, 7.6);
  g.add(serving, menu);
  parent.add(g);
}

export interface MegaSportsCampusRig {
  stadiumBall: THREE.Group;
  stadiumBallShadow: THREE.Mesh;
  liveScoreboard: LiveStadiumScoreboard;
  soccerBallsInst: THREE.InstancedMesh;
  soccerBallShadowsInst: THREE.InstancedMesh;
  basketballsInst: THREE.InstancedMesh;
  tennisBallsInst: THREE.InstancedMesh;
  pavilionSpotlights: THREE.Mesh[];
  extraTextures: THREE.CanvasTexture[];
}

/**
 * Builds the COLOSSAL 520m x 408m outdoor sports campus:
 * - Gran Estadio Principal (pro pitch + 4 multi-tier grandstands + 4 floodlight masts + scoreboard)
 * - Pabellón de Espectáculos (covered concert/show hall + glowing stage + screen + audience rows)
 * - 50 Pistas de Fútbol + 50 Mini-Gradas + 100 Porterías + 50 Balones (ALL InstancedMesh!)
 * - 35 Pistas de Baloncesto + 70 Canastas + 35 Balones (ALL InstancedMesh!)
 * - 45 Pistas de Tenis + 45 Redes + 45 Pelotas (ALL InstancedMesh!)
 */
export function buildMegaSportsCampus(
  parent: THREE.Group,
  textures: SchoolTextureBundle,
  maxAnisotropy: number,
): MegaSportsCampusRig {
  const g = new THREE.Group();
  const dummy = new THREE.Object3D();
  const extraTextures: THREE.CanvasTexture[] = [];

  // Massive outer green horizon (4,200m x 4,200m) for crystal-clear fog-free panoramic views!
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(4200, 4200),
    new THREE.MeshStandardMaterial({ color: 0x4b773c, roughness: 0.96, metalness: 0.0 }),
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.set(140, -0.1, 30);
  outerGround.receiveShadow = true;
  g.add(outerGround);

  // Giant paved sports campus plaza spanning West Pools (-260) all the way past the 10x Giant Gym (+545)!
  const pavingMinX = COURTYARD_BOUNDS.minX;
  const pavingMaxX = CAMPUS_OUTDOOR_BOUNDS.maxX - 4;
  const cw = pavingMaxX - pavingMinX;
  const cd = COURTYARD_BOUNDS.maxZ - COURTYARD_BOUNDS.minZ;
  const cCX = (pavingMinX + pavingMaxX) / 2;
  const cCZ = (COURTYARD_BOUNDS.minZ + COURTYARD_BOUNDS.maxZ) / 2;
  textures.courtyardPaving.repeat.set(96, 52);
  textures.pavingNormal.repeat.set(96, 52);
  const paving = new THREE.Mesh(
    new THREE.PlaneGeometry(cw, cd),
    new THREE.MeshStandardMaterial({
      map: textures.courtyardPaving,
      normalMap: textures.pavingNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      color: 0xffffff,
      roughness: 0.84,
      metalness: 0.02,
    }),
  );
  paving.rotation.x = -Math.PI / 2;
  paving.position.set(cCX, 0.0, cCZ);
  paving.receiveShadow = true;
  g.add(paving);

  const whitePostMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.48 });
  const netMat = new THREE.MeshStandardMaterial({
    map: textures.goalNetMap,
    color: 0xffffff,
    transparent: true,
    opacity: 0.88,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
    roughness: 0.85,
    depthWrite: false,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82 });
  const seatRedMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.78 });
  const flagPoleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.25 });
  const flagClothMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x7c2d12,
    emissiveIntensity: 0.2,
    side: THREE.DoubleSide,
    roughness: 0.72,
  });
  const dugoutGlassMat = new THREE.MeshStandardMaterial({
    color: 0xbfe7ff,
    roughness: 0.1,
    metalness: 0.25,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const soccerBallMat = new THREE.MeshStandardMaterial({
    map: textures.soccerBallMap,
    color: 0xffffff,
    roughness: 0.38,
    metalness: 0.06,
  });
  const ballShadowMat = new THREE.MeshStandardMaterial({
    map: textures.contactShadow,
    color: 0xffffff,
    transparent: true,
    opacity: 0.68,
    roughness: 1.0,
    metalness: 0.0,
    depthWrite: false,
  });

  // =========================================================================
  // A. GRAN ESTADIO PRINCIPAL (Pro Stadium: FIFA Turf, 3D Box Goals, Dugouts, LED Boards, Live Jumbotron!)
  // =========================================================================
  // Outer manicured green apron around stadium touchlines
  const stApron = new THREE.Mesh(
    new THREE.PlaneGeometry(MAIN_STADIUM.pitchHalfWidth * 2 + 7.2, MAIN_STADIUM.pitchHalfDepth * 2 + 7.2),
    new THREE.MeshStandardMaterial({ color: 0x265c2b, roughness: 0.88 }),
  );
  stApron.rotation.x = -Math.PI / 2;
  stApron.position.set(MAIN_STADIUM.centerX, 0.02, MAIN_STADIUM.centerZ);
  g.add(stApron);

  const stPitch = new THREE.Mesh(
    new THREE.PlaneGeometry(MAIN_STADIUM.pitchHalfWidth * 2, MAIN_STADIUM.pitchHalfDepth * 2),
    new THREE.MeshStandardMaterial({
      map: textures.grassPitch,
      normalMap: textures.turfNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );
  stPitch.rotation.x = -Math.PI / 2;
  stPitch.position.set(MAIN_STADIUM.centerX, 0.045, MAIN_STADIUM.centerZ);
  stPitch.receiveShadow = true;
  g.add(stPitch);

  // 4 Multi-tier Grandstands batched into 2 InstancedMeshes (12 boxes -> 2 draw calls!)
  const stUnitBox = new THREE.BoxGeometry(1, 1, 1);
  const stConcItems: Array<[number, number, number, number, number, number]> = [];
  const stRedItems: Array<[number, number, number, number, number, number]> = [];
  for (let tier = 0; tier < 3; tier++) {
    const h = 1.0 + tier * 1.15;
    const dZ = MAIN_STADIUM.pitchHalfDepth + 3.8 + tier * 1.8;
    const dX = MAIN_STADIUM.pitchHalfWidth + 3.8 + tier * 1.8;
    const targetArr = tier % 2 === 0 ? stConcItems : stRedItems;
    for (const side of [-1, 1]) {
      targetArr.push([MAIN_STADIUM.centerX, h / 2, MAIN_STADIUM.centerZ + side * dZ, 58 + tier * 3, h, 1.75]);
      targetArr.push([MAIN_STADIUM.centerX + side * dX, h / 2, MAIN_STADIUM.centerZ, 1.75, h, 36 + tier * 3]);
    }
  }
  const buildStBatch = (items: typeof stConcItems, mat: THREE.Material) => {
    const inst = new THREE.InstancedMesh(stUnitBox, mat, items.length);
    items.forEach(([x, y, z, sx, sy, sz], i) => {
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(x, y, z);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    g.add(inst);
  };
  buildStBatch(stConcItems, concreteMat);
  buildStBatch(stRedItems, seatRedMat);

  // Perimeter Stadium LED Advertising Boards along sidelines & endlines (leaving goalmouth clear!)
  const adBoardTex = createStadiumBoardTexture(maxAnisotropy);
  extraTextures.push(adBoardTex);
  const adBoardMat = new THREE.MeshStandardMaterial({
    map: adBoardTex,
    color: 0xffffff,
    emissive: 0x1e293b,
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });
  for (const side of [-1, 1]) {
    // North & South long LED ribbons
    const longBoard = new THREE.Mesh(new THREE.BoxGeometry(58, 0.92, 0.22), adBoardMat);
    longBoard.position.set(MAIN_STADIUM.centerX, 0.46, MAIN_STADIUM.centerZ + side * (MAIN_STADIUM.pitchHalfDepth + 2.2));
    g.add(longBoard);
    // East & West split boards flanking behind goals
    for (const zSide of [-1, 1]) {
      const endBoard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.92, 13.5), adBoardMat);
      endBoard.position.set(
        MAIN_STADIUM.centerX + side * (MAIN_STADIUM.pitchHalfWidth + 2.55),
        0.46,
        MAIN_STADIUM.centerZ + zSide * 11.4,
      );
      g.add(endBoard);
    }
  }

  // Pro 3D Stadium Box Goals (posts, crossbar, rear stanchions, ground frame & full 4-sided diamond mesh nets!)
  const stGoalH = 2.75;
  const stGoalW = 6.6;
  const stGoalD = 2.05;
  for (const side of [-1, 1]) {
    const gx = MAIN_STADIUM.centerX + side * (MAIN_STADIUM.pitchHalfWidth - 0.1);
    const backX = gx + side * stGoalD;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, stGoalW + 0.16, 10), whitePostMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(gx, stGoalH, MAIN_STADIUM.centerZ);

    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, stGoalH, 10), whitePostMat);
    p1.position.set(gx, stGoalH / 2, MAIN_STADIUM.centerZ - stGoalW / 2);
    const p2 = p1.clone();
    p2.position.z = MAIN_STADIUM.centerZ + stGoalW / 2;

    // Rear support stanchions + top & bottom depth bars
    const rp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, stGoalH - 0.15, 8), whitePostMat);
    rp1.position.set(backX, (stGoalH - 0.15) / 2, MAIN_STADIUM.centerZ - stGoalW / 2);
    const rp2 = rp1.clone();
    rp2.position.z = MAIN_STADIUM.centerZ + stGoalW / 2;

    const rBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, stGoalW, 8), whitePostMat);
    rBar.rotation.x = Math.PI / 2;
    rBar.position.set(backX, stGoalH - 0.15, MAIN_STADIUM.centerZ);

    const gBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, stGoalW, 8), whitePostMat);
    gBar.rotation.x = Math.PI / 2;
    gBar.position.set(backX, 0.07, MAIN_STADIUM.centerZ);

    for (const zS of [-1, 1]) {
      const topSide = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, stGoalD, 8), whitePostMat);
      topSide.rotation.z = Math.PI / 2;
      topSide.position.set(gx + side * (stGoalD / 2), stGoalH - 0.07, MAIN_STADIUM.centerZ + zS * (stGoalW / 2));
      const botSide = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, stGoalD, 8), whitePostMat);
      botSide.rotation.z = Math.PI / 2;
      botSide.position.set(gx + side * (stGoalD / 2), 0.07, MAIN_STADIUM.centerZ + zS * (stGoalW / 2));
      // Side net panel
      const sideNet = new THREE.Mesh(new THREE.PlaneGeometry(stGoalD, stGoalH), netMat);
      sideNet.position.set(gx + side * (stGoalD / 2), stGoalH / 2, MAIN_STADIUM.centerZ + zS * (stGoalW / 2));
      g.add(topSide, botSide, sideNet);
    }

    // Back net & Top roof net
    const backNet = new THREE.Mesh(new THREE.PlaneGeometry(stGoalW, stGoalH), netMat);
    backNet.rotation.y = Math.PI / 2;
    backNet.position.set(backX, stGoalH / 2, MAIN_STADIUM.centerZ);
    const topNet = new THREE.Mesh(new THREE.PlaneGeometry(stGoalD, stGoalW), netMat);
    topNet.rotation.x = -Math.PI / 2;
    topNet.position.set(gx + side * (stGoalD / 2), stGoalH - 0.06, MAIN_STADIUM.centerZ);

    g.add(bar, p1, p2, rp1, rp2, rBar, gBar, backNet, topNet);
  }

  // 4 Pro Corner Flags on Main Stadium
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx = MAIN_STADIUM.centerX + sx * (MAIN_STADIUM.pitchHalfWidth - 0.25);
      const fz = MAIN_STADIUM.centerZ + sz * (MAIN_STADIUM.pitchHalfDepth - 0.25);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.55, 6), flagPoleMat);
      pole.position.set(fx, 0.775, fz);
      const pennant = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), flagClothMat);
      pennant.position.set(fx - sx * 0.24, 1.36, fz);
      g.add(pole, pennant);
    }
  }

  // 2 Pro Technical Team Dugouts (Red & Blue covered substitute benches on North touchline!)
  const blueBenchMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
  for (const [side, seatMat] of [[-1, seatRedMat], [1, blueBenchMat]] as const) {
    const dx = MAIN_STADIUM.centerX + side * 8.5;
    const dz = MAIN_STADIUM.centerZ - MAIN_STADIUM.pitchHalfDepth - 1.35;
    const shelterFrame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 1.65), darkMetalMat);
    shelterFrame.position.set(dx, 2.25, dz);
    const shelterBack = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.2, 0.1), dugoutGlassMat);
    shelterBack.position.set(dx, 1.12, dz - 0.78);
    const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 0.65), seatMat);
    benchSeat.position.set(dx, 0.45, dz - 0.2);
    for (const px of [-3.45, 0, 3.45]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.25, 0.12), darkMetalMat);
      post.position.set(dx + px, 1.125, dz - 0.75);
      g.add(post);
    }
    g.add(shelterFrame, shelterBack, benchSeat);
  }

  // 4 Pro Multi-Head Stadium Floodlight Towers
  const floodLampMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff8dc,
    emissiveIntensity: 1.5,
  });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tx = MAIN_STADIUM.centerX + sx * 38;
      const tz = MAIN_STADIUM.centerZ + sz * 26;
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.62, 22, 10), darkMetalMat);
      tower.position.set(tx, 11, tz);
      const crossArm = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.42, 0.52), darkMetalMat);
      crossArm.position.set(tx, 21.8, tz);
      const headBack = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.2, 0.45), darkMetalMat);
      headBack.position.set(tx, 22.8, tz);
      const lampBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.8, 0.52), floodLampMat);
      lampBar.position.set(tx, 22.8, tz);
      g.add(tower, crossArm, headBack, lampBar);
    }
  }

  // Live Updating Giant 3D Stadium LED Jumbotron Scoreboard!
  const liveScoreboard = createLiveStadiumScoreboard(maxAnisotropy);
  extraTextures.push(liveScoreboard.texture);
  const scoreboardCabinet = new THREE.Mesh(new THREE.BoxGeometry(16.6, 5.6, 0.65), darkMetalMat);
  scoreboardCabinet.position.set(MAIN_STADIUM.centerX, 8.8, MAIN_STADIUM.centerZ + 29.8);
  const scoreboardMat = new THREE.MeshStandardMaterial({
    map: liveScoreboard.texture,
    color: 0xffffff,
    emissive: 0x222222,
    emissiveMap: liveScoreboard.texture,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const scoreboardFaceGeo = new THREE.PlaneGeometry(16.0, 5.15);
  const scoreboardFace = new THREE.Mesh(scoreboardFaceGeo, scoreboardMat);
  scoreboardFace.position.set(MAIN_STADIUM.centerX, 8.8, MAIN_STADIUM.centerZ + 29.42);
  scoreboardFace.rotation.y = Math.PI;
  const scoreboardBackFace = new THREE.Mesh(scoreboardFaceGeo, scoreboardMat);
  scoreboardBackFace.position.set(MAIN_STADIUM.centerX, 8.8, MAIN_STADIUM.centerZ + 30.18);
  for (const legX of [-6.2, 6.2]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 7.0, 8), darkMetalMat);
    leg.position.set(MAIN_STADIUM.centerX + legX, 3.5, MAIN_STADIUM.centerZ + 29.8);
    g.add(leg);
  }
  g.add(scoreboardCabinet, scoreboardFace, scoreboardBackFace);

  // Championship Paneled Stadium Match Ball + Soft Grounded Contact Shadow Disc!
  const stadiumBall = new THREE.Group();
  const stBallMesh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), soccerBallMat);
  stadiumBall.add(stBallMesh);
  stadiumBall.position.set(MAIN_STADIUM.centerX, 0.34, MAIN_STADIUM.centerZ);
  g.add(stadiumBall);

  const stBallShadowGeo = new THREE.PlaneGeometry(1.1, 1.1);
  stBallShadowGeo.rotateX(-Math.PI / 2);
  const stadiumBallShadow = new THREE.Mesh(stBallShadowGeo, ballShadowMat);
  stadiumBallShadow.position.set(MAIN_STADIUM.centerX, 0.06, MAIN_STADIUM.centerZ);
  g.add(stadiumBallShadow);

  // =========================================================================
  // B. PABELLÓN DE ESPECTÁCULOS (Covered Concert & Show Arena!)
  // =========================================================================
  const pavGroup = new THREE.Group();
  pavGroup.position.set(SHOW_PAVILION.centerX, 0, SHOW_PAVILION.centerZ);

  const pavFloor = new THREE.Mesh(
    new THREE.BoxGeometry(54, 0.16, 42),
    new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.5 }),
  );
  pavFloor.position.y = 0.08;
  pavGroup.add(pavFloor);

  // Illuminated Concert Stage at North end of Pavilion
  const stage = new THREE.Mesh(
    new THREE.BoxGeometry(26, 1.25, 10),
    new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.35, metalness: 0.3 }),
  );
  stage.position.set(0, 0.625, -14.5);
  pavGroup.add(stage);

  // Vibrant Concert Screen Banner behind Stage
  const showBannerTex = createSignTexture(
    'PABELLÓN DE ESPECTÁCULOS',
    'CONCIERTOS · TEATRO · IES ADRIAN NEIRA',
    '#be185d',
    maxAnisotropy,
  );
  extraTextures.push(showBannerTex);
  const showScreen = new THREE.Mesh(
    new THREE.BoxGeometry(20, 6.2, 0.35),
    new THREE.MeshStandardMaterial({
      map: showBannerTex,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.35,
      color: 0xffffff,
    }),
  );
  showScreen.position.set(0, 5.2, -19.2);
  pavGroup.add(showScreen);

  // Iconic Arched Roof Pillars + Overhead Canopy (Open on South so you can walk right in!)
  const archMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.4, metalness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.65 });
  const pavRoof = new THREE.Mesh(new THREE.BoxGeometry(55, 0.6, 43), roofMat);
  pavRoof.position.set(0, 12.6, 0);
  pavGroup.add(pavRoof);

  for (const px of [-26, 26]) {
    for (const pz of [-19, -7, 5, 17]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, 12.6, 0.9), archMat);
      col.position.set(px, 6.3, pz);
      pavGroup.add(col);
    }
  }

  // Animated glowing stage spotlights
  const spotColors = [0xec4899, 0x38bdf8, 0xf59e0b, 0xa855f7, 0x22c55e];
  const pavilionSpotlights: THREE.Mesh[] = [];
  for (let s = 0; s < 5; s++) {
    const spot = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 10, 8),
      new THREE.MeshStandardMaterial({
        color: spotColors[s],
        emissive: spotColors[s],
        emissiveIntensity: 1.5,
      }),
    );
    spot.position.set(-10 + s * 5, 10.6, -11.5);
    pavGroup.add(spot);
    pavilionSpotlights.push(spot);
  }

  // Audience bench rows inside Pavilion
  const audBenchMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.65 });
  for (let row = 0; row < 5; row++) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(36, 0.48, 0.75), audBenchMat);
    bench.position.set(0, 0.24, -4.5 + row * 3.2);
    pavGroup.add(bench);
  }
  g.add(pavGroup);

  // =========================================================================
  // C. 50 PRO FOOTBALL PITCHES + 50 MINI-GRADAS + 100 3D BOX GOALS + 200 CORNER FLAGS + 50 BENCHES + 50 PANELED BALLS!
  // =========================================================================
  const fCount = FOOTBALL_COURTS.length; // 50
  const pitchPlaneGeo = new THREE.PlaneGeometry(28, 18);
  pitchPlaneGeo.rotateX(-Math.PI / 2);
  const fPitchInst = new THREE.InstancedMesh(
    pitchPlaneGeo,
    new THREE.MeshStandardMaterial({
      map: textures.grassPitch,
      normalMap: textures.turfNormal,
      normalScale: new THREE.Vector2(0.4, 0.4),
      color: 0xffffff,
      roughness: 0.84,
      metalness: 0.02,
    }),
    fCount,
  );
  // 50 Mini-Gradas (2 tiers per mini-grada along the North sideline of EVERY pitch!)
  const miniTier1Inst = new THREE.InstancedMesh(new THREE.BoxGeometry(18, 0.55, 1.1), concreteMat, fCount);
  const miniTier2Inst = new THREE.InstancedMesh(new THREE.BoxGeometry(18, 1.2, 1.1), seatRedMat, fCount);
  // 50 Sideline Technical Benches (South sideline) + 50 Corner Digital Pitch Scoreboards (placed cleanly beside mini-grada!)
  const miniBoardTex = createSignTexture(
    'LIGA IES ADRIAN NEIRA',
    'FÚTBOL 4v4 · EN DIRECTO',
    '#15803d',
    maxAnisotropy,
  );
  extraTextures.push(miniBoardTex);
  const miniBoardMat = new THREE.MeshStandardMaterial({
    map: miniBoardTex,
    color: 0xffffff,
    roughness: 0.35,
  });
  const benchInst = new THREE.InstancedMesh(new THREE.BoxGeometry(6.4, 0.48, 0.72), darkMetalMat, fCount);
  const miniBoardPostInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 2.0, 6), darkMetalMat, fCount);
  const miniBoardInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.85, 0.14), miniBoardMat, fCount);
  // 200 Corner Flags (4 per pitch: poles + pennants!)
  const cornerPoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 5), flagPoleMat, fCount * 4);
  const cornerFlagInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.38, 0.26), flagClothMat, fCount * 4);
  // 100 Complete 3D Box Goals (front + rear posts, front + rear crossbars, back nets, top nets, left/right side nets!)
  const fPostInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.055, 2.25, 6), whitePostMat, fCount * 8);
  const fBarInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.055, 4.92, 6), whitePostMat, fCount * 4);
  const fBackNetInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(4.8, 2.25), netMat, fCount * 2);
  const fTopNetGeo = new THREE.PlaneGeometry(1.35, 4.8);
  fTopNetGeo.rotateX(-Math.PI / 2);
  const fTopNetInst = new THREE.InstancedMesh(fTopNetGeo, netMat, fCount * 2);
  const fSideNetInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.35, 2.25), netMat, fCount * 4);
  // 50 Championship Paneled Instanced Soccer Balls + 50 Soft Ground Contact Shadow Discs!
  const soccerBallsInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.29, 12, 10),
    soccerBallMat,
    fCount,
  );
  soccerBallsInst.frustumCulled = false;

  const patioBallShadowGeo = new THREE.PlaneGeometry(0.92, 0.92);
  patioBallShadowGeo.rotateX(-Math.PI / 2);
  const soccerBallShadowsInst = new THREE.InstancedMesh(patioBallShadowGeo, ballShadowMat, fCount);
  soccerBallShadowsInst.frustumCulled = false;

  let fpIdx = 0;
  let fbIdx = 0;
  let fgIdx = 0;
  let fsNetIdx = 0;
  let flagIdx = 0;
  const patioGoalDepth = 1.35;
  FOOTBALL_COURTS.forEach((court, idx) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(court.centerX, 0.035, court.centerZ);
    dummy.updateMatrix();
    fPitchInst.setMatrixAt(idx, dummy.matrix);

    // Mini-Grada on North sideline (Z = centerZ - 10.6 & -11.75)
    dummy.position.set(court.centerX, 0.275, court.centerZ - 10.6);
    dummy.updateMatrix();
    miniTier1Inst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(court.centerX, 0.6, court.centerZ - 11.75);
    dummy.updateMatrix();
    miniTier2Inst.setMatrixAt(idx, dummy.matrix);

    // South technical bench (offset slightly to side so walkway is clean) & corner scoreboard stand!
    dummy.position.set(court.centerX - 7.5, 0.24, court.centerZ + 10.35);
    dummy.updateMatrix();
    benchInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(court.centerX + 10.8, 1.0, court.centerZ - 11.2);
    dummy.updateMatrix();
    miniBoardPostInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(court.centerX + 10.8, 2.25, court.centerZ - 11.2);
    dummy.updateMatrix();
    miniBoardInst.setMatrixAt(idx, dummy.matrix);

    // 4 Corner Flags per pitch!
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const fx = court.centerX + sx * (court.halfWidth - 0.18);
        const fz = court.centerZ + sz * (court.halfDepth - 0.18);
        dummy.rotation.set(0, 0, 0);
        dummy.position.set(fx, 0.625, fz);
        dummy.updateMatrix();
        cornerPoleInst.setMatrixAt(flagIdx, dummy.matrix);

        dummy.position.set(fx - sx * 0.19, 1.09, fz);
        dummy.updateMatrix();
        cornerFlagInst.setMatrixAt(flagIdx, dummy.matrix);
        flagIdx++;
      }
    }

    // Soccer ball & grounded contact shadow initial matrices
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(court.centerX, 0.24, court.centerZ);
    dummy.updateMatrix();
    soccerBallsInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(court.centerX, 0.055, court.centerZ);
    dummy.updateMatrix();
    soccerBallShadowsInst.setMatrixAt(idx, dummy.matrix);

    // 2 Complete 3D Box Goals per pitch!
    for (const side of [-1, 1]) {
      const gx = court.centerX + side * (court.halfWidth - 0.12);
      const backX = gx + side * patioGoalDepth;
      // 2 Front posts + 2 Rear posts
      for (const pz of [-2.4, 2.4]) {
        dummy.rotation.set(0, 0, 0);
        dummy.position.set(gx, 1.125, court.centerZ + pz);
        dummy.updateMatrix();
        fPostInst.setMatrixAt(fpIdx++, dummy.matrix);

        dummy.position.set(backX, 1.125, court.centerZ + pz);
        dummy.updateMatrix();
        fPostInst.setMatrixAt(fpIdx++, dummy.matrix);

        // Side net panel (left & right walls of the goal box!)
        dummy.position.set(gx + side * (patioGoalDepth / 2), 1.125, court.centerZ + pz);
        dummy.updateMatrix();
        fSideNetInst.setMatrixAt(fsNetIdx++, dummy.matrix);
      }
      // Front crossbar + Rear top bar
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.position.set(gx, 2.25, court.centerZ);
      dummy.updateMatrix();
      fBarInst.setMatrixAt(fbIdx++, dummy.matrix);

      dummy.position.set(backX, 2.25, court.centerZ);
      dummy.updateMatrix();
      fBarInst.setMatrixAt(fbIdx++, dummy.matrix);

      // Back net + Top roof net
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.position.set(backX, 1.125, court.centerZ);
      dummy.updateMatrix();
      fBackNetInst.setMatrixAt(fgIdx, dummy.matrix);

      dummy.rotation.set(0, 0, 0);
      dummy.position.set(gx + side * (patioGoalDepth / 2), 2.22, court.centerZ);
      dummy.updateMatrix();
      fTopNetInst.setMatrixAt(fgIdx, dummy.matrix);
      fgIdx++;
    }
  });

  fPitchInst.instanceMatrix.needsUpdate = true;
  miniTier1Inst.instanceMatrix.needsUpdate = true;
  miniTier2Inst.instanceMatrix.needsUpdate = true;
  benchInst.instanceMatrix.needsUpdate = true;
  miniBoardPostInst.instanceMatrix.needsUpdate = true;
  miniBoardInst.instanceMatrix.needsUpdate = true;
  cornerPoleInst.instanceMatrix.needsUpdate = true;
  cornerFlagInst.instanceMatrix.needsUpdate = true;
  fPostInst.instanceMatrix.needsUpdate = true;
  fBarInst.instanceMatrix.needsUpdate = true;
  fBackNetInst.instanceMatrix.needsUpdate = true;
  fTopNetInst.instanceMatrix.needsUpdate = true;
  fSideNetInst.instanceMatrix.needsUpdate = true;
  soccerBallsInst.instanceMatrix.needsUpdate = true;
  soccerBallShadowsInst.instanceMatrix.needsUpdate = true;
  g.add(
    fPitchInst,
    miniTier1Inst,
    miniTier2Inst,
    benchInst,
    miniBoardPostInst,
    miniBoardInst,
    cornerPoleInst,
    cornerFlagInst,
    fPostInst,
    fBarInst,
    fBackNetInst,
    fTopNetInst,
    fSideNetInst,
    soccerBallsInst,
    soccerBallShadowsInst,
  );

  // =========================================================================
  // D. 35 BASKETBALL COURTS + 70 HOOPS + 35 BASKETBALLS (ALL INSTANCED!)
  // =========================================================================
  const bCount = BASKETBALL_COURTS.length; // 35
  const bCourtGeo = new THREE.PlaneGeometry(22, 13);
  bCourtGeo.rotateX(-Math.PI / 2);
  const bCourtInst = new THREE.InstancedMesh(
    bCourtGeo,
    new THREE.MeshStandardMaterial({ map: textures.basketballCourt, color: 0xffffff, roughness: 0.72 }),
    bCount,
  );
  const bPoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.11, 3.6, 6), darkMetalMat, bCount * 2);
  const bBoardInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.08, 1.15, 1.75),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }),
    bCount * 2,
  );
  const bRimInst = new THREE.InstancedMesh(
    new THREE.TorusGeometry(0.24, 0.035, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.35 }),
    bCount * 2,
  );
  const basketballsInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.2, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 }),
    bCount,
  );
  basketballsInst.frustumCulled = false;

  let bHoopIdx = 0;
  BASKETBALL_COURTS.forEach((court, idx) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(court.centerX, 0.035, court.centerZ);
    dummy.updateMatrix();
    bCourtInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(court.centerX, 0.5, court.centerZ);
    dummy.updateMatrix();
    basketballsInst.setMatrixAt(idx, dummy.matrix);

    for (const side of [-1, 1]) {
      const poleX = court.centerX + side * (court.halfWidth + 0.35);
      const boardX = court.centerX + side * (court.halfWidth - 0.6);
      const rimX = court.centerX + side * (court.halfWidth - 0.9);

      dummy.rotation.set(0, 0, 0);
      dummy.position.set(poleX, 1.8, court.centerZ);
      dummy.updateMatrix();
      bPoleInst.setMatrixAt(bHoopIdx, dummy.matrix);

      dummy.position.set(boardX, 3.45, court.centerZ);
      dummy.updateMatrix();
      bBoardInst.setMatrixAt(bHoopIdx, dummy.matrix);

      dummy.position.set(rimX, 3.05, court.centerZ);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      bRimInst.setMatrixAt(bHoopIdx, dummy.matrix);
      bHoopIdx++;
    }
  });

  bCourtInst.instanceMatrix.needsUpdate = true;
  bPoleInst.instanceMatrix.needsUpdate = true;
  bBoardInst.instanceMatrix.needsUpdate = true;
  bRimInst.instanceMatrix.needsUpdate = true;
  basketballsInst.instanceMatrix.needsUpdate = true;
  g.add(bCourtInst, bPoleInst, bBoardInst, bRimInst, basketballsInst);

  // =========================================================================
  // E. 45 TENNIS COURTS + 45 NETS + 45 TENNIS BALLS (ALL INSTANCED!)
  // =========================================================================
  const tCount = TENNIS_COURTS.length; // 45
  const tCourtGeo = new THREE.PlaneGeometry(22, 11);
  tCourtGeo.rotateX(-Math.PI / 2);
  const tCourtInst = new THREE.InstancedMesh(
    tCourtGeo,
    new THREE.MeshStandardMaterial({ map: textures.tennisCourt, color: 0xffffff, roughness: 0.88 }),
    tCount,
  );
  const tNetInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.98, 10.6), netMat, tCount);
  const tTapeInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.08, 10.6), whitePostMat, tCount);
  const tennisBallsInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.13, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xd9f99d, emissive: 0xa3e635, emissiveIntensity: 0.4 }),
    tCount,
  );
  tennisBallsInst.frustumCulled = false;

  TENNIS_COURTS.forEach((court, idx) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(court.centerX, 0.035, court.centerZ);
    dummy.updateMatrix();
    tCourtInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(court.centerX, 0.5, court.centerZ);
    dummy.updateMatrix();
    tNetInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(court.centerX, 1.0, court.centerZ);
    dummy.updateMatrix();
    tTapeInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(court.centerX, 1.2, court.centerZ);
    dummy.updateMatrix();
    tennisBallsInst.setMatrixAt(idx, dummy.matrix);
  });

  tCourtInst.instanceMatrix.needsUpdate = true;
  tNetInst.instanceMatrix.needsUpdate = true;
  tTapeInst.instanceMatrix.needsUpdate = true;
  tennisBallsInst.instanceMatrix.needsUpdate = true;
  g.add(tCourtInst, tNetInst, tTapeInst, tennisBallsInst);

  // =========================================================================
  // F. CAMPUS PERIMETER FENCE & LUSH TREELINE (INSTANCED, FULL 814m x 797m CAMPUS!)
  // =========================================================================
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.7 });
  const bMinX = CAMPUS_OUTDOOR_BOUNDS.minX;
  const bMaxX = CAMPUS_OUTDOOR_BOUNDS.maxX;
  const bMinZ = CAMPUS_OUTDOOR_BOUNDS.minZ;
  const bMaxZ = CAMPUS_OUTDOOR_BOUNDS.maxZ;
  const bW = bMaxX - bMinX;
  const bD = bMaxZ - bMinZ;
  const bCX = (bMinX + bMaxX) / 2;
  const bCZ = (bMinZ + bMaxZ) / 2;
  for (const h of [1.2, 2.5]) {
    const sRail = new THREE.Mesh(new THREE.BoxGeometry(bW, 0.12, 0.12), fenceMat);
    sRail.position.set(bCX, h, bMaxZ);
    const nRail = new THREE.Mesh(new THREE.BoxGeometry(bW, 0.12, 0.12), fenceMat);
    nRail.position.set(bCX, h, bMinZ);
    const wRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, bD), fenceMat);
    wRail.position.set(bMinX, h, bCZ);
    const eRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, bD), fenceMat);
    eRail.position.set(bMaxX, h, bCZ);
    g.add(sRail, nRail, wRail, eRail);
  }

  // Instanced Perimeter Trees framing the expanded 814m x 797m mega campus!
  const treeCoords: Array<[number, number, number]> = [];
  for (let z = bMinZ - 8; z <= bMaxZ + 10; z += 36) {
    treeCoords.push([bMinX - 14, z, 2.1], [bMaxX + 14, z, 2.1]);
  }
  for (let x = bMinX + 10; x <= bMaxX - 10; x += 36) {
    treeCoords.push([x, bMaxZ + 16, 2.1]);
    treeCoords.push([x, bMinZ - 14, 2.1]);
  }
  // Organic Multi-Cluster Sculpted Canopy Geometry (optimized subdivision for smooth FPS)
  const organicCanopyGeo = new THREE.IcosahedronGeometry(2.15, 1);
  const cPos = organicCanopyGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vy = cPos.getY(i);
    const vz = cPos.getZ(i);
    const bump = 1 + 0.16 * Math.sin(vx * 2.3 + vy * 1.9) * Math.cos(vz * 2.1 - vy * 1.4);
    cPos.setXYZ(i, vx * bump, vy * bump * 0.86, vz * bump);
  }
  organicCanopyGeo.computeVertexNormals();

  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.24, 0.44, 3.6, 6),
    new THREE.MeshStandardMaterial({
      color: 0x5c3d24,
      normalMap: textures.woodNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.94,
    }),
    treeCoords.length,
  );
  trunkInst.castShadow = false;
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.76,
    metalness: 0.0,
  });
  const canopyInst = new THREE.InstancedMesh(organicCanopyGeo, canopyMat, treeCoords.length);
  canopyInst.castShadow = false;
  canopyInst.receiveShadow = false;
  const canopyCrownInst = new THREE.InstancedMesh(organicCanopyGeo, canopyMat, treeCoords.length);
  canopyCrownInst.castShadow = false;

  const foliageColors = [
    new THREE.Color(0x2d6a3e),
    new THREE.Color(0x367a44),
    new THREE.Color(0x285d38),
    new THREE.Color(0x3f8548),
  ];
  treeCoords.forEach(([tx, tz, sc], idx) => {
    const col = foliageColors[idx % foliageColors.length];
    const crownCol = foliageColors[(idx + 1) % foliageColors.length];
    dummy.rotation.set(0, idx * 0.77, 0);
    dummy.scale.setScalar(sc);
    dummy.position.set(tx, 1.8 * sc, tz);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 4.1 * sc, tz);
    dummy.scale.set(sc * 1.08, sc * 0.92, sc * 1.05);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(idx, dummy.matrix);
    canopyInst.setColorAt(idx, col);

    dummy.rotation.set(0.2, idx * 1.15, 0.15);
    dummy.position.set(tx + Math.sin(idx) * 0.45 * sc, 5.25 * sc, tz + Math.cos(idx) * 0.45 * sc);
    dummy.scale.set(sc * 0.76, sc * 0.78, sc * 0.76);
    dummy.updateMatrix();
    canopyCrownInst.setMatrixAt(idx, dummy.matrix);
    canopyCrownInst.setColorAt(idx, crownCol);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  canopyCrownInst.instanceMatrix.needsUpdate = true;
  if (canopyCrownInst.instanceColor) canopyCrownInst.instanceColor.needsUpdate = true;
  g.add(trunkInst, canopyInst, canopyCrownInst);

  parent.add(g);
  return {
    stadiumBall,
    stadiumBallShadow,
    liveScoreboard,
    soccerBallsInst,
    soccerBallShadowsInst,
    basketballsInst,
    tennisBallsInst,
    pavilionSpotlights,
    extraTextures,
  };
}

/**
 * Builds the 20-Floor Walk-In Central Elevator Shaft & Cabins (PB .. 19ª Planta)
 * Positioned cleanly at X in [-4.2, -1.0], Z in [3.6, 6.8], open North side facing the corridor!
 */
export function buildAllFloorElevators(
  parent: THREE.Group,
  maxAnisotropy: number,
): THREE.CanvasTexture[] {
  const createdTextures: THREE.CanvasTexture[] = [];
  const g = new THREE.Group();
  const dummy = new THREE.Object3D();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.28,
    metalness: 0.78,
  });
  const darkFrameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.65,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a359,
    roughness: 0.25,
    metalness: 0.85,
  });
  const cabFloorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const cabLightMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfde68a,
    emissiveIntensity: 1.0,
  });
  const buttonGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
  });

  const count = ALL_FLOORS.length;
  const cx = ELEVATOR_SHAFT.centerX;
  const cz = ELEVATOR_SHAFT.centerZ;
  const w = ELEVATOR_SHAFT.maxX - ELEVATOR_SHAFT.minX; // 3.2m
  const d = ELEVATOR_SHAFT.maxZ - ELEVATOR_SHAFT.minZ; // 3.2m

  const backWallInst = new THREE.InstancedMesh(new THREE.BoxGeometry(w, FLOOR_HEIGHT - 0.12, 0.16), steelMat, count);
  const sideWallInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, FLOOR_HEIGHT - 0.12, d), steelMat, count * 2);
  const frameHeaderInst = new THREE.InstancedMesh(new THREE.BoxGeometry(w + 0.25, 0.95, 0.24), darkFrameMat, count);
  const cabFloorInst = new THREE.InstancedMesh(new THREE.BoxGeometry(w - 0.2, 0.06, d - 0.15), cabFloorMat, count);
  const railInst = new THREE.InstancedMesh(new THREE.BoxGeometry(w - 0.55, 0.07, 0.07), brassMat, count);
  const ceilLightInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 0.08, 1.4), cabLightMat, count);
  const panelInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 1.05, 0.45), darkFrameMat, count);
  const btnGlowInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.72, 0.24), buttonGlowMat, count);

  const elevSignTex = createSignTexture('ASCENSOR · 20 PLANTAS', 'Pulsa [E] para elegir planta', '#eab308', maxAnisotropy);
  createdTextures.push(elevSignTex);
  const signInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.6, 0.62, 0.08),
    new THREE.MeshStandardMaterial({ map: elevSignTex, color: 0xffffff }),
    count,
  );

  let sideIdx = 0;
  ALL_FLOORS.forEach((fl, idx) => {
    const fy = fl * FLOOR_HEIGHT;
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);

    // Back South wall
    dummy.position.set(cx, fy + FLOOR_HEIGHT / 2, ELEVATOR_SHAFT.maxZ);
    dummy.updateMatrix();
    backWallInst.setMatrixAt(idx, dummy.matrix);

    // Left & Right side walls
    for (const sx of [ELEVATOR_SHAFT.minX, ELEVATOR_SHAFT.maxX]) {
      dummy.position.set(sx, fy + FLOOR_HEIGHT / 2, cz);
      dummy.updateMatrix();
      sideWallInst.setMatrixAt(sideIdx++, dummy.matrix);
    }

    // North portal header above open doorway
    dummy.position.set(cx, fy + FLOOR_HEIGHT - 0.55, ELEVATOR_SHAFT.minZ);
    dummy.updateMatrix();
    frameHeaderInst.setMatrixAt(idx, dummy.matrix);

    // Dark slate elevator cab floor
    dummy.position.set(cx, fy + 0.04, cz);
    dummy.updateMatrix();
    cabFloorInst.setMatrixAt(idx, dummy.matrix);

    // Brass back handrail
    dummy.position.set(cx, fy + 1.02, ELEVATOR_SHAFT.maxZ - 0.22);
    dummy.updateMatrix();
    railInst.setMatrixAt(idx, dummy.matrix);

    // Warm ceiling cab light
    dummy.position.set(cx, fy + FLOOR_HEIGHT - 0.22, cz);
    dummy.updateMatrix();
    ceilLightInst.setMatrixAt(idx, dummy.matrix);

    // Interior illuminated button console on East cab wall
    dummy.position.set(ELEVATOR_SHAFT.maxX - 0.16, fy + 1.38, ELEVATOR_SHAFT.minZ + 0.85);
    dummy.updateMatrix();
    panelInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(ELEVATOR_SHAFT.maxX - 0.19, fy + 1.38, ELEVATOR_SHAFT.minZ + 0.85);
    dummy.updateMatrix();
    btnGlowInst.setMatrixAt(idx, dummy.matrix);

    // Corridor header sign facing North (-Z) into main hallway
    dummy.rotation.set(0, Math.PI, 0);
    dummy.position.set(cx, fy + FLOOR_HEIGHT - 0.58, ELEVATOR_SHAFT.minZ - 0.15);
    dummy.updateMatrix();
    signInst.setMatrixAt(idx, dummy.matrix);
  });

  backWallInst.instanceMatrix.needsUpdate = true;
  sideWallInst.instanceMatrix.needsUpdate = true;
  frameHeaderInst.instanceMatrix.needsUpdate = true;
  cabFloorInst.instanceMatrix.needsUpdate = true;
  railInst.instanceMatrix.needsUpdate = true;
  ceilLightInst.instanceMatrix.needsUpdate = true;
  panelInst.instanceMatrix.needsUpdate = true;
  btnGlowInst.instanceMatrix.needsUpdate = true;
  signInst.instanceMatrix.needsUpdate = true;

  g.add(
    backWallInst,
    sideWallInst,
    frameHeaderInst,
    cabFloorInst,
    railInst,
    ceilLightInst,
    panelInst,
    btnGlowInst,
    signInst,
  );
  parent.add(g);
  return createdTextures;
}

/**
 * Builds the 7 Recreational Swimming Pools (West Wing) +
 * the Olympic Competition Pool with its IMMENSE 8-TIER GRANDSTAND (East Wing)!
 */
export function buildAquaticComplex(
  parent: THREE.Group,
  maxAnisotropy: number,
  textures?: SchoolTextureBundle,
): THREE.CanvasTexture[] {
  const createdTextures: THREE.CanvasTexture[] = [];
  const g = new THREE.Group();
  const dummy = new THREE.Object3D();

  const deckMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    normalMap: textures?.pavingNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.72,
  });
  const copingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38 });
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures?.waterMap,
    normalMap: textures?.waterNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    color: 0x38bdf8,
    emissive: 0x0369a1,
    emissiveIntensity: 0.2,
    roughness: 0.08,
    metalness: 0.24,
    envMapIntensity: 1.45,
  });
  const olympicWaterMat = new THREE.MeshStandardMaterial({
    map: textures?.waterMap,
    normalMap: textures?.waterNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.22,
    roughness: 0.06,
    metalness: 0.28,
    envMapIntensity: 1.55,
  });
  const laneRopeRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });
  const laneRopeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const blockMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38 });
  const lifeguardChairMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
  const olySeatBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.62 });
  const olySeatGoldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.52 });

  // =========================================================================
  // 1. COMPLEX OF 7 RECREATIONAL SWIMMING POOLS (West Aquatic Park)
  // =========================================================================
  const westDeck = new THREE.Mesh(new THREE.BoxGeometry(108, 0.08, 86), deckMat);
  westDeck.position.set(-196, 0.04, 62);
  g.add(westDeck);

  // Welcome sign for the 7 Swimming Pools Complex
  const poolsSignTex = createSignTexture(
    'COMPLEJO ACUÁTICO · 7 PISCINAS',
    'NATACIÓN · WATERPOLO · SALTOS · RECREO',
    '#0ea5e9',
    maxAnisotropy,
  );
  createdTextures.push(poolsSignTex);
  const poolsSign = new THREE.Mesh(
    new THREE.BoxGeometry(16, 2.8, 0.35),
    new THREE.MeshStandardMaterial({ map: poolsSignTex, color: 0xffffff }),
  );
  poolsSign.position.set(-196, 3.6, 20.5);
  g.add(poolsSign);

  const poolLanes: Array<{ x: number; z: number; len: number; isRed: boolean }> = [];
  const startBlocks: Array<[number, number]> = [];

  for (const pool of SWIMMING_POOLS) {
    const w = pool.halfWidth * 2;
    const d = pool.halfDepth * 2;

    // White tiled coping rim around each pool
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.18, d + 1.6), copingMat);
    rim.position.set(pool.centerX, 0.09, pool.centerZ);
    g.add(rim);

    // Shimmering azure water basin
    const water = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), waterMat);
    water.position.set(pool.centerX, 0.14, pool.centerZ);
    g.add(water);

    // Lane ropes across each pool
    for (let l = 1; l < pool.lanes; l++) {
      const lz = pool.centerZ - pool.halfDepth + (l * d) / pool.lanes;
      poolLanes.push({ x: pool.centerX, z: lz, len: w - 0.4, isRed: l % 2 === 1 });
    }
    // Starting blocks on West edge of each pool
    for (let l = 0; l < pool.lanes; l++) {
      const lz = pool.centerZ - pool.halfDepth + ((l + 0.5) * d) / pool.lanes;
      startBlocks.push([pool.centerX - pool.halfWidth - 0.55, lz]);
    }
    // Red lifeguard tower beside North edge
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 0.95), lifeguardChairMat);
    chair.position.set(pool.centerX + pool.halfWidth - 2.0, 0.95, pool.centerZ - pool.halfDepth - 1.5);
    g.add(chair);
  }

  // =========================================================================
  // 2. OLYMPIC COMPETITION SWIMMING POOL WITH IMMENSE 8-TIER GRANDSTAND!
  // =========================================================================
  const ox = OLYMPIC_POOL.centerX;
  const oz = OLYMPIC_POOL.centerZ;
  const ow = OLYMPIC_POOL.waterHalfWidth * 2; // 48m
  const od = OLYMPIC_POOL.waterHalfDepth * 2; // 24m

  // Huge tiled Olympic arena floor slab
  const olyDeck = new THREE.Mesh(
    new THREE.BoxGeometry(OLYMPIC_POOL.outerHalfWidth * 2, 0.12, OLYMPIC_POOL.outerHalfDepth * 2),
    deckMat,
  );
  olyDeck.position.set(ox, 0.06, oz);
  g.add(olyDeck);

  // Crisp white Olympic pool coping & sparkling deep-azure 8-lane water
  const olyRim = new THREE.Mesh(new THREE.BoxGeometry(ow + 2.4, 0.22, od + 2.4), copingMat);
  olyRim.position.set(ox, 0.11, oz);
  const olyWater = new THREE.Mesh(new THREE.BoxGeometry(ow, 0.18, od), olympicWaterMat);
  olyWater.position.set(ox, 0.17, oz);
  g.add(olyRim, olyWater);

  // 7 Olympic Lane Dividers (creating 8 competition lanes) + 16 Starting Blocks (8 each end!)
  for (let l = 1; l < OLYMPIC_POOL.lanes; l++) {
    const lz = oz - OLYMPIC_POOL.waterHalfDepth + (l * od) / OLYMPIC_POOL.lanes;
    poolLanes.push({ x: ox, z: lz, len: ow - 0.3, isRed: l === 1 || l === 4 || l === 7 });
  }
  for (let l = 0; l < OLYMPIC_POOL.lanes; l++) {
    const lz = oz - OLYMPIC_POOL.waterHalfDepth + ((l + 0.5) * od) / OLYMPIC_POOL.lanes;
    startBlocks.push([ox - OLYMPIC_POOL.waterHalfWidth - 0.65, lz]);
    startBlocks.push([ox + OLYMPIC_POOL.waterHalfWidth + 0.65, lz]);
  }

  // Instanced lane ropes & starting blocks for ALL 8 pools!
  const redLanes = poolLanes.filter((p) => p.isRed);
  const whiteLanes = poolLanes.filter((p) => !p.isRed);
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  const buildLaneInst = (arr: typeof poolLanes, mat: THREE.Material) => {
    if (arr.length === 0) return;
    const inst = new THREE.InstancedMesh(unitBox, mat, arr.length);
    arr.forEach((item, idx) => {
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(item.x, 0.25, item.z);
      dummy.scale.set(item.len, 0.12, 0.14);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    g.add(inst);
  };
  buildLaneInst(redLanes, laneRopeRedMat);
  buildLaneInst(whiteLanes, laneRopeWhiteMat);

  const blockInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.75, 0.62, 0.72), blockMat, startBlocks.length);
  startBlocks.forEach(([bx, bz], idx) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(bx, 0.42, bz);
    dummy.updateMatrix();
    blockInst.setMatrixAt(idx, dummy.matrix);
  });
  blockInst.instanceMatrix.needsUpdate = true;
  g.add(blockInst);

  // Diving Platform Tower on South-West corner of Olympic Pool
  const diveTower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6.2, 2.2), concreteMat);
  diveTower.position.set(ox - 20, 3.1, oz - 14.5);
  const diveBoardHigh = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.22, 4.4), copingMat);
  diveBoardHigh.position.set(ox - 20, 6.1, oz - 12.6);
  const diveBoardMid = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 3.6), copingMat);
  diveBoardMid.position.set(ox - 20, 3.6, oz - 12.9);
  g.add(diveTower, diveBoardHigh, diveBoardMid);

  // IMMENSE 8-TIER OLYMPIC GRANDSTAND batched into 3 InstancedMeshes (40 boxes -> 3 draw calls!)
  const olyBaseBoxes: Array<[number, number, number, number, number, number]> = [];
  const olyBlueBoxes: Array<[number, number, number, number, number, number]> = [];
  const olyGoldBoxes: Array<[number, number, number, number, number, number]> = [];
  for (let tier = 0; tier < OLYMPIC_POOL.grandstandTiers; tier++) {
    const h = 1.42 * (tier + 1);
    const seatArr = tier % 2 === 0 ? olyBlueBoxes : olyGoldBoxes;

    olyBaseBoxes.push([ox, h / 2, oz - 16.4 - tier * 2.15, 58, h, 2.15]);
    seatArr.push([ox, h + 0.16, oz - 16.4 - tier * 2.15, 57.4, 0.32, 1.55]);

    olyBaseBoxes.push([ox + 28.4 + tier * 2.15, h / 2, oz, 2.15, h, 34]);
    seatArr.push([ox + 28.4 + tier * 2.15, h + 0.16, oz, 1.55, 0.32, 33.4]);

    if (tier < 4) {
      olyBaseBoxes.push([ox, h / 2, oz + 17.5 + tier * 2.15, 46, h, 2.15]);
      seatArr.push([ox, h + 0.16, oz + 17.5 + tier * 2.15, 45.4, 0.32, 1.55]);
    }
  }
  const buildOlyBatch = (items: typeof olyBaseBoxes, mat: THREE.Material) => {
    const inst = new THREE.InstancedMesh(unitBox, mat, items.length);
    items.forEach(([x, y, z, sx, sy, sz], i) => {
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(x, y, z);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    g.add(inst);
  };
  buildOlyBatch(olyBaseBoxes, concreteMat);
  buildOlyBatch(olyBlueBoxes, olySeatBlueMat);
  buildOlyBatch(olyGoldBoxes, olySeatGoldMat);

  // Towering canopy roof overhang & structural columns crowning the Immense North Grandstand!
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 });
  const northCanopy = new THREE.Mesh(new THREE.BoxGeometry(62, 0.55, 19), canopyMat);
  northCanopy.position.set(ox, 18.2, oz - 24.5);
  northCanopy.rotation.x = 0.06;
  g.add(northCanopy);

  for (const px of [ox - 28, ox - 10, ox + 10, ox + 28]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 18.2, 0.8), canopyMat);
    pillar.position.set(px, 9.1, oz - 32.8);
    g.add(pillar);
  }

  // Giant Olympic Digital Chronometer Scoreboard perched cleanly below the canopy!
  const olyScoreTex = createSignTexture(
    'PISCINA OLÍMPICA · IES ADRIAN NEIRA',
    'CAMPEONATO 8 CALLES · GRADA INMENSA · 00:48.92',
    '#0284c7',
    maxAnisotropy,
  );
  createdTextures.push(olyScoreTex);
  const olyScoreboard = new THREE.Mesh(
    new THREE.BoxGeometry(24, 4.0, 0.6),
    new THREE.MeshStandardMaterial({ map: olyScoreTex, color: 0xffffff }),
  );
  olyScoreboard.position.set(ox, 14.8, oz - 15.2);
  g.add(olyScoreboard);

  parent.add(g);
  return createdTextures;
}

/**
 * Builds the COLOSSAL 10× GIANT PATIO GYM CUBICLE (180m x 140m x 18m = 25,200 m²!)
 * Iconic dark-steel & panoramic-glass mega-arena packed with 48 treadmills, 36 bench presses,
 * 4 championship boxing rings, 24 heavy punching bags, 24 spinning bikes, CrossFit turf track,
 * 36 fitness mats, and a 15m indoor climbing wall (rocódromo)!
 */
export function buildGiantPatioGym(
  parent: THREE.Group,
  maxAnisotropy: number,
  textures?: SchoolTextureBundle,
): THREE.CanvasTexture[] {
  return buildDetailedGiantGym(parent, maxAnisotropy, textures);
}
