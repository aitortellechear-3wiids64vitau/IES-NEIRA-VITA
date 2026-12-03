import type {
  FloorIndex,
  NpcPersonality,
  NpcProfile,
  ParkedCarSpec,
  RoomDefinition,
  SportsCourt,
  SwimmingPoolSpec,
  WallSegment,
} from './types';
import type { CarBounds, CarColliderBox } from './carPhysics';
import {
  getKitForPitch,
  PATIO_FORMATION,
  STADIUM_FORMATION,
} from './footballMatchEngine';

export const FLOOR_HEIGHT = 4.5;
export const NUM_FLOORS = 20;
export const ALL_FLOORS: FloorIndex[] = Array.from({ length: NUM_FLOORS }, (_, i) => i);
export const PLAYER_EYE_HEIGHT = 1.66;
export const PLAYER_RADIUS = 0.42;

// Main 20-story Tower Footprint: 104m wide (-52..+52) x 30m deep (-18..+12)
export const BUILDING_BOUNDS = {
  minX: -52,
  maxX: 52,
  minZ: -18,
  maxZ: 12,
};

// 10x Expanded Mega Principal's Office (50m x 40m = 2,000 m² on Ground Floor North-West Wing!)
export const MEGA_OFFICE_BOUNDS = {
  minX: -52,
  maxX: -2,
  minZ: -43.5,
  maxZ: -3.5,
};

// Giant Mega Sports Campus Courtyard: 520m wide (-260..+260) x 408m deep (12..420)
export const COURTYARD_BOUNDS = {
  minX: -260,
  maxX: 260,
  minZ: 12,
  maxZ: 420,
};

// Grand Stadium (Main Football Pitch with 4 Multi-Tier Grandstands)
export const MAIN_STADIUM = {
  id: 'estadio_principal',
  name: 'Gran Estadio Principal · Selección IES',
  centerX: 0,
  centerZ: 62,
  pitchHalfWidth: 30,
  pitchHalfDepth: 19,
  outerHalfWidth: 42,
  outerHalfDepth: 30,
};

// Covered Show & Concert Pavilion (West side of Main Stadium)
export const SHOW_PAVILION = {
  id: 'pabellon_espectaculos',
  name: 'Pabellón de Espectáculos · IES ADRIAN NEIRA',
  centerX: -102,
  centerZ: 62,
  halfWidth: 28,
  halfDepth: 22,
};

// =========================================================================
// GIANT PATIO GYM CUBICLE 10× (Cubículo Gigante 10× · Gimnasio IES ADRIAN NEIRA!)
// Colossal 180m x 140m x 18m = 25,200 m² (>10x original 2,464 m²!) in the East Patio!
// =========================================================================
export const GIANT_GYM = {
  id: 'gimnasio_gigante',
  name: 'Cubículo Gigante 10× · Gimnasio IES ADRIAN NEIRA',
  centerX: 368,
  centerZ: 102,
  halfWidth: 90,
  halfDepth: 70,
  height: 18.0,
};

// =========================================================================
// CENTRO DE MISIONES DEL DIRECTOR (Open Ground directly in front of 10× Gym!)
// Architectural Pavilion: X in [352..384], Z in [199..221] + Grand Plaza [338..398, 184..232]
// Connects straight to the 10× Gym's 16m South Portal at (X=368, Z=172)!
// =========================================================================
export const MISSION_CENTER = {
  id: 'centro_misiones',
  name: 'Centro de Misiones del Director (+5.400 Misiones)',
  shortName: 'Centro Misiones',
  centerX: 368,
  centerZ: 210,
  halfWidth: 16,
  halfDepth: 11,
  height: 8.2,
  plazaMinX: 338,
  plazaMaxX: 398,
  plazaMinZ: 173,
  plazaMaxZ: 234,
  terminalPos: { x: 368, z: 207.2 },
};

// =========================================================================
// OLYMPIC COMPETITION SWIMMING POOL WITH IMMENSE 8-TIER GRANDSTAND!
// Far East Olympic Aquatic Arena: X in [148..254], Z in [20..104]
// =========================================================================
export const OLYMPIC_POOL = {
  id: 'piscina_olimpica',
  name: 'Piscina Olímpica de Competición · Grada Inmensa',
  centerX: 200,
  centerZ: 62,
  waterHalfWidth: 24, // 48m Olympic length
  waterHalfDepth: 12, // 24m wide (8 competition lanes!)
  outerHalfWidth: 52,
  outerHalfDepth: 42,
  lanes: 8,
  grandstandTiers: 8,
};

// =========================================================================
// 7 RECREATIONAL & TRAINING SWIMMING POOLS (West Aquatic Park: X in [-248..-144], Z in [22..102])
// =========================================================================
export const SWIMMING_POOLS: SwimmingPoolSpec[] = [
  // Row 1 (North): 3 pools (26m x 16m each)
  { id: 'piscina_1', name: 'Piscina 1 · Natación Libre', index: 0, centerX: -232, centerZ: 34, halfWidth: 13, halfDepth: 8, lanes: 4 },
  { id: 'piscina_2', name: 'Piscina 2 · Entrenamiento', index: 1, centerX: -196, centerZ: 34, halfWidth: 13, halfDepth: 8, lanes: 4 },
  { id: 'piscina_3', name: 'Piscina 3 · Clavados y Saltos', index: 2, centerX: -160, centerZ: 34, halfWidth: 13, halfDepth: 8, lanes: 4 },
  // Row 2 (Center): 2 large pools (30m x 18m each)
  { id: 'piscina_4', name: 'Piscina 4 · Waterpolo IES', index: 3, centerX: -216, centerZ: 62, halfWidth: 15, halfDepth: 9, lanes: 5 },
  { id: 'piscina_5', name: 'Piscina 5 · Clases Educación Física', index: 4, centerX: -172, centerZ: 62, halfWidth: 15, halfDepth: 9, lanes: 5 },
  // Row 3 (South): 2 large pools (30m x 18m each)
  { id: 'piscina_6', name: 'Piscina 6 · Natación Sincronizada', index: 5, centerX: -216, centerZ: 90, halfWidth: 15, halfDepth: 9, lanes: 5 },
  { id: 'piscina_7', name: 'Piscina 7 · Recreo y Ocio', index: 6, centerX: -172, centerZ: 90, halfWidth: 15, halfDepth: 9, lanes: 5 },
];

// =========================================================================
// 20-FLOOR WALK-IN CENTRAL ELEVATOR SHAFT (Accessible from Corridor on EVERY Floor 0..19!)
// Positioned cleanly at X in [-4.2, -1.0], Z in [3.6, 6.8], open North side facing Z = 0!
// =========================================================================
export const ELEVATOR_SHAFT = {
  minX: -4.2,
  maxX: -1.0,
  minZ: 3.6,
  maxZ: 6.8,
  centerX: -2.6,
  centerZ: 5.2,
  standX: -2.6,
  standZ: 5.0,
  doorZ: 3.6,
};

// =========================================================================
// FULL OUTDOOR CAMPUS BOUNDS (Expanded for 7x Amusement Park, 7x Mega Parking,
// 10x Giant Patio Gym, Olympic Athletics Track & 130 Sports Courts!)
// =========================================================================
export const CAMPUS_OUTDOOR_BOUNDS: CarBounds = {
  minX: -264,
  maxX: 550,
  minZ: -372,
  maxZ: 425,
};

// =========================================================================
// GIANT AMUSEMENT PARK 7× ON RIGHT FLANK OF THE INSTITUTE (+X East Wing!)
// 470m x 380m = 178,600 m² (>7.1x original 24,924 m²!) with Twin Ferris Wheels,
// Twin Looping Coasters, Twin Drop Towers, Twin Pirate Ships, Carousels,
// Giant Pendulum, Circus Big-Top, Haunted Mansion, Bumper Cars & 16 Stalls!
// =========================================================================
export const AMUSEMENT_PARK = {
  id: 'parque_atracciones',
  name: 'Parque de Atracciones Gigante 7× · NeiraLand',
  centerX: 307,
  centerZ: -176,
  minX: 72,
  maxX: 542,
  minZ: -366,
  maxZ: 14,
  // South Midway Classics
  ferrisPos: { x: 112, z: -96 },
  dropTowerPos: { x: 158, z: -98 },
  pirateShipPos: { x: 98, z: -46 },
  carouselPos: { x: 148, z: -44 },
  bumperCarsPos: { x: 108, z: -12 },
  flyingChairsPos: { x: 178, z: -16 },
  coasterCenter: { x: 214, z: -64 },
  // 7× Mega Expansion Attractions (East Adrenaline & North Thrill Sectors!)
  ferrisNorthPos: { x: 185, z: -268 },
  dropTowerNorthPos: { x: 325, z: -255 },
  pirateShipNorthPos: { x: 268, z: -185 },
  carouselNorthPos: { x: 350, z: -115 },
  flyingChairsNorthPos: { x: 430, z: -275 },
  pendulumPos: { x: 392, z: -175 },
  circusTentPos: { x: 135, z: -210 },
  hauntedHousePos: { x: 468, z: -58 },
  coasterNorthCenter: { x: 445, z: -140 },
};

// =========================================================================
// OLYMPIC ATHLETICS TRACK & FIELD ON LEFT FLANK OF THE INSTITUTE (-X West Wing!)
// =========================================================================
export const ATHLETICS_TRACK = {
  id: 'pista_atletismo',
  name: 'Pista de Atletismo Olímpica · IES ADRIAN NEIRA',
  centerX: -161,
  centerZ: -54,
  minX: -254,
  maxX: -68,
  minZ: -126,
  maxZ: 8,
  straightHalf: 38, // 76m straightaways
  innerRadius: 21, // Inner grass infield radius
  trackWidth: 10.4, // 8 lanes x 1.3m
  lanes: 8,
};

// =========================================================================
// MEGA TEACHERS' PARKING LOT 7× + DRIVABLE PRINCIPAL'S VIP CAR (North Campus)
// South Claustro Forecourt (104m x 90m = 9,360 m²) + North Mega Deck
// (312m x 182m = 56,784 m²) = 66,144 m² (>8x original 8,112 m²!) with 360 cars!
// =========================================================================
export const TEACHER_PARKING = {
  id: 'parking_profesores',
  name: 'Mega Parking de Profesores 7× y Plaza VIP del Director',
  centerX: -100,
  centerZ: -186,
  minX: -256,
  maxX: 56,
  minZ: -322,
  maxZ: -50,
  northDeckMinZ: -322,
  northDeckMaxZ: -140,
};

// Director's drivable executive car parked in the golden VIP bay facing East
// right toward the wide 16m East Avenue (X=59) that leads straight into the Mega Patio!
export const DIRECTOR_CAR_SPAWN = {
  x: 40.0,
  z: -60.0,
  yaw: -Math.PI / 2, // Facing East (+X) out of the VIP bay onto the East Avenue!
};

const TEACHER_CAR_PALETTE = [
  '#1e3a8a', '#cbd5e1', '#f8fafc', '#334155', '#0f766e', '#991b1b',
  '#b45309', '#475569', '#0369a1', '#3f6212', '#581c87', '#e2e8f0',
];

function buildParkedTeacherCars(): ParkedCarSpec[] {
  const cars: ParkedCarSpec[] = [];
  let idx = 0;

  // SECTION A — South Claustro Forecourt (60 cars near the VIP bay: Z in [-121, -74])
  for (let col = 0; col < 16; col++) {
    cars.push({
      id: `tcar_${++idx}`,
      x: -45 + col * 6.0,
      z: -121,
      yaw: Math.PI,
      color: TEACHER_CAR_PALETTE[(idx * 5) % TEACHER_CAR_PALETTE.length],
      ownerLabel: `Coche Profesor #${idx}`,
    });
  }
  for (let col = 0; col < 16; col++) {
    cars.push({
      id: `tcar_${++idx}`,
      x: -45 + col * 6.0,
      z: -102,
      yaw: 0,
      color: TEACHER_CAR_PALETTE[(idx * 7 + 2) % TEACHER_CAR_PALETTE.length],
      ownerLabel: `Coche Profesor #${idx}`,
    });
  }
  for (let col = 0; col < 16; col++) {
    cars.push({
      id: `tcar_${++idx}`,
      x: -45 + col * 6.0,
      z: -94,
      yaw: Math.PI,
      color: TEACHER_CAR_PALETTE[(idx * 3 + 4) % TEACHER_CAR_PALETTE.length],
      ownerLabel: `Coche Profesor #${idx}`,
    });
  }
  for (let col = 0; col < 12; col++) {
    cars.push({
      id: `tcar_${++idx}`,
      x: -45 + col * 6.0,
      z: -74,
      yaw: 0,
      color: TEACHER_CAR_PALETTE[(idx * 11 + 1) % TEACHER_CAR_PALETTE.length],
      ownerLabel: `Coche Profesor #${idx}`,
    });
  }

  // SECTION B — Colossal 7× North Mega Parking Deck (300 additional teachers' cars!)
  // 6 paired back-to-back rows spanning X in [-242, +44] with wide 16m central & side boulevards!
  const megaRowSpecs: Array<{ z: number; yaw: number }> = [
    { z: -158, yaw: 0 },
    { z: -166, yaw: Math.PI },
    { z: -194, yaw: 0 },
    { z: -202, yaw: Math.PI },
    { z: -230, yaw: 0 },
    { z: -238, yaw: Math.PI },
    { z: -266, yaw: 0 },
    { z: -274, yaw: Math.PI },
    { z: -302, yaw: 0 },
    { z: -310, yaw: Math.PI },
  ];
  for (const row of megaRowSpecs) {
    // 15 cars in West Wing (-242..-116) + 15 cars in East Wing (-82..+44) = 30 cars per row x 10 rows = 300 cars!
    for (let col = 0; col < 15; col++) {
      const wx = -242 + col * 9.0;
      cars.push({
        id: `tcar_${++idx}`,
        x: wx,
        z: row.z,
        yaw: row.yaw,
        color: TEACHER_CAR_PALETTE[(idx * 5 + 3) % TEACHER_CAR_PALETTE.length],
        ownerLabel: `Coche Profesor #${idx}`,
      });
    }
    for (let col = 0; col < 15; col++) {
      const ex = -82 + col * 9.0;
      cars.push({
        id: `tcar_${++idx}`,
        x: ex,
        z: row.z,
        yaw: row.yaw,
        color: TEACHER_CAR_PALETTE[(idx * 7 + 1) % TEACHER_CAR_PALETTE.length],
        ownerLabel: `Coche Profesor #${idx}`,
      });
    }
  }
  return cars; // 360 teachers' parked cars across the 7× Mega Parking Lot!
}

export const PARKED_TEACHER_CARS: ParkedCarSpec[] = buildParkedTeacherCars();

// Solid outdoor collision boxes for driving the Director's Car smoothly across the entire patio & campus
export const CAR_COLLIDERS: CarColliderBox[] = [
  // Main 20-story school tower (never drive inside the building!)
  { minX: -52.4, maxX: 52.4, minZ: -18.4, maxZ: 12.4 },
  // 10x Mega Principal's Office wing
  { minX: -52.4, maxX: -1.6, minZ: -43.9, maxZ: -3.1 },
  // Colossal 10x Giant Patio Gym solid walls (cars drive cleanly around its boulevards!)
  {
    minX: GIANT_GYM.centerX - GIANT_GYM.halfWidth - 0.3,
    maxX: GIANT_GYM.centerX + GIANT_GYM.halfWidth + 0.3,
    minZ: GIANT_GYM.centerZ - GIANT_GYM.halfDepth - 0.3,
    maxZ: GIANT_GYM.centerZ + GIANT_GYM.halfDepth + 0.3,
  },
  // Centro de Misiones del Director solid pavilion (open boulevard around it!)
  {
    minX: MISSION_CENTER.centerX - MISSION_CENTER.halfWidth - 0.6,
    maxX: MISSION_CENTER.centerX + MISSION_CENTER.halfWidth + 0.6,
    minZ: MISSION_CENTER.centerZ - MISSION_CENTER.halfDepth - 0.6,
    maxZ: MISSION_CENTER.centerZ + MISSION_CENTER.halfDepth + 0.6,
  },
  // Pabellón de Espectáculos stage back wall
  {
    minX: SHOW_PAVILION.centerX - SHOW_PAVILION.halfWidth,
    maxX: SHOW_PAVILION.centerX + SHOW_PAVILION.halfWidth,
    minZ: SHOW_PAVILION.centerZ - SHOW_PAVILION.halfDepth,
    maxZ: SHOW_PAVILION.centerZ - SHOW_PAVILION.halfDepth + 6.0,
  },
  // Parked Teacher Car rows — South Forecourt (wide driving aisles + VIP bay completely open!)
  { minX: -48.5, maxX: 48.5, minZ: -124.2, maxZ: -117.8 },
  { minX: -48.5, maxX: 48.5, minZ: -105.2, maxZ: -90.8 },
  { minX: -48.5, maxX: 24.5, minZ: -77.2, maxZ: -70.8 },
  // Parked Teacher Car double-banks — 7× North Mega Deck (leaving 20m central boulevard X in [-112,-86] & wide aisles!)
  { minX: -245.5, maxX: -112.5, minZ: -169.2, maxZ: -154.8 },
  { minX: -85.5, maxX: 47.5, minZ: -169.2, maxZ: -154.8 },
  { minX: -245.5, maxX: -112.5, minZ: -205.2, maxZ: -190.8 },
  { minX: -85.5, maxX: 47.5, minZ: -205.2, maxZ: -190.8 },
  { minX: -245.5, maxX: -112.5, minZ: -241.2, maxZ: -226.8 },
  { minX: -85.5, maxX: 47.5, minZ: -241.2, maxZ: -226.8 },
  { minX: -245.5, maxX: -112.5, minZ: -277.2, maxZ: -262.8 },
  { minX: -85.5, maxX: 47.5, minZ: -277.2, maxZ: -262.8 },
  { minX: -245.5, maxX: -112.5, minZ: -313.2, maxZ: -298.8 },
  { minX: -85.5, maxX: 47.5, minZ: -313.2, maxZ: -298.8 },
  // Amusement Park 7× solid ride cores (South + North sectors)
  { minX: 103, maxX: 121, minZ: -103, maxZ: -89 },
  { minX: 152, maxX: 164, minZ: -104, maxZ: -92 },
  { minX: 90, maxX: 106, minZ: -54, maxZ: -38 },
  { minX: 139, maxX: 157, minZ: -53, maxZ: -35 },
  { minX: 96, maxX: 120, minZ: -21, maxZ: -3 },
  { minX: 174, maxX: 196, minZ: -278, maxZ: -258 },
  { minX: 318, maxX: 332, minZ: -262, maxZ: -248 },
  { minX: 112, maxX: 158, minZ: -232, maxZ: -188 },
  { minX: 454, maxX: 482, minZ: -70, maxZ: -46 },
  // Athletics North Grandstand
  { minX: -206, maxX: -116, minZ: -118, maxZ: -100 },
];

// =========================================================================
// 130 SPORTS COURTS: 50 FOOTBALL (each with mini-grada) + 35 BASKETBALL + 45 TENNIS
// =========================================================================
function buildSportsCourts(): SportsCourt[] {
  const courts: SportsCourt[] = [];

  // 1. 50 FOOTBALL PITCHES (10 columns x 5 rows, Z from 124 to 236)
  // Every pitch is 28m x 18m with a mini-grada along its North sideline!
  let fIdx = 0;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 10; col++) {
      const cx = -207 + col * 46; // -207 .. +207 (plenty of room inside -260..+260)
      const cz = 124 + row * 28; // 124, 152, 180, 208, 236
      courts.push({
        id: `futbol_${fIdx + 1}`,
        name: `Pista de Fútbol ${fIdx + 1}`,
        sport: 'futbol',
        index: fIdx,
        centerX: cx,
        centerZ: cz,
        halfWidth: 14,
        halfDepth: 9,
      });
      fIdx++;
    }
  }

  // 2. 35 BASKETBALL COURTS (3 rows: 12 + 12 + 11 = 35, Z from 270 to 318)
  let bIdx = 0;
  const bRowCounts = [12, 12, 11];
  for (let row = 0; row < 3; row++) {
    const count = bRowCounts[row];
    const spacingX = 38;
    const startX = -((count - 1) * spacingX) / 2;
    const cz = 270 + row * 24;
    for (let col = 0; col < count; col++) {
      courts.push({
        id: `baloncesto_${bIdx + 1}`,
        name: `Pista de Baloncesto ${bIdx + 1}`,
        sport: 'baloncesto',
        index: bIdx,
        centerX: startX + col * spacingX,
        centerZ: cz,
        halfWidth: 11,
        halfDepth: 6.5,
      });
      bIdx++;
    }
  }

  // 3. 45 TENNIS COURTS (3 rows x 15 columns = 45, Z from 352 to 396)
  let tIdx = 0;
  for (let row = 0; row < 3; row++) {
    const cz = 352 + row * 22;
    for (let col = 0; col < 15; col++) {
      const cx = -217 + col * 31; // -217 .. +217
      courts.push({
        id: `tenis_${tIdx + 1}`,
        name: `Pista de Tenis ${tIdx + 1}`,
        sport: 'tenis',
        index: tIdx,
        centerX: cx,
        centerZ: cz,
        halfWidth: 11,
        halfDepth: 5.5,
      });
      tIdx++;
    }
  }

  return courts;
}

export const SPORTS_COURTS: SportsCourt[] = buildSportsCourts();
export const FOOTBALL_COURTS = SPORTS_COURTS.filter((c) => c.sport === 'futbol');
export const BASKETBALL_COURTS = SPORTS_COURTS.filter((c) => c.sport === 'baloncesto');
export const TENNIS_COURTS = SPORTS_COURTS.filter((c) => c.sport === 'tenis');

// Grand Principal's Desk centered at the North head of the 10x Mega Office!
export const PRINCIPAL_DESK_POS = {
  x: -27,
  y: 0,
  z: -34.5,
  seatCamX: -27,
  seatCamY: 1.56,
  seatCamZ: -35.6,
  seatLookX: -27,
  seatLookY: 1.38,
  seatLookZ: -31.8,
  studentStandX: -27,
  studentStandZ: -31.8,
  standUpX: -22.5,
  standUpZ: -32.2,
  standUpYaw: Math.PI, // Facing South (+Z) looking down the grand hall & rows of waiting students!
};

// Rows of waiting seats inside the 10x Mega Principal's Office (6 rows x 6 seats = 36 seats!)
export interface OfficeWaitingSeat {
  x: number;
  z: number;
  row: number;
  col: number;
}

export const OFFICE_WAITING_SEATS: OfficeWaitingSeat[] = (() => {
  const seats: OfficeWaitingSeat[] = [];
  // Two symmetric seating blocks flanking the central red carpet aisle (X = -27)
  // Left block: X = -39, -35.5, -32 | Right block: X = -22, -18.5, -15
  const xs = [-39.5, -35.8, -32.1, -21.9, -18.2, -14.5];
  for (let row = 0; row < 6; row++) {
    const z = -26.5 + row * 3.2; // -26.5 .. -10.5
    for (let col = 0; col < xs.length; col++) {
      seats.push({ x: xs[col], z, row, col });
    }
  }
  return seats;
})();

export interface StairRamp {
  id: string;
  fromFloor: FloorIndex;
  toFloor: FloorIndex;
  side: 'west' | 'east';
  minX: number;
  maxX: number;
  startZ: number;
  endZ: number;
  startY: number;
  endY: number;
}

/**
 * 19 alternating staircases seamlessly connecting ALL 20 floors (0 -> 1 -> ... -> 19)
 */
export const STAIR_RAMPS: StairRamp[] = Array.from({ length: NUM_FLOORS - 1 }, (_, fl) => {
  const isWest = fl % 2 === 0;
  return {
    id: `stair_${fl}_${fl + 1}`,
    fromFloor: fl,
    toFloor: fl + 1,
    side: isWest ? 'west' : 'east',
    minX: isWest ? -8.5 : 5.0,
    maxX: isWest ? -5.0 : 8.5,
    startZ: 2.5,
    endZ: 9.5,
    startY: fl * FLOOR_HEIGHT,
    endY: (fl + 1) * FLOOR_HEIGHT,
  };
});

// =========================================================================
// 156 CLASSROOMS: 1º ESO A..Z, 2º ESO A..Z, 3º ESO A..Z, 4º ESO A..Z, 1º Bach A..Z, 2º Bach A..Z
// Distributed across Floors 0..19 (Floor 0: 4 rooms + Floors 1..19: 8 rooms each = 156 exact!)
// =========================================================================
export interface ClassroomSpec {
  id: string;
  floor: FloorIndex;
  slotIndex: number;
  minX: number;
  maxX: number;
  centerX: number;
  course: string;
  letter: string;
  name: string;
  shortName: string;
  subject: string;
  variant: 'standard' | 'lab' | 'computer' | 'music' | 'library';
  accentColor: string;
}

const COURSE_LEVELS = [
  { label: '1º ESO', accent: '#0284c7', subjects: ['Lengua', 'Matemáticas', 'Ciencias', 'Inglés', 'Geografía'] },
  { label: '2º ESO', accent: '#0d9488', subjects: ['Historia', 'Matemáticas', 'Física y Química', 'Inglés', 'Música'] },
  { label: '3º ESO', accent: '#2563eb', subjects: ['Biología', 'Física y Química', 'Lengua', 'Informática', 'Tecnología'] },
  { label: '4º ESO', accent: '#7c3aed', subjects: ['Filosofía', 'Economía', 'Informática', 'Latín', 'Historia'] },
  { label: '1º Bach', accent: '#c2410c', subjects: ['Matemáticas II', 'Física', 'Literatura', 'Dibujo Técnico', 'Química'] },
  { label: '2º Bach', accent: '#b91c1c', subjects: ['Selectividad Historia', 'Selectividad Lengua', 'Cálculo', 'Biología EBAU', 'Arte'] },
] as const;

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function buildAll156Classrooms(): ClassroomSpec[] {
  const list: ClassroomSpec[] = [];
  let globalIdx = 0;

  for (let cIdx = 0; cIdx < COURSE_LEVELS.length; cIdx++) {
    const lvl = COURSE_LEVELS[cIdx];
    for (let lIdx = 0; lIdx < LETTERS.length; lIdx++) {
      const letter = LETTERS[lIdx];
      let floor: FloorIndex;
      let slotIndex: number;
      let minX: number;

      if (globalIdx < 4) {
        // First 4 classes (1º ESO A..D) on Floor 0 North-East wing X in [-2, 38]
        floor = 0;
        slotIndex = globalIdx;
        minX = -2 + slotIndex * 10;
      } else {
        // Remaining 152 classes across Floors 1..19 (8 per floor, X in [-52, +28])
        const upperIdx = globalIdx - 4;
        floor = 1 + Math.floor(upperIdx / 8);
        slotIndex = upperIdx % 8;
        minX = -52 + slotIndex * 10;
      }

      const maxX = minX + 10;
      const centerX = minX + 5;
      const subject = lvl.subjects[(cIdx * 7 + lIdx) % lvl.subjects.length];
      const variants: ClassroomSpec['variant'][] = ['standard', 'standard', 'standard', 'lab', 'computer', 'music', 'library'];
      const variant = variants[(globalIdx * 3) % variants.length];
      const shortName = `${lvl.label} ${letter}`;

      list.push({
        id: `aula_${cIdx + 1}_${letter.toLowerCase()}`,
        floor,
        slotIndex,
        minX,
        maxX,
        centerX,
        course: lvl.label,
        letter,
        name: `Aula ${shortName} · ${subject}`,
        shortName,
        subject,
        variant,
        accentColor: lvl.accent,
      });
      globalIdx++;
    }
  }
  return list;
}

export const CLASSROOM_SPECS: ClassroomSpec[] = buildAll156Classrooms();

function buildSchoolRooms(): RoomDefinition[] {
  const rooms: RoomDefinition[] = [
    // Mega 10x Principal's Office
    {
      id: 'despacho',
      name: 'Despacho de Dirección (Gran Salón 10×)',
      shortName: 'Despacho',
      floor: 0,
      minX: MEGA_OFFICE_BOUNDS.minX,
      maxX: MEGA_OFFICE_BOUNDS.maxX,
      minZ: MEGA_OFFICE_BOUNDS.minZ,
      maxZ: MEGA_OFFICE_BOUNDS.maxZ,
      spawnX: -27,
      spawnZ: -12,
      spawnYaw: 0,
      accentColor: '#b45309',
      category: 'direccion',
    },
    // Ground Floor Bathroom
    {
      id: 'bano_p0',
      name: 'Baños Planta Baja',
      shortName: 'Baños PB',
      floor: 0,
      minX: 38,
      maxX: 52,
      minZ: -18,
      maxZ: -3.5,
      spawnX: 45,
      spawnZ: -6.5,
      spawnYaw: 0,
      accentColor: '#0284c7',
      category: 'bano',
    },
    {
      id: 'pasillo_pb',
      name: 'Pasillo Planta Baja',
      shortName: 'Pasillo PB',
      floor: 0,
      minX: -52,
      maxX: 52,
      minZ: -3.5,
      maxZ: 3.5,
      spawnX: 0,
      spawnZ: 0,
      spawnYaw: Math.PI,
      accentColor: '#64748b',
      category: 'comun',
    },
    {
      id: 'sala_profes',
      name: 'Sala de Profesores',
      shortName: 'Sala Profes',
      floor: 0,
      minX: -52,
      maxX: -28,
      minZ: 3.5,
      maxZ: 12,
      spawnX: -40,
      spawnZ: 7.5,
      spawnYaw: 0,
      accentColor: '#7c3aed',
      category: 'comun',
    },
    {
      id: 'cafeteria',
      name: 'Cafetería del Instituto',
      shortName: 'Cafetería',
      floor: 0,
      minX: -28,
      maxX: -9.5,
      minZ: 3.5,
      maxZ: 12,
      spawnX: -18,
      spawnZ: 7.5,
      spawnYaw: Math.PI / 2,
      accentColor: '#d97706',
      category: 'comun',
    },
    {
      id: 'vestibulo',
      name: 'Vestíbulo y Escaleras (20 Plantas)',
      shortName: 'Vestíbulo',
      floor: 0,
      minX: -9.5,
      maxX: 9.5,
      minZ: 3.5,
      maxZ: 12,
      spawnX: 0,
      spawnZ: 7.5,
      spawnYaw: Math.PI,
      accentColor: '#475569',
      category: 'escalera',
    },
    {
      id: 'comedor',
      name: 'Comedor Escolar',
      shortName: 'Comedor',
      floor: 0,
      minX: 9.5,
      maxX: 32,
      minZ: 3.5,
      maxZ: 12,
      spawnX: 20,
      spawnZ: 7.5,
      spawnYaw: -Math.PI / 2,
      accentColor: '#ea580c',
      category: 'comun',
    },
    {
      id: 'orientacion',
      name: 'Conserjería y Jefatura de Estudios',
      shortName: 'Jefatura',
      floor: 0,
      minX: 32,
      maxX: 52,
      minZ: 3.5,
      maxZ: 12,
      spawnX: 42,
      spawnZ: 7.5,
      spawnYaw: 0,
      accentColor: '#475569',
      category: 'comun',
    },

    // Outdoor Mega-Campus Featured Landmarks
    {
      id: 'estadio_principal',
      name: MAIN_STADIUM.name,
      shortName: 'Gran Estadio',
      floor: 0,
      minX: MAIN_STADIUM.centerX - MAIN_STADIUM.outerHalfWidth,
      maxX: MAIN_STADIUM.centerX + MAIN_STADIUM.outerHalfWidth,
      minZ: MAIN_STADIUM.centerZ - MAIN_STADIUM.outerHalfDepth,
      maxZ: MAIN_STADIUM.centerZ + MAIN_STADIUM.outerHalfDepth,
      spawnX: 0,
      spawnZ: 42.4,
      spawnYaw: Math.PI,
      accentColor: '#15803d',
      category: 'estadio',
    },
    // Central 20-Floor Walk-In Elevator (Planta Baja entry)
    {
      id: 'ascensor_central',
      name: 'Ascensor Central (PB – 19ª Planta)',
      shortName: 'Ascensor (20P)',
      floor: 0,
      minX: ELEVATOR_SHAFT.minX,
      maxX: ELEVATOR_SHAFT.maxX,
      minZ: ELEVATOR_SHAFT.minZ,
      maxZ: ELEVATOR_SHAFT.maxZ,
      spawnX: ELEVATOR_SHAFT.standX,
      spawnZ: ELEVATOR_SHAFT.standZ,
      spawnYaw: 0,
      accentColor: '#eab308',
      category: 'ascensor',
    },
    {
      id: 'pabellon_espectaculos',
      name: SHOW_PAVILION.name,
      shortName: 'Pabellón Shows',
      floor: 0,
      minX: SHOW_PAVILION.centerX - SHOW_PAVILION.halfWidth,
      maxX: SHOW_PAVILION.centerX + SHOW_PAVILION.halfWidth,
      minZ: SHOW_PAVILION.centerZ - SHOW_PAVILION.halfDepth,
      maxZ: SHOW_PAVILION.centerZ + SHOW_PAVILION.halfDepth,
      spawnX: SHOW_PAVILION.centerX,
      spawnZ: SHOW_PAVILION.centerZ + 17,
      spawnYaw: 0, // Looking straight North toward the illuminated concert stage!
      accentColor: '#db2777',
      category: 'pabellon',
    },
    {
      id: 'gimnasio_gigante',
      name: GIANT_GYM.name,
      shortName: 'Gimnasio 10×',
      floor: 0,
      minX: GIANT_GYM.centerX - GIANT_GYM.halfWidth,
      maxX: GIANT_GYM.centerX + GIANT_GYM.halfWidth,
      minZ: GIANT_GYM.centerZ - GIANT_GYM.halfDepth,
      maxZ: GIANT_GYM.centerZ + GIANT_GYM.halfDepth,
      spawnX: GIANT_GYM.centerX,
      spawnZ: GIANT_GYM.centerZ - GIANT_GYM.halfDepth + 10,
      spawnYaw: Math.PI, // Facing South (+Z) looking across the colossal 180m x 140m 10× gym!
      accentColor: '#f97316',
      category: 'gimnasio',
    },
    {
      id: 'centro_misiones',
      name: MISSION_CENTER.name,
      shortName: MISSION_CENTER.shortName,
      floor: 0,
      minX: MISSION_CENTER.plazaMinX,
      maxX: MISSION_CENTER.plazaMaxX,
      minZ: MISSION_CENTER.plazaMinZ,
      maxZ: MISSION_CENTER.plazaMaxZ,
      spawnX: MISSION_CENTER.centerX,
      spawnZ: 176.0,
      spawnYaw: Math.PI, // Facing South (+Z) framing the entire Centro de Misiones facade & rooftop marquee!
      accentColor: '#d4a359',
      category: 'misiones',
    },
    {
      id: 'piscina_olimpica',
      name: OLYMPIC_POOL.name,
      shortName: 'Piscina Olímpica',
      floor: 0,
      minX: OLYMPIC_POOL.centerX - OLYMPIC_POOL.outerHalfWidth,
      maxX: OLYMPIC_POOL.centerX + OLYMPIC_POOL.outerHalfWidth,
      minZ: OLYMPIC_POOL.centerZ - OLYMPIC_POOL.outerHalfDepth,
      maxZ: OLYMPIC_POOL.centerZ + OLYMPIC_POOL.outerHalfDepth,
      spawnX: OLYMPIC_POOL.centerX - 27,
      spawnZ: OLYMPIC_POOL.centerZ + 14.5,
      spawnYaw: -Math.PI * 0.34, // Looking diagonally across the 8-lane pool up at the IMMENSE 8-tier grandstand!
      accentColor: '#0284c7',
      category: 'piscina',
    },
    {
      id: 'complejo_piscinas',
      name: 'Complejo Acuático · 7 Piscinas',
      shortName: '7 Piscinas',
      floor: 0,
      minX: -252,
      maxX: -140,
      minZ: 18,
      maxZ: 106,
      spawnX: -194,
      spawnZ: 47,
      spawnYaw: Math.PI, // Facing South across the shimmering 7 swimming pools!
      accentColor: '#0ea5e9',
      category: 'piscina',
    },
    {
      id: 'patio_futbol',
      name: 'Zona Fútbol · 50 Pistas con Mini-Gradas',
      shortName: 'Fútbol (×50)',
      floor: 0,
      minX: -260,
      maxX: 260,
      minZ: 108,
      maxZ: 256,
      spawnX: -23,
      spawnZ: 134.8,
      spawnYaw: 0,
      accentColor: '#16a34a',
      category: 'patio',
    },
    {
      id: 'patio_baloncesto',
      name: 'Zona Baloncesto · 35 Pistas',
      shortName: 'Baloncesto (×35)',
      floor: 0,
      minX: -260,
      maxX: 260,
      minZ: 256,
      maxZ: 336,
      spawnX: -19,
      spawnZ: 258,
      spawnYaw: Math.PI,
      accentColor: '#ea580c',
      category: 'patio',
    },
    {
      id: 'patio_tenis',
      name: 'Zona Tenis · 45 Pistas de Tierra Batida',
      shortName: 'Tenis (×45)',
      floor: 0,
      minX: -260,
      maxX: 260,
      minZ: 336,
      maxZ: 420,
      spawnX: 0,
      spawnZ: 339,
      spawnYaw: Math.PI,
      accentColor: '#c2410c',
      category: 'patio',
    },
    // Giant Amusement Park 7× (Right Flank of Institute)
    {
      id: 'parque_atracciones',
      name: AMUSEMENT_PARK.name,
      shortName: 'Parque 7×',
      floor: 0,
      minX: AMUSEMENT_PARK.minX,
      maxX: AMUSEMENT_PARK.maxX,
      minZ: AMUSEMENT_PARK.minZ,
      maxZ: AMUSEMENT_PARK.maxZ,
      spawnX: 134,
      spawnZ: 4,
      spawnYaw: -0.25, // Looking North-East across the 7× Mega Amusement Park!
      accentColor: '#e11d48',
      category: 'atracciones',
    },
    // Olympic Athletics Track & Field (Left Flank of Institute)
    {
      id: 'pista_atletismo',
      name: ATHLETICS_TRACK.name,
      shortName: 'Pista Atletismo',
      floor: 0,
      minX: ATHLETICS_TRACK.minX,
      maxX: ATHLETICS_TRACK.maxX,
      minZ: ATHLETICS_TRACK.minZ,
      maxZ: ATHLETICS_TRACK.maxZ,
      spawnX: -161,
      spawnZ: -12,
      spawnYaw: 0, // Looking straight North across the 8-lane red oval track, infield, runners & covered grandstand!
      accentColor: '#dc2626',
      category: 'atletismo',
    },
    // Mega Teachers' Parking Lot 7× & Principal's Drivable VIP Car
    {
      id: 'parking_profesores',
      name: TEACHER_PARKING.name,
      shortName: 'Parking 7× y Coche',
      floor: 0,
      minX: TEACHER_PARKING.minX,
      maxX: TEACHER_PARKING.maxX,
      minZ: TEACHER_PARKING.minZ,
      maxZ: TEACHER_PARKING.maxZ,
      spawnX: 43.2,
      spawnZ: -56.4,
      spawnYaw: 0.62, // Looking North-West across the gleaming Principal's VIP Car AND 360 parked teachers' cars!
      accentColor: '#f59e0b',
      category: 'parking',
    },
  ];

  // Add all 156 Classrooms (1º ESO A..Z through 2º Bach A..Z)
  for (const spec of CLASSROOM_SPECS) {
    rooms.push({
      id: spec.id,
      name: spec.name,
      shortName: spec.shortName,
      floor: spec.floor,
      minX: spec.minX,
      maxX: spec.maxX,
      minZ: -18,
      maxZ: -3.5,
      spawnX: spec.centerX,
      spawnZ: -5.4,
      spawnYaw: 0,
      accentColor: spec.accentColor,
      category: 'aula',
    });
  }

  // Add Bathrooms, Corridors & Panoramic Galleries for Floors 1..19
  for (let fl = 1; fl < NUM_FLOORS; fl++) {
    rooms.push({
      id: `bano_p${fl}`,
      name: `Baños ${fl}ª Planta`,
      shortName: `Baños ${fl}ª`,
      floor: fl,
      minX: 28,
      maxX: 52,
      minZ: -18,
      maxZ: -3.5,
      spawnX: 40,
      spawnZ: -6.5,
      spawnYaw: 0,
      accentColor: '#0284c7',
      category: 'bano',
    });
    rooms.push({
      id: `pasillo_p${fl}`,
      name: `Pasillo ${fl}ª Planta`,
      shortName: `Pasillo ${fl}ª`,
      floor: fl,
      minX: -52,
      maxX: 52,
      minZ: -3.5,
      maxZ: 3.5,
      spawnX: 0,
      spawnZ: 0,
      spawnYaw: fl % 2 === 0 ? -Math.PI / 2 : Math.PI / 2,
      accentColor: '#64748b',
      category: 'comun',
    });
    rooms.push({
      id: `galeria_p${fl}`,
      name: fl === NUM_FLOORS - 1 ? 'Mirador Panorámico 19ª Planta (Ático)' : `Galería Mirador ${fl}ª Planta`,
      shortName: `Mirador ${fl}ª`,
      floor: fl,
      minX: -52,
      maxX: 52,
      minZ: 3.5,
      maxZ: 12,
      spawnX: 0,
      spawnZ: 8.5,
      spawnYaw: Math.PI,
      accentColor: '#475569',
      category: 'escalera',
    });
  }

  return rooms;
}

export const SCHOOL_ROOMS: RoomDefinition[] = buildSchoolRooms();

function makeHorizontalWallWithDoor(
  floor: FloorIndex,
  x1: number,
  x2: number,
  z: number,
  doorCenterX: number,
  doorWidth: number,
  thickness = 0.36,
): WallSegment[] {
  const halfT = thickness / 2;
  const halfD = doorWidth / 2;
  const segs: WallSegment[] = [];
  if (doorCenterX - halfD > x1 + 0.1) {
    segs.push({ floor, minX: x1, maxX: doorCenterX - halfD, minZ: z - halfT, maxZ: z + halfT });
  }
  if (doorCenterX + halfD < x2 - 0.1) {
    segs.push({ floor, minX: doorCenterX + halfD, maxX: x2, minZ: z - halfT, maxZ: z + halfT });
  }
  return segs;
}

function buildWallSegments(): WallSegment[] {
  const walls: WallSegment[] = [];
  const halfT = 0.18;

  for (const floor of ALL_FLOORS) {
    if (floor === 0) {
      // Mega 10x Principal Office outer perimeter: X in [-52, -2], Z in [-43.5, -3.5]
      walls.push({ floor: 0, minX: -52 - halfT, maxX: -2 + halfT, minZ: -43.5 - halfT, maxZ: -43.5 + halfT });
      walls.push({ floor: 0, minX: -52 - halfT, maxX: -52 + halfT, minZ: -43.5, maxZ: 12 });
      walls.push({ floor: 0, minX: -2 - halfT, maxX: -2 + halfT, minZ: -43.5, maxZ: -3.5 });
      // Grand double doors into Mega Office centered at X = -27
      walls.push(...makeHorizontalWallWithDoor(0, -52, -2, -3.5, -27, 5.4));

      // Floor 0 North-East wing (4 classrooms + Baños PB): X in [-2, 52], Z in [-18, -3.5]
      walls.push({ floor: 0, minX: -2, maxX: 52 + halfT, minZ: -18 - halfT, maxZ: -18 + halfT });
      walls.push({ floor: 0, minX: 52 - halfT, maxX: 52 + halfT, minZ: -18, maxZ: 12 });
      for (const px of [8, 18, 28, 38]) {
        walls.push({ floor: 0, minX: px - halfT, maxX: px + halfT, minZ: -18, maxZ: -3.5 });
      }
      // Doorways for 4 Floor-0 classrooms + Baños PB
      for (const cx of [3, 13, 23, 33]) {
        walls.push(...makeHorizontalWallWithDoor(0, cx - 5, cx + 5, -3.5, cx, 3.0));
      }
      walls.push(...makeHorizontalWallWithDoor(0, 38, 52, -3.5, 45, 3.2));

      // Floor 0 South Wing partitions (Sala Profes, Cafetería, Vestíbulo, Comedor, Jefatura)
      for (const sx of [-28, -9.5, 9.5, 32]) {
        walls.push({ floor: 0, minX: sx - halfT, maxX: sx + halfT, minZ: 3.5, maxZ: 12 });
      }
      walls.push(...makeHorizontalWallWithDoor(0, -52, -28, 3.5, -40, 4.0));
      walls.push(...makeHorizontalWallWithDoor(0, -28, -9.5, 3.5, -18, 4.2));
      walls.push(...makeHorizontalWallWithDoor(0, 9.5, 32, 3.5, 20, 4.2));
      walls.push(...makeHorizontalWallWithDoor(0, 32, 52, 3.5, 42, 4.0));

      // South facade exits to Giant Sports Campus
      walls.push({ floor: 0, minX: -52, maxX: -28, minZ: 12 - halfT, maxZ: 12 + halfT });
      walls.push(...makeHorizontalWallWithDoor(0, -28, -9.5, 12, -18, 3.6));
      walls.push(...makeHorizontalWallWithDoor(0, -9.5, 9.5, 12, 0, 8.0));
      walls.push({ floor: 0, minX: 9.5, maxX: 52, minZ: 12 - halfT, maxZ: 12 + halfT });

      // Stair 0->1 side rails (West bay)
      walls.push({ floor: 0, minX: -8.65, maxX: -8.45, minZ: 2.7, maxZ: 9.5 });
      walls.push({ floor: 0, minX: -5.05, maxX: -4.85, minZ: 2.7, maxZ: 9.5 });
    } else {
      // Upper Floors 1..19 outer walls
      walls.push({ floor, minX: -52 - halfT, maxX: 52 + halfT, minZ: -18 - halfT, maxZ: -18 + halfT });
      walls.push({ floor, minX: -52 - halfT, maxX: -52 + halfT, minZ: -18, maxZ: 12 });
      walls.push({ floor, minX: 52 - halfT, maxX: 52 + halfT, minZ: -18, maxZ: 12 });
      walls.push({ floor, minX: -52 - halfT, maxX: 52 + halfT, minZ: 12 - halfT, maxZ: 12 + halfT });

      // 8 Classrooms ([-52..+28], 10m each) + Baños ([28..52]) partition walls
      for (let i = 1; i <= 8; i++) {
        const px = -52 + i * 10; // -42, -32, -22, -12, -2, +8, +18, +28
        walls.push({ floor, minX: px - halfT, maxX: px + halfT, minZ: -18, maxZ: -3.5 });
      }
      // Doorways for all 8 classrooms + Baños on this floor
      for (let slot = 0; slot < 8; slot++) {
        const x1 = -52 + slot * 10;
        walls.push(...makeHorizontalWallWithDoor(floor, x1, x1 + 10, -3.5, x1 + 5, 3.0));
      }
      walls.push(...makeHorizontalWallWithDoor(floor, 28, 52, -3.5, 40, 3.4));

      // AUTHENTIC 90° TURNING SCHOOL CORRIDORS (Pasillos con Giros en Esquina!) on EVERY Upper Floor 1..19:
      // West 90° Turning Wing: Central Lobby -> turn South at X=-22 -> South-West Gallery -> turn North at X=-48.5 -> West Classrooms!
      walls.push({ floor, minX: -22.0 - halfT, maxX: -22.0 + halfT, minZ: -3.5, maxZ: 6.8 }); // Cross-corridor turn wall
      walls.push({ floor, minX: -45.5, maxX: -22.0, minZ: 3.5 - halfT, maxZ: 3.5 + halfT }); // West Department North wall
      walls.push({ floor, minX: -45.5, maxX: -22.0, minZ: 6.8 - halfT, maxZ: 6.8 + halfT }); // West Department South wall
      walls.push({ floor, minX: -45.5 - halfT, maxX: -45.5 + halfT, minZ: 3.5, maxZ: 6.8 }); // West Department West corner wall
      // West-Central connector divider (frames the 90° South connector hallway between X=-22 and X=-15.5)
      walls.push({ floor, minX: -15.5 - halfT, maxX: -15.5 + halfT, minZ: 3.5, maxZ: 9.2 });
      walls.push({ floor, minX: -15.5, maxX: -9.8, minZ: 3.5 - halfT, maxZ: 3.5 + halfT });
      walls.push({ floor, minX: -9.8 - halfT, maxX: -9.8 + halfT, minZ: 3.5, maxZ: 9.2 });
      walls.push({ floor, minX: -15.5, maxX: -9.8, minZ: 9.2 - halfT, maxZ: 9.2 + halfT });

      // East 90° Turning Wing: Central Lobby -> turn South at X=+18 -> South-East Gallery -> turn North at X=+48.5 -> East Classrooms & Baños!
      walls.push({ floor, minX: 18.0 - halfT, maxX: 18.0 + halfT, minZ: -3.5, maxZ: 6.8 }); // Cross-corridor turn wall
      walls.push({ floor, minX: 18.0, maxX: 45.5, minZ: 3.5 - halfT, maxZ: 3.5 + halfT }); // East Department North wall
      walls.push({ floor, minX: 18.0, maxX: 45.5, minZ: 6.8 - halfT, maxZ: 6.8 + halfT }); // East Department South wall
      walls.push({ floor, minX: 45.5 - halfT, maxX: 45.5 + halfT, minZ: 3.5, maxZ: 6.8 }); // East Department East corner wall
      // East-Central connector divider (frames the 90° South connector hallway between X=+12.6 and X=+18.0)
      walls.push({ floor, minX: 12.6 - halfT, maxX: 12.6 + halfT, minZ: 3.5, maxZ: 9.2 });
      walls.push({ floor, minX: 9.8, maxX: 12.6, minZ: 3.5 - halfT, maxZ: 3.5 + halfT });
      walls.push({ floor, minX: 9.8 - halfT, maxX: 9.8 + halfT, minZ: 3.5, maxZ: 9.2 });
      walls.push({ floor, minX: 9.8, maxX: 12.6, minZ: 9.2 - halfT, maxZ: 9.2 + halfT });

      // Guard rails for arriving stair
      const arriving = STAIR_RAMPS.find((s) => s.toFloor === floor);
      if (arriving) {
        walls.push({ floor, minX: arriving.minX - 0.15, maxX: arriving.minX + 0.05, minZ: 2.5, maxZ: 9.4 });
        walls.push({ floor, minX: arriving.maxX - 0.05, maxX: arriving.maxX + 0.15, minZ: 2.5, maxZ: 9.4 });
        walls.push({ floor, minX: arriving.minX - 0.15, maxX: arriving.maxX + 0.15, minZ: 2.35, maxZ: 2.55 });
      }
      const departing = STAIR_RAMPS.find((s) => s.fromFloor === floor);
      if (departing) {
        walls.push({ floor, minX: departing.minX - 0.15, maxX: departing.minX + 0.05, minZ: 2.7, maxZ: 9.5 });
        walls.push({ floor, minX: departing.maxX - 0.05, maxX: departing.maxX + 0.15, minZ: 2.7, maxZ: 9.5 });
      }
    }

    // 3 solid shaft walls for the 20-Floor Walk-In Elevator (West, East, South — open North facing corridor!)
    walls.push({ floor, minX: ELEVATOR_SHAFT.minX - 0.12, maxX: ELEVATOR_SHAFT.minX + 0.12, minZ: ELEVATOR_SHAFT.minZ, maxZ: ELEVATOR_SHAFT.maxZ });
    walls.push({ floor, minX: ELEVATOR_SHAFT.maxX - 0.12, maxX: ELEVATOR_SHAFT.maxX + 0.12, minZ: ELEVATOR_SHAFT.minZ, maxZ: ELEVATOR_SHAFT.maxZ });
    walls.push({ floor, minX: ELEVATOR_SHAFT.minX - 0.12, maxX: ELEVATOR_SHAFT.maxX + 0.12, minZ: ELEVATOR_SHAFT.maxZ - 0.12, maxZ: ELEVATOR_SHAFT.maxZ + 0.12 });
  }

  // Colossal 10× Giant Patio Gym Cubicle perimeter glass walls (wide 16m open portals on North, South & West!)
  const gMinX = GIANT_GYM.centerX - GIANT_GYM.halfWidth;
  const gMaxX = GIANT_GYM.centerX + GIANT_GYM.halfWidth;
  const gMinZ = GIANT_GYM.centerZ - GIANT_GYM.halfDepth;
  const gMaxZ = GIANT_GYM.centerZ + GIANT_GYM.halfDepth;
  // West wall with 16m portal facing the Olympic Pool & Stadium!
  walls.push({ floor: 0, minX: gMinX - halfT, maxX: gMinX + halfT, minZ: gMinZ, maxZ: GIANT_GYM.centerZ - 8 });
  walls.push({ floor: 0, minX: gMinX - halfT, maxX: gMinX + halfT, minZ: GIANT_GYM.centerZ + 8, maxZ: gMaxZ });
  // Solid East wall
  walls.push({ floor: 0, minX: gMaxX - halfT, maxX: gMaxX + halfT, minZ: gMinZ, maxZ: gMaxZ });
  walls.push(...makeHorizontalWallWithDoor(0, gMinX, gMaxX, gMinZ, GIANT_GYM.centerX, 16.0));
  walls.push(...makeHorizontalWallWithDoor(0, gMinX, gMaxX, gMaxZ, GIANT_GYM.centerX, 16.0));

  // Centro de Misiones del Director perimeter walls (10m open North portal facing Gym 10× + 6m South doorway!)
  const mMinX = MISSION_CENTER.centerX - MISSION_CENTER.halfWidth;
  const mMaxX = MISSION_CENTER.centerX + MISSION_CENTER.halfWidth;
  const mMinZ = MISSION_CENTER.centerZ - MISSION_CENTER.halfDepth;
  const mMaxZ = MISSION_CENTER.centerZ + MISSION_CENTER.halfDepth;
  walls.push({ floor: 0, minX: mMinX - halfT, maxX: mMinX + halfT, minZ: mMinZ, maxZ: mMaxZ });
  walls.push({ floor: 0, minX: mMaxX - halfT, maxX: mMaxX + halfT, minZ: mMinZ, maxZ: mMaxZ });
  walls.push(...makeHorizontalWallWithDoor(0, mMinX, mMaxX, mMinZ, MISSION_CENTER.centerX, 10.0));
  walls.push(...makeHorizontalWallWithDoor(0, mMinX, mMaxX, mMaxZ, MISSION_CENTER.centerX, 6.0));
  // Command Desk solid collider inside Mission Center
  walls.push({
    floor: 0,
    minX: MISSION_CENTER.terminalPos.x - 3.1,
    maxX: MISSION_CENTER.terminalPos.x + 3.1,
    minZ: MISSION_CENTER.terminalPos.z - 0.72,
    maxZ: MISSION_CENTER.terminalPos.z + 0.72,
  });

  // Full Outdoor Campus perimeter fence colliders (Floor 0: X in [-264, 550], Z in [-372, 425])
  walls.push({ floor: 0, minX: CAMPUS_OUTDOOR_BOUNDS.minX - halfT, maxX: CAMPUS_OUTDOOR_BOUNDS.minX + halfT, minZ: CAMPUS_OUTDOOR_BOUNDS.minZ, maxZ: CAMPUS_OUTDOOR_BOUNDS.maxZ });
  walls.push({ floor: 0, minX: CAMPUS_OUTDOOR_BOUNDS.maxX - halfT, maxX: CAMPUS_OUTDOOR_BOUNDS.maxX + halfT, minZ: CAMPUS_OUTDOOR_BOUNDS.minZ, maxZ: CAMPUS_OUTDOOR_BOUNDS.maxZ });
  walls.push({ floor: 0, minX: CAMPUS_OUTDOOR_BOUNDS.minX, maxX: CAMPUS_OUTDOOR_BOUNDS.maxX, minZ: CAMPUS_OUTDOOR_BOUNDS.maxZ - halfT, maxZ: CAMPUS_OUTDOOR_BOUNDS.maxZ + halfT });
  walls.push({ floor: 0, minX: CAMPUS_OUTDOOR_BOUNDS.minX, maxX: CAMPUS_OUTDOOR_BOUNDS.maxX, minZ: CAMPUS_OUTDOOR_BOUNDS.minZ - halfT, maxZ: CAMPUS_OUTDOOR_BOUNDS.minZ + halfT });

  // Principal's grand desk solid collider
  walls.push({
    floor: 0,
    minX: PRINCIPAL_DESK_POS.x - 1.9,
    maxX: PRINCIPAL_DESK_POS.x + 1.9,
    minZ: PRINCIPAL_DESK_POS.z - 0.7,
    maxZ: PRINCIPAL_DESK_POS.z + 0.7,
  });

  // Cafeteria counter collider
  walls.push({
    floor: 0,
    minX: -27.2,
    maxX: -23.4,
    minZ: 4.6,
    maxZ: 10.6,
  });

  return walls;
}

export const WALL_SEGMENTS: WallSegment[] = buildWallSegments();

// Pre-index wall segments by floor for instant O(floor_walls) collision resolution!
const WALLS_BY_FLOOR: Map<number, WallSegment[]> = new Map();
for (const w of WALL_SEGMENTS) {
  const arr = WALLS_BY_FLOOR.get(w.floor);
  if (arr) arr.push(w);
  else WALLS_BY_FLOOR.set(w.floor, [w]);
}

export function computeGroundHeight(x: number, z: number, currentY: number): {
  y: number;
  floor: FloorIndex;
  onStair: boolean;
  stairId: string | null;
} {
  for (const ramp of STAIR_RAMPS) {
    if (
      x >= ramp.minX &&
      x <= ramp.maxX &&
      z >= ramp.startZ &&
      z <= ramp.endZ &&
      currentY >= ramp.startY - 1.25 &&
      currentY <= ramp.endY + 1.25
    ) {
      const t = Math.max(0, Math.min(1, (z - ramp.startZ) / (ramp.endZ - ramp.startZ)));
      const y = ramp.startY + t * (ramp.endY - ramp.startY);
      const midY = (ramp.startY + ramp.endY) * 0.5;
      const floor: FloorIndex = y >= midY ? ramp.toFloor : ramp.fromFloor;
      return { y, floor, onStair: true, stairId: ramp.id };
    }
  }

  const nearestFloor = Math.max(
    0,
    Math.min(NUM_FLOORS - 1, Math.round(currentY / FLOOR_HEIGHT)),
  );
  return {
    y: nearestFloor * FLOOR_HEIGHT,
    floor: nearestFloor,
    onStair: false,
    stairId: null,
  };
}

export function resolvePlayerMovement(
  prevX: number,
  prevY: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
  radius = PLAYER_RADIUS,
): { x: number; y: number; z: number; floor: FloorIndex } {
  const groundBefore = computeGroundHeight(prevX, prevZ, prevY);
  let x = nextX;
  let z = nextZ;
  const floorWalls = WALLS_BY_FLOOR.get(groundBefore.floor) ?? [];

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < floorWalls.length; i++) {
      const wall = floorWalls[i];
      if (groundBefore.onStair && wall.minZ >= 2.3 && wall.maxZ <= 2.6) {
        if (x >= wall.minX - 0.5 && x <= wall.maxX + 0.5) continue;
      }

      const closestX = Math.max(wall.minX, Math.min(x, wall.maxX));
      const closestZ = Math.max(wall.minZ, Math.min(z, wall.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          const penLeft = Math.abs(x - wall.minX);
          const penRight = Math.abs(wall.maxX - x);
          const penTop = Math.abs(z - wall.minZ);
          const penBottom = Math.abs(wall.maxZ - z);
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) x = wall.minX - radius;
          else if (minPen === penRight) x = wall.maxX + radius;
          else if (minPen === penTop) z = wall.minZ - radius;
          else z = wall.maxZ + radius;
        }
      }
    }
  }

  const groundAfter = computeGroundHeight(x, z, prevY);
  return { x, y: groundAfter.y, z, floor: groundAfter.floor };
}

// Pre-index rooms by ID and by floor for instant O(1) / O(floor_rooms) spatial queries!
const ROOMS_BY_ID: Map<string, RoomDefinition> = new Map();
const ROOMS_BY_FLOOR: Map<number, RoomDefinition[]> = new Map();
for (let i = 0; i < SCHOOL_ROOMS.length; i++) {
  const r = SCHOOL_ROOMS[i];
  ROOMS_BY_ID.set(r.id, r);
  const arr = ROOMS_BY_FLOOR.get(r.floor);
  if (arr) arr.push(r);
  else ROOMS_BY_FLOOR.set(r.floor, [r]);
}

// Precomputed tight bounding boxes for quick early-out in getLocationAt
let POOLS_MIN_X = Infinity, POOLS_MAX_X = -Infinity, POOLS_MIN_Z = Infinity, POOLS_MAX_Z = -Infinity;
for (let i = 0; i < SWIMMING_POOLS.length; i++) {
  const p = SWIMMING_POOLS[i];
  POOLS_MIN_X = Math.min(POOLS_MIN_X, p.centerX - p.halfWidth - 4.5);
  POOLS_MAX_X = Math.max(POOLS_MAX_X, p.centerX + p.halfWidth + 4.5);
  POOLS_MIN_Z = Math.min(POOLS_MIN_Z, p.centerZ - p.halfDepth - 4.5);
  POOLS_MAX_Z = Math.max(POOLS_MAX_Z, p.centerZ + p.halfDepth + 4.5);
}
let COURTS_MIN_X = Infinity, COURTS_MAX_X = -Infinity, COURTS_MIN_Z = Infinity, COURTS_MAX_Z = -Infinity;
for (let i = 0; i < SPORTS_COURTS.length; i++) {
  const c = SPORTS_COURTS[i];
  COURTS_MIN_X = Math.min(COURTS_MIN_X, c.centerX - c.halfWidth - 2.5);
  COURTS_MAX_X = Math.max(COURTS_MAX_X, c.centerX + c.halfWidth + 2.5);
  COURTS_MIN_Z = Math.min(COURTS_MIN_Z, c.centerZ - c.halfDepth - 3.5);
  COURTS_MAX_Z = Math.max(COURTS_MAX_Z, c.centerZ + c.halfDepth + 3.5);
}

export function getLocationAt(x: number, y: number, z: number): {
  room: RoomDefinition | null;
  roomName: string;
  floor: FloorIndex;
  floorLabel: string;
} {
  const floor = Math.max(0, Math.min(NUM_FLOORS - 1, Math.round(y / FLOOR_HEIGHT)));

  // Check inside Central 20-Floor Elevator on ANY floor
  if (
    x >= ELEVATOR_SHAFT.minX &&
    x <= ELEVATOR_SHAFT.maxX &&
    z >= ELEVATOR_SHAFT.minZ &&
    z <= ELEVATOR_SHAFT.maxZ
  ) {
    return {
      room: ROOMS_BY_ID.get('ascensor_central') ?? null,
      roomName: `Ascensor Central (${floor === 0 ? 'Planta Baja' : `${floor}ª Planta`})`,
      floor,
      floorLabel: floor === 0 ? 'Planta Baja' : `${floor}ª Planta`,
    };
  }

  // Check Right Flank: Giant Amusement Park, Left Flank: Athletics Track, North: Teachers' Parking Lot!
  if (floor === 0) {
    if (
      x >= AMUSEMENT_PARK.minX &&
      x <= AMUSEMENT_PARK.maxX &&
      z >= AMUSEMENT_PARK.minZ &&
      z <= AMUSEMENT_PARK.maxZ
    ) {
      return {
        room: ROOMS_BY_ID.get('parque_atracciones') ?? null,
        roomName: AMUSEMENT_PARK.name,
        floor: 0,
        floorLabel: 'Parque de Atracciones',
      };
    }
    if (
      x >= ATHLETICS_TRACK.minX &&
      x <= ATHLETICS_TRACK.maxX &&
      z >= ATHLETICS_TRACK.minZ &&
      z <= ATHLETICS_TRACK.maxZ
    ) {
      return {
        room: ROOMS_BY_ID.get('pista_atletismo') ?? null,
        roomName: ATHLETICS_TRACK.name,
        floor: 0,
        floorLabel: 'Pista de Atletismo',
      };
    }
    const inNorthMegaParking =
      x >= TEACHER_PARKING.minX - 6 &&
      x <= TEACHER_PARKING.maxX + 12 &&
      z >= TEACHER_PARKING.minZ - 6 &&
      z <= TEACHER_PARKING.northDeckMaxZ + 6;
    const inSouthParkingForecourt =
      x >= -64 &&
      x <= 66 &&
      z >= TEACHER_PARKING.northDeckMaxZ &&
      z <= -43.5;
    if (inNorthMegaParking || inSouthParkingForecourt) {
      return {
        room: ROOMS_BY_ID.get('parking_profesores') ?? null,
        roomName: TEACHER_PARKING.name,
        floor: 0,
        floorLabel: 'Parking Profesores 7×',
      };
    }
    if ((x > 52 && x < 68 && z > -45 && z <= 12) || (x < -52 && x > -68 && z > -45 && z <= 12)) {
      return {
        room: null,
        roomName: x > 0 ? 'Avenida Este · Acceso Parque y Parking' : 'Avenida Oeste · Acceso Atletismo y Parking',
        floor: 0,
        floorLabel: 'Avenida del Campus',
      };
    }
  }

  if (floor === 0 && z > 12) {
    // Check Gran Estadio Principal
    if (
      Math.abs(x - MAIN_STADIUM.centerX) <= MAIN_STADIUM.outerHalfWidth &&
      Math.abs(z - MAIN_STADIUM.centerZ) <= MAIN_STADIUM.outerHalfDepth
    ) {
      return {
        room: ROOMS_BY_ID.get('estadio_principal') ?? null,
        roomName: MAIN_STADIUM.name,
        floor: 0,
        floorLabel: 'Gran Estadio',
      };
    }
    // Check Pabellón de Espectáculos
    if (
      Math.abs(x - SHOW_PAVILION.centerX) <= SHOW_PAVILION.halfWidth &&
      Math.abs(z - SHOW_PAVILION.centerZ) <= SHOW_PAVILION.halfDepth
    ) {
      return {
        room: ROOMS_BY_ID.get('pabellon_espectaculos') ?? null,
        roomName: SHOW_PAVILION.name,
        floor: 0,
        floorLabel: 'Pabellón Shows',
      };
    }
    // Check Giant Patio Gym Cubicle
    if (
      Math.abs(x - GIANT_GYM.centerX) <= GIANT_GYM.halfWidth &&
      Math.abs(z - GIANT_GYM.centerZ) <= GIANT_GYM.halfDepth
    ) {
      return {
        room: ROOMS_BY_ID.get('gimnasio_gigante') ?? null,
        roomName: GIANT_GYM.name,
        floor: 0,
        floorLabel: 'Gimnasio Gigante',
      };
    }
    // Check Olympic Competition Pool & Immense Grandstand
    if (
      Math.abs(x - OLYMPIC_POOL.centerX) <= OLYMPIC_POOL.outerHalfWidth &&
      Math.abs(z - OLYMPIC_POOL.centerZ) <= OLYMPIC_POOL.outerHalfDepth
    ) {
      return {
        room: ROOMS_BY_ID.get('piscina_olimpica') ?? null,
        roomName: OLYMPIC_POOL.name,
        floor: 0,
        floorLabel: 'Piscina Olímpica',
      };
    }
    // Check 7 Swimming Pools (with fast bounding-box early-out!)
    if (x >= POOLS_MIN_X && x <= POOLS_MAX_X && z >= POOLS_MIN_Z && z <= POOLS_MAX_Z) {
      for (let i = 0; i < SWIMMING_POOLS.length; i++) {
        const pool = SWIMMING_POOLS[i];
        if (
          Math.abs(x - pool.centerX) <= pool.halfWidth + 4.5 &&
          Math.abs(z - pool.centerZ) <= pool.halfDepth + 4.5
        ) {
          return {
            room: ROOMS_BY_ID.get('complejo_piscinas') ?? null,
            roomName: pool.name,
            floor: 0,
            floorLabel: 'Complejo 7 Piscinas',
          };
        }
      }
    }
    // Check specific sports court (130 courts — skipped immediately when outside sports grid!)
    if (x >= COURTS_MIN_X && x <= COURTS_MAX_X && z >= COURTS_MIN_Z && z <= COURTS_MAX_Z) {
      for (let i = 0; i < SPORTS_COURTS.length; i++) {
        const court = SPORTS_COURTS[i];
        if (
          Math.abs(x - court.centerX) <= court.halfWidth + 2.5 &&
          Math.abs(z - court.centerZ) <= court.halfDepth + 3.5
        ) {
          return {
            room: ROOMS_BY_ID.get(`patio_${court.sport}`) ?? null,
            roomName: court.name,
            floor: 0,
            floorLabel: 'Mega Patio Deportivo',
          };
        }
      }
    }
  }

  const floorLabel =
    floor === 0
      ? z > 12
        ? 'Mega Patio Deportivo'
        : 'Planta Baja'
      : `${floor}ª Planta`;

  const floorRooms = ROOMS_BY_FLOOR.get(floor);
  if (floorRooms) {
    for (let i = 0; i < floorRooms.length; i++) {
      const room = floorRooms[i];
      if (x >= room.minX && x <= room.maxX && z >= room.minZ && z <= room.maxZ) {
        return { room, roomName: room.name, floor, floorLabel };
      }
    }
  }

  return {
    room: null,
    roomName: floor === 0 ? 'IES ADRIAN NEIRA' : `Planta ${floor} · Pasillo`,
    floor,
    floorLabel,
  };
}

// =========================================================================
// DETERMINISTIC MEGA POPULATION GENERATOR (~2,200+ UNIQUE INSTANCED NPCS!)
// =========================================================================
const STUDENT_FIRST = [
  'Hugo', 'Lucía', 'Mateo', 'Sofía', 'Martín', 'Valeria', 'Daniel', 'Paula',
  'Pablo', 'Alba', 'Alejandro', 'Carla', 'Álvaro', 'Noa', 'Adrián', 'Emma',
  'Diego', 'Claudia', 'Javier', 'Irene', 'Marcos', 'Sara', 'Iker', 'Marta',
  'Leo', 'Nerea', 'Mario', 'Ainhoa', 'Sergio', 'Elena', 'Raúl', 'Vega',
  'David', 'Jimena', 'Rubén', 'Laia', 'Iván', 'Celia', 'Óscar', 'Aitana',
  'Bruno', 'Inés', 'Gonzalo', 'Rocío', 'Nicolás', 'Lola', 'Darío', 'Olivia',
  'Eric', 'Nuria', 'Unai', 'Candela', 'Gael', 'Triana', 'Saúl', 'Abril',
  'Brais', 'Ariadna', 'Pol', 'Vera', 'Joel', 'Chloe', 'Aitor', 'Alma',
  'Héctor', 'Zoe', 'Álex', 'Nahia', 'Samuel', 'Aroa', 'Rodrigo', 'Elsa',
];

const LAST_NAMES = [
  'García', 'Martínez', 'López', 'Sánchez', 'González', 'Gómez', 'Fernández',
  'Moreno', 'Jiménez', 'Pérez', 'Rodríguez', 'Navarro', 'Ruiz', 'Díaz',
  'Serrano', 'Hernández', 'Muñoz', 'Sáez', 'Romero', 'Rubio', 'Alfaro',
  'Molina', 'Delgado', 'Castillo', 'Ortiz', 'Morales', 'Vargas', 'Ramos',
  'Castro', 'Torres', 'Vidal', 'Pardo', 'Iglesias', 'Méndez', 'Blanco',
  'Cortés', 'Prieto', 'Medina', 'Lozano', 'Cano', 'Marín', 'Garrido',
  'Soler', 'Núñez', 'Aguilar', 'Peña', 'Cabrera', 'Flores', 'Herrero',
  'Vega', 'Reyes', 'Calvo', 'Campos', 'Fuentes', 'León', 'Márquez',
];

const STAFF_TITLES = [
  'Don Ernesto', 'Doña Carmen', 'Don Javier', 'Doña Laura', 'Don Ramón',
  'Miss Patricia', 'Don Alberto', 'Doña Beatriz', 'Don Antonio', 'Doña Teresa',
  'Don Fernando', 'Doña Amparo', 'Don Guillermo', 'Doña Marta', 'Don Ignacio',
  'Doña Sofía', 'Don Rodrigo', 'Doña Nuria', 'Don César', 'Madame Claire',
  'Don Víctor', 'Doña Isabel', 'Don Mateo', 'Doña Raquel', 'Don Nicolás',
  'Doña Cristina', 'Don Carlos', 'Doña Dolores', 'Don Andrés', 'Doña Pilar',
];

const STUDENT_PERSONALITIES: NpcPersonality[] = [
  'empollon', 'gracioso', 'rebelde', 'deportista', 'cotilla', 'agotado', 'enrollado',
];
const TEACHER_PERSONALITIES: NpcPersonality[] = [
  'estricto', 'enrollado', 'veterano', 'agotado', 'empollon', 'cotilla',
];

const SKIN_TONES = ['#f2c9a0', '#e5b288', '#d49a6a', '#f7d8bc', '#b97c52', '#c88d64'];
const HAIR_COLORS = ['#221b17', '#4a3222', '#7a5230', '#18181b', '#8f4b24', '#c59b57', '#6b7280'];
const STUDENT_SHIRTS = [
  '#2563eb', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#0d9488',
  '#be185d', '#4f46e5', '#0284c7', '#c2410c', '#15803d', '#9333ea',
];
const RUDE_SHIRTS = ['#18181b', '#7f1d1d', '#991b1b', '#3f3f46', '#450a0a'];
const TEACHER_SHIRTS = [
  '#334155', '#475569', '#7c2d12', '#1e3a5f', '#3f6212', '#4c1d95', '#0f766e', '#57534e',
];
const PANTS_COLORS = ['#1e293b', '#27272a', '#334155', '#1e3a5f', '#44403c'];

const RUDE_HINTS = [
  'insultando al Director y faltando gravemente al respeto en el pasillo',
  'escondido en los baños fumando vapeador y retando a los profesores',
  'pintando grafitis en las puertas de los baños y riéndose del centro',
  'amenazando con reventar la clase si le ponen otro parte',
  'tirando petardos en el vestíbulo y vacilando al conserje',
  'grabando burlas hacia el profesorado con el móvil',
];

const MISBEHAVIOR_HINTS = [
  'saltándose clase en los baños para mirar el móvil',
  'tirando aviones de papel desde la galería de pisos altos',
  'intentando colarse en la sala de profesores a por café',
  'montando una apuesta de cromos en plena explicación',
  'escondiendo los borradores del aula detrás del radiador',
];

function createDetRng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function detPick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function buildSchoolPopulation(): NpcProfile[] {
  const rng = createDetRng(202620);
  const npcs: NpcProfile[] = [];
  let idSeq = 0;

  // Deterministic unique full-name generator cycling through 72 x 56 = 4,032 distinct names!
  let nameIdx = 0;
  const nextUniqueStudentName = () => {
    const f = STUDENT_FIRST[nameIdx % STUDENT_FIRST.length];
    const l1 = LAST_NAMES[Math.floor(nameIdx / STUDENT_FIRST.length) % LAST_NAMES.length];
    const l2 = LAST_NAMES[(nameIdx * 7 + 13) % LAST_NAMES.length];
    nameIdx++;
    return l1 === l2 ? `${f} ${l1}` : `${f} ${l1} ${l2}`;
  };

  const nextTeacherName = (idx: number) =>
    `${STAFF_TITLES[idx % STAFF_TITLES.length]} ${LAST_NAMES[(idx * 5 + 3) % LAST_NAMES.length]}`;

  // =========================================================================
  // 1. 36 SEATED WAITING STUDENTS IN THE 10x MEGA PRINCIPAL OFFICE!
  // =========================================================================
  OFFICE_WAITING_SEATS.forEach((seat, idx) => {
    const isRude = idx % 3 === 0;
    idSeq++;
    npcs.push({
      id: `wait_${idSeq}`,
      name: nextUniqueStudentName(),
      role: isRude ? 'gamberro' : 'alumno',
      isStaff: false,
      isRude,
      isWaitingInOffice: true,
      personality: isRude ? 'gamberro' : detPick(STUDENT_PERSONALITIES, rng),
      courseOrDept: `${CLASSROOM_SPECS[(idx * 4) % CLASSROOM_SPECS.length].shortName} · En espera`,
      roomId: 'despacho',
      floor: 0,
      homeX: seat.x,
      homeZ: seat.z,
      patrolRadius: 0,
      facingAngle: Math.PI, // Facing North (-Z) toward the Principal's Executive Desk!
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: isRude ? detPick(RUDE_SHIRTS, rng) : detPick(STUDENT_SHIRTS, rng),
      pantsColor: detPick(PANTS_COLORS, rng),
      hasBackpack: true,
      seated: true,
      misbehaving: true,
      misbehaviorHint: isRude ? detPick(RUDE_HINTS, rng) : detPick(MISBEHAVIOR_HINTS, rng),
    });
  });

  // =========================================================================
  // 2. ALL 156 CLASSROOMS (1º ESO A..Z through 2º Bach A..Z)
  // Every single classroom has its own teacher + 6 unique seated students (including some gamberros)!
  // =========================================================================
  CLASSROOM_SPECS.forEach((spec, specIdx) => {
    // Dedicated teacher for this class
    idSeq++;
    npcs.push({
      id: `prof_cls_${idSeq}`,
      name: nextTeacherName(specIdx),
      role: 'profesor',
      isStaff: true,
      personality: detPick(TEACHER_PERSONALITIES, rng),
      courseOrDept: `${spec.shortName} · ${spec.subject}`,
      roomId: spec.id,
      floor: spec.floor,
      homeX: spec.centerX + 0.4,
      homeZ: -15.3,
      patrolRadius: 1.1,
      facingAngle: 0,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: detPick(TEACHER_SHIRTS, rng),
      pantsColor: detPick(PANTS_COLORS, rng),
      hasGlasses: rng() < 0.48,
    });

    // 6 distinct seated students in 2 rows x 3 columns per classroom (936 unique classroom students!)
    for (let s = 0; s < 6; s++) {
      const row = Math.floor(s / 3); // 0, 1
      const col = s % 3; // 0, 1, 2
      const sx = spec.centerX - 2.8 + col * 2.8;
      const sz = -11.8 + row * 2.7;
      const isRude = s === 5 && specIdx % 3 === 0;
      idSeq++;
      npcs.push({
        id: `stu_cls_${idSeq}`,
        name: nextUniqueStudentName(),
        role: isRude ? 'gamberro' : 'alumno',
        isStaff: false,
        isRude,
        personality: isRude ? 'gamberro' : detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: spec.shortName,
        roomId: spec.id,
        floor: spec.floor,
        homeX: sx,
        homeZ: sz,
        patrolRadius: 0,
        facingAngle: Math.PI, // Facing North blackboard
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: isRude ? detPick(RUDE_SHIRTS, rng) : detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
        hasBackpack: true,
        seated: true,
        misbehaving: isRude || rng() < 0.08,
        misbehaviorHint: isRude ? detPick(RUDE_HINTS, rng) : detPick(MISBEHAVIOR_HINTS, rng),
      });
    }
  });

  // =========================================================================
  // 3. BATHROOMS (BAÑOS) ON ALL 20 FLOORS — hotbed for rude/skipping students!
  // =========================================================================
  for (const fl of ALL_FLOORS) {
    const bCenterX = fl === 0 ? 45 : 40;
    for (let b = 0; b < 3; b++) {
      const isRude = b < 2; // Most bathroom lurkers are rebellious / insulting gamberros!
      idSeq++;
      npcs.push({
        id: `bano_${idSeq}`,
        name: nextUniqueStudentName(),
        role: isRude ? 'gamberro' : 'alumno',
        isStaff: false,
        isRude,
        personality: isRude ? 'gamberro' : detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: CLASSROOM_SPECS[(fl * 7 + b * 5) % CLASSROOM_SPECS.length].shortName,
        roomId: `bano_p${fl}`,
        floor: fl,
        homeX: bCenterX - 2.6 + b * 2.4,
        homeZ: -11.4 + (b % 2) * 1.4,
        patrolRadius: 1.2,
        facingAngle: Math.PI,
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: isRude ? detPick(RUDE_SHIRTS, rng) : detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
        hasBackpack: true,
        misbehaving: true,
        misbehaviorHint: isRude ? detPick(RUDE_HINTS, rng) : detPick(MISBEHAVIOR_HINTS, rng),
      });
    }
  }

  // =========================================================================
  // 4. HALLWAYS, SALA DE PROFES, CAFETERÍA, COMEDOR & CONSERJES (20 FLOORS)
  // =========================================================================
  // Key ground-floor staff
  const groundStaff: Array<[string, NpcProfile['role'], string, string, number, number]> = [
    ['Don Manuel Ortiz', 'conserje', 'Conserjería y Ascensor', 'vestibulo', 2.4, 5.8],
    ['Doña Pilar Romero', 'cafeteria', 'Barra de Cafetería', 'cafeteria', -22.0, 7.4],
    ['Don Paco Serrano', 'cafeteria', 'Cocina Cafetería', 'cafeteria', -21.6, 5.8],
    ['Don Luis Navarro', 'comedor', 'Monitor de Comedor', 'comedor', 18.0, 7.6],
    ['Doña Marisol Castro', 'comedor', 'Responsable Comedor', 'comedor', 25.0, 7.6],
  ];
  for (const [name, role, dept, roomId, hx, hz] of groundStaff) {
    idSeq++;
    npcs.push({
      id: `staff_g_${idSeq}`,
      name,
      role,
      isStaff: true,
      personality: detPick(TEACHER_PERSONALITIES, rng),
      courseOrDept: dept,
      roomId,
      floor: 0,
      homeX: hx,
      homeZ: hz,
      patrolRadius: 1.4,
      facingAngle: 0,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: '#1e3a5f',
      pantsColor: '#1e293b',
      hasGlasses: true,
    });
  }

  // 10 teachers in Sala de Profesores
  for (let i = 0; i < 10; i++) {
    idSeq++;
    npcs.push({
      id: `prof_lounge_${idSeq}`,
      name: nextTeacherName(200 + i),
      role: 'profesor',
      isStaff: true,
      personality: detPick(TEACHER_PERSONALITIES, rng),
      courseOrDept: 'Sala de Profesores',
      roomId: 'sala_profes',
      floor: 0,
      homeX: -48 + (i % 5) * 4.2,
      homeZ: 6.2 + Math.floor(i / 5) * 2.8,
      patrolRadius: 1.0,
      facingAngle: 0,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: detPick(TEACHER_SHIRTS, rng),
      pantsColor: detPick(PANTS_COLORS, rng),
      hasGlasses: rng() < 0.5,
    });
  }

  // Hallway roaming students (placed cleanly across Central Lobby, West/East Wings & Turning Galleries!) + guard teacher on EVERY floor
  for (const fl of ALL_FLOORS) {
    // 1 Guard Teacher per floor (Central Lobby)
    idSeq++;
    npcs.push({
      id: `prof_guard_${idSeq}`,
      name: nextTeacherName(300 + fl),
      role: 'profesor',
      isStaff: true,
      personality: detPick(TEACHER_PERSONALITIES, rng),
      courseOrDept: `Guardia ${fl === 0 ? 'PB' : `${fl}ª Planta`}`,
      roomId: fl === 0 ? 'pasillo_pb' : `pasillo_p${fl}`,
      floor: fl,
      homeX: -10 + (fl % 3) * 10,
      homeZ: 0.4,
      patrolRadius: 3.0,
      facingAngle: Math.PI / 2,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: detPick(TEACHER_SHIRTS, rng),
      pantsColor: detPick(PANTS_COLORS, rng),
      hasGlasses: rng() < 0.45,
    });

    // 5 Hallway students per floor (on upper floors, 2 walk along the sunlit South-West & South-East 90° turning galleries!)
    const hallSpots: Array<[number, number]> =
      fl === 0
        ? [[-38, -0.5], [-18, 0.2], [0, -0.4], [18, 0.3], [36, -0.3]]
        : [[-36, 0.0], [-33, 9.4], [0, -0.4], [33, 9.4], [34, 0.0]];
    for (let h = 0; h < 5; h++) {
      const isRude = h === 1 || h === 3;
      const [hx, hz] = hallSpots[h];
      idSeq++;
      npcs.push({
        id: `hall_${idSeq}`,
        name: nextUniqueStudentName(),
        role: isRude ? 'gamberro' : 'alumno',
        isStaff: false,
        isRude,
        personality: isRude ? 'gamberro' : detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: CLASSROOM_SPECS[(fl * 8 + h * 3) % CLASSROOM_SPECS.length].shortName,
        roomId: fl === 0 ? 'pasillo_pb' : `pasillo_p${fl}`,
        floor: fl,
        homeX: hx,
        homeZ: hz,
        patrolRadius: 2.8,
        facingAngle: rng() * Math.PI * 2,
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: isRude ? detPick(RUDE_SHIRTS, rng) : detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
        hasBackpack: true,
        misbehaving: isRude,
        misbehaviorHint: isRude ? detPick(RUDE_HINTS, rng) : detPick(MISBEHAVIOR_HINTS, rng),
      });
    }
  }

  // =========================================================================
  // 5. GRAN ESTADIO PRINCIPAL: 14 ELITE PLAYERS (7v7) + 1 REFEREE + 120 FANS!
  // =========================================================================
  const stKit = getKitForPitch(-1);
  for (const f of STADIUM_FORMATION) {
    idSeq++;
    const isRef = f.role === 'ref';
    const isGk = f.role === 'gk';
    const roleTitle = isRef
      ? 'Árbitro Oficial · Estadio Principal'
      : isGk
        ? `Portero Selección IES (${f.team === 'rojo' ? stKit.nameA : stKit.nameB})`
        : `Selección IES · Estadio (${f.team === 'rojo' ? stKit.nameA : stKit.nameB})`;
    const shirtColor = isRef
      ? '#facc15'
      : isGk
        ? (f.team === 'rojo' ? stKit.gkShirtA : stKit.gkShirtB)
        : (f.team === 'rojo' ? stKit.shirtA : stKit.shirtB);
    const pantsColor = isRef
      ? '#111827'
      : isGk
        ? '#111827'
        : (f.team === 'rojo' ? stKit.shortsA : stKit.shortsB);
    npcs.push({
      id: `pro_${idSeq}`,
      name: nextUniqueStudentName(),
      role: 'futbolista',
      isStaff: false,
      personality: 'deportista',
      courseOrDept: roleTitle,
      roomId: 'estadio_principal',
      floor: 0,
      homeX: MAIN_STADIUM.centerX + f.normX * MAIN_STADIUM.pitchHalfWidth,
      homeZ: MAIN_STADIUM.centerZ + f.normZ * MAIN_STADIUM.pitchHalfDepth,
      patrolRadius: 0,
      facingAngle: f.team === 'rojo' ? Math.PI / 2 : -Math.PI / 2,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor,
      pantsColor,
      courtIndex: -1, // Special index for Main Stadium!
      team: f.team,
      footballRole: f.role,
      footballSlot: f.slot,
    });
  }

  // 120 seated fans across the North, South, West & East multi-tier grandstands of the Main Stadium!
  for (let tier = 0; tier < 3; tier++) {
    const yOff = 1.0 + tier * 1.15;
    const distZ = MAIN_STADIUM.pitchHalfDepth + 3.8 + tier * 1.8;
    for (let i = 0; i < 14; i++) {
      const fx = MAIN_STADIUM.centerX - 24 + i * 3.7;
      // North & South grandstands
      for (const side of [-1, 1]) {
        idSeq++;
        npcs.push({
          id: `fan_st_${idSeq}`,
          name: nextUniqueStudentName(),
          role: 'espectador',
          isStaff: false,
          personality: detPick(STUDENT_PERSONALITIES, rng),
          courseOrDept: 'Grada Estadio Principal',
          roomId: 'estadio_principal',
          floor: 0,
          homeX: fx,
          homeZ: MAIN_STADIUM.centerZ + side * distZ,
          homeYOffset: yOff,
          patrolRadius: 0,
          facingAngle: side > 0 ? Math.PI : 0,
          skinColor: detPick(SKIN_TONES, rng),
          hairColor: detPick(HAIR_COLORS, rng),
          shirtColor: detPick(STUDENT_SHIRTS, rng),
          pantsColor: detPick(PANTS_COLORS, rng),
          courtIndex: -1,
          seated: true,
        });
      }
    }
    // West & East grandstands
    const distX = MAIN_STADIUM.pitchHalfWidth + 3.8 + tier * 1.8;
    for (let i = 0; i < 6; i++) {
      const fz = MAIN_STADIUM.centerZ - 12.5 + i * 5.0;
      for (const side of [-1, 1]) {
        idSeq++;
        npcs.push({
          id: `fan_st_${idSeq}`,
          name: nextUniqueStudentName(),
          role: 'espectador',
          isStaff: false,
          personality: detPick(STUDENT_PERSONALITIES, rng),
          courseOrDept: 'Grada Estadio Principal',
          roomId: 'estadio_principal',
          floor: 0,
          homeX: MAIN_STADIUM.centerX + side * distX,
          homeZ: fz,
          homeYOffset: yOff,
          patrolRadius: 0,
          facingAngle: side > 0 ? -Math.PI / 2 : Math.PI / 2,
          skinColor: detPick(SKIN_TONES, rng),
          hairColor: detPick(HAIR_COLORS, rng),
          shirtColor: detPick(STUDENT_SHIRTS, rng),
          pantsColor: detPick(PANTS_COLORS, rng),
          courtIndex: -1,
          seated: true,
        });
      }
    }
  }

  // =========================================================================
  // 6. PABELLÓN DE ESPECTÁCULOS: 6 PERFORMERS ON STAGE + 60 AUDIENCE SEATED!
  // =========================================================================
  for (let p = 0; p < 6; p++) {
    idSeq++;
    npcs.push({
      id: `art_${idSeq}`,
      name: nextUniqueStudentName(),
      role: 'artista',
      isStaff: false,
      personality: detPick(['gracioso', 'enrollado', 'cotilla'], rng),
      courseOrDept: 'Artista · Pabellón de Espectáculos',
      roomId: 'pabellon_espectaculos',
      floor: 0,
      homeX: SHOW_PAVILION.centerX - 7.5 + p * 3.0,
      homeZ: SHOW_PAVILION.centerZ - 13.5,
      homeYOffset: 1.25, // Standing on elevated stage!
      patrolRadius: 1.0,
      facingAngle: 0,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: ['#ec4899', '#f59e0b', '#8b5cf6', '#06b6d4', '#f43f5e', '#10b981'][p],
      pantsColor: '#18181b',
    });
  }
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 12; col++) {
      idSeq++;
      npcs.push({
        id: `aud_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'espectador',
        isStaff: false,
        personality: detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: 'Público · Pabellón de Espectáculos',
        roomId: 'pabellon_espectaculos',
        floor: 0,
        homeX: SHOW_PAVILION.centerX - 16.5 + col * 3.0,
        homeZ: SHOW_PAVILION.centerZ - 4.5 + row * 3.2,
        patrolRadius: 0,
        facingAngle: Math.PI, // Facing North stage
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
        seated: true,
      });
    }
  }

  // =========================================================================
  // 7. 50 FOOTBALL PITCHES (4v4 + 1 REFEREE + 4 MINI-GRADA FANS EACH = 650 NPCS!)
  // =========================================================================
  for (const court of FOOTBALL_COURTS) {
    const kit = getKitForPitch(court.index);
    for (const f of PATIO_FORMATION) {
      idSeq++;
      const isRef = f.role === 'ref';
      const isGk = f.role === 'gk';
      const shirtColor = isRef
        ? '#facc15'
        : isGk
          ? (f.team === 'rojo' ? kit.gkShirtA : kit.gkShirtB)
          : (f.team === 'rojo' ? kit.shirtA : kit.shirtB);
      const pantsColor = isRef
        ? '#111827'
        : isGk
          ? '#111827'
          : (f.team === 'rojo' ? kit.shortsA : kit.shortsB);
      npcs.push({
        id: `fut_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'futbolista',
        isStaff: false,
        personality: 'deportista',
        courseOrDept: isRef
          ? `Árbitro · Fútbol Pista ${court.index + 1}`
          : `${f.team === 'rojo' ? kit.nameA : kit.nameB} · Pista ${court.index + 1}`,
        roomId: 'patio_futbol',
        floor: 0,
        homeX: court.centerX + f.normX * court.halfWidth,
        homeZ: court.centerZ + f.normZ * court.halfDepth,
        patrolRadius: 0,
        facingAngle: f.team === 'rojo' ? Math.PI / 2 : -Math.PI / 2,
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor,
        pantsColor,
        courtIndex: court.index,
        team: f.team,
        footballRole: f.role,
        footballSlot: f.slot,
      });
    }

    // 4 Seated spectators on EVERY pitch's mini-grada (North sideline Z = centerZ - 11.4)!
    for (let s = 0; s < 4; s++) {
      const tier = s % 2;
      idSeq++;
      npcs.push({
        id: `mgrad_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'espectador',
        isStaff: false,
        personality: detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: `Mini-Grada Fútbol ${court.index + 1}`,
        roomId: 'patio_futbol',
        floor: 0,
        homeX: court.centerX - 6.0 + s * 4.0,
        homeZ: court.centerZ - 10.6 - tier * 1.15,
        homeYOffset: 0.55 + tier * 0.65,
        patrolRadius: 0,
        facingAngle: 0, // Facing South (+Z) watching the match!
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
        courtIndex: court.index,
        seated: true,
      });
    }
  }

  // =========================================================================
  // 8. 35 BASKETBALL COURTS (4 PLAYERS EACH = 140 NPCS!)
  // =========================================================================
  for (const court of BASKETBALL_COURTS) {
    const bOffsets: Array<[number, number, 'rojo' | 'azul']> = [
      [-5.2, -2.0, 'rojo'], [-1.8, 1.8, 'rojo'],
      [5.2, 2.0, 'azul'], [1.8, -1.8, 'azul'],
    ];
    for (const [ox, oz, team] of bOffsets) {
      idSeq++;
      npcs.push({
        id: `bball_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'baloncestista',
        isStaff: false,
        personality: 'deportista',
        courseOrDept: `Baloncesto Pista ${court.index + 1}`,
        roomId: 'patio_baloncesto',
        floor: 0,
        homeX: court.centerX + ox,
        homeZ: court.centerZ + oz,
        patrolRadius: 0,
        facingAngle: team === 'rojo' ? Math.PI / 2 : -Math.PI / 2,
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: team === 'rojo' ? '#ea580c' : '#0284c7',
        pantsColor: '#1e293b',
        courtIndex: court.index,
        team,
      });
    }
  }

  // =========================================================================
  // 9. 45 TENNIS COURTS (2 PLAYERS EACH = 90 NPCS!)
  // =========================================================================
  for (const court of TENNIS_COURTS) {
    for (const [ox, team] of [[-6.5, 'rojo'], [6.5, 'azul']] as const) {
      idSeq++;
      npcs.push({
        id: `ten_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'tenista',
        isStaff: false,
        personality: 'deportista',
        courseOrDept: `Tenis Pista ${court.index + 1}`,
        roomId: 'patio_tenis',
        floor: 0,
        homeX: court.centerX + ox,
        homeZ: court.centerZ,
        patrolRadius: 0,
        facingAngle: team === 'rojo' ? Math.PI / 2 : -Math.PI / 2,
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: team === 'rojo' ? '#fef08a' : '#f8fafc',
        pantsColor: '#1e293b',
        courtIndex: court.index,
        team,
      });
    }
  }

  // =========================================================================
  // 10. 7 RECREATIONAL SWIMMING POOLS (21 SWIMMERS + 7 LIFEGUARDS + 14 SPECTATORS)
  // =========================================================================
  const SWIM_SUITS = ['#0284c7', '#e11d48', '#16a34a', '#9333ea', '#f59e0b', '#0f172a', '#06b6d4'];
  for (const pool of SWIMMING_POOLS) {
    // 3 active swimmers per pool gliding along lanes!
    for (let sw = 0; sw < 3; sw++) {
      idSeq++;
      const laneZ = pool.centerZ - pool.halfDepth + 2.5 + sw * ((pool.halfDepth * 2 - 5) / 2);
      npcs.push({
        id: `swim_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'nadador',
        isStaff: false,
        personality: 'deportista',
        courseOrDept: pool.name,
        roomId: 'complejo_piscinas',
        floor: 0,
        homeX: pool.centerX + (sw - 1) * 4.2,
        homeZ: laneZ,
        homeYOffset: -0.78, // In water up to chest/shoulders!
        patrolRadius: pool.halfWidth - 2.6,
        facingAngle: sw % 2 === 0 ? Math.PI / 2 : -Math.PI / 2,
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: SWIM_SUITS[(pool.index + sw) % SWIM_SUITS.length],
        pantsColor: '#0284c7',
        courtIndex: 100 + pool.index,
      });
    }
    // 1 Lifeguard standing poolside
    idSeq++;
    npcs.push({
      id: `life_${idSeq}`,
      name: nextTeacherName(400 + pool.index),
      role: 'socorrista',
      isStaff: true,
      personality: 'estricto',
      courseOrDept: `Socorrista · ${pool.name}`,
      roomId: 'complejo_piscinas',
      floor: 0,
      homeX: pool.centerX,
      homeZ: pool.centerZ - pool.halfDepth - 2.0,
      patrolRadius: 2.2,
      facingAngle: 0,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: '#dc2626',
      pantsColor: '#facc15',
    });
    // 2 Poolside onlookers / resting students
    for (let s = 0; s < 2; s++) {
      idSeq++;
      npcs.push({
        id: `pspec_${idSeq}`,
        name: nextUniqueStudentName(),
        role: s === 0 && pool.index % 3 === 0 ? 'gamberro' : 'espectador',
        isStaff: false,
        isRude: s === 0 && pool.index % 3 === 0,
        personality: s === 0 && pool.index % 3 === 0 ? 'gamberro' : detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: `Borde ${pool.name}`,
        roomId: 'complejo_piscinas',
        floor: 0,
        homeX: pool.centerX - 6 + s * 12,
        homeZ: pool.centerZ + pool.halfDepth + 2.0,
        patrolRadius: 1.0,
        facingAngle: Math.PI,
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
      });
    }
  }

  // =========================================================================
  // 11. OLYMPIC COMPETITION POOL (8 RACERS + 2 STAFF + 168 SPECTATORS ON IMMENSE 8-TIER GRANDSTAND!)
  // =========================================================================
  for (let lane = 0; lane < OLYMPIC_POOL.lanes; lane++) {
    idSeq++;
    const laneSpacing = (OLYMPIC_POOL.waterHalfDepth * 2 - 2.0) / OLYMPIC_POOL.lanes;
    const laneZ = OLYMPIC_POOL.centerZ - OLYMPIC_POOL.waterHalfDepth + 1.0 + (lane + 0.5) * laneSpacing;
    npcs.push({
      id: `oly_swim_${idSeq}`,
      name: nextUniqueStudentName(),
      role: 'nadador',
      isStaff: false,
      personality: 'deportista',
      courseOrDept: `Calle ${lane + 1} · Selección Natación`,
      roomId: 'piscina_olimpica',
      floor: 0,
      homeX: OLYMPIC_POOL.centerX - 10 + (lane % 4) * 6.5,
      homeZ: laneZ,
      homeYOffset: -0.78,
      patrolRadius: OLYMPIC_POOL.waterHalfWidth - 2.4,
      facingAngle: lane % 2 === 0 ? Math.PI / 2 : -Math.PI / 2,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: '#facc15', // Olympic swim cap look!
      shirtColor: lane % 2 === 0 ? '#dc2626' : '#0284c7',
      pantsColor: '#0f172a',
      courtIndex: -2,
      team: lane % 2 === 0 ? 'rojo' : 'azul',
    });
  }
  // Olympic Head Coach & Chief Lifeguard right near the entry promenade so Director can talk immediately!
  idSeq++;
  npcs.push({
    id: `oly_coach_${idSeq}`,
    name: 'Entrenador Álvaro Mendoza',
    role: 'entrenador',
    isStaff: true,
    personality: 'veterano',
    courseOrDept: 'Director Técnico · Piscina Olímpica',
    roomId: 'piscina_olimpica',
    floor: 0,
    homeX: OLYMPIC_POOL.centerX - 25.5,
    homeZ: OLYMPIC_POOL.centerZ + 11.2,
    patrolRadius: 1.5,
    facingAngle: -Math.PI / 4,
    skinColor: '#e8be94',
    hairColor: '#3f3f46',
    shirtColor: '#0f172a',
    pantsColor: '#1e293b',
    hasGlasses: true,
  });
  idSeq++;
  npcs.push({
    id: `oly_life_${idSeq}`,
    name: 'Socorrista Clara Fuentes',
    role: 'socorrista',
    isStaff: true,
    personality: 'estricto',
    courseOrDept: 'Jefa de Socorristas · Olímpica',
    roomId: 'piscina_olimpica',
    floor: 0,
    homeX: OLYMPIC_POOL.centerX - 25.5,
    homeZ: OLYMPIC_POOL.centerZ - 11.2,
    patrolRadius: 1.5,
    facingAngle: Math.PI / 2,
    skinColor: '#f5d0a9',
    hairColor: '#92400e',
    shirtColor: '#dc2626',
    pantsColor: '#facc15',
  });

  // 168 Cheering Spectators seated across ALL 8 MASSIVE TIERS of the Immense Olympic Grandstand!
  // North immense grandstand (8 tiers x 11 seats = 88)
  for (let tier = 0; tier < 8; tier++) {
    for (let seat = 0; seat < 11; seat++) {
      idSeq++;
      npcs.push({
        id: `oly_fan_n_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'espectador',
        isStaff: false,
        personality: detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: `Grada Inmensa Norte · Fila ${tier + 1}`,
        roomId: 'piscina_olimpica',
        floor: 0,
        homeX: OLYMPIC_POOL.centerX - 23 + seat * 4.6,
        homeZ: OLYMPIC_POOL.centerZ - 16.4 - tier * 2.15,
        homeYOffset: 1.72 + tier * 1.42,
        patrolRadius: 0,
        facingAngle: 0, // Facing South (+Z) watching the Olympic pool!
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
        seated: true,
      });
    }
  }
  // East immense grandstand (8 tiers x 6 seats = 48)
  for (let tier = 0; tier < 8; tier++) {
    for (let seat = 0; seat < 6; seat++) {
      idSeq++;
      npcs.push({
        id: `oly_fan_e_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'espectador',
        isStaff: false,
        personality: detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: `Grada Inmensa Este · Fila ${tier + 1}`,
        roomId: 'piscina_olimpica',
        floor: 0,
        homeX: OLYMPIC_POOL.centerX + 28.4 + tier * 2.15,
        homeZ: OLYMPIC_POOL.centerZ - 11.0 + seat * 4.4,
        homeYOffset: 1.72 + tier * 1.42,
        patrolRadius: 0,
        facingAngle: -Math.PI / 2, // Facing West (-X) toward the Olympic pool!
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
        seated: true,
      });
    }
  }
  // South grandstand (4 tiers x 8 seats = 32)
  for (let tier = 0; tier < 4; tier++) {
    for (let seat = 0; seat < 8; seat++) {
      idSeq++;
      npcs.push({
        id: `oly_fan_s_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'espectador',
        isStaff: false,
        personality: detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: `Grada Olímpica Sur · Fila ${tier + 1}`,
        roomId: 'piscina_olimpica',
        floor: 0,
        homeX: OLYMPIC_POOL.centerX - 18 + seat * 5.2,
        homeZ: OLYMPIC_POOL.centerZ + 17.5 + tier * 2.15,
        homeYOffset: 1.72 + tier * 1.42,
        patrolRadius: 0,
        facingAngle: Math.PI, // Facing North (-Z)
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
        seated: true,
      });
    }
  }

  // =========================================================================
  // 12. COLOSSAL 10× GIANT PATIO GYM CUBICLE (48 GYM ATHLETES + 5 TRAINERS + 4 RUDE GAMBERROS)
  // =========================================================================
  const gymTrainers: Array<[string, number, number, number]> = [
    ['Entrenador Bruno Velasco', GIANT_GYM.centerX - 8.0, GIANT_GYM.centerZ - 48.0, Math.PI],
    ['Preparadora Sonia Martín', GIANT_GYM.centerX + 46.0, GIANT_GYM.centerZ - 18.0, -Math.PI / 2],
    ['Coach Rubén Cárdenas', GIANT_GYM.centerX - 48.0, GIANT_GYM.centerZ + 12.0, Math.PI / 2],
    ['Monitora Elena Crossfit', GIANT_GYM.centerX + 8.0, GIANT_GYM.centerZ + 38.0, 0],
    ['Entrenador Boxeo Marcos', GIANT_GYM.centerX - 24.0, GIANT_GYM.centerZ - 4.0, Math.PI],
  ];
  for (const [name, gx, gz, gyaw] of gymTrainers) {
    idSeq++;
    npcs.push({
      id: `gym_coach_${idSeq}`,
      name,
      role: 'entrenador',
      isStaff: true,
      personality: 'enrollado',
      courseOrDept: 'Gimnasio 10× · IES ADRIAN NEIRA',
      roomId: 'gimnasio_gigante',
      floor: 0,
      homeX: gx,
      homeZ: gz,
      patrolRadius: 2.6,
      facingAngle: gyaw,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: '#ea580c',
      pantsColor: '#111827',
    });
  }

  for (let i = 0; i < 48; i++) {
    idSeq++;
    const isRude = i === 3 || i === 14 || i === 29 || i === 41;
    const zone = i % 4;
    let hx = GIANT_GYM.centerX;
    let hz = GIANT_GYM.centerZ;
    let hy = 0;
    if (zone === 0) {
      // Colossal West Cardio & Treadmill Wing
      hx = GIANT_GYM.centerX - 68 + (i % 4) * 11;
      hz = GIANT_GYM.centerZ - 46 + Math.floor(i / 4) * 8.5;
    } else if (zone === 1) {
      // Colossal East Free Weights & Bench Press Wing
      hx = GIANT_GYM.centerX + 36 + (i % 4) * 12;
      hz = GIANT_GYM.centerZ - 46 + Math.floor(i / 4) * 8.5;
    } else if (zone === 2) {
      // 4 Championship Boxing Rings Center Zone
      const ringIdx = Math.floor(i / 12) % 4;
      const rx = GIANT_GYM.centerX + (ringIdx % 2 === 0 ? -16 : 16);
      const rz = GIANT_GYM.centerZ + (ringIdx < 2 ? -14 : 24);
      hx = rx - 2.5 + (i % 3) * 2.5;
      hz = rz - 1.5 + (i % 2) * 3.0;
      hy = i % 3 === 1 ? 0.65 : 0;
    } else {
      // Functional Turf Track, Spinning & Mats
      hx = GIANT_GYM.centerX - 24 + (i % 6) * 9.5;
      hz = GIANT_GYM.centerZ - 42 + Math.floor(i / 8) * 18;
    }
    npcs.push({
      id: `gym_ath_${idSeq}`,
      name: nextUniqueStudentName(),
      role: isRude ? 'gamberro' : 'gimnasio',
      isStaff: false,
      isRude,
      personality: isRude ? 'gamberro' : 'deportista',
      courseOrDept: 'Gimnasio 10× · IES ADRIAN NEIRA',
      roomId: 'gimnasio_gigante',
      floor: 0,
      homeX: hx,
      homeZ: hz,
      homeYOffset: hy,
      patrolRadius: hy > 0 ? 1.1 : 2.2,
      facingAngle: rng() * Math.PI * 2,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: isRude ? detPick(RUDE_SHIRTS, rng) : detPick(STUDENT_SHIRTS, rng),
      pantsColor: '#111827',
      misbehaving: isRude,
      misbehaviorHint: isRude ? 'Dejando las pesas tiradas y chuleando a otros en el gimnasio 10×' : undefined,
    });
  }

  // =========================================================================
  // 13. OLYMPIC ATHLETICS TRACK (8 SPRINTING ATHLETES + 1 COACH + 40 GRANDSTAND FANS)
  // =========================================================================
  for (let lane = 0; lane < ATHLETICS_TRACK.lanes; lane++) {
    idSeq++;
    const r = ATHLETICS_TRACK.innerRadius + 0.65 + lane * (ATHLETICS_TRACK.trackWidth / ATHLETICS_TRACK.lanes);
    npcs.push({
      id: `ath_run_${idSeq}`,
      name: nextUniqueStudentName(),
      role: 'atleta',
      isStaff: false,
      personality: 'deportista',
      courseOrDept: `Atletismo · Calle ${lane + 1}`,
      roomId: 'pista_atletismo',
      floor: 0,
      homeX: ATHLETICS_TRACK.centerX - 12 + lane * 3.2,
      homeZ: ATHLETICS_TRACK.centerZ + r,
      patrolRadius: 0,
      facingAngle: Math.PI / 2,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: lane % 2 === 0 ? '#dc2626' : '#facc15',
      pantsColor: '#111827',
      courtIndex: 300 + lane,
    });
  }
  idSeq++;
  npcs.push({
    id: `ath_coach_${idSeq}`,
    name: 'Entrenadora Marta Valdivia',
    role: 'entrenador',
    isStaff: true,
    personality: 'estricto',
    courseOrDept: 'Selección Atletismo · Pista Olímpica',
    roomId: 'pista_atletismo',
    floor: 0,
    homeX: ATHLETICS_TRACK.centerX + 3.5,
    homeZ: ATHLETICS_TRACK.centerZ + 12.5,
    patrolRadius: 2.0,
    facingAngle: Math.PI,
    skinColor: '#f2c9a0',
    hairColor: '#4a3222',
    shirtColor: '#dc2626',
    pantsColor: '#1e293b',
  });
  // 40 spectators on Athletics North Grandstand (5 tiers x 8 seats)
  for (let tier = 0; tier < 5; tier++) {
    for (let seat = 0; seat < 8; seat++) {
      idSeq++;
      npcs.push({
        id: `ath_fan_${idSeq}`,
        name: nextUniqueStudentName(),
        role: 'espectador',
        isStaff: false,
        personality: detPick(STUDENT_PERSONALITIES, rng),
        courseOrDept: `Grada Atletismo · Fila ${tier + 1}`,
        roomId: 'pista_atletismo',
        floor: 0,
        homeX: ATHLETICS_TRACK.centerX - 35 + seat * 10.0,
        homeZ: ATHLETICS_TRACK.centerZ - 48.0 - tier * 2.1,
        homeYOffset: 1.55 + tier * 1.25,
        patrolRadius: 0,
        facingAngle: 0,
        skinColor: detPick(SKIN_TONES, rng),
        hairColor: detPick(HAIR_COLORS, rng),
        shirtColor: detPick(STUDENT_SHIRTS, rng),
        pantsColor: detPick(PANTS_COLORS, rng),
        seated: true,
      });
    }
  }

  // =========================================================================
  // 14. GIANT AMUSEMENT PARK 7× (10 OPERATORS + 54 VISITORS + 5 RUDE LINE-CUTTERS)
  // =========================================================================
  const parkOperators: Array<[string, string, number, number, number]> = [
    ['Operador Lucas Feria', 'Taquilla · NeiraLand 7×', 124, -2, 0],
    ['Operadora Paula Noria', 'La Gran Noria · NeiraLand', 112, -84, 0],
    ['Operador Héctor Vértigo', 'Torre Caída Libre Sur', 158, -86, 0],
    ['Operadora Sara Galeón', 'Barco Pirata Neira', 98, -34, 0],
    ['Operador Diego Dragón', 'Montaña Rusa El Dragón', 192, -46, -Math.PI / 2],
    ['Operadora Nuria Choque', 'Autos de Choque', 124, -12, Math.PI / 2],
    ['Operador Óscar Huracán', 'Montaña Rusa Huracán Azul', 392, -108, 0],
    ['Operadora Carmen Circo', 'Gran Carpa de Circo NeiraLand', 135, -182, 0],
    ['Operador Julián Péndulo', 'El Péndulo Gigante', 392, -156, 0],
    ['Operadora Clara Relámpago', 'Noria y Torre Norte', 240, -252, 0],
  ];
  for (const [name, dept, px, pz, pyaw] of parkOperators) {
    idSeq++;
    npcs.push({
      id: `park_op_${idSeq}`,
      name,
      role: 'operador_parque',
      isStaff: true,
      personality: 'enrollado',
      courseOrDept: dept,
      roomId: 'parque_atracciones',
      floor: 0,
      homeX: px,
      homeZ: pz,
      patrolRadius: 1.8,
      facingAngle: pyaw,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: '#e11d48',
      pantsColor: '#1e293b',
    });
  }
  const visitorSpots: Array<[number, number]> = [
    [130, -8], [138, -14], [142, -26], [134, -36], [122, -48], [116, -62],
    [126, -74], [140, -82], [164, -76], [174, -64], [178, -50], [170, -34],
    [156, -24], [146, -10], [88, -22], [86, -66], [96, -78], [184, -32],
    [190, -68], [168, -8], [136, -62], [112, -28], [160, -58], [188, -86],
    [128, -22], [150, -70], [176, -82],
    // 7× Mega Expansion Park Visitors (North & East Zones!)
    [220, -142], [248, -148], [278, -138], [308, -145], [342, -152], [374, -144],
    [408, -136], [442, -118], [462, -90], [435, -45], [380, -76], [316, -88],
    [262, -98], [168, -158], [140, -168], [198, -214], [236, -226], [282, -238],
    [326, -214], [364, -228], [412, -234], [458, -216], [488, -172], [295, -296],
    [214, -304], [356, -308], [442, -312],
  ];
  visitorSpots.forEach(([vx, vz], idx) => {
    idSeq++;
    const isRude = idx === 4 || idx === 11 || idx === 20 || idx === 34 || idx === 46;
    npcs.push({
      id: `park_vis_${idSeq}`,
      name: nextUniqueStudentName(),
      role: isRude ? 'gamberro' : 'alumno',
      isStaff: false,
      isRude,
      personality: isRude ? 'gamberro' : detPick(STUDENT_PERSONALITIES, rng),
      courseOrDept: 'NeiraLand 7× · Visitante',
      roomId: 'parque_atracciones',
      floor: 0,
      homeX: vx,
      homeZ: vz,
      patrolRadius: 2.6,
      facingAngle: rng() * Math.PI * 2,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: isRude ? detPick(RUDE_SHIRTS, rng) : detPick(STUDENT_SHIRTS, rng),
      pantsColor: detPick(PANTS_COLORS, rng),
      misbehaving: isRude,
      misbehaviorHint: isRude ? 'Colándose en la Montaña Rusa e insultando al operador de NeiraLand' : undefined,
    });
  });

  // =========================================================================
  // 15. MEGA TEACHERS' PARKING LOT 7× (16 TEACHERS + 1 PARKING ATTENDANT)
  // =========================================================================
  idSeq++;
  npcs.push({
    id: `park_guard_${idSeq}`,
    name: 'Don Anselmo (Vigilante Parking)',
    role: 'conserje',
    isStaff: true,
    personality: 'veterano',
    courseOrDept: 'Mega Parking 7× · Plaza Director',
    roomId: 'parking_profesores',
    floor: 0,
    homeX: 46.5,
    homeZ: -54.5,
    patrolRadius: 1.5,
    facingAngle: -Math.PI * 0.75,
    skinColor: '#e5b288',
    hairColor: '#6b7280',
    shirtColor: '#1e3a5f',
    pantsColor: '#1e293b',
  });
  const parkingTeachers: Array<[number, number]> = [
    [-32, -84], [-10, -84], [14, -84], [-24, -112], [6, -112], [28, -112],
    [-180, -148], [-120, -148], [-40, -148], [18, -148],
    [-160, -180], [-98, -214], [-32, -216], [-184, -252], [-96, -286], [22, -254],
  ];
  parkingTeachers.forEach(([tx, tz], idx) => {
    idSeq++;
    npcs.push({
      id: `park_prof_${idSeq}`,
      name: nextTeacherName(500 + idx),
      role: 'profesor',
      isStaff: true,
      personality: detPick(TEACHER_PERSONALITIES, rng),
      courseOrDept: 'Claustro · Mega Parking 7×',
      roomId: 'parking_profesores',
      floor: 0,
      homeX: tx,
      homeZ: tz,
      patrolRadius: 2.2,
      facingAngle: rng() * Math.PI * 2,
      skinColor: detPick(SKIN_TONES, rng),
      hairColor: detPick(HAIR_COLORS, rng),
      shirtColor: detPick(TEACHER_SHIRTS, rng),
      pantsColor: detPick(PANTS_COLORS, rng),
    });
  });

  // =========================================================================
  // 16. CENTRO DE MISIONES DEL DIRECTOR (COORDINADORA DE OPERACIONES)
  // =========================================================================
  idSeq++;
  npcs.push({
    id: `mission_coord_${idSeq}`,
    name: 'Doña Sofía Vega (Misiones)',
    role: 'profesor',
    isStaff: true,
    personality: 'enrollado',
    courseOrDept: 'Centro de Misiones · +5.400 Operaciones',
    roomId: 'centro_misiones',
    floor: 0,
    homeX: MISSION_CENTER.terminalPos.x + 4.4,
    homeZ: MISSION_CENTER.terminalPos.z - 1.4,
    patrolRadius: 0.9,
    facingAngle: Math.PI, // Facing North toward arriving Director!
    skinColor: '#f1c7a0',
    hairColor: '#3b2416',
    shirtColor: '#92400e',
    pantsColor: '#1e293b',
    hasGlasses: true,
  });

  return npcs;
}

export const SCHOOL_NPCS: NpcProfile[] = buildSchoolPopulation();
export const TOTAL_STUDENTS_COUNT = SCHOOL_NPCS.filter((n) => !n.isStaff).length;
export const TOTAL_STAFF_COUNT = SCHOOL_NPCS.filter((n) => n.isStaff).length;
export const TOTAL_RUDE_STUDENTS_COUNT = SCHOOL_NPCS.filter((n) => n.isRude).length;
