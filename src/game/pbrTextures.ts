import * as THREE from 'three';

/**
 * Pure Sobel tangent-space normal vector calculation from height samples.
 * Exported so unit tests can verify normal-map derivation mathematically.
 */
export function computeSobelNormal(
  hL: number,
  hR: number,
  hD: number,
  hU: number,
  strength: number,
): { nx: number; ny: number; nz: number } {
  const dx = (hL - hR) * strength;
  const dy = (hD - hU) * strength;
  const dz = 1.0;
  const invLen = 1 / Math.hypot(dx, dy, dz);
  return {
    nx: dx * invLen,
    ny: dy * invLen,
    nz: dz * invLen,
  };
}

/** Deterministic fast value noise for seamless tileable procedural PBR maps */
function hash2(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function tileableFbm(
  u: number,
  v: number,
  basePeriod: number,
  octaves: number,
  seed: number,
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = basePeriod;
  for (let o = 0; o < octaves; o++) {
    const gx = u * freq;
    const gy = v * freq;
    const ix = Math.floor(gx);
    const iy = Math.floor(gy);
    const fx = gx - ix;
    const fy = gy - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const n00 = hash2(ix, iy, freq, seed + o * 17);
    const n10 = hash2(ix + 1, iy, freq, seed + o * 17);
    const n01 = hash2(ix, iy + 1, freq, seed + o * 17);
    const n11 = hash2(ix + 1, iy + 1, freq, seed + o * 17);
    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    sum += (nx0 + (nx1 - nx0) * sy) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 4);
  tex.needsUpdate = true;
  return tex;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX: number,
  repeatY: number,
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

/**
 * Generates a seamless tangent-space Normal Map directly from a grayscale height buffer.
 */
export function buildNormalTextureFromHeights(
  heights: Float32Array,
  size: number,
  strength: number,
  maxAnisotropy: number,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    const yUp = (y - 1 + size) % size;
    const yDn = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xLt = (x - 1 + size) % size;
      const xRt = (x + 1) % size;

      const hL = heights[y * size + xLt];
      const hR = heights[y * size + xRt];
      const hU = heights[yUp * size + x];
      const hD = heights[yDn * size + x];

      const { nx, ny, nz } = computeSobelNormal(hL, hR, hD, hU, strength);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeDataTexture(canvas, maxAnisotropy, repeatX, repeatY);
}

function buildGrayTexture(
  values: Float32Array,
  size: number,
  maxAnisotropy: number,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < size * size; i++) {
    const v = Math.max(0, Math.min(255, Math.round(values[i] * 255)));
    const idx = i * 4;
    d[idx] = v;
    d[idx + 1] = v;
    d[idx + 2] = v;
    d[idx + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return finalizeDataTexture(canvas, maxAnisotropy, repeatX, repeatY);
}

export interface PbrMaterialMaps {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  metalnessMap?: THREE.CanvasTexture;
}

/** 1. Photorealistic Spanish Terrazzo Stone Tile (polished marble chips + matte grout + footstep wear) */
export function createTerrazzoPbr(
  maxAnisotropy: number,
  repeatX = 16,
  repeatY = 10,
): PbrMaterialMaps {
  const size = 128;
  const heights = new Float32Array(size * size);
  const roughs = new Float32Array(size * size);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const gx = x % 64;
      const gy = y % 64;
      const isGrout = gx < 2 || gy < 2;
      const nFine = tileableFbm(u, v, 12, 2, 11);
      const nWear = tileableFbm(u, v, 4, 2, 23);

      let r = 218 + (nFine - 0.5) * 18 - (1 - nWear) * 10;
      let g = 211 + (nFine - 0.5) * 16 - (1 - nWear) * 9;
      let b = 199 + (nFine - 0.5) * 14 - (1 - nWear) * 8;
      let h = 0.62 + nFine * 0.08;
      let rough = 0.28 + nWear * 0.22;

      if (isGrout) {
        r = 148 + nFine * 14;
        g = 140 + nFine * 14;
        b = 128 + nFine * 12;
        h = 0.12;
        rough = 0.92;
      }

      const i = y * size + x;
      heights[i] = h;
      roughs[i] = rough;
      d[i * 4] = r;
      d[i * 4 + 1] = g;
      d[i * 4 + 2] = b;
      d[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Polished marble aggregate chips embedded in terrazzo
  const chipPalette = ['#8c8274', '#635c54', '#ece6dc', '#b4956b', '#768291', '#a07855'];
  for (let i = 0; i < 240; i++) {
    const cx = ((i * 79 + 13) % (size - 6)) + 3;
    const cy = ((i * 151 + 29) % (size - 6)) + 3;
    if (cx % 64 < 3 || cy % 64 < 3) continue;
    const rw = 1 + (i % 3);
    const rh = 1 + ((i * 3) % 3);
    ctx.fillStyle = chipPalette[i % chipPalette.length];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i * 1.13) % Math.PI);
    ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
    ctx.restore();

    const idx = Math.min(size - 1, Math.floor(cy)) * size + Math.min(size - 1, Math.floor(cx));
    heights[idx] = 0.72;
    roughs[idx] = 0.16;
  }

  return {
    map: finalizeColorTexture(colorCanvas, maxAnisotropy, repeatX, repeatY),
    normalMap: buildNormalTextureFromHeights(heights, size, 2.2, maxAnisotropy, repeatX, repeatY),
    roughnessMap: buildGrayTexture(roughs, size, maxAnisotropy, repeatX, repeatY),
  };
}

/** 2. Photorealistic Executive Walnut Parquet (wood grain fibers, knots, beveled seams & lacquered sheen) */
export function createWalnutParquetPbr(
  maxAnisotropy: number,
  repeatX = 14,
  repeatY = 11,
): PbrMaterialMaps {
  const size = 128;
  const heights = new Float32Array(size * size);
  const roughs = new Float32Array(size * size);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    const row = Math.floor(y / 16);
    const localY = y % 16;
    const stagger = (row % 2) * 64;
    for (let x = 0; x < size; x++) {
      const shiftedX = (x + stagger) % size;
      const col = Math.floor(shiftedX / 64);
      const localX = shiftedX % 64;
      const isSeam = localY < 1 || localX < 1;

      const u = x / size;
      const v = y / size;
      const grain = Math.sin((v * 48 + tileableFbm(u, v, 6, 2, 41 + row) * 3.8) * Math.PI * 2) * 0.5 + 0.5;
      const plankTint = ((row * 3 + col * 5) % 4 - 1.5) * 7;
      const wear = tileableFbm(u, v, 4, 2, 53);

      let r = 118 + plankTint + grain * 26 - wear * 12;
      let g = 75 + plankTint * 0.65 + grain * 18 - wear * 8;
      let b = 45 + plankTint * 0.4 + grain * 11 - wear * 5;
      let h = 0.55 + grain * 0.14;
      let rough = 0.24 + (1 - grain) * 0.16 + wear * 0.14;

      if (isSeam) {
        r *= 0.42;
        g *= 0.42;
        b *= 0.42;
        h = 0.05;
        rough = 0.92;
      }

      const i = y * size + x;
      heights[i] = h;
      roughs[i] = rough;
      d[i * 4] = Math.max(0, Math.min(255, r));
      d[i * 4 + 1] = Math.max(0, Math.min(255, g));
      d[i * 4 + 2] = Math.max(0, Math.min(255, b));
      d[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  return {
    map: finalizeColorTexture(canvas, maxAnisotropy, repeatX, repeatY),
    normalMap: buildNormalTextureFromHeights(heights, size, 2.8, maxAnisotropy, repeatX, repeatY),
    roughnessMap: buildGrayTexture(roughs, size, maxAnisotropy, repeatX, repeatY),
  };
}

/** 3. Photorealistic School Plaster Wall + Raised Dado Rail + Scuffed Wainscot */
export function createPlasterWallPbr(
  maxAnisotropy: number,
  repeatX = 4,
  repeatY = 1,
): PbrMaterialMaps {
  const size = 128;
  const heights = new Float32Array(size * size);
  const roughs = new Float32Array(size * size);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const isDado = y >= 85 && y <= 91;
    const isBaseboard = y >= 121;
    const isWainscot = y > 91 && !isBaseboard;

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const stucco = tileableFbm(u, v, 16, 2, 71);
      const blotch = tileableFbm(u, v, 4, 2, 83);

      let r = 242 - blotch * 14 + (stucco - 0.5) * 10;
      let g = 236 - blotch * 14 + (stucco - 0.5) * 10;
      let b = 225 - blotch * 12 + (stucco - 0.5) * 9;
      let h = 0.45 + stucco * 0.18;
      let rough = 0.82 + stucco * 0.14;

      if (isDado) {
        const profile = Math.sin(((y - 85) / 6) * Math.PI);
        r = 188 + profile * 28;
        g = 171 + profile * 24;
        b = 148 + profile * 20;
        h = 0.55 + profile * 0.4;
        rough = 0.42;
      } else if (isWainscot) {
        const grime = Math.max(0, (y - 105) / 18) * 16;
        r = 212 - grime + (stucco - 0.5) * 8;
        g = 220 - grime + (stucco - 0.5) * 8;
        b = 214 - grime + (stucco - 0.5) * 8;
        h = 0.48 + stucco * 0.08;
        rough = 0.54 + blotch * 0.16; // Satin washable hallway paint
      } else if (isBaseboard) {
        r = 104 + stucco * 12;
        g = 86 + stucco * 10;
        b = 70 + stucco * 8;
        h = 0.86;
        rough = 0.46;
      }

      const i = y * size + x;
      heights[i] = h;
      roughs[i] = rough;
      d[i * 4] = r;
      d[i * 4 + 1] = g;
      d[i * 4 + 2] = b;
      d[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  return {
    map: finalizeColorTexture(canvas, maxAnisotropy, repeatX, repeatY),
    normalMap: buildNormalTextureFromHeights(heights, size, 2.4, maxAnisotropy, repeatX, repeatY),
    roughnessMap: buildGrayTexture(roughs, size, maxAnisotropy, repeatX, repeatY),
  };
}

/** 4. Photorealistic Spanish Terracotta Brick Masonry (recessed mortar + brick hue variation + grime) */
export function createBrickFacadePbr(
  maxAnisotropy: number,
  repeatX = 10,
  repeatY = 3,
): PbrMaterialMaps {
  const size = 128;
  const heights = new Float32Array(size * size);
  const roughs = new Float32Array(size * size);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const brickH = 10.6667;
  const brickW = 32;

  for (let y = 0; y < size; y++) {
    const row = Math.floor(y / brickH);
    const localY = y - row * brickH;
    const shift = (row % 2) * 16;
    for (let x = 0; x < size; x++) {
      const sx = (x + shift) % size;
      const col = Math.floor(sx / brickW);
      const localX = sx - col * brickW;
      const isMortar = localY < 1.3 || localX < 1.5;

      const u = x / size;
      const v = y / size;
      const grit = tileableFbm(u, v, 20, 2, 101);
      const weather = tileableFbm(u, v, 5, 2, 113);
      const bHash = hash2(col, row, 16, 127);

      let r: number;
      let g: number;
      let b: number;
      let h: number;
      let rough: number;

      if (isMortar) {
        r = 194 - weather * 26 + grit * 14;
        g = 186 - weather * 24 + grit * 14;
        b = 174 - weather * 22 + grit * 12;
        h = 0.14 + grit * 0.08;
        rough = 0.96;
      } else {
        const edgeBevel = Math.min(
          1,
          Math.min((localY - 1.3) / 1.5, (brickH - localY) / 1.2, (localX - 1.5) / 1.5, (brickW - localX) / 1.2),
        );
        r = 158 + bHash * 42 - weather * 24 + (grit - 0.5) * 18;
        g = 82 + bHash * 24 - weather * 16 + (grit - 0.5) * 12;
        b = 58 + bHash * 16 - weather * 12 + (grit - 0.5) * 10;
        h = 0.58 + edgeBevel * 0.28 + grit * 0.12;
        rough = 0.78 + grit * 0.16;
      }

      const i = y * size + x;
      heights[i] = h;
      roughs[i] = rough;
      d[i * 4] = Math.max(0, Math.min(255, r));
      d[i * 4 + 1] = Math.max(0, Math.min(255, g));
      d[i * 4 + 2] = Math.max(0, Math.min(255, b));
      d[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  return {
    map: finalizeColorTexture(canvas, maxAnisotropy, repeatX, repeatY),
    normalMap: buildNormalTextureFromHeights(heights, size, 4.2, maxAnisotropy, repeatX, repeatY),
    roughnessMap: buildGrayTexture(roughs, size, maxAnisotropy, repeatX, repeatY),
  };
}

/** 5. Photorealistic Weathered Asphalt Tarmac (aggregate grain, tire wear, oil sheen patches) */
export function createAsphaltPbr(
  maxAnisotropy: number,
  repeatX = 36,
  repeatY = 26,
): PbrMaterialMaps {
  const size = 128;
  const heights = new Float32Array(size * size);
  const roughs = new Float32Array(size * size);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const pebble = tileableFbm(u, v, 32, 2, 211);
      const patch = tileableFbm(u, v, 4, 2, 223);
      const oilPatch = patch > 0.67 ? (patch - 0.67) * 2.8 : 0;

      const base = 52 + pebble * 26 - patch * 16;
      const i = y * size + x;
      heights[i] = pebble * 0.85 + 0.1;
      roughs[i] = Math.max(0.28, 0.88 - oilPatch * 0.55 - (pebble > 0.78 ? 0.14 : 0));

      d[i * 4] = Math.max(18, Math.min(120, base - oilPatch * 12));
      d[i * 4 + 1] = Math.max(18, Math.min(120, base + 2 - oilPatch * 10));
      d[i * 4 + 2] = Math.max(20, Math.min(128, base + 6 - oilPatch * 4));
      d[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  return {
    map: finalizeColorTexture(canvas, maxAnisotropy, repeatX, repeatY),
    normalMap: buildNormalTextureFromHeights(heights, size, 3.4, maxAnisotropy, repeatX, repeatY),
    roughnessMap: buildGrayTexture(roughs, size, maxAnisotropy, repeatX, repeatY),
  };
}

/** 6. Photorealistic Speckled Gym Rubber Flooring (interlocking tiles + rubber granulate relief) */
export function createGymRubberPbr(
  maxAnisotropy: number,
  repeatX = 48,
  repeatY = 36,
): PbrMaterialMaps {
  const size = 128;
  const heights = new Float32Array(size * size);
  const roughs = new Float32Array(size * size);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const gran = tileableFbm(u, v, 24, 2, 307);
      const isSeam = x % 64 < 1 || y % 64 < 1;
      const fleck = hash2(x, y, size, 311);
      const isOrangeFleck = fleck > 0.984;
      const isGreyFleck = fleck > 0.94 && !isOrangeFleck;

      let r = 34 + gran * 18;
      let g = 38 + gran * 19;
      let b = 46 + gran * 21;
      let h = 0.5 + gran * 0.3;
      let rough = 0.72 + gran * 0.2;

      if (isOrangeFleck) {
        r = 215;
        g = 112;
        b = 45;
        rough = 0.55;
      } else if (isGreyFleck) {
        r = 95;
        g = 104;
        b = 116;
      }
      if (isSeam) {
        r *= 0.45;
        g *= 0.45;
        b *= 0.45;
        h = 0.1;
        rough = 0.95;
      }

      const i = y * size + x;
      heights[i] = h;
      roughs[i] = rough;
      d[i * 4] = r;
      d[i * 4 + 1] = g;
      d[i * 4 + 2] = b;
      d[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  return {
    map: finalizeColorTexture(canvas, maxAnisotropy, repeatX, repeatY),
    normalMap: buildNormalTextureFromHeights(heights, size, 2.5, maxAnisotropy, repeatX, repeatY),
    roughnessMap: buildGrayTexture(roughs, size, maxAnisotropy, repeatX, repeatY),
  };
}

/** 7. Seamless Shimmering Water Ripple Normal Map + Pool Caustics Albedo */
export function createWaterPbr(
  maxAnisotropy: number,
  repeatX = 6,
  repeatY = 4,
): { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture } {
  const size = 128;
  const heights = new Float32Array(size * size);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const w1 = Math.sin((u * 4 + v * 2) * Math.PI * 2);
      const w2 = Math.cos((u * 3 - v * 5) * Math.PI * 2);
      const n = tileableFbm(u, v, 8, 2, 401);
      const h = 0.5 + (w1 * 0.2 + w2 * 0.18 + (n - 0.5) * 0.45);
      heights[y * size + x] = h;

      // Bright Mediterranean pool caustic network
      const caustic = Math.pow(Math.max(0, 1 - Math.abs(h - 0.56) * 5.2), 2.4);
      const idx = (y * size + x) * 4;
      d[idx] = Math.min(255, Math.round(14 + caustic * 120));
      d[idx + 1] = Math.min(255, Math.round(158 + caustic * 85));
      d[idx + 2] = Math.min(255, Math.round(224 + caustic * 31));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  return {
    map: finalizeColorTexture(canvas, maxAnisotropy, repeatX, repeatY),
    normalMap: buildNormalTextureFromHeights(heights, size, 3.0, maxAnisotropy, repeatX, repeatY),
  };
}

/** 8. Directional Brushed Metal Normal, Roughness & Metalness Maps */
export function createBrushedMetalPbr(maxAnisotropy: number): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  metalnessMap: THREE.CanvasTexture;
} {
  const size = 128;
  const heights = new Float32Array(size * size);
  const roughs = new Float32Array(size * size);
  const metals = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const streak = hash2(0, y, size, 503);
    for (let x = 0; x < size; x++) {
      const fine = hash2(x, y, size, 509);
      const v = streak * 0.75 + fine * 0.25;
      const i = y * size + x;
      heights[i] = v;
      roughs[i] = 0.16 + v * 0.26;
      metals[i] = 0.82 + v * 0.16;
    }
  }

  return {
    normalMap: buildNormalTextureFromHeights(heights, size, 1.5, maxAnisotropy, 3, 3),
    roughnessMap: buildGrayTexture(roughs, size, maxAnisotropy, 3, 3),
    metalnessMap: buildGrayTexture(metals, size, maxAnisotropy, 3, 3),
  };
}

/** 9. Woven Fabric Micro-Relief (for clothing, crimson carpet & upholstered seats) */
export function createFabricWeavePbr(maxAnisotropy: number): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 128;
  const heights = new Float32Array(size * size);
  const roughs = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const warp = Math.sin((x / size) * Math.PI * 32) * 0.5 + 0.5;
      const weft = Math.sin((y / size) * Math.PI * 32) * 0.5 + 0.5;
      const weave = ((x + y) % 4 < 2 ? warp : weft) * 0.7 + 0.15;
      const i = y * size + x;
      heights[i] = weave;
      roughs[i] = 0.76 + (1 - weave) * 0.2;
    }
  }

  return {
    normalMap: buildNormalTextureFromHeights(heights, size, 1.8, maxAnisotropy, 8, 8),
    roughnessMap: buildGrayTexture(roughs, size, maxAnisotropy, 8, 8),
  };
}

/** 10. Soft Gaussian Contact Shadow Decal Texture (replaces flat MeshBasicMaterial discs!) */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(8, 12, 22, 0.72)');
  grad.addColorStop(0.55, 'rgba(8, 12, 22, 0.34)');
  grad.addColorStop(1, 'rgba(8, 12, 22, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** 11. Soft Bokeh Sprite Texture for Atmospheric Floating Dust / Pollen Motes */
export function createBokehParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 248, 225, 1.0)');
  grad.addColorStop(0.35, 'rgba(255, 236, 185, 0.75)');
  grad.addColorStop(0.75, 'rgba(255, 220, 150, 0.18)');
  grad.addColorStop(1, 'rgba(255, 215, 140, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
