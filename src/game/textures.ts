import * as THREE from 'three';
import {
  buildNormalTextureFromHeights,
  createAsphaltPbr,
  createBrickFacadePbr,
  createBrushedMetalPbr,
  createContactShadowTexture,
  createFabricWeavePbr,
  createGymRubberPbr,
  createPlasterWallPbr,
  createTerrazzoPbr,
  createWalnutParquetPbr,
  createWaterPbr,
  tileableFbm,
} from './pbrTextures';

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 4);
  tex.needsUpdate = true;
  return tex;
}

export interface SchoolTextureBundle {
  // Primary Albedo Maps (sRGB)
  terrazzoFloor: THREE.CanvasTexture;
  officeParquet: THREE.CanvasTexture;
  wallPlaster: THREE.CanvasTexture;
  brickFacade: THREE.CanvasTexture;
  grassPitch: THREE.CanvasTexture;
  turfNormal: THREE.CanvasTexture;
  soccerBallMap: THREE.CanvasTexture;
  goalNetMap: THREE.CanvasTexture;
  basketballCourt: THREE.CanvasTexture;
  tennisCourt: THREE.CanvasTexture;
  courtyardPaving: THREE.CanvasTexture;
  woodDesk: THREE.CanvasTexture;
  ceilingTile: THREE.CanvasTexture;
  cafeteriaMenu: THREE.CanvasTexture;
  comedorMenu: THREE.CanvasTexture;
  crestPlaque: THREE.CanvasTexture;

  // High-Resolution Procedural PBR Data Maps (Linear: Normal, Roughness, Metalness)
  terrazzoNormal: THREE.CanvasTexture;
  terrazzoRough: THREE.CanvasTexture;
  parquetNormal: THREE.CanvasTexture;
  parquetRough: THREE.CanvasTexture;
  wallNormal: THREE.CanvasTexture;
  wallRough: THREE.CanvasTexture;
  brickNormal: THREE.CanvasTexture;
  brickRough: THREE.CanvasTexture;
  pavingNormal: THREE.CanvasTexture;
  woodNormal: THREE.CanvasTexture;
  ceilingNormal: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRough: THREE.CanvasTexture;
  gymRubberMap: THREE.CanvasTexture;
  gymRubberNormal: THREE.CanvasTexture;
  gymRubberRough: THREE.CanvasTexture;
  waterMap: THREE.CanvasTexture;
  waterNormal: THREE.CanvasTexture;
  metalNormal: THREE.CanvasTexture;
  metalRough: THREE.CanvasTexture;
  metalMetalness: THREE.CanvasTexture;
  fabricNormal: THREE.CanvasTexture;
  fabricRough: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;

  dispose: () => void;
}

export function createSchoolTextures(maxAnisotropy: number): SchoolTextureBundle {
  const created: THREE.CanvasTexture[] = [];

  // 1-4. Core Architectural PBR Bundles (Albedo + Sobel Normal + Roughness)
  const terrazzo = createTerrazzoPbr(maxAnisotropy, 40, 8);
  const parquet = createWalnutParquetPbr(maxAnisotropy, 14, 11);
  const wall = createPlasterWallPbr(maxAnisotropy, 4, 1);
  const brick = createBrickFacadePbr(maxAnisotropy, 10, 3);
  const asphalt = createAsphaltPbr(maxAnisotropy, 36, 26);
  const gymRubber = createGymRubberPbr(maxAnisotropy, 48, 36);
  const water = createWaterPbr(maxAnisotropy, 6, 4);
  const brushedMetal = createBrushedMetalPbr(maxAnisotropy);
  const fabric = createFabricWeavePbr(maxAnisotropy);
  const contactShadow = createContactShadowTexture();

  created.push(
    terrazzo.map, terrazzo.normalMap, terrazzo.roughnessMap,
    parquet.map, parquet.normalMap, parquet.roughnessMap,
    wall.map, wall.normalMap, wall.roughnessMap,
    brick.map, brick.normalMap, brick.roughnessMap,
    asphalt.map, asphalt.normalMap, asphalt.roughnessMap,
    gymRubber.map, gymRubber.normalMap, gymRubber.roughnessMap,
    water.map, water.normalMap,
    brushedMetal.normalMap, brushedMetal.roughnessMap, brushedMetal.metalnessMap,
    fabric.normalMap, fabric.roughnessMap,
    contactShadow,
  );

  // 5. Ultra-detailed FIFA-regulation stadium turf: dual-cut stripes, penalty D-arcs, corner arcs, penalty spots & worn goalmouths
  const pitchCanvas = document.createElement('canvas');
  pitchCanvas.width = 1024;
  pitchCanvas.height = 512;
  const fctx = pitchCanvas.getContext('2d')!;
  const stripes = 18;
  for (let i = 0; i < stripes; i++) {
    const x0 = i * (1024 / stripes);
    const w = 1024 / stripes + 1;
    const grad = fctx.createLinearGradient(x0, 0, x0, 512);
    if (i % 2 === 0) {
      grad.addColorStop(0, '#368a39');
      grad.addColorStop(0.5, '#3d9840');
      grad.addColorStop(1, '#348537');
    } else {
      grad.addColorStop(0, '#2a702e');
      grad.addColorStop(0.5, '#307c34');
      grad.addColorStop(1, '#296c2d');
    }
    fctx.fillStyle = grad;
    fctx.fillRect(x0, 0, w, 512);
  }
  // Subtle horizontal cross-mow turf sheen bands
  for (let r = 0; r < 10; r++) {
    fctx.fillStyle = r % 2 === 0 ? 'rgba(255, 255, 255, 0.032)' : 'rgba(0, 0, 0, 0.028)';
    fctx.fillRect(0, r * 51.2, 1024, 51.2);
  }
  // Rich micro grass blade variation
  for (let i = 0; i < 9500; i++) {
    const gx = (i * 197 + (i >> 3) * 13) % 1024;
    const gy = (i * 353 + (i >> 4) * 29) % 512;
    fctx.fillStyle = i % 3 === 0 ? 'rgba(116, 196, 92, 0.24)' : 'rgba(22, 58, 24, 0.22)';
    fctx.fillRect(gx, gy, 2, 3);
  }
  // Authentic worn grass patches in both 6-yard boxes & around center spot
  for (const [wx, wy, rad, alpha] of [
    [54, 256, 62, 0.34],
    [970, 256, 62, 0.34],
    [122, 256, 22, 0.22],
    [902, 256, 22, 0.22],
    [512, 256, 36, 0.16],
  ]) {
    const wear = fctx.createRadialGradient(wx, wy, 4, wx, wy, rad);
    wear.addColorStop(0, `rgba(136, 114, 72, ${alpha})`);
    wear.addColorStop(1, 'rgba(136, 114, 72, 0)');
    fctx.fillStyle = wear;
    fctx.beginPath();
    fctx.arc(wx, wy, rad, 0, Math.PI * 2);
    fctx.fill();
  }

  // Crisp bright white chalk FIFA pitch lines
  fctx.strokeStyle = 'rgba(252, 253, 255, 0.96)';
  fctx.fillStyle = 'rgba(252, 253, 255, 0.96)';
  fctx.lineWidth = 6;
  // Touchlines & goal lines
  fctx.strokeRect(24, 24, 976, 464);
  // Halfway line & Center Circle + Center Spot
  fctx.beginPath();
  fctx.moveTo(512, 24);
  fctx.lineTo(512, 488);
  fctx.stroke();
  fctx.beginPath();
  fctx.arc(512, 256, 74, 0, Math.PI * 2);
  fctx.stroke();
  fctx.beginPath();
  fctx.arc(512, 256, 7, 0, Math.PI * 2);
  fctx.fill();
  // Penalty areas (18-yard) & Goal areas (6-yard)
  fctx.strokeRect(24, 118, 142, 276);
  fctx.strokeRect(858, 118, 142, 276);
  fctx.strokeRect(24, 184, 54, 144);
  fctx.strokeRect(946, 184, 54, 144);
  // Penalty spots
  fctx.beginPath();
  fctx.arc(124, 256, 5.5, 0, Math.PI * 2);
  fctx.fill();
  fctx.beginPath();
  fctx.arc(900, 256, 5.5, 0, Math.PI * 2);
  fctx.fill();
  // Penalty D-arcs outside the 18-yard boxes!
  fctx.beginPath();
  fctx.arc(124, 256, 62, -0.74, 0.74);
  fctx.stroke();
  fctx.beginPath();
  fctx.arc(900, 256, 62, Math.PI - 0.74, Math.PI + 0.74);
  fctx.stroke();
  // 4 Corner quarter-arcs!
  fctx.beginPath();
  fctx.arc(24, 24, 16, 0, Math.PI / 2);
  fctx.stroke();
  fctx.beginPath();
  fctx.arc(1000, 24, 16, Math.PI / 2, Math.PI);
  fctx.stroke();
  fctx.beginPath();
  fctx.arc(24, 488, 16, -Math.PI / 2, 0);
  fctx.stroke();
  fctx.beginPath();
  fctx.arc(1000, 488, 16, Math.PI, Math.PI * 1.5);
  fctx.stroke();

  const grassPitch = finalizeTexture(pitchCanvas, maxAnisotropy, 1, 1);
  created.push(grassPitch);

  // 5a-2. Fine grass-blade PBR normal map for realistic sunlit stadium turf sheen
  const turfSize = 128;
  const turfHeights = new Float32Array(turfSize * turfSize);
  for (let y = 0; y < turfSize; y++) {
    const v = y / turfSize;
    for (let x = 0; x < turfSize; x++) {
      const u = x / turfSize;
      turfHeights[y * turfSize + x] =
        tileableFbm(u, v, 12, 3, 73) * 0.72 + ((Math.sin(u * Math.PI * 18) + 1) * 0.14);
    }
  }
  const turfNormal = buildNormalTextureFromHeights(turfHeights, turfSize, 1.4, maxAnisotropy, 6, 4);
  created.push(turfNormal);

  // 5a-3. Authentic championship paneled football texture (classic black pentagons & white stitched hexagons!)
  const ballCanvas = document.createElement('canvas');
  ballCanvas.width = 256;
  ballCanvas.height = 128;
  const sb = ballCanvas.getContext('2d')!;
  sb.fillStyle = '#f8fafc';
  sb.fillRect(0, 0, 256, 128);
  // Subtle leather grain
  for (let i = 0; i < 600; i++) {
    sb.fillStyle = i % 2 === 0 ? 'rgba(148,163,184,0.12)' : 'rgba(255,255,255,0.22)';
    sb.fillRect((i * 53) % 256, (i * 89) % 128, 2, 2);
  }
  const drawPentagon = (cx: number, cy: number, r: number, color: string) => {
    sb.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) sb.moveTo(px, py);
      else sb.lineTo(px, py);
    }
    sb.closePath();
    sb.fillStyle = color;
    sb.fill();
    sb.strokeStyle = '#334155';
    sb.lineWidth = 2;
    sb.stroke();
  };
  // Draw stitched panel seam grid
  sb.strokeStyle = 'rgba(71, 85, 105, 0.55)';
  sb.lineWidth = 1.6;
  for (let row = 0; row < 3; row++) {
    const cy = 22 + row * 42;
    for (let col = 0; col < 5; col++) {
      const cx = (col * 52 + (row % 2) * 26) % 256;
      sb.beginPath();
      sb.moveTo(cx, cy);
      sb.lineTo(cx + 26, cy + 42);
      sb.moveTo(cx, cy);
      sb.lineTo(cx - 26, cy + 42);
      sb.stroke();
      drawPentagon(cx, cy, 12, '#0f172a');
    }
  }
  // Subtle gold championship stripe accents
  sb.strokeStyle = '#eab308';
  sb.lineWidth = 1.8;
  sb.beginPath();
  sb.moveTo(0, 64);
  sb.lineTo(256, 64);
  sb.stroke();
  const soccerBallMap = finalizeTexture(ballCanvas, maxAnisotropy, 1, 1);
  created.push(soccerBallMap);

  // 5a-4. Crisp transparent white diamond football goal netting texture
  const netCanvas = document.createElement('canvas');
  netCanvas.width = 128;
  netCanvas.height = 128;
  const nctx = netCanvas.getContext('2d')!;
  nctx.clearRect(0, 0, 128, 128);
  nctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
  nctx.lineWidth = 2.6;
  const step = 16;
  for (let i = -128; i <= 256; i += step) {
    nctx.beginPath();
    nctx.moveTo(i, 0);
    nctx.lineTo(i + 128, 128);
    nctx.stroke();
    nctx.beginPath();
    nctx.moveTo(i, 128);
    nctx.lineTo(i + 128, 0);
    nctx.stroke();
  }
  // Knot intersections
  nctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
  for (let x = 0; x <= 128; x += step) {
    for (let y = 0; y <= 128; y += step) {
      nctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }
  const goalNetMap = finalizeTexture(netCanvas, maxAnisotropy, 4, 2);
  created.push(goalNetMap);

  // 5b. Outdoor Basketball court (acrylic resin micro-texture + scuff wear)
  const bballCanvas = document.createElement('canvas');
  bballCanvas.width = 512;
  bballCanvas.height = 320;
  const bb = bballCanvas.getContext('2d')!;
  bb.fillStyle = '#1d4b7c';
  bb.fillRect(0, 0, 512, 320);
  bb.fillStyle = '#bd5628';
  bb.fillRect(20, 20, 472, 280);
  bb.fillStyle = '#1e40af';
  bb.fillRect(20, 108, 96, 104);
  bb.fillRect(396, 108, 96, 104);
  // Subtle sneaker scuff texture
  for (let i = 0; i < 2400; i++) {
    bb.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.05)';
    bb.fillRect((i * 113) % 512, (i * 199) % 320, 3, 2);
  }
  bb.strokeStyle = 'rgba(248,250,252,0.92)';
  bb.lineWidth = 4;
  bb.strokeRect(20, 20, 472, 280);
  bb.beginPath();
  bb.moveTo(256, 20);
  bb.lineTo(256, 300);
  bb.stroke();
  bb.beginPath();
  bb.arc(256, 160, 42, 0, Math.PI * 2);
  bb.stroke();
  bb.beginPath();
  bb.arc(54, 160, 96, -Math.PI * 0.44, Math.PI * 0.44);
  bb.stroke();
  bb.beginPath();
  bb.arc(458, 160, 96, Math.PI * 0.56, Math.PI * 1.44);
  bb.stroke();
  bb.strokeRect(20, 108, 96, 104);
  bb.strokeRect(396, 108, 96, 104);
  const basketballCourt = finalizeTexture(bballCanvas, maxAnisotropy, 1, 1);
  created.push(basketballCourt);

  // 5c. Spanish Clay Tennis court (crushed red clay dust grain + baseline wear)
  const tennisCanvas = document.createElement('canvas');
  tennisCanvas.width = 512;
  tennisCanvas.height = 256;
  const tn = tennisCanvas.getContext('2d')!;
  tn.fillStyle = '#255c37';
  tn.fillRect(0, 0, 512, 256);
  tn.fillStyle = '#c0552e';
  tn.fillRect(34, 24, 444, 208);
  for (let i = 0; i < 3200; i++) {
    tn.fillStyle = i % 2 === 0 ? 'rgba(255,220,190,0.06)' : 'rgba(92,32,12,0.08)';
    tn.fillRect(34 + ((i * 89) % 444), 24 + ((i * 173) % 208), 3, 2);
  }
  tn.strokeStyle = 'rgba(255,255,255,0.92)';
  tn.lineWidth = 4;
  tn.strokeRect(34, 24, 444, 208);
  tn.beginPath();
  tn.moveTo(34, 52);
  tn.lineTo(478, 52);
  tn.moveTo(34, 204);
  tn.lineTo(478, 204);
  tn.moveTo(148, 52);
  tn.lineTo(148, 204);
  tn.moveTo(364, 52);
  tn.lineTo(364, 204);
  tn.moveTo(148, 128);
  tn.lineTo(364, 128);
  tn.moveTo(256, 18);
  tn.lineTo(256, 238);
  tn.stroke();
  const tennisCourt = finalizeTexture(tennisCanvas, maxAnisotropy, 1, 1);
  created.push(tennisCourt);

  // 6. Sunlit Mediterranean Courtyard Stone Paving + Sobel Normal Map
  const paveSize = 128;
  const paveHeights = new Float32Array(paveSize * paveSize);
  const paveCanvas = document.createElement('canvas');
  paveCanvas.width = paveSize;
  paveCanvas.height = paveSize;
  const pvctx = paveCanvas.getContext('2d')!;
  const pvImg = pvctx.createImageData(paveSize, paveSize);
  const pvd = pvImg.data;
  for (let y = 0; y < paveSize; y++) {
    for (let x = 0; x < paveSize; x++) {
      const gx = x % 32;
      const gy = y % 32;
      const isJoint = gx < 2 || gy < 2;
      const tileId = Math.floor(x / 32) + Math.floor(y / 32) * 5;
      const n = tileableFbm(x / paveSize, y / paveSize, 12, 2, 601);
      const tint = ((tileId % 3) - 1) * 7;
      let r = 205 + tint + (n - 0.5) * 18;
      let g = 197 + tint + (n - 0.5) * 18;
      let b = 183 + tint + (n - 0.5) * 16;
      let h = 0.62 + n * 0.22;
      if (isJoint) {
        r *= 0.68;
        g *= 0.68;
        b *= 0.66;
        h = 0.14;
      }
      const idx = y * paveSize + x;
      paveHeights[idx] = h;
      pvd[idx * 4] = r;
      pvd[idx * 4 + 1] = g;
      pvd[idx * 4 + 2] = b;
      pvd[idx * 4 + 3] = 255;
    }
  }
  pvctx.putImageData(pvImg, 0, 0);
  const courtyardPaving = finalizeTexture(paveCanvas, maxAnisotropy, 14, 10);
  const pavingNormal = buildNormalTextureFromHeights(paveHeights, paveSize, 3.0, maxAnisotropy, 14, 10);
  created.push(courtyardPaving, pavingNormal);

  // 7. Rich Sculpted Walnut Wood Grain + Normal Map for executive desk & cabinetry
  const woodSize = 128;
  const woodHeights = new Float32Array(woodSize * woodSize);
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = woodSize;
  woodCanvas.height = woodSize;
  const wdctx = woodCanvas.getContext('2d')!;
  const wdImg = wdctx.createImageData(woodSize, woodSize);
  const wdd = wdImg.data;
  for (let y = 0; y < woodSize; y++) {
    for (let x = 0; x < woodSize; x++) {
      const u = x / woodSize;
      const v = y / woodSize;
      const swirl = tileableFbm(u, v, 5, 2, 701);
      const ring = Math.sin((v * 26 + swirl * 3.2) * Math.PI * 2) * 0.5 + 0.5;
      const fine = tileableFbm(u, v, 16, 2, 719);
      const idx = y * woodSize + x;
      woodHeights[idx] = 0.4 + ring * 0.35 + fine * 0.15;
      wdd[idx * 4] = Math.round(78 + ring * 38 + fine * 12);
      wdd[idx * 4 + 1] = Math.round(45 + ring * 26 + fine * 8);
      wdd[idx * 4 + 2] = Math.round(26 + ring * 16 + fine * 5);
      wdd[idx * 4 + 3] = 255;
    }
  }
  wdctx.putImageData(wdImg, 0, 0);
  const woodDesk = finalizeTexture(woodCanvas, maxAnisotropy, 2, 2);
  const woodNormal = buildNormalTextureFromHeights(woodHeights, woodSize, 2.2, maxAnisotropy, 2, 2);
  created.push(woodDesk, woodNormal);

  // 8. Acoustic Ceiling Grid + Recessed Channel Normal Map
  const ceilSize = 128;
  const ceilHeights = new Float32Array(ceilSize * ceilSize);
  const ceilCanvas = document.createElement('canvas');
  ceilCanvas.width = ceilSize;
  ceilCanvas.height = ceilSize;
  const cctx = ceilCanvas.getContext('2d')!;
  const cImg = cctx.createImageData(ceilSize, ceilSize);
  const cd = cImg.data;
  for (let y = 0; y < ceilSize; y++) {
    for (let x = 0; x < ceilSize; x++) {
      const isFrame = x % 64 < 2 || y % 64 < 2;
      const pore = tileableFbm(x / ceilSize, y / ceilSize, 20, 2, 809);
      const idx = y * ceilSize + x;
      if (isFrame) {
        ceilHeights[idx] = 0.25;
        cd[idx * 4] = 196;
        cd[idx * 4 + 1] = 193;
        cd[idx * 4 + 2] = 186;
      } else {
        ceilHeights[idx] = 0.72 + pore * 0.18;
        const c = 234 + (pore - 0.5) * 12;
        cd[idx * 4] = c;
        cd[idx * 4 + 1] = c - 3;
        cd[idx * 4 + 2] = c - 9;
      }
      cd[idx * 4 + 3] = 255;
    }
  }
  cctx.putImageData(cImg, 0, 0);
  const ceilingTile = finalizeTexture(ceilCanvas, maxAnisotropy, 16, 10);
  const ceilingNormal = buildNormalTextureFromHeights(ceilHeights, ceilSize, 2.0, maxAnisotropy, 16, 10);
  created.push(ceilingTile, ceilingNormal);

  // 9. Cafeteria chalkboard menu (weathered slate with subtle chalk dust)
  const cafeCanvas = document.createElement('canvas');
  cafeCanvas.width = 512;
  cafeCanvas.height = 256;
  const cfctx = cafeCanvas.getContext('2d')!;
  const cafeGrad = cfctx.createLinearGradient(0, 0, 512, 256);
  cafeGrad.addColorStop(0, '#1c2b22');
  cafeGrad.addColorStop(1, '#24362b');
  cfctx.fillStyle = cafeGrad;
  cfctx.fillRect(0, 0, 512, 256);
  cfctx.strokeStyle = '#7c4f28';
  cfctx.lineWidth = 14;
  cfctx.strokeRect(7, 7, 498, 242);
  cfctx.fillStyle = '#f5d07a';
  cfctx.font = 'bold 26px Georgia, serif';
  cfctx.fillText('CAFETERÍA IES ADRIAN NEIRA', 36, 52);
  cfctx.fillStyle = '#eef2ee';
  cfctx.font = '21px sans-serif';
  cfctx.fillText('Bocadillo Tortilla ........... 2,50 €', 44, 102);
  cfctx.fillText('Bocadillo Jamón / Queso ..... 2,60 €', 44, 136);
  cfctx.fillText('Napolitana / Croissant ...... 1,40 €', 44, 170);
  cfctx.fillText('Café Profesores / Zumo ...... 1,10 €', 44, 204);
  const cafeteriaMenu = finalizeTexture(cafeCanvas, maxAnisotropy, 1, 1);
  created.push(cafeteriaMenu);

  // 10. Comedor menu board
  const comCanvas = document.createElement('canvas');
  comCanvas.width = 512;
  comCanvas.height = 256;
  const cmctx = comCanvas.getContext('2d')!;
  cmctx.fillStyle = '#faf6ee';
  cmctx.fillRect(0, 0, 512, 256);
  cmctx.strokeStyle = '#c2410c';
  cmctx.lineWidth = 10;
  cmctx.strokeRect(5, 5, 502, 246);
  cmctx.fillStyle = '#9a3412';
  cmctx.font = 'bold 28px Georgia, serif';
  cmctx.fillText('MENÚ DEL COMEDOR ESCOLAR', 44, 52);
  cmctx.fillStyle = '#292524';
  cmctx.font = '21px sans-serif';
  cmctx.fillText('1º Plato: Lentejas caseras / Pasta', 42, 106);
  cmctx.fillText('2º Plato: Merluza o Filete con patatas', 42, 144);
  cmctx.fillText('Postre: Manzana fresca o Yogur', 42, 182);
  cmctx.fillStyle = '#b45309';
  cmctx.font = 'italic 18px sans-serif';
  cmctx.fillText('Prohibido lanzar croquetas — Dirección', 74, 224);
  const comedorMenu = finalizeTexture(comCanvas, maxAnisotropy, 1, 1);
  created.push(comedorMenu);

  // 11. IES ADRIAN NEIRA brushed mahogany & engraved gold crest plaque
  const crestCanvas = document.createElement('canvas');
  crestCanvas.width = 512;
  crestCanvas.height = 256;
  const crctx = crestCanvas.getContext('2d')!;
  const crestGrad = crctx.createLinearGradient(0, 0, 512, 256);
  crestGrad.addColorStop(0, '#442818');
  crestGrad.addColorStop(0.5, '#331d11');
  crestGrad.addColorStop(1, '#28160d');
  crctx.fillStyle = crestGrad;
  crctx.fillRect(0, 0, 512, 256);
  crctx.strokeStyle = '#d4a359';
  crctx.lineWidth = 10;
  crctx.strokeRect(10, 10, 492, 236);
  crctx.strokeStyle = 'rgba(242, 208, 138, 0.35)';
  crctx.lineWidth = 2;
  crctx.strokeRect(22, 22, 468, 212);
  crctx.fillStyle = '#f2d08a';
  crctx.font = 'bold 34px Georgia, serif';
  crctx.fillText('IES ADRIAN NEIRA', 74, 108);
  crctx.fillStyle = '#e7dcc8';
  crctx.font = '22px sans-serif';
  crctx.fillText('DESPACHO DE DIRECCIÓN', 112, 156);
  crctx.fillStyle = '#c89d54';
  crctx.font = '16px Georgia, serif';
  crctx.fillText('DISCIPLINA · CONVIVENCIA · EXCELENCIA', 82, 202);
  const crestPlaque = finalizeTexture(crestCanvas, maxAnisotropy, 1, 1);
  created.push(crestPlaque);

  return {
    terrazzoFloor: terrazzo.map,
    officeParquet: parquet.map,
    wallPlaster: wall.map,
    brickFacade: brick.map,
    grassPitch,
    turfNormal,
    soccerBallMap,
    goalNetMap,
    basketballCourt,
    tennisCourt,
    courtyardPaving,
    woodDesk,
    ceilingTile,
    cafeteriaMenu,
    comedorMenu,
    crestPlaque,
    terrazzoNormal: terrazzo.normalMap,
    terrazzoRough: terrazzo.roughnessMap,
    parquetNormal: parquet.normalMap,
    parquetRough: parquet.roughnessMap,
    wallNormal: wall.normalMap,
    wallRough: wall.roughnessMap,
    brickNormal: brick.normalMap,
    brickRough: brick.roughnessMap,
    pavingNormal,
    woodNormal,
    ceilingNormal,
    asphaltMap: asphalt.map,
    asphaltNormal: asphalt.normalMap,
    asphaltRough: asphalt.roughnessMap,
    gymRubberMap: gymRubber.map,
    gymRubberNormal: gymRubber.normalMap,
    gymRubberRough: gymRubber.roughnessMap,
    waterMap: water.map,
    waterNormal: water.normalMap,
    metalNormal: brushedMetal.normalMap,
    metalRough: brushedMetal.roughnessMap,
    metalMetalness: brushedMetal.metalnessMap,
    fabricNormal: fabric.normalMap,
    fabricRough: fabric.roughnessMap,
    contactShadow,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}

export function createSignTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const bgGrad = ctx.createLinearGradient(0, 0, 512, 128);
  bgGrad.addColorStop(0, '#1e242b');
  bgGrad.addColorStop(1, '#12161b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 22, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 124);

  ctx.fillStyle = '#faf8f5';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(title, 38, 60, 452);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '20px sans-serif';
  ctx.fillText(subtitle, 38, 98, 452);

  return finalizeTexture(canvas, maxAnisotropy, 1, 1);
}

export function createBlackboardTexture(
  heading: string,
  lines: string[],
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 128, 30, 256, 128, 300);
  grad.addColorStop(0, '#244536');
  grad.addColorStop(1, '#183026');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  // Subtle chalk smudge cloud
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(24, 24, 464, 208);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(heading, 30, 50);

  ctx.fillStyle = '#e5ece8';
  ctx.font = '21px monospace';
  lines.forEach((line, i) => {
    ctx.fillText(line, 30, 96 + i * 36);
  });

  return finalizeTexture(canvas, maxAnisotropy, 1, 1);
}

export interface LiveStadiumScoreboard {
  texture: THREE.CanvasTexture;
  update: (scoreRed: number, scoreBlue: number, minute: number, eventText: string) => void;
}

/**
 * Dynamic 3D LED Jumbotron scoreboard for the Gran Estadio Principal.
 * Redraws only when score, match minute, or event text actually changes!
 */
export function createLiveStadiumScoreboard(maxAnisotropy: number): LiveStadiumScoreboard {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 4);

  let lastKey = '';

  const update = (scoreRed: number, scoreBlue: number, minute: number, eventText: string) => {
    const key = `${scoreRed}|${scoreBlue}|${minute}|${eventText}`;
    if (key === lastKey) return;
    lastKey = key;

    // Deep LED stadium screen cabinet backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#09111f');
    bg.addColorStop(1, '#111c33');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 256);

    // Subtle LED scanline texture
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < 256; y += 6) {
      ctx.fillRect(0, y, 768, 2);
    }

    // Outer metallic gold border
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 760, 248);

    // Top League Header Bar
    ctx.fillStyle = '#14532d';
    ctx.fillRect(8, 8, 752, 46);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 23px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESTADIO PRINCIPAL · IES ADRIAN NEIRA · GRAN FINAL EN DIRECTO', 384, 39);

    // Team A Badge (ROJO IES)
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(28, 74, 246, 98);
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 74, 246, 98);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('ROJO IES', 151, 114);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#fee2e2';
    ctx.fillText('LOCAL · 7v7', 151, 148);

    // Team B Badge (AZUL IES)
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(494, 74, 246, 98);
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 3;
    ctx.strokeRect(494, 74, 246, 98);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('AZUL IES', 617, 114);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#dbeafe';
    ctx.fillText('VISITANTE · 7v7', 617, 148);

    // Center Score & Minute Panel
    ctx.fillStyle = '#020617';
    ctx.fillRect(288, 70, 192, 106);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(288, 70, 192, 106);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 58px monospace';
    ctx.fillText(`${scoreRed} - ${scoreBlue}`, 384, 134);
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`MIN ${String(minute).padStart(2, '0')}'`, 384, 166);

    // Bottom Live Event Ticker
    const isGoal = /GOL/i.test(eventText);
    ctx.fillStyle = isGoal ? '#ca8a04' : '#1e293b';
    ctx.fillRect(28, 192, 712, 44);
    ctx.fillStyle = isGoal ? '#09090b' : '#e2e8f0';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(eventText.toUpperCase(), 384, 222, 690);

    ctx.textAlign = 'left';
    texture.needsUpdate = true;
  };

  update(0, 0, 1, 'SAQUE INICIAL · GRAN FINAL');
  return { texture, update };
}

/**
 * Perimeter stadium LED advertising ribbon texture.
 */
export function createStadiumBoardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  const segments = [
    { bg: '#0f172a', accent: '#eab308', text: 'IES ADRIAN NEIRA · LIGA ESCOLAR' },
    { bg: '#991b1b', accent: '#ffffff', text: 'FÚTBOL FORMATIVO · FAIR PLAY' },
    { bg: '#1e3a8a', accent: '#38bdf8', text: 'DEPORTE · RESPETO · TRABAJO EN EQUIPO' },
    { bg: '#14532d', accent: '#4ade80', text: 'COPA DEL DIRECTOR · TEMPORADA OFICIAL' },
  ];
  const segW = 1024 / segments.length;
  segments.forEach((s, idx) => {
    const x = idx * segW;
    ctx.fillStyle = s.bg;
    ctx.fillRect(x, 0, segW, 96);
    ctx.fillStyle = s.accent;
    ctx.fillRect(x, 0, segW, 8);
    ctx.fillRect(x, 88, segW, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 21px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.text, x + segW / 2, 56, segW - 18);
  });
  ctx.textAlign = 'left';
  return finalizeTexture(canvas, maxAnisotropy, 3, 1);
}
