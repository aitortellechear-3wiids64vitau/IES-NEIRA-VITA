import * as THREE from 'three';
import { MISSION_CENTER } from './schoolLayout';
import type { SchoolTextureBundle } from './textures';

export interface MissionCenterRig {
  group: THREE.Group;
  radarDish: THREE.Group;
  holoRing: THREE.Mesh;
  beaconCrown: THREE.Mesh;
  createdTextures: THREE.CanvasTexture[];
}

function makeCanvasTex(
  canvas: HTMLCanvasElement,
  maxAniso: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAniso, 4);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Exterior illuminated architectural marquee for the Mission Center HQ.
 */
function createExteriorMarqueeTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 1024, 256);
  bg.addColorStop(0, '#18130f');
  bg.addColorStop(0.5, '#261d16');
  bg.addColorStop(1, '#18130f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  // Brushed antique brass frame
  ctx.strokeStyle = '#d4a359';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 1000, 232);
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 976, 208);

  // Crest emblem left & right (compact radius & outer margin so text never touches!)
  for (const cx of [64, 960]) {
    ctx.beginPath();
    ctx.arc(cx, 128, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#332417';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#eab308';
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', cx, 130);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f5d08a';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('CENTRO DE MISIONES DEL DIRECTOR', 512, 112);

  ctx.fillStyle = '#faf6ee';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('IES ADRIAN NEIRA · +5.400 MISIONES · OPERACIONES DEL CAMPUS', 512, 168);

  ctx.fillStyle = '#d4a359';
  ctx.font = '600 18px monospace';
  ctx.fillText('ACCESO DIRECTIVO · PULSA [E] EN EL PUESTO DE MANDO INTERIOR', 512, 208);

  return makeCanvasTex(c, maxAniso);
}

/**
 * Giant illuminated interior Tactical Campus Operations Map & Live Mission Board.
 */
function createTacticalWallTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle blueprint grid
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Header strip
  ctx.fillStyle = '#1b1612';
  ctx.fillRect(0, 0, 1024, 62);
  ctx.fillStyle = '#d4a359';
  ctx.fillRect(0, 60, 1024, 3);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#f5d08a';
  ctx.fillText('MAPA TÁCTICO DE OPERACIONES · IES ADRIAN NEIRA', 28, 41);
  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('5.400 MISIONES ACTIVABLES · 12 CATEGORÍAS', 600, 40);

  // Left: Stylized Campus Sector Map (X: 28..640, Y: 82..486)
  ctx.fillStyle = '#111827';
  ctx.fillRect(28, 82, 610, 404);
  ctx.strokeStyle = '#d4a359';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 82, 610, 404);

  const zones = [
    { x: 48, y: 100, w: 195, h: 112, col: '#1e3a5f', border: '#38bdf8', name: 'MEGA PARKING 7×' },
    { x: 262, y: 98, w: 355, h: 162, col: '#4c1d2e', border: '#fb7185', name: 'PARQUE NEIRALAND 7×' },
    { x: 48, y: 224, w: 150, h: 80, col: '#451a1a', border: '#f87171', name: 'PISTA ATLETISMO' },
    { x: 212, y: 226, w: 108, h: 58, col: '#422006', border: '#f59e0b', name: 'TORRE 20P' },
    { x: 208, y: 298, w: 118, h: 66, col: '#14532d', border: '#4ade80', name: 'ESTADIO' },
    { x: 344, y: 280, w: 86, h: 68, col: '#0c4a6e', border: '#38bdf8', name: 'PISCINA' },
    { x: 446, y: 280, w: 166, h: 98, col: '#431407', border: '#fb923c', name: 'GIMNASIO 10×' },
    { x: 48, y: 378, w: 382, h: 92, col: '#14532d', border: '#22c55e', name: '130 PISTAS DEPORTIVAS' },
    { x: 468, y: 394, w: 130, h: 74, col: '#3b2610', border: '#facc15', name: '★ CENTRO MISIONES' },
  ];

  for (const z of zones) {
    ctx.fillStyle = z.col;
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.strokeStyle = z.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = '#faf6ee';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(z.name, z.x + 8, z.y + z.h / 2 + 5);
  }

  // Right: Active Mission Ticker Panel (X: 658..996, Y: 82..486)
  ctx.fillStyle = '#141210';
  ctx.fillRect(658, 82, 338, 404);
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.65)';
  ctx.strokeRect(658, 82, 338, 404);

  ctx.fillStyle = '#f5d08a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('MISIONES DESTACADAS (~5 MIN)', 674, 114);

  const sampleFeed = [
    ['OP-0001', 'La fuga de la rana saltarina', 'Mascotas'],
    ['OP-0142', 'La Gran Noria canta ópera', 'NeiraLand'],
    ['OP-0876', 'Las 24 cintas en modo F1', 'Gimnasio 10×'],
    ['OP-1520', 'Robo de la receta de croquetas', 'Comedor'],
    ['OP-2910', 'El ascensor karaoke 20P', '20 Plantas'],
    ['OP-4388', 'Rally VIP en Mega Parking 7×', 'Parking 7×'],
    ['OP-5400', 'Leyenda del IES ADRIAN NEIRA', 'Legendaria'],
  ];

  sampleFeed.forEach(([code, title, cat], i) => {
    const ry = 136 + i * 48;
    ctx.fillStyle = i % 2 === 0 ? '#1d1915' : '#181411';
    ctx.fillRect(670, ry, 314, 40);
    ctx.fillStyle = '#d4a359';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(code, 680, ry + 17);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.fillText(cat, 890, ry + 17);
    ctx.fillStyle = '#faf6ee';
    ctx.font = '600 13px sans-serif';
    ctx.fillText(title, 680, ry + 34);
  });

  return makeCanvasTex(c, maxAniso);
}

/**
 * Curved Desk Monitor Screen texture for the Director's Mission Terminal.
 */
function createTerminalScreenTexture(maxAniso: number, title: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0e131b';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 304);

  ctx.fillStyle = '#1b1713';
  ctx.fillRect(10, 10, 492, 46);
  ctx.fillStyle = accent;
  ctx.font = 'bold 22px monospace';
  ctx.fillText(title, 24, 41);

  ctx.fillStyle = '#faf6ee';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('5.400 MISIONES LISTAS', 24, 102);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px sans-serif';
  ctx.fillText('Duración media: ~5 minutos reales', 24, 140);
  ctx.fillText('5 fases interactivas por misión', 24, 170);
  ctx.fillText('Recorrido por todo el campus', 24, 200);

  // Clean progress telemetry bars
  const bars = [0.92, 0.78, 0.86, 0.95];
  bars.forEach((v, idx) => {
    const by = 224 + idx * 20;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(24, by, 320, 12);
    ctx.fillStyle = accent;
    ctx.fillRect(24, by, Math.round(320 * v), 12);
  });

  ctx.fillStyle = '#d4a359';
  ctx.fillRect(366, 224, 120, 72);
  ctx.fillStyle = '#18130f';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('PULSA [E]', 378, 267);

  return makeCanvasTex(c, maxAniso);
}

/**
 * Builds the ultra-detailed PBR "Centro de Misiones del Director" right on the open
 * ground directly in front of the 10× Giant Gym (GIANT_GYM South portal at Z=172).
 */
export function buildMissionCenter(
  parent: THREE.Group,
  textures: SchoolTextureBundle,
  maxAniso: number,
): MissionCenterRig {
  const g = new THREE.Group();
  const createdTextures: THREE.CanvasTexture[] = [];

  const cx = MISSION_CENTER.centerX; // 368
  const cz = MISSION_CENTER.centerZ; // 210
  const hw = MISSION_CENTER.halfWidth; // 16 (32m wide)
  const hd = MISSION_CENTER.halfDepth; // 11 (22m deep)
  const H = MISSION_CENTER.height; // 8.2

  // Shared PBR Materials (warm architectural walnut, antique brass, travertine, dark bronze steel, glass)
  const plazaStoneMat = new THREE.MeshStandardMaterial({
    map: textures.courtyardPaving,
    normalMap: textures.pavingNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    color: 0xe2dcd0,
    roughness: 0.74,
    metalness: 0.05,
  });
  const plazaTrimMat = new THREE.MeshStandardMaterial({
    color: 0x3b3026,
    roughness: 0.55,
    metalness: 0.28,
  });
  const interiorFloorMat = new THREE.MeshStandardMaterial({
    map: textures.terrazzoFloor,
    normalMap: textures.terrazzoNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughnessMap: textures.terrazzoRough,
    color: 0xf7f2ea,
    roughness: 0.34,
    metalness: 0.08,
  });
  const walnutWoodMat = new THREE.MeshStandardMaterial({
    map: textures.woodDesk,
    normalMap: textures.woodNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    color: 0x6b4426,
    roughness: 0.4,
    metalness: 0.1,
  });
  const darkBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x26201c,
    roughness: 0.36,
    metalness: 0.78,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a359,
    roughness: 0.28,
    metalness: 0.85,
  });
  const plasterWallMat = new THREE.MeshStandardMaterial({
    map: textures.wallPlaster,
    normalMap: textures.wallNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: textures.wallRough,
    color: 0xf5efe6,
    roughness: 0.76,
    metalness: 0.04,
  });
  const soffitCedarMat = new THREE.MeshStandardMaterial({
    color: 0x4c3522,
    roughness: 0.68,
    metalness: 0.06,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xc8e4f4,
    roughness: 0.08,
    metalness: 0.24,
    envMapIntensity: 1.45,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const ceilingLightMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e7,
    emissive: 0xffe6b3,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });
  const holoMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.25,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.78,
  });
  const planterSoilMat = new THREE.MeshStandardMaterial({
    color: 0x3d2b1f,
    roughness: 0.95,
  });
  const shrubMat = new THREE.MeshStandardMaterial({
    color: 0x2d6a3e,
    roughness: 0.82,
  });
  const redCarpetMat = new THREE.MeshStandardMaterial({
    color: 0x8f1d1d,
    roughness: 0.88,
  });

  // =========================================================================
  // 1. GRAND APPROACH PLAZA & AVENUE CONNECTING TO GIANT GYM SOUTH PORTAL (Z=172)
  // =========================================================================
  const plazaSlab = new THREE.Mesh(new THREE.BoxGeometry(60, 0.14, 52), plazaStoneMat);
  plazaSlab.position.set(cx, 0.07, cz - 2);
  plazaSlab.receiveShadow = true;
  g.add(plazaSlab);

  // Connecting walkway from Gym South Portal (Z=172) to Mission Center Plaza (Z=182)
  const gymConnector = new THREE.Mesh(new THREE.BoxGeometry(18, 0.12, 16), plazaStoneMat);
  gymConnector.position.set(cx, 0.06, 178);
  gymConnector.receiveShadow = true;
  g.add(gymConnector);

  // Brass-edged red ceremonial runner leading smoothly from Gym avenue right up to the Command Desk (y=0.255 sits cleanly over plinth & interior floor!)
  const runner = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.03, 28), redCarpetMat);
  runner.position.set(cx, 0.255, 192.5);
  runner.receiveShadow = true;
  g.add(runner);
  for (const bx of [-2.7, 2.7]) {
    const brassEdge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 28), brassMat);
    brassEdge.position.set(cx + bx, 0.26, 192.5);
    g.add(brassEdge);
  }

  // Raised Pavilion Plinth & Interior Terrazzo Floor
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 2.4, 0.22, hd * 2 + 2.4), plazaTrimMat);
  plinth.position.set(cx, 0.11, cz);
  plinth.receiveShadow = true;
  g.add(plinth);

  const interiorFloor = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.24, hd * 2), interiorFloorMat);
  interiorFloor.position.set(cx, 0.12, cz);
  interiorFloor.receiveShadow = true;
  g.add(interiorFloor);

  // =========================================================================
  // 2. ARCHITECTURAL PAVILION SHELL (Glass Curtain Walls + Bronze Columns + Timber Roof)
  // =========================================================================
  // North Entrance Facade (facing Gym 10×!) — open 10m central portal (X: cx-5 .. cx+5)
  const northSideW = hw - 5; // 11m left & right wings
  for (const side of [-1, 1]) {
    const wx = cx + side * (5 + northSideW / 2);
    // Low travertine knee wall + panoramic glass curtain + top bronze transom
    const knee = new THREE.Mesh(new THREE.BoxGeometry(northSideW, 1.05, 0.42), plasterWallMat);
    knee.position.set(wx, 0.72, cz - hd);
    knee.castShadow = true;
    knee.receiveShadow = true;
    g.add(knee);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(northSideW - 0.3, H - 2.3, 0.12), glassMat);
    glass.position.set(wx, 1.25 + (H - 2.3) / 2, cz - hd);
    g.add(glass);

    const header = new THREE.Mesh(new THREE.BoxGeometry(northSideW, 1.2, 0.5), darkBronzeMat);
    header.position.set(wx, H - 0.6, cz - hd);
    g.add(header);
  }

  // Portal grand doorway frame (10m wide × 5.8m tall) with brass arch trim
  for (const sx of [-5.15, 5.15]) {
    const portalPillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, H, 0.65), darkBronzeMat);
    portalPillar.position.set(cx + sx, H / 2, cz - hd);
    portalPillar.castShadow = true;
    g.add(portalPillar);

    const brassStrip = new THREE.Mesh(new THREE.BoxGeometry(0.12, H - 1.2, 0.7), brassMat);
    brassStrip.position.set(cx + sx, H / 2 - 0.3, cz - hd);
    g.add(brassStrip);
  }
  const portalLintel = new THREE.Mesh(new THREE.BoxGeometry(10.8, 2.2, 0.65), darkBronzeMat);
  portalLintel.position.set(cx, H - 1.1, cz - hd);
  g.add(portalLintel);

  // South Facade (open 6m doorway X: cx-3..cx+3, solid backdrop for tactical wall beside it!)
  const southSideW = hw - 3; // 13m each wing
  for (const side of [-1, 1]) {
    const wx = cx + side * (3 + southSideW / 2);
    const sWall = new THREE.Mesh(new THREE.BoxGeometry(southSideW, H, 0.45), plasterWallMat);
    sWall.position.set(wx, H / 2, cz + hd);
    sWall.castShadow = true;
    sWall.receiveShadow = true;
    g.add(sWall);
  }
  const southLintel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 0.48), plasterWallMat);
  southLintel.position.set(cx, H - 1.1, cz + hd);
  g.add(southLintel);

  const southBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 0.54), brassMat);
  southBrassTrim.position.set(cx, H - 2.2, cz + hd);
  g.add(southBrassTrim);

  const southCrest = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 1.65),
    new THREE.MeshStandardMaterial({
      map: textures.crestPlaque,
      roughness: 0.35,
      metalness: 0.25,
    }),
  );
  southCrest.position.set(cx, H - 1.1, cz + hd - 0.26);
  southCrest.rotation.y = Math.PI;
  g.add(southCrest);

  // East & West Panoramic Glass + Bronze Mullion Walls
  for (const side of [-1, 1]) {
    const wx = cx + side * hw;
    const knee = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, hd * 2), plasterWallMat);
    knee.position.set(wx, 0.72, cz);
    knee.castShadow = true;
    knee.receiveShadow = true;
    g.add(knee);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.12, H - 2.3, hd * 2 - 0.5), glassMat);
    glass.position.set(wx, 1.25 + (H - 2.3) / 2, cz);
    g.add(glass);

    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, hd * 2 + 0.5), darkBronzeMat);
    topBeam.position.set(wx, H - 0.6, cz);
    g.add(topBeam);

    // Architectural bronze vertical mullions every 5.5m
    for (let mz = -hd; mz <= hd; mz += 5.5) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.32, H, 0.32), darkBronzeMat);
      mullion.position.set(wx, H / 2, cz + mz);
      mullion.castShadow = true;
      g.add(mullion);
    }
  }

  // Cantilevered Architectural Roof Canopy (smooth matte cedar soffit + bronze ribs — zero moiré!)
  const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 4.8, 0.68, hd * 2 + 6.8), darkBronzeMat);
  roofDeck.position.set(cx, H + 0.34, cz - 1.2);
  roofDeck.castShadow = true;
  roofDeck.receiveShadow = true;
  g.add(roofDeck);

  const roofWoodSoffit = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 3.6, 0.14, hd * 2 + 5.6), soffitCedarMat);
  roofWoodSoffit.position.set(cx, H - 0.02, cz - 1.2);
  g.add(roofWoodSoffit);

  // Architectural bronze acoustic ribs across the canopy ceiling
  for (let rx = -14; rx <= 14; rx += 4) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, hd * 2 + 5.2), darkBronzeMat);
    rib.position.set(cx + rx, H - 0.1, cz - 1.2);
    g.add(rib);
  }

  // Warm brass fascia trim wrapping all 4 edges of the roof
  const northFascia = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 5.0, 0.24, 0.18), brassMat);
  northFascia.position.set(cx, H + 0.34, cz - hd - 4.65);
  const southFascia = northFascia.clone();
  southFascia.position.z = cz + hd + 2.25;
  g.add(northFascia, southFascia);

  // Front Canopy Support Columns (2 sculptural pairs framing the main North entrance!)
  for (const colX of [-13.5, -6.2, 6.2, 13.5]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, H, 12), darkBronzeMat);
    col.position.set(cx + colX, H / 2, cz - hd - 3.6);
    col.castShadow = true;
    g.add(col);
    const colRing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.32, 12), brassMat);
    colRing.position.set(cx + colX, 0.45, cz - hd - 3.6);
    g.add(colRing);
  }

  // =========================================================================
  // 3. ILLUMINATED EXTERIOR MARQUEE (Eye-level Portal Header + Grand Roof Sign!)
  // =========================================================================
  const marqueeTex = createExteriorMarqueeTexture(maxAniso);
  createdTextures.push(marqueeTex);
  const marqueeMat = new THREE.MeshStandardMaterial({
    map: marqueeTex,
    emissive: 0xffffff,
    emissiveMap: marqueeTex,
    emissiveIntensity: 0.48,
    roughness: 0.3,
    metalness: 0.18,
  });

  // Eye-level Illuminated Portal Lintel Sign (immediately readable right above the 10m entrance!)
  const portalSignFace = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 1.9), marqueeMat);
  portalSignFace.position.set(cx, H - 1.1, cz - hd - 0.35);
  portalSignFace.rotation.y = Math.PI; // Faces North (-Z) right toward the arriving Director & Gym 10×!
  g.add(portalSignFace);

  // Grand Rooftop Marquee Sign mounted prominently atop the cantilevered entrance canopy!
  const marqueeBack = new THREE.Mesh(new THREE.BoxGeometry(22.4, 3.3, 0.42), darkBronzeMat);
  marqueeBack.position.set(cx, H + 2.15, cz - hd - 3.9);
  marqueeBack.castShadow = true;
  g.add(marqueeBack);

  const marqueeFrontFace = new THREE.Mesh(new THREE.PlaneGeometry(21.8, 2.95), marqueeMat);
  marqueeFrontFace.position.set(cx, H + 2.15, cz - hd - 4.13);
  marqueeFrontFace.rotation.y = Math.PI; // Faces North (-Z) right toward the 10× Gym!
  g.add(marqueeFrontFace);

  const marqueeRearFace = new THREE.Mesh(new THREE.PlaneGeometry(21.8, 2.95), marqueeMat);
  marqueeRearFace.position.set(cx, H + 2.15, cz - hd - 3.67);
  g.add(marqueeRearFace);

  // =========================================================================
  // 4. ROOFTOP OPERATIONS RADAR / SIGNAL BEACON CROWN (Animated!)
  // =========================================================================
  const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 1.2, 16), darkBronzeMat);
  mastBase.position.set(cx, H + 1.25, cz + 1.5);
  g.add(mastBase);

  const mastTower = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 4.4, 12), darkBronzeMat);
  mastTower.position.set(cx, H + 3.6, cz + 1.5);
  g.add(mastTower);

  const beaconCrown = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.75, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.65,
    }),
  );
  beaconCrown.position.set(cx, H + 6.45, cz + 1.5);
  g.add(beaconCrown);

  const radarDish = new THREE.Group();
  radarDish.position.set(cx, H + 5.15, cz + 1.5);
  const dishBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 0.45, 0.45, 18, 1, true),
    brassMat,
  );
  dishBowl.rotation.x = Math.PI * 0.38;
  dishBowl.position.z = 0.55;
  const dishSpike = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), darkBronzeMat);
  dishSpike.rotation.x = Math.PI * 0.38;
  dishSpike.position.z = 0.85;
  const dishRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.07, 8, 24), darkBronzeMat);
  dishRing.rotation.x = Math.PI * 0.38 + Math.PI / 2;
  dishRing.position.z = 0.72;
  radarDish.add(dishBowl, dishSpike, dishRing);
  g.add(radarDish);

  // =========================================================================
  // 5. RICH INTERIOR: GIANT TACTICAL WALL, HOLOGRAPHIC CAMPUS TABLE & COMMAND TERMINAL
  // =========================================================================
  // Interior recessed linear ceiling light strips
  for (const lz of [-6.5, 0, 6.5]) {
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(24, 0.1, 0.55), ceilingLightMat);
    lightBar.position.set(cx, H - 0.14, cz + lz);
    g.add(lightBar);
  }

  // A. Central Holographic Miniature Campus Table (placed cleanly behind Command Desk at cz + 4.4!)
  const tableX = cx;
  const tableZ = cz + 4.4;
  const holoPedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 0.92, 24), walnutWoodMat);
  holoPedestal.position.set(tableX, 0.68, tableZ);
  holoPedestal.castShadow = true;
  holoPedestal.receiveShadow = true;
  g.add(holoPedestal);

  const holoBrassRim = new THREE.Mesh(new THREE.TorusGeometry(2.32, 0.08, 10, 32), brassMat);
  holoBrassRim.rotation.x = Math.PI / 2;
  holoBrassRim.position.set(tableX, 1.14, tableZ);
  g.add(holoBrassRim);

  const holoGlassTop = new THREE.Mesh(
    new THREE.CylinderGeometry(2.26, 2.26, 0.06, 24),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.5 }),
  );
  holoGlassTop.position.set(tableX, 1.15, tableZ);
  g.add(holoGlassTop);

  // Miniature Glowing 3D Campus Skyline on the Holo-Table (Tower + Gym + Ferris Wheel + Stadium!)
  const miniTower = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.24), holoMat);
  miniTower.position.set(tableX - 0.35, 1.66, tableZ - 0.15);
  const miniGym = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.52), holoMat);
  miniGym.position.set(tableX + 0.72, 1.32, tableZ + 0.42);
  const miniStadium = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 8, 18), holoMat);
  miniStadium.rotation.x = Math.PI / 2;
  miniStadium.position.set(tableX - 0.35, 1.24, tableZ + 0.65);
  const miniFerris = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 18), holoMat);
  miniFerris.position.set(tableX + 0.68, 1.56, tableZ - 0.58);
  const miniHq = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.6 }),
  );
  miniHq.position.set(tableX + 0.72, 1.36, tableZ + 1.05);
  g.add(miniTower, miniGym, miniStadium, miniFerris, miniHq);

  const holoRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.92, 0.035, 8, 36),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
    }),
  );
  holoRing.rotation.x = Math.PI / 2;
  holoRing.position.set(tableX, 1.35, tableZ);
  g.add(holoRing);

  // B. Director's Curved Walnut & Brass Command Desk (PRIMARY [E] INTERACTABLE AT x=368, z=213.2!)
  const deskX = MISSION_CENTER.terminalPos.x;
  const deskZ = MISSION_CENTER.terminalPos.z;

  const deskMain = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.05, 1.45), walnutWoodMat);
  deskMain.position.set(deskX, 0.74, deskZ);
  deskMain.castShadow = true;
  deskMain.receiveShadow = true;
  g.add(deskMain);

  const deskTopTrim = new THREE.Mesh(new THREE.BoxGeometry(6.35, 0.08, 1.58), brassMat);
  deskTopTrim.position.set(deskX, 1.27, deskZ);
  g.add(deskTopTrim);

  // Glowing front badge strip on the Command Desk
  const deskGlowStrip = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.14, 0.06),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.15,
    }),
  );
  deskGlowStrip.position.set(deskX, 0.88, deskZ - 0.75);
  g.add(deskGlowStrip);

  // 3 Curved Command Monitors facing North (toward the approaching Director!)
  const screenTexCenter = createTerminalScreenTexture(maxAniso, 'TABLERO DE MISIONES', '#f59e0b');
  const screenTexSide = createTerminalScreenTexture(maxAniso, 'RADAR DEL CAMPUS', '#38bdf8');
  createdTextures.push(screenTexCenter, screenTexSide);

  const monMatCenter = new THREE.MeshStandardMaterial({
    map: screenTexCenter,
    emissive: 0xffffff,
    emissiveMap: screenTexCenter,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const monMatSide = new THREE.MeshStandardMaterial({
    map: screenTexSide,
    emissive: 0xffffff,
    emissiveMap: screenTexSide,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });

  const monitorConfigs = [
    { ox: 0, oz: 0.15, ry: Math.PI, w: 1.85, mat: monMatCenter },
    { ox: -1.95, oz: -0.05, ry: Math.PI + 0.26, w: 1.55, mat: monMatSide },
    { ox: 1.95, oz: -0.05, ry: Math.PI - 0.26, w: 1.55, mat: monMatSide },
  ];
  for (const mc of monitorConfigs) {
    const mGroup = new THREE.Group();
    mGroup.position.set(deskX + mc.ox, 1.95, deskZ + mc.oz);
    mGroup.rotation.y = mc.ry;
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(mc.w + 0.1, 1.08, 0.08), darkBronzeMat);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(mc.w, 0.98), mc.mat);
    screen.position.z = 0.045;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.12), darkBronzeMat);
    stand.position.y = -0.6;
    mGroup.add(bezel, screen, stand);
    g.add(mGroup);
  }

  // C. Two Giant Illuminated Interior Tactical Operations Walls (Left & Right South Backing Walls!)
  const tacTex = createTacticalWallTexture(maxAniso);
  createdTextures.push(tacTex);
  const tacScreenMat = new THREE.MeshStandardMaterial({
    map: tacTex,
    emissive: 0xffffff,
    emissiveMap: tacTex,
    emissiveIntensity: 0.52,
    roughness: 0.24,
  });
  for (const side of [-1, 1]) {
    const sx = cx + side * 9.5;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.6, 4.9, 0.24), darkBronzeMat);
    frame.position.set(sx, 3.85, cz + hd - 0.42);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 4.55), tacScreenMat);
    face.position.set(sx, 3.85, cz + hd - 0.56);
    face.rotation.y = Math.PI; // Faces North inside the pavilion!
    g.add(frame, face);
  }

  // D. Director's Briefing Lounge Chairs & Trophy Display Cabinets (East & West interior wings)
  for (const side of [-1, 1]) {
    const bx = cx + side * 12.2;
    // Walnut & glass trophy / mission medals cabinet
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.6, 5.2), walnutWoodMat);
    cab.position.set(bx + side * 1.9, 1.52, cz - 1.5);
    cab.castShadow = true;
    g.add(cab);

    // Golden trophies on display shelves
    for (let t = 0; t < 4; t++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.42, 10), brassMat);
      cup.position.set(bx + side * 1.28, 1.72, cz - 3.3 + t * 1.2);
      g.add(cup);
    }

    // Briefing armchair row
    for (let cIdx = 0; cIdx < 3; cIdx++) {
      const czSeat = cz - 5.2 + cIdx * 2.2;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.95), darkBronzeMat);
      seat.position.set(bx - side * 1.2, 0.48, czSeat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.95, 0.95), walnutWoodMat);
      back.position.set(bx - side * 0.82, 0.82, czSeat);
      g.add(seat, back);
    }
  }

  // =========================================================================
  // 6. EXTERIOR PLAZA LANDSCAPING: TWIN FLAGPOLES, PLANTERS & ILLUMINATED BOLLARDS
  // =========================================================================
  const flagMatGold = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const flagMatNavy = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });

  for (const side of [-1, 1]) {
    const fx = cx + side * 18.5;
    const fz = cz - hd - 9.5;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 11.5, 10), brassMat);
    pole.position.set(fx, 5.75, fz);
    pole.castShadow = true;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), brassMat);
    finial.position.set(fx, 11.6, fz);
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.8),
      side < 0 ? flagMatGold : flagMatNavy,
    );
    flag.position.set(fx + 1.65, 10.2, fz);
    g.add(pole, finial, flag);

    // Architectural stone planters with manicured shrubs
    for (const pz of [cz - hd - 6.5, cz - hd - 11.5]) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.75, 1.8), plazaTrimMat);
      box.position.set(cx + side * 10.5, 0.5, pz);
      box.castShadow = true;
      const soil = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.45), planterSoilMat);
      soil.position.set(cx + side * 10.5, 0.86, pz);
      g.add(box, soil);

      for (const ox of [-0.9, 0, 0.9]) {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), shrubMat);
        bush.position.set(cx + side * 10.5 + ox, 1.22, pz);
        bush.scale.set(1.0, 0.85, 1.0);
        g.add(bush);
      }
    }
  }

  // Illuminated avenue bollards lining the walkway between the 10× Gym and Mission Center
  const bollardGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.2,
  });
  for (const side of [-1, 1]) {
    for (let bz = 180; bz <= 196; bz += 4) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.95, 8), darkBronzeMat);
      post.position.set(cx + side * 4.4, 0.55, bz);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 8), bollardGlowMat);
      lamp.position.set(cx + side * 4.4, 0.98, bz);
      g.add(post, lamp);
    }
  }

  parent.add(g);

  return {
    group: g,
    radarDish,
    holoRing,
    beaconCrown,
    createdTextures,
  };
}
