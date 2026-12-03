import * as THREE from 'three';
import { AMUSEMENT_PARK } from './schoolLayout';
import type { SchoolTextureBundle } from './textures';
import type { AmusementParkRig } from './campusExpansionProps';

// ============================================================================
// PROCEDURAL THEME-PARK PBR & GRAPHICS TEXTURES (100% Offscreen Canvas)
// ============================================================================

function finalizeTex(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  wrap = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = Math.min(maxAnisotropy, 4);
  tex.needsUpdate = true;
  return tex;
}

/** Warm European theme-park stone paver mosaic with subtle weathering and mortar joints. */
function createParkPlazaTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#ddd0bc';
  ctx.fillRect(0, 0, 512, 512);

  const tones = ['#e4d7c3', '#d9cab2', '#e9decb', '#d2c2aa', '#dfd2be'];
  const tile = 64;
  for (let gy = 0; gy < 8; gy++) {
    for (let gx = 0; gx < 8; gx++) {
      const idx = (gx * 7 + gy * 13) % tones.length;
      ctx.fillStyle = tones[idx];
      const offset = gy % 2 === 0 ? 0 : tile / 2;
      const x = (gx * tile + offset) % 512;
      const y = gy * tile;
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      // Subtle warm highlight on top-left edge
      ctx.fillStyle = 'rgba(255,250,240,0.22)';
      ctx.fillRect(x + 2, y + 2, tile - 4, 3);
      ctx.fillStyle = 'rgba(105,86,65,0.16)';
      ctx.fillRect(x + 2, y + tile - 5, tile - 4, 3);
    }
  }
  // Decorative subtle terracotta diamond inlays at intersections
  ctx.fillStyle = 'rgba(180, 92, 68, 0.32)';
  for (let y = 0; y <= 512; y += 128) {
    for (let x = 0; x <= 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y - 10);
      ctx.lineTo(x + 10, y);
      ctx.lineTo(x, y + 10);
      ctx.lineTo(x - 10, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Fine stone grain
  for (let i = 0; i < 1800; i++) {
    const px = (i * 197) % 512;
    const py = (i * 353) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(90,72,54,0.06)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(px, py, 2, 2);
  }
  return finalizeTex(c, maxAnisotropy, 44, 36, true);
}

/** Festive herringbone/interlocking brick promenade with granite border stripes. */
function createMidwayBrickTexture(
  primaryHex: string,
  secondaryHex: string,
  maxAnisotropy: number,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Cream granite border edges
  ctx.fillStyle = '#e7dfd1';
  ctx.fillRect(0, 0, 512, 512);

  // Inner colored brick corridor
  ctx.fillStyle = primaryHex;
  ctx.fillRect(36, 0, 440, 512);

  // Brick joints & tonal variation
  const bw = 44;
  const bh = 24;
  for (let row = 0; row < 22; row++) {
    const stagger = row % 2 === 0 ? 0 : bw / 2;
    for (let col = 0; col < 11; col++) {
      const x = 38 + col * bw - stagger;
      const y = row * bh;
      if (x + bw < 38 || x > 474) continue;
      ctx.fillStyle = (row + col) % 3 === 0 ? secondaryHex : primaryHex;
      ctx.fillRect(Math.max(38, x + 1), y + 1, Math.min(bw - 2, 474 - Math.max(38, x + 1)), bh - 2);
    }
  }

  // Gold accent border lines
  ctx.fillStyle = '#eab308';
  ctx.fillRect(32, 0, 6, 512);
  ctx.fillRect(474, 0, 6, 512);

  // Subtle center medallion dashes
  ctx.fillStyle = 'rgba(254, 240, 138, 0.36)';
  for (let y = 32; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(256, y - 16);
    ctx.lineTo(272, y);
    ctx.lineTo(256, y + 16);
    ctx.lineTo(240, y);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTex(c, maxAnisotropy, repeatX, repeatY, true);
}

/** Crisp carnival striped fabric canopy with scalloped golden valance trim. */
function createStripedCanopyTexture(
  colorA: string,
  colorB: string,
  trimHex: string,
  stripePairs: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const totalStripes = stripePairs * 2;
  const sw = 512 / totalStripes;
  for (let i = 0; i < totalStripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * sw, 0, sw + 1, 512);
    // Subtle canvas fabric fold shading
    const grad = ctx.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0.14)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    grad.addColorStop(1, 'rgba(0,0,0,0.14)');
    ctx.fillStyle = grad;
    ctx.fillRect(i * sw, 0, sw + 1, 512);
  }

  // Ornate bottom valance border & scallops
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 458, 512, 16);
  for (let i = 0; i < totalStripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.beginPath();
    ctx.arc(i * sw + sw / 2, 474, sw * 0.52, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = trimHex;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  return finalizeTex(c, maxAnisotropy, 1, 1, true);
}

/** High-resolution 1024x192 vintage theme-park marquee sign with clamped text (zero clipping). */
function createParkMarqueeTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  // Rich radial-gradient marquee backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, bgHex);
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, bgHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 192);

  // Inner dark panel
  ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
  ctx.fillRect(16, 16, 992, 160);

  // Double gold/accent frame
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 1000, 168);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 980, 148);

  // Carnival bulb lights around border
  for (let x = 36; x <= 988; x += 42) {
    for (const y of [16, 176]) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const x of [16, 1008]) {
    for (let y = 44; y <= 148; y += 34) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Title text with warm glow & hard maxWidth clamp
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "Inter", system-ui, sans-serif';
  ctx.fillText(title, 512, subtitle ? 76 : 98, 920);

  if (subtitle) {
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#fde047';
    ctx.font = '700 28px "Inter", system-ui, sans-serif';
    ctx.fillText(subtitle, 512, 134, 920);
  }
  ctx.shadowBlur = 0;

  return finalizeTex(c, maxAnisotropy, 1, 1, false);
}

/** Illustrated Park Map Directory Board for NeiraLand 7x entrance plaza. */
function createParkMapBoardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext('2d')!;

  // Parchment-cream base with navy header
  ctx.fillStyle = '#fef9ef';
  ctx.fillRect(0, 0, 1024, 768);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 118);

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 1004, 748);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#facc15';
  ctx.font = '900 44px "Inter", system-ui, sans-serif';
  ctx.fillText('MAPA DE NEIRALAND 7×', 512, 54, 940);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 22px "Inter", system-ui, sans-serif';
  ctx.fillText('PARQUE DE ATRACCIONES · IES ADRIAN NEIRA · ¡BIENVENIDOS!', 512, 92, 940);

  // Stylized map diagram on left half
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(36, 142, 530, 586);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 142, 530, 586);

  // Park midways on map
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(110, 152, 22, 564);
  ctx.fillRect(46, 540, 510, 18);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(320, 152, 22, 564);
  ctx.fillRect(46, 320, 510, 18);

  // Numbered attraction pins
  const pins: Array<[number, number, string, string]> = [
    [90, 495, '1', '#e11d48'],
    [225, 510, '2', '#dc2626'],
    [152, 480, '3', '#7c3aed'],
    [82, 585, '4', '#b45309'],
    [146, 592, '5', '#eab308'],
    [95, 650, '6', '#0284c7'],
    [182, 650, '7', '#10b981'],
    [116, 330, '8', '#e11d48'],
    [495, 565, '9', '#6d28d9'],
    [455, 420, '10', '#06b6d4'],
    [398, 375, '11', '#f97316'],
    [188, 225, '12', '#f43f5e'],
  ];
  for (const [px, py, num, col] of pins) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 16px "Inter", system-ui, sans-serif';
    ctx.fillText(num, px, py + 6);
  }

  // "USTED ESTÁ AQUÍ" badge
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(72, 686, 184, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 15px "Inter", system-ui, sans-serif';
  ctx.fillText('★ ESTÁS AQUÍ (ENTRADA)', 164, 706, 174);

  // Legend on right half
  const legend: Array<[string, string, string]> = [
    ['1', 'Noria Panorámica 36m', '#e11d48'],
    ['2', 'Montaña Rusa El Dragón', '#dc2626'],
    ['3', 'Torre Caída Libre El Vértigo', '#7c3aed'],
    ['4', 'Galeón Pirata de Lepanto', '#b45309'],
    ['5', 'Gran Carrusel Real', '#eab308'],
    ['6', 'Choquemanía · Autos Choque', '#0284c7'],
    ['7', 'Sillas Voladoras Clásicas', '#10b981'],
    ['8', 'Gran Carpa de Circo Neira', '#e11d48'],
    ['9', 'Mansión del Terror Gótica', '#6d28d9'],
    ['10', 'Hyper-Coaster Huracán Azul', '#06b6d4'],
    ['11', 'El Péndulo Gigante 30m', '#f97316'],
    ['12', 'Gran Noria Norte 48m', '#f43f5e'],
  ];
  ctx.textAlign = 'left';
  legend.forEach(([num, label, col], idx) => {
    const y = 172 + idx * 46;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(610, y - 6, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 15px "Inter", system-ui, sans-serif';
    ctx.fillText(num, 610, y - 1);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 20px "Inter", system-ui, sans-serif';
    ctx.fillText(label, 636, y, 354);
  });

  return finalizeTex(c, maxAnisotropy, 1, 1, false);
}

/** Weathered nautical dark-oak galleon hull planking with gold trim & iron rivets. */
function createPirateWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#5c3418';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 42;
  for (let i = 0; i < 13; i++) {
    const y = i * plankH;
    ctx.fillStyle = i % 2 === 0 ? '#693b1c' : '#532d14';
    ctx.fillRect(0, y, 512, plankH - 3);
    ctx.fillStyle = '#2d1608';
    ctx.fillRect(0, y + plankH - 3, 512, 3);
    // Iron rivets
    ctx.fillStyle = '#1f2937';
    for (let x = 24; x < 512; x += 64) {
      ctx.beginPath();
      ctx.arc(x, y + plankH / 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Ornate gilded gold rail trim near top
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 32, 512, 22);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 36, 512, 6);

  return finalizeTex(c, maxAnisotropy, 2, 1, true);
}

/** Stitched canvas pirate sail with dramatic nautical crest emblem. */
function createPirateSailTexture(
  stripeColor: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#f5eedc';
  ctx.fillRect(0, 0, 512, 512);

  // Horizontal broad nautical stripes
  ctx.fillStyle = stripeColor;
  ctx.fillRect(0, 0, 512, 86);
  ctx.fillRect(0, 426, 512, 86);

  // Canvas stitching lines
  ctx.strokeStyle = 'rgba(120, 96, 68, 0.28)';
  ctx.lineWidth = 2;
  for (let x = 64; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Stylized nautical compass rose / golden anchor crest in center
  ctx.save();
  ctx.translate(256, 256);
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  ctx.stroke();

  // 8-point golden compass star
  ctx.fillStyle = '#facc15';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.lineTo(14, -14);
    ctx.lineTo(0, 0);
    ctx.lineTo(-14, -14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = stripeColor;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return finalizeTex(c, maxAnisotropy, 1, 1, false);
}

/** Gothic dark-slate haunted manor ashlar stone facade with eerie leaded glow windows. */
function createHauntedStoneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#1e2030';
  ctx.fillRect(0, 0, 512, 512);

  // Stone blocks
  const bh = 32;
  const bw = 64;
  for (let row = 0; row < 16; row++) {
    const off = row % 2 === 0 ? 0 : bw / 2;
    for (let col = -1; col < 9; col++) {
      const shade = 28 + ((row * 17 + col * 31) & 15);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 16})`;
      ctx.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
    }
  }
  // Subtle mossy streaks
  ctx.fillStyle = 'rgba(22, 101, 52, 0.16)';
  for (let x = 20; x < 512; x += 90) {
    ctx.fillRect(x, 0, 18, 512);
  }
  return finalizeTex(c, maxAnisotropy, 3, 2, true);
}

/** Shimmering fountain water surface texture. */
function createFountainWaterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createRadialGradient(256, 256, 18, 256, 256, 256);
  grad.addColorStop(0, '#67e8f9');
  grad.addColorStop(0.55, '#0ea5e9');
  grad.addColorStop(1, '#0369a1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let r = 36; r < 245; r += 28) {
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  return finalizeTex(c, maxAnisotropy, 1, 1, false);
}

/** Electrified metallic ceiling grid for the Bumper Cars arena. */
function createBumperGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  return finalizeTex(c, maxAnisotropy, 6, 5, true);
}

// ============================================================================
// MAIN AMUSEMENT PARK 7x BUILDER (ULTRA-DETAILED PBR + INSTANCED 60 FPS)
// ============================================================================

export function buildDetailedAmusementPark(
  parent: THREE.Group,
  maxAnisotropy: number,
  textures?: SchoolTextureBundle,
): AmusementParkRig {
  const g = new THREE.Group();
  const extraTextures: THREE.CanvasTexture[] = [];
  const dummy = new THREE.Object3D();

  // Global instanced collector for warm glowing carnival marquee bulbs across static arches, stalls & bunting!
  const warmBulbPositions: THREE.Vector3[] = [];
  const addBulb = (x: number, y: number, z: number) => {
    warmBulbPositions.push(new THREE.Vector3(x, y, z));
  };

  // --- Shared Procedural Textures ---
  const plazaTex = createParkPlazaTexture(maxAnisotropy);
  const redMidwayTex = createMidwayBrickTexture('#be123c', '#e11d48', maxAnisotropy, 1, 44);
  const redCrossTex = createMidwayBrickTexture('#be123c', '#e11d48', maxAnisotropy, 1, 56);
  const blueMidwayTex = createMidwayBrickTexture('#0369a1', '#0284c7', maxAnisotropy, 1, 44);
  const blueCrossTex = createMidwayBrickTexture('#0369a1', '#0284c7', maxAnisotropy, 1, 56);
  const redCreamStripeTex = createStripedCanopyTexture('#dc2626', '#fef3c7', '#eab308', 8, maxAnisotropy);
  const blueGoldStripeTex = createStripedCanopyTexture('#1d4ed8', '#fef9c3', '#f59e0b', 8, maxAnisotropy);
  const purpleGoldStripeTex = createStripedCanopyTexture('#6d28d9', '#fde68a', '#facc15', 8, maxAnisotropy);
  const emeraldCreamStripeTex = createStripedCanopyTexture('#047857', '#fef3c7', '#facc15', 6, maxAnisotropy);
  const pinkCreamStripeTex = createStripedCanopyTexture('#db2777', '#fff1f2', '#facc15', 6, maxAnisotropy);
  const pirateWoodTex = createPirateWoodTexture(maxAnisotropy);
  const pirateSailRedTex = createPirateSailTexture('#b91c1c', maxAnisotropy);
  const pirateSailNavyTex = createPirateSailTexture('#1d4ed8', maxAnisotropy);
  const hauntedStoneTex = createHauntedStoneTexture(maxAnisotropy);
  const fountainWaterTex = createFountainWaterTexture(maxAnisotropy);
  const bumperGridTex = createBumperGridTexture(maxAnisotropy);
  const parkMapTex = createParkMapBoardTexture(maxAnisotropy);

  extraTextures.push(
    plazaTex,
    redMidwayTex,
    redCrossTex,
    blueMidwayTex,
    blueCrossTex,
    redCreamStripeTex,
    blueGoldStripeTex,
    purpleGoldStripeTex,
    emeraldCreamStripeTex,
    pinkCreamStripeTex,
    pirateWoodTex,
    pirateSailRedTex,
    pirateSailNavyTex,
    hauntedStoneTex,
    fountainWaterTex,
    bumperGridTex,
    parkMapTex,
  );

  // --- Shared PBR Materials ---
  const plazaMat = new THREE.MeshStandardMaterial({
    map: plazaTex,
    normalMap: textures?.pavingNormal ?? null,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.86,
    metalness: 0.04,
  });
  const redWalkMat = new THREE.MeshStandardMaterial({ map: redMidwayTex, roughness: 0.78 });
  const redCrossWalkMat = new THREE.MeshStandardMaterial({ map: redCrossTex, roughness: 0.78 });
  const blueWalkMat = new THREE.MeshStandardMaterial({ map: blueMidwayTex, roughness: 0.78 });
  const blueCrossWalkMat = new THREE.MeshStandardMaterial({ map: blueCrossTex, roughness: 0.78 });

  const whiteSteel = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.62 });
  const creamPaint = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.56, metalness: 0.08 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.72 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.48, metalness: 0.78 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.24, metalness: 0.82 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.78 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.25 });
  const royalBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.34, metalness: 0.28 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.36, metalness: 0.22 });
  const purpleMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.36, metalness: 0.28 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.22 });
  const cyanMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.3 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.34, metalness: 0.2 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9, metalness: 0.05 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.84, metalness: 0.04 });
  const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.76, metalness: 0.04 });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x854d0e,
    map: textures?.woodDesk ?? null,
    normalMap: textures?.woodNormal ?? null,
    roughness: 0.68,
    metalness: 0.06,
  });
  const pirateWoodMat = new THREE.MeshStandardMaterial({ map: pirateWoodTex, roughness: 0.68, metalness: 0.08 });
  const pirateSailRedMat = new THREE.MeshStandardMaterial({
    map: pirateSailRedTex,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const pirateSailNavyMat = new THREE.MeshStandardMaterial({
    map: pirateSailNavyTex,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const redStripeCanopyMat = new THREE.MeshStandardMaterial({
    map: redCreamStripeTex,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const blueStripeCanopyMat = new THREE.MeshStandardMaterial({
    map: blueGoldStripeTex,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const purpleStripeCanopyMat = new THREE.MeshStandardMaterial({
    map: purpleGoldStripeTex,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const emeraldStripeCanopyMat = new THREE.MeshStandardMaterial({
    map: emeraldCreamStripeTex,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const pinkStripeCanopyMat = new THREE.MeshStandardMaterial({
    map: pinkCreamStripeTex,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const hauntedStoneMat = new THREE.MeshStandardMaterial({ map: hauntedStoneTex, roughness: 0.88, metalness: 0.08 });
  const hauntedRoofMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.72, metalness: 0.18 });

  // Reflective translucent glass & shimmering fountain water (standard PBR — avoids costly transmission extra scene pass!)
  const cabinGlassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.08,
    metalness: 0.28,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    map: fountainWaterTex,
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.22,
    envMapIntensity: 1.45,
    transparent: true,
    opacity: 0.88,
  });
  const waterJetMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.72,
    roughness: 0.15,
  });
  const warmBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfde047,
    emissiveIntensity: 1.45,
    roughness: 0.2,
  });
  const glowCyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.25,
    roughness: 0.22,
  });
  const glowPinkMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xec4899,
    emissiveIntensity: 1.25,
    roughness: 0.22,
  });
  const glowSpookyGreenMat = new THREE.MeshStandardMaterial({
    color: 0x86efac,
    emissive: 0x22c55e,
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });
  const glowSpookyAmberMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.25,
    roughness: 0.25,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef9c3,
    emissiveIntensity: 1.8,
    roughness: 0.1,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xfca5a5,
    emissive: 0xef4444,
    emissiveIntensity: 1.6,
    roughness: 0.15,
  });
  const foliageDarkMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
  const foliageLightMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.78 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.92 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3f2305, roughness: 0.95 });

  const gondolaPalette = [crimsonMat, royalBlueMat, emeraldMat, goldMat, purpleMat, orangeMat, cyanMat, pinkMat];
  const horseBodyMats = [
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.32, metalness: 0.08 }),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.36, metalness: 0.06 }),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.34, metalness: 0.12 }),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.34, metalness: 0.08 }),
  ];

  const parkW = AMUSEMENT_PARK.maxX - AMUSEMENT_PARK.minX;
  const parkD = AMUSEMENT_PARK.maxZ - AMUSEMENT_PARK.minZ;

  // =========================================================================
  // 1. TEXTURED COBBLED PLAZA & BRICK-BORDERED FESTIVE MIDWAYS
  // =========================================================================
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(parkW, 0.08, parkD), plazaMat);
  plaza.position.set(AMUSEMENT_PARK.centerX, 0.04, AMUSEMENT_PARK.centerZ);
  g.add(plaza);

  const mainMidway = new THREE.Mesh(new THREE.BoxGeometry(16, 0.04, parkD - 10), redWalkMat);
  mainMidway.position.set(134, 0.085, AMUSEMENT_PARK.centerZ);
  const eastMidway = new THREE.Mesh(new THREE.BoxGeometry(16, 0.04, parkD - 10), blueWalkMat);
  eastMidway.position.set(310, 0.085, AMUSEMENT_PARK.centerZ);

  const crossMidwaySouth = new THREE.Mesh(new THREE.BoxGeometry(14, 0.04, parkW - 14), redCrossWalkMat);
  crossMidwaySouth.rotation.y = Math.PI / 2;
  crossMidwaySouth.position.set(AMUSEMENT_PARK.centerX, 0.088, -66);

  const crossMidwayNorth = new THREE.Mesh(new THREE.BoxGeometry(14, 0.04, parkW - 14), blueCrossWalkMat);
  crossMidwayNorth.rotation.y = Math.PI / 2;
  crossMidwayNorth.position.set(AMUSEMENT_PARK.centerX, 0.088, -214);
  g.add(mainMidway, eastMidway, crossMidwaySouth, crossMidwayNorth);

  // =========================================================================
  // 2. MONUMENTAL GRAND ENTRANCE PORTALS + TICKET BOOTHS + DIRECTORY KIOSK
  // =========================================================================
  const buildGrandPortal = (
    x: number,
    z: number,
    rotY: number,
    title: string,
    subtitle: string,
    accentHex: string,
    withTicketKiosks: boolean,
  ) => {
    const portal = new THREE.Group();
    portal.position.set(x, 0, z);
    portal.rotation.y = rotY;

    const spanHalf = 8.4;
    // Ornate stone-plinth twin towers with steel truss columns & peaked finials
    for (const side of [-1, 1]) {
      const px = side * spanHalf;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.4), stoneTrimMat);
      plinth.position.set(px, 1.1, 0);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.35, 2.7), goldMat);
      cap.position.set(px, 2.35, 0);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 8.6, 12), crimsonMat);
      col.position.set(px, 6.7, 0);
      const collarMid = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.42, 12), goldMat);
      collarMid.position.set(px, 6.4, 0);
      const crownRing = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.78, 0.75, 12), goldMat);
      crownRing.position.set(px, 11.2, 0);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.2, 8), royalBlueMat);
      spire.position.set(px, 13.1, 0);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), goldMat);
      orb.position.set(px, 14.8, 0);
      portal.add(plinth, cap, col, collarMid, crownRing, spire, orb);

      // Decorative ticket kiosk flanking the main entrance
      if (withTicketKiosks) {
        const kx = side * 12.2;
        const kBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 2.8), crimsonMat);
        kBase.position.set(kx, 0.58, 0);
        const kGlass = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.45, 2.5), cabinGlassMat);
        kGlass.position.set(kx, 1.88, 0);
        for (const cx of [-1.45, 1.45]) {
          for (const cz of [-1.25, 1.25]) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 6), goldMat);
            post.position.set(kx + cx, 1.88, cz);
            portal.add(post);
          }
        }
        const kRoof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.65, 4), redStripeCanopyMat);
        kRoof.rotation.y = Math.PI / 4;
        kRoof.position.set(kx, 3.42, 0);
        const kCounter = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.16, 0.65), stoneTrimMat);
        kCounter.position.set(kx, 1.16, 1.55);
        portal.add(kBase, kGlass, kRoof, kCounter);
      }
    }

    // Sweeping arched steel truss spanning between the twin towers
    const archCurve = new THREE.Mesh(
      new THREE.TorusGeometry(spanHalf, 0.32, 10, 28, Math.PI),
      goldMat,
    );
    archCurve.position.set(0, 8.2, 0);
    const archInner = new THREE.Mesh(
      new THREE.TorusGeometry(spanHalf - 0.9, 0.18, 8, 28, Math.PI),
      whiteSteel,
    );
    archInner.position.set(0, 8.2, 0);
    portal.add(archCurve, archInner);

    // Horizontal marquee beam + high-res clamped double-sided sign
    const beam = new THREE.Mesh(new THREE.BoxGeometry(spanHalf * 2 + 1.0, 0.45, 1.2), darkSteel);
    beam.position.set(0, 9.6, 0);
    const signTex = createParkMarqueeTexture(title, subtitle, '#7f1d1d', accentHex, maxAnisotropy);
    extraTextures.push(signTex);
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35, metalness: 0.15 });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.8, 0.55), [
      goldMat,
      goldMat,
      goldMat,
      goldMat,
      signMat,
      signMat,
    ]);
    signBoard.position.set(0, 11.15, 0);
    const crestTop = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.4, 16), goldMat);
    crestTop.rotation.x = Math.PI / 2;
    crestTop.position.set(0, 13.1, 0);
    portal.add(beam, signBoard, crestTop);

    // Ornate brass stanchions with crimson velvet ropes framing the sides (wide 12m center walk-through!)
    for (const side of [-1, 1]) {
      const p1 = side * 6.9;
      const p2 = side * 5.3;
      for (const tx of [p1, p2]) {
        const baseDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.1, 10), goldMat);
        baseDisk.position.set(tx, 0.05, 0);
        const stPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.05, 8), goldMat);
        stPost.position.set(tx, 0.56, 0);
        const stKnob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), goldMat);
        stKnob.position.set(tx, 1.12, 0);
        portal.add(baseDisk, stPost, stKnob);
      }
      const ropeCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(p1, 0.96, 0),
        new THREE.Vector3((p1 + p2) / 2, 0.68, 0),
        new THREE.Vector3(p2, 0.96, 0),
      );
      const velvetRope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 8, 0.045, 6, false), crimsonMat);
      portal.add(velvetRope);
    }

    // Collect glowing arch bulbs in world space
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    for (let i = 1; i < 15; i++) {
      const a = (i / 15) * Math.PI;
      const lx = Math.cos(a) * spanHalf;
      const ly = 8.2 + Math.sin(a) * spanHalf;
      for (const lz of [-0.36, 0.36]) {
        addBulb(x + lx * cosR + lz * sinR, ly, z - lx * sinR + lz * cosR);
      }
    }

    g.add(portal);
  };

  buildGrandPortal(
    134,
    -18,
    0,
    'NEIRALAND 7× · PARQUE DE ATRACCIONES',
    'IES ADRIAN NEIRA · ENTRADA PRINCIPAL · 15 GRANDES ATRACCIONES',
    '#f43f5e',
    true,
  );
  buildGrandPortal(
    76,
    -66,
    Math.PI / 2,
    'ACCESO OESTE · NEIRALAND 7×',
    'CONEXIÓN DIRECTA CON EL INSTITUTO',
    '#eab308',
    false,
  );
  buildGrandPortal(
    310,
    10.5,
    0,
    'ACCESO ESTE · NEIRALAND 7×',
    'CONEXIÓN DIRECTA CON EL GIMNASIO 10×',
    '#0284c7',
    false,
  );
  buildGrandPortal(
    310,
    -204,
    0,
    'SECTOR NORTE · ZONA EXTREMA 7×',
    'HURACÁN AZUL · PÉNDULO GIGANTE · TORRE RELÁMPAGO 56M',
    '#0ea5e9',
    false,
  );

  // Welcome Park Map Directory Kiosk cleanly framed in the entrance plaza
  const mapKiosk = new THREE.Group();
  mapKiosk.position.set(123.5, 0, -7.2);
  mapKiosk.rotation.y = 0.5;
  for (const sx of [-1.85, 1.85]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.4, 8), darkSteel);
    post.position.set(sx, 1.7, 0);
    mapKiosk.add(post);
  }
  const mapFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.65, 0.24), woodMat);
  mapFrame.position.set(0, 2.0, 0);
  const mapFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.52, 2.42),
    new THREE.MeshStandardMaterial({ map: parkMapTex, roughness: 0.35 }),
  );
  mapFace.position.set(0, 2.0, 0.13);
  const mapFaceBack = mapFace.clone();
  mapFaceBack.rotation.y = Math.PI;
  mapFaceBack.position.z = -0.13;
  const mapCanopy = new THREE.Mesh(new THREE.ConeGeometry(2.75, 1.05, 4), redStripeCanopyMat);
  mapCanopy.rotation.y = Math.PI / 4;
  mapCanopy.position.set(0, 3.85, 0);
  mapKiosk.add(mapFrame, mapFace, mapFaceBack, mapCanopy);
  g.add(mapKiosk);

  // =========================================================================
  // 3. MONUMENTAL CENTRAL PLAZA FOUNTAIN (Main South Midway Crossroads)
  // =========================================================================
  const buildPlazaFountain = (fx: number, fz: number) => {
    const f = new THREE.Group();
    f.position.set(fx, 0, fz);

    // Stepped octagonal travertine stone pool rim
    const stepBase = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.32, 16), stoneTrimMat);
    stepBase.position.y = 0.16;
    const poolWall = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.6, 0.95, 16), stoneTrimMat);
    poolWall.position.y = 0.62;
    const poolCoping = new THREE.Mesh(new THREE.TorusGeometry(6.3, 0.24, 10, 24), creamPaint);
    poolCoping.rotation.x = Math.PI / 2;
    poolCoping.position.y = 1.1;
    const waterDisk = new THREE.Mesh(new THREE.CylinderGeometry(6.05, 6.05, 0.12, 24), waterMat);
    waterDisk.position.y = 0.92;

    // 3 sculpted rising fountain basins + golden finial star
    const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 1.8, 12), stoneTrimMat);
    ped1.position.y = 1.6;
    const bowl1 = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 1.4, 0.55, 16), creamPaint);
    bowl1.position.y = 2.55;
    const water1 = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.08, 16), waterMat);
    water1.position.y = 2.82;

    const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 1.45, 12), stoneTrimMat);
    ped2.position.y = 3.45;
    const bowl2 = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 0.8, 0.42, 16), creamPaint);
    bowl2.position.y = 4.2;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.75, 10), goldMat);
    spire.position.y = 5.25;
    const topOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), goldMat);
    topOrb.position.y = 6.2;

    f.add(stepBase, poolWall, poolCoping, waterDisk, ped1, bowl1, water1, ped2, bowl2, spire, topOrb);

    // 8 graceful arched crystal water jets spraying inward from outer basin to center
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const jetCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(Math.cos(a) * 5.2, 1.0, Math.sin(a) * 5.2),
        new THREE.Vector3(Math.cos(a) * 3.1, 4.1, Math.sin(a) * 3.1),
        new THREE.Vector3(Math.cos(a) * 1.4, 2.8, Math.sin(a) * 1.4),
      );
      const jet = new THREE.Mesh(new THREE.TubeGeometry(jetCurve, 12, 0.065, 6, false), waterJetMat);
      f.add(jet);
    }

    // 4 flower planter beds framing the fountain corners
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const px = Math.cos(a) * 8.6;
      const pz = Math.sin(a) * 8.6;
      const planter = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.0, 0.65, 10), stoneTrimMat);
      planter.position.set(px, 0.34, pz);
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), foliageLightMat);
      bush.position.set(px, 1.05, pz);
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 8, 6),
        i % 2 === 0 ? crimsonMat : goldMat,
      );
      bloom.position.set(px, 1.72, pz);
      f.add(planter, bush, bloom);
    }

    g.add(f);
  };
  buildPlazaFountain(134, -66);
  buildPlazaFountain(310, -214);

  // =========================================================================
  // 4. HELPER: ULTRA-DETAILED GIANT PANORAMIC FERRIS WHEEL (USED FOR BOTH!)
  // =========================================================================
  const buildDetailedFerrisWheel = (
    cx: number,
    cz: number,
    hubY: number,
    wheelRadius: number,
    title: string,
    subtitle: string,
    rimMat: THREE.Material,
    legMat: THREE.Material,
  ): { rotor: THREE.Group; gondolas: THREE.Group[] } => {
    const fw = new THREE.Group();
    fw.position.set(cx, 0, cz);

    const legSpreadX = wheelRadius * 0.56;
    const legSpreadZ = wheelRadius * 0.28;
    const legLen = Math.hypot(hubY, legSpreadX * 0.72);
    const legGeo = new THREE.CylinderGeometry(0.42, 0.64, legLen, 10);

    // 4 heavy concrete pier footers + A-frame steel legs + horizontal cross-braces
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const footer = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 2.2), concreteMat);
        footer.position.set(sx * legSpreadX, 0.55, sz * legSpreadZ);
        fw.add(footer);

        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(sx * (legSpreadX * 0.52), hubY * 0.5, sz * (legSpreadZ * 0.68));
        leg.rotation.z = sx * Math.atan2(legSpreadX * 0.85, hubY);
        leg.rotation.x = -sz * 0.08;
        fw.add(leg);
      }
      // Horizontal truss cross-bars between front & back leg on each side
      for (const frac of [0.32, 0.64]) {
        const y = hubY * frac;
        const xOff = sx * legSpreadX * (1 - frac * 0.78);
        const zSpan = legSpreadZ * (2 - frac * 0.65);
        const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, zSpan, 8), whiteSteel);
        brace.rotation.x = Math.PI / 2;
        brace.position.set(xOff, y, 0);
        fw.add(brace);
      }
    }

    // Main central axle beam & ornate center hub medallions
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, legSpreadZ * 1.45, 16), goldMat);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(0, hubY, 0);
    fw.add(axle);

    // Raised wooden boarding deck + railings + operator booth + ride marquee
    const deck = new THREE.Mesh(new THREE.BoxGeometry(12.5, 1.0, 9.5), woodMat);
    deck.position.set(0, 0.5, 0);
    const deckBorder = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.24, 10.0), stoneTrimMat);
    deckBorder.position.set(0, 0.12, 0);
    const opBooth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.7, 2.6), royalBlueMat);
    opBooth.position.set(7.6, 1.35, 3.8);
    const opGlass = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.1, 2.3), cabinGlassMat);
    opGlass.position.set(7.6, 2.0, 3.8);
    const opRoof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.1, 4), goldMat);
    opRoof.rotation.y = Math.PI / 4;
    opRoof.position.set(7.6, 3.25, 3.8);
    fw.add(deck, deckBorder, opBooth, opGlass, opRoof);

    // Branded entrance marquee arch in front of Ferris Wheel
    const signTex = createParkMarqueeTexture(title, subtitle, '#1e3a8a', '#facc15', maxAnisotropy);
    extraTextures.push(signTex);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 2.0, 0.35),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
    );
    signBoard.position.set(0, 4.4, legSpreadZ + 2.4);
    for (const sx of [-5.2, 5.2]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.6, 8), goldMat);
      p.position.set(sx, 2.3, legSpreadZ + 2.4);
      fw.add(p);
    }
    fw.add(signBoard);

    // --- ROTATING WHEEL ROTOR ---
    const rotor = new THREE.Group();
    rotor.position.set(0, hubY, 0);

    const rimHalfZ = wheelRadius > 18 ? 2.4 : 1.95;
    for (const rz of [-rimHalfZ, rimHalfZ]) {
      const outerRim = new THREE.Mesh(new THREE.TorusGeometry(wheelRadius, 0.38, 12, 48), rimMat);
      outerRim.position.z = rz;
      const midRim = new THREE.Mesh(new THREE.TorusGeometry(wheelRadius * 0.72, 0.24, 10, 40), goldMat);
      midRim.position.z = rz;
      const innerRim = new THREE.Mesh(new THREE.TorusGeometry(wheelRadius * 0.34, 0.2, 8, 28), whiteSteel);
      innerRim.position.z = rz;
      const hubStar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.45, 16), goldMat);
      hubStar.rotation.x = Math.PI / 2;
      hubStar.position.z = rz + Math.sign(rz) * 0.35;
      rotor.add(outerRim, midRim, innerRim, hubStar);
    }

    // Instanced radial spokes + rotating LED rim bulbs inside rotor!
    const spokeGeo = new THREE.CylinderGeometry(0.11, 0.11, wheelRadius * 2, 6);
    const spokeInst = new THREE.InstancedMesh(spokeGeo, whiteSteel, 16);
    let si = 0;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 8;
      for (const rz of [-rimHalfZ, rimHalfZ]) {
        dummy.position.set(0, 0, rz);
        dummy.rotation.set(0, 0, ang);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        spokeInst.setMatrixAt(si++, dummy.matrix);
      }
    }
    spokeInst.instanceMatrix.needsUpdate = true;
    spokeInst.computeBoundingSphere();
    rotor.add(spokeInst);

    // 64 Glowing rotating rim lights!
    const wheelBulbGeo = new THREE.SphereGeometry(0.24, 8, 6);
    const wheelBulbInst = new THREE.InstancedMesh(wheelBulbGeo, warmBulbMat, 64);
    let bi = 0;
    for (let i = 0; i < 32; i++) {
      const ang = (i * Math.PI * 2) / 32;
      const bx = Math.cos(ang) * wheelRadius;
      const by = Math.sin(ang) * wheelRadius;
      for (const rz of [-rimHalfZ - 0.35, rimHalfZ + 0.35]) {
        dummy.position.set(bx, by, rz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        wheelBulbInst.setMatrixAt(bi++, dummy.matrix);
      }
    }
    wheelBulbInst.instanceMatrix.needsUpdate = true;
    wheelBulbInst.computeBoundingSphere();
    rotor.add(wheelBulbInst);

    // 16 Detailed Panoramic Glass-Windowed Passenger Cabins
    const gondolas: THREE.Group[] = [];
    const crossBarGeo = new THREE.CylinderGeometry(0.11, 0.11, rimHalfZ * 2 + 0.3, 8);
    const hangerGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.05, 6);
    const cabinLowerGeo = new THREE.CylinderGeometry(1.18, 0.96, 1.05, 10);
    const cabinGlassGeo = new THREE.CylinderGeometry(1.14, 1.14, 0.98, 10);
    const cabinRoofGeo = new THREE.SphereGeometry(1.22, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const cabinFloorRimGeo = new THREE.TorusGeometry(1.16, 0.08, 6, 14);
    const seatGeo = new THREE.BoxGeometry(1.3, 0.35, 0.45);

    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI * 2) / 16;
      const gx = Math.cos(ang) * wheelRadius;
      const gy = Math.sin(ang) * wheelRadius;

      const bar = new THREE.Mesh(crossBarGeo, whiteSteel);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(gx, gy, 0);
      rotor.add(bar);

      const gond = new THREE.Group();
      gond.position.set(gx, gy, 0);

      const hanger = new THREE.Mesh(hangerGeo, darkSteel);
      hanger.position.y = -0.52;
      const domeRoof = new THREE.Mesh(cabinRoofGeo, whiteSteel);
      domeRoof.position.y = -1.1;
      const glassBand = new THREE.Mesh(cabinGlassGeo, cabinGlassMat);
      glassBand.position.y = -1.58;
      const lowerTub = new THREE.Mesh(cabinLowerGeo, gondolaPalette[i % gondolaPalette.length]);
      lowerTub.position.y = -2.42;
      const trimRing = new THREE.Mesh(cabinFloorRimGeo, goldMat);
      trimRing.rotation.x = Math.PI / 2;
      trimRing.position.y = -2.02;
      const bench = new THREE.Mesh(seatGeo, darkSteel);
      bench.position.set(0, -2.02, 0);

      gond.add(hanger, domeRoof, glassBand, lowerTub, trimRing, bench);
      rotor.add(gond);
      gondolas.push(gond);
    }

    fw.add(rotor);
    g.add(fw);
    return { rotor, gondolas };
  };

  const ferris1 = buildDetailedFerrisWheel(
    AMUSEMENT_PARK.ferrisPos.x,
    AMUSEMENT_PARK.ferrisPos.z,
    20.2,
    15.8,
    'NORIA PANORÁMICA NEIRA',
    '36 METROS DE ALTURA · 16 CABINAS PANORÁMICAS',
    crimsonMat,
    whiteSteel,
  );
  const ferris2 = buildDetailedFerrisWheel(
    AMUSEMENT_PARK.ferrisNorthPos.x,
    AMUSEMENT_PARK.ferrisNorthPos.z,
    26.5,
    20.8,
    'GRAN NORIA ESTRELLA 48M',
    'MIRADOR PANORÁMICO · SECTOR NORTE 7×',
    cyanMat,
    darkSteel,
  );

  // =========================================================================
  // 5. HELPER: ULTRA-DETAILED 3-RAIL ROLLER COASTER + STATION + SCULPTED TRAIN
  // =========================================================================
  const buildDetailedRollerCoaster = (
    points: THREE.Vector3[],
    stationPos: THREE.Vector3,
    title: string,
    subtitle: string,
    railMat: THREE.Material,
    spineMat: THREE.Material,
    supportMat: THREE.Material,
    leadCarMat: THREE.Material,
    carBodyMat: THREE.Material,
    accentHex: string,
    carCount: number,
  ): { curve: THREE.CatmullRomCurve3; cars: THREE.Group[] } => {
    const curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.45);

    // 1. Central heavy tubular spine
    const spineMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.36, 8, true), spineMat);
    g.add(spineMesh);

    // 2. Twin left/right elevated steel running rails computed along Frenet-like horizontal side vector
    const railSamples = 96;
    const leftPts: THREE.Vector3[] = [];
    const rightPts: THREE.Vector3[] = [];
    const worldUp = new THREE.Vector3(0, 1, 0);
    const tan = new THREE.Vector3();
    const side = new THREE.Vector3();
    const trackUp = new THREE.Vector3();

    for (let i = 0; i < railSamples; i++) {
      const t = i / railSamples;
      const p = curve.getPointAt(t);
      curve.getTangentAt(t, tan).normalize();
      side.crossVectors(tan, worldUp);
      if (side.lengthSq() < 0.001) side.set(1, 0, 0);
      side.normalize();
      trackUp.crossVectors(side, tan).normalize();

      leftPts.push(p.clone().addScaledVector(side, -0.78).addScaledVector(trackUp, 0.42));
      rightPts.push(p.clone().addScaledVector(side, 0.78).addScaledVector(trackUp, 0.42));
    }
    const leftRailCurve = new THREE.CatmullRomCurve3(leftPts, true);
    const rightRailCurve = new THREE.CatmullRomCurve3(rightPts, true);
    const leftRailMesh = new THREE.Mesh(new THREE.TubeGeometry(leftRailCurve, 150, 0.13, 6, true), railMat);
    const rightRailMesh = new THREE.Mesh(new THREE.TubeGeometry(rightRailCurve, 150, 0.13, 6, true), railMat);
    g.add(leftRailMesh, rightRailMesh);

    // 3. Instanced steel crossties uniting the central spine with both running rails
    const tieCount = 110;
    const tieGeo = new THREE.BoxGeometry(1.75, 0.2, 0.24);
    const tieInst = new THREE.InstancedMesh(tieGeo, spineMat, tieCount);
    const lookMat = new THREE.Matrix4();
    const targetPt = new THREE.Vector3();
    for (let i = 0; i < tieCount; i++) {
      const t = i / tieCount;
      const p = curve.getPointAt(t);
      curve.getTangentAt(t, tan).normalize();
      targetPt.copy(p).add(tan);
      lookMat.lookAt(targetPt, p, worldUp);
      dummy.position.set(p.x, p.y + 0.22, p.z);
      dummy.quaternion.setFromRotationMatrix(lookMat);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tieInst.setMatrixAt(i, dummy.matrix);
    }
    tieInst.instanceMatrix.needsUpdate = true;
    tieInst.computeBoundingSphere();
    g.add(tieInst);

    // 4. Instanced concrete footers + vertical tubular steel support columns + diagonal V-braces
    const supportCount = 38;
    const colGeo = new THREE.CylinderGeometry(0.32, 0.44, 1, 8);
    const footerGeo = new THREE.BoxGeometry(1.65, 0.75, 1.65);
    const colInst = new THREE.InstancedMesh(colGeo, supportMat, supportCount);
    const footerInst = new THREE.InstancedMesh(footerGeo, concreteMat, supportCount);
    const braceInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.22, 1, 6),
      supportMat,
      supportCount,
    );

    for (let i = 0; i < supportCount; i++) {
      const pt = curve.getPointAt(i / supportCount);
      const h = Math.max(1.2, pt.y - 0.15);

      dummy.rotation.set(0, 0, 0);
      dummy.position.set(pt.x, h / 2, pt.z);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      colInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(pt.x, 0.38, pt.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      footerInst.setMatrixAt(i, dummy.matrix);

      // Angled stabilizer brace for tall supports
      const braceH = h * 0.72;
      const sideSign = i % 2 === 0 ? 1 : -1;
      dummy.position.set(pt.x + sideSign * 1.4, braceH * 0.48, pt.z);
      dummy.rotation.set(0, 0, sideSign * 0.24);
      dummy.scale.set(1, Math.max(0.1, braceH), 1);
      dummy.updateMatrix();
      braceInst.setMatrixAt(i, dummy.matrix);
    }
    colInst.instanceMatrix.needsUpdate = true;
    footerInst.instanceMatrix.needsUpdate = true;
    braceInst.instanceMatrix.needsUpdate = true;
    colInst.computeBoundingSphere();
    footerInst.computeBoundingSphere();
    braceInst.computeBoundingSphere();
    g.add(colInst, footerInst, braceInst);

    // 5. Themed Coaster Boarding Station with pitched canopy roof, queue rails & control booth
    const st = new THREE.Group();
    st.position.copy(stationPos);

    const stPlatform = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.1, 16.5), stoneTrimMat);
    stPlatform.position.set(0, 1.05, 0);
    const stDeckTop = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.2, 16.7), woodMat);
    stDeckTop.position.set(0, 2.18, 0);
    st.add(stPlatform, stDeckTop);

    // 6 station roof columns + pitched dual-slope canopy roof
    for (const sx of [-4.6, 4.6]) {
      for (const sz of [-7.2, 0, 7.2]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 5.2, 8), darkSteel);
        col.position.set(sx, 4.7, sz);
        st.add(col);
      }
    }
    const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 17.6), railMat);
    roofLeft.position.set(-2.6, 8.2, 0);
    roofLeft.rotation.z = 0.26;
    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 17.6), railMat);
    roofRight.position.set(2.6, 8.2, 0);
    roofRight.rotation.z = -0.26;
    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 17.8), goldMat);
    ridgeCap.position.set(0, 9.0, 0);
    st.add(roofLeft, roofRight, ridgeCap);

    // Control booth & safety air-gates
    const booth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 3.2), darkSteel);
    booth.position.set(-3.4, 3.5, -5.2);
    const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.1, 2.6), cabinGlassMat);
    boothGlass.position.set(-3.4, 4.0, -5.2);
    st.add(booth, boothGlass);

    // High-res station marquee sign facing the midway
    const cSignTex = createParkMarqueeTexture(title, subtitle, '#0f172a', accentHex, maxAnisotropy);
    extraTextures.push(cSignTex);
    const cSign = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 2.1, 0.34),
      new THREE.MeshStandardMaterial({ map: cSignTex, roughness: 0.32 }),
    );
    cSign.position.set(0, 7.8, 8.9);
    const cSignSide = cSign.clone();
    cSignSide.rotation.y = -Math.PI / 2;
    cSignSide.position.set(-5.3, 7.8, 0);
    st.add(cSign, cSignSide);
    g.add(st);

    // 6. Sculpted Multi-Part Coaster Train Cars (headlights, bucket seats, harnesses, wheel bogies)
    const cars: THREE.Group[] = [];
    for (let i = 0; i < carCount; i++) {
      const car = new THREE.Group();
      const bodyMat = i === 0 ? leadCarMat : carBodyMat;

      // Lower chassis & sculpted side cowlings
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.42, 2.55), darkSteel);
      chassis.position.set(0, 0.38, 0);
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 2.48), bodyMat);
      sideL.position.set(-0.82, 0.72, 0);
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 2.48), bodyMat);
      sideR.position.set(0.82, 0.72, 0);
      const frontCowling = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.66, 0.72), bodyMat);
      frontCowling.position.set(0, 0.74, 1.05);
      const rearCowling = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.68, 0.42), bodyMat);
      rearCowling.position.set(0, 0.75, -1.14);
      car.add(chassis, sideL, sideR, frontCowling, rearCowling);

      // Lead car aerodynamic sculpted dragon/hurricane nose + glowing headlights!
      if (i === 0) {
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.35, 10), leadCarMat);
        nose.rotation.x = Math.PI / 2;
        nose.scale.set(1.08, 1.0, 0.62);
        nose.position.set(0, 0.68, 1.88);
        const crest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 1.1), goldMat);
        crest.position.set(0, 1.05, 1.5);
        car.add(nose, crest);
        for (const hx of [-0.54, 0.54]) {
          const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), headlightMat);
          hl.position.set(hx, 0.76, 1.48);
          car.add(hl);
        }
      }

      // Twin contoured bucket seats + bright yellow/gold overhead safety lap-bars
      for (const sx of [-0.38, 0.38]) {
        const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.85, 0.18), rubberMat);
        seatBack.position.set(sx, 0.96, -0.58);
        const seatPad = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.62), rubberMat);
        seatPad.position.set(sx, 0.62, -0.2);
        const harness = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 10, Math.PI), goldMat);
        harness.position.set(sx, 1.25, -0.35);
        harness.rotation.y = Math.PI / 2;
        car.add(seatBack, seatPad, harness);
      }

      // Wheel bogies clamping under the rails
      for (const wx of [-0.78, 0.78]) {
        for (const wz of [-0.85, 0.85]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 8), chromeMat);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(wx, 0.22, wz);
          car.add(wheel);
        }
      }

      // Rear taillights
      for (const tx of [-0.6, 0.6]) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.08), taillightMat);
        tl.position.set(tx, 0.82, -1.36);
        car.add(tl);
      }

      g.add(car);
      cars.push(car);
    }

    return { curve, cars };
  };

  const coaster1 = buildDetailedRollerCoaster(
    [
      new THREE.Vector3(198, 2.8, -46),
      new THREE.Vector3(198, 12.0, -72),
      new THREE.Vector3(204, 27.5, -104),
      new THREE.Vector3(228, 25.0, -114),
      new THREE.Vector3(244, 7.5, -96),
      new THREE.Vector3(242, 18.5, -68),
      new THREE.Vector3(240, 6.2, -38),
      new THREE.Vector3(234, 15.5, -16),
      new THREE.Vector3(212, 11.0, -12),
      new THREE.Vector3(198, 5.2, -26),
    ],
    new THREE.Vector3(196, 0, -46),
    'MONTAÑA RUSA · EL DRAGÓN',
    'VELOCIDAD EXTREMA · 28M DE ALTURA · DOBLE CAÍDA',
    crimsonMat,
    goldMat,
    whiteSteel,
    goldMat,
    crimsonMat,
    '#dc2626',
    5,
  );

  const coaster2 = buildDetailedRollerCoaster(
    [
      new THREE.Vector3(398, 3.2, -108),
      new THREE.Vector3(410, 18.0, -155),
      new THREE.Vector3(445, 38.0, -215),
      new THREE.Vector3(505, 33.0, -225),
      new THREE.Vector3(522, 9.5, -175),
      new THREE.Vector3(518, 25.5, -118),
      new THREE.Vector3(512, 8.5, -52),
      new THREE.Vector3(485, 22.0, -16),
      new THREE.Vector3(425, 13.5, -24),
      new THREE.Vector3(398, 6.0, -72),
    ],
    new THREE.Vector3(396, 0, -108),
    'HYPER-COASTER · HURACÁN AZUL',
    '38 METROS DE CIMA · ADRENALINA PURA · SECTOR 7×',
    cyanMat,
    royalBlueMat,
    darkSteel,
    glowCyanMat,
    royalBlueMat,
    '#06b6d4',
    5,
  );

  // =========================================================================
  // 6. HELPER: ULTRA-DETAILED OPEN-LATTICE FREE-FALL DROP TOWERS (BOTH!)
  // =========================================================================
  const buildDetailedDropTower = (
    dx: number,
    dz: number,
    height: number,
    title: string,
    subtitle: string,
    columnMat: THREE.Material,
    accentMat: THREE.Material,
    glowHaloMat: THREE.Material,
  ): THREE.Group => {
    const dt = new THREE.Group();
    dt.position.set(dx, 0, dz);

    // Stepped circular concrete launch plaza + perimeter safety railing
    const basePlaza = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 8.4, 0.55, 20), concreteMat);
    basePlaza.position.y = 0.28;
    const dangerRing = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.14, 8, 28), goldMat);
    dangerRing.rotation.x = Math.PI / 2;
    dangerRing.position.y = 0.6;
    dt.add(basePlaza, dangerRing);

    // Open-lattice 4-column steel truss tower + central cylindrical guide spine!
    const coreTube = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.96, height, 12), darkSteel);
    coreTube.position.y = height / 2;
    dt.add(coreTube);

    const trussHalf = 1.25;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, height, 8), columnMat);
        rail.position.set(sx * trussHalf, height / 2, sz * trussHalf);
        dt.add(rail);
      }
    }

    // Instanced horizontal bracing frames climbing the entire tower
    const ringLevels = Math.floor(height / 3.0);
    const braceGeo = new THREE.BoxGeometry(trussHalf * 2 + 0.3, 0.22, 0.22);
    const braceInst = new THREE.InstancedMesh(braceGeo, whiteSteel, ringLevels * 4);
    let bi = 0;
    for (let lv = 1; lv <= ringLevels; lv++) {
      const y = lv * 3.0;
      for (let side = 0; side < 4; side++) {
        const ang = (side * Math.PI) / 2;
        dummy.position.set(Math.sin(ang) * trussHalf, y, Math.cos(ang) * trussHalf);
        dummy.rotation.set(0, ang, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        braceInst.setMatrixAt(bi++, dummy.matrix);
      }
    }
    braceInst.instanceMatrix.needsUpdate = true;
    braceInst.computeBoundingSphere();
    dt.add(braceInst);

    // Copper magnetic eddy-current brake fins along bottom 8m
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 7.5, 0.72), brassMat);
      fin.position.set(Math.cos(a) * 1.45, 4.2, Math.sin(a) * 1.45);
      fin.rotation.y = -a;
      dt.add(fin);
    }

    // Illuminated spire crown + glowing LED beacon ring + aviation light
    const crownDeck = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.1, 1.4, 14), accentMat);
    crownDeck.position.y = height + 0.6;
    const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.22, 8, 24), glowHaloMat);
    crownHalo.rotation.x = Math.PI / 2;
    crownHalo.position.y = height + 0.8;
    const crownSpire = new THREE.Mesh(new THREE.ConeGeometry(1.7, 6.2, 10), goldMat);
    crownSpire.position.y = height + 4.3;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), taillightMat);
    beacon.position.y = height + 7.5;
    dt.add(crownDeck, crownHalo, crownSpire, beacon);

    // Queue Entrance Arch & Sign
    const signTex = createParkMarqueeTexture(title, subtitle, '#1e1b4b', '#a855f7', maxAnisotropy);
    extraTextures.push(signTex);
    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 1.8, 0.3),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
    );
    signMesh.position.set(0, 4.2, 8.4);
    for (const sx of [-4.2, 4.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.4, 8), columnMat);
      post.position.set(sx, 2.2, 8.4);
      dt.add(post);
    }
    dt.add(signMesh);
    g.add(dt);

    // --- DETAILED 12-SEAT CIRCULAR DROP GONDOLA CARRIAGE ---
    const carriage = new THREE.Group();
    carriage.position.set(dx, 3.2, dz);

    const centralCollar = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 1.75, 16), darkSteel);
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.42, 10, 24), accentMat);
    outerRing.rotation.x = Math.PI / 2;
    const ledUnderRing = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.16, 8, 24), glowHaloMat);
    ledUnderRing.rotation.x = Math.PI / 2;
    ledUnderRing.position.y = -0.45;
    const footRestRing = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.08, 6, 24), chromeMat);
    footRestRing.rotation.x = Math.PI / 2;
    footRestRing.position.y = -0.78;
    carriage.add(centralCollar, outerRing, ledUnderRing, footRestRing);

    const seatBackGeo = new THREE.BoxGeometry(0.68, 1.25, 0.24);
    const seatBaseGeo = new THREE.BoxGeometry(0.68, 0.22, 0.65);
    const harnessGeo = new THREE.TorusGeometry(0.32, 0.065, 6, 10, Math.PI);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const seatGrp = new THREE.Group();
      seatGrp.position.set(Math.cos(a) * 3.72, 0.05, Math.sin(a) * 3.72);
      seatGrp.rotation.y = -a + Math.PI / 2;

      const back = new THREE.Mesh(seatBackGeo, i % 2 === 0 ? crimsonMat : royalBlueMat);
      back.position.set(0, 0.22, -0.15);
      const pad = new THREE.Mesh(seatBaseGeo, rubberMat);
      pad.position.set(0, -0.32, 0.18);
      const bar = new THREE.Mesh(harnessGeo, goldMat);
      bar.position.set(0, 0.62, 0.12);
      bar.rotation.y = Math.PI / 2;
      seatGrp.add(back, pad, bar);
      carriage.add(seatGrp);
    }

    g.add(carriage);
    return carriage;
  };

  const dropTower1Carriage = buildDetailedDropTower(
    AMUSEMENT_PARK.dropTowerPos.x,
    AMUSEMENT_PARK.dropTowerPos.z,
    42,
    'TORRE DE CAÍDA · EL VÉRTIGO',
    '42 METROS DE CAÍDA LIBRE · FRENADO MAGNÉTICO',
    purpleMat,
    goldMat,
    glowPinkMat,
  );
  const dropTower2Carriage = buildDetailedDropTower(
    AMUSEMENT_PARK.dropTowerNorthPos.x,
    AMUSEMENT_PARK.dropTowerNorthPos.z,
    56,
    'TORRE RELÁMPAGO · 56M',
    'RÉCORD DE NEIRALAND 7× · ACELERACIÓN 4G',
    royalBlueMat,
    orangeMat,
    glowCyanMat,
  );

  // =========================================================================
  // 7. HELPER: ULTRA-DETAILED SWINGING PIRATE GALLEON SHIPS (BOTH!)
  // =========================================================================
  const buildDetailedPirateShip = (
    px: number,
    pz: number,
    title: string,
    subtitle: string,
    sailMat: THREE.Material,
    trimAccent: THREE.Material,
  ): THREE.Group => {
    const ps = new THREE.Group();
    ps.position.set(px, 0, pz);

    // Timber boarding dock with stone plinths + rope stanchion posts
    const dock = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.65, 11.2), woodMat);
    dock.position.set(0, 0.32, 0);
    const waterTrough = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.22, 6.2), waterMat);
    waterTrough.position.set(0, 0.62, 0);
    ps.add(dock, waterTrough);

    // Twin heavy A-frame riveted steel gantries + upper motor gearbox housing
    for (const dz of [-4.6, 4.6]) {
      for (const sx of [-1, 1]) {
        const footer = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 1.8), concreteMat);
        footer.position.set(sx * 5.2, 0.4, dz);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 17.5, 10), darkSteel);
        leg.position.set(sx * 2.8, 8.4, dz);
        leg.rotation.z = sx * 0.28;
        ps.add(footer, leg);
      }
      // Horizontal gantry cross-beam
      const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 6.2, 8), goldMat);
      cross.rotation.z = Math.PI / 2;
      cross.position.set(0, 8.2, dz);
      ps.add(cross);
    }
    const topAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 10.6, 12), goldMat);
    topAxle.rotation.x = Math.PI / 2;
    topAxle.position.set(0, 16.2, 0);
    const driveBox = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.4), trimAccent);
    driveBox.position.set(0, 16.5, 0);
    ps.add(topAxle, driveBox);

    // Branded ride marquee sign
    const pSignTex = createParkMarqueeTexture(title, subtitle, '#451a03', '#f59e0b', maxAnisotropy);
    extraTextures.push(pSignTex);
    const pSign = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 1.8, 0.3),
      new THREE.MeshStandardMaterial({ map: pSignTex, roughness: 0.4 }),
    );
    pSign.position.set(0, 4.1, 6.4);
    for (const sx of [-4.2, 4.2]) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 4.3, 8), woodMat);
      sp.position.set(sx, 2.15, 6.4);
      ps.add(sp);
    }
    ps.add(pSign);
    g.add(ps);

    // --- SWINGING GALLEON PIVOT ---
    const pivot = new THREE.Group();
    pivot.position.set(px, 16.2, pz);

    // Twin pairs of heavy steel suspension arms
    for (const sx of [-2.4, 2.4]) {
      for (const sz of [-1.75, 1.75]) {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 13.0, 8), darkSteel);
        arm.position.set(sx, -6.4, sz);
        arm.rotation.z = sx * 0.04;
        pivot.add(arm);
      }
    }

    // Multi-part sculpted wooden galleon hull (waist + tapered prow + towering stern castle!)
    const hullMid = new THREE.Mesh(new THREE.BoxGeometry(10.6, 2.4, 3.9), pirateWoodMat);
    hullMid.position.set(0, -12.8, 0);
    const keel = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.65, 2.4), barkMat);
    keel.position.set(0, -14.2, 0);

    // Sculpted bow prow + golden bowsprit + figurehead!
    const prow = new THREE.Mesh(new THREE.ConeGeometry(2.5, 4.4, 4), pirateWoodMat);
    prow.rotation.z = -Math.PI / 2;
    prow.rotation.x = Math.PI / 4;
    prow.scale.set(0.85, 1.0, 1.12);
    prow.position.set(7.1, -12.3, 0);
    const forecastle = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.35, 3.7), pirateWoodMat);
    forecastle.position.set(4.6, -11.3, 0);
    const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 4.8, 8), woodMat);
    bowsprit.rotation.z = -Math.PI / 2 + 0.32;
    bowsprit.position.set(8.6, -11.0, 0);
    const figurehead = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), goldMat);
    figurehead.position.set(8.8, -11.6, 0);

    // Towering ornate stern captain's castle with glowing amber leaded cabin windows & lantern!
    const stern = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, 4.05), pirateWoodMat);
    stern.position.set(-5.6, -11.1, 0);
    const sternGallery = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.15, 3.2), glowSpookyAmberMat);
    sternGallery.position.set(-7.52, -10.8, 0);
    const sternTrim = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.28, 4.25), goldMat);
    sternTrim.position.set(-5.6, -9.65, 0);
    const sternLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.65, 6), warmBulbMat);
    sternLantern.position.set(-7.6, -9.3, 0);

    pivot.add(hullMid, keel, prow, forecastle, bowsprit, figurehead, stern, sternGallery, sternTrim, sternLantern);

    // Row of recessed cannon ports along both flanks + gilded rail trim
    for (let c = -3; c <= 3; c++) {
      for (const sz of [-1.98, 1.98]) {
        const port = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.12), ironMat);
        port.position.set(c * 1.4, -12.6, sz);
        pivot.add(port);
      }
    }

    // 6 rows of passenger bench seats + silver lap bars inside the waist deck
    for (let r = -2; r <= 3; r++) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 3.3), trimAccent);
      seat.position.set(r * 1.25 - 0.5, -11.2, 0);
      const lapBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.25, 6), chromeMat);
      lapBar.rotation.x = Math.PI / 2;
      lapBar.position.set(r * 1.25 - 0.15, -10.95, 0);
      pivot.add(seat, lapBar);
    }

    // Tall central timber mast + crow's nest + yardarms + billowing curved canvas sail!
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 9.5, 8), woodMat);
    mast.position.set(0.4, -7.2, 0);
    const crowsNest = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.55, 0.85, 10), woodMat);
    crowsNest.position.set(0.4, -4.1, 0);
    for (const yy of [-5.2, -9.8]) {
      const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.4, 8), woodMat);
      yard.rotation.x = Math.PI / 2;
      yard.position.set(0.55, yy, 0);
      pivot.add(yard);
    }
    // Curved billowing canvas sail using partial CylinderGeometry arc
    const sailGeo = new THREE.CylinderGeometry(3.4, 3.4, 4.4, 14, 1, true, -Math.PI * 0.26, Math.PI * 0.52);
    const sail = new THREE.Mesh(sailGeo, sailMat);
    sail.position.set(-2.3, -7.5, 0);
    const mastFlag = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.8, 4), trimAccent);
    mastFlag.rotation.z = Math.PI / 2;
    mastFlag.position.set(-0.5, -2.55, 0);
    pivot.add(mast, crowsNest, sail, mastFlag);

    g.add(pivot);
    return pivot;
  };

  const pirateShip1Pivot = buildDetailedPirateShip(
    AMUSEMENT_PARK.pirateShipPos.x,
    AMUSEMENT_PARK.pirateShipPos.z,
    'GALEÓN PIRATA DE LEPANTO',
    'VAIVÉN 180° · AVENTURA NÁUTICA',
    pirateSailRedMat,
    crimsonMat,
  );
  const pirateShip2Pivot = buildDetailedPirateShip(
    AMUSEMENT_PARK.pirateShipNorthPos.x,
    AMUSEMENT_PARK.pirateShipNorthPos.z,
    'GALEÓN CORSARIO NEIRA',
    'TORMENTA EN ALTA MAR · SECTOR 7×',
    pirateSailNavyMat,
    royalBlueMat,
  );

  // =========================================================================
  // 8. HELPER: ULTRA-DETAILED GRAND MUSICAL CAROUSELS + SCULPTED HORSES (BOTH!)
  // =========================================================================
  const carouselHorses: THREE.Group[] = [];

  const buildSculptedCarouselHorse = (
    bodyMat: THREE.Material,
    saddleMat: THREE.Material,
  ): THREE.Group => {
    const h = new THREE.Group();
    // Rounded barrel torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.92, 6, 10), bodyMat);
    torso.rotation.x = Math.PI / 2;
    // Saddle blanket + golden trim
    const saddle = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.52, 10), saddleMat);
    saddle.rotation.x = Math.PI / 2;
    saddle.position.set(0, 0.06, -0.02);
    // Arched neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.72, 8), bodyMat);
    neck.position.set(0, 0.44, 0.54);
    neck.rotation.x = 0.42;
    // Sculpted head + tapered muzzle + ears
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.48), bodyMat);
    head.position.set(0, 0.72, 0.82);
    head.rotation.x = 0.28;
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, 0.16), goldMat);
    mane.position.set(0, 0.54, 0.42);
    mane.rotation.x = 0.35;
    // Flowing tail
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.65, 6), goldMat);
    tail.position.set(0, -0.1, -0.78);
    tail.rotation.x = -0.45;
    // 4 dynamically posed galloping legs
    const legGeo = new THREE.CylinderGeometry(0.065, 0.05, 0.72, 6);
    const fl = new THREE.Mesh(legGeo, bodyMat);
    fl.position.set(-0.16, -0.42, 0.42);
    fl.rotation.x = -0.38;
    const fr = new THREE.Mesh(legGeo, bodyMat);
    fr.position.set(0.16, -0.36, 0.48);
    fr.rotation.x = -0.68;
    const bl = new THREE.Mesh(legGeo, bodyMat);
    bl.position.set(-0.16, -0.42, -0.42);
    bl.rotation.x = 0.36;
    const br = new THREE.Mesh(legGeo, bodyMat);
    br.position.set(0.16, -0.44, -0.38);
    br.rotation.x = 0.18;

    h.add(torso, saddle, neck, head, mane, tail, fl, fr, bl, br);
    return h;
  };

  const buildDetailedCarousel = (
    cx: number,
    cz: number,
    radius: number,
    canopyMat: THREE.Material,
    fasciaMat: THREE.Material,
    title: string,
    subtitle: string,
  ): THREE.Group => {
    const car = new THREE.Group();
    car.position.set(cx, 0, cz);

    // Stepped wooden & gold-rimmed stationary foundation
    const stepOuter = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.9, radius + 1.2, 0.28, 28), stoneTrimMat);
    stepOuter.position.y = 0.14;
    const baseDeck = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.2, radius + 0.4, 0.52, 28), goldMat);
    baseDeck.position.y = 0.46;
    car.add(stepOuter, baseDeck);

    // Rotating turntable + band-organ column + scalloped bulb-lit canopy + 12 sculpted horses!
    const rotor = new THREE.Group();
    rotor.position.set(0, 0.74, 0);

    const floorDisk = new THREE.Mesh(new THREE.CylinderGeometry(radius - 0.1, radius - 0.1, 0.14, 28), woodMat);
    const centerColumn = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.05, 6.4, 16), creamPaint);
    centerColumn.position.y = 3.2;
    // Golden band-organ pipes & mirror panels wrapping the center drum
    for (let p = 0; p < 12; p++) {
      const a = (p * Math.PI * 2) / 12;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.6, 8), goldMat);
      pipe.position.set(Math.cos(a) * 1.92, 3.2, Math.sin(a) * 1.92);
      rotor.add(pipe);
    }

    // Ornate rounding-board fascia + striped conical roof + golden crown spire
    const fascia = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.35, radius + 0.35, 1.15, 28), fasciaMat);
    fascia.position.y = 6.35;
    const fasciaTrimTop = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.36, 0.12, 8, 28), goldMat);
    fasciaTrimTop.rotation.x = Math.PI / 2;
    fasciaTrimTop.position.y = 6.92;
    const fasciaTrimBot = fasciaTrimTop.clone();
    fasciaTrimBot.position.y = 5.78;

    const canopy = new THREE.Mesh(new THREE.ConeGeometry(radius + 0.75, 4.6, 28), canopyMat);
    canopy.position.y = 9.2;
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 8), goldMat);
    finial.position.y = 12.4;
    const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), goldMat);
    finialOrb.position.y = 13.5;

    rotor.add(floorDisk, centerColumn, fascia, fasciaTrimTop, fasciaTrimBot, canopy, finial, finialOrb);

    // 28 Instanced warm carnival bulbs spinning around the rounding-board fascia!
    const cBulbInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 6), warmBulbMat, 28);
    for (let i = 0; i < 28; i++) {
      const a = (i * Math.PI * 2) / 28;
      dummy.position.set(Math.cos(a) * (radius + 0.44), 6.35, Math.sin(a) * (radius + 0.44));
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      cBulbInst.setMatrixAt(i, dummy.matrix);
    }
    cBulbInst.instanceMatrix.needsUpdate = true;
    cBulbInst.computeBoundingSphere();
    rotor.add(cBulbInst);

    // 12 Sculpted Carousel Horses on gleaming brass poles (alternating inner & outer rings!)
    const poleGeo = new THREE.CylinderGeometry(0.065, 0.065, 5.9, 8);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const ringR = i % 2 === 0 ? radius * 0.76 : radius * 0.56;
      const hx = Math.cos(a) * ringR;
      const hz = Math.sin(a) * ringR;

      const pole = new THREE.Mesh(poleGeo, goldMat);
      pole.position.set(hx, 3.0, hz);
      rotor.add(pole);

      const horse = buildSculptedCarouselHorse(
        horseBodyMats[i % horseBodyMats.length],
        gondolaPalette[i % gondolaPalette.length],
      );
      horse.position.set(hx, 1.65, hz);
      horse.rotation.y = -a;
      rotor.add(horse);
      carouselHorses.push(horse);
    }

    // Welcome sign plaque cleanly framed on the south-west approach
    const signTex = createParkMarqueeTexture(title, subtitle, '#7f1d1d', '#facc15', maxAnisotropy);
    extraTextures.push(signTex);
    const signGrp = new THREE.Group();
    signGrp.rotation.y = -0.32;
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.35, 0.24),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
    );
    signBoard.position.set(0, 3.3, radius + 1.8);
    signGrp.add(signBoard);
    for (const sx of [-3.0, 3.0]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.5, 8), goldMat);
      post.position.set(sx, 1.75, radius + 1.8);
      signGrp.add(post);
    }
    car.add(rotor, signGrp);
    g.add(car);
    return rotor;
  };

  const carousel1Rotor = buildDetailedCarousel(
    AMUSEMENT_PARK.carouselPos.x,
    AMUSEMENT_PARK.carouselPos.z,
    7.8,
    redStripeCanopyMat,
    crimsonMat,
    'GRAN CARRUSEL REAL',
    'CARRUSEL MUSICAL · 12 CORCELES TALLADOS',
  );
  const carousel2Rotor = buildDetailedCarousel(
    AMUSEMENT_PARK.carouselNorthPos.x,
    AMUSEMENT_PARK.carouselNorthPos.z,
    8.6,
    purpleStripeCanopyMat,
    purpleMat,
    'CARRUSEL ENCANTADO 7×',
    'MÚSICA CLÁSICA DE FERIA · SECTOR ESTE',
  );

  // =========================================================================
  // 9. UPGRADED BUMPER CARS PAVILION ("CHOQUEMANÍA") + 8 RETRO BUMPER CARS
  // =========================================================================
  const bcx = AMUSEMENT_PARK.bumperCarsPos.x;
  const bcz = AMUSEMENT_PARK.bumperCarsPos.z;
  const bcGrp = new THREE.Group();
  bcGrp.position.set(bcx, 0, bcz);

  // Polished steel arena deck + cushioned wrap-around rubber bumper wall
  const bcFloor = new THREE.Mesh(
    new THREE.BoxGeometry(20.6, 0.34, 15.6),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.24, metalness: 0.72 }),
  );
  bcFloor.position.y = 0.17;
  const bcBorderL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 16.0), rubberMat);
  bcBorderL.position.set(-10.3, 0.42, 0);
  const bcBorderR = bcBorderL.clone();
  bcBorderR.position.x = 10.3;
  const bcBorderF = new THREE.Mesh(new THREE.BoxGeometry(21.2, 0.65, 0.55), rubberMat);
  bcBorderF.position.set(0, 0.42, 7.8);
  const bcBorderB = bcBorderF.clone();
  bcBorderB.position.z = -7.8;
  bcGrp.add(bcFloor, bcBorderL, bcBorderR, bcBorderF, bcBorderB);

  // 8 Fluted columns + electrified ceiling grid + neon marquee fascia
  for (const sx of [-9.8, 0, 9.8]) {
    for (const sz of [-7.4, 7.4]) {
      if (sx === 0 && sz === 7.4) continue; // Keep front entrance open
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 5.2, 10), goldMat);
      col.position.set(sx, 2.7, sz);
      bcGrp.add(col);
    }
  }
  const bcCeilingGrid = new THREE.Mesh(
    new THREE.PlaneGeometry(20.4, 15.4),
    new THREE.MeshStandardMaterial({
      map: bumperGridTex,
      roughness: 0.32,
      metalness: 0.8,
      side: THREE.DoubleSide,
    }),
  );
  bcCeilingGrid.rotation.x = Math.PI / 2;
  bcCeilingGrid.position.y = 5.15;

  const bcFascia = new THREE.Mesh(new THREE.BoxGeometry(21.6, 1.35, 16.6), royalBlueMat);
  bcFascia.position.y = 5.85;
  const bcNeonRim = new THREE.Mesh(new THREE.BoxGeometry(21.9, 0.18, 16.9), glowCyanMat);
  bcNeonRim.position.y = 5.22;
  const bcNeonTop = new THREE.Mesh(new THREE.BoxGeometry(21.9, 0.18, 16.9), glowPinkMat);
  bcNeonTop.position.y = 6.5;
  const bcRoofCap = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.5, 15.0), darkSteel);
  bcRoofCap.position.y = 6.75;

  const bcSignTex = createParkMarqueeTexture(
    'CHOQUEMANÍA · AUTOS DE CHOQUE',
    'PISTA ELECTRIFICADA · NEIRALAND 7×',
    '#1e3a8a',
    '#ec4899',
    maxAnisotropy,
  );
  extraTextures.push(bcSignTex);
  const bcSign = new THREE.Mesh(
    new THREE.BoxGeometry(14.0, 2.1, 0.3),
    new THREE.MeshStandardMaterial({ map: bcSignTex, roughness: 0.3 }),
  );
  bcSign.position.set(0, 6.2, 8.45);
  const bcSignEast = bcSign.clone();
  bcSignEast.scale.set(0.75, 1, 1);
  bcSignEast.rotation.y = Math.PI / 2;
  bcSignEast.position.set(10.95, 6.2, 0);
  bcGrp.add(bcCeilingGrid, bcFascia, bcNeonRim, bcNeonTop, bcRoofCap, bcSign, bcSignEast);

  // Collect warm bulbs around Bumper Cars roof perimeter
  for (let bx = -10; bx <= 10; bx += 2.5) {
    addBulb(bcx + bx, 5.55, bcz + 8.42);
    addBulb(bcx + bx, 5.55, bcz - 8.42);
  }
  g.add(bcGrp);

  // 8 Sculpted Retro Bumper Cars (wrap-around rubber tire, contoured chassis, lights, steering wheel, collector pole)
  const bumperCars: AmusementParkRig['bumperCars'] = [];
  for (let i = 0; i < 8; i++) {
    const car = new THREE.Group();
    const baseX = bcx - 6.6 + (i % 4) * 4.4;
    const baseZ = bcz - 2.9 + Math.floor(i / 4) * 5.8;
    car.position.set(baseX, 0.42, baseZ);

    const rubberRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.24, 10, 20), rubberMat);
    rubberRing.rotation.x = Math.PI / 2;
    rubberRing.scale.set(0.88, 1.24, 1.0);
    rubberRing.position.y = 0.24;

    const bodyMat = gondolaPalette[i % gondolaPalette.length];
    const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 2.05), bodyMat);
    lowerHull.position.y = 0.46;
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.36, 12), bodyMat);
    hood.position.set(0, 0.62, 0.55);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.42), creamPaint);
    seat.position.set(0, 0.84, -0.58);
    const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 6), chromeMat);
    steerCol.position.set(0, 0.82, 0.28);
    steerCol.rotation.x = -0.35;
    const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 12), rubberMat);
    steerWheel.position.set(0, 1.06, 0.16);
    steerWheel.rotation.x = 0.9;

    // Chrome front grille + twin headlights + tall sparking trolley pole reaching ceiling grid
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.12), chromeMat);
    grille.position.set(0, 0.56, 1.05);
    for (const hx of [-0.45, 0.45]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), headlightMat);
      hl.position.set(hx, 0.64, 1.02);
      car.add(hl);
    }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 4.45, 6), chromeMat);
    pole.position.set(0, 2.52, -0.82);
    const sparkTip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), glowCyanMat);
    sparkTip.position.set(0, 4.72, -0.82);

    car.add(rubberRing, lowerHull, hood, seat, steerCol, steerWheel, grille, pole, sparkTip);
    g.add(car);
    bumperCars.push({ group: car, baseX, baseZ, phase: i * 1.15, speed: 0.72 + (i % 3) * 0.22 });
  }

  // =========================================================================
  // 10. HELPER: ULTRA-DETAILED FLYING CHAIRS WAVE-SWINGERS (BOTH!)
  // =========================================================================
  const buildDetailedFlyingChairs = (
    fx: number,
    fz: number,
    height: number,
    canopyRadius: number,
    tiltZ: number,
    canopyMat: THREE.Material,
    colMat: THREE.Material,
    title: string,
    subtitle: string,
  ): THREE.Group => {
    const fc = new THREE.Group();
    fc.position.set(fx, 0, fz);

    // Stepped octagonal tile platform + fluted column + golden capitals
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.8, 0.55, 16), stoneTrimMat);
    plinth.position.y = 0.28;
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 2.4, 14), creamPaint);
    pedBase.position.y = 1.65;
    const pedCol = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, height - 2.6, 14), colMat);
    pedCol.position.y = 2.4 + (height - 2.6) / 2;
    const pedCap = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.25, 1.2, 14), goldMat);
    pedCap.position.y = height - 0.5;
    fc.add(plinth, pedBase, pedCol, pedCap);

    // Branded ride sign
    const fcSignTex = createParkMarqueeTexture(title, subtitle, '#064e3b', '#facc15', maxAnisotropy);
    extraTextures.push(fcSignTex);
    const fcSign = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.35, 0.24),
      new THREE.MeshStandardMaterial({ map: fcSignTex, roughness: 0.35 }),
    );
    fcSign.position.set(0, 3.2, 7.6);
    for (const sx of [-3.2, 3.2]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.4, 8), goldMat);
      p.position.set(sx, 1.7, 7.6);
      fc.add(p);
    }
    fc.add(fcSign);
    g.add(fc);

    // --- SPINNING TILTED CROWN + 12 DUAL-CHAIN SUSPENDED SWING CHAIRS ---
    const crown = new THREE.Group();
    crown.position.set(fx, height, fz);
    crown.rotation.z = tiltZ;

    const umbrella = new THREE.Mesh(new THREE.ConeGeometry(canopyRadius, 3.0, 24), canopyMat);
    umbrella.position.y = 1.5;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(canopyRadius, canopyRadius, 0.75, 24), goldMat);
    skirt.position.y = -0.35;
    const topFinial = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.9, 8), goldMat);
    topFinial.position.y = 3.8;
    crown.add(umbrella, skirt, topFinial);

    // Glowing bulbs around umbrella rim
    const rimBulbInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 6, 6), warmBulbMat, 24);
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI * 2) / 24;
      dummy.position.set(Math.cos(a) * (canopyRadius + 0.08), -0.35, Math.sin(a) * (canopyRadius + 0.08));
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rimBulbInst.setMatrixAt(i, dummy.matrix);
    }
    rimBulbInst.instanceMatrix.needsUpdate = true;
    rimBulbInst.computeBoundingSphere();
    crown.add(rimBulbInst);

    const chainLen = height * 0.56;
    const chainGeo = new THREE.CylinderGeometry(0.032, 0.032, chainLen, 5);
    const chairSeatGeo = new THREE.BoxGeometry(0.76, 0.14, 0.62);
    const chairBackGeo = new THREE.BoxGeometry(0.76, 0.82, 0.14);
    const chairBarGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.78, 6);

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const anchorR = canopyRadius * 0.86;
      const swingR = canopyRadius * 1.18;

      const chairWrap = new THREE.Group();
      chairWrap.rotation.y = -a;

      // Twin angled suspension chains connecting umbrella edge to swing chair
      for (const cz of [-0.32, 0.32]) {
        const chain = new THREE.Mesh(chainGeo, chromeMat);
        chain.position.set((anchorR + swingR) / 2, -chainLen * 0.48 - 0.55, cz);
        chain.rotation.z = Math.atan2(swingR - anchorR, chainLen);
        chairWrap.add(chain);
      }

      // Sculpted swing chair (seat pan, backrest, safety lap bar)
      const cMat = gondolaPalette[i % gondolaPalette.length];
      const chair = new THREE.Group();
      chair.position.set(swingR, -chainLen - 0.62, 0);
      chair.rotation.z = 0.24;
      const pan = new THREE.Mesh(chairSeatGeo, cMat);
      const back = new THREE.Mesh(chairBackGeo, cMat);
      back.position.set(-0.32, 0.42, 0);
      back.rotation.z = 0.14;
      const bar = new THREE.Mesh(chairBarGeo, goldMat);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(0.18, 0.34, 0);
      chair.add(pan, back, bar);
      chairWrap.add(chair);

      crown.add(chairWrap);
    }

    g.add(crown);
    return crown;
  };

  const flyingChairs1Crown = buildDetailedFlyingChairs(
    AMUSEMENT_PARK.flyingChairsPos.x,
    AMUSEMENT_PARK.flyingChairsPos.z,
    11.4,
    6.4,
    0.16,
    blueStripeCanopyMat,
    royalBlueMat,
    'SILLAS VOLADORAS',
    'VUELO PANORÁMICO · 12 COLUMPIOS',
  );
  const flyingChairs2Crown = buildDetailedFlyingChairs(
    AMUSEMENT_PARK.flyingChairsNorthPos.x,
    AMUSEMENT_PARK.flyingChairsNorthPos.z,
    13.6,
    7.4,
    -0.15,
    emeraldStripeCanopyMat,
    emeraldMat,
    'TORBELLINO VOLADOR 7×',
    'SECTOR NORESTE · ALTA VELOCIDAD',
  );

  // =========================================================================
  // 11. UPGRADED GIANT SWINGING PENDULUM ("EL PÉNDULO GIGANTE", 30M TALL!)
  // =========================================================================
  const pnx = AMUSEMENT_PARK.pendulumPos.x;
  const pnz = AMUSEMENT_PARK.pendulumPos.z;
  const pnGrp = new THREE.Group();
  pnGrp.position.set(pnx, 0, pnz);

  // Circular launch deck
  const pnPad = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.2, 0.5, 24), concreteMat);
  pnPad.position.y = 0.25;
  pnGrp.add(pnPad);

  // 4 massive splayed A-frame steel legs + concrete footers + horizontal tie beams
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 2.6), concreteMat);
      foot.position.set(sx * 9.5, 0.6, sz * 7.8);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 30.2, 10), orangeMat);
      leg.position.set(sx * 5.6, 14.0, sz * 4.8);
      leg.rotation.z = sx * 0.26;
      leg.rotation.x = -sz * 0.2;
      pnGrp.add(foot, leg);
    }
  }
  // Upper drive motor nacelle & giant pivot hub
  const pnMotor = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.0, 5.4), darkSteel);
  pnMotor.position.set(0, 27.4, 0);
  const pnMotorAccent = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 6.6, 14), goldMat);
  pnMotorAccent.rotation.x = Math.PI / 2;
  pnMotorAccent.position.set(0, 26.6, 0);
  const pnSignTex = createParkMarqueeTexture(
    'EL PÉNDULO GIGANTE · 30M',
    'GIRO 360° · GRAVEDAD CERO · NEIRALAND 7×',
    '#7c2d12',
    '#f97316',
    maxAnisotropy,
  );
  extraTextures.push(pnSignTex);
  const pnSign = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 2.0, 0.32),
    new THREE.MeshStandardMaterial({ map: pnSignTex, roughness: 0.35 }),
  );
  pnSign.position.set(0, 4.4, 12.6);
  for (const sx of [-4.6, 4.6]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.6, 8), orangeMat);
    p.position.set(sx, 2.3, 12.6);
    pnGrp.add(p);
  }
  pnGrp.add(pnMotor, pnMotorAccent, pnSign);
  g.add(pnGrp);

  const pendulumPivot = new THREE.Group();
  pendulumPivot.position.set(pnx, 26.6, pnz);
  // Heavy counterweight above axle + reinforced twin-ribbed pendulum arm
  const counterWeight = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 4.8, 12), crimsonMat);
  counterWeight.position.y = 3.2;
  const pendArm = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 22.0, 12), whiteSteel);
  pendArm.position.y = -11.0;
  for (const ry of [-4, -9, -14, -18]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.14, 6, 14), orangeMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = ry;
    pendulumPivot.add(band);
  }

  // Detailed 16-seat outward-facing rotating Gyro-Disc!
  const pendulumDisc = new THREE.Group();
  pendulumDisc.position.y = -21.8;
  const discRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.85, 12, 28), darkSteel);
  discRing.rotation.x = Math.PI / 2;
  const discLedRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.24, 8, 28), glowPinkMat);
  discLedRing.rotation.x = Math.PI / 2;
  discLedRing.position.y = -0.68;
  const discHub = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 1.6, 14), goldMat);
  pendulumDisc.add(discRing, discLedRing, discHub);

  // 8 radial spider spokes + 16 outward-facing sculpted seats with over-the-shoulder restraints
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 11.0), whiteSteel);
    sp.rotation.y = a;
    pendulumDisc.add(sp);
  }
  const pSeatGeo = new THREE.BoxGeometry(0.74, 1.32, 0.34);
  const pBarGeo = new THREE.TorusGeometry(0.32, 0.065, 6, 10, Math.PI);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const sg = new THREE.Group();
    sg.position.set(Math.cos(a) * 6.35, -0.1, Math.sin(a) * 6.35);
    sg.rotation.y = -a + Math.PI / 2;
    const sb = new THREE.Mesh(pSeatGeo, i % 2 === 0 ? crimsonMat : cyanMat);
    const sh = new THREE.Mesh(pBarGeo, goldMat);
    sh.position.set(0, 0.38, 0.22);
    sh.rotation.y = Math.PI / 2;
    sg.add(sb, sh);
    pendulumDisc.add(sg);
  }
  pendulumPivot.add(counterWeight, pendArm, pendulumDisc);
  g.add(pendulumPivot);

  // =========================================================================
  // 12. COLOSSAL STRIPED CIRCUS BIG-TOP TENT ("GRAN CIRCO NEIRALAND")
  // =========================================================================
  const ctx = AMUSEMENT_PARK.circusTentPos.x;
  const ctz = AMUSEMENT_PARK.circusTentPos.z;
  const circus = new THREE.Group();
  circus.position.set(ctx, 0, ctz);

  // Striped canvas perimeter walls + scalloped gold valance + grand conical Big-Top roof
  const tentWall = new THREE.Mesh(new THREE.CylinderGeometry(21.2, 22.0, 8.6, 32), redStripeCanopyMat);
  tentWall.position.y = 4.3;
  const tentEave = new THREE.Mesh(new THREE.TorusGeometry(22.2, 0.45, 8, 32), goldMat);
  tentEave.rotation.x = Math.PI / 2;
  tentEave.position.y = 8.6;
  const tentCone = new THREE.Mesh(new THREE.ConeGeometry(23.6, 16.5, 32), redStripeCanopyMat);
  tentCone.position.y = 16.8;
  const mainMast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 4.8, 8), goldMat);
  mainMast.position.y = 26.8;
  const mainFlag = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.6, 4), goldMat);
  mainFlag.rotation.z = -Math.PI / 2;
  mainFlag.position.set(1.6, 28.4, 0);
  circus.add(tentWall, tentEave, tentCone, mainMast, mainFlag);

  // Twin flanking satellite Big-Top peaks!
  for (const sx of [-11.5, 11.5]) {
    const subCone = new THREE.Mesh(new THREE.ConeGeometry(7.2, 7.6, 18), redStripeCanopyMat);
    subCone.position.set(sx, 14.2, 0);
    const subPole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.8, 6), goldMat);
    subPole.position.set(sx, 19.0, 0);
    const subFlag = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.2, 4), royalBlueMat);
    subFlag.rotation.z = -Math.PI / 2;
    subFlag.position.set(sx + 0.9, 19.9, 0);
    circus.add(subCone, subPole, subFlag);
  }

  // 16 perimeter tension guy-ropes & wooden anchor stakes
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    if (Math.sin(a) > 0.82 && Math.abs(Math.cos(a)) < 0.35) continue; // Keep entrance clear
    const stakeX = Math.cos(a) * 25.8;
    const stakeZ = Math.sin(a) * 25.8;
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 1.3, 6), woodMat);
    stake.position.set(stakeX, 0.65, stakeZ);
    const ropeCurve = new THREE.LineCurve3(
      new THREE.Vector3(Math.cos(a) * 22.0, 8.6, Math.sin(a) * 22.0),
      new THREE.Vector3(stakeX, 1.0, stakeZ),
    );
    const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 2, 0.06, 5, false), creamPaint);
    circus.add(stake, rope);
  }

  // Grand parted velvet entrance curtains + illuminated marquee portal + ticket booth
  const tentPorch = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.4, 5.2), crimsonMat);
  tentPorch.position.set(0, 0.2, 22.8);
  const darkEntry = new THREE.Mesh(new THREE.BoxGeometry(6.8, 6.2, 0.5), ironMat);
  darkEntry.position.set(0, 3.1, 21.8);
  for (const sx of [-4.2, 4.2]) {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 6.8, 10), crimsonMat);
    drape.position.set(sx, 3.5, 22.1);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 8.6, 10), goldMat);
    pillar.position.set(sx * 1.45, 4.3, 23.4);
    circus.add(drape, pillar);
  }
  const circusSignTex = createParkMarqueeTexture(
    'GRAN CIRCO NEIRALAND',
    'ACROBACIAS · TRAPECISTAS · MAGIA EN VIVO',
    '#991b1b',
    '#facc15',
    maxAnisotropy,
  );
  extraTextures.push(circusSignTex);
  const circusSign = new THREE.Mesh(
    new THREE.BoxGeometry(15.2, 2.8, 0.45),
    new THREE.MeshStandardMaterial({ map: circusSignTex, roughness: 0.35 }),
  );
  circusSign.position.set(0, 9.6, 23.4);
  circus.add(tentPorch, darkEntry, circusSign);
  for (let bx = -7; bx <= 7; bx += 1.75) {
    addBulb(ctx + bx, 8.0, ctz + 23.7);
    addBulb(ctx + bx, 11.2, ctz + 23.7);
  }
  g.add(circus);

  // =========================================================================
  // 13. GOTHIC VICTORIAN HAUNTED MANSION ("MANSIÓN DEL TERROR")
  // =========================================================================
  const htx = AMUSEMENT_PARK.hauntedHousePos.x;
  const htz = AMUSEMENT_PARK.hauntedHousePos.z;
  const mansion = new THREE.Group();
  mansion.position.set(htx, 0, htz);

  // Elevated stone plinth + central 2-story Gothic stone manor + pitched mansard roof
  const mBase = new THREE.Mesh(new THREE.BoxGeometry(27.5, 1.1, 21.0), stoneTrimMat);
  mBase.position.y = 0.55;
  const mMain = new THREE.Mesh(new THREE.BoxGeometry(24.0, 11.4, 17.2), hauntedStoneMat);
  mMain.position.y = 6.8;
  const mMansard = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 15.6, 5.2, 4), hauntedRoofMat);
  mMansard.rotation.y = Math.PI / 4;
  mMansard.scale.set(1.18, 1.0, 0.86);
  mMansard.position.y = 15.1;
  // Iron widow's-walk roof cresting
  const mCrest = new THREE.Mesh(new THREE.BoxGeometry(17.8, 1.1, 12.6), ironMat);
  mCrest.position.y = 17.8;
  mansion.add(mBase, mMain, mMansard, mCrest);

  // Left octagonal witch-hat corner turret spire!
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.7, 16.5, 8), hauntedStoneMat);
  turret.position.set(-12.2, 9.0, 7.6);
  const turretRoof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 8.8, 8), hauntedRoofMat);
  turretRoof.position.set(-12.2, 21.6, 7.6);
  const turretSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 3.2, 6), ironMat);
  turretSpire.position.set(-12.2, 27.2, 7.6);
  mansion.add(turret, turretRoof, turretSpire);

  // Right gabled wing + spooky stone chimney
  const rWing = new THREE.Mesh(new THREE.BoxGeometry(7.6, 9.6, 11.2), hauntedStoneMat);
  rWing.position.set(13.2, 5.9, 3.2);
  const rRoof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 5.8, 4), hauntedRoofMat);
  rRoof.rotation.y = Math.PI / 4;
  rRoof.position.set(13.2, 13.6, 3.2);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6.2, 2.2), hauntedStoneMat);
  chimney.position.set(7.5, 16.8, -4.2);
  mansion.add(rWing, rRoof, chimney);

  // Projecting 4-column Gothic entrance portico + double arched spooky doors
  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.1, 5.6), stoneTrimMat);
  porchDeck.position.set(0, 0.55, 11.2);
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.7, 5.8), hauntedRoofMat);
  porchRoof.position.set(0, 7.6, 11.2);
  const porchPediment = new THREE.Mesh(new THREE.ConeGeometry(5.4, 3.2, 3), hauntedRoofMat);
  porchPediment.rotation.y = Math.PI;
  porchPediment.scale.set(1.25, 1.0, 0.55);
  porchPediment.position.set(0, 9.5, 11.4);
  for (const px of [-4.4, -2.0, 2.0, 4.4]) {
    const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 6.6, 10), stoneTrimMat);
    pCol.position.set(px, 4.3, 13.2);
    mansion.add(pCol);
  }
  const mDoor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.2, 0.4), barkMat);
  mDoor.position.set(0, 3.7, 8.75);
  mansion.add(porchDeck, porchRoof, porchPediment, mDoor);

  // Eerie glowing green & amber arched Gothic windows across front facade & turret!
  const winPositions: Array<[number, number, number, boolean]> = [
    [-7.5, 4.8, 8.72, false],
    [7.5, 4.8, 8.72, true],
    [-7.5, 9.6, 8.72, true],
    [0, 9.6, 8.72, false],
    [7.5, 9.6, 8.72, false],
    [-12.2, 13.8, 11.1, true],
    [13.2, 7.2, 8.92, true],
  ];
  for (const [wx, wy, wz, isGreen] of winPositions) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.3, 0.22), ironMat);
    winFrame.position.set(wx, wy, wz);
    const winPane = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 2.85, 0.28),
      isGreen ? glowSpookyGreenMat : glowSpookyAmberMat,
    );
    winPane.position.set(wx, wy, wz + 0.04);
    mansion.add(winFrame, winPane);
  }

  // Wrought-iron entrance gateposts + spooky gravestones & bare gnarled trees in front yard!
  for (const gx of [-15, -5.5, 5.5, 15]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.4, 1.1), hauntedStoneMat);
    post.position.set(gx, 1.7, 17.5);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), glowSpookyGreenMat);
    lantern.position.set(gx, 3.7, 17.5);
    mansion.add(post, lantern);
  }
  for (const [tx, tz] of [
    [-10.5, 15.2],
    [9.8, 15.0],
    [12.4, 13.8],
  ]) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.55, 0.28), concreteMat);
    stone.position.set(tx, 0.78, tz);
    stone.rotation.z = tx < 0 ? 0.12 : -0.09;
    mansion.add(stone);
  }
  // Gnarled bare haunted trees
  for (const [bx, bz] of [
    [-16.5, 14.0],
    [17.5, 13.5],
  ]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.52, 5.6, 7), barkMat);
    trunk.position.set(bx, 2.8, bz);
    trunk.rotation.z = bx < 0 ? 0.14 : -0.14;
    const br1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 3.2, 6), barkMat);
    br1.position.set(bx + 1.1, 5.1, bz);
    br1.rotation.z = -0.78;
    const br2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 2.8, 6), barkMat);
    br2.position.set(bx - 0.9, 5.4, bz + 0.5);
    br2.rotation.z = 0.72;
    mansion.add(trunk, br1, br2);
  }

  const terrorSignTex = createParkMarqueeTexture(
    'MANSIÓN DEL TERROR',
    'CASA ENCANTADA GÓTICA · ¡SI TE ATREVES!',
    '#1e1b4b',
    '#22c55e',
    maxAnisotropy,
  );
  extraTextures.push(terrorSignTex);
  const terrorSign = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 2.3, 0.35),
    new THREE.MeshStandardMaterial({ map: terrorSignTex, roughness: 0.38 }),
  );
  terrorSign.position.set(0, 5.8, 17.6);
  mansion.add(terrorSign);
  g.add(mansion);

  // =========================================================================
  // 14. 12 ULTRA-DETAILED FAIRGROUND FOOD & CARNIVAL GAME STALLS
  // =========================================================================
  const stalls: Array<[string, string, number, number, THREE.Material, string, number]> = [
    ['PALOMITAS Y REFRESCOS', 'RECIÉN HECHAS · MAÍZ DULCE', 120, -30, redStripeCanopyMat, '#dc2626', Math.PI / 2],
    ['ALGODÓN DE AZÚCAR', 'NUBES ROSAS Y AZULES', 120, -46, pinkStripeCanopyMat, '#db2777', Math.PI / 2],
    ['TIRO AL BLANCO · PREMIOS', '¡GANA PELUCHES GIGANTES!', 148, -28, blueStripeCanopyMat, '#1d4ed8', -Math.PI / 2],
    ['CHURRERÍA NEIRA', 'CHURROS CON CHOCOLATE CALIENTE', 162, -74, redStripeCanopyMat, '#ea580c', 0],
    ['TAQUILLAS Y PULSERAS', 'PASE VIP TODO EL DÍA', 121, 1, emeraldStripeCanopyMat, '#059669', Math.PI / 2],
    ['HELADERÍA NEIRALAND', '24 SABORES ARTESANALES', 252, -74, blueStripeCanopyMat, '#0284c7', 0],
    ['HAMBURGUESERÍA FERIA', 'BRASA · PATATAS · MENÚS', 292, -52, redStripeCanopyMat, '#ea580c', Math.PI / 2],
    ['PESCA DE PATOS', 'PREMIO SEGURO CADA TIRADA', 292, -135, blueStripeCanopyMat, '#1d4ed8', Math.PI / 2],
    ['PIZZERÍA PARQUE 7×', 'HORNO DE LEÑA · PORCIONES', 330, -198, redStripeCanopyMat, '#dc2626', 0],
    ['TIENDA DE RECUERDOS', 'CAMISETAS · GORRAS · PELUCHES', 152, -160, purpleStripeCanopyMat, '#6d28d9', -Math.PI / 2],
    ['GOFRES Y CREPES', 'NUTELLA · NATA · FRESAS', 228, -228, pinkStripeCanopyMat, '#d97706', 0],
    ['BATIDOS Y GRANIZADOS', 'LIMÓN · FRESA · MANGO', 380, -228, emeraldStripeCanopyMat, '#059669', 0],
  ];

  for (const [label, sub, stx, stz, canopyMat, accentHex, rotY] of stalls) {
    const booth = new THREE.Group();
    booth.position.set(stx, 0, stz);
    booth.rotation.y = rotY;

    // Wainscoting base + recessed open service counter + side panels + back display wall
    const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.15, 3.4), creamPaint);
    lowerWall.position.set(0, 0.58, 0);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.95, 0.35), creamPaint);
    backWall.position.set(0, 1.5, -1.52);
    for (const sx of [-2.48, 2.48]) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.95, 3.4), woodMat);
      sideWall.position.set(sx, 1.5, 0);
      booth.add(sideWall);
    }
    const counter = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.18, 1.1), woodMat);
    counter.position.set(0, 1.18, 1.48);

    // Display props on counter & back shelf (colorful prize plushies / snack jars / glowing warmer!)
    const warmer = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.82, 0.72), cabinGlassMat);
    warmer.position.set(-1.5, 1.66, 1.35);
    const warmerTop = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.78), crimsonMat);
    warmerTop.position.set(-1.5, 2.12, 1.35);
    booth.add(warmer, warmerTop);
    for (let p = 0; p < 5; p++) {
      const prop = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 6),
        gondolaPalette[p % gondolaPalette.length],
      );
      prop.position.set(-1.6 + p * 0.8, 2.25, -1.1);
      booth.add(prop);
    }
    const backShelf = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 0.55), woodMat);
    backShelf.position.set(0, 1.98, -1.12);
    booth.add(backShelf);

    // Sloped striped fabric awning canopy + warm light strip underneath
    const awning = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.28, 4.6), canopyMat);
    awning.position.set(0, 3.25, 0.42);
    awning.rotation.x = 0.22;
    const awningValance = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.42, 0.14), canopyMat);
    awningValance.position.set(0, 2.68, 2.62);
    const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 0.16), warmBulbMat);
    glowStrip.position.set(0, 2.94, 1.45);

    const sTex = createParkMarqueeTexture(label, sub, '#1e293b', accentHex, maxAnisotropy);
    extraTextures.push(sTex);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.98, 0.18),
      new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.35 }),
    );
    sign.position.set(0, 4.18, 1.68);
    booth.add(lowerWall, backWall, counter, awning, awningValance, glowStrip, sign);

    // Collect warm awning bulbs in world coords
    const cR = Math.cos(rotY);
    const sR = Math.sin(rotY);
    for (const bx of [-2.4, -0.8, 0.8, 2.4]) {
      const bz = 2.68;
      addBulb(stx + bx * cR + bz * sR, 2.92, stz - bx * sR + bz * cR);
    }

    g.add(booth);
  }

  // =========================================================================
  // 15. FESTIVE OVERHEAD STRING-LIGHT & BUNTING ARCHES ACROSS MAIN MIDWAYS
  // =========================================================================
  const buntingFlagPositions: Array<{ pos: THREE.Vector3; rotY: number; colorIdx: number }> = [];
  const addMidwayFestoon = (x1: number, z1: number, x2: number, z2: number, height: number) => {
    const mid = new THREE.Vector3((x1 + x2) / 2, height - 1.35, (z1 + z2) / 2);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x1, height, z1),
      mid,
      new THREE.Vector3(x2, height, z2),
    );
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.035, 5, false), ironMat);
    g.add(wire);

    const rotY = Math.atan2(x2 - x1, z2 - z1);
    for (let i = 1; i <= 7; i++) {
      const pt = curve.getPointAt(i / 8);
      addBulb(pt.x, pt.y - 0.14, pt.z);
      buntingFlagPositions.push({
        pos: new THREE.Vector3(pt.x, pt.y - 0.32, pt.z),
        rotY,
        colorIdx: i,
      });
    }
  };

  // String lights crisscrossing the South & East Midways!
  for (let z = -34; z >= -190; z -= 24) {
    if (Math.abs(z - -66) < 12) continue;
    addMidwayFestoon(125.5, z, 142.5, z, 7.2);
  }
  for (let z = -34; z >= -260; z -= 34) {
    if (Math.abs(z - -66) < 12 || Math.abs(z - -214) < 12) continue;
    addMidwayFestoon(301.5, z, 318.5, z, 7.4);
  }
  for (let x = 92; x <= 440; x += 36) {
    if (Math.abs(x - 134) < 14 || Math.abs(x - 310) < 14) continue;
    addMidwayFestoon(x, -73.5, x, -58.5, 7.2);
  }

  // Batch colorful pennant bunting triangles into 3 instanced meshes (crimson, gold, cyan)
  const flagGeo = new THREE.ConeGeometry(0.28, 0.52, 3);
  flagGeo.rotateX(Math.PI);
  const flagMats = [crimsonMat, goldMat, cyanMat];
  for (let c = 0; c < 3; c++) {
    const subset = buntingFlagPositions.filter((f) => f.colorIdx % 3 === c);
    if (subset.length === 0) continue;
    const inst = new THREE.InstancedMesh(flagGeo, flagMats[c], subset.length);
    subset.forEach((f, idx) => {
      dummy.position.copy(f.pos);
      dummy.rotation.set(0, f.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    g.add(inst);
  }

  // =========================================================================
  // 16. INSTANCED VICTORIAN LAMP POSTS, BENCHES, TRASH BINS & PLANTER TREES
  // =========================================================================
  const lampCoords: Array<[number, number]> = [];
  for (let z = -34; z >= -340; z -= 24) {
    if (Math.abs(z - -66) < 11 || Math.abs(z - -214) < 11) continue;
    lampCoords.push([125.5, z]);
    // Keep east sightline to Gran Carrusel Real sign unobstructed
    if (Math.abs(z - -34) > 2) {
      lampCoords.push([142.5, z]);
    }
  }
  for (let z = -34; z >= -330; z -= 34) {
    if (Math.abs(z - -66) < 11 || Math.abs(z - -214) < 11) continue;
    lampCoords.push([301.5, z], [318.5, z]);
  }
  for (let x = 92; x <= 450; x += 36) {
    if (Math.abs(x - 134) < 14 || Math.abs(x - 310) < 14) continue;
    lampCoords.push([x, -73.5], [x, -58.5]);
  }

  const lampCount = lampCoords.length;
  const lampPoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.18, 7.2, 8), ironMat, lampCount);
  const lampCrossInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.12, 0.12), ironMat, lampCount);
  const lampGlobeInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 8, 6), warmBulbMat, lampCount * 2);

  lampCoords.forEach(([lx, lz], idx) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(lx, 3.6, lz);
    dummy.updateMatrix();
    lampPoleInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lx, 6.85, lz);
    dummy.updateMatrix();
    lampCrossInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lx - 0.65, 7.2, lz);
    dummy.updateMatrix();
    lampGlobeInst.setMatrixAt(idx * 2, dummy.matrix);

    dummy.position.set(lx + 0.65, 7.2, lz);
    dummy.updateMatrix();
    lampGlobeInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
  });
  lampPoleInst.instanceMatrix.needsUpdate = true;
  lampCrossInst.instanceMatrix.needsUpdate = true;
  lampGlobeInst.instanceMatrix.needsUpdate = true;
  lampPoleInst.computeBoundingSphere();
  lampCrossInst.computeBoundingSphere();
  lampGlobeInst.computeBoundingSphere();
  g.add(lampPoleInst, lampCrossInst, lampGlobeInst);

  // Classic Wood-and-Iron Park Benches + Striped Trash Bins along midways
  const benchSpecs: Array<[number, number, number]> = [];
  for (let z = -30; z >= -180; z -= 36) {
    if (Math.abs(z - -66) < 14) continue;
    benchSpecs.push([125.2, z, Math.PI / 2], [142.8, z, -Math.PI / 2]);
  }
  for (let x = 166; x <= 410; x += 48) {
    if (Math.abs(x - 310) < 16) continue;
    benchSpecs.push([x, -73.8, 0], [x, -58.2, Math.PI]);
  }
  const benchSeatInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.14, 0.62), woodMat, benchSpecs.length);
  const benchBackInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.56, 0.12), woodMat, benchSpecs.length);
  const benchLegInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.0, 0.45, 0.56), ironMat, benchSpecs.length);
  const binInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.28, 0.96, 10), crimsonMat, benchSpecs.length);

  benchSpecs.forEach(([bx, bz, rotY], idx) => {
    const cR = Math.cos(rotY);
    const sR = Math.sin(rotY);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(bx, 0.48, bz);
    dummy.updateMatrix();
    benchSeatInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(bx - sR * 0.26, 0.82, bz - cR * 0.26);
    dummy.updateMatrix();
    benchBackInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(bx, 0.23, bz);
    dummy.updateMatrix();
    benchLegInst.setMatrixAt(idx, dummy.matrix);

    // Matching theme-park bin right next to every bench
    dummy.position.set(bx + cR * 1.65, 0.48, bz - sR * 1.65);
    dummy.updateMatrix();
    binInst.setMatrixAt(idx, dummy.matrix);
  });
  benchSeatInst.instanceMatrix.needsUpdate = true;
  benchBackInst.instanceMatrix.needsUpdate = true;
  benchLegInst.instanceMatrix.needsUpdate = true;
  binInst.instanceMatrix.needsUpdate = true;
  benchSeatInst.computeBoundingSphere();
  benchBackInst.computeBoundingSphere();
  benchLegInst.computeBoundingSphere();
  binInst.computeBoundingSphere();
  g.add(benchSeatInst, benchBackInst, benchLegInst, binInst);

  // Manicured Planter Boxes with Lush Layered Ornamental Trees framing the Park!
  const treeCoords: Array<[number, number]> = [
    [116, -6], [152, -6], [92, -30], [164, -30],
    [122, -78], [146, -78], [176, -54], [176, -78],
    [260, -54], [260, -78], [298, -78], [322, -78],
    [122, -132], [146, -132], [122, -172], [146, -172],
    [195, -202], [248, -202], [298, -202], [322, -202],
    [358, -202], [412, -202], [462, -202], [195, -226],
    [262, -226], [358, -226], [420, -226], [84, -120],
    [84, -165], [84, -260], [526, -40], [526, -140],
    [526, -240], [240, -320], [360, -320], [460, -320],
  ];
  const tCount = treeCoords.length;
  const planterInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.45, 1.32, 0.72, 10), stoneTrimMat, tCount);
  const soilInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.28, 1.28, 0.1, 10), soilMat, tCount);
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.34, 3.6, 8), barkMat, tCount);
  const crownBotInst = new THREE.InstancedMesh(new THREE.SphereGeometry(2.05, 10, 8), foliageDarkMat, tCount);
  const crownTopInst = new THREE.InstancedMesh(new THREE.SphereGeometry(1.48, 10, 8), foliageLightMat, tCount);

  treeCoords.forEach(([tx, tz], idx) => {
    const s = 0.88 + (idx % 4) * 0.12;
    dummy.rotation.set(0, idx * 0.9, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(tx, 0.36, tz);
    dummy.updateMatrix();
    planterInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 0.72, tz);
    dummy.updateMatrix();
    soilInst.setMatrixAt(idx, dummy.matrix);

    dummy.scale.set(s, s, s);
    dummy.position.set(tx, 0.72 + 1.8 * s, tz);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 0.72 + 4.1 * s, tz);
    dummy.updateMatrix();
    crownBotInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx + 0.35, 0.72 + 5.45 * s, tz - 0.25);
    dummy.updateMatrix();
    crownTopInst.setMatrixAt(idx, dummy.matrix);
  });
  planterInst.instanceMatrix.needsUpdate = true;
  soilInst.instanceMatrix.needsUpdate = true;
  trunkInst.instanceMatrix.needsUpdate = true;
  crownBotInst.instanceMatrix.needsUpdate = true;
  crownTopInst.instanceMatrix.needsUpdate = true;
  planterInst.computeBoundingSphere();
  soilInst.computeBoundingSphere();
  trunkInst.computeBoundingSphere();
  crownBotInst.computeBoundingSphere();
  crownTopInst.computeBoundingSphere();
  g.add(planterInst, soilInst, trunkInst, crownBotInst, crownTopInst);

  // Festive Balloon Clusters hovering near entrance kiosks & stalls!
  const balloonHubs: Array<[number, number]> = [
    [126, -8], [142, -8], [123, -32], [145, -20], [129, -60], [139, -60], [304, -206], [316, -206],
  ];
  const balloonGeo = new THREE.SphereGeometry(0.38, 10, 8);
  const bStrGeo = new THREE.CylinderGeometry(0.015, 0.015, 2.2, 4);
  balloonHubs.forEach(([bx, bz], hIdx) => {
    const cluster = new THREE.Group();
    cluster.position.set(bx, 0, bz);
    const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.4, 8), goldMat);
    weight.position.y = 0.2;
    cluster.add(weight);
    for (let b = 0; b < 5; b++) {
      const a = (b * Math.PI * 2) / 5;
      const offX = Math.cos(a) * 0.42;
      const offZ = Math.sin(a) * 0.42;
      const by = 2.6 + (b % 2) * 0.42;
      const bal = new THREE.Mesh(balloonGeo, gondolaPalette[(hIdx + b) % gondolaPalette.length]);
      bal.scale.set(0.92, 1.18, 0.92);
      bal.position.set(offX, by, offZ);
      const str = new THREE.Mesh(bStrGeo, whiteSteel);
      str.position.set(offX * 0.5, by * 0.5, offZ * 0.5);
      cluster.add(bal, str);
    }
    g.add(cluster);
  });

  // =========================================================================
  // 17. FINAL BATCH: INSTANCED WARM CARNIVAL MARQUEE BULBS (SINGLE DRAW CALL!)
  // =========================================================================
  if (warmBulbPositions.length > 0) {
    const bulbInst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.16, 7, 5),
      warmBulbMat,
      warmBulbPositions.length,
    );
    warmBulbPositions.forEach((pos, idx) => {
      dummy.position.copy(pos);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bulbInst.setMatrixAt(idx, dummy.matrix);
    });
    bulbInst.instanceMatrix.needsUpdate = true;
    bulbInst.computeBoundingSphere();
    g.add(bulbInst);
  }

  parent.add(g);
  return {
    ferrisRotors: [
      { rotor: ferris1.rotor, gondolas: ferris1.gondolas, speed: 0.22 },
      { rotor: ferris2.rotor, gondolas: ferris2.gondolas, speed: -0.18 },
    ],
    coasters: [
      { curve: coaster1.curve, cars: coaster1.cars, speed: 0.088 },
      { curve: coaster2.curve, cars: coaster2.cars, speed: 0.074 },
    ],
    dropTowerCarriages: [
      { carriage: dropTower1Carriage, maxRise: 35.5, phaseOffset: 0 },
      { carriage: dropTower2Carriage, maxRise: 48.0, phaseOffset: 5.2 },
    ],
    pirateShipPivots: [
      { pivot: pirateShip1Pivot, phaseOffset: 0 },
      { pivot: pirateShip2Pivot, phaseOffset: 1.7 },
    ],
    carouselRotors: [carousel1Rotor, carousel2Rotor],
    carouselHorses,
    flyingChairsCrowns: [flyingChairs1Crown, flyingChairs2Crown],
    pendulumPivot,
    pendulumDisc,
    bumperCars,
    extraTextures,
  };
}
