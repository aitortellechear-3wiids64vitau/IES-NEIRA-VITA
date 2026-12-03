/**
 * Ultra-realistic tactical 3D Football Match Simulation Engine for IES ADRIAN NEIRA.
 * Powers ALL 51 live football pitches simultaneously (Gran Estadio Principal 7v7+Ref
 * AND all 50 Patio Football Pitches 4v4+Ref) with zero per-frame heap allocations:
 *  - Real 3D ball physics: turf friction, air drag, gravity, bounce restitution,
 *    Magnus curl spin, realistic rolling rotation, goalpost clangs, and net catching.
 *  - Real tactical AI: dynamic attack/defense shape shifting, active dribbling with
 *    feints, intelligent tiki-taka & through-ball passing, shooting toward corners,
 *    goalkeeper anticipation + athletic diving saves + distribution, pressing & tackles,
 *    diagonal referee tracking, throw-ins, corners, goal kicks, and goal celebrations.
 */

export type FootballRole = 'gk' | 'df' | 'mf' | 'fw' | 'ref';
export type FootballAction =
  | 'none'
  | 'kick'
  | 'dive_left'
  | 'dive_right'
  | 'celebrate'
  | 'ref_signal';

export type MatchPhase =
  | 'kickoff'
  | 'play'
  | 'goal_celebration'
  | 'throw_in'
  | 'corner_kick'
  | 'goal_kick';

export interface TeamKitSpec {
  nameA: string;
  nameB: string;
  shirtA: string;
  shortsA: string;
  shirtB: string;
  shortsB: string;
  gkShirtA: string;
  gkShirtB: string;
}

export const STADIUM_KIT: TeamKitSpec = {
  nameA: 'Rojo IES',
  nameB: 'Azul IES',
  shirtA: '#dc2626',
  shortsA: '#f8fafc',
  shirtB: '#1d4ed8',
  shortsB: '#f8fafc',
  gkShirtA: '#84cc16',
  gkShirtB: '#f59e0b',
};

export const PATIO_DERBY_KITS: readonly TeamKitSpec[] = [
  { nameA: 'Rojo 4ºA', nameB: 'Azul 4ºB', shirtA: '#dc2626', shortsA: '#f8fafc', shirtB: '#2563eb', shortsB: '#0f172a', gkShirtA: '#84cc16', gkShirtB: '#f59e0b' },
  { nameA: 'Blanco 2ºB', nameB: 'Grana 1ºB', shirtA: '#f8fafc', shortsA: '#e2e8f0', shirtB: '#9f1239', shortsB: '#1e3a8a', gkShirtA: '#22c55e', gkShirtB: '#eab308' },
  { nameA: 'Submarino', nameB: 'Verdiblanco', shirtA: '#facc15', shortsA: '#1e3a8a', shirtB: '#16a34a', shortsB: '#f8fafc', gkShirtA: '#06b6d4', gkShirtB: '#f97316' },
  { nameA: 'Naranja', nameB: 'Celeste', shirtA: '#ea580c', shortsA: '#18181b', shirtB: '#0284c7', shortsB: '#f8fafc', gkShirtA: '#a3e635', gkShirtB: '#e879f9' },
  { nameA: 'Morado', nameB: 'Turquesa', shirtA: '#7c3aed', shortsA: '#f8fafc', shirtB: '#0d9488', shortsB: '#0f172a', gkShirtA: '#fbbf24', gkShirtB: '#fb7185' },
  { nameA: 'Rojiblanco', nameB: 'Marino', shirtA: '#e11d48', shortsA: '#1e3a8a', shirtB: '#1e40af', shortsB: '#f8fafc', gkShirtA: '#4ade80', gkShirtB: '#facc15' },
  { nameA: 'Dorado', nameB: 'Negro IES', shirtA: '#d97706', shortsA: '#1c1917', shirtB: '#27272a', shortsB: '#f8fafc', gkShirtA: '#38bdf8', gkShirtB: '#84cc16' },
  { nameA: 'Esmeralda', nameB: 'Carmesí', shirtA: '#059669', shortsA: '#f8fafc', shirtB: '#b91c1c', shortsB: '#18181b', gkShirtA: '#fde047', gkShirtB: '#22d3ee' },
];

export function getKitForPitch(courtIndex: number): TeamKitSpec {
  if (courtIndex < 0) return STADIUM_KIT;
  return PATIO_DERBY_KITS[courtIndex % PATIO_DERBY_KITS.length];
}

export interface FormationSlotSpec {
  slot: number;
  team: 'rojo' | 'azul';
  role: FootballRole;
  /** Normalized X in [-1..+1] across pitchHalfWidth */
  normX: number;
  /** Normalized Z in [-1..+1] across pitchHalfDepth */
  normZ: number;
}

/** Gran Estadio Principal: authentic 7 vs 7 + 1 Referee = 15 active match actors */
export const STADIUM_FORMATION: readonly FormationSlotSpec[] = [
  // Team A ('rojo', attacks +X)
  { slot: 0, team: 'rojo', role: 'gk', normX: -0.92, normZ: 0.0 },
  { slot: 1, team: 'rojo', role: 'df', normX: -0.58, normZ: -0.44 },
  { slot: 2, team: 'rojo', role: 'df', normX: -0.58, normZ: 0.44 },
  { slot: 3, team: 'rojo', role: 'mf', normX: -0.22, normZ: -0.52 },
  { slot: 4, team: 'rojo', role: 'mf', normX: -0.22, normZ: 0.52 },
  { slot: 5, team: 'rojo', role: 'fw', normX: -0.06, normZ: -0.18 },
  { slot: 6, team: 'rojo', role: 'fw', normX: -0.06, normZ: 0.22 },
  // Team B ('azul', attacks -X)
  { slot: 7, team: 'azul', role: 'gk', normX: 0.92, normZ: 0.0 },
  { slot: 8, team: 'azul', role: 'df', normX: 0.58, normZ: -0.44 },
  { slot: 9, team: 'azul', role: 'df', normX: 0.58, normZ: 0.44 },
  { slot: 10, team: 'azul', role: 'mf', normX: 0.22, normZ: -0.52 },
  { slot: 11, team: 'azul', role: 'mf', normX: 0.22, normZ: 0.52 },
  { slot: 12, team: 'azul', role: 'fw', normX: 0.06, normZ: -0.18 },
  { slot: 13, team: 'azul', role: 'fw', normX: 0.06, normZ: 0.22 },
  // Official Referee (diagonal midfield flank, never obstructing center touchline view)
  { slot: 14, team: 'rojo', role: 'ref', normX: 0.18, normZ: -0.24 },
];

/** 50 Patio Football Pitches: authentic 4 vs 4 + 1 Referee = 9 active match actors each */
export const PATIO_FORMATION: readonly FormationSlotSpec[] = [
  // Team A ('rojo', attacks +X)
  { slot: 0, team: 'rojo', role: 'gk', normX: -0.90, normZ: 0.0 },
  { slot: 1, team: 'rojo', role: 'df', normX: -0.52, normZ: -0.36 },
  { slot: 2, team: 'rojo', role: 'mf', normX: -0.22, normZ: 0.40 },
  { slot: 3, team: 'rojo', role: 'fw', normX: -0.08, normZ: -0.10 },
  // Team B ('azul', attacks -X)
  { slot: 4, team: 'azul', role: 'gk', normX: 0.90, normZ: 0.0 },
  { slot: 5, team: 'azul', role: 'df', normX: 0.52, normZ: 0.36 },
  { slot: 6, team: 'azul', role: 'mf', normX: 0.22, normZ: -0.40 },
  { slot: 7, team: 'azul', role: 'fw', normX: 0.08, normZ: 0.10 },
  // Official Referee
  { slot: 8, team: 'rojo', role: 'ref', normX: 0.16, normZ: -0.28 },
];

export interface MatchPlayerState {
  slot: number;
  team: 'rojo' | 'azul';
  role: FootballRole;
  name: string;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  walkPhase: number;
  speedRatio: number;
  torsoPitch: number;
  jumpOffset: number;
  action: FootballAction;
  actionTimer: number;
  actionDuration: number;
  tackleCooldown: number;
}

export interface FootballBallState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spinY: number;
  rotX: number;
  rotZ: number;
  radius: number;
  ownerSlot: number; // -1 if free
  lastTouchTeam: 'rojo' | 'azul';
  lastTouchSlot: number;
  passTargetSlot: number;
  shotInFlight: boolean;
  carrierDribbleTime: number;
}

export interface FootballPitchConfig {
  courtIndex: number; // -1 for Main Stadium, 0..49 for Patio courts
  pitchName: string;
  centerX: number;
  centerZ: number;
  halfWidth: number;
  halfDepth: number;
  goalHalfWidth: number;
  goalHeight: number;
  goalDepth: number;
  isMainStadium: boolean;
  kit: TeamKitSpec;
}

export interface FootballMatchState {
  config: FootballPitchConfig;
  players: MatchPlayerState[];
  ball: FootballBallState;
  phase: MatchPhase;
  phaseTimer: number;
  restartTeam: 'rojo' | 'azul';
  restartX: number;
  restartZ: number;
  scoreA: number;
  scoreB: number;
  matchClockSec: number; // 0..540 (maps to 0'..90')
  minute: number;
  lastEventText: string;
  goalScorerSlot: number;
  goalScoringTeam: 'rojo' | 'azul' | null;
  cheerTimer: number;
  rngState: number;
  accumDt: number;
}

function nextMatchRand(match: FootballMatchState): number {
  // Fast deterministic xorshift32 (zero heap allocation!)
  let s = match.rngState | 0;
  s ^= s << 13;
  s ^= s >>> 17;
  s ^= s << 5;
  match.rngState = s;
  return ((s >>> 0) % 100000) / 100000;
}

export function createFootballMatch(
  config: FootballPitchConfig,
  playerNames?: string[],
): FootballMatchState {
  const formation = config.isMainStadium ? STADIUM_FORMATION : PATIO_FORMATION;
  const seed = ((config.courtIndex + 7) * 2654435761) ^ 0x51a7f319;
  const ballRadius = config.isMainStadium ? 0.34 : 0.29;

  const players: MatchPlayerState[] = formation.map((f, idx) => {
    const hx = config.centerX + f.normX * config.halfWidth;
    const hz = config.centerZ + f.normZ * config.halfDepth;
    return {
      slot: f.slot,
      team: f.team,
      role: f.role,
      name: playerNames?.[idx] ?? (f.role === 'ref' ? 'Árbitro' : `Jugador ${idx + 1}`),
      homeX: hx,
      homeZ: hz,
      x: hx,
      z: hz,
      vx: 0,
      vz: 0,
      yaw: f.team === 'rojo' ? Math.PI / 2 : -Math.PI / 2,
      walkPhase: (idx * 1.17) % (Math.PI * 2),
      speedRatio: 0,
      torsoPitch: 0,
      jumpOffset: 0,
      action: 'none',
      actionTimer: 0,
      actionDuration: 0.4,
      tackleCooldown: 0,
    };
  });

  // Stagger starting match minute & initial scores slightly across the 50 patio pitches so the campus feels alive!
  const startMinute = config.isMainStadium ? 1 : 5 + ((config.courtIndex * 7) % 68);
  const initScoreA = config.isMainStadium ? 0 : (config.courtIndex % 3);
  const initScoreB = config.isMainStadium ? 0 : ((config.courtIndex + 1) % 3);

  const match: FootballMatchState = {
    config,
    players,
    ball: {
      x: config.centerX,
      y: ballRadius,
      z: config.centerZ,
      vx: 0,
      vy: 0,
      vz: 0,
      spinY: 0,
      rotX: 0,
      rotZ: 0,
      radius: ballRadius,
      ownerSlot: -1,
      lastTouchTeam: config.courtIndex % 2 === 0 ? 'rojo' : 'azul',
      lastTouchSlot: -1,
      passTargetSlot: -1,
      shotInFlight: false,
      carrierDribbleTime: 0,
    },
    phase: 'kickoff',
    phaseTimer: 0.12,
    restartTeam: config.courtIndex % 2 === 0 ? 'rojo' : 'azul',
    restartX: config.centerX,
    restartZ: config.centerZ,
    scoreA: initScoreA,
    scoreB: initScoreB,
    matchClockSec: startMinute * 6,
    minute: startMinute,
    lastEventText: config.isMainStadium ? 'Saque inicial · Gran Final' : 'Partido en juego',
    goalScorerSlot: -1,
    goalScoringTeam: null,
    cheerTimer: 0,
    rngState: seed === 0 ? 1234567 : seed,
    accumDt: 0,
  };

  // Pre-warm every pitch by ~1.2s of real tactical simulation so players are ALREADY moving, passing & attacking on frame 1!
  const warmTicks = 28 + ((config.courtIndex + 1) % 14);
  for (let w = 0; w < warmTicks; w++) {
    stepFootballMatchSingle(match, 0.04);
  }
  // Reset Main Stadium initial score to 0-0 if pre-warm happened to score
  if (config.isMainStadium) {
    match.scoreA = 0;
    match.scoreB = 0;
  }

  return match;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function movePlayerToward(
  p: MatchPlayerState,
  tx: number,
  tz: number,
  maxSpeed: number,
  dt: number,
  faceX?: number,
  faceZ?: number,
): number {
  const dx = tx - p.x;
  const dz = tz - p.z;
  const dist = Math.hypot(dx, dz);

  let desiredVx = 0;
  let desiredVz = 0;
  if (dist > 0.14) {
    const speed = dist < 1.2 ? maxSpeed * (0.35 + 0.65 * (dist / 1.2)) : maxSpeed;
    desiredVx = (dx / dist) * speed;
    desiredVz = (dz / dist) * speed;
  }

  // Smooth athletic acceleration & inertia (players accelerate and turn realistically!)
  const accel = 1 - Math.exp(-9.5 * dt);
  p.vx += (desiredVx - p.vx) * accel;
  p.vz += (desiredVz - p.vz) * accel;

  p.x += p.vx * dt;
  p.z += p.vz * dt;

  const curSpeed = Math.hypot(p.vx, p.vz);
  p.speedRatio = clamp(curSpeed / Math.max(1.0, maxSpeed), 0, 1.15);

  if (curSpeed > 0.25) {
    const targetYaw = Math.atan2(p.vx, p.vz);
    let diff = targetYaw - p.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    p.yaw += diff * (1 - Math.exp(-12 * dt));
    p.walkPhase += dt * (4.5 + curSpeed * 1.48);
    p.torsoPitch = clamp(p.speedRatio * 0.16, 0, 0.18);
  } else {
    p.torsoPitch *= Math.exp(-8 * dt);
    if (faceX !== undefined && faceZ !== undefined) {
      const targetYaw = Math.atan2(faceX - p.x, faceZ - p.z);
      let diff = targetYaw - p.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.yaw += diff * (1 - Math.exp(-8 * dt));
    }
  }

  return dist;
}

function triggerKick(
  match: FootballMatchState,
  kicker: MatchPlayerState,
  targetX: number,
  targetZ: number,
  speed: number,
  loftVy: number,
  spinY: number,
  isShot: boolean,
  passTargetSlot: number,
): void {
  const b = match.ball;
  const dx = targetX - b.x;
  const dz = targetZ - b.z;
  const d = Math.hypot(dx, dz) || 1;
  b.vx = (dx / d) * speed;
  b.vz = (dz / d) * speed;
  b.vy = loftVy;
  b.spinY = spinY;
  b.ownerSlot = -1;
  b.lastTouchTeam = kicker.team;
  b.lastTouchSlot = kicker.slot;
  b.passTargetSlot = passTargetSlot;
  b.shotInFlight = isShot;
  b.carrierDribbleTime = 0;

  kicker.action = 'kick';
  kicker.actionDuration = 0.38;
  kicker.actionTimer = 0.38;
  kicker.tackleCooldown = 0.42;
  kicker.yaw = Math.atan2(dx, dz);
}

/**
 * Steps a single football match forward by `rawDt` seconds, automatically sub-stepping
 * larger frame intervals into <= 0.04s physics slices so real-time speed stays crisp at any FPS!
 * Returns `'rojo' | 'azul'` if a goal was scored during this frame, otherwise `null`.
 */
export function stepFootballMatch(
  match: FootballMatchState,
  rawDt: number,
): 'rojo' | 'azul' | null {
  let remaining = Math.min(Math.max(rawDt, 0.001), 0.22);
  let goal: 'rojo' | 'azul' | null = null;
  while (remaining > 0.0005) {
    const slice = remaining > 0.04 ? 0.04 : remaining;
    remaining -= slice;
    const g = stepFootballMatchSingle(match, slice);
    if (g) goal = g;
  }
  return goal;
}

function stepFootballMatchSingle(
  match: FootballMatchState,
  dt: number,
): 'rojo' | 'azul' | null {
  const cfg = match.config;
  const b = match.ball;
  const players = match.players;
  const nPlayers = players.length;
  const scaleFactor = cfg.isMainStadium ? 1.0 : 0.72; // Patio 4v4 is slightly faster/tighter on 28×18m turf
  const maxRunSpeed = cfg.isMainStadium ? 7.8 : 6.2;

  // Match clock advances during active play (6 real sec = 1 match minute -> 9 min full match loop)
  if (match.phase === 'play') {
    match.matchClockSec += dt;
    if (match.matchClockSec >= 540) {
      match.matchClockSec = 0;
      match.scoreA = 0;
      match.scoreB = 0;
      match.lastEventText = 'Nuevo partido · Pitido inicial';
    }
    match.minute = Math.min(90, Math.max(1, Math.floor(match.matchClockSec / 6) + 1));
  }

  if (match.cheerTimer > 0) {
    match.cheerTimer = Math.max(0, match.cheerTimer - dt);
  }

  // Decay player action timers & cooldowns
  for (let i = 0; i < nPlayers; i++) {
    const p = players[i];
    if (p.tackleCooldown > 0) p.tackleCooldown = Math.max(0, p.tackleCooldown - dt);
    if (p.actionTimer > 0) {
      p.actionTimer = Math.max(0, p.actionTimer - dt);
      if (p.actionTimer === 0) {
        p.action = 'none';
        p.jumpOffset = 0;
      }
    }
  }

  const minX = cfg.centerX - cfg.halfWidth;
  const maxX = cfg.centerX + cfg.halfWidth;
  const minZ = cfg.centerZ - cfg.halfDepth;
  const maxZ = cfg.centerZ + cfg.halfDepth;

  // =========================================================================
  // PHASE 1: GOAL CELEBRATION (players leap & celebrate, ball settles in net!)
  // =========================================================================
  if (match.phase === 'goal_celebration') {
    match.phaseTimer -= dt;
    // Ball gently settles inside the net with high net damping
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.vy -= 18.5 * dt;
    b.y += b.vy * dt;
    b.vx *= Math.exp(-5.5 * dt);
    b.vz *= Math.exp(-5.5 * dt);
    if (b.y < b.radius) {
      b.y = b.radius;
      b.vy = Math.abs(b.vy) > 0.6 ? -b.vy * 0.32 : 0;
    }
    // Clamp ball inside the goal box net depth
    const goalSide = match.goalScoringTeam === 'rojo' ? 1 : -1;
    const netLimitX = cfg.centerX + goalSide * (cfg.halfWidth + cfg.goalDepth - b.radius);
    if (goalSide > 0 && b.x > netLimitX) {
      b.x = netLimitX;
      b.vx = -Math.abs(b.vx) * 0.25;
    } else if (goalSide < 0 && b.x < netLimitX) {
      b.x = netLimitX;
      b.vx = Math.abs(b.vx) * 0.25;
    }
    b.z = clamp(b.z, cfg.centerZ - cfg.goalHalfWidth + b.radius, cfg.centerZ + cfg.goalHalfWidth - b.radius);

    // Scorer & teammates run toward corner & jump celebrating!
    const cornerX = cfg.centerX + goalSide * (cfg.halfWidth * 0.72);
    const cornerZ = cfg.centerZ - cfg.halfDepth * 0.68;
    for (let i = 0; i < nPlayers; i++) {
      const p = players[i];
      if (p.role === 'ref') {
        movePlayerToward(p, cfg.centerX, cfg.centerZ - cfg.halfDepth * 0.35, 3.2, dt, cfg.centerX, cfg.centerZ);
        p.action = 'ref_signal';
        p.actionTimer = 0.2;
        continue;
      }
      if (p.team === match.goalScoringTeam && p.role !== 'gk') {
        const offX = ((p.slot % 3) - 1) * 1.9;
        const offZ = ((p.slot % 2) * 2 - 1) * 1.4;
        movePlayerToward(p, cornerX + offX, cornerZ + offZ, maxRunSpeed * 0.85, dt);
        p.action = 'celebrate';
        p.actionTimer = 0.25;
        p.jumpOffset = Math.abs(Math.sin(match.phaseTimer * 7.5 + p.slot)) * 0.42;
      } else {
        // Conceding team jogs back to kickoff positions
        movePlayerToward(p, p.homeX, p.homeZ, maxRunSpeed * 0.55, dt, cfg.centerX, cfg.centerZ);
      }
    }

    if (match.phaseTimer <= 0) {
      // Reset for kickoff
      match.phase = 'kickoff';
      match.phaseTimer = 0.9;
      match.restartTeam = match.goalScoringTeam === 'rojo' ? 'azul' : 'rojo';
      match.restartX = cfg.centerX;
      match.restartZ = cfg.centerZ;
      b.x = cfg.centerX;
      b.y = b.radius;
      b.z = cfg.centerZ;
      b.vx = 0;
      b.vy = 0;
      b.vz = 0;
      b.spinY = 0;
      b.ownerSlot = -1;
      b.shotInFlight = false;
      match.lastEventText = `Saque de centro · ${match.restartTeam === 'rojo' ? cfg.kit.nameA : cfg.kit.nameB}`;
    }
    return null;
  }

  // =========================================================================
  // PHASE 2: SET-PIECE RESTARTS (Kickoff, Throw-in, Corner Kick, Goal Kick)
  // =========================================================================
  if (match.phase !== 'play') {
    match.phaseTimer -= dt;
    b.x = match.restartX;
    b.y = match.phase === 'throw_in' ? 1.55 : b.radius;
    b.z = match.restartZ;
    b.vx = 0;
    b.vy = 0;
    b.vz = 0;
    b.spinY = 0;
    b.ownerSlot = -1;
    b.shotInFlight = false;

    // Pick taker: GK for goal_kick, nearest outfield teammate otherwise
    let takerSlot = -1;
    let bestD = Infinity;
    for (let i = 0; i < nPlayers; i++) {
      const p = players[i];
      if (p.role === 'ref' || p.team !== match.restartTeam) continue;
      if (match.phase === 'goal_kick') {
        if (p.role === 'gk') {
          takerSlot = p.slot;
          break;
        }
      } else if (p.role !== 'gk') {
        const d = Math.hypot(p.x - match.restartX, p.z - match.restartZ);
        if (d < bestD) {
          bestD = d;
          takerSlot = p.slot;
        }
      }
    }

    for (let i = 0; i < nPlayers; i++) {
      const p = players[i];
      if (p.slot === takerSlot) {
        const standX =
          match.phase === 'kickoff'
            ? match.restartX + (p.team === 'rojo' ? -0.65 : 0.65)
            : match.restartX;
        movePlayerToward(p, standX, match.restartZ, maxRunSpeed * 0.9, dt, cfg.centerX, cfg.centerZ);
      } else if (p.role === 'ref') {
        movePlayerToward(p, cfg.centerX, cfg.centerZ - cfg.halfDepth * 0.45, 3.4, dt, match.restartX, match.restartZ);
      } else if (match.phase === 'corner_kick' && p.role !== 'gk') {
        // Attackers & defenders crowd the penalty box on a corner kick!
        const boxX = match.restartX > cfg.centerX ? maxX - cfg.halfWidth * 0.25 : minX + cfg.halfWidth * 0.25;
        const spreadX = ((p.slot % 3) - 1) * 2.2 * scaleFactor;
        const spreadZ = (((p.slot * 37) % 5) - 2) * 1.9 * scaleFactor;
        movePlayerToward(p, boxX + spreadX, cfg.centerZ + spreadZ, maxRunSpeed * 0.78, dt, match.restartX, match.restartZ);
      } else {
        movePlayerToward(p, p.homeX, p.homeZ, maxRunSpeed * 0.72, dt, match.restartX, match.restartZ);
      }
    }

    if (match.phaseTimer <= 0 && takerSlot >= 0) {
      const taker = players[takerSlot];
      // Find a teammate target for the restart pass/cross
      let targetMate: MatchPlayerState | null = null;
      let bestScore = -1e9;
      const attackDir = taker.team === 'rojo' ? 1 : -1;
      for (let i = 0; i < nPlayers; i++) {
        const m = players[i];
        if (m.slot === taker.slot || m.role === 'ref' || m.team !== taker.team) continue;
        if (match.phase === 'corner_kick' && m.role === 'gk') continue;
        const dist = Math.hypot(m.x - taker.x, m.z - taker.z);
        const forward = (m.x - taker.x) * attackDir;
        const score = match.phase === 'corner_kick' ? 30 - Math.abs(m.z - cfg.centerZ) * 2 : forward * 0.8 - Math.abs(dist - 9 * scaleFactor) * 0.5;
        if (score > bestScore) {
          bestScore = score;
          targetMate = m;
        }
      }

      if (match.phase === 'corner_kick') {
        const boxX = match.restartX > cfg.centerX ? maxX - cfg.halfWidth * 0.22 : minX + cfg.halfWidth * 0.22;
        const aimZ = cfg.centerZ + (nextMatchRand(match) - 0.5) * cfg.goalHalfWidth * 1.6;
        const curl = (match.restartZ > cfg.centerZ ? -1 : 1) * (match.restartX > cfg.centerX ? 3.2 : -3.2);
        triggerKick(match, taker, boxX, aimZ, 12.5 * scaleFactor + 2.5, 6.2, curl, false, targetMate?.slot ?? -1);
        match.lastEventText = 'Centro al área desde el córner';
      } else if (match.phase === 'goal_kick') {
        const tx = targetMate ? targetMate.x + attackDir * 3.0 : cfg.centerX;
        const tz = targetMate ? targetMate.z : cfg.centerZ + (nextMatchRand(match) - 0.5) * 6;
        triggerKick(match, taker, tx, tz, 13.5 * scaleFactor + 3.0, 5.4, 0, false, targetMate?.slot ?? -1);
        match.lastEventText = 'Saque de puerta en largo';
      } else if (match.phase === 'throw_in') {
        const tx = targetMate ? targetMate.x : cfg.centerX;
        const tz = targetMate ? targetMate.z : cfg.centerZ;
        b.y = 1.6;
        triggerKick(match, taker, tx, tz, 8.2 * scaleFactor + 2.0, 2.8, 0, false, targetMate?.slot ?? -1);
        match.lastEventText = 'Saque de banda rápido';
      } else {
        // Kickoff crisp pass to midfielder
        const tx = targetMate ? targetMate.x : cfg.centerX - attackDir * 4.5;
        const tz = targetMate ? targetMate.z : cfg.centerZ + 2.5;
        triggerKick(match, taker, tx, tz, 9.5 * scaleFactor + 2.0, 0.35, 0, false, targetMate?.slot ?? -1);
        match.lastEventText = '¡Balón en juego!';
      }

      match.phase = 'play';
    }
    return null;
  }

  // =========================================================================
  // PHASE 3: LIVE TACTICAL PLAY!
  // =========================================================================
  let scoredTeam: 'rojo' | 'azul' | null = null;

  // 3A. Ball Physics (Free flight vs Owned dribble)
  if (b.ownerSlot >= 0) {
    const carrier = players[b.ownerSlot];
    b.carrierDribbleTime += dt;
    const dribblePush = 0.56 + Math.sin(carrier.walkPhase * 1.15) * 0.14;
    const targetBx = carrier.x + Math.sin(carrier.yaw) * dribblePush;
    const targetBz = carrier.z + Math.cos(carrier.yaw) * dribblePush;
    const prevX = b.x;
    const prevZ = b.z;
    const follow = 1 - Math.exp(-18 * dt);
    b.x += (targetBx - b.x) * follow;
    b.z += (targetBz - b.z) * follow;
    b.y = b.radius;
    b.vx = (b.x - prevX) / dt;
    b.vz = (b.z - prevZ) / dt;
    b.vy = 0;
    b.spinY *= Math.exp(-6 * dt);
    b.rotZ -= (b.x - prevX) / b.radius;
    b.rotX += (b.z - prevZ) / b.radius;
  } else {
    // Magnus curve force perpendicular to horizontal velocity!
    if (Math.abs(b.spinY) > 0.05) {
      const horizSpeed = Math.hypot(b.vx, b.vz);
      if (horizSpeed > 2.5) {
        const perpX = -b.vz / horizSpeed;
        const perpZ = b.vx / horizSpeed;
        const magnusAccel = b.spinY * 0.85;
        b.vx += perpX * magnusAccel * dt;
        b.vz += perpZ * magnusAccel * dt;
      }
      b.spinY *= Math.exp(-1.1 * dt);
    }

    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.vy -= 18.5 * dt;
    b.y += b.vy * dt;

    const onGround = b.y <= b.radius + 0.02;
    if (b.y < b.radius) {
      b.y = b.radius;
      if (Math.abs(b.vy) > 1.1) {
        b.vy = -b.vy * 0.54;
        b.vx *= 0.92;
        b.vz *= 0.92;
      } else {
        b.vy = 0;
      }
    }

    // Turf rolling resistance vs aerodynamic drag
    const drag = onGround ? 1.05 : 0.24;
    const damp = Math.exp(-drag * dt);
    b.vx *= damp;
    b.vz *= damp;

    // Realistic ball rolling spin matching linear velocity!
    b.rotZ -= (b.vx * dt) / b.radius;
    b.rotX += (b.vz * dt) / b.radius;

    // Check Goalpost / Crossbar / Goal Line / Out-of-Bounds!
    const inGoalZ = Math.abs(b.z - cfg.centerZ) < cfg.goalHalfWidth - b.radius * 0.65;
    const hitPostZ =
      Math.abs(Math.abs(b.z - cfg.centerZ) - cfg.goalHalfWidth) < b.radius * 1.15 &&
      b.y < cfg.goalHeight + b.radius;
    const hitCrossbar =
      Math.abs(b.y - cfg.goalHeight) < b.radius * 1.2 &&
      Math.abs(b.z - cfg.centerZ) <= cfg.goalHalfWidth + b.radius;

    if (b.x >= maxX) {
      if (inGoalZ && b.y < cfg.goalHeight - b.radius * 0.4) {
        // GOAL FOR TEAM A ('rojo')!
        match.scoreA += 1;
        scoredTeam = 'rojo';
        match.goalScoringTeam = 'rojo';
        match.goalScorerSlot = b.lastTouchSlot;
        const scorerName =
          b.lastTouchSlot >= 0 ? players[b.lastTouchSlot].name.split(' ')[0] : cfg.kit.nameA;
        match.lastEventText = `¡GOLAZO de ${scorerName}! (${match.scoreA}-${match.scoreB})`;
        match.phase = 'goal_celebration';
        match.phaseTimer = 2.5;
        match.cheerTimer = 3.2;
        b.vx *= 0.45;
        b.shotInFlight = false;
        return scoredTeam;
      } else if (hitPostZ || hitCrossbar) {
        // Dramatic clang off the post or crossbar!
        b.x = maxX - b.radius;
        b.vx = -Math.abs(b.vx) * 0.68 - 2.0;
        b.vy = Math.abs(b.vy) * 0.4 + 2.4;
        b.vz += (nextMatchRand(match) - 0.5) * 4.0;
        b.shotInFlight = false;
        match.lastEventText = '¡AL PALO! Qué ocasión';
      } else {
        // Endline out -> Corner kick or Goal kick!
        if (b.lastTouchTeam === 'azul') {
          match.phase = 'corner_kick';
          match.phaseTimer = 0.75;
          match.restartTeam = 'rojo';
          match.restartX = maxX - 0.5;
          match.restartZ = b.z >= cfg.centerZ ? maxZ - 0.5 : minZ + 0.5;
          match.lastEventText = `Saque de esquina · ${cfg.kit.nameA}`;
        } else {
          match.phase = 'goal_kick';
          match.phaseTimer = 0.7;
          match.restartTeam = 'azul';
          match.restartX = maxX - cfg.halfWidth * 0.14;
          match.restartZ = cfg.centerZ;
          match.lastEventText = `Saque de puerta · ${cfg.kit.nameB}`;
        }
        return null;
      }
    } else if (b.x <= minX) {
      if (inGoalZ && b.y < cfg.goalHeight - b.radius * 0.4) {
        // GOAL FOR TEAM B ('azul')!
        match.scoreB += 1;
        scoredTeam = 'azul';
        match.goalScoringTeam = 'azul';
        match.goalScorerSlot = b.lastTouchSlot;
        const scorerName =
          b.lastTouchSlot >= 0 ? players[b.lastTouchSlot].name.split(' ')[0] : cfg.kit.nameB;
        match.lastEventText = `¡GOLAZO de ${scorerName}! (${match.scoreA}-${match.scoreB})`;
        match.phase = 'goal_celebration';
        match.phaseTimer = 2.5;
        match.cheerTimer = 3.2;
        b.vx *= 0.45;
        b.shotInFlight = false;
        return scoredTeam;
      } else if (hitPostZ || hitCrossbar) {
        b.x = minX + b.radius;
        b.vx = Math.abs(b.vx) * 0.68 + 2.0;
        b.vy = Math.abs(b.vy) * 0.4 + 2.4;
        b.vz += (nextMatchRand(match) - 0.5) * 4.0;
        b.shotInFlight = false;
        match.lastEventText = '¡AL LARGUERO! Rozando el gol';
      } else {
        if (b.lastTouchTeam === 'rojo') {
          match.phase = 'corner_kick';
          match.phaseTimer = 0.75;
          match.restartTeam = 'azul';
          match.restartX = minX + 0.5;
          match.restartZ = b.z >= cfg.centerZ ? maxZ - 0.5 : minZ + 0.5;
          match.lastEventText = `Saque de esquina · ${cfg.kit.nameB}`;
        } else {
          match.phase = 'goal_kick';
          match.phaseTimer = 0.7;
          match.restartTeam = 'rojo';
          match.restartX = minX + cfg.halfWidth * 0.14;
          match.restartZ = cfg.centerZ;
          match.lastEventText = `Saque de puerta · ${cfg.kit.nameA}`;
        }
        return null;
      }
    }

    // Touchline out -> Throw-in!
    if (b.z < minZ - 0.35 || b.z > maxZ + 0.35) {
      match.phase = 'throw_in';
      match.phaseTimer = 0.65;
      match.restartTeam = b.lastTouchTeam === 'rojo' ? 'azul' : 'rojo';
      match.restartX = clamp(b.x, minX + 2.5, maxX - 2.5);
      match.restartZ = b.z < minZ ? minZ + 0.25 : maxZ - 0.25;
      match.lastEventText = `Saque de banda · ${match.restartTeam === 'rojo' ? cfg.kit.nameA : cfg.kit.nameB}`;
      return null;
    }
  }

  // 3B. Determine closest presser per team (prevents swarm-ball so formations look like real TV football!)
  let closestRedSlot = -1;
  let closestRedDist = Infinity;
  let closestBlueSlot = -1;
  let closestBlueDist = Infinity;
  for (let i = 0; i < nPlayers; i++) {
    const p = players[i];
    if (p.role === 'ref' || p.role === 'gk') continue;
    const d = Math.hypot(p.x - b.x, p.z - b.z);
    if (p.team === 'rojo') {
      if (d < closestRedDist) {
        closestRedDist = d;
        closestRedSlot = p.slot;
      }
    } else {
      if (d < closestBlueDist) {
        closestBlueDist = d;
        closestBlueSlot = p.slot;
      }
    }
  }

  const ballNormX = clamp((b.x - cfg.centerX) / cfg.halfWidth, -1, 1);
  const ballNormZ = clamp((b.z - cfg.centerZ) / cfg.halfDepth, -1, 1);
  const possessionTeam: 'rojo' | 'azul' | null =
    b.ownerSlot >= 0 ? players[b.ownerSlot].team : null;

  // 3C. Step EVERY player's role-specific tactical AI
  for (let i = 0; i < nPlayers; i++) {
    const p = players[i];

    // --- REFEREE AI: diagonal positioning with clear sightline to ball ---
    if (p.role === 'ref') {
      const sideSign = ballNormZ >= 0 ? -1 : 1;
      const refTx = clamp(b.x - ballNormX * 4.5 * scaleFactor, minX + 4, maxX - 4);
      const refTz = clamp(
        b.z + sideSign * (6.2 * scaleFactor),
        minZ + 1.5,
        maxZ - 1.5,
      );
      movePlayerToward(p, refTx, refTz, maxRunSpeed * 0.72, dt, b.x, b.z);
      continue;
    }

    const attackDir = p.team === 'rojo' ? 1 : -1;
    const oppGoalX = p.team === 'rojo' ? maxX : minX;
    const ownGoalX = p.team === 'rojo' ? minX : maxX;

    // --- GOALKEEPER AI: tracks angle, dives for shots, distributes cleanly ---
    if (p.role === 'gk') {
      const keeperLineX = ownGoalX + attackDir * (cfg.isMainStadium ? 2.1 : 1.35);
      // Predict incoming shot toward own goal
      const ballHeadingToGoal =
        b.ownerSlot < 0 &&
        ((p.team === 'rojo' && b.vx < -4.0) || (p.team === 'azul' && b.vx > 4.0));

      let desiredZ =
        cfg.centerZ + clamp((b.z - cfg.centerZ) * 0.45, -cfg.goalHalfWidth * 0.88, cfg.goalHalfWidth * 0.88);
      let desiredX = keeperLineX;

      if (ballHeadingToGoal) {
        const tHit = (keeperLineX - b.x) / b.vx;
        if (tHit > 0 && tHit < 1.15) {
          const predZ = b.z + b.vz * tHit;
          desiredZ = clamp(predZ, cfg.centerZ - cfg.goalHalfWidth * 0.96, cfg.centerZ + cfg.goalHalfWidth * 0.96);
          // Launch dramatic diving save if ball is close and lateral reach needed!
          const latDelta = desiredZ - p.z;
          if (tHit < 0.48 && Math.abs(latDelta) > 0.75 && p.action === 'none') {
            // Left/right relative to keeper's facing direction (attackDir)
            const diveLeft = latDelta * attackDir < 0;
            p.action = diveLeft ? 'dive_left' : 'dive_right';
            p.actionDuration = 0.62;
            p.actionTimer = 0.62;
            p.jumpOffset = 0.28;
          }
        }
      }

      if (b.ownerSlot === p.slot) {
        // Goalkeeper holds ball briefly then launches clean distribution pass/clearance!
        movePlayerToward(p, keeperLineX + attackDir * 1.2, cfg.centerZ, maxRunSpeed * 0.5, dt, oppGoalX, cfg.centerZ);
        if (b.carrierDribbleTime > 0.65) {
          let bestMate: MatchPlayerState | null = null;
          let bestScore = -1e9;
          for (let j = 0; j < nPlayers; j++) {
            const m = players[j];
            if (m.team !== p.team || m.role === 'gk' || m.role === 'ref') continue;
            const prog = (m.x - p.x) * attackDir;
            const score = prog + (nextMatchRand(match) - 0.5) * 6;
            if (score > bestScore) {
              bestScore = score;
              bestMate = m;
            }
          }
          const tx = bestMate ? bestMate.x + attackDir * 2.5 : cfg.centerX;
          const tz = bestMate ? bestMate.z : cfg.centerZ + (nextMatchRand(match) - 0.5) * 6;
          triggerKick(match, p, tx, tz, 13.5 * scaleFactor + 3.0, 4.6, 0, false, bestMate?.slot ?? -1);
          match.lastEventText = `Despeje del portero (${p.team === 'rojo' ? cfg.kit.nameA : cfg.kit.nameB})`;
        }
      } else {
        // If loose slow ball inside 6-yard box, rush out to claim it!
        const distBall = Math.hypot(b.x - p.x, b.z - p.z);
        if (b.ownerSlot < 0 && Math.abs(b.x - ownGoalX) < cfg.halfWidth * 0.24 && Math.abs(b.z - cfg.centerZ) < cfg.goalHalfWidth * 1.4) {
          desiredX = clamp(b.x, minX + 0.6, maxX - 0.6);
          desiredZ = clamp(b.z, minZ + 1.0, maxZ - 1.0);
        }
        movePlayerToward(p, desiredX, desiredZ, maxRunSpeed * 0.98, dt, b.x, b.z);

        // Save / Intercept check!
        const saveReach = p.action === 'dive_left' || p.action === 'dive_right' ? 1.55 : 1.12;
        if (b.ownerSlot < 0 && distBall < saveReach && b.y < 2.25 && p.tackleCooldown <= 0) {
          const incomingSpeed = Math.hypot(b.vx, b.vz);
          if (incomingSpeed > 10.5 && nextMatchRand(match) < 0.45) {
            // Fingertip parry out wide!
            b.vx = attackDir * (6.5 + nextMatchRand(match) * 3.5);
            b.vz = (p.z >= cfg.centerZ ? 1 : -1) * (4.5 + nextMatchRand(match) * 3.5);
            b.vy = 3.2;
            b.lastTouchTeam = p.team;
            b.lastTouchSlot = p.slot;
            b.shotInFlight = false;
            p.tackleCooldown = 0.55;
            match.lastEventText = '¡PARADÓN del portero!';
          } else {
            // Clean catch / claim
            b.ownerSlot = p.slot;
            b.lastTouchTeam = p.team;
            b.lastTouchSlot = p.slot;
            b.passTargetSlot = -1;
            b.shotInFlight = false;
            b.carrierDribbleTime = 0;
            if (incomingSpeed > 8.5) {
              match.lastEventText = '¡Atrapada segura del portero!';
            }
          }
        }
      }
      continue;
    }

    // --- OUTFIELD BALL CARRIER AI: Dribble, Pass, or Shoot! ---
    if (b.ownerSlot === p.slot) {
      const distToOppGoal = Math.hypot(oppGoalX - p.x, cfg.centerZ - p.z);

      // Measure closest opponent defender pressure
      let nearestOppDist = Infinity;
      let nearestOppX = 0;
      let nearestOppZ = 0;
      for (let j = 0; j < nPlayers; j++) {
        const opp = players[j];
        if (opp.team === p.team || opp.role === 'ref') continue;
        const d = Math.hypot(opp.x - p.x, opp.z - p.z);
        if (d < nearestOppDist) {
          nearestOppDist = d;
          nearestOppX = opp.x;
          nearestOppZ = opp.z;
        }
      }

      // 1. SHOOT ON GOAL if in range!
      const shootRange = cfg.isMainStadium ? 17.5 : 10.8;
      if (
        distToOppGoal < shootRange &&
        b.carrierDribbleTime > 0.35 &&
        (distToOppGoal < shootRange * 0.65 || nearestOppDist < 3.4 || nextMatchRand(match) < 0.08)
      ) {
        // Aim for top or bottom corner away from opposing goalkeeper!
        const cornerSign = nextMatchRand(match) < 0.5 ? 1 : -1;
        const aimZ = cfg.centerZ + cornerSign * cfg.goalHalfWidth * (0.58 + nextMatchRand(match) * 0.36);
        const shotSpeed = (cfg.isMainStadium ? 18.5 : 14.2) + nextMatchRand(match) * 4.2;
        const loft = 1.6 + nextMatchRand(match) * 3.1;
        const curl = -cornerSign * attackDir * (1.8 + nextMatchRand(match) * 2.2);
        triggerKick(match, p, oppGoalX, aimZ, shotSpeed, loft, curl, true, -1);
        match.lastEventText = `¡Disparo a puerta de ${p.name.split(' ')[0]}!`;
        continue;
      }

      // 2. INTELLIGENT PASSING (under pressure or after 1.1s dribble to a better-placed teammate)
      const wantsPass =
        (nearestOppDist < 2.8 && b.carrierDribbleTime > 0.35) ||
        b.carrierDribbleTime > 1.35 + (p.slot % 3) * 0.35;
      if (wantsPass) {
        let bestMate: MatchPlayerState | null = null;
        let bestPassScore = -1e9;
        for (let j = 0; j < nPlayers; j++) {
          const m = players[j];
          if (m.slot === p.slot || m.team !== p.team || m.role === 'ref' || m.role === 'gk') continue;
          const dist = Math.hypot(m.x - p.x, m.z - p.z);
          if (dist < 3.2 || dist > cfg.halfWidth * 1.25) continue;

          // Check how open the teammate is
          let mateSpace = 10;
          for (let k = 0; k < nPlayers; k++) {
            const opp = players[k];
            if (opp.team === p.team || opp.role === 'ref') continue;
            const od = Math.hypot(opp.x - m.x, opp.z - m.z);
            if (od < mateSpace) mateSpace = od;
          }
          const forwardGain = (m.x - p.x) * attackDir;
          const score = forwardGain * 1.15 + mateSpace * 1.4 - Math.abs(dist - 10 * scaleFactor) * 0.25;
          if (score > bestPassScore) {
            bestPassScore = score;
            bestMate = m;
          }
        }

        if (bestMate && bestPassScore > -2.5) {
          // Lead pass ahead of moving teammate!
          const leadTime = 0.38;
          const leadX = clamp(bestMate.x + bestMate.vx * leadTime + attackDir * 1.4, minX + 1.5, maxX - 1.5);
          const leadZ = clamp(bestMate.z + bestMate.vz * leadTime, minZ + 1.2, maxZ - 1.2);
          const passDist = Math.hypot(leadX - p.x, leadZ - p.z);
          const isLofted = passDist > 13.5 * scaleFactor;
          const passSpeed = clamp(passDist * 1.18 + 3.8, 8.5, 16.5 * scaleFactor + 3.5);
          triggerKick(match, p, leadX, leadZ, passSpeed, isLofted ? 4.4 : 0.45, 0, false, bestMate.slot);
          if (passDist > 11 * scaleFactor) {
            match.lastEventText = `Pase al hueco para ${bestMate.name.split(' ')[0]}`;
          }
          continue;
        }
      }

      // 3. DRIBBLE FORWARD with lateral evasion around nearest defender!
      let dribbleTx = oppGoalX - attackDir * (cfg.halfWidth * 0.14);
      let dribbleTz = cfg.centerZ + Math.sin(match.matchClockSec * 1.4 + p.slot) * (cfg.halfDepth * 0.42);
      if (nearestOppDist < 4.5) {
        // Side-step away from defender!
        const awayZ = p.z >= nearestOppZ ? 1 : -1;
        dribbleTz = clamp(p.z + awayZ * 4.2, minZ + 1.8, maxZ - 1.8);
        if ((nearestOppX - p.x) * attackDir > 0) {
          dribbleTx = p.x + attackDir * 5.0;
        }
      }
      movePlayerToward(p, dribbleTx, dribbleTz, maxRunSpeed * 0.90, dt);
      p.x = clamp(p.x, minX + 0.6, maxX - 0.6);
      p.z = clamp(p.z, minZ + 0.6, maxZ - 0.6);
      continue;
    }

    // --- OUTFIELD NON-CARRIER AI: Press, Receive Pass, or Hold Tactical Formation ---
    const isPresser =
      (p.team === 'rojo' && p.slot === closestRedSlot) ||
      (p.team === 'azul' && p.slot === closestBlueSlot);
    const isPassTarget = b.ownerSlot < 0 && b.passTargetSlot === p.slot;

    let tx: number;
    let tz: number;
    let runSpeed = maxRunSpeed * 0.78;

    if (isPassTarget || (b.ownerSlot < 0 && isPresser)) {
      // Sprint directly to intercept loose ball or incoming pass!
      tx = clamp(b.x + b.vx * 0.18, minX + 0.8, maxX - 0.8);
      tz = clamp(b.z + b.vz * 0.18, minZ + 0.8, maxZ - 0.8);
      runSpeed = maxRunSpeed * 1.02;
    } else if (isPresser && possessionTeam !== p.team) {
      // Close down opponent ball carrier!
      tx = b.x - attackDir * 0.65;
      tz = b.z;
      runSpeed = maxRunSpeed * 0.96;
    } else {
      // Dynamic tactical team shape shifting with ball & possession!
      const teamHasBall = possessionTeam === p.team;
      let shiftX = ballNormX * cfg.halfWidth * 0.46;
      if (teamHasBall) {
        // Push up into attacking channels!
        shiftX += attackDir * (p.role === 'fw' ? cfg.halfWidth * 0.34 : p.role === 'mf' ? cfg.halfWidth * 0.22 : cfg.halfWidth * 0.10);
      } else {
        // Drop into compact defensive block!
        shiftX -= attackDir * (p.role === 'df' ? cfg.halfWidth * 0.16 : cfg.halfWidth * 0.10);
      }
      const shiftZ = ballNormZ * cfg.halfDepth * (p.role === 'df' ? 0.34 : 0.28);
      // Subtle off-the-ball movement weave so players look alive making runs
      const weaveX = Math.sin(match.matchClockSec * 1.15 + p.slot * 1.7) * 1.8 * scaleFactor;
      const weaveZ = Math.cos(match.matchClockSec * 0.95 + p.slot * 2.1) * 1.9 * scaleFactor;

      tx = clamp(p.homeX + shiftX + weaveX, minX + 2.2, maxX - 2.2);
      tz = clamp(p.homeZ + shiftZ + weaveZ, minZ + 1.4, maxZ - 1.4);
      runSpeed = maxRunSpeed * (teamHasBall && p.role === 'fw' ? 0.88 : 0.72);
    }

    movePlayerToward(p, tx, tz, runSpeed, dt, b.x, b.z);

    // Ball Control / Interception / Tackle check!
    const distToBall = Math.hypot(b.x - p.x, b.z - p.z);
    if (distToBall < 1.08 && b.y < 1.45 && p.tackleCooldown <= 0) {
      if (b.ownerSlot < 0) {
        // First-touch control of loose ball or pass!
        b.ownerSlot = p.slot;
        b.lastTouchTeam = p.team;
        b.lastTouchSlot = p.slot;
        b.passTargetSlot = -1;
        b.shotInFlight = false;
        b.carrierDribbleTime = 0;
      } else {
        const carrier = players[b.ownerSlot];
        if (carrier.team !== p.team && carrier.role !== 'gk' && b.carrierDribbleTime > 0.28) {
          // Clean dispossession tackle!
          if (nextMatchRand(match) < 0.36) {
            carrier.tackleCooldown = 0.75;
            b.ownerSlot = p.slot;
            b.lastTouchTeam = p.team;
            b.lastTouchSlot = p.slot;
            b.carrierDribbleTime = 0;
            p.action = 'kick';
            p.actionDuration = 0.28;
            p.actionTimer = 0.28;
            match.lastEventText = `¡Robo limpio de ${p.name.split(' ')[0]}!`;
          } else {
            p.tackleCooldown = 0.45;
          }
        }
      }
    }
  }

  // 3D. Subtle soft player-to-player spacing separation so teammates never clip inside each other
  for (let i = 0; i < nPlayers; i++) {
    const a = players[i];
    for (let j = i + 1; j < nPlayers; j++) {
      const c = players[j];
      const dx = c.x - a.x;
      const dz = c.z - a.z;
      const dSq = dx * dx + dz * dz;
      if (dSq > 0.0001 && dSq < 0.81) {
        const d = Math.sqrt(dSq);
        const push = (0.9 - d) * 0.35;
        const nx = (dx / d) * push;
        const nz = (dz / d) * push;
        a.x -= nx;
        a.z -= nz;
        c.x += nx;
        c.z += nz;
      }
    }
  }

  return scoredTeam;
}

/**
 * Manages ALL 51 live football matches across the entire campus with smart distance-based
 * simulation tiering (60Hz nearby, 20Hz mid-range, 4Hz distant) for silky-smooth FPS!
 */
export class FootballMatchManager {
  public readonly stadiumMatch: FootballMatchState;
  public readonly courtMatches: FootballMatchState[];
  public readonly allMatches: FootballMatchState[];

  constructor(
    stadiumConfig: FootballPitchConfig,
    courtConfigs: FootballPitchConfig[],
    stadiumNames?: string[],
    courtNames?: string[][],
  ) {
    this.stadiumMatch = createFootballMatch(stadiumConfig, stadiumNames);
    this.courtMatches = courtConfigs.map((cfg, i) =>
      createFootballMatch(cfg, courtNames?.[i]),
    );
    this.allMatches = [this.stadiumMatch, ...this.courtMatches];
  }

  public getMatchByCourtIndex(courtIndex: number): FootballMatchState | undefined {
    if (courtIndex === -1) return this.stadiumMatch;
    return this.courtMatches[courtIndex];
  }

  /**
   * Advances all 51 matches with zero GC. Returns `'rojo' | 'azul'` if a goal was scored
   * in the Gran Estadio Principal on this frame.
   */
  public stepAll(
    dt: number,
    playerX: number,
    playerZ: number,
    isOutdoor: boolean,
  ): { stadiumGoal: 'rojo' | 'azul' | null; stadiumMinuteChanged: boolean } {
    let stadiumGoal: 'rojo' | 'azul' | null = null;
    const prevMin = this.stadiumMatch.minute;

    // 1. Main Stadium: full 60Hz when outdoor & within 170m, smooth 15Hz otherwise
    const stDist = Math.hypot(
      this.stadiumMatch.config.centerX - playerX,
      this.stadiumMatch.config.centerZ - playerZ,
    );
    if (isOutdoor && stDist < 170) {
      stadiumGoal = stepFootballMatch(this.stadiumMatch, dt);
    } else {
      this.stadiumMatch.accumDt += dt;
      if (this.stadiumMatch.accumDt >= 0.066) {
        const step = Math.min(this.stadiumMatch.accumDt, 0.05);
        this.stadiumMatch.accumDt = 0;
        stadiumGoal = stepFootballMatch(this.stadiumMatch, step);
      }
    }

    // 2. All 50 Patio Football Pitches: distance-tiered 60Hz / 20Hz / 4Hz!
    for (let i = 0; i < this.courtMatches.length; i++) {
      const m = this.courtMatches[i];
      const dx = m.config.centerX - playerX;
      const dz = m.config.centerZ - playerZ;
      const distSq = dx * dx + dz * dz;

      if (isOutdoor && distSq < 88 * 88) {
        // Full 60Hz ultra-smooth real-time football!
        stepFootballMatch(m, dt);
      } else if (isOutdoor && distSq < 195 * 195) {
        // Smooth 20Hz mid-range simulation
        m.accumDt += dt;
        if (m.accumDt >= 0.05) {
          stepFootballMatch(m, Math.min(m.accumDt, 0.05));
          m.accumDt = 0;
        }
      } else {
        // Distant pitch background 4Hz tick so scores & positions evolve live!
        m.accumDt += dt;
        if (m.accumDt >= 0.25) {
          stepFootballMatch(m, 0.05);
          m.accumDt = 0;
        }
      }
    }

    return {
      stadiumGoal,
      stadiumMinuteChanged: this.stadiumMatch.minute !== prevMin,
    };
  }

  /**
   * Returns the nearest active football match if the player is standing beside or inside
   * the Main Stadium or any of the 50 Patio Football Pitches.
   */
  public getNearbyMatchForHud(playerX: number, playerZ: number, floor: number): FootballMatchState | null {
    if (floor !== 0) return null;

    // Check Main Stadium first
    const sc = this.stadiumMatch.config;
    if (
      Math.abs(playerX - sc.centerX) <= sc.halfWidth + 16 &&
      Math.abs(playerZ - sc.centerZ) <= sc.halfDepth + 15
    ) {
      return this.stadiumMatch;
    }

    // Quick bounding-box reject for the 50 patio football pitches (Z in [105..258])
    if (playerZ < 105 || playerZ > 258 || playerX < -232 || playerX > 232) {
      return null;
    }

    let best: FootballMatchState | null = null;
    let bestDistSq = 25 * 25;
    for (let i = 0; i < this.courtMatches.length; i++) {
      const m = this.courtMatches[i];
      const dx = playerX - m.config.centerX;
      const dz = playerZ - m.config.centerZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = m;
      }
    }
    return best;
  }
}
