import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  bakeCurveLut,
  finalizeStaticInstancedBounds,
  freezeStaticHierarchy,
  mergeStaticMeshesInGroup,
  sampleCurveLut,
} from './sceneOptimizer';
import {
  createFootballMatch,
  FootballMatchManager,
  getKitForPitch,
  PATIO_FORMATION,
  STADIUM_FORMATION,
  stepFootballMatch,
} from './footballMatchEngine';
import {
  ALL_INCIDENT_BLUEPRINTS,
  createSeededRng,
  createSentParteRecord,
  evaluateParteFairness,
  generateStudentIncident,
  getTotalParentRepliesCount,
  getTotalPossibleSituationsCount,
  getTotalUniqueMotivesCount,
  resetIncidentHistory,
  resetParentReplyHistory,
  resolveIncidentMotiveByIndex,
  resolveParentReplyByIndex,
  validateParteSubmission,
} from './incidents';
import {
  advanceDialogue,
  createInitialDialogue,
  getProximityGreeting,
} from './dialogues';
import {
  ALL_FLOORS,
  AMUSEMENT_PARK,
  ATHLETICS_TRACK,
  BASKETBALL_COURTS,
  CAMPUS_OUTDOOR_BOUNDS,
  CAR_COLLIDERS,
  CLASSROOM_SPECS,
  computeGroundHeight,
  DIRECTOR_CAR_SPAWN,
  ELEVATOR_SHAFT,
  FLOOR_HEIGHT,
  FOOTBALL_COURTS,
  getLocationAt,
  GIANT_GYM,
  MAIN_STADIUM,
  MEGA_OFFICE_BOUNDS,
  MISSION_CENTER,
  NUM_FLOORS,
  OFFICE_WAITING_SEATS,
  OLYMPIC_POOL,
  PARKED_TEACHER_CARS,
  PRINCIPAL_DESK_POS,
  resolvePlayerMovement,
  SCHOOL_NPCS,
  SCHOOL_ROOMS,
  SHOW_PAVILION,
  STAIR_RAMPS,
  SWIMMING_POOLS,
  TEACHER_PARKING,
  TENNIS_COURTS,
  TOTAL_RUDE_STUDENTS_COUNT,
  TOTAL_STAFF_COUNT,
  TOTAL_STUDENTS_COUNT,
} from './schoolLayout';
import {
  getCarGear,
  getCarSpeedKmh,
  stepCarPhysics,
  type CarState,
} from './carPhysics';
import { computeSobelNormal, tileableFbm } from './pbrTextures';
import {
  computeDirectorRank,
  computeWaypointNavigation,
  formatMissionTimer,
  getDirectorMissionByNumber,
  MISSION_CATEGORIES,
  MISSION_HQ_WAYPOINT,
  queryMissionCatalog,
  resolveMissionStageChoice,
  startDirectorMission,
  TOTAL_DIRECTOR_MISSIONS,
} from './directorMissions';

test('mega campus has 20 floors, 156 A-Z classrooms, 20 bathrooms, 10x mega office with 36 waiting seats, stadium, pavilion, and 50/35/45 courts', () => {
  assert.equal(NUM_FLOORS, 20);
  assert.equal(STAIR_RAMPS.length, 19);

  // 6 courses (1º..4º ESO, 1º..2º Bach) x 26 letters (A..Z) = 156 classrooms!
  assert.equal(CLASSROOM_SPECS.length, 156);
  for (const course of ['1º ESO', '2º ESO', '3º ESO', '4º ESO', '1º Bach', '2º Bach']) {
    const letters = new Set(CLASSROOM_SPECS.filter((c) => c.course === course).map((c) => c.letter));
    assert.equal(letters.size, 26, `Expected A..Z (26) classes for ${course}`);
  }

  // 20 bathrooms (one on every single floor 0..19)
  const bathrooms = SCHOOL_ROOMS.filter((r) => r.category === 'bano');
  assert.equal(bathrooms.length, 20);

  // 10x Mega Principal Office (~2,000 m²) with 36 waiting seats & 36 seated waiting students
  const officeArea =
    (MEGA_OFFICE_BOUNDS.maxX - MEGA_OFFICE_BOUNDS.minX) *
    (MEGA_OFFICE_BOUNDS.maxZ - MEGA_OFFICE_BOUNDS.minZ);
  assert.equal(officeArea, 2000);
  assert.equal(OFFICE_WAITING_SEATS.length, 36);
  const waitingStudents = SCHOOL_NPCS.filter((n) => n.isWaitingInOffice && n.seated);
  assert.equal(waitingStudents.length, 36);

  // 50 Football (each with mini-grada spectators) + 35 Basketball + 45 Tennis = 130 courts!
  assert.equal(FOOTBALL_COURTS.length, 50);
  assert.equal(BASKETBALL_COURTS.length, 35);
  assert.equal(TENNIS_COURTS.length, 45);

  // Unique students across all 156 classrooms + plenty of rude/insulting students!
  assert.ok(TOTAL_STUDENTS_COUNT > 1500, `Expected >1500 students, got ${TOTAL_STUDENTS_COUNT}`);
  assert.ok(TOTAL_STAFF_COUNT >= 180, `Expected >=180 staff, got ${TOTAL_STAFF_COUNT}`);
  assert.ok(TOTAL_RUDE_STUDENTS_COUNT >= 100, `Expected >=100 rude students, got ${TOTAL_RUDE_STUDENTS_COUNT}`);

  // Verify every single one of the 156 classrooms has distinct students
  const classStudentNames = new Set(
    SCHOOL_NPCS.filter((n) => n.id.startsWith('stu_cls_')).map((n) => n.name),
  );
  assert.equal(classStudentNames.size, 156 * 6);
});

test('incident generator produces millions of distinct combinatorial situations', () => {
  const total = getTotalPossibleSituationsCount();
  assert.ok(total > 1_000_000, `Expected >1M situations, got ${total}`);

  const rng = createSeededRng(42);
  const a = generateStudentIncident(1, { rng });
  const b = generateStudentIncident(2, { rng });
  assert.notEqual(a.studentName, b.studentName);
  assert.ok(a.teacherReport.length > 20);
});

test('parte validation and fairness evaluation work accurately', () => {
  const invalidBoth = validateParteSubmission({
    principalNotes: 'corto',
    hasSignature: false,
    severity: 'grave',
    sanction: 'sin_recreo',
  });
  assert.equal(invalidBoth.valid, false);
  assert.equal(invalidBoth.errors.length, 2);

  const rng = createSeededRng(101);
  const inc = generateStudentIncident(1, { rng });
  const evalJusto = evaluateParteFairness(inc, inc.recommendedSeverity, inc.recommendedSanction);
  assert.equal(evalJusto.fairness, 'justo');
  assert.ok(evalJusto.orderDelta > 0);

  const sent = createSentParteRecord({
    incident: inc,
    expedienteIndex: 1,
    severity: inc.recommendedSeverity,
    sanction: inc.recommendedSanction,
    principalNotes: 'Hechos comprobados en presencia del tutor de curso.',
    signedBy: 'Dirección IES ADRIAN NEIRA',
    signatureDataUrl: 'data:image/png;base64,stub',
    clockTime: '09:42',
    rng,
  });
  assert.equal(sent.record.expedienteNum, 'IES-2026-0001');
});

test('rude/gamberro students throw insults, allow confrontation, and can be cited immediately to office', () => {
  const rudeNpc = SCHOOL_NPCS.find((n) => n.isRude && n.role === 'gamberro');
  assert.ok(rudeNpc, 'Expected rude gamberro NPC');

  const insultBark = getProximityGreeting(rudeNpc, 1, createSeededRng(11));
  assert.ok(insultBark.length > 20);

  const initial = createInitialDialogue(rudeNpc, false, createSeededRng(12));
  assert.equal(initial.turns.length, 1);
  assert.ok(initial.options.some((o) => o.action === 'confront_insult'));
  assert.ok(initial.options.some((o) => o.action === 'cite_office'));

  const turn2 = advanceDialogue(initial, 'confront_insult', {
    partesSentCount: 2,
    orderScore: 80,
    rng: createSeededRng(13),
  });
  assert.ok(turn2.next);
  assert.equal(turn2.next.turns.length, 3);
  assert.ok(turn2.orderDelta > 0);

  const turn3 = advanceDialogue(turn2.next, 'cite_office', {
    partesSentCount: 2,
    orderScore: 81,
    rng: createSeededRng(14),
  });
  assert.equal(turn3.shouldCiteToOffice, true);
  assert.ok(turn3.next);
  assert.equal(turn3.next.citedAlready, true);
  assert.equal(turn3.next.turns.length, 5);
});

test('player can walk cleanly from Mega 10x Despacho to Pasillo, Stadium, Pavilion, and all 130 courts', () => {
  let x = PRINCIPAL_DESK_POS.standUpX;
  let y = 0;
  let z = PRINCIPAL_DESK_POS.standUpZ;
  assert.equal(getLocationAt(x, y, z).room?.id, 'despacho');

  // Walk South through Mega Office aisle out the grand doors at (-27, -3.5) into Pasillo PB
  for (let i = 0; i < 120; i++) {
    const targetX = x + (-27 - x) * 0.15;
    const targetZ = z + 0.35;
    const res = resolvePlayerMovement(x, y, z, targetX, targetZ);
    x = res.x;
    y = res.y;
    z = res.z;
    if (z >= 0) break;
  }
  assert.equal(getLocationAt(x, y, z).room?.id, 'pasillo_pb');

  assert.equal(getLocationAt(MAIN_STADIUM.centerX, 0, MAIN_STADIUM.centerZ).room?.id, 'estadio_principal');
  assert.equal(getLocationAt(SHOW_PAVILION.centerX, 0, SHOW_PAVILION.centerZ).room?.id, 'pabellon_espectaculos');
  assert.equal(getLocationAt(FOOTBALL_COURTS[0].centerX, 0, FOOTBALL_COURTS[0].centerZ).roomName, 'Pista de Fútbol 1');
  assert.equal(getLocationAt(BASKETBALL_COURTS[0].centerX, 0, BASKETBALL_COURTS[0].centerZ).roomName, 'Pista de Baloncesto 1');
  assert.equal(getLocationAt(TENNIS_COURTS[0].centerX, 0, TENNIS_COURTS[0].centerZ).roomName, 'Pista de Tenis 1');
});

test('staircases smoothly elevate player all the way from Planta Baja (0) to 19ª Planta (19)', () => {
  let y = 0;
  for (const ramp of STAIR_RAMPS) {
    let x = (ramp.minX + ramp.maxX) / 2;
    let z = ramp.startZ - 0.3;
    for (let i = 0; i < 50; i++) {
      const res = resolvePlayerMovement(x, y, z, x, z + 0.22);
      x = res.x;
      y = res.y;
      z = res.z;
      if (z >= ramp.endZ + 0.6) break;
    }
    const expectedY = ramp.toFloor * FLOOR_HEIGHT;
    assert.ok(
      Math.abs(y - expectedY) < 0.05,
      `Expected Floor ${ramp.toFloor} elevation ${expectedY}, got ${y}`,
    );
    assert.equal(getLocationAt(x, y, z).floor, ramp.toFloor);
  }

  const midTop = computeGroundHeight(-6.75, 6.0, 18 * FLOOR_HEIGHT + 2.0);
  assert.equal(midTop.onStair, true);
  assert.ok(midTop.y > 18 * FLOOR_HEIGHT + 1.5 && midTop.y < 19 * FLOOR_HEIGHT);
});

test('20-floor elevator, 7 pools + Olympic competition pool with immense grandstand, and giant patio gym exist and are accessible', () => {
  // Elevator accessible on ALL 20 floors (walking cleanly from corridor Z=0 into cabin Z=5.0)
  for (const fl of ALL_FLOORS) {
    let x = ELEVATOR_SHAFT.standX;
    let y = fl * FLOOR_HEIGHT;
    let z = 0.0;
    for (let i = 0; i < 30; i++) {
      const res = resolvePlayerMovement(x, y, z, x, z + 0.18);
      x = res.x;
      y = res.y;
      z = res.z;
    }
    assert.ok(z >= ELEVATOR_SHAFT.minZ + 0.8, `Could not walk into elevator on floor ${fl}, stuck at z=${z}`);
    const loc = getLocationAt(x, y, z);
    assert.equal(loc.floor, fl);
    assert.ok(loc.roomName.includes('Ascensor'), `Expected Ascensor location on floor ${fl}, got ${loc.roomName}`);
  }

  // 7 Recreational Pools + 1 Olympic Competition Pool with 8-tier immense grandstand (168 spectators!)
  assert.equal(SWIMMING_POOLS.length, 7);
  assert.equal(OLYMPIC_POOL.lanes, 8);
  assert.equal(OLYMPIC_POOL.grandstandTiers, 8);
  const swimmers = SCHOOL_NPCS.filter((n) => n.role === 'nadador');
  assert.equal(swimmers.length, 7 * 3 + 8); // 21 recreational + 8 Olympic racers
  const olySpectators = SCHOOL_NPCS.filter((n) => n.roomId === 'piscina_olimpica' && n.role === 'espectador');
  assert.equal(olySpectators.length, 168);

  // Giant Patio Gym Cubicle 10× (180m × 140m = 25,200 m², >10× original 2,464 m²)
  const gymArea = GIANT_GYM.halfWidth * 2 * (GIANT_GYM.halfDepth * 2);
  assert.ok(gymArea >= 24_640, `Expected 10x Giant Gym >= 24,640 m², got ${gymArea}`);
  assert.ok(GIANT_GYM.name.includes('IES ADRIAN NEIRA'));
  assert.equal(getLocationAt(GIANT_GYM.centerX, 0, GIANT_GYM.centerZ).room?.id, 'gimnasio_gigante');
  assert.equal(getLocationAt(OLYMPIC_POOL.centerX, 0, OLYMPIC_POOL.centerZ).room?.id, 'piscina_olimpica');
  assert.equal(getLocationAt(SWIMMING_POOLS[0].centerX, 0, SWIMMING_POOLS[0].centerZ).roomName, SWIMMING_POOLS[0].name);
  const gymTrainers = SCHOOL_NPCS.filter((n) => n.roomId === 'gimnasio_gigante' && n.role === 'entrenador');
  const gymAthletes = SCHOOL_NPCS.filter((n) => n.roomId === 'gimnasio_gigante' && !n.isStaff);
  assert.equal(gymTrainers.length, 5);
  assert.equal(gymAthletes.length, 48);
});

test('expanded Spanish dialogue library covers swimming, gym, elevator, anecdotes, advice, and rules', () => {
  const rng = createSeededRng(77);
  const olyCoach = SCHOOL_NPCS.find((n) => n.roomId === 'piscina_olimpica' && n.role === 'entrenador');
  const gymAthlete = SCHOOL_NPCS.find((n) => n.roomId === 'gimnasio_gigante' && n.role === 'gimnasio');
  assert.ok(olyCoach && gymAthlete);

  let dlg = createInitialDialogue(olyCoach, false, rng);
  assert.ok(dlg.turns[0].text.length > 30);
  const s1 = advanceDialogue(dlg, 'ask_sports', { rng });
  assert.ok(s1.next && s1.next.turns[s1.next.turns.length - 1].text.length > 35);
  const s2 = advanceDialogue(s1.next!, 'ask_facilities', { rng });
  assert.ok(s2.next && s2.next.turns[s2.next.turns.length - 1].text.length > 35);
  const s3 = advanceDialogue(s2.next!, 'ask_anecdote', { rng });
  assert.ok(s3.next && s3.next.turns[s3.next.turns.length - 1].text.length > 35);
  const s4 = advanceDialogue(s3.next!, 'ask_advice', { rng });
  assert.ok(s4.next && s4.next.turns[s4.next.turns.length - 1].text.length > 35);

  const gymGreet = getProximityGreeting(gymAthlete, 0, rng);
  assert.ok(gymGreet.length > 20);
});

test('7x Giant Amusement Park (right flank), Athletics Track (left flank), and 7x Teachers Parking (360 cars + Director Car) exist cleanly with IES ADRIAN NEIRA branding', () => {
  // Right flank (+X) 7× Amusement Park (>= 7× original 24,924 m² = 174,468 m²)
  assert.ok(AMUSEMENT_PARK.minX > 52, 'Amusement park should be on right (+X) flank of institute');
  const parkArea = (AMUSEMENT_PARK.maxX - AMUSEMENT_PARK.minX) * (AMUSEMENT_PARK.maxZ - AMUSEMENT_PARK.minZ);
  assert.ok(parkArea >= 174_468, `Expected 7x Amusement Park >= 174,468 m², got ${parkArea}`);
  assert.equal(getLocationAt(AMUSEMENT_PARK.centerX, 0, AMUSEMENT_PARK.centerZ).room?.id, 'parque_atracciones');
  const parkOps = SCHOOL_NPCS.filter((n) => n.role === 'operador_parque');
  assert.equal(parkOps.length, 10);

  // Left flank (-X) Athletics Track
  assert.ok(ATHLETICS_TRACK.maxX < -52, 'Athletics track should be on left (-X) flank of institute');
  assert.equal(ATHLETICS_TRACK.lanes, 8);
  assert.ok(ATHLETICS_TRACK.name.includes('IES ADRIAN NEIRA'));
  assert.equal(getLocationAt(ATHLETICS_TRACK.centerX, 0, ATHLETICS_TRACK.centerZ).room?.id, 'pista_atletismo');
  const trackAthletes = SCHOOL_NPCS.filter((n) => n.role === 'atleta');
  assert.equal(trackAthletes.length, 8);
  const trackFans = SCHOOL_NPCS.filter((n) => n.roomId === 'pista_atletismo' && n.role === 'espectador');
  assert.equal(trackFans.length, 40);

  // 7× Teachers' Parking Lot (>= 7× original 8,112 m² = 56,784 m², 360 parked cars + Director's VIP Car!)
  const southForecourtArea = (52 - -52) * (-50 - -140);
  const northDeckArea =
    (TEACHER_PARKING.maxX - TEACHER_PARKING.minX) *
    (TEACHER_PARKING.northDeckMaxZ - TEACHER_PARKING.northDeckMinZ);
  const totalParkingArea = southForecourtArea + northDeckArea;
  assert.ok(totalParkingArea >= 56_784, `Expected 7x Parking >= 56,784 m², got ${totalParkingArea}`);
  assert.equal(PARKED_TEACHER_CARS.length, 360);
  assert.equal(getLocationAt(DIRECTOR_CAR_SPAWN.x, 0, DIRECTOR_CAR_SPAWN.z).room?.id, 'parking_profesores');
  assert.equal(getLocationAt(TEACHER_PARKING.centerX, 0, TEACHER_PARKING.centerZ).room?.id, 'parking_profesores');
  assert.equal(getLocationAt(-180, 0, -230).room?.id, 'parking_profesores');

  // Verify Spanish dialogue scripts for new roles & zones with IES ADRIAN NEIRA branding
  const rng = createSeededRng(303);
  const parkOp = parkOps[0];
  const athlete = trackAthletes[0];
  assert.ok(getProximityGreeting(parkOp, 0, rng).length > 25);
  assert.ok(getProximityGreeting(athlete, 0, rng).length > 25);
  const opDlg = createInitialDialogue(parkOp, false, rng);
  const opRoom = advanceDialogue(opDlg, 'room_talk', { rng });
  assert.ok(opRoom.next && opRoom.next.turns[opRoom.next.turns.length - 1].text.includes('IES ADRIAN NEIRA'));
});

test('upper school floors feature realistic 90-degree turning corridors with corner walls and sunlit wrap-around galleries', () => {
  const fl = 5;
  const flY = fl * FLOOR_HEIGHT;

  // 1. Walking straight West from center (X=0, Z=0) MUST be blocked by the 90-degree corner partition at X=-22!
  let bx = -10;
  let by = flY;
  let bz = 0;
  for (let i = 0; i < 90; i++) {
    const res = resolvePlayerMovement(bx, by, bz, bx - 0.25, bz);
    bx = res.x;
    by = res.y;
    bz = res.z;
  }
  assert.ok(bx > -22.0, `Expected corner wall at X=-22 to force a 90-degree turn, but passed through to X=${bx}`);

  // 2. Taking the 90-degree turn South into the sunlit turning gallery (Z=9.4), turning West past X=-22 to X=-48.5, and turning North back to Z=0 reaches the West Wing cleanly!
  let x = -18.5;
  let y = flY;
  let z = 0;
  // Turn South down corner corridor (-22..-15.5) to South Gallery Z=9.4
  for (let i = 0; i < 60; i++) {
    const res = resolvePlayerMovement(x, y, z, x, Math.min(9.4, z + 0.22));
    x = res.x;
    y = res.y;
    z = res.z;
  }
  assert.ok(z >= 9.0, `Expected to turn South into gallery Z>=9.0, stuck at z=${z}`);

  // Turn West along South-West Gallery all the way to West End Turn (X=-48.5)
  for (let i = 0; i < 160; i++) {
    const res = resolvePlayerMovement(x, y, z, Math.max(-48.5, x - 0.25), z);
    x = res.x;
    y = res.y;
    z = res.z;
  }
  assert.ok(x <= -47.5, `Expected to walk along South-West turning gallery to X<=-47.5, stuck at x=${x}`);

  // Turn North back into the West Wing classroom corridor (Z=0)
  for (let i = 0; i < 60; i++) {
    const res = resolvePlayerMovement(x, y, z, x, Math.max(0, z - 0.22));
    x = res.x;
    y = res.y;
    z = res.z;
  }
  assert.ok(z <= 0.5 && x <= -47.5, `Expected to complete 90-degree U-turn into West Wing at Z<=0.5, got (${x}, ${z})`);
  assert.equal(getLocationAt(x, y, z).floor, fl);
});

test('Director Car drives smoothly from VIP Parking Bay down East Avenue straight into the Mega Patio and respects solid building walls', () => {
  let car: CarState = {
    x: DIRECTOR_CAR_SPAWN.x,
    z: DIRECTOR_CAR_SPAWN.z,
    yaw: DIRECTOR_CAR_SPAWN.yaw, // Facing East (+X) out of VIP bay
    speed: 0,
    steerAngle: 0,
    wheelSpin: 0,
  };
  assert.equal(getCarGear(car.speed), 'P');
  assert.equal(getCarSpeedKmh(car.speed), 0);

  // 1. Accelerate East out of Parking Bay onto the 16m East Avenue (X ~ 60)
  for (let i = 0; i < 45; i++) {
    const res = stepCarPhysics(
      car,
      { throttle: true, brakeReverse: false, steerLeft: false, steerRight: false, handbrake: false, turbo: false },
      0.04,
      CAR_COLLIDERS,
      CAMPUS_OUTDOOR_BOUNDS,
    );
    car = res.state;
    assert.equal(res.hitWall, false, `Unexpected wall hit leaving VIP bay at x=${car.x}, z=${car.z}`);
    if (car.x >= 59.5) break;
  }
  assert.ok(car.x >= 58.5, `Expected car to reach East Avenue X>=58.5, got ${car.x}`);
  assert.equal(getCarGear(car.speed), 'D');
  assert.ok(getCarSpeedKmh(car.speed) > 25);

  // 2. Align South down East Avenue (X = 60, yaw = Math.PI) and drive straight into the Mega Patio (Z > 110)!
  car = { ...car, x: 60, yaw: Math.PI };
  for (let i = 0; i < 160; i++) {
    const res = stepCarPhysics(
      car,
      { throttle: true, brakeReverse: false, steerLeft: false, steerRight: false, handbrake: false, turbo: true },
      0.04,
      CAR_COLLIDERS,
      CAMPUS_OUTDOOR_BOUNDS,
    );
    car = res.state;
    assert.equal(res.hitWall, false, `Unexpected obstacle on East Avenue -> Patio at x=${car.x}, z=${car.z}`);
    if (car.z > 112) break;
  }
  assert.ok(car.z > 112, `Expected car to cruise cleanly into the Mega Patio (Z>112), got z=${car.z}`);
  assert.ok(getCarSpeedKmh(car.speed) >= 90, `Expected high patio cruising speed, got ${getCarSpeedKmh(car.speed)} km/h`);

  // 3. Test handbrake + reverse gear + solid collision with school building wall
  for (let i = 0; i < 40; i++) {
    car = stepCarPhysics(
      car,
      { throttle: false, brakeReverse: false, steerLeft: false, steerRight: false, handbrake: true, turbo: false },
      0.04,
      CAR_COLLIDERS,
      CAMPUS_OUTDOOR_BOUNDS,
    ).state;
  }
  assert.equal(getCarGear(car.speed), 'P');

  for (let i = 0; i < 15; i++) {
    car = stepCarPhysics(
      car,
      { throttle: false, brakeReverse: true, steerLeft: true, steerRight: false, handbrake: false, turbo: false },
      0.04,
      CAR_COLLIDERS,
      CAMPUS_OUTDOOR_BOUNDS,
    ).state;
  }
  assert.equal(getCarGear(car.speed), 'R');

  // Verify car cannot penetrate the 20-story school building facade at Z = 12.4
  let wallTest: CarState = { x: 0, z: 16, yaw: 0, speed: 18, steerAngle: 0, wheelSpin: 0 };
  let collided = false;
  for (let i = 0; i < 20; i++) {
    const res = stepCarPhysics(
      wallTest,
      { throttle: true, brakeReverse: false, steerLeft: false, steerRight: false, handbrake: false, turbo: false },
      0.04,
      CAR_COLLIDERS,
      CAMPUS_OUTDOOR_BOUNDS,
    );
    wallTest = res.state;
    if (res.hitWall) collided = true;
  }
  assert.equal(collided, true);
  assert.ok(wallTest.z >= 13.8, `Car should stop cleanly outside school building wall, got z=${wallTest.z}`);
});

test('procedural PBR normal generator produces unit-length tangent normals and seamlessly tileable fBm noise', () => {
  // Flat heightfield yields straight-up tangent normal (0, 0, 1)
  const flat = computeSobelNormal(0.5, 0.5, 0.5, 0.5, 2.5);
  assert.deepEqual(flat, { nx: 0, ny: 0, nz: 1 });

  // Sloped heightfield yields normalized tangent vector pointing in positive Z hemisphere
  const sloped = computeSobelNormal(0.1, 0.85, 0.25, 0.7, 3.0);
  const len = Math.hypot(sloped.nx, sloped.ny, sloped.nz);
  assert.ok(Math.abs(len - 1) < 1e-6, `Expected unit normal length, got ${len}`);
  assert.ok(sloped.nz > 0, `Expected positive Z hemisphere, got ${sloped.nz}`);
  assert.ok(sloped.nx < 0, `Expected negative dH/dx slope, got ${sloped.nx}`);

  // Seamless tileable fBm wraps identically across UV boundaries (0 and 1)
  const a0 = tileableFbm(0.0, 0.37, 8, 4, 17);
  const a1 = tileableFbm(1.0, 0.37, 8, 4, 17);
  const b0 = tileableFbm(0.62, 0.0, 8, 4, 17);
  const b1 = tileableFbm(0.62, 1.0, 8, 4, 17);
  assert.ok(Math.abs(a0 - a1) < 1e-9, `Expected X-tileable periodicity, got ${a0} vs ${a1}`);
  assert.ok(Math.abs(b0 - b1) < 1e-9, `Expected Y-tileable periodicity, got ${b0} vs ${b1}`);
  assert.ok(a0 >= 0 && a0 <= 1 && b0 >= 0 && b0 <= 1);
});

test('Jefatura catalog provides 5,292 distinct, grammatical, non-repeating incident motives across 18 categories', () => {
  const totalMotives = getTotalUniqueMotivesCount();
  assert.ok(totalMotives >= 5000, `Expected >= 5,000 unique motives, got ${totalMotives}`);
  assert.equal(totalMotives, 5292);
  assert.equal(ALL_INCIDENT_BLUEPRINTS.length, 126);

  const categories = new Set(ALL_INCIDENT_BLUEPRINTS.map((bp) => bp.category));
  assert.equal(categories.size, 18);

  const seenTitles = new Set<string>();
  const seenActions = new Set<string>();

  for (let i = 0; i < totalMotives; i++) {
    const m = resolveIncidentMotiveByIndex(i);
    assert.ok(m.title.length >= 20, `Title too short at #${i}: ${m.title}`);
    assert.ok(m.action.length >= 35, `Action too short at #${i}: ${m.action}`);
    assert.ok(m.confession.length >= 30, `Confession too short at #${i}: ${m.confession}`);
    assert.ok(m.excuse.length >= 18, `Excuse too short at #${i}: ${m.excuse}`);
    for (const txt of [m.title, m.action, m.confession, m.excuse]) {
      assert.ok(!txt.includes('{') && !txt.includes('}') && !txt.includes('undefined'), `Malformed text at #${i}: ${txt}`);
      assert.ok(!txt.includes('  '), `Double space at #${i}: ${txt}`);
    }
    assert.ok(!seenTitles.has(m.title), `Duplicate motive title at #${i}: ${m.title}`);
    assert.ok(!seenActions.has(m.action), `Duplicate motive action at #${i}: ${m.action}`);
    seenTitles.add(m.title);
    seenActions.add(m.action);
  }

  // Runtime anti-repetition check across 200 consecutive Jefatura students
  resetIncidentHistory();
  const drawnMotives = new Set<number>();
  const drawnCategories = new Set<string>();
  let prevCategory = '';
  for (let i = 0; i < 200; i++) {
    const inc = generateStudentIncident(i + 1);
    assert.ok(inc.motiveNumber !== undefined && inc.motiveNumber >= 1 && inc.motiveNumber <= totalMotives);
    assert.equal(inc.totalMotives, totalMotives);
    assert.ok(inc.incidentCategory);
    assert.notEqual(inc.incidentCategory, prevCategory, `Back-to-back repeated category at draw ${i}: ${inc.incidentCategory}`);
    prevCategory = inc.incidentCategory!;
    drawnMotives.add(inc.motiveNumber!);
    drawnCategories.add(inc.incidentCategory!);
  }
  assert.equal(drawnMotives.size, 200, `Expected 200/200 distinct motives in a row, got ${drawnMotives.size}`);
  assert.equal(drawnCategories.size, 18, `Expected all 18 categories represented in 200 draws, got ${drawnCategories.size}`);
});

test('Parent reply engine provides 11,664 distinct replies adapted to both teacher report and Director sanction/notes', () => {
  const totalReplies = getTotalParentRepliesCount();
  assert.ok(totalReplies >= 10000, `Expected >= 10,000 parent replies, got ${totalReplies}`);
  assert.equal(totalReplies, 11664);

  // Exhaustively verify all 11,664 base catalog replies are unique and clean Spanish
  const seenReplies = new Set<string>();
  for (let i = 0; i < totalReplies; i++) {
    const r = resolveParentReplyByIndex(i);
    assert.ok(r.text.length >= 90, `Reply too short at #${i}: ${r.text}`);
    assert.ok(!r.text.includes('{') && !r.text.includes('}') && !r.text.includes('undefined'), `Malformed reply at #${i}: ${r.text}`);
    assert.ok(!r.text.includes('  '), `Double space in reply #${i}: ${r.text}`);
    assert.ok(!seenReplies.has(r.text), `Duplicate parent reply at #${i}: ${r.text}`);
    seenReplies.add(r.text);
  }

  // Verify deep adaptation to BOTH teacher report AND Director's sanction & custom written notes
  resetParentReplyHistory();
  const rng = createSeededRng(909);
  const inc = generateStudentIncident(1, { rng, forcedMotiveIndex: 2500 }); // Parque NeiraLand 7×

  const sentDamage = createSentParteRecord({
    incident: inc,
    expedienteIndex: 1,
    severity: 'grave',
    sanction: 'tareas_tarde',
    principalNotes: 'Debe reparar y limpiar los desperfectos causados en el puesto.',
    signedBy: 'Dirección IES ADRIAN NEIRA',
    signatureDataUrl: 'data:image/png;base64,stub',
    clockTime: '10:15',
    rng: createSeededRng(11),
  });
  assert.ok(sentDamage.record.parentReply.includes(inc.reporterTeacher), 'Reply should mention teacher reporter');
  assert.ok(sentDamage.record.parentReply.includes(inc.location), 'Reply should mention incident location');
  assert.ok(
    /reparar|dañ|desperfect|limpi|reposición/i.test(sentDamage.record.parentReply),
    `Reply should adapt to Director's damage note: ${sentDamage.record.parentReply}`,
  );
  assert.ok(sentDamage.record.parentReplyNumber! >= 1 && sentDamage.record.parentReplyNumber! <= totalReplies);
  assert.equal(sentDamage.record.totalParentReplies, totalReplies);

  // Verify custom free-text note quoting by Director
  const sentCustom = createSentParteRecord({
    incident: inc,
    expedienteIndex: 2,
    severity: 'muy_grave',
    sanction: 'expulsion_3_dias',
    principalNotes: 'Se puso a tocar el acordeón encima de la cabina roja cantando ópera',
    signedBy: 'Dirección IES ADRIAN NEIRA',
    signatureDataUrl: 'data:image/png;base64,stub',
    clockTime: '10:22',
    rng: createSeededRng(22),
  });
  assert.ok(
    sentCustom.record.parentReply.includes('Se puso a tocar el acordeón'),
    `Reply should directly quote Director's custom free-text note: ${sentCustom.record.parentReply}`,
  );
  assert.ok(
    /tres días|expulsión/i.test(sentCustom.record.parentReply),
    `Reply should directly reference Director's 3-day expulsion sanction: ${sentCustom.record.parentReply}`,
  );
});

test('Centro de Misiones sits on open ground directly in front of the 10x Gym and offers 5,400 unique ~5-min 5-stage Director missions', () => {
  // 1. Spatial placement directly in front of GIANT_GYM South entrance (Z=172) without overlap
  const gymSouthZ = GIANT_GYM.centerZ + GIANT_GYM.halfDepth; // 172
  assert.equal(MISSION_CENTER.centerX, GIANT_GYM.centerX);
  assert.ok(MISSION_CENTER.plazaMinZ > gymSouthZ, 'Mission Center plaza must sit cleanly in front of Gym South wall');
  assert.equal(getLocationAt(MISSION_CENTER.centerX, 0, MISSION_CENTER.centerZ).room?.id, 'centro_misiones');

  // Verify player can walk cleanly from outside Gym South portal (Z=176) right up to Mission Center desk (Z=207.2)!
  let wx = MISSION_CENTER.centerX;
  let wy = 0;
  let wz = 176;
  for (let i = 0; i < 160; i++) {
    const res = resolvePlayerMovement(wx, wy, wz, wx, Math.min(206.2, wz + 0.25));
    wx = res.x;
    wy = res.y;
    wz = res.z;
    if (wz >= 205.8) break;
  }
  assert.ok(wz >= 205.5, `Expected unobstructed walk from Gym front into Mission Center terminal, stuck at z=${wz}`);

  // 2. Verify > 5,000 (5,400) unique missions across 12 comedic categories
  assert.ok(TOTAL_DIRECTOR_MISSIONS >= 5000, `Expected >= 5000 missions, got ${TOTAL_DIRECTOR_MISSIONS}`);
  assert.equal(TOTAL_DIRECTOR_MISSIONS, 5400);
  assert.equal(MISSION_CATEGORIES.length, 12);

  const seenTitles = new Set<string>();
  for (let n = 1; n <= TOTAL_DIRECTOR_MISSIONS; n++) {
    const m = getDirectorMissionByNumber(n);
    assert.equal(m.missionNumber, n);
    assert.equal(m.stages.length, 5);
    assert.ok(m.estimatedSeconds >= 270 && m.estimatedSeconds <= 345, `Mission #${n} duration should be ~5 min, got ${m.estimatedSeconds}s`);
    assert.ok(!seenTitles.has(m.title), `Duplicate mission title at #${n}: ${m.title}`);
    seenTitles.add(m.title);
    assert.equal(m.stages[4].waypoint.roomId, MISSION_HQ_WAYPOINT.roomId);
    // Spot-check waypoint bounds inside campus
    if (n % 50 === 1) {
      for (const st of m.stages) {
        assert.ok(
          st.waypoint.x >= CAMPUS_OUTDOOR_BOUNDS.minX && st.waypoint.x <= CAMPUS_OUTDOOR_BOUNDS.maxX,
          `Waypoint X out of bounds for mission #${n}: ${st.waypoint.x}`,
        );
        assert.ok(
          st.waypoint.z >= CAMPUS_OUTDOOR_BOUNDS.minZ && st.waypoint.z <= CAMPUS_OUTDOOR_BOUNDS.maxZ,
          `Waypoint Z out of bounds for mission #${n}: ${st.waypoint.z}`,
        );
        assert.equal(st.choices.length, 3);
      }
    }
  }

  // 3. Verify fast catalog search, numeric jump & category filtering
  const jump = queryMissionCatalog({ search: '#4321' });
  assert.equal(jump.totalMatches, 1);
  assert.equal(jump.items[0].missionNumber, 4321);

  const gymCat = queryMissionCatalog({ categoryId: 'gimnasio', page: 1, pageSize: 20 });
  assert.equal(gymCat.totalMatches, 450);
  assert.equal(gymCat.items.length, 20);
  assert.ok(gymCat.items.every((it) => it.categoryId === 'gimnasio'));

  // 4. Full 5-stage playable state machine + navigation + timer + rank progression
  let state = startDirectorMission(142);
  assert.equal(state.currentStageIndex, 0);
  assert.equal(state.completed, false);
  assert.equal(formatMissionTimer(305), '05:05');

  const nav = computeWaypointNavigation(368, 210, 0, state.mission.stages[0].waypoint);
  assert.ok(nav.distanceMeters >= 0 && nav.cardinalLabel.length > 0);

  for (let s = 0; s < 5; s++) {
    const res = resolveMissionStageChoice(state, s % 2 === 0 ? 'b' : 'a');
    state = res.nextState;
    assert.ok(res.chosen.outcomeText.length > 20);
    assert.equal(res.justCompletedMission, s === 4);
  }
  assert.equal(state.completed, true);
  assert.equal(state.stageChoices.length, 5);
  assert.ok(state.pointsEarned >= 450);
  assert.equal(computeDirectorRank(0).level, 1);
  assert.ok(computeDirectorRank(2000).level >= 4);
});

test('lossless scene optimizer merges static meshes, freezes static hierarchy, computes instanced bounds, and samples roller coaster LUTs accurately', () => {
  const root = new THREE.Group();
  const staticGroup = new THREE.Group();
  staticGroup.position.set(10, 0, -5);
  root.add(staticGroup);

  const matA = new THREE.MeshStandardMaterial({ color: 0xaa4422 });
  const matB = new THREE.MeshStandardMaterial({ color: 0x2266aa });

  // 4 static meshes sharing matA (should merge into 1 batch, saving 3 draw calls)
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), matA);
    m.position.set(i * 3, 1, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    staticGroup.add(m);
  }

  // 2 static meshes sharing matB (should merge into 1 batch, saving 1 draw call)
  for (let i = 0; i < 2; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2, 8), matB);
    m.position.set(0, 1, 5 + i * 4);
    staticGroup.add(m);
  }

  // 1 dynamic animated subtree that MUST remain untouched & auto-updating
  const dynamicParent = new THREE.Group();
  const dynamicRotor = new THREE.Group();
  const dynamicCabin = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matA);
  dynamicCabin.position.set(4, 2, 0);
  dynamicRotor.add(dynamicCabin);
  dynamicParent.add(dynamicRotor);
  root.add(dynamicParent);

  // 1 static InstancedMesh & 1 dynamic InstancedMesh
  const staticInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matB, 3);
  const dynInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 8, 6), matA, 2);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 3; i++) {
    m4.makeTranslation(i * 12, 1, 0);
    staticInst.setMatrixAt(i, m4);
  }
  staticInst.instanceMatrix.needsUpdate = true;
  root.add(staticInst);
  root.add(dynInst);

  const dynamicRoots = new Set<THREE.Object3D>([dynamicRotor]);
  const mergeStats = mergeStaticMeshesInGroup(root, dynamicRoots);
  assert.equal(mergeStats.mergedBuckets, 2);
  assert.equal(mergeStats.meshesBefore, 6);
  assert.equal(mergeStats.meshesAfter, 2);
  assert.equal(mergeStats.drawCallsSaved, 4);
  // Dynamic cabin must still be attached to dynamicRotor untouched
  assert.equal(dynamicRotor.children.length, 1);
  assert.equal(dynamicRotor.children[0], dynamicCabin);

  // Instanced bounds: static becomes frustumCulled=true with computed boundingSphere; dynamic stays frustumCulled=false
  const instUpdated = finalizeStaticInstancedBounds(root, new Set<THREE.Object3D>([dynInst]));
  assert.equal(instUpdated, 1);
  assert.equal(staticInst.frustumCulled, true);
  assert.ok(staticInst.boundingSphere && staticInst.boundingSphere.radius >= 10);
  assert.equal(dynInst.frustumCulled, false);

  // Freeze hierarchy: static nodes frozen, dynamic rotor + cabin + ancestor chain (dynamicParent, root) remain active
  const freezeStats = freezeStaticHierarchy(root, dynamicRoots);
  assert.ok(freezeStats.frozenCount >= 3);
  assert.equal(staticGroup.matrixAutoUpdate, false);
  assert.equal(dynamicRotor.matrixAutoUpdate, true);
  assert.equal(dynamicCabin.matrixAutoUpdate, true);
  assert.equal(dynamicParent.matrixAutoUpdate, true);
  assert.equal(root.matrixAutoUpdate, true);

  // Pre-baked CurveLut matches CatmullRomCurve3 closely with unit tangents & clean wrap-around
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 5, 0),
      new THREE.Vector3(30, 18, 0),
      new THREE.Vector3(30, 8, 30),
      new THREE.Vector3(0, 14, 30),
    ],
    true,
  );
  const lut = bakeCurveLut(curve, 256);
  const outPos = new THREE.Vector3();
  const outTan = new THREE.Vector3();
  const refPos = new THREE.Vector3();
  const refTan = new THREE.Vector3();

  for (const t of [0, 0.17, 0.43, 0.79, 1.17, -0.21]) {
    sampleCurveLut(lut, t, outPos, outTan);
    const wrapped = ((t % 1) + 1) % 1;
    curve.getPointAt(wrapped, refPos);
    curve.getTangentAt(wrapped, refTan);
    assert.ok(outPos.distanceTo(refPos) < 0.15, `LUT pos mismatch at t=${t}: ${outPos.distanceTo(refPos)}`);
    assert.ok(Math.abs(outTan.length() - 1) < 1e-5, `Expected unit LUT tangent length, got ${outTan.length()}`);
    assert.ok(outTan.dot(refTan) > 0.99, `LUT tangent dot too low at t=${t}: ${outTan.dot(refTan)}`);
  }

  matA.dispose();
  matB.dispose();
});

test('all 51 football pitches run real tactical matches (7v7+Ref in Main Stadium, 4v4+Ref across 50 patio pitches) with passing, dribbling, shots, saves, and goals', () => {
  // 1. Verify NPC rosters match formations across Gran Estadio + all 50 patio pitches
  const stadiumPlayers = SCHOOL_NPCS.filter((n) => n.role === 'futbolista' && n.courtIndex === -1);
  assert.equal(stadiumPlayers.length, STADIUM_FORMATION.length); // 15 (7v7 + 1 Ref)
  assert.equal(stadiumPlayers.filter((n) => n.footballRole === 'gk').length, 2);
  assert.equal(stadiumPlayers.filter((n) => n.footballRole === 'ref').length, 1);

  const patioPlayers = SCHOOL_NPCS.filter(
    (n) => n.role === 'futbolista' && n.courtIndex !== undefined && n.courtIndex >= 0,
  );
  assert.equal(patioPlayers.length, FOOTBALL_COURTS.length * PATIO_FORMATION.length); // 50 * 9 = 450

  // 2. Verify live tactical simulation produces real touches, passes, kicks, saves/goals & zero NaNs
  const stadiumMatch = createFootballMatch({
    courtIndex: -1,
    pitchName: MAIN_STADIUM.name,
    centerX: MAIN_STADIUM.centerX,
    centerZ: MAIN_STADIUM.centerZ,
    halfWidth: MAIN_STADIUM.pitchHalfWidth,
    halfDepth: MAIN_STADIUM.pitchHalfDepth,
    goalHalfWidth: 3.3,
    goalHeight: 2.75,
    goalDepth: 2.05,
    isMainStadium: true,
    kit: getKitForPitch(-1),
  });

  let sawPlay = false;
  let sawKick = false;
  let sawOwnership = false;
  let maxBallDistFromCenter = 0;

  for (let tick = 0; tick < 800; tick++) {
    stepFootballMatch(stadiumMatch, 0.033);
    const b = stadiumMatch.ball;
    assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.z), 'Ball position became NaN');
    assert.ok(b.y >= b.radius - 1e-4, 'Ball sank below pitch surface');
    if (stadiumMatch.phase === 'play') sawPlay = true;
    if (b.ownerSlot >= 0) sawOwnership = true;
    const dist = Math.hypot(b.x - MAIN_STADIUM.centerX, b.z - MAIN_STADIUM.centerZ);
    if (dist > maxBallDistFromCenter) maxBallDistFromCenter = dist;
    for (const p of stadiumMatch.players) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z) && Number.isFinite(p.yaw));
      if (p.action === 'kick') sawKick = true;
    }
  }

  assert.equal(sawPlay, true, 'Match should transition from kickoff into live play');
  assert.equal(sawOwnership, true, 'Players should actively control and dribble the ball');
  assert.equal(sawKick, true, 'Players should execute visible kick actions when passing/shooting');
  assert.ok(maxBallDistFromCenter > 10, `Ball should travel dynamically across the pitch, max dist=${maxBallDistFromCenter}`);

  // 3. Verify direct goal triggers celebration, increments score, and returns to kickoff cleanly
  stadiumMatch.phase = 'play';
  stadiumMatch.ball.ownerSlot = -1;
  stadiumMatch.ball.lastTouchTeam = 'rojo';
  stadiumMatch.ball.lastTouchSlot = 5;
  stadiumMatch.ball.x = MAIN_STADIUM.centerX + MAIN_STADIUM.pitchHalfWidth - 0.1;
  stadiumMatch.ball.y = 0.9;
  stadiumMatch.ball.z = MAIN_STADIUM.centerZ;
  stadiumMatch.ball.vx = 18;
  stadiumMatch.ball.vz = 0;
  stadiumMatch.ball.vy = 0;
  const prevScoreA = stadiumMatch.scoreA;
  const goalTeam = stepFootballMatch(stadiumMatch, 0.033);
  assert.equal(goalTeam, 'rojo');
  assert.equal(stadiumMatch.scoreA, prevScoreA + 1);
  assert.equal(stadiumMatch.phase, 'goal_celebration');
  assert.ok(stadiumMatch.cheerTimer > 0);

  // Advance through celebration back to kickoff
  for (let i = 0; i < 100; i++) stepFootballMatch(stadiumMatch, 0.033);
  assert.ok(stadiumMatch.phase === 'kickoff' || stadiumMatch.phase === 'play');

  // 4. Verify 51-pitch FootballMatchManager steps all 51 pitches & resolves nearby HUD cleanly
  const mgr = new FootballMatchManager(
    stadiumMatch.config,
    FOOTBALL_COURTS.map((c) => ({
      courtIndex: c.index,
      pitchName: c.name,
      centerX: c.centerX,
      centerZ: c.centerZ,
      halfWidth: c.halfWidth,
      halfDepth: c.halfDepth,
      goalHalfWidth: 2.4,
      goalHeight: 2.25,
      goalDepth: 1.35,
      isMainStadium: false,
      kit: getKitForPitch(c.index),
    })),
  );
  assert.equal(mgr.allMatches.length, 51);
  mgr.stepAll(0.033, FOOTBALL_COURTS[12].centerX, FOOTBALL_COURTS[12].centerZ, true);
  const hudMatch = mgr.getNearbyMatchForHud(FOOTBALL_COURTS[12].centerX, FOOTBALL_COURTS[12].centerZ, 0);
  assert.equal(hudMatch?.config.courtIndex, 12);
  assert.equal(mgr.getNearbyMatchForHud(MAIN_STADIUM.centerX, MAIN_STADIUM.centerZ, 0)?.config.courtIndex, -1);
});



