import * as THREE from 'three';
import {
  ATHLETICS_TRACK,
  DIRECTOR_CAR_SPAWN,
  PARKED_TEACHER_CARS,
  TEACHER_PARKING,
} from './schoolLayout';
import { createSignTexture, type SchoolTextureBundle } from './textures';
import { buildDetailedAmusementPark } from './amusementParkBuilder';

export interface AmusementParkRig {
  ferrisRotors: Array<{ rotor: THREE.Group; gondolas: THREE.Group[]; speed: number }>;
  coasters: Array<{ curve: THREE.CatmullRomCurve3; cars: THREE.Group[]; speed: number }>;
  dropTowerCarriages: Array<{ carriage: THREE.Group; maxRise: number; phaseOffset: number }>;
  pirateShipPivots: Array<{ pivot: THREE.Group; phaseOffset: number }>;
  carouselRotors: THREE.Group[];
  carouselHorses: THREE.Group[];
  flyingChairsCrowns: THREE.Group[];
  pendulumPivot: THREE.Group;
  pendulumDisc: THREE.Group;
  bumperCars: Array<{ group: THREE.Group; baseX: number; baseZ: number; phase: number; speed: number }>;
  extraTextures: THREE.CanvasTexture[];
}

export interface DirectorCarRig {
  group: THREE.Group;
  steeringWheel: THREE.Group;
  frontWheelPivots: THREE.Group[];
  wheelMeshes: THREE.Object3D[];
  brakeLightsMat: THREE.MeshStandardMaterial;
  extraTextures: THREE.CanvasTexture[];
}

/**
 * Builds the GIANT AMUSEMENT PARK on the Right Flank of the Institute (+X East Wing):
 * Ferris Wheel, Looping Roller Coaster with moving 4-car train, 42m Free-Fall Drop Tower,
 * Swinging Pirate Ship, Grand Musical Carousel, Bumper Cars Pavilion, Flying Chairs & Fairground Stalls!
 */
export function buildAmusementPark(
  parent: THREE.Group,
  maxAnisotropy: number,
  textures?: SchoolTextureBundle,
): AmusementParkRig {
  return buildDetailedAmusementPark(parent, maxAnisotropy, textures);
}

/**
 * Builds the OLYMPIC ATHLETICS TRACK & FIELD on the Left Flank of the Institute (-X West Wing):
 * 8-lane terracotta synthetic oval, crisp white lane dividers, finish gantry, hurdles,
 * long jump sandpit, high jump mat & bar, shot put circle, medal podium & 5-tier covered grandstand!
 */
export function buildAthleticsTrack(
  parent: THREE.Group,
  maxAnisotropy: number,
): THREE.CanvasTexture[] {
  const extraTextures: THREE.CanvasTexture[] = [];
  const g = new THREE.Group();

  const cx = ATHLETICS_TRACK.centerX;
  const cz = ATHLETICS_TRACK.centerZ;
  const sh = ATHLETICS_TRACK.straightHalf; // 38m (76m straight!)
  const rIn = ATHLETICS_TRACK.innerRadius; // 21m
  const tw = ATHLETICS_TRACK.trackWidth; // 10.4m
  const rOut = rIn + tw; // 31.4m

  const trackMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.8 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.86 });
  const whiteLineMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xe7c88d, roughness: 0.94 });
  const matRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.75 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
  const seatBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 });
  const seatGoldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.52 });

  // Outer Stadium Concrete Apron
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(ATHLETICS_TRACK.maxX - ATHLETICS_TRACK.minX, 0.06, ATHLETICS_TRACK.maxZ - ATHLETICS_TRACK.minZ),
    apronMat,
  );
  apron.position.set(cx, 0.03, cz);
  g.add(apron);

  // 1. Terracotta-Red Running Oval (2 straightaways + 2 semicircular RingGeometry turns!)
  const straightGeo = new THREE.PlaneGeometry(sh * 2, tw);
  for (const side of [-1, 1]) {
    const st = new THREE.Mesh(straightGeo, trackMat);
    st.rotation.x = -Math.PI / 2;
    st.position.set(cx, 0.08, cz + side * (rIn + tw / 2));
    g.add(st);
  }
  const westTurn = new THREE.Mesh(
    new THREE.RingGeometry(rIn, rOut, 40, 1, Math.PI / 2, Math.PI),
    trackMat,
  );
  westTurn.rotation.x = -Math.PI / 2;
  westTurn.position.set(cx - sh, 0.08, cz);

  const eastTurn = new THREE.Mesh(
    new THREE.RingGeometry(rIn, rOut, 40, 1, -Math.PI / 2, Math.PI),
    trackMat,
  );
  eastTurn.rotation.x = -Math.PI / 2;
  eastTurn.position.set(cx + sh, 0.08, cz);
  g.add(westTurn, eastTurn);

  // 2. Crisp White Lane Dividers (9 concentric lines; 18 straights batched into 1 InstancedMesh!)
  const laneDummy = new THREE.Object3D();
  const straightLineGeo = new THREE.PlaneGeometry(sh * 2, 0.12);
  straightLineGeo.rotateX(-Math.PI / 2);
  const straightLineInst = new THREE.InstancedMesh(straightLineGeo, whiteLineMat, (ATHLETICS_TRACK.lanes + 1) * 2);
  let slIdx = 0;
  for (let l = 0; l <= ATHLETICS_TRACK.lanes; l++) {
    const lr = rIn + (l * tw) / ATHLETICS_TRACK.lanes;
    for (const side of [-1, 1]) {
      laneDummy.position.set(cx, 0.1, cz + side * lr);
      laneDummy.rotation.set(0, 0, 0);
      laneDummy.scale.set(1, 1, 1);
      laneDummy.updateMatrix();
      straightLineInst.setMatrixAt(slIdx++, laneDummy.matrix);
    }
    const wArc = new THREE.Mesh(
      new THREE.RingGeometry(lr - 0.06, lr + 0.06, 28, 1, Math.PI / 2, Math.PI),
      whiteLineMat,
    );
    wArc.rotation.x = -Math.PI / 2;
    wArc.position.set(cx - sh, 0.1, cz);

    const eArc = new THREE.Mesh(
      new THREE.RingGeometry(lr - 0.06, lr + 0.06, 28, 1, -Math.PI / 2, Math.PI),
      whiteLineMat,
    );
    eArc.rotation.x = -Math.PI / 2;
    eArc.position.set(cx + sh, 0.1, cz);
    g.add(wArc, eArc);
  }
  straightLineInst.instanceMatrix.needsUpdate = true;
  g.add(straightLineInst);

  // Finish Line & Checkered Overhead Finish Gantry on South Straightaway!
  const finishLine = new THREE.Mesh(new THREE.PlaneGeometry(0.42, tw), whiteLineMat);
  finishLine.rotation.x = -Math.PI / 2;
  finishLine.position.set(cx + 12, 0.11, cz + rIn + tw / 2);
  g.add(finishLine);

  const gantryMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.65 });
  for (const gz of [cz + rIn - 0.8, cz + rOut + 0.8]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.2, 0.5), gantryMat);
    post.position.set(cx + 12, 3.1, gz);
    g.add(post);
  }
  const gantryTex = createSignTexture(
    'META · PISTA OLÍMPICA',
    '8 CALLES · VELOCIDAD · VALLAS · SALTOS',
    '#dc2626',
    maxAnisotropy,
  );
  extraTextures.push(gantryTex);
  const gantrySign = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 1.85, tw + 2.4),
    new THREE.MeshStandardMaterial({ map: gantryTex, color: 0xffffff }),
  );
  gantrySign.position.set(cx + 12, 5.8, cz + rIn + tw / 2);
  g.add(gantrySign);

  // 3. Lush Emerald Green Infield (Straight rectangle + 2 end semicircles)
  const infieldRect = new THREE.Mesh(new THREE.PlaneGeometry(sh * 2, rIn * 2), grassMat);
  infieldRect.rotation.x = -Math.PI / 2;
  infieldRect.position.set(cx, 0.085, cz);
  const infieldWest = new THREE.Mesh(new THREE.CircleGeometry(rIn, 32, Math.PI / 2, Math.PI), grassMat);
  infieldWest.rotation.x = -Math.PI / 2;
  infieldWest.position.set(cx - sh, 0.085, cz);
  const infieldEast = new THREE.Mesh(new THREE.CircleGeometry(rIn, 32, -Math.PI / 2, Math.PI), grassMat);
  infieldEast.rotation.x = -Math.PI / 2;
  infieldEast.position.set(cx + sh, 0.085, cz);
  g.add(infieldRect, infieldWest, infieldEast);

  // 4. Infield Athletics Facilities: Long Jump Sandpit, High Jump Mat, Shot Put Circle, Hurdles & Medal Podium!
  // Long Jump Runway + Golden Sandpit
  const ljRunway = new THREE.Mesh(new THREE.PlaneGeometry(24, 2.2), trackMat);
  ljRunway.rotation.x = -Math.PI / 2;
  ljRunway.position.set(cx - 14, 0.1, cz - 10);
  const ljSand = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 3.6), sandMat);
  ljSand.position.set(cx + 3.2, 0.1, cz - 10);
  g.add(ljRunway, ljSand);

  // High Jump Landing Mat + Uprights + Crossbar
  const hjMat = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.72, 3.4), matRed);
  hjMat.position.set(cx + 24, 0.4, cz);
  const hjPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), metalMat);
  hjPost1.position.set(cx + 21.5, 1.2, cz - 2.1);
  const hjPost2 = hjPost1.clone();
  hjPost2.position.z = cz + 2.1;
  const hjBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.3, 6), whiteLineMat);
  hjBar.rotation.x = Math.PI / 2;
  hjBar.position.set(cx + 21.5, 2.05, cz);
  g.add(hjMat, hjPost1, hjPost2, hjBar);

  // Shot Put Concrete Circle
  const shotCircle = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20), concreteMat);
  shotCircle.rotation.x = -Math.PI / 2;
  shotCircle.position.set(cx - 26, 0.1, cz + 6);
  g.add(shotCircle);

  // Olympic Medal Podium (1º, 2º, 3º) in Center-South Infield
  const pod1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.25, 1.6), seatGoldMat);
  pod1.position.set(cx, 0.625, cz + 12);
  const pod2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 1.6), metalMat);
  pod2.position.set(cx - 1.85, 0.45, cz + 12);
  const pod3 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 1.6), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45 }));
  pod3.position.set(cx + 1.85, 0.325, cz + 12);
  g.add(pod1, pod2, pod3);

  // 16 Hurdles (Vallas) placed cleanly along North Straightaway outer lanes
  const dummy = new THREE.Object3D();
  const hurdleBarInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.14, 1.15), whiteLineMat, 16);
  const hurdleLegInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.95, 0.08), metalMat, 32);
  let hIdx = 0;
  let lIdx = 0;
  for (let col = 0; col < 4; col++) {
    const hx = cx - 22 + col * 14;
    for (let lane = 0; lane < 4; lane++) {
      const hz = cz - rIn - 0.65 - lane * 1.3;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(hx, 0.96, hz);
      dummy.updateMatrix();
      hurdleBarInst.setMatrixAt(hIdx++, dummy.matrix);
      for (const lz of [-0.52, 0.52]) {
        dummy.position.set(hx, 0.5, hz + lz);
        dummy.updateMatrix();
        hurdleLegInst.setMatrixAt(lIdx++, dummy.matrix);
      }
    }
  }
  hurdleBarInst.instanceMatrix.needsUpdate = true;
  hurdleLegInst.instanceMatrix.needsUpdate = true;
  g.add(hurdleBarInst, hurdleLegInst);

  // 5. 5-Tier Covered Athletics North Grandstand (matching the 40 spectators at Z = -102..-112!)
  for (let tier = 0; tier < 5; tier++) {
    const h = 1.25 * (tier + 1);
    const tz = cz - 48.0 - tier * 2.1;
    const base = new THREE.Mesh(new THREE.BoxGeometry(84, h, 2.05), concreteMat);
    base.position.set(cx, h / 2, tz);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(83.2, 0.28, 1.45), tier % 2 === 0 ? seatBlueMat : seatGoldMat);
    seat.position.set(cx, h + 0.14, tz);
    g.add(base, seat);
  }
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.45 });
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(88, 0.48, 14), canopyMat);
  canopy.position.set(cx, 11.4, cz - 52.5);
  g.add(canopy);
  for (const px of [cx - 40, cx - 14, cx + 14, cx + 40]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 11.4, 0.65), canopyMat);
    pillar.position.set(px, 5.7, cz - 58.6);
    g.add(pillar);
  }

  parent.add(g);
  return extraTextures;
}

/**
 * Builds the TEACHERS' PARKING LOT (60 Instanced Multi-Part Parked Cars + Connecting Campus Avenues)
 * AND the COMPOSITE 18-PART DRIVABLE PRINCIPAL'S EXECUTIVE CAR in the Golden VIP Bay!
 */
export function buildTeacherParkingAndCar(
  parent: THREE.Group,
  maxAnisotropy: number,
  textures?: SchoolTextureBundle,
): DirectorCarRig {
  const g = new THREE.Group();
  const extraTextures: THREE.CanvasTexture[] = [];
  const dummy = new THREE.Object3D();

  const asphaltMat = new THREE.MeshStandardMaterial({
    map: textures?.asphaltMap,
    normalMap: textures?.asphaltNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: textures?.asphaltRough,
    color: textures ? 0xffffff : 0x262930,
    roughness: 0.88,
    metalness: 0.02,
  });
  const lineWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });
  const lineGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.3,
    roughness: 0.42,
    metalness: 0.25,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    normalMap: textures?.metalNormal,
    normalScale: new THREE.Vector2(0.25, 0.25),
    roughnessMap: textures?.metalRough,
    roughness: 0.34,
    metalness: 0.78,
  });
  const poleLampMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef08a,
    emissiveIntensity: 1.65,
  });

  // 1. MEGA 7× PARKING ASPHALT (South Forecourt + Colossal North Mega Deck + Wide Campus Avenues!)
  const southForecourt = new THREE.Mesh(new THREE.BoxGeometry(136, 0.08, 98), asphaltMat);
  southForecourt.position.set(0, 0.04, -93);
  southForecourt.receiveShadow = true;
  const northMegaDeck = new THREE.Mesh(new THREE.BoxGeometry(328, 0.08, 192), asphaltMat);
  northMegaDeck.position.set(-96, 0.04, -234);
  northMegaDeck.receiveShadow = true;
  g.add(southForecourt, northMegaDeck);

  // Wide 16m East & West paved avenues running cleanly alongside the 20-story school straight into the Mega Patio!
  const aveGeo = new THREE.BoxGeometry(16, 0.08, 66);
  const eastAve = new THREE.Mesh(aveGeo, asphaltMat);
  eastAve.position.set(60, 0.04, -15);
  eastAve.receiveShadow = true;
  const westAve = new THREE.Mesh(aveGeo, asphaltMat);
  westAve.position.set(-60, 0.04, -15);
  westAve.receiveShadow = true;
  g.add(eastAve, westAve);

  // Dashed yellow centerline markings down East/West avenues AND the colossal North Mega Parking Boulevard!
  const dashCoords: Array<[number, number]> = [];
  for (let z = -320; z <= 14; z += 9.0) {
    dashCoords.push([60, z]);
    if (z >= -130) dashCoords.push([-60, z]);
    if (z <= -140) dashCoords.push([-99, z]); // Grand central avenue through the 7× North Mega Parking!
  }
  const dashInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.32, 4.2), lineGoldMat, dashCoords.length);
  dashCoords.forEach(([dx, dz], i) => {
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(dx, 0.095, dz);
    dummy.updateMatrix();
    dashInst.setMatrixAt(i, dummy.matrix);
  });
  dashInst.instanceMatrix.needsUpdate = true;
  g.add(dashInst);

  // 2. White Parking Stall Stripes for ALL 360 Teacher Bays (South Forecourt + 7× North Mega Deck!)
  const stripePositions: Array<[number, number]> = [];
  for (const rowZ of [-121, -102, -94, -74]) {
    const cols = rowZ === -74 ? 13 : 17;
    for (let col = 0; col < cols; col++) {
      stripePositions.push([-48 + col * 6.0, rowZ]);
    }
  }
  for (const rowZ of [-158, -166, -194, -202, -230, -238, -266, -274, -302, -310]) {
    for (let col = 0; col <= 15; col++) {
      stripePositions.push([-246.5 + col * 9.0, rowZ]);
      stripePositions.push([-86.5 + col * 9.0, rowZ]);
    }
  }
  const stripeInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 5.8), lineWhiteMat, stripePositions.length);
  stripePositions.forEach(([sx, sz], i) => {
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(sx, 0.095, sz);
    dummy.updateMatrix();
    stripeInst.setMatrixAt(i, dummy.matrix);
  });
  stripeInst.instanceMatrix.needsUpdate = true;
  g.add(stripeInst);

  // 3. GOLDEN VIP RESERVED PARKING BAY FOR THE DIRECTOR'S CAR!
  const vipX = DIRECTOR_CAR_SPAWN.x;
  const vipZ = DIRECTOR_CAR_SPAWN.z;
  const vipFrameN = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 0.35), lineGoldMat);
  vipFrameN.rotation.x = -Math.PI / 2;
  vipFrameN.position.set(vipX, 0.1, vipZ - 3.2);
  const vipFrameS = vipFrameN.clone();
  vipFrameS.position.z = vipZ + 3.2;
  const vipFrameW = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 6.4), lineGoldMat);
  vipFrameW.rotation.x = -Math.PI / 2;
  vipFrameW.position.set(vipX - 4.2, 0.1, vipZ);
  g.add(vipFrameN, vipFrameS, vipFrameW);

  // Executive Golden Canopy Arch & Sign over the Director's VIP Car
  for (const vz of [vipZ - 3.5, vipZ + 3.5]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.4, 8), lineGoldMat);
    col.position.set(vipX, 2.2, vz);
    g.add(col);
  }
  const vipRoof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.35, 7.6), darkMetal);
  vipRoof.position.set(vipX, 4.5, vipZ);
  const vipSignTex = createSignTexture(
    'PLAZA VIP · DIRECTOR',
    'PULSA [E] PARA CONDUCIR AL PATIO',
    '#d97706',
    maxAnisotropy,
  );
  extraTextures.push(vipSignTex);
  const vipSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 1.35, 6.8),
    new THREE.MeshStandardMaterial({ map: vipSignTex, color: 0xffffff }),
  );
  vipSign.position.set(vipX - 3.9, 4.8, vipZ);
  const vipSignEast = vipSign.clone();
  vipSignEast.position.x = vipX + 3.9;
  g.add(vipRoof, vipSign, vipSignEast);

  // Parking Exit Gantry facing East Avenue (X = 52, Z = -60) + North Mega Parking Portal (X = 0, Z = -142)
  for (const gz of [-66, -54]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.6, 0.55), darkMetal);
    p.position.set(52, 2.8, gz);
    g.add(p);
  }
  const parkingSignTex = createSignTexture(
    'MEGA PARKING 7× · IES ADRIAN NEIRA',
    '360 PLAZAS DOCENTES · SALIDA AL PATIO',
    '#0284c7',
    maxAnisotropy,
  );
  extraTextures.push(parkingSignTex);
  const parkingSignMat = new THREE.MeshStandardMaterial({ map: parkingSignTex, color: 0xffffff });
  const parkingSign = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.8, 12.6), parkingSignMat);
  parkingSign.position.set(52, 5.4, -60);
  g.add(parkingSign);

  // Grand Arch Entering the 7× North Mega Parking Deck at Z = -142
  for (const gx of [-14, 14]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.75, 7.4, 0.75), darkMetal);
    p.position.set(gx, 3.7, -142);
    g.add(p);
  }
  const megaParkSign = new THREE.Mesh(new THREE.BoxGeometry(28.5, 2.6, 0.45), parkingSignMat);
  megaParkSign.position.set(0, 7.2, -142);
  g.add(megaParkSign);

  // 28 Parking Lot LED Lampposts (Instanced across the entire 7× Parking Lot!)
  const lampCoords: Array<[number, number]> = [
    [-40, -112], [-10, -112], [20, -112], [44, -112],
    [-40, -84], [-10, -84], [20, -84], [44, -84],
  ];
  for (const lz of [-180, -216, -252, -288, -320]) {
    for (const lx of [-230, -165, -99, -20]) {
      lampCoords.push([lx, lz]);
    }
  }
  const poleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.2, 8.2, 7), darkMetal, lampCoords.length);
  const bulbInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.24, 0.75), poleLampMat, lampCoords.length);
  lampCoords.forEach(([lx, lz], i) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(lx, 4.1, lz);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(lx, 8.25, lz);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(i, dummy.matrix);
  });
  poleInst.instanceMatrix.needsUpdate = true;
  bulbInst.instanceMatrix.needsUpdate = true;
  g.add(poleInst, bulbInst);

  // =========================================================================
  // 4. 360 INSTANCED SCULPTED BEVELED CLEARCOAT TEACHERS' PARKED CARS!
  // =========================================================================
  const carCount = PARKED_TEACHER_CARS.length;
  // Sculpted aerodynamic beveled side-profile extruded across car width
  const parkedBodyShape = new THREE.Shape();
  parkedBodyShape.moveTo(-2.12, -0.32);
  parkedBodyShape.lineTo(2.12, -0.32);
  parkedBodyShape.lineTo(2.16, 0.16);
  parkedBodyShape.quadraticCurveTo(1.75, 0.34, 0.95, 0.34);
  parkedBodyShape.lineTo(-1.15, 0.34);
  parkedBodyShape.quadraticCurveTo(-1.95, 0.28, -2.18, 0.08);
  parkedBodyShape.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(parkedBodyShape, {
    depth: 1.82,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 1,
    curveSegments: 4,
  });
  bodyGeo.center();
  bodyGeo.rotateY(Math.PI / 2);

  const parkedCabinShape = new THREE.Shape();
  parkedCabinShape.moveTo(-1.12, -0.28);
  parkedCabinShape.lineTo(1.08, -0.28);
  parkedCabinShape.lineTo(0.76, 0.28);
  parkedCabinShape.lineTo(-0.62, 0.28);
  parkedCabinShape.closePath();
  const cabinGeo = new THREE.ExtrudeGeometry(parkedCabinShape, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 1,
  });
  cabinGeo.center();
  cabinGeo.rotateY(Math.PI / 2);

  const glassGeo = new THREE.BoxGeometry(1.76, 0.38, 1.98);
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 8);
  wheelGeo.rotateZ(Math.PI / 2);
  const headGeo = new THREE.BoxGeometry(1.75, 0.16, 0.12);

  const carBodyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
    metalness: 0.65,
    envMapIntensity: 1.35,
  });
  const carCabinMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.62,
    envMapIntensity: 1.3,
  });
  const carGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.35,
    envMapIntensity: 1.5,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.05 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.85 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.65 });

  const bodyInst = new THREE.InstancedMesh(bodyGeo, carBodyMat, carCount);
  bodyInst.castShadow = false;
  bodyInst.receiveShadow = true;
  const cabinInst = new THREE.InstancedMesh(cabinGeo, carCabinMat, carCount);
  cabinInst.castShadow = false;
  const glassInst = new THREE.InstancedMesh(glassGeo, carGlassMat, carCount);
  const wheelInst = new THREE.InstancedMesh(wheelGeo, tireMat, carCount * 4);
  const headInst = new THREE.InstancedMesh(headGeo, headMat, carCount);
  const tailInst = new THREE.InstancedMesh(headGeo, tailMat, carCount);

  const colorTmp = new THREE.Color();
  let wIdx = 0;
  PARKED_TEACHER_CARS.forEach((car, idx) => {
    colorTmp.set(car.color);
    const sinY = Math.sin(car.yaw);
    const cosY = Math.cos(car.yaw);

    // Lower sculpted body
    dummy.position.set(car.x, 0.62, car.z);
    dummy.rotation.set(0, car.yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bodyInst.setMatrixAt(idx, dummy.matrix);
    bodyInst.setColorAt(idx, colorTmp);

    // Sculpted sloped cabin greenhouse slightly aft of center
    const cabOff = 0.25;
    dummy.position.set(car.x + sinY * cabOff, 1.24, car.z + cosY * cabOff);
    dummy.updateMatrix();
    cabinInst.setMatrixAt(idx, dummy.matrix);
    cabinInst.setColorAt(idx, colorTmp);

    dummy.position.set(car.x + sinY * cabOff, 1.22, car.z + cosY * cabOff);
    dummy.updateMatrix();
    glassInst.setMatrixAt(idx, dummy.matrix);

    // Headlights (-Z front) & Taillights (+Z rear)
    const frontOff = -2.23;
    dummy.position.set(car.x + sinY * frontOff, 0.64, car.z + cosY * frontOff);
    dummy.updateMatrix();
    headInst.setMatrixAt(idx, dummy.matrix);

    const rearOff = 2.23;
    dummy.position.set(car.x + sinY * rearOff, 0.66, car.z + cosY * rearOff);
    dummy.updateMatrix();
    tailInst.setMatrixAt(idx, dummy.matrix);

    // 4 Rubber Tires
    const wheelOffsets: Array<[number, number]> = [
      [-1.02, -1.35], [1.02, -1.35], [-1.02, 1.35], [1.02, 1.35],
    ];
    for (const [wx, wz] of wheelOffsets) {
      const worldX = car.x + cosY * wx + sinY * wz;
      const worldZ = car.z - sinY * wx + cosY * wz;
      dummy.position.set(worldX, 0.36, worldZ);
      dummy.rotation.set(0, car.yaw, 0);
      dummy.updateMatrix();
      wheelInst.setMatrixAt(wIdx++, dummy.matrix);
    }
  });

  bodyInst.instanceMatrix.needsUpdate = true;
  if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
  cabinInst.instanceMatrix.needsUpdate = true;
  if (cabinInst.instanceColor) cabinInst.instanceColor.needsUpdate = true;
  glassInst.instanceMatrix.needsUpdate = true;
  wheelInst.instanceMatrix.needsUpdate = true;
  headInst.instanceMatrix.needsUpdate = true;
  tailInst.instanceMatrix.needsUpdate = true;
  g.add(bodyInst, cabinInst, glassInst, wheelInst, headInst, tailInst);

  // =========================================================================
  // 5. HERO VEHICLE: PHOTOREALISTIC SCULPTED EXECUTIVE GT PRINCIPAL'S CAR!
  // Local convention: -Z is FRONT, +Z is REAR, -X is LEFT (Driver's seat in Spain!)
  // =========================================================================
  const carGroup = new THREE.Group();
  carGroup.position.set(DIRECTOR_CAR_SPAWN.x, 0, DIRECTOR_CAR_SPAWN.z);
  carGroup.rotation.y = DIRECTOR_CAR_SPAWN.yaw;

  const paintMat = new THREE.MeshStandardMaterial({
    color: 0x9f1239, // Executive Metallic Crimson-Burgundy Gloss!
    roughness: 0.14,
    metalness: 0.78,
    envMapIntensity: 1.55,
  });
  const trimGoldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    normalMap: textures?.metalNormal,
    normalScale: new THREE.Vector2(0.18, 0.18),
    roughnessMap: textures?.metalRough,
    metalnessMap: textures?.metalMetalness,
    roughness: 0.18,
    metalness: 0.92,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    normalMap: textures?.metalNormal,
    normalScale: new THREE.Vector2(0.15, 0.15),
    roughnessMap: textures?.metalRough,
    roughness: 0.1,
    metalness: 0.98,
    envMapIntensity: 1.6,
  });
  const interiorLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    normalMap: textures?.fabricNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughnessMap: textures?.fabricRough,
    roughness: 0.72,
  });
  const seatTanMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    normalMap: textures?.fabricNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughnessMap: textures?.fabricRough,
    roughness: 0.65,
  });
  const windshieldMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.06,
    metalness: 0.25,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const headlightHeroMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfff3b0,
    emissiveIntensity: 2.2, // Selective bloom glow!
    roughness: 0.1,
  });
  const brakeLightsMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.05,
    roughness: 0.15,
  });

  // Soft Gaussian PBR ground contact shadow under the car (ZERO MeshBasicMaterial!)
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 6.0),
    new THREE.MeshStandardMaterial({
      map: textures?.contactShadow,
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      roughness: 1.0,
      metalness: 0.0,
      depthWrite: false,
    }),
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.045;
  carGroup.add(shadowDisc);

  // Sculpted Beveled Lower GT Chassis (ExtrudeGeometry)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.32, -0.2);
  hullShape.lineTo(2.32, -0.2);
  hullShape.lineTo(2.34, 0.18);
  hullShape.lineTo(-2.34, 0.16);
  hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  hullGeo.center();
  hullGeo.rotateY(Math.PI / 2);
  const lowerHull = new THREE.Mesh(hullGeo, paintMat);
  lowerHull.position.set(0, 0.48, 0);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;

  // Sculpted Aerodynamic Sloped Hood (Beveled ExtrudeGeometry)
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(-0.78, -0.14);
  hoodShape.lineTo(0.76, -0.14);
  hoodShape.lineTo(0.76, 0.14);
  hoodShape.quadraticCurveTo(0.0, 0.15, -0.78, 0.02);
  hoodShape.closePath();
  const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 1.8,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  hoodGeo.center();
  hoodGeo.rotateY(Math.PI / 2);
  const frontHood = new THREE.Mesh(hoodGeo, paintMat);
  frontHood.position.set(0, 0.81, -1.52);
  frontHood.castShadow = true;

  const goldHoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 1.54), trimGoldMat);
  goldHoodStripe.position.set(0, 0.96, -1.5);
  goldHoodStripe.rotation.x = 0.05;

  // Sculpted Beveled Rear Deck & Aero Spoiler
  const trunkShape = new THREE.Shape();
  trunkShape.moveTo(-0.56, -0.16);
  trunkShape.lineTo(0.56, -0.16);
  trunkShape.lineTo(0.56, 0.12);
  trunkShape.quadraticCurveTo(0.0, 0.18, -0.56, 0.16);
  trunkShape.closePath();
  const trunkGeo = new THREE.ExtrudeGeometry(trunkShape, {
    depth: 1.8,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  trunkGeo.center();
  trunkGeo.rotateY(Math.PI / 2);
  const rearTrunk = new THREE.Mesh(trunkGeo, paintMat);
  rearTrunk.position.set(0, 0.84, 1.72);
  rearTrunk.castShadow = true;

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.07, 0.28), trimGoldMat);
  spoiler.position.set(0, 1.12, 2.2);
  spoiler.castShadow = true;
  // Twin chrome exhaust tips
  for (const ex of [-0.62, 0.62]) {
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 12), chromeMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(ex, 0.34, 2.42);
    carGroup.add(exhaust);
  }
  carGroup.add(lowerHull, frontHood, goldHoodStripe, rearTrunk, spoiler);

  // Side doors + sculpted aerodynamic side mirrors (leaving open airy interior cockpit so first-person camera never clips!)
  for (const sx of [-0.98, 0.98]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 2.05), paintMat);
    door.position.set(sx, 0.82, 0.18);
    door.castShadow = true;
    const mirror = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.12, 4, 8), trimGoldMat);
    mirror.rotation.z = Math.PI / 2;
    mirror.position.set(sx + Math.sign(sx) * 0.14, 1.04, -0.58);
    carGroup.add(door, mirror);
  }

  // Beveled Sculpted Roof + thin A/C pillars + panoramic clearcoat windshield
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.88, -0.04);
  roofShape.lineTo(0.88, -0.04);
  roofShape.quadraticCurveTo(0.0, 0.08, -0.88, 0.02);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 1.66,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  roofGeo.center();
  roofGeo.rotateY(Math.PI / 2);
  const roof = new THREE.Mesh(roofGeo, paintMat);
  roof.position.set(0, 1.58, 0.35);
  roof.castShadow = true;

  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.78), windshieldMat);
  windshield.position.set(0, 1.26, -0.74);
  windshield.rotation.x = -0.62;
  carGroup.add(roof, windshield);

  for (const sx of [-0.88, 0.88]) {
    // Front A-pillars
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), darkMetal);
    aPillar.position.set(sx, 1.28, -0.7);
    aPillar.rotation.x = -0.58;
    // Rear C-pillars
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.12), paintMat);
    cPillar.position.set(sx, 1.28, 1.22);
    cPillar.rotation.x = 0.42;
    carGroup.add(aPillar, cPillar);
  }

  // Detailed First-Person Cockpit: Leather Dashboard, Instrument Cluster, Rear-View Mirror & ROTATING Steering Wheel!
  const dashboard = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.36, 0.56), interiorLeatherMat);
  dashboard.position.set(0, 0.9, -0.64);
  const dashTrim = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.05, 0.06), trimGoldMat);
  dashTrim.position.set(0, 1.04, -0.36);
  const rearMirror = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.06), darkMetal);
  rearMirror.position.set(0, 1.46, -0.55);
  carGroup.add(dashboard, dashTrim, rearMirror);

  // Driver & Passenger Tan Leather Bucket Seats
  for (const sx of [-0.45, 0.45]) {
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.14), seatTanMat);
    seatBack.position.set(sx, 0.95, 0.58);
    seatBack.rotation.x = 0.16;
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.52), seatTanMat);
    seatBase.position.set(sx, 0.62, 0.32);
    carGroup.add(seatBack, seatBase);
  }

  // Animated Steering Wheel Group (Driver side = -X in Spain!)
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(-0.45, 1.04, -0.35);
  steeringWheel.rotation.x = -0.38; // Ergonomic tilt toward driver!
  const swRim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.026, 10, 24), interiorLeatherMat);
  const swHub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), trimGoldMat);
  swHub.rotation.x = Math.PI / 2;
  const swSpokeH = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.032, 0.025), chromeMat);
  const swSpokeV = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.17, 0.025), chromeMat);
  swSpokeV.position.y = -0.08;
  steeringWheel.add(swRim, swHub, swSpokeH, swSpokeV);
  carGroup.add(steeringWheel);

  // Front Grille, Glowing LED DRL Headlights, Taillights & DIRECTOR License Plates
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 0.08), chromeMat);
  grille.position.set(0, 0.56, -2.38);
  for (const sx of [-0.74, 0.74]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.1), headlightHeroMat);
    hl.position.set(sx, 0.66, -2.37);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.1), brakeLightsMat);
    tl.position.set(sx, 0.68, 2.37);
    carGroup.add(hl, tl);
  }
  const plateTex = createSignTexture('DIRECTOR · NEIRA', 'IES ADRIAN NEIRA', '#d97706', maxAnisotropy);
  extraTextures.push(plateTex);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, color: 0xffffff, roughness: 0.32 });
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.2, 0.04), plateMat);
  frontPlate.position.set(0, 0.4, -2.41);
  frontPlate.rotation.y = Math.PI;
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.2, 0.04), plateMat);
  rearPlate.position.set(0, 0.46, 2.41);
  carGroup.add(grille, frontPlate, rearPlate);

  // 4 Sculpted Wheels (Torus-beveled Tire + 5-Spoke Chrome Alloy Rim + Gold Center Cap) with Front Steering Pivots!
  const heroTireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 18);
  heroTireGeo.rotateZ(Math.PI / 2);
  const heroRimRingGeo = new THREE.TorusGeometry(0.23, 0.035, 8, 18);
  heroRimRingGeo.rotateY(Math.PI / 2);
  const heroHubGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.31, 12);
  heroHubGeo.rotateZ(Math.PI / 2);
  const heroSpokeGeo = new THREE.BoxGeometry(0.29, 0.42, 0.045);

  const frontWheelPivots: THREE.Group[] = [];
  const wheelMeshes: THREE.Object3D[] = [];
  const heroWheelSpecs: Array<{ x: number; z: number; isFront: boolean }> = [
    { x: -1.08, z: -1.42, isFront: true },
    { x: 1.08, z: -1.42, isFront: true },
    { x: -1.08, z: 1.42, isFront: false },
    { x: 1.08, z: 1.42, isFront: false },
  ];
  for (const ws of heroWheelSpecs) {
    const pivot = new THREE.Group();
    pivot.position.set(ws.x, 0.38, ws.z);
    const wheelSpinGroup = new THREE.Group();
    const tire = new THREE.Mesh(heroTireGeo, tireMat);
    tire.castShadow = true;
    const rimRingOuter = new THREE.Mesh(heroRimRingGeo, chromeMat);
    rimRingOuter.position.x = ws.x < 0 ? -0.13 : 0.13;
    const hub = new THREE.Mesh(heroHubGeo, trimGoldMat);
    wheelSpinGroup.add(tire, rimRingOuter, hub);
    for (let sp = 0; sp < 5; sp++) {
      const spoke = new THREE.Mesh(heroSpokeGeo, chromeMat);
      spoke.rotation.x = (sp * Math.PI) / 5;
      wheelSpinGroup.add(spoke);
    }
    pivot.add(wheelSpinGroup);
    carGroup.add(pivot);
    if (ws.isFront) frontWheelPivots.push(pivot);
    wheelMeshes.push(wheelSpinGroup);
  }

  g.add(carGroup);
  parent.add(g);

  return {
    group: carGroup,
    steeringWheel,
    frontWheelPivots,
    wheelMeshes,
    brakeLightsMat,
    extraTextures,
  };
}
