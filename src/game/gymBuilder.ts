import * as THREE from 'three';
import { GIANT_GYM } from './schoolLayout';
import type { SchoolTextureBundle } from './textures';

const FLOOR_Y = 0.18;

/**
 * Helper to create a properly configured sRGB procedural CanvasTexture.
 */
function makeGymCanvasTex(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 4);
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-contrast commercial OLED touchscreen console display for Treadmills & Ellipticals.
 */
function createCardioConsoleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 512, 256);
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#111827');
  ctx.fillStyle = grad;
  ctx.fillRect(14, 14, 484, 228);

  // Top telemetry header bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(14, 14, 484, 34);
  ctx.fillStyle = '#f97316';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('NEIRA PRO-RUN 9000', 26, 36);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('HIIT MODE · 18:42', 330, 36);

  const metrics = [
    { label: 'VELOCIDAD', val: '12.8', unit: 'KM/H', color: '#22d3ee', x: 24 },
    { label: 'INCLINACIÓN', val: '4.5', unit: '%', color: '#facc15', x: 146 },
    { label: 'PULSO', val: '148', unit: 'BPM', color: '#f43f5e', x: 268 },
    { label: 'CALORÍAS', val: '412', unit: 'KCAL', color: '#4ade80', x: 386 },
  ];
  for (const m of metrics) {
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(m.x, 58, 108, 76);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(m.x, 58, 108, 76);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(m.label, m.x + 8, 75);
    ctx.fillStyle = m.color;
    ctx.font = 'bold 28px monospace';
    ctx.fillText(m.val, m.x + 8, 110);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(m.unit, m.x + 8, 127);
  }

  // Interval workout bar chart + glowing ECG line
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(24, 146, 260, 82);
  const heights = [20, 32, 45, 58, 42, 66, 70, 52, 62, 48, 36, 54];
  heights.forEach((h, i) => {
    ctx.fillStyle = i === 6 ? '#f97316' : i < 6 ? '#38bdf8' : '#334155';
    ctx.fillRect(36 + i * 20, 220 - h, 14, h);
  });

  // Illuminated START / STOP / QUICK controls
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(300, 148, 86, 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('START', 318, 171);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(398, 148, 86, 36);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('STOP', 420, 171);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(300, 192, 184, 34);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('-  VEL / INCL  +', 332, 214);

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * Textured dark rubber running conveyor belt with grip chevrons & yellow safety edges.
 */
function createTreadmillBeltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#171a20';
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 0; y < 512; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? '#1e232c' : '#13161b';
    ctx.fillRect(22, y, 212, 4);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 3;
  for (let y = 24; y < 512; y += 48) {
    ctx.beginPath();
    ctx.moveTo(68, y + 18);
    ctx.lineTo(128, y);
    ctx.lineTo(188, y + 18);
    ctx.stroke();
  }

  ctx.fillStyle = '#eab308';
  ctx.fillRect(8, 0, 10, 512);
  ctx.fillRect(238, 0, 10, 512);
  ctx.fillStyle = 'rgba(248,250,252,0.6)';
  for (let y = 30; y < 512; y += 96) {
    ctx.fillRect(124, y, 8, 34);
  }

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * Numbered commercial selectorized steel weight stack texture (10 kg -> 95 kg).
 */
function createWeightStackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0f131a';
  ctx.fillRect(0, 0, 256, 512);

  const bricks = 16;
  const bh = 512 / bricks;
  for (let i = 0; i < bricks; i++) {
    const y = i * bh;
    const grad = ctx.createLinearGradient(0, y, 0, y + bh);
    grad.addColorStop(0, '#3f4d63');
    grad.addColorStop(0.22, '#243042');
    grad.addColorStop(0.85, '#111827');
    grad.addColorStop(1, '#090d14');
    ctx.fillStyle = grad;
    ctx.fillRect(6, y + 2, 244, bh - 4);

    // Center selector pin hole
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(128, y + bh / 2, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const kg = (i + 1) * 5 + 5;
    ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#f1f5f9';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(`${kg} KG`, 18, y + bh / 2 + 5);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`${Math.round(kg * 2.2)} LB`, 184, y + bh / 2 + 5);
  }

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * Anti-slip diamond-plate aluminum texture for Leg Press footplates.
 */
function createDiamondPlateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle metallic frame border + rubber center foot zone
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 244, 244);

  // Raised diamond-plate tread pattern
  for (let y = 16; y < 248; y += 20) {
    for (let x = 16; x < 248; x += 20) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(((x + y) / 20) % 2 === 0 ? Math.PI / 4 : -Math.PI / 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-5, -1.5, 10, 3);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-5, 1.5, 10, 1.5);
      ctx.restore();
    }
  }
  // Yellow heel-alignment guide line
  ctx.fillStyle = '#facc15';
  ctx.fillRect(28, 214, 200, 6);

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * Stenciled birch-plywood CrossFit Plyo Box texture with recessed handle slot & height numbers.
 */
function createPlyoBoxTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Warm birch plywood grain
  ctx.fillStyle = '#c89b62';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(139, 90, 43, 0.14)' : 'rgba(255, 236, 200, 0.1)';
    ctx.fillRect(0, y, 256, 3);
  }

  // Dark beveled finger-joint plywood border & screws
  ctx.strokeStyle = '#5c3d20';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);

  // Dark recessed carry handle cutout
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.roundRect(78, 34, 100, 26, 12);
  ctx.fill();
  ctx.strokeStyle = '#44403c';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Bold stenciled height mark & gym branding
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('24"', 128, 154);

  ctx.fillStyle = '#9a3412';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('NEIRA CROSSFIT', 128, 214);

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * IWF Competition Olympic Bumper Plate radial face texture.
 */
function createBumperPlateTexture(
  maxAnisotropy: number,
  bgHex: string,
  kgLabel: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 102, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 94, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(128, 128, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(128, 128, 16, 0, Math.PI * 2);
  ctx.fill();

  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(128 + Math.cos(a) * 26, 128 + Math.sin(a) * 26, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(kgLabel, 128, 72);
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('NEIRA PRO', 128, 200);

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * CrossFit Sprint Turf track with 10m meter markers & dual sled lanes.
 */
function createCrossfitTurfTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#166534';
    ctx.fillRect(i * (1024 / 10), 0, 1024 / 10 + 1, 256);
  }
  for (let i = 0; i < 6000; i++) {
    const px = (i * 199) % 1024;
    const py = (i * 83) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(74, 222, 128, 0.14)' : 'rgba(5, 46, 22, 0.18)';
    ctx.fillRect(px, py, 2, 3);
  }

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 10, 1024, 5);
  ctx.fillRect(0, 241, 1024, 5);
  for (let x = 20; x < 1024; x += 48) {
    ctx.fillRect(x, 126, 26, 4);
  }

  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  for (let m = 0; m <= 10; m++) {
    const x = 32 + (m / 10) * 960;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.fillRect(x - 2, 14, 4, 228);
    if (m > 0 && m < 10) {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${m * 10}m`, x, 74);
      ctx.fillText(`${m * 10}m`, x, 206);
    }
  }

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * Championship Boxing Ring Canvas with corner zones & IES ADRIAN NEIRA crest.
 */
function createBoxingCanvasTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    const x = (i * 137) % 512;
    const y = (i * 251) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(148, 163, 184, 0.14)' : 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(x, y, 4, 2);
  }

  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, 472, 472);

  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 5;
  ctx.strokeRect(48, 48, 416, 416);

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(28, 28);
  ctx.lineTo(106, 28);
  ctx.lineTo(28, 106);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.moveTo(484, 484);
  ctx.lineTo(406, 484);
  ctx.lineTo(484, 406);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(256, 256, 98, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(256, 256, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f97316';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('IES ADRIAN NEIRA', 256, 246);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('BOXING ARENA', 256, 276);

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * Geometric birch/slate climbing wall texture with panel seams, T-nut grid & chalk smudges.
 */
function createClimbingWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 512);

  const panels: Array<[number[], string]> = [
    [[0, 0, 256, 0, 140, 256], '#3b4a61'],
    [[256, 0, 512, 0, 380, 256], '#2d3a4e'],
    [[256, 0, 380, 256, 140, 256], '#475569'],
    [[0, 0, 140, 256, 0, 256], '#334155'],
    [[512, 0, 512, 256, 380, 256], '#3f4f66'],
    [[0, 256, 140, 256, 256, 512], '#2c394c'],
    [[140, 256, 380, 256, 256, 512], '#405068'],
    [[380, 256, 512, 256, 512, 512], '#334155'],
    [[380, 256, 512, 512, 256, 512], '#4b5b73'],
    [[0, 256, 256, 512, 0, 512], '#3b4b63'],
  ];
  for (const [pts, col] of panels) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    ctx.lineTo(pts[2], pts[3]);
    ctx.lineTo(pts[4], pts[5]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  ctx.fillStyle = '#1e293b';
  for (let y = 24; y < 512; y += 36) {
    for (let x = 24; x < 512; x += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let i = 0; i < 36; i++) {
    const cx = ((i * 149 + 33) % 480) + 16;
    const cy = ((i * 211 + 47) % 480) + 16;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 20);
    g.addColorStop(0, 'rgba(248, 250, 252, 0.22)');
    g.addColorStop(1, 'rgba(248, 250, 252, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 20, cy - 20, 40, 40);
  }

  return makeGymCanvasTex(c, maxAnisotropy, 3, 2);
}

/**
 * Wide-canvas overhead hanging zone banner texture with maxWidth clamping (zero letter clipping!).
 */
function createGymBannerTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 1024, 14);
  ctx.fillRect(0, 178, 1024, 14);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 512, 92, 940);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 24px sans-serif';
  ctx.fillText(subtitle, 512, 146, 940);

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * Glowing gym wall digital HIIT interval timer display.
 */
function createHiitTimerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#05080f';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 152);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('ROUND', 36, 38);
  ctx.fillText('TIEMPO HIIT · IES ADRIAN NEIRA', 160, 38);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 84px monospace';
  ctx.fillText('04', 28, 128);

  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 86px monospace';
  ctx.fillText('00:45', 180, 128);

  return makeGymCanvasTex(c, maxAnisotropy);
}

/**
 * Helper to create an InstancedMesh, populate transforms via callback, finalize & computeBoundingSphere.
 */
function makeInstanced(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  count: number,
  populate: (
    setAt: (
      idx: number,
      x: number,
      y: number,
      z: number,
      rx?: number,
      ry?: number,
      rz?: number,
      sx?: number,
      sy?: number,
      sz?: number,
      hexColor?: number,
    ) => void,
  ) => void,
): THREE.InstancedMesh {
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();
  let usedColor = false;

  populate((idx, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, hexColor) => {
    if (idx < 0 || idx >= count) return;
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry, rz);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
    if (hexColor !== undefined) {
      inst.setColorAt(idx, colorTmp.setHex(hexColor));
      usedColor = true;
    }
  });

  inst.instanceMatrix.needsUpdate = true;
  if (usedColor && inst.instanceColor) {
    inst.instanceColor.needsUpdate = true;
  }
  inst.computeBoundingSphere();
  return inst;
}

/**
 * Builds the ultra-detailed, realistic 10× GIANT PATIO GYM CUBICLE (180m × 140m × 18m)
 * featuring hyper-detailed commercial machines (all instanced for smooth 60 FPS):
 * - 48 Commercial Treadmills (textured running belt, angled OLED consoles, curved rails, motor hood, pulse grips)
 * - 16 Elliptical Cross-Trainers (flywheel drums, articulated arms, pedal rails, consoles)
 * - 16 Concept2 Rowing Ergometers (monorails, fan flywheels, sliding seats, LCD arms)
 * - 24 Commercial Spinning Bikes + Instructor Podium Bike (tubular frames, weighted flywheels, chain guards, bullhorn aero-bars, water bottles, saddles, pedals)
 * - 12 Commercial Lat-Pulldown Weight-Stack Towers (numbered steel bricks, shrouded cage, chrome guide rods, dual pulleys, yellow pins, angled V-lat bars)
 * - 2 Dual-Stack Cable Crossover Bridges with overhead pull-up arches & hanging handles
 * - 12 Heavy-Duty 45° Leg Press Machines (dual chrome guide rails, diamond-plate footplate sled, reclined leather pads, side safety handles, loaded plates)
 * - 6 Commercial Pec-Deck / Chest Fly Machines (twin articulated vertical fly arms, foam pads, weight stacks)
 * - 12 Commercial Olympic Bench Press Stations (H-frame steel rack, safety spotter arms, J-hooks, bolstered crimson leather, Olympic barbell + IWF bumper plates + chrome collars)
 * - 12 Olympic Power / Squat Racks on Oak-and-Rubber Lifting Platforms with rear plate storage
 * - 6 Multi-Tier Dumbbell Racks (72 Graduated Hex Dumbbells) + 4 Adjustable Benches + 4 Preacher Curl Stations (EZ-bars) + 2 Kettlebell Racks (24 Kettlebells)
 * - 4 Pro Championship Boxing Rings with branded canvas, padded turnbuckles, tension brackets, vertical rope spacers, corner stairs, corner stools & overhead studio light trusses
 * - 24 Heavy Leather Punching Bags hanging by chrome chains from twin steel I-beam gantry racks
 * - CrossFit Sprint Turf (marked 10m lanes) + 6 Weighted Prowler Push Sleds + 12 Stenciled Plyo Boxes + Functional Pull-Up Rig + 24 Yoga Mats
 * - 15m Faceted Indoor Rocódromo Climbing Wall with crash pads, 10 auto-belay ropes & 160 colorful organic climbing holds
 * - Industrial roof trusses, 48 High-Bay LED light panels, full-length gym mirrors, reception/hydration bar, lockers, HIIT clocks & wide-format hanging zone banners
 */
export function buildDetailedGiantGym(
  parent: THREE.Group,
  maxAnisotropy: number,
  textures?: SchoolTextureBundle,
): THREE.CanvasTexture[] {
  const createdTextures: THREE.CanvasTexture[] = [];
  const g = new THREE.Group();
  g.name = 'GiantGym10xDetailed';

  const gx = GIANT_GYM.centerX;
  const gz = GIANT_GYM.centerZ;
  const gw = GIANT_GYM.halfWidth * 2; // 180m
  const gd = GIANT_GYM.halfDepth * 2; // 140m
  const gh = GIANT_GYM.height; // 18.0m

  // =========================================================================
  // 1. PROCEDURAL TEXTURES & HIGH-CONTRAST PBR MATERIALS
  // =========================================================================
  const consoleTex = createCardioConsoleTexture(maxAnisotropy);
  const beltTex = createTreadmillBeltTexture(maxAnisotropy);
  const stackTex = createWeightStackTexture(maxAnisotropy);
  const diamondPlateTex = createDiamondPlateTexture(maxAnisotropy);
  const plyoBoxTex = createPlyoBoxTexture(maxAnisotropy);
  const plateRedTex = createBumperPlateTexture(maxAnisotropy, '#dc2626', '25 KG');
  const plateBlueTex = createBumperPlateTexture(maxAnisotropy, '#2563eb', '20 KG');
  const plateYellowTex = createBumperPlateTexture(maxAnisotropy, '#eab308', '15 KG');
  const turfTex = createCrossfitTurfTexture(maxAnisotropy);
  const ringCanvasTex = createBoxingCanvasTexture(maxAnisotropy);
  const climbWallTex = createClimbingWallTexture(maxAnisotropy);
  const hiitTimerTex = createHiitTimerTexture(maxAnisotropy);

  const mainSignTex = createGymBannerTexture(
    'GIMNASIO 10× · IES ADRIAN NEIRA',
    'CARDIO · FUERZA · POLEAS · 4 RINGS · CROSSFIT · ROCÓDROMO',
    '#f97316',
    maxAnisotropy,
  );
  const bannerCardioTex = createGymBannerTexture(
    'ZONA CARDIO & SPINNING',
    '48 CINTAS · 16 ELÍPTICAS · 16 REMOS · 24 BICICLETAS',
    '#38bdf8',
    maxAnisotropy,
  );
  const bannerStrengthTex = createGymBannerTexture(
    'FUERZA, POLEAS & PESO LIBRE',
    'POWER RACKS · PRENSAS 45° · POLEAS · PEC-DECK · MANCUERNAS',
    '#ef4444',
    maxAnisotropy,
  );
  const bannerBoxTex = createGymBannerTexture(
    'ARENA BOXEO & COMBATE',
    '4 RINGS DE COMPETICIÓN · 24 SACOS PESADOS',
    '#f97316',
    maxAnisotropy,
  );
  const bannerCrossfitTex = createGymBannerTexture(
    'CROSSFIT TURF & ROCÓDROMO 15M',
    'PISTA DE TRINEOS 100M · JAULA FUNCIONAL · ESCALADA',
    '#22c55e',
    maxAnisotropy,
  );

  createdTextures.push(
    consoleTex,
    beltTex,
    stackTex,
    diamondPlateTex,
    plyoBoxTex,
    plateRedTex,
    plateBlueTex,
    plateYellowTex,
    turfTex,
    ringCanvasTex,
    climbWallTex,
    hiitTimerTex,
    mainSignTex,
    bannerCardioTex,
    bannerStrengthTex,
    bannerBoxTex,
    bannerCrossfitTex,
  );

  // Materials with deliberate roughness (>= 0.25 contrast) & metalness separation
  const rubberFloorMat = new THREE.MeshStandardMaterial({
    map: textures?.gymRubberMap,
    normalMap: textures?.gymRubberNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures?.gymRubberRough,
    color: textures ? 0xffffff : 0x1f2937,
    roughness: 0.84,
    metalness: 0.04,
  });
  const turfMat = new THREE.MeshStandardMaterial({
    map: turfTex,
    roughness: 0.92,
    metalness: 0.0,
  });
  const archSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    normalMap: textures?.metalNormal,
    normalScale: new THREE.Vector2(0.25, 0.25),
    roughnessMap: textures?.metalRough,
    roughness: 0.44,
    metalness: 0.74,
  });
  // Powder-coated charcoal commercial machine frame
  const machineFrameMat = new THREE.MeshStandardMaterial({
    color: 0x202a38,
    normalMap: textures?.metalNormal,
    normalScale: new THREE.Vector2(0.22, 0.22),
    roughness: 0.45,
    metalness: 0.68,
  });
  // Brushed gunmetal steel shroud / flywheel housing
  const silverMetalMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    normalMap: textures?.metalNormal,
    normalScale: new THREE.Vector2(0.22, 0.22),
    roughness: 0.24,
    metalness: 0.88,
  });
  // Mirror-polished chrome (barbells, guide rods, dumbbells, handles)
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.12,
    metalness: 0.97,
  });
  // Vulcanized matte black rubber (grips, feet, mats, dumbbell heads)
  const matteRubberMat = new THREE.MeshStandardMaterial({
    color: 0x12151b,
    roughness: 0.88,
    metalness: 0.04,
  });
  // Textured stitched crimson gym leather upholstery
  const crimsonLeatherMat = new THREE.MeshStandardMaterial({
    color: 0xa11b1b,
    normalMap: textures?.fabricNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.56,
    metalness: 0.04,
  });
  // Dark charcoal stitched leather (bike saddles, rowing seats, punching bags)
  const blackLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    normalMap: textures?.fabricNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.52,
    metalness: 0.05,
  });
  const orangeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xf97316,
    emissiveIntensity: 1.05,
    roughness: 0.3,
  });
  const orangePaintMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.28,
    metalness: 0.36,
  });
  const yellowSafetyMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.3,
    metalness: 0.26,
  });
  const limeBikeMat = new THREE.MeshStandardMaterial({
    color: 0x84cc16,
    roughness: 0.25,
    metalness: 0.44,
  });
  const redEmergencyMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.45,
    roughness: 0.28,
  });
  const consoleScreenMat = new THREE.MeshStandardMaterial({
    map: consoleTex,
    emissiveMap: consoleTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.68,
    roughness: 0.14,
    metalness: 0.1,
  });
  const beltMat = new THREE.MeshStandardMaterial({
    map: beltTex,
    roughness: 0.86,
    metalness: 0.05,
  });
  const weightStackMat = new THREE.MeshStandardMaterial({
    map: stackTex,
    roughness: 0.4,
    metalness: 0.64,
  });
  const diamondPlateMat = new THREE.MeshStandardMaterial({
    map: diamondPlateTex,
    roughness: 0.32,
    metalness: 0.82,
  });
  const plyoBoxMat = new THREE.MeshStandardMaterial({
    map: plyoBoxTex,
    roughness: 0.68,
    metalness: 0.02,
  });
  const plateRedMat = new THREE.MeshStandardMaterial({
    map: plateRedTex,
    roughness: 0.72,
    metalness: 0.08,
  });
  const plateBlueMat = new THREE.MeshStandardMaterial({
    map: plateBlueTex,
    roughness: 0.72,
    metalness: 0.08,
  });
  const plateYellowMat = new THREE.MeshStandardMaterial({
    map: plateYellowTex,
    roughness: 0.72,
    metalness: 0.08,
  });
  const oakWoodMat = new THREE.MeshStandardMaterial({
    map: textures?.woodDesk,
    normalMap: textures?.woodNormal,
    color: textures ? 0xffffff : 0xc69563,
    roughness: 0.56,
    metalness: 0.04,
  });
  const ledFixtureMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.45,
    roughness: 0.2,
  });
  const gymMirrorMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.04,
    metalness: 0.96,
  });
  const gymGlassMat = new THREE.MeshStandardMaterial({
    color: 0x93d5f8,
    roughness: 0.08,
    metalness: 0.22,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x263142, roughness: 0.62, metalness: 0.22 });
  const yogaMatBlue = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    normalMap: textures?.fabricNormal,
    roughness: 0.86,
  });
  const crashPadMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    normalMap: textures?.fabricNormal,
    roughness: 0.76,
  });
  const ropeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });
  const ropeRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
  const whiteTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.5,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const whiteInstancedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.45,
    metalness: 0.15,
  });
  const waterJugMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.74,
  });

  // =========================================================================
  // 2. ARCHITECTURAL SHELL, FLOOR AVENUES, ROOF TRUSSES & 48 HIGH-BAY LEDs
  // =========================================================================
  const floor = new THREE.Mesh(new THREE.BoxGeometry(gw, FLOOR_Y, gd), rubberFloorMat);
  floor.position.set(gx, FLOOR_Y / 2, gz);
  floor.receiveShadow = true;

  const roof = new THREE.Mesh(new THREE.BoxGeometry(gw + 2.0, 0.9, gd + 2.0), roofMat);
  roof.position.set(gx, gh, gz);

  // Marked 104m x 11m CrossFit Sprint Turf Strip (North-Central avenue)
  const turfStrip = new THREE.Mesh(new THREE.BoxGeometry(104, 0.04, 11.0), turfMat);
  turfStrip.position.set(gx, FLOOR_Y + 0.02, gz - 40.5);
  turfStrip.receiveShadow = true;
  g.add(floor, roof, turfStrip);

  // Crisp floor walkway guide stripes framing the central gym boulevard (zero Z-fighting)
  const stripeMainL = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 92), whiteTrimMat);
  stripeMainL.rotation.x = -Math.PI / 2;
  stripeMainL.position.set(gx - 31, FLOOR_Y + 0.015, gz + 12);
  const stripeMainR = stripeMainL.clone();
  stripeMainR.position.x = gx + 31;
  g.add(stripeMainL, stripeMainR);

  // Glowing orange exterior architectural roofline trim
  const trimN = new THREE.Mesh(new THREE.BoxGeometry(gw + 2.4, 0.65, 0.5), orangeGlowMat);
  trimN.position.set(gx, gh - 0.55, gz - GIANT_GYM.halfDepth - 0.8);
  const trimS = trimN.clone();
  trimS.position.z = gz + GIANT_GYM.halfDepth + 0.8;
  const trimW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, gd + 2.4), orangeGlowMat);
  trimW.position.set(gx - GIANT_GYM.halfWidth - 0.8, gh - 0.55, gz);
  const trimE = trimW.clone();
  trimE.position.x = gx + GIANT_GYM.halfWidth + 0.8;
  g.add(trimN, trimS, trimW, trimE);

  // Overhead industrial steel ceiling trusses (top + bottom chords + vertical struts)
  const trussZ = [-52, -32, -12, 8, 28, 48];
  g.add(
    makeInstanced(new THREE.BoxGeometry(gw - 2, 0.42, 0.55), archSteelMat, trussZ.length * 2, (set) => {
      trussZ.forEach((tz, i) => {
        set(i * 2, gx, gh - 0.7, gz + tz);
        set(i * 2 + 1, gx, gh - 2.1, gz + tz);
      });
    }),
  );
  const strutX = [-72, -54, -36, -18, 0, 18, 36, 54, 72];
  g.add(
    makeInstanced(
      new THREE.BoxGeometry(0.24, 1.45, 0.34),
      archSteelMat,
      trussZ.length * strutX.length,
      (set) => {
        let idx = 0;
        for (const tz of trussZ) {
          for (const sx of strutX) {
            set(idx++, gx + sx, gh - 1.4, gz + tz);
          }
        }
      },
    ),
  );

  // 48 Industrial High-Bay LED Light Fixtures suspended along ceiling trusses
  const ledX = [-76, -54, -32, -10, 10, 32, 54, 76];
  g.add(
    makeInstanced(
      new THREE.BoxGeometry(3.2, 0.22, 0.85),
      archSteelMat,
      trussZ.length * ledX.length,
      (set) => {
        let idx = 0;
        for (const tz of trussZ) {
          for (const lx of ledX) {
            set(idx++, gx + lx, gh - 2.45, gz + tz);
          }
        }
      },
    ),
  );
  g.add(
    makeInstanced(
      new THREE.BoxGeometry(2.9, 0.08, 0.65),
      ledFixtureMat,
      trussZ.length * ledX.length,
      (set) => {
        let idx = 0;
        for (const tz of trussZ) {
          for (const lx of ledX) {
            set(idx++, gx + lx, gh - 2.58, gz + tz);
          }
        }
      },
    ),
  );

  // Panoramic Glass Cubicle Walls with wide 16m open portals on North, South & West
  const eGlass = new THREE.Mesh(new THREE.BoxGeometry(0.24, gh - 0.8, gd), gymGlassMat);
  eGlass.position.set(gx + GIANT_GYM.halfWidth, gh / 2, gz);
  g.add(eGlass);

  const westSideSpan = (gd - 16) / 2;
  const wGlassN = new THREE.Mesh(new THREE.BoxGeometry(0.24, gh - 0.8, westSideSpan), gymGlassMat);
  wGlassN.position.set(gx - GIANT_GYM.halfWidth, gh / 2, gz - 8 - westSideSpan / 2);
  const wGlassS = new THREE.Mesh(new THREE.BoxGeometry(0.24, gh - 0.8, westSideSpan), gymGlassMat);
  wGlassS.position.set(gx - GIANT_GYM.halfWidth, gh / 2, gz + 8 + westSideSpan / 2);
  const wHeader = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.2, 16.8), archSteelMat);
  wHeader.position.set(gx - GIANT_GYM.halfWidth, gh - 2.0, gz);
  g.add(wGlassN, wGlassS, wHeader);

  const sideSpan = (gw - 16) / 2;
  for (const sz of [gz - GIANT_GYM.halfDepth, gz + GIANT_GYM.halfDepth]) {
    const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(sideSpan, gh - 0.8, 0.24), gymGlassMat);
    leftGlass.position.set(gx - 8 - sideSpan / 2, gh / 2, sz);
    const rightGlass = new THREE.Mesh(new THREE.BoxGeometry(sideSpan, gh - 0.8, 0.24), gymGlassMat);
    rightGlass.position.set(gx + 8 + sideSpan / 2, gh / 2, sz);
    const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(16.8, 3.2, 0.6), archSteelMat);
    portalHeader.position.set(gx, gh - 2.0, sz);
    g.add(leftGlass, rightGlass, portalHeader);
  }

  // Structural dark steel columns around the perimeter
  const colPositions: Array<[number, number]> = [];
  for (let cx = -GIANT_GYM.halfWidth; cx <= GIANT_GYM.halfWidth; cx += 22.5) {
    colPositions.push([gx + cx, gz - GIANT_GYM.halfDepth], [gx + cx, gz + GIANT_GYM.halfDepth]);
  }
  for (let cz = -GIANT_GYM.halfDepth + 20; cz < GIANT_GYM.halfDepth; cz += 20) {
    colPositions.push([gx - GIANT_GYM.halfWidth, gz + cz], [gx + GIANT_GYM.halfWidth, gz + cz]);
  }
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.95, gh, 0.95), archSteelMat, colPositions.length, (set) => {
      colPositions.forEach(([px, pz], idx) => set(idx, px, gh / 2, pz));
    }),
  );

  // Monumental Exterior & Interior Signs + Suspended Zone Banners + Wall HIIT Timers
  const mainSignMat = new THREE.MeshStandardMaterial({ map: mainSignTex, color: 0xffffff, roughness: 0.4 });
  const signNorth = new THREE.Mesh(new THREE.BoxGeometry(36, 5.2, 0.45), mainSignMat);
  signNorth.position.set(gx, gh - 2.8, gz - GIANT_GYM.halfDepth - 0.5);
  signNorth.rotation.y = Math.PI;
  const signWest = new THREE.Mesh(new THREE.BoxGeometry(36, 5.2, 0.45), mainSignMat);
  signWest.position.set(gx - GIANT_GYM.halfWidth - 0.5, gh - 2.8, gz);
  signWest.rotation.y = -Math.PI / 2;
  const signInside = new THREE.Mesh(new THREE.BoxGeometry(44, 6.2, 0.45), mainSignMat);
  signInside.position.set(gx, 13.8, gz + GIANT_GYM.halfDepth - 0.7);
  signInside.rotation.y = Math.PI;
  g.add(signNorth, signWest, signInside);

  const zoneBanners: Array<[number, number, number, THREE.CanvasTexture]> = [
    [gx - 66, 11.4, gz - 20, bannerCardioTex],
    [gx + 58, 11.4, gz - 20, bannerStrengthTex],
    [gx, 11.8, gz + 6, bannerBoxTex],
    [gx, 11.4, gz - 40, bannerCrossfitTex],
  ];
  for (const [bx, by, bz, bTex] of zoneBanners) {
    const bMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.38 });
    const panel = new THREE.Mesh(new THREE.BoxGeometry(17.5, 3.2, 0.22), bMat);
    panel.position.set(bx, by, bz);
    const cableL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, gh - by - 1.5, 6), chromeMat);
    cableL.position.set(bx - 7.4, (by + gh - 1.5) / 2, bz);
    const cableR = cableL.clone();
    cableR.position.x = bx + 7.4;
    g.add(panel, cableL, cableR);
  }

  // Digital Wall HIIT Clocks
  const hiitMat = new THREE.MeshStandardMaterial({
    map: hiitTimerTex,
    emissiveMap: hiitTimerTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });
  for (const [hx, hz, ry] of [
    [gx - 22, gz - GIANT_GYM.halfDepth + 0.6, 0],
    [gx + 22, gz - GIANT_GYM.halfDepth + 0.6, 0],
    [gx, gz + GIANT_GYM.halfDepth - 1.0, Math.PI],
  ] as const) {
    const clk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.75, 0.28), hiitMat);
    clk.position.set(hx, 6.2, hz);
    clk.rotation.y = ry;
    g.add(clk);
  }

  // =========================================================================
  // 3. NORTH LOBBY: RECEPTION COUNTER, HYDRATION STATION & LOCKER BANK
  // =========================================================================
  const deskGroup = new THREE.Group();
  deskGroup.position.set(gx - 17, FLOOR_Y, gz - 61);
  const deskBody = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.05, 1.2), machineFrameMat);
  deskBody.position.set(0, 0.525, 0);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.08, 1.45), oakWoodMat);
  deskTop.position.set(0, 1.08, 0);
  const deskFrontStripe = new THREE.Mesh(new THREE.BoxGeometry(5.82, 0.14, 1.24), orangeGlowMat);
  deskFrontStripe.position.set(0, 0.86, 0);
  const deskMonitor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.06), consoleScreenMat);
  deskMonitor.position.set(-1.1, 1.38, -0.1);
  deskMonitor.rotation.y = 0.25;
  const deskStand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.1), silverMetalMat);
  deskStand.position.set(-1.1, 1.18, -0.1);
  for (let t = 0; t < 4; t++) {
    const towel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.42, 10),
      t % 2 === 0 ? ropeWhiteMat : orangePaintMat,
    );
    towel.rotation.z = Math.PI / 2;
    towel.position.set(1.6 + (t % 2) * 0.48, 1.2 + Math.floor(t / 2) * 0.15, 0.1);
    deskGroup.add(towel);
  }
  deskGroup.add(deskBody, deskTop, deskFrontStripe, deskMonitor, deskStand);
  g.add(deskGroup);

  const coolerCoords: Array<[number, number]> = [
    [gx - 12.5, gz - 61],
    [gx + 12.5, gz - 61],
    [gx - 55, gz + 12],
    [gx + 34, gz + 12],
  ];
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.48, 1.05, 0.48), silverMetalMat, coolerCoords.length, (set) => {
      coolerCoords.forEach(([cx, cz], i) => set(i, cx, FLOOR_Y + 0.525, cz));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.18, 0.18, 0.52, 14), waterJugMat, coolerCoords.length, (set) => {
      coolerCoords.forEach(([cx, cz], i) => set(i, cx, FLOOR_Y + 1.32, cz));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.32, 0.26, 0.12), matteRubberMat, coolerCoords.length, (set) => {
      coolerCoords.forEach(([cx, cz], i) => set(i, cx, FLOOR_Y + 0.78, cz + 0.22));
    }),
  );

  // Locker Bank & Changing Benches
  const lockerCount = 12;
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.55, 1.95, 0.58), machineFrameMat, lockerCount, (set) => {
      for (let i = 0; i < lockerCount; i++) {
        set(i, gx + 15.5 + i * 0.6, FLOOR_Y + 0.975, gz - 65.5);
      }
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.46, 1.82, 0.04), silverMetalMat, lockerCount, (set) => {
      for (let i = 0; i < lockerCount; i++) {
        set(i, gx + 15.5 + i * 0.6, FLOOR_Y + 0.975, gz - 65.19);
      }
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.04, 0.18, 0.06), orangePaintMat, lockerCount, (set) => {
      for (let i = 0; i < lockerCount; i++) {
        set(i, gx + 15.66 + i * 0.6, FLOOR_Y + 1.05, gz - 65.15);
      }
    }),
  );
  for (const bx of [gx + 17.2, gx + 20.8]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.46), oakWoodMat);
    seat.position.set(bx, FLOOR_Y + 0.48, gz - 62.6);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.42), archSteelMat);
    legL.position.set(bx - 1.05, FLOOR_Y + 0.23, gz - 62.6);
    const legR = legL.clone();
    legR.position.x = bx + 1.05;
    g.add(seat, legL, legR);
  }

  // =========================================================================
  // 4. 48 ULTRA-DETAILED COMMERCIAL TREADMILLS (West Cardio Wing)
  // =========================================================================
  const treadCoords: Array<[number, number]> = [];
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 12; row++) {
      treadCoords.push([gx - 81 + col * 7.2, gz - 28 + row * 7.5]);
    }
  }
  const nTread = treadCoords.length;

  // Welded lower deck chassis + rubber rear belt roller cylinder
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.06, 0.16, 2.25), machineFrameMat, nTread, (set) => {
      treadCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.14, z, 0.04, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.065, 0.065, 0.86, 12), silverMetalMat, nTread, (set) => {
      treadCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.15, z + 1.08, 0, 0, Math.PI / 2));
    }),
  );
  // Textured dark rubber running conveyor belt with yellow safety edges
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.74, 0.05, 1.88), beltMat, nTread, (set) => {
      treadCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.225, z + 0.14, 0.04, 0, 0));
    }),
  );
  // Brushed aluminum side footstep rails
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.11, 0.055, 1.9), silverMetalMat, nTread * 2, (set) => {
      treadCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.44, FLOOR_Y + 0.23, z + 0.14, 0.04, 0, 0);
        set(i * 2 + 1, x + 0.44, FLOOR_Y + 0.23, z + 0.14, 0.04, 0, 0);
      });
    }),
  );
  // Sculpted front motor hood shroud + orange racing stripe
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.04, 0.26, 0.56), machineFrameMat, nTread, (set) => {
      treadCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.27, z - 0.96, 0.14, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.06, 0.06, 0.42), orangePaintMat, nTread, (set) => {
      treadCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.36, z - 0.96, 0.14, 0, 0));
    }),
  );
  // Twin swept upright steel masts
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.09, 1.24, 0.14), silverMetalMat, nTread * 2, (set) => {
      treadCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.46, FLOOR_Y + 0.84, z - 0.88, -0.14, 0, 0);
        set(i * 2 + 1, x + 0.46, FLOOR_Y + 0.84, z - 0.88, -0.14, 0, 0);
      });
    }),
  );
  // Curved side safety handrails + chrome quick-speed thumb toggle sleeves
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.034, 0.034, 0.72, 10), matteRubberMat, nTread * 2, (set) => {
      treadCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.46, FLOOR_Y + 1.08, z - 0.5, Math.PI / 2 + 0.18, 0, 0);
        set(i * 2 + 1, x + 0.46, FLOOR_Y + 1.08, z - 0.5, Math.PI / 2 + 0.18, 0, 0);
      });
    }),
  );
  // Upper molded console deck + twin bottle holder pockets + heart-rate chrome cross-grip bar
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.08, 0.2, 0.44), machineFrameMat, nTread, (set) => {
      treadCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.38, z - 0.84, 0.42, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), chromeMat, nTread, (set) => {
      treadCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.22, z - 0.64, 0, 0, Math.PI / 2));
    }),
  );
  // Tilted Glowing OLED Touchscreen Console + red emergency stop magnet button
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.76, 0.42, 0.06), consoleScreenMat, nTread, (set) => {
      treadCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.62, z - 0.92, -0.32, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.09, 0.05, 0.08), redEmergencyMat, nTread, (set) => {
      treadCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.37, z - 0.65, 0.42, 0, 0));
    }),
  );
  // Dual rear leveling rubber feet
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 10), matteRubberMat, nTread * 2, (set) => {
      treadCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.42, FLOOR_Y + 0.04, z + 0.96);
        set(i * 2 + 1, x + 0.42, FLOOR_Y + 0.04, z + 0.96);
      });
    }),
  );

  // =========================================================================
  // 5. 16 COMMERCIAL ELLIPTICAL CROSS-TRAINERS (North-West Cardio Bay)
  // =========================================================================
  const ellipCoords: Array<[number, number]> = [];
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      ellipCoords.push([gx - 81 + col * 6.8, gz - 60 + row * 5.2]);
    }
  }
  const nEllip = ellipCoords.length;

  g.add(
    makeInstanced(new THREE.BoxGeometry(0.95, 0.09, 0.14), matteRubberMat, nEllip * 2, (set) => {
      ellipCoords.forEach(([x, z], i) => {
        set(i * 2, x, FLOOR_Y + 0.045, z - 0.85);
        set(i * 2 + 1, x, FLOOR_Y + 0.045, z + 0.85);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.24, 0.14, 1.85), machineFrameMat, nEllip, (set) => {
      ellipCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.12, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.36, 0.36, 0.32, 18), silverMetalMat, nEllip, (set) => {
      ellipCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.46, z - 0.65, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.18, 0.18, 0.36, 14), orangePaintMat, nEllip, (set) => {
      ellipCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.46, z - 0.65, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.14, 1.28, 0.16), machineFrameMat, nEllip, (set) => {
      ellipCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.86, z - 0.68, -0.18, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.62, 0.36, 0.07), consoleScreenMat, nEllip, (set) => {
      ellipCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.54, z - 0.78, -0.35, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.028, 0.028, 1.38, 10), chromeMat, nEllip * 2, (set) => {
      ellipCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.34, FLOOR_Y + 1.02, z - 0.38, 0.14, 0, 0.04);
        set(i * 2 + 1, x + 0.34, FLOOR_Y + 1.02, z - 0.56, -0.14, 0, -0.04);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.06, 0.06, 1.35), chromeMat, nEllip * 2, (set) => {
      ellipCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.25, FLOOR_Y + 0.32, z + 0.14, 0.08, 0, 0);
        set(i * 2 + 1, x + 0.25, FLOOR_Y + 0.42, z + 0.08, -0.06, 0, 0);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.22, 0.05, 0.44), matteRubberMat, nEllip * 2, (set) => {
      ellipCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.25, FLOOR_Y + 0.36, z + 0.42, 0.08, 0, 0);
        set(i * 2 + 1, x + 0.25, FLOOR_Y + 0.47, z + 0.24, -0.06, 0, 0);
      });
    }),
  );

  // =========================================================================
  // 6. 16 CONCEPT-STYLE ROWING ERGOMETERS (North-West Rower Bay)
  // =========================================================================
  const rowCoords: Array<[number, number]> = [];
  for (let col = 0; col < 8; col++) {
    for (let row = 0; row < 2; row++) {
      rowCoords.push([gx - 50 + col * 3.6, gz - 61 + row * 6.8]);
    }
  }
  const nRow = rowCoords.length;

  g.add(
    makeInstanced(new THREE.BoxGeometry(0.11, 0.1, 2.1), silverMetalMat, nRow, (set) => {
      rowCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.36, z + 0.1));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.62, 0.07, 0.12), matteRubberMat, nRow * 2, (set) => {
      rowCoords.forEach(([x, z], i) => {
        set(i * 2, x, FLOOR_Y + 0.035, z - 0.85);
        set(i * 2 + 1, x, FLOOR_Y + 0.035, z + 1.08);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.08, 0.38, 0.12), machineFrameMat, nRow * 2, (set) => {
      rowCoords.forEach(([x, z], i) => {
        set(i * 2, x, FLOOR_Y + 0.22, z - 0.8, 0.22, 0, 0);
        set(i * 2 + 1, x, FLOOR_Y + 0.2, z + 1.05, -0.15, 0, 0);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 18), machineFrameMat, nRow, (set) => {
      rowCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.56, z - 0.88, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.15, 0.15, 0.23, 14), orangePaintMat, nRow, (set) => {
      rowCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.56, z - 0.88, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.36, 0.08, 0.28), blackLeatherMat, nRow, (set) => {
      rowCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.45, z + 0.35));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.42, 0.28, 0.07), matteRubberMat, nRow, (set) => {
      rowCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.42, z - 0.46, -0.55, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.22, 0.18, 0.04), consoleScreenMat, nRow, (set) => {
      rowCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.94, z - 0.72, -0.35, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 8), chromeMat, nRow, (set) => {
      rowCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.62, z - 0.52, 0, 0, Math.PI / 2));
    }),
  );

  // =========================================================================
  // 7. 24 REALISTIC COMMERCIAL SPINNING BIKES + INSTRUCTOR PODIUM BIKE
  // =========================================================================
  const bikeCoords: Array<[number, number, number]> = [];
  for (let col = 0; col < 3; col++) {
    for (let row = 0; row < 8; row++) {
      bikeCoords.push([gx - 49 + col * 5.6, FLOOR_Y, gz - 24 + row * 6.4]);
    }
  }
  const instrPodium = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 2.8), machineFrameMat);
  instrPodium.position.set(gx - 43.4, FLOOR_Y + 0.14, gz - 30.5);
  const podiumTrim = new THREE.Mesh(new THREE.BoxGeometry(4.26, 0.06, 2.86), orangeGlowMat);
  podiumTrim.position.set(gx - 43.4, FLOOR_Y + 0.26, gz - 30.5);
  g.add(instrPodium, podiumTrim);
  bikeCoords.push([gx - 43.4, FLOOR_Y + 0.28, gz - 30.5]);

  const nBike = bikeCoords.length;

  // Front & rear H-stabilizer legs + main diagonal frame + belt-guard shroud
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.62, 0.07, 0.1), matteRubberMat, nBike * 2, (set) => {
      bikeCoords.forEach(([x, by, z], i) => {
        set(i * 2, x, by + 0.035, z - 0.54);
        set(i * 2 + 1, x, by + 0.035, z + 0.54);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.1, 0.12, 1.18), machineFrameMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 0.24, z, -0.18, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.09, 0.56, 0.12), limeBikeMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 0.54, z - 0.05, 0.42, 0, 0));
    }),
  );
  // Protective aerodynamic chain/belt guard fairing connecting crank to flywheel
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.05, 0.22, 0.62), machineFrameMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x + 0.08, by + 0.4, z - 0.2, -0.16, 0, 0));
    }),
  );
  // Heavy chrome front flywheel + lime hub + red emergency brake knob
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.27, 0.27, 0.09, 20), chromeMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 0.44, z - 0.44, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 14), limeBikeMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 0.44, z - 0.44, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 10), redEmergencyMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 0.78, z - 0.34, 0.35, 0, 0));
    }),
  );
  // Sports water bottle mounted on down tube!
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.038, 0.036, 0.2, 10), waterJugMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 0.66, z - 0.18, 0.42, 0, 0));
    }),
  );
  // Adjustable chrome seat post + ergonomic racing saddle
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.06, 0.62, 0.06), chromeMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 0.68, z + 0.34, -0.22, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.18, 0.08, 0.32), blackLeatherMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 0.99, z + 0.4, 0.06, 0, 0));
    }),
  );
  // Front handlebar stem + bullhorn main bar + twin forward aero-horns + cadence computer
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.06, 0.64, 0.06), chromeMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 0.78, z - 0.42, 0.2, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.025, 0.025, 0.54, 10), matteRubberMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 1.09, z - 0.36, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 8), matteRubberMat, nBike * 2, (set) => {
      bikeCoords.forEach(([x, by, z], i) => {
        set(i * 2, x - 0.25, by + 1.12, z - 0.46, Math.PI / 2 - 0.25, 0, 0);
        set(i * 2 + 1, x + 0.25, by + 1.12, z - 0.46, Math.PI / 2 - 0.25, 0, 0);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.16, 0.11, 0.04), consoleScreenMat, nBike, (set) => {
      bikeCoords.forEach(([x, by, z], i) => set(i, x, by + 1.15, z - 0.42, -0.4, 0, 0));
    }),
  );
  // Crankset pedals
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.13, 0.04, 0.14), matteRubberMat, nBike * 2, (set) => {
      bikeCoords.forEach(([x, by, z], i) => {
        set(i * 2, x - 0.18, by + 0.26, z + 0.06);
        set(i * 2 + 1, x + 0.18, by + 0.46, z + 0.06);
      });
    }),
  );

  // =========================================================================
  // 8. 12 COMMERCIAL CABLE / LAT-PULLDOWN WEIGHT-STACK TOWERS (East Strength Col 1)
  // =========================================================================
  const cableCoords: Array<[number, number]> = [];
  for (let row = 0; row < 12; row++) {
    cableCoords.push([gx + 37, gz - 28 + row * 7.4]);
  }
  const nCable = cableCoords.length;

  // Heavy base frame + twin upright tower stanchions + side protective shroud fins
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.15, 0.1, 1.95), machineFrameMat, nCable, (set) => {
      cableCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.05, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.11, 2.38, 0.11), machineFrameMat, nCable * 2, (set) => {
      cableCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.46, FLOOR_Y + 1.24, z - 0.72);
        set(i * 2 + 1, x + 0.46, FLOOR_Y + 1.24, z - 0.72);
      });
    }),
  );
  // Smoked protective weight-stack side shrouds
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.05, 1.85, 0.42), silverMetalMat, nCable * 2, (set) => {
      cableCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.48, FLOOR_Y + 1.05, z - 0.72);
        set(i * 2 + 1, x + 0.48, FLOOR_Y + 1.05, z - 0.72);
      });
    }),
  );
  // Top overhead cantilever boom + dual pulley wheels
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.24, 0.14, 1.52), machineFrameMat, nCable, (set) => {
      cableCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 2.38, z - 0.18));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14), orangePaintMat, nCable * 2, (set) => {
      cableCoords.forEach(([x, z], i) => {
        set(i * 2, x, FLOOR_Y + 2.28, z - 0.72, 0, 0, Math.PI / 2);
        set(i * 2 + 1, x, FLOOR_Y + 2.28, z + 0.48, 0, 0, Math.PI / 2);
      });
    }),
  );
  // Dual gleaming chrome vertical guide rods inside weight stack cage
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.022, 0.022, 2.15, 8), chromeMat, nCable * 2, (set) => {
      cableCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.24, FLOOR_Y + 1.18, z - 0.72);
        set(i * 2 + 1, x + 0.24, FLOOR_Y + 1.18, z - 0.72);
      });
    }),
  );
  // Numbered Selectorized Weight Stack Block + Bright Yellow Selector Pin
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.68, 1.38, 0.26), weightStackMat, nCable, (set) => {
      cableCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.84, z - 0.72));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.032, 0.032, 0.12, 10), yellowSafetyMat, nCable, (set) => {
      cableCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.92, z - 0.56, Math.PI / 2, 0, 0));
    }),
  );
  // Braided steel cable + ergonomic bent V-grip Lat-Pulldown bar (center + angled rubberized grip ends!)
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 6), chromeMat, nCable, (set) => {
      cableCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 2.0, z + 0.48));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.024, 0.024, 0.76, 10), chromeMat, nCable, (set) => {
      cableCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.72, z + 0.48, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 10), matteRubberMat, nCable * 2, (set) => {
      cableCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.5, FLOOR_Y + 1.66, z + 0.48, 0, 0, Math.PI / 2 + 0.36);
        set(i * 2 + 1, x + 0.5, FLOOR_Y + 1.66, z + 0.48, 0, 0, Math.PI / 2 - 0.36);
      });
    }),
  );
  // Padded red leather seat + seat post + dual thigh-hold foam rollers
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.46, 0.12, 0.52), crimsonLeatherMat, nCable, (set) => {
      cableCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.54, z + 0.52));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.12, 0.46, 0.12), machineFrameMat, nCable, (set) => {
      cableCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.28, z + 0.52));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.08, 0.08, 0.54, 12), matteRubberMat, nCable, (set) => {
      cableCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.78, z + 0.14, 0, 0, Math.PI / 2));
    }),
  );

  // =========================================================================
  // 9. 12 HEAVY-DUTY 45° LEG PRESS MACHINES (East Strength Col 2)
  // =========================================================================
  const legPressCoords: Array<[number, number]> = [];
  for (let row = 0; row < 12; row++) {
    legPressCoords.push([gx + 48, gz - 28 + row * 7.4]);
  }
  const nLP = legPressCoords.length;

  g.add(
    makeInstanced(new THREE.BoxGeometry(1.38, 0.12, 2.35), machineFrameMat, nLP, (set) => {
      legPressCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.06, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.12, 1.38, 0.12), machineFrameMat, nLP * 2, (set) => {
      legPressCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.56, FLOOR_Y + 0.74, z - 0.88);
        set(i * 2 + 1, x + 0.56, FLOOR_Y + 0.74, z - 0.88);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.036, 0.036, 2.1, 10), chromeMat, nLP * 2, (set) => {
      legPressCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.44, FLOOR_Y + 0.86, z - 0.12, 0.78, 0, 0);
        set(i * 2 + 1, x + 0.44, FLOOR_Y + 0.86, z - 0.12, 0.78, 0, 0);
      });
    }),
  );
  // Textured Anti-Slip Diamond-Plate Footplate Sled (`diamondPlateMat`)!
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.06, 0.68, 0.12), diamondPlateMat, nLP, (set) => {
      legPressCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.18, z - 0.42, -0.78, 0, 0));
    }),
  );
  // Reclined crimson leather backrest + headrest pillow + seat cushion
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.62, 0.14, 0.96), crimsonLeatherMat, nLP, (set) => {
      legPressCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.52, z + 0.68, -0.58, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.38, 0.12, 0.24), blackLeatherMat, nLP, (set) => {
      legPressCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.82, z + 1.04, -0.58, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.56, 0.14, 0.44), crimsonLeatherMat, nLP, (set) => {
      legPressCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.28, z + 0.18, 0.22, 0, 0));
    }),
  );
  // Yellow safety lock handles
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.024, 0.024, 0.42, 8), yellowSafetyMat, nLP * 2, (set) => {
      legPressCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.44, FLOOR_Y + 0.46, z + 0.26, 0.45, 0, 0);
        set(i * 2 + 1, x + 0.44, FLOOR_Y + 0.46, z + 0.26, 0.45, 0, 0);
      });
    }),
  );
  // Side plate-loading chrome sleeves + loaded blue & red IWF Olympic bumper plates
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.028, 0.028, 1.85, 8), chromeMat, nLP, (set) => {
      legPressCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.02, z - 0.56, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 18), plateBlueMat, nLP * 2, (set) => {
      legPressCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.72, FLOOR_Y + 1.02, z - 0.56, 0, 0, Math.PI / 2);
        set(i * 2 + 1, x + 0.72, FLOOR_Y + 1.02, z - 0.56, 0, 0, Math.PI / 2);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 18), plateRedMat, nLP * 2, (set) => {
      legPressCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.82, FLOOR_Y + 1.02, z - 0.56, 0, 0, Math.PI / 2);
        set(i * 2 + 1, x + 0.82, FLOOR_Y + 1.02, z - 0.56, 0, 0, Math.PI / 2);
      });
    }),
  );

  // =========================================================================
  // 10. 12 COMMERCIAL OLYMPIC BENCH PRESS STATIONS (East Strength Col 3)
  // =========================================================================
  const benchCoords: Array<[number, number]> = [];
  for (let row = 0; row < 12; row++) {
    benchCoords.push([gx + 60, gz - 28 + row * 7.4]);
  }
  const nBench = benchCoords.length;

  g.add(
    makeInstanced(new THREE.BoxGeometry(1.38, 0.08, 0.14), machineFrameMat, nBench * 2, (set) => {
      benchCoords.forEach(([x, z], i) => {
        set(i * 2, x, FLOOR_Y + 0.04, z - 0.62);
        set(i * 2 + 1, x, FLOOR_Y + 0.04, z + 0.72);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.14, 0.1, 1.48), machineFrameMat, nBench, (set) => {
      benchCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.28, z + 0.12));
    }),
  );
  // Twin steel barbell rack uprights + chrome J-hooks + orange safety spotter catches!
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.1, 1.24, 0.12), machineFrameMat, nBench * 2, (set) => {
      benchCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.58, FLOOR_Y + 0.66, z - 0.58, -0.06, 0, 0);
        set(i * 2 + 1, x + 0.58, FLOOR_Y + 0.66, z - 0.58, -0.06, 0, 0);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.12, 0.12, 0.2), chromeMat, nBench * 2, (set) => {
      benchCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.58, FLOOR_Y + 1.06, z - 0.52);
        set(i * 2 + 1, x + 0.58, FLOOR_Y + 1.06, z - 0.52);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.08, 0.06, 0.42), orangePaintMat, nBench * 2, (set) => {
      benchCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.58, FLOOR_Y + 0.72, z - 0.32);
        set(i * 2 + 1, x + 0.58, FLOOR_Y + 0.72, z - 0.32);
      });
    }),
  );
  // Bolstered crimson leather bench pad + front vertical support leg
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.36, 0.14, 1.38), crimsonLeatherMat, nBench, (set) => {
      benchCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.44, z + 0.14));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.12, 0.38, 0.12), machineFrameMat, nBench, (set) => {
      benchCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.22, z + 0.68));
    }),
  );
  // Olympic Chrome Barbell + Red 25kg + Blue 20kg + Yellow 15kg IWF Plates + Chrome Collars
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.025, 0.025, 2.32, 10), chromeMat, nBench, (set) => {
      benchCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.12, z - 0.52, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 18), plateRedMat, nBench * 2, (set) => {
      benchCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.84, FLOOR_Y + 1.12, z - 0.52, 0, 0, Math.PI / 2);
        set(i * 2 + 1, x + 0.84, FLOOR_Y + 1.12, z - 0.52, 0, 0, Math.PI / 2);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.24, 0.24, 0.065, 18), plateBlueMat, nBench * 2, (set) => {
      benchCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.93, FLOOR_Y + 1.12, z - 0.52, 0, 0, Math.PI / 2);
        set(i * 2 + 1, x + 0.93, FLOOR_Y + 1.12, z - 0.52, 0, 0, Math.PI / 2);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.22, 0.22, 0.055, 18), plateYellowMat, nBench * 2, (set) => {
      benchCoords.forEach(([x, z], i) => {
        set(i * 2, x - 1.01, FLOOR_Y + 1.12, z - 0.52, 0, 0, Math.PI / 2);
        set(i * 2 + 1, x + 1.01, FLOOR_Y + 1.12, z - 0.52, 0, 0, Math.PI / 2);
      });
    }),
  );

  // =========================================================================
  // 11. 12 OLYMPIC POWER / SQUAT RACKS ON OAK LIFTING PLATFORMS (East Strength Col 4)
  // =========================================================================
  const rackCoords: Array<[number, number]> = [];
  for (let row = 0; row < 12; row++) {
    rackCoords.push([gx + 73, gz - 28 + row * 7.4]);
  }
  const nRack = rackCoords.length;

  g.add(
    makeInstanced(new THREE.BoxGeometry(2.85, 0.06, 2.55), matteRubberMat, nRack, (set) => {
      rackCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.03, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.18, 0.068, 2.48), oakWoodMat, nRack, (set) => {
      rackCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.034, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.1, 2.38, 0.1), machineFrameMat, nRack * 4, (set) => {
      rackCoords.forEach(([x, z], i) => {
        set(i * 4, x - 0.64, FLOOR_Y + 1.25, z - 0.62);
        set(i * 4 + 1, x + 0.64, FLOOR_Y + 1.25, z - 0.62);
        set(i * 4 + 2, x - 0.64, FLOOR_Y + 1.25, z + 0.52);
        set(i * 4 + 3, x + 0.64, FLOOR_Y + 1.25, z + 0.52);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.09, 0.1, 1.24), orangePaintMat, nRack * 2, (set) => {
      rackCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.64, FLOOR_Y + 2.38, z - 0.05);
        set(i * 2 + 1, x + 0.64, FLOOR_Y + 2.38, z - 0.05);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.025, 0.025, 1.36, 10), chromeMat, nRack, (set) => {
      rackCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 2.34, z + 0.52, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.022, 0.022, 1.22, 8), chromeMat, nRack * 2, (set) => {
      rackCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.64, FLOOR_Y + 0.88, z - 0.05, Math.PI / 2, 0, 0);
        set(i * 2 + 1, x + 0.64, FLOOR_Y + 0.88, z - 0.05, Math.PI / 2, 0, 0);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.026, 0.026, 2.34, 10), chromeMat, nRack, (set) => {
      rackCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.48, z - 0.54, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 18), plateRedMat, nRack * 2, (set) => {
      rackCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.86, FLOOR_Y + 1.48, z - 0.54, 0, 0, Math.PI / 2);
        set(i * 2 + 1, x + 0.86, FLOOR_Y + 1.48, z - 0.54, 0, 0, Math.PI / 2);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 18), plateBlueMat, nRack * 2, (set) => {
      rackCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.96, FLOOR_Y + 1.48, z - 0.54, 0, 0, Math.PI / 2);
        set(i * 2 + 1, x + 0.96, FLOOR_Y + 1.48, z - 0.54, 0, 0, Math.PI / 2);
      });
    }),
  );
  // Rear plate storage yellow 15kg spare plates mounted on back rack posts
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 16), plateYellowMat, nRack * 2, (set) => {
      rackCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.74, FLOOR_Y + 0.56, z + 0.52, 0, 0, Math.PI / 2);
        set(i * 2 + 1, x + 0.74, FLOOR_Y + 0.56, z + 0.52, 0, 0, Math.PI / 2);
      });
    }),
  );

  // =========================================================================
  // 11b. 6 COMMERCIAL PEC-DECK / CHEST FLY MACHINES + 2 CABLE CROSSOVER BRIDGES
  // (South-East Strength Machine Annex: z = gz + 62, x ∈ [gx+38..gx+78])
  // =========================================================================
  const pecCoords: Array<[number, number]> = [];
  for (let i = 0; i < 6; i++) {
    pecCoords.push([gx + 40 + i * 5.6, gz + 62]);
  }
  const nPec = pecCoords.length;
  // Base frame + upright weight-stack housing + numbered stack
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.1, 0.1, 1.55), machineFrameMat, nPec, (set) => {
      pecCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.05, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.84, 2.05, 0.42), machineFrameMat, nPec, (set) => {
      pecCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.08, z + 0.48));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.64, 1.32, 0.26), weightStackMat, nPec, (set) => {
      pecCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.84, z + 0.46));
    }),
  );
  // Overhead pivoting cam boom + twin chrome articulated vertical fly arms + black grip handles
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.38, 0.12, 0.16), orangePaintMat, nPec, (set) => {
      pecCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 2.06, z - 0.14));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.028, 0.028, 1.05, 10), chromeMat, nPec * 2, (set) => {
      pecCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.62, FLOOR_Y + 1.54, z - 0.24, 0.12, 0, -0.08);
        set(i * 2 + 1, x + 0.62, FLOOR_Y + 1.54, z - 0.24, 0.12, 0, 0.08);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.042, 0.042, 0.36, 10), matteRubberMat, nPec * 2, (set) => {
      pecCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.58, FLOOR_Y + 1.24, z - 0.32);
        set(i * 2 + 1, x + 0.58, FLOOR_Y + 1.24, z - 0.32);
      });
    }),
  );
  // Vertical crimson backrest + seat cushion facing North (-Z)
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.42, 0.86, 0.12), crimsonLeatherMat, nPec, (set) => {
      pecCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.04, z + 0.12));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.46, 0.12, 0.44), crimsonLeatherMat, nPec, (set) => {
      pecCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.52, z - 0.14));
    }),
  );

  // 2 Full-Size Dual-Stack Functional Cable Crossover Bridges at East-South corner!
  for (const cx of [gx + 75.5, gx + 82.0]) {
    const cz = gz + 62;
    const towerL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.5, 0.62), machineFrameMat);
    towerL.position.set(cx - 1.9, FLOOR_Y + 1.25, cz);
    const towerR = towerL.clone();
    towerR.position.x = cx + 1.9;
    const stackL = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.48, 0.26), weightStackMat);
    stackL.position.set(cx - 1.9, FLOOR_Y + 0.92, cz - 0.16);
    const stackR = stackL.clone();
    stackR.position.x = cx + 1.9;
    const bridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 0.24), orangePaintMat);
    bridgeBeam.position.set(cx, FLOOR_Y + 2.48, cz);
    const pullBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 8), chromeMat);
    pullBar.rotation.z = Math.PI / 2;
    pullBar.position.set(cx, FLOOR_Y + 2.28, cz);
    g.add(towerL, towerR, stackL, stackR, bridgeBeam, pullBar);
  }

  // =========================================================================
  // 12. FREE WEIGHTS GALLERY: 6 DUMBBELL RACKS (72 HEX DUMBBELLS),
  //     4 ADJUSTABLE BENCHES, 4 PREACHER CURL BENCHES, 2 KETTLEBELL RACKS & MIRRORS
  // =========================================================================
  const dbRackCoords: Array<[number, number]> = [
    [gx + 60, gz - 64],
    [gx + 66, gz - 64],
    [gx + 72, gz - 64],
    [gx + 78, gz - 64],
    [gx + 83.5, gz - 56],
    [gx + 83.5, gz - 48],
  ];
  g.add(
    makeInstanced(new THREE.BoxGeometry(3.8, 0.92, 0.72), machineFrameMat, dbRackCoords.length, (set) => {
      dbRackCoords.forEach(([x, z], i) => {
        const rotY = i >= 4 ? Math.PI / 2 : 0;
        set(i, x, FLOOR_Y + 0.46, z, 0, rotY, 0);
      });
    }),
  );
  const dbPositions: Array<[number, number, number, number, number]> = [];
  dbRackCoords.forEach(([rx, rz], rIdx) => {
    const isVert = rIdx >= 4;
    for (let tier = 0; tier < 2; tier++) {
      for (let slot = 0; slot < 6; slot++) {
        const offset = -1.45 + slot * 0.58;
        const scale = 0.72 + (tier * 6 + slot) * 0.045;
        const dx = isVert ? rx - (tier === 0 ? 0.14 : -0.14) : rx + offset;
        const dz = isVert ? rz + offset : rz + (tier === 0 ? 0.14 : -0.14);
        const dy = FLOOR_Y + (tier === 0 ? 0.56 : 0.98);
        dbPositions.push([dx, dy, dz, isVert ? Math.PI / 2 : 0, scale]);
      }
    }
  });
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), chromeMat, dbPositions.length, (set) => {
      dbPositions.forEach(([x, y, z, ry, s], i) =>
        set(i, x, y, z, Math.PI / 2, 0, ry, 1, s * 0.95, 1),
      );
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.095, 0.095, 0.085, 6), matteRubberMat, dbPositions.length * 2, (set) => {
      dbPositions.forEach(([x, y, z, ry, s], i) => {
        const dOff = 0.12 * s;
        const ox = Math.sin(ry) * dOff;
        const oz = Math.cos(ry) * dOff;
        set(i * 2, x - ox, y, z - oz, Math.PI / 2, 0, ry, s, s, s);
        set(i * 2 + 1, x + ox, y, z + oz, Math.PI / 2, 0, ry, s, s, s);
      });
    }),
  );

  // 4 Inclined Adjustable Dumbbell Benches facing mirror wall
  const adjBenchX = [gx + 60, gx + 65.5, gx + 71, gx + 76.5];
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.46, 0.08, 1.32), machineFrameMat, adjBenchX.length, (set) => {
      adjBenchX.forEach((bx, i) => set(i, bx, FLOOR_Y + 0.18, gz - 56.5));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.36, 0.11, 0.44), crimsonLeatherMat, adjBenchX.length, (set) => {
      adjBenchX.forEach((bx, i) => set(i, bx, FLOOR_Y + 0.44, gz - 56.9));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.36, 0.11, 0.84), crimsonLeatherMat, adjBenchX.length, (set) => {
      adjBenchX.forEach((bx, i) => set(i, bx, FLOOR_Y + 0.72, gz - 56.15, -0.62, 0, 0));
    }),
  );

  // 4 Seated Preacher Curl Benches with EZ-Curl Chrome Bars!
  const preacherX = [gx + 60, gx + 65.5, gx + 71, gx + 76.5];
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.75, 0.08, 1.05), machineFrameMat, preacherX.length, (set) => {
      preacherX.forEach((px, i) => set(i, px, FLOOR_Y + 0.04, gz - 39));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.62, 0.1, 0.46), crimsonLeatherMat, preacherX.length, (set) => {
      preacherX.forEach((px, i) => set(i, px, FLOOR_Y + 0.92, gz - 39.26, 0.68, 0, 0));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.36, 0.1, 0.36), crimsonLeatherMat, preacherX.length, (set) => {
      preacherX.forEach((px, i) => set(i, px, FLOOR_Y + 0.48, gz - 38.68));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.02, 0.02, 1.25, 8), chromeMat, preacherX.length, (set) => {
      preacherX.forEach((px, i) => set(i, px, FLOOR_Y + 0.72, gz - 39.5, 0, 0, Math.PI / 2));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), plateYellowMat, preacherX.length * 2, (set) => {
      preacherX.forEach((px, i) => {
        set(i * 2, px - 0.52, FLOOR_Y + 0.72, gz - 39.5, 0, 0, Math.PI / 2);
        set(i * 2 + 1, px + 0.52, FLOOR_Y + 0.72, gz - 39.5, 0, 0, Math.PI / 2);
      });
    }),
  );

  // 2 Kettlebell Racks + 24 Sculpted Color-Coded Cast-Iron Kettlebells
  const kbRackX = [gx + 62, gx + 70];
  g.add(
    makeInstanced(new THREE.BoxGeometry(3.2, 0.78, 0.65), machineFrameMat, kbRackX.length, (set) => {
      kbRackX.forEach((kx, i) => set(i, kx, FLOOR_Y + 0.39, gz - 46));
    }),
  );
  const kbPalette = [0x0ea5e9, 0xeab308, 0xdc2626, 0x22c55e, 0x111827, 0xf97316];
  const kbCoords: Array<[number, number, number, number, number]> = [];
  kbRackX.forEach((kx) => {
    for (let tier = 0; tier < 2; tier++) {
      for (let slot = 0; slot < 6; slot++) {
        kbCoords.push([
          kx - 1.25 + slot * 0.5,
          FLOOR_Y + (tier === 0 ? 0.5 : 0.88),
          gz - 46 + (tier === 0 ? 0.12 : -0.1),
          0.78 + slot * 0.07,
          kbPalette[slot % kbPalette.length],
        ]);
      }
    }
  });
  g.add(
    makeInstanced(new THREE.SphereGeometry(0.11, 12, 10), whiteInstancedMat, kbCoords.length, (set) => {
      kbCoords.forEach(([x, y, z, s, col], i) => set(i, x, y, z, 0, 0, 0, s, s, s, col));
    }),
  );
  g.add(
    makeInstanced(new THREE.TorusGeometry(0.08, 0.022, 8, 14), matteRubberMat, kbCoords.length, (set) => {
      kbCoords.forEach(([x, y, z, s], i) => set(i, x, y + 0.11 * s, z, 0, 0, 0, s, s, s));
    }),
  );

  // Full-Length Framed Gym Mirrors mounted cleanly on North & East Free-Weights perimeter walls
  const mirrorSpecs: Array<[number, number, number, number]> = [
    [gx + 69, gz - GIANT_GYM.halfDepth + 0.4, 24.0, 0],
    [gx + GIANT_GYM.halfWidth - 0.5, gz - 52, 20.0, Math.PI / 2],
  ];
  for (const [mx, mz, mw, mry] of mirrorSpecs) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(mw + 0.3, 3.1, 0.12), silverMetalMat);
    frame.position.set(mx, FLOOR_Y + 1.85, mz);
    frame.rotation.y = mry;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(mw, 2.86, 0.14), gymMirrorMat);
    glass.position.set(mx, FLOOR_Y + 1.85, mz);
    glass.rotation.y = mry;
    g.add(frame, glass);
  }

  // Sleek low architectural guardrail (1.05m) separating Spinning Studio from Treadmills (preserves full sightlines!)
  const spinRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 48.0), orangePaintMat);
  spinRail.position.set(gx - 54.5, FLOOR_Y + 1.02, gz + 0);
  g.add(spinRail);
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.04, 0.04, 1.04, 8), archSteelMat, 9, (set) => {
      for (let i = 0; i < 9; i++) {
        set(i, gx - 54.5, FLOOR_Y + 0.52, gz - 24 + i * 6.0);
      }
    }),
  );

  // =========================================================================
  // 13. 4 CHAMPIONSHIP PRO BOXING RINGS WITH OVERHEAD TRUSS SPOTLIGHT RIGS
  // =========================================================================
  const ringCanvasMat = new THREE.MeshStandardMaterial({
    map: ringCanvasTex,
    roughness: 0.68,
    metalness: 0.02,
  });
  const cornerHexes = [0xdc2626, 0x2563eb, 0xf8fafc, 0xf8fafc];
  const ringCenters: Array<[number, number]> = [
    [gx - 18, gz - 12],
    [gx + 18, gz - 12],
    [gx - 18, gz + 24],
    [gx + 18, gz + 24],
  ];
  const nRings = ringCenters.length;
  const corners: Array<[number, number]> = [
    [-5.1, -5.1],
    [5.1, 5.1],
    [-5.1, 5.1],
    [5.1, -5.1],
  ];

  g.add(
    makeInstanced(new THREE.BoxGeometry(11.4, 0.62, 11.4), archSteelMat, nRings, (set) => {
      ringCenters.forEach(([rx, rz], i) => set(i, rx, FLOOR_Y + 0.31, rz));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(10.9, 0.12, 10.9), ringCanvasMat, nRings, (set) => {
      ringCenters.forEach(([rx, rz], i) => set(i, rx, FLOOR_Y + 0.64, rz));
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(11.48, 0.1, 11.48), orangePaintMat, nRings, (set) => {
      ringCenters.forEach(([rx, rz], i) => set(i, rx, FLOOR_Y + 0.56, rz));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.11, 0.11, 2.25, 12), chromeMat, nRings * 4, (set) => {
      let idx = 0;
      for (const [rx, rz] of ringCenters) {
        for (const [cx, cz] of corners) {
          set(idx++, rx + cx, FLOOR_Y + 1.25, rz + cz);
        }
      }
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.19, 0.19, 1.38, 12), whiteInstancedMat, nRings * 4, (set) => {
      let idx = 0;
      for (const [rx, rz] of ringCenters) {
        corners.forEach(([cx, cz], ci) => {
          const insetX = cx > 0 ? cx - 0.24 : cx + 0.24;
          const insetZ = cz > 0 ? cz - 0.24 : cz + 0.24;
          set(idx++, rx + insetX, FLOOR_Y + 1.56, rz + insetZ, 0, 0, 0, 1, 1, 1, cornerHexes[ci]);
        });
      }
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.032, 0.032, 10.2, 8), ropeRedMat, nRings * 8, (set) => {
      let idx = 0;
      for (const [rx, rz] of ringCenters) {
        for (const ry of [FLOOR_Y + 1.12, FLOOR_Y + 2.04]) {
          set(idx++, rx, ry, rz - 5.1, 0, 0, Math.PI / 2);
          set(idx++, rx, ry, rz + 5.1, 0, 0, Math.PI / 2);
          set(idx++, rx - 5.1, ry, rz, Math.PI / 2, 0, 0);
          set(idx++, rx + 5.1, ry, rz, Math.PI / 2, 0, 0);
        }
      }
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.032, 0.032, 10.2, 8), ropeWhiteMat, nRings * 4, (set) => {
      let idx = 0;
      for (const [rx, rz] of ringCenters) {
        const ry = FLOOR_Y + 1.58;
        set(idx++, rx, ry, rz - 5.1, 0, 0, Math.PI / 2);
        set(idx++, rx, ry, rz + 5.1, 0, 0, Math.PI / 2);
        set(idx++, rx - 5.1, ry, rz, Math.PI / 2, 0, 0);
        set(idx++, rx + 5.1, ry, rz, Math.PI / 2, 0, 0);
      }
    }),
  );
  // Vertical white rope-spacer ties on mid-span of every ring side
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.08, 0.96, 0.08), ropeWhiteMat, nRings * 8, (set) => {
      let idx = 0;
      for (const [rx, rz] of ringCenters) {
        for (const off of [-2.0, 2.0]) {
          set(idx++, rx + off, FLOOR_Y + 1.58, rz - 5.1);
          set(idx++, rx + off, FLOOR_Y + 1.58, rz + 5.1);
        }
      }
    }),
  );
  // Corner Steel Entry Stairs + Corner Boxer Stools
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.15, 0.34, 0.65), silverMetalMat, nRings * 4, (set) => {
      let idx = 0;
      for (const [rx, rz] of ringCenters) {
        set(idx++, rx - 4.4, FLOOR_Y + 0.17, rz - 6.1);
        set(idx++, rx - 4.4, FLOOR_Y + 0.42, rz - 5.7);
        set(idx++, rx + 4.4, FLOOR_Y + 0.17, rz + 6.1);
        set(idx++, rx + 4.4, FLOOR_Y + 0.42, rz + 5.7);
      }
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.22, 0.25, 0.52, 10), oakWoodMat, nRings * 2, (set) => {
      let idx = 0;
      for (const [rx, rz] of ringCenters) {
        set(idx++, rx - 4.2, FLOOR_Y + 0.96, rz - 4.2);
        set(idx++, rx + 4.2, FLOOR_Y + 0.96, rz + 4.2);
      }
    }),
  );
  // Suspended Square Studio Lighting Truss Rig above EACH Boxing Ring
  g.add(
    makeInstanced(new THREE.BoxGeometry(11.6, 0.32, 0.32), archSteelMat, nRings * 4, (set) => {
      let idx = 0;
      for (const [rx, rz] of ringCenters) {
        const ty = 8.4;
        set(idx++, rx, ty, rz - 5.6);
        set(idx++, rx, ty, rz + 5.6);
        set(idx++, rx - 5.6, ty, rz, 0, Math.PI / 2, 0);
        set(idx++, rx + 5.6, ty, rz, 0, Math.PI / 2, 0);
      }
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(9.6, 0.12, 0.42), ledFixtureMat, nRings * 2, (set) => {
      let idx = 0;
      for (const [rx, rz] of ringCenters) {
        set(idx++, rx, 8.22, rz - 4.2);
        set(idx++, rx, 8.22, rz + 4.2);
      }
    }),
  );

  // =========================================================================
  // 14. 24 HEAVY LEATHER PUNCHING BAGS ON TWIN STEEL GANTRY RACKS
  // =========================================================================
  const bagRowsZ = [gz + 47, gz + 54];
  for (const bz of bagRowsZ) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(72, 0.28, 0.28), archSteelMat);
    beam.position.set(gx, FLOOR_Y + 3.65, bz);
    g.add(beam);
  }
  const gantryX = [-35, -18, 0, 18, 35];
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.24, 3.7, 0.24), archSteelMat, gantryX.length * 2, (set) => {
      let idx = 0;
      for (const bz of bagRowsZ) {
        for (const ox of gantryX) {
          set(idx++, gx + ox, FLOOR_Y + 1.85, bz);
        }
      }
    }),
  );
  const bagCoords: Array<[number, number]> = [];
  for (let i = 0; i < 24; i++) {
    const row = Math.floor(i / 12);
    bagCoords.push([gx - 31.5 + (i % 12) * 5.7, bagRowsZ[row]]);
  }
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.02, 0.02, 1.05, 6), chromeMat, bagCoords.length, (set) => {
      bagCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 3.12, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.28, 0.3, 1.65, 14), crimsonLeatherMat, bagCoords.length, (set) => {
      bagCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.85, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.295, 0.295, 0.24, 14), blackLeatherMat, bagCoords.length * 2, (set) => {
      bagCoords.forEach(([x, z], i) => {
        set(i * 2, x, FLOOR_Y + 2.52, z);
        set(i * 2 + 1, x, FLOOR_Y + 1.18, z);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.296, 0.296, 0.14, 14), ropeWhiteMat, bagCoords.length, (set) => {
      bagCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 1.98, z));
    }),
  );

  // =========================================================================
  // 15. CROSSFIT ZONE: 6 PROWLER SLEDS, 12 STENCILED PLYO BOXES, RIG & 24 YOGA MATS
  // =========================================================================
  const sledCoords: Array<[number, number]> = [
    [gx - 36, gz - 42.6],
    [gx - 12, gz - 38.2],
    [gx + 10, gz - 42.6],
    [gx + 32, gz - 38.2],
    [gx - 22, gz - 38.2],
    [gx + 22, gz - 42.6],
  ];
  const nSled = sledCoords.length;
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.18, 0.08, 0.14), machineFrameMat, nSled * 2, (set) => {
      sledCoords.forEach(([x, z], i) => {
        set(i * 2, x, FLOOR_Y + 0.08, z - 0.34);
        set(i * 2 + 1, x, FLOOR_Y + 0.08, z + 0.34);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.95, 0.08, 0.78), orangePaintMat, nSled, (set) => {
      sledCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.15, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.028, 0.028, 1.05, 8), chromeMat, nSled * 2, (set) => {
      sledCoords.forEach(([x, z], i) => {
        set(i * 2, x - 0.42, FLOOR_Y + 0.66, z - 0.28, 0, 0, 0.16);
        set(i * 2 + 1, x - 0.42, FLOOR_Y + 0.66, z + 0.28, 0, 0, 0.16);
      });
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16), plateRedMat, nSled, (set) => {
      sledCoords.forEach(([x, z], i) => set(i, x + 0.12, FLOOR_Y + 0.26, z));
    }),
  );

  // 12 Stenciled Birch-Plywood CrossFit Plyo Jump Boxes (handle cutouts + 24" height stencil!)
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.68, 0.62, 0.68), plyoBoxMat, 12, (set) => {
      for (let i = 0; i < 12; i++) {
        const hScale = 0.72 + (i % 3) * 0.28;
        set(i, gx - 44 + i * 7.8, FLOOR_Y + (0.62 * hScale) / 2, gz - 48.2, 0, 0, 0, 1, hScale, 1);
      }
    }),
  );

  // Functional CrossFit Pull-Up Rig Cage
  const rigColsX = [gx + 30, gx + 36, gx + 42, gx + 48, gx + 54];
  const rigRowsZ = [gz - 59, gz - 53];
  g.add(
    makeInstanced(new THREE.BoxGeometry(0.14, 3.6, 0.14), archSteelMat, rigColsX.length * 2, (set) => {
      let idx = 0;
      for (const rz of rigRowsZ) {
        for (const rx of rigColsX) {
          set(idx++, rx, FLOOR_Y + 1.8, rz);
        }
      }
    }),
  );
  for (const rz of rigRowsZ) {
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.16, 0.16), orangePaintMat);
    topBar.position.set(gx + 42, FLOOR_Y + 3.55, rz);
    g.add(topBar);
  }
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.025, 0.025, 6.0, 8), chromeMat, 9, (set) => {
      for (let i = 0; i < 9; i++) {
        set(i, gx + 31.5 + i * 2.6, FLOOR_Y + 3.42, gz - 56, Math.PI / 2, 0, 0);
      }
    }),
  );
  g.add(
    makeInstanced(new THREE.TorusGeometry(0.12, 0.022, 8, 16), oakWoodMat, 8, (set) => {
      for (let i = 0; i < 8; i++) {
        set(i, gx + 33 + Math.floor(i / 2) * 6 + (i % 2 === 0 ? -0.35 : 0.35), FLOOR_Y + 2.15, gz - 56);
      }
    }),
  );

  // 24 Textured Yoga / Mobility Mats
  const matCoords: Array<[number, number]> = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      matCoords.push([gx - 51 + col * 2.9, gz + 35 + row * 5.4]);
    }
  }
  g.add(
    makeInstanced(new THREE.BoxGeometry(1.05, 0.045, 2.2), yogaMatBlue, matCoords.length, (set) => {
      matCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.022, z));
    }),
  );
  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.075, 0.075, 1.02, 10), orangePaintMat, matCoords.length, (set) => {
      matCoords.forEach(([x, z], i) => set(i, x, FLOOR_Y + 0.075, z - 0.98, 0, 0, Math.PI / 2));
    }),
  );

  // =========================================================================
  // 16. UPGRADED 15M PRO INDOOR ROCÓDROMO (Far East Interior Wall)
  // =========================================================================
  const climbWallMat = new THREE.MeshStandardMaterial({
    map: climbWallTex,
    roughness: 0.85,
    metalness: 0.04,
  });
  const wallX = gx + GIANT_GYM.halfWidth - 1.3;
  const lowerClimb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.6, 56.0), climbWallMat);
  lowerClimb.position.set(wallX, FLOOR_Y + 3.8, gz);
  const overhangClimb = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.8, 56.0), climbWallMat);
  overhangClimb.position.set(wallX - 0.6, FLOOR_Y + 11.1, gz);
  overhangClimb.rotation.z = 0.14;
  const crashMats = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.36, 56.8), crashPadMat);
  crashMats.position.set(wallX - 2.6, FLOOR_Y + 0.18, gz);
  const anchorBeam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 56.5), orangePaintMat);
  anchorBeam.position.set(wallX - 1.75, FLOOR_Y + 14.9, gz);
  g.add(lowerClimb, overhangClimb, crashMats, anchorBeam);

  g.add(
    makeInstanced(new THREE.CylinderGeometry(0.022, 0.022, 14.2, 6), ropeWhiteMat, 10, (set) => {
      for (let i = 0; i < 10; i++) {
        set(i, wallX - 1.65, FLOOR_Y + 7.7, gz - 24 + i * 5.3);
      }
    }),
  );

  const holdColors = [0xf97316, 0x84cc16, 0x38bdf8, 0xe879f9, 0xfacc15, 0xef4444];
  g.add(
    makeInstanced(new THREE.DodecahedronGeometry(0.18, 0), whiteInstancedMat, 160, (set) => {
      for (let i = 0; i < 160; i++) {
        const colRoute = Math.floor(i / 10);
        const step = i % 10;
        const hy = FLOOR_Y + 1.2 + step * 1.32;
        const hx = hy > FLOOR_Y + 7.6 ? wallX - 1.55 - (hy - (FLOOR_Y + 7.6)) * 0.14 : wallX - 0.78;
        const hz = gz - 25.5 + colRoute * 3.38 + (((i * 7) % 3) - 1) * 0.45;
        const sx = 0.75 + ((i * 13) % 5) * 0.14;
        const sy = 0.65 + ((i * 17) % 4) * 0.16;
        const sz = 0.85 + ((i * 11) % 5) * 0.14;
        set(
          i,
          hx,
          hy,
          hz,
          (i * 0.7) % Math.PI,
          (i * 1.1) % Math.PI,
          0,
          sx,
          sy,
          sz,
          holdColors[colRoute % holdColors.length],
        );
      }
    }),
  );

  parent.add(g);
  return createdTextures;
}
