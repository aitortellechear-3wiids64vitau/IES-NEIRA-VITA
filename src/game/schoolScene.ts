import * as THREE from 'three';
import {
  createPostProcessingPipeline,
  setupCinematicEnvironment,
  type CinematicEnvironmentRig,
  type PostProcessingRig,
} from './cinematicPipeline';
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
  MAIN_STADIUM,
  MISSION_CENTER,
  NUM_FLOORS,
  OLYMPIC_POOL,
  PLAYER_EYE_HEIGHT,
  PRINCIPAL_DESK_POS,
  resolvePlayerMovement,
  SCHOOL_NPCS,
  SCHOOL_ROOMS,
  STAIR_RAMPS,
  SWIMMING_POOLS,
  TENNIS_COURTS,
  WALL_SEGMENTS,
} from './schoolLayout';
import {
  bakeCurveLut,
  finalizeStaticInstancedBounds,
  freezeStaticHierarchy,
  mergeStaticMeshesInGroup,
  sampleCurveLut,
  type CurveLut,
} from './sceneOptimizer';
import {
  createSchoolTextures,
  createSignTexture,
  type LiveStadiumScoreboard,
  type SchoolTextureBundle,
} from './textures';
import {
  FootballMatchManager,
  getKitForPitch,
  type FootballPitchConfig,
} from './footballMatchEngine';
import {
  animateCharacterLimbs,
  createCompositeCharacter,
  type AnimatedCharacterRig,
} from './characterMesh';
import {
  InstancedCrowdRenderer,
  type LiveNpcRuntime,
} from './crowdInstanced';
import {
  buildAll156Classrooms,
  buildAllBathrooms,
  buildAllFloorElevators,
  buildAquaticComplex,
  buildCafeteria,
  buildComedor,
  buildGiantPatioGym,
  buildMegaPrincipalOffice,
  buildMegaSportsCampus,
  buildTeachersLounge,
} from './schoolProps';
import {
  buildAmusementPark,
  buildAthleticsTrack,
  buildTeacherParkingAndCar,
  type AmusementParkRig,
  type DirectorCarRig,
} from './campusExpansionProps';
import {
  buildMissionCenter,
  type MissionCenterRig,
} from './missionCenterBuilder';
import {
  getCarGear,
  getCarSpeedKmh,
  stepCarPhysics,
  type CarState,
} from './carPhysics';
import { schoolAudio } from './audio';
import {
  buildDirectorAvatarInstance,
  disposeDirectorAvatarInstance,
  OnlineDirectorAvatarManager,
  renderNameplate,
  type DirectorAvatarInstance,
} from './onlineAvatars';
import {
  DEFAULT_DIRECTOR_APPEARANCE,
  type DirectorAppearance,
  type OnlinePlayerState,
  type PlayerMovePayload,
} from './onlineTypes';
import type {
  FloorIndex,
  GamePhase,
  HudSnapshot,
  InteractableTarget,
  NpcProfile,
  PlayMode,
  StudentIncident,
} from './types';

export interface SchoolSceneCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onProximityGreeting: (npc: NpcProfile) => void;
  onInteractDesk: () => void;
  onInteractElevator: (floor: FloorIndex) => void;
  onInteractCar: () => void;
  onExitCar: () => void;
  onInteractNpc: (npc: NpcProfile) => void;
  onInteractMissionBoard: () => void;
  onInteractMissionObjective: () => void;
  onGoalScored: (team: 'rojo' | 'azul') => void;
  onLocalMoveSync?: (payload: PlayerMovePayload) => void;
}

export class School3DEngine {
  private container: HTMLElement;
  private callbacks: SchoolSceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private textures: SchoolTextureBundle;
  private extraTextures: THREE.CanvasTexture[] = [];
  private cinematicEnv: CinematicEnvironmentRig;
  private postProcessing: PostProcessingRig;

  private phase: GamePhase = 'title';
  private playMode: PlayMode = 'desk';
  private uiBlocked = false;
  private talkingNpcId: string | null = null;

  // Player state + 3rd-person Director Avatar & Multiplayer Sync
  private playerX = PRINCIPAL_DESK_POS.standUpX;
  private playerY = 0;
  private playerZ = PRINCIPAL_DESK_POS.standUpZ;
  private playerYaw = PRINCIPAL_DESK_POS.standUpYaw;
  private playerPitch = 0;
  private walkBobPhase = 0;
  private distanceMoved = 0;
  private localWalkSpeedRatio = 0;
  private cameraPerspective: 'third' | 'first' = 'third';
  private localDirectorAvatar: DirectorAvatarInstance;
  private localDirectorName = 'Director';
  private localDirectorAppearance: DirectorAppearance = { ...DEFAULT_DIRECTOR_APPEARANCE };
  private localDirectorShowNameplate = true;
  private localDirectorActivity = '';
  private onlineAvatars: OnlineDirectorAvatarManager;
  private lastNetPushSec = -1;
  private lastNetX = 0;
  private lastNetY = 0;
  private lastNetZ = 0;
  private lastNetYaw = 0;
  private lastNetPlayMode: PlayMode = 'desk';

  // Input state
  private keysHeld = new Set<string>();
  private pointerLocked = false;
  private isDraggingLook = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // World actors & Instanced Crowd (~2,000+ NPCs in 10 draw calls!)
  private crowd: InstancedCrowdRenderer;
  private npcs: LiveNpcRuntime[] = [];
  private npcsByFloor = new Map<number, LiveNpcRuntime[]>();
  private npcById = new Map<string, LiveNpcRuntime>();
  private officeStudentRig: AnimatedCharacterRig;
  private officeStudentVisible = true;

  // Mega Sports Campus live props & 51-Pitch Realistic Football Simulation Engine
  private stadiumBall: THREE.Group;
  private stadiumBallShadow: THREE.Mesh;
  private liveScoreboard: LiveStadiumScoreboard;
  private lastScoreboardRenderKey = '';
  private footballMatches: FootballMatchManager;

  private soccerBallsInst: THREE.InstancedMesh;
  private soccerBallShadowsInst: THREE.InstancedMesh;
  private basketballsInst: THREE.InstancedMesh;
  private tennisBallsInst: THREE.InstancedMesh;
  private pavilionSpotlights: THREE.Mesh[];
  private soccerScoreRed = 0;
  private soccerScoreBlue = 0;

  // Giant Amusement Park + Drivable Principal's Car + Mission Center HQ & Dynamic 3D Objective Beacon
  private amusementPark: AmusementParkRig;
  private coasterLuts: CurveLut[] = [];
  private missionCenter: MissionCenterRig;
  private missionBeaconGroup: THREE.Group;
  private missionBeaconDiamond: THREE.Mesh;
  private missionBeaconOuterRing: THREE.Mesh;
  private missionBeaconInnerRing: THREE.Mesh;
  private activeMissionObjective: {
    x: number;
    z: number;
    floor: FloorIndex;
    label: string;
    sublabel: string;
  } | null = null;
  private directorCar: DirectorCarRig;
  private carState: CarState = {
    x: DIRECTOR_CAR_SPAWN.x,
    z: DIRECTOR_CAR_SPAWN.z,
    yaw: DIRECTOR_CAR_SPAWN.yaw,
    speed: 0,
    steerAngle: 0,
    wheelSpin: 0,
  };
  private carCameraMode: 'cockpit' | 'chase' = 'cockpit';

  // Loop & perf
  private frameId = 0;
  private frameCounter = 0;
  private disposed = false;
  private lastFrameMs = performance.now();
  private elapsedSec = 0;
  private parkAnimAccumDt = 0;
  private missionCenterAnimAccumDt = 0;
  private lastHudPushSec = 0;
  private lastTargetCheckSec = -1;
  private lastSportsBallSyncSec = -1;
  private lastHudSnapshot: HudSnapshot | null = null;
  private currentTarget: InteractableTarget | null = null;
  private resizeObserver: ResizeObserver;

  // Reusable zero-GC math scratch
  private readonly _tmpLook = new THREE.Vector3();
  private readonly _coasterPos = new THREE.Vector3();
  private readonly _coasterTan = new THREE.Vector3();
  private readonly _coasterLook = new THREE.Vector3();
  private readonly _ballMat = new THREE.Matrix4();
  private readonly _ballPos = new THREE.Vector3();
  private readonly _ballQuat = new THREE.Quaternion();
  private readonly _ballEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly _ballScale = new THREE.Vector3(1, 1, 1);

  constructor(container: HTMLElement, callbacks: SchoolSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.25),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    this.renderer.setSize(initW, initH);

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.dataset.testid = 'school-webgl-canvas';
    container.appendChild(this.renderer.domElement);

    // Crystal-Clear Physical Sky Dome (ZERO fog!) + PMREM HDRI Reflections + Lazy Soft Shadows + Volumetric Sunbeams + GPU Dust Motes
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(66, initW / initH, 0.12, 4500);
    this.cinematicEnv = setupCinematicEnvironment(this.renderer, this.scene, this.isSoftwareGl);
    this.postProcessing = createPostProcessingPipeline(
      this.renderer,
      this.scene,
      this.camera,
      initW,
      initH,
      this.isSoftwareGl,
    );

    // Generate full procedural PBR Albedo + Sobel Normal + Roughness + Metalness maps
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createSchoolTextures(maxAniso);

    // Build entire 20-story School + 10x Mega Office + 20 Bathrooms + 156 A-Z Classrooms + Mega Sports Campus
    const worldGroup = new THREE.Group();
    this.scene.add(worldGroup);

    // Freeze matrix updates on 100% static world architecture & facilities for zero per-frame matrix overhead
    const staticWorldGroup = new THREE.Group();
    worldGroup.add(staticWorldGroup);

    this.build20StoryArchitecture(staticWorldGroup, maxAniso);
    buildMegaPrincipalOffice(staticWorldGroup, this.textures);
    buildAllBathrooms(staticWorldGroup);
    buildTeachersLounge(staticWorldGroup);
    buildCafeteria(staticWorldGroup, this.textures);
    buildComedor(staticWorldGroup, this.textures);

    this.extraTextures.push(
      ...buildAll156Classrooms(staticWorldGroup, CLASSROOM_SPECS, maxAniso),
      ...buildAllFloorElevators(staticWorldGroup, maxAniso),
      ...buildAquaticComplex(staticWorldGroup, maxAniso, this.textures),
      ...buildGiantPatioGym(staticWorldGroup, maxAniso, this.textures),
      ...buildAthleticsTrack(staticWorldGroup, maxAniso),
    );

    this.amusementPark = buildAmusementPark(worldGroup, maxAniso, this.textures);
    this.extraTextures.push(...this.amusementPark.extraTextures);
    this.coasterLuts = this.amusementPark.coasters.map((c) => bakeCurveLut(c.curve, 256));

    this.missionCenter = buildMissionCenter(worldGroup, this.textures, maxAniso);
    this.extraTextures.push(...this.missionCenter.createdTextures);

    // Dynamic 3D Golden-Cyan Objective Beacon for active Director Missions
    this.missionBeaconGroup = new THREE.Group();
    this.missionBeaconGroup.visible = false;
    const beaconBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.72, 36, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beaconBeam.position.y = 18.2;
    this.missionBeaconOuterRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.09, 10, 32),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.45,
        roughness: 0.25,
      }),
    );
    this.missionBeaconOuterRing.rotation.x = Math.PI / 2;
    this.missionBeaconOuterRing.position.y = 0.28;
    this.missionBeaconInnerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.055, 8, 28),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.35,
        roughness: 0.25,
      }),
    );
    this.missionBeaconInnerRing.rotation.x = Math.PI / 2;
    this.missionBeaconInnerRing.position.y = 0.32;
    this.missionBeaconDiamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.46, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.6,
        roughness: 0.2,
        metalness: 0.45,
      }),
    );
    this.missionBeaconDiamond.position.y = 2.65;
    this.missionBeaconGroup.add(
      beaconBeam,
      this.missionBeaconOuterRing,
      this.missionBeaconInnerRing,
      this.missionBeaconDiamond,
    );
    this.scene.add(this.missionBeaconGroup);

    this.directorCar = buildTeacherParkingAndCar(worldGroup, maxAniso, this.textures);
    this.extraTextures.push(...this.directorCar.extraTextures);

    const campusRig = buildMegaSportsCampus(worldGroup, this.textures, maxAniso);
    this.stadiumBall = campusRig.stadiumBall;
    this.stadiumBallShadow = campusRig.stadiumBallShadow;
    this.liveScoreboard = campusRig.liveScoreboard;
    this.soccerBallsInst = campusRig.soccerBallsInst;
    this.soccerBallShadowsInst = campusRig.soccerBallShadowsInst;
    this.basketballsInst = campusRig.basketballsInst;
    this.tennisBallsInst = campusRig.tennisBallsInst;
    this.pavilionSpotlights = campusRig.pavilionSpotlights;
    this.extraTextures.push(...campusRig.extraTextures);

    // Build live FootballMatchManager powering Gran Estadio Principal (7v7+Ref) + all 50 Patio Pitches (4v4+Ref)!
    const stadiumNames: string[] = [];
    const courtNames: string[][] = FOOTBALL_COURTS.map(() => []);
    for (let i = 0; i < SCHOOL_NPCS.length; i++) {
      const p = SCHOOL_NPCS[i];
      if (p.role !== 'futbolista' || p.footballSlot === undefined || p.courtIndex === undefined) continue;
      if (p.courtIndex === -1) {
        stadiumNames[p.footballSlot] = p.name;
      } else if (p.courtIndex >= 0 && p.courtIndex < courtNames.length) {
        courtNames[p.courtIndex][p.footballSlot] = p.name;
      }
    }
    const stadiumPitchCfg: FootballPitchConfig = {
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
    };
    const patioPitchCfgs: FootballPitchConfig[] = FOOTBALL_COURTS.map((c) => ({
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
    }));
    this.footballMatches = new FootballMatchManager(
      stadiumPitchCfg,
      patioPitchCfgs,
      stadiumNames,
      courtNames,
    );

    // Lossless Full-Campus GPU/CPU Optimization Pass:
    // 1) Merge static meshes sharing identical Material + shadow/renderOrder into 1 draw call per bucket
    // 2) Compute tight frustum-culling bounding spheres on every static InstancedMesh
    // 3) Freeze matrixAutoUpdate=false on ALL static world hierarchies while keeping every animated ride/car/prop live!
    const dynamicWorldRoots = new Set<THREE.Object3D>();
    for (const fr of this.amusementPark.ferrisRotors) dynamicWorldRoots.add(fr.rotor);
    for (const co of this.amusementPark.coasters) {
      for (const car of co.cars) dynamicWorldRoots.add(car);
    }
    for (const dtSpec of this.amusementPark.dropTowerCarriages) dynamicWorldRoots.add(dtSpec.carriage);
    for (const ps of this.amusementPark.pirateShipPivots) dynamicWorldRoots.add(ps.pivot);
    for (const cr of this.amusementPark.carouselRotors) dynamicWorldRoots.add(cr);
    for (const ch of this.amusementPark.carouselHorses) dynamicWorldRoots.add(ch);
    for (const fc of this.amusementPark.flyingChairsCrowns) dynamicWorldRoots.add(fc);
    dynamicWorldRoots.add(this.amusementPark.pendulumPivot);
    dynamicWorldRoots.add(this.amusementPark.pendulumDisc);
    for (const bc of this.amusementPark.bumperCars) dynamicWorldRoots.add(bc.group);
    dynamicWorldRoots.add(this.missionCenter.radarDish);
    dynamicWorldRoots.add(this.missionCenter.holoRing);
    dynamicWorldRoots.add(this.missionCenter.beaconCrown);
    dynamicWorldRoots.add(this.directorCar.group);
    dynamicWorldRoots.add(this.stadiumBall);
    dynamicWorldRoots.add(this.stadiumBallShadow);
    for (const sp of this.pavilionSpotlights) dynamicWorldRoots.add(sp);

    const dynamicInstancedMeshes = new Set<THREE.Object3D>([
      this.soccerBallsInst,
      this.soccerBallShadowsInst,
      this.basketballsInst,
      this.tennisBallsInst,
    ]);

    mergeStaticMeshesInGroup(worldGroup, dynamicWorldRoots);
    finalizeStaticInstancedBounds(worldGroup, dynamicInstancedMeshes);
    freezeStaticHierarchy(worldGroup, dynamicWorldRoots);

    // Dedicated sculpted organic student standing across the Principal's desk during active Parte interviews
    this.officeStudentRig = createCompositeCharacter({
      skinColor: '#f2c9a0',
      hairColor: '#292524',
      shirtColor: '#2563eb',
      pantsColor: '#1e293b',
      hasBackpack: true,
      fabricNormal: this.textures.fabricNormal,
      fabricRough: this.textures.fabricRough,
    });
    this.officeStudentRig.group.position.set(
      PRINCIPAL_DESK_POS.studentStandX,
      0,
      PRINCIPAL_DESK_POS.studentStandZ,
    );
    this.officeStudentRig.group.rotation.y = Math.PI;
    this.scene.add(this.officeStudentRig.group);

    // Local Player 3D Director Avatar (visible in 3rd-person view!) & Remote Online Directors Manager
    this.localDirectorAvatar = buildDirectorAvatarInstance(
      'local_director',
      this.localDirectorName,
      this.localDirectorAppearance,
      true,
      this.textures.fabricNormal,
      this.textures.fabricRough,
    );
    this.localDirectorAvatar.rig.group.visible = false;
    this.scene.add(this.localDirectorAvatar.rig.group);

    this.onlineAvatars = new OnlineDirectorAvatarManager(
      this.scene,
      this.textures.fabricNormal,
      this.textures.fabricRough,
    );

    // Spatially sort NPCs by (floor, 36m grid cell) so nearby active NPCs pack tightly in GPU matrix buffer ranges!
    const spatiallyOrderedNpcs = [...SCHOOL_NPCS].sort((a, b) => {
      if (a.floor !== b.floor) return a.floor - b.floor;
      const cellAx = Math.floor(a.homeX / 36);
      const cellBx = Math.floor(b.homeX / 36);
      if (cellAx !== cellBx) return cellAx - cellBx;
      return Math.floor(a.homeZ / 36) - Math.floor(b.homeZ / 36);
    });

    // Initialize Instanced Sculpted PBR Crowd (2,555+ unique NPCs in 9 GPU draw calls!)
    this.crowd = new InstancedCrowdRenderer(spatiallyOrderedNpcs, {
      fabricNormal: this.textures.fabricNormal,
      fabricRough: this.textures.fabricRough,
    });
    this.scene.add(this.crowd.group);

    this.npcs = spatiallyOrderedNpcs.map((profile, index) => ({
      index,
      profile,
      x: profile.homeX,
      y: profile.floor * FLOOR_HEIGHT + (profile.homeYOffset ?? 0),
      z: profile.homeZ,
      yaw: profile.facingAngle,
      walkPhase: (index * 1.37) % (Math.PI * 2),
      speedRatio: 0,
      patrolAngle: (index * 2.13) % (Math.PI * 2),
      lastGreetTime: -20,
      dirty: true,
    }));

    // Pre-partition NPCs by floor & ID for O(floor) per-frame updates instead of scanning all 2,555 NPCs!
    for (let i = 0; i < this.npcs.length; i++) {
      const npc = this.npcs[i];
      this.npcById.set(npc.profile.id, npc);
      let bucket = this.npcsByFloor.get(npc.profile.floor);
      if (!bucket) {
        bucket = [];
        this.npcsByFloor.set(npc.profile.floor, bucket);
      }
      bucket.push(npc);
      this.crowd.updateNpcTransform(npc, 0);
    }
    this.crowd.commitUpdates();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.lastFrameMs = performance.now();
    this.tick();
  }

  /**
   * Fully Instanced 20-story Tower Architecture:
   * Slabs, walls, panoramic South glass, 19 staircases (342 steps!), corridor lights, and lockers
   * compiled into ~18 GPU draw calls total so 20 floors render smoothly even on SwiftShader!
   */
  private build20StoryArchitecture(parent: THREE.Group, maxAniso: number): void {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);

    const floorMat = new THREE.MeshStandardMaterial({
      map: this.textures.terrazzoFloor,
      normalMap: this.textures.terrazzoNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: this.textures.terrazzoRough,
      color: 0xffffff,
      roughness: 0.34,
      metalness: 0.08,
    });
    const ceilMat = new THREE.MeshStandardMaterial({
      map: this.textures.ceilingTile,
      normalMap: this.textures.ceilingNormal,
      normalScale: new THREE.Vector2(0.4, 0.4),
      color: 0xffffff,
      roughness: 0.88,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      map: this.textures.wallPlaster,
      normalMap: this.textures.wallNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: this.textures.wallRough,
      color: 0xffffff,
      roughness: 0.82,
    });
    const brickMat = new THREE.MeshStandardMaterial({
      map: this.textures.brickFacade,
      normalMap: this.textures.brickNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: this.textures.brickRough,
      color: 0xffffff,
      roughness: 0.86,
    });
    const stairStepMat = new THREE.MeshStandardMaterial({
      color: 0xbcb3a5,
      normalMap: this.textures.pavingNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.62,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      normalMap: this.textures.metalNormal,
      normalScale: new THREE.Vector2(0.25, 0.25),
      roughnessMap: this.textures.metalRough,
      metalnessMap: this.textures.metalMetalness,
      roughness: 0.28,
      metalness: 0.86,
    });
    const lockerMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      normalMap: this.textures.metalNormal,
      normalScale: new THREE.Vector2(0.2, 0.2),
      roughnessMap: this.textures.metalRough,
      roughness: 0.28,
      metalness: 0.6,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.25,
      depthWrite: false,
    });
    const lightPanelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff8e7,
      emissiveIntensity: 1.35, // Selective bloom glow on corridor LED panels!
      roughness: 0.16,
    });

    interface BoxItem {
      x: number;
      y: number;
      z: number;
      sx: number;
      sy: number;
      sz: number;
      rx?: number;
    }

    const floorBoxes: BoxItem[] = [];
    const interiorWalls: BoxItem[] = [];
    const brickWalls: BoxItem[] = [];
    const glassPanes: BoxItem[] = [];
    const railBoxes: BoxItem[] = [];
    const lightBoxes: BoxItem[] = [];
    const lockerBoxes: BoxItem[] = [];

    // 1. Slabs, Corridor Lights & Lockers across all 20 floors
    for (const floor of ALL_FLOORS) {
      const fy = floor * FLOOR_HEIGHT;

      if (floor === 0) {
        floorBoxes.push({ x: 0, y: -0.12, z: -3, sx: 104, sy: 0.24, sz: 30 });
        // Extended floor slab under 10x Mega Principal Office (Z in [-43.5, -18])
        floorBoxes.push({ x: -27, y: -0.12, z: -30.75, sx: 50, sy: 0.24, sz: 25.5 });
      } else {
        floorBoxes.push({ x: 0, y: fy - 0.13, z: -7.75, sx: 104, sy: 0.26, sz: 20.5 });
        floorBoxes.push({ x: 0, y: fy - 0.13, z: 10.75, sx: 104, sy: 0.26, sz: 2.5 });

        const arriving = STAIR_RAMPS.find((s) => s.toFloor === floor);
        const holeMinX = arriving ? arriving.minX : -8.5;
        const holeMaxX = arriving ? arriving.maxX : -5.0;

        const leftW = holeMinX - -52;
        if (leftW > 0.1) {
          floorBoxes.push({ x: -52 + leftW / 2, y: fy - 0.13, z: 6.0, sx: leftW, sy: 0.26, sz: 7.0 });
        }
        const rightW = 52 - holeMaxX;
        if (rightW > 0.1) {
          floorBoxes.push({ x: holeMaxX + rightW / 2, y: fy - 0.13, z: 6.0, sx: rightW, sy: 0.26, sz: 7.0 });
        }
      }

      // Corridor ceiling lights (Central Lobby + West/East Wings + 90° South Turning Galleries!)
      for (let lx = -45; lx <= 45; lx += 10) {
        lightBoxes.push({ x: lx, y: fy + FLOOR_HEIGHT - 0.2, z: 0, sx: 2.6, sy: 0.08, sz: 0.7 });
      }
      if (floor > 0) {
        for (const gx of [-48, -36, -24, 24, 36, 48]) {
          lightBoxes.push({ x: gx, y: fy + FLOOR_HEIGHT - 0.2, z: 9.4, sx: 2.6, sy: 0.08, sz: 0.7 });
        }
        // School lockers lining the new 90° turning gallery corridors!
        for (const lx of [-40, -34, -28, 24, 30, 36, 42]) {
          lockerBoxes.push({ x: lx, y: fy + 0.925, z: 7.22, sx: 2.2, sy: 1.85, sz: 0.44 });
        }
      }
      // Corridor lockers along corridor north wall (avoiding doors)
      for (let lx = -50; lx <= 50; lx += 10) {
        if (floor === 0 && lx < 0) continue; // Keep Mega Office entrance grand & clear!
        lockerBoxes.push({ x: lx, y: fy + 0.925, z: -3.12, sx: 1.5, sy: 1.85, sz: 0.42 });
      }
    }

    // 2. Categorize all architectural WALL_SEGMENTS into instanced batches
    for (const seg of WALL_SEGMENTS) {
      // Skip giant outdoor perimeter fences & furniture colliders
      const isCourtyardFence = seg.maxZ > 12.5 || seg.minZ < -44.0 || seg.minX < -52.5 || seg.maxX > 52.5;
      const isDeskCollider =
        seg.floor === 0 &&
        seg.minX > -30 &&
        seg.maxX < -24 &&
        seg.minZ < -33 &&
        seg.maxZ > -36;
      const isCafeCounter =
        seg.floor === 0 &&
        seg.minX < -23 &&
        seg.maxX > -28 &&
        seg.minZ > 4 &&
        seg.maxZ < 11;
      const isElevatorShaftWall =
        seg.minX >= ELEVATOR_SHAFT.minX - 0.25 &&
        seg.maxX <= ELEVATOR_SHAFT.maxX + 0.25 &&
        seg.minZ >= ELEVATOR_SHAFT.minZ - 0.25 &&
        seg.maxZ <= ELEVATOR_SHAFT.maxZ + 0.25;
      if (isCourtyardFence || isDeskCollider || isCafeCounter || isElevatorShaftWall) continue;

      const w = seg.maxX - seg.minX;
      const d = seg.maxZ - seg.minZ;
      const cx = (seg.minX + seg.maxX) / 2;
      const cz = (seg.minZ + seg.maxZ) / 2;
      const fy = seg.floor * FLOOR_HEIGHT;

      const isStairRail = Math.min(w, d) < 0.25 && cz >= 2.3 && cz <= 9.8;
      if (isStairRail) {
        railBoxes.push({ x: cx, y: fy + 0.525, z: cz, sx: w, sy: 1.05, sz: d });
        continue;
      }

      const isSouthFacade = Math.abs(cz - 12) < 0.35;
      if (isSouthFacade && seg.floor > 0) {
        brickWalls.push({ x: cx, y: fy + 0.55, z: cz, sx: w, sy: 1.1, sz: d });
        brickWalls.push({ x: cx, y: fy + FLOOR_HEIGHT - 0.45, z: cz, sx: w, sy: 0.9, sz: d });
        glassPanes.push({ x: cx, y: fy + 2.35, z: cz, sx: w - 0.1, sy: 2.5, sz: 0.08 });
      } else {
        const isExterior =
          isSouthFacade ||
          Math.abs(cx - -52) < 0.4 ||
          Math.abs(cx - 52) < 0.4 ||
          Math.abs(cz - -18) < 0.4 ||
          Math.abs(cz - -43.5) < 0.4;
        const target = isExterior ? brickWalls : interiorWalls;
        target.push({ x: cx, y: fy + FLOOR_HEIGHT / 2, z: cz, sx: w, sy: FLOOR_HEIGHT, sz: d });
      }
    }

    const buildInstancedBoxes = (
      items: BoxItem[],
      mat: THREE.Material,
      castShadow = false,
      receiveShadow = false,
    ) => {
      if (items.length === 0) return;
      const mesh = new THREE.InstancedMesh(unitBox, mat, items.length);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      const dummy = new THREE.Object3D();
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(it.rx ?? 0, 0, 0);
        dummy.scale.set(it.sx, it.sy, it.sz);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      parent.add(mesh);
    };

    buildInstancedBoxes(floorBoxes, floorMat, false, true);
    buildInstancedBoxes(interiorWalls, wallMat, false, true);
    buildInstancedBoxes(brickWalls, brickMat, true, true);
    buildInstancedBoxes(glassPanes, glassMat, false, false);
    buildInstancedBoxes(railBoxes, railMat, false, false);
    buildInstancedBoxes(lightBoxes, lightPanelMat, false, false);
    buildInstancedBoxes(lockerBoxes, lockerMat, false, true);

    // 3. Instanced 19 Staircases (19 flights x 18 steps = 342 steps -> 1 draw call!)
    const stepsPerFlight = 18;
    const stepItems: BoxItem[] = [];
    const handrailItems: BoxItem[] = [];
    const sampleW = STAIR_RAMPS[0].maxX - STAIR_RAMPS[0].minX;
    const sampleDepth = (STAIR_RAMPS[0].endZ - STAIR_RAMPS[0].startZ) / stepsPerFlight;
    const sampleRise = FLOOR_HEIGHT / stepsPerFlight;
    const stairAngle = Math.atan2(FLOOR_HEIGHT, 7.0);
    const stairLen = Math.hypot(7.0, FLOOR_HEIGHT);

    for (const ramp of STAIR_RAMPS) {
      const cx = (ramp.minX + ramp.maxX) / 2;
      for (let i = 0; i < stepsPerFlight; i++) {
        stepItems.push({
          x: cx,
          y: ramp.startY + (i + 0.5) * sampleRise,
          z: ramp.startZ + (i + 0.5) * sampleDepth,
          sx: sampleW - 0.1,
          sy: sampleRise + 0.08,
          sz: sampleDepth + 0.06,
        });
      }
      for (const rx of [ramp.minX + 0.12, ramp.maxX - 0.12]) {
        handrailItems.push({
          x: rx,
          y: (ramp.startY + ramp.endY) / 2 + 0.95,
          z: (ramp.startZ + ramp.endZ) / 2,
          sx: 0.08,
          sy: 0.08,
          sz: stairLen,
          rx: -stairAngle,
        });
      }
    }
    buildInstancedBoxes(stepItems, stairStepMat);
    buildInstancedBoxes(handrailItems, railMat);

    // 4. Roof slab over 19ª Planta (Y = 90m skyscraper top!) + Giant Facade Banner
    const roofY = FLOOR_HEIGHT * NUM_FLOORS;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(106, 0.8, 32), ceilMat);
    roof.position.set(0, roofY + 0.3, -3);
    parent.add(roof);

    const facadeBannerTex = createSignTexture(
      'IES ADRIAN NEIRA · 20 PLANTAS',
      'CLASES A–Z · PARQUE 7× · GIMNASIO 10× · PARKING 7×',
      '#b45309',
      maxAniso,
    );
    this.extraTextures.push(facadeBannerTex);
    const facadeSign = new THREE.Mesh(
      new THREE.BoxGeometry(38, 5.2, 0.4),
      new THREE.MeshStandardMaterial({ map: facadeBannerTex, color: 0xffffff, roughness: 0.4 }),
    );
    facadeSign.position.set(0, roofY - 2.6, 12.35);
    parent.add(facadeSign);

    // Key landmark corridor plaques (Mega Despacho, Baños, Cafetería, Comedor, Sala Profes)
    const keySigns: Array<[string, string, string, number, number, number, number]> = [
      ['DIRECCIÓN (10×)', 'Mega Despacho · IES ADRIAN NEIRA', '#b45309', -27, 3.3, -3.25, 0],
      ['BAÑOS · ASEOS', 'Aseos de Planta', '#0284c7', 45, 3.25, -3.25, 0],
      ['SALA DE PROFES', 'Claustro Docente', '#7c3aed', -40, 3.25, 3.25, Math.PI],
      ['CAFETERÍA', 'Bocadillos · Café · Zumos', '#d97706', -18, 3.25, 3.25, Math.PI],
      ['COMEDOR', 'Comedor Escolar', '#ea580c', 20, 3.25, 3.25, Math.PI],
    ];
    for (const [title, sub, accent, sx, sy, sz, rotY] of keySigns) {
      const tex = createSignTexture(title, sub, accent, maxAniso);
      this.extraTextures.push(tex);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.72, 0.08),
        new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff }),
      );
      mesh.position.set(sx, sy, sz);
      mesh.rotation.y = rotY;
      parent.add(mesh);
    }

    // Instanced blue "BAÑOS" plaques + 90-degree Turning Corridor Directional Signs on Floors 1..19!
    const banoSignTex = createSignTexture('BAÑOS · ASEOS', 'Aseos de Planta', '#0284c7', maxAniso);
    const westTurnTex = createSignTexture('↶ GIRO ALA OESTE', 'Pasillo Sur · Taquillas y Aulas', '#b45309', maxAniso);
    const eastTurnTex = createSignTexture('GIRO ALA ESTE ↷', 'Pasillo Sur · Baños y Aulas', '#0f766e', maxAniso);
    this.extraTextures.push(banoSignTex, westTurnTex, eastTurnTex);

    const banoSignInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(3.0, 0.65, 0.08),
      new THREE.MeshStandardMaterial({ map: banoSignTex, color: 0xffffff }),
      NUM_FLOORS - 1,
    );
    const westTurnInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(3.4, 0.75, 0.08),
      new THREE.MeshStandardMaterial({ map: westTurnTex, color: 0xffffff }),
      NUM_FLOORS - 1,
    );
    const eastTurnInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(3.4, 0.75, 0.08),
      new THREE.MeshStandardMaterial({ map: eastTurnTex, color: 0xffffff }),
      NUM_FLOORS - 1,
    );
    const dummy = new THREE.Object3D();
    for (let fl = 1; fl < NUM_FLOORS; fl++) {
      const flY = fl * FLOOR_HEIGHT;
      dummy.position.set(40, flY + 3.2, -3.26);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      banoSignInst.setMatrixAt(fl - 1, dummy.matrix);

      // Facing +X (visible walking West from Elevator/Central Hall toward X = -22 turn wall)
      dummy.position.set(-21.74, flY + 2.85, 0.0);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.updateMatrix();
      westTurnInst.setMatrixAt(fl - 1, dummy.matrix);

      // Facing -X (visible walking East from Elevator/Central Hall toward X = +18 turn wall)
      dummy.position.set(17.74, flY + 2.85, 0.0);
      dummy.rotation.set(0, -Math.PI / 2, 0);
      dummy.updateMatrix();
      eastTurnInst.setMatrixAt(fl - 1, dummy.matrix);
    }
    banoSignInst.instanceMatrix.needsUpdate = true;
    westTurnInst.instanceMatrix.needsUpdate = true;
    eastTurnInst.instanceMatrix.needsUpdate = true;
    parent.add(banoSignInst, westTurnInst, eastTurnInst);

    // Bust of founder on marble pedestal in Vestibulo
    const pedestal = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.3, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xe7e2d9, roughness: 0.35 }),
    );
    pedestal.position.set(3.2, 0.65, 5.8);
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x92704a, roughness: 0.35, metalness: 0.65 });
    const bustHead = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), bronzeMat);
    bustHead.position.set(3.2, 1.6, 5.8);
    const bustShoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.34, 10), bronzeMat);
    bustShoulders.position.set(3.2, 1.38, 5.8);
    parent.add(pedestal, bustHead, bustShoulders);
  }

  public setPhase(phase: GamePhase): void {
    const prev = this.phase;
    this.phase = phase;
    if (phase !== 'playing') {
      this.clearInputs();
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
    } else if (prev !== 'playing' && this.playMode === 'desk') {
      this.snapToDeskCamera();
    }
  }

  public setTalkingNpc(npcId: string | null): void {
    this.talkingNpcId = npcId;
    if (npcId) {
      // Immediately snap the spoken-to NPC to stop and stare directly at the Director!
      const target = this.npcById.get(npcId);
      if (target) {
        target.speedRatio = 0;
        target.yaw = Math.atan2(this.playerX - target.x, this.playerZ - target.z);
        this.crowd.updateNpcTransform(target, this.elapsedSec);
        this.crowd.commitUpdates();
      }
    }
  }

  private snapToDeskCamera(): void {
    this.camera.position.set(
      PRINCIPAL_DESK_POS.seatCamX,
      PRINCIPAL_DESK_POS.seatCamY,
      PRINCIPAL_DESK_POS.seatCamZ,
    );
    this._tmpLook.set(
      PRINCIPAL_DESK_POS.seatLookX - 0.85,
      PRINCIPAL_DESK_POS.seatLookY,
      PRINCIPAL_DESK_POS.seatLookZ,
    );
    this.camera.lookAt(this._tmpLook);
  }

  public setPlayMode(mode: PlayMode): void {
    const prevMode = this.playMode;
    this.playMode = mode;
    this.clearInputs();
    if (mode === 'desk') {
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
      if (this.phase === 'playing') {
        this.snapToDeskCamera();
      }
    } else if (mode === 'drive') {
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
      this.playerX = this.carState.x;
      this.playerY = 0;
      this.playerZ = this.carState.z;
      this.playerYaw = this.carState.yaw;
      this.playerPitch = 0;
      this.syncDriveCameraTransform(1);
    } else {
      if (prevMode === 'drive') {
        // Place Director cleanly on driver's left side outside the car
        this.carState.speed = 0;
        const leftX = -Math.cos(this.carState.yaw);
        const leftZ = Math.sin(this.carState.yaw);
        const exitResolved = resolvePlayerMovement(
          this.carState.x,
          0,
          this.carState.z,
          this.carState.x + leftX * 2.35,
          this.carState.z + leftZ * 2.35,
        );
        this.playerX = exitResolved.x;
        this.playerY = 0;
        this.playerZ = exitResolved.z;
        this.playerYaw = this.carState.yaw;
        this.playerPitch = 0;
      } else if (prevMode === 'desk') {
        const inOffice =
          getLocationAt(this.playerX, this.playerY, this.playerZ).room?.id === 'despacho';
        if (inOffice) {
          this.playerX = PRINCIPAL_DESK_POS.standUpX;
          this.playerY = 0;
          this.playerZ = PRINCIPAL_DESK_POS.standUpZ;
          this.playerYaw = PRINCIPAL_DESK_POS.standUpYaw;
          this.playerPitch = 0;
        }
      }
      this.syncLocalDirectorAvatar(0);
      this.syncRoamCameraTransform(1);
      this.updateInteractableTarget();
    }
    this.pushHudSnapshot(true);
  }

  public toggleCarCameraMode(): void {
    this.carCameraMode = this.carCameraMode === 'cockpit' ? 'chase' : 'cockpit';
    if (this.playMode === 'drive') {
      this.syncDriveCameraTransform(1);
    }
    this.pushHudSnapshot(true);
  }

  public toggleCameraPerspective(): void {
    this.cameraPerspective = this.cameraPerspective === 'third' ? 'first' : 'third';
    if (this.playMode === 'roam') {
      this.syncRoamCameraTransform(1);
    }
    this.pushHudSnapshot(true);
  }

  public setLocalDirectorProfile(
    name: string,
    appearance: DirectorAppearance,
    showNameplate = true,
  ): void {
    this.localDirectorName = name.trim() || 'Director';
    this.localDirectorAppearance = { ...appearance };
    this.localDirectorShowNameplate = showNameplate;
    const prevBubble = this.localDirectorAvatar.chatBubbleText;
    const prevUntil = this.localDirectorAvatar.chatBubbleUntil;

    this.scene.remove(this.localDirectorAvatar.rig.group);
    disposeDirectorAvatarInstance(this.localDirectorAvatar);

    this.localDirectorAvatar = buildDirectorAvatarInstance(
      'local_director',
      this.localDirectorName,
      this.localDirectorAppearance,
      true,
      this.textures.fabricNormal,
      this.textures.fabricRough,
    );
    this.localDirectorAvatar.chatBubbleText = prevBubble;
    this.localDirectorAvatar.chatBubbleUntil = prevUntil;
    this.localDirectorAvatar.nameplate.sprite.visible = this.localDirectorShowNameplate;
    this.scene.add(this.localDirectorAvatar.rig.group);
    this.syncLocalDirectorAvatar(0);
  }

  public setLocalDirectorActivity(activity: string): void {
    this.localDirectorActivity = activity;
  }

  public showLocalChatBubble(text: string): void {
    this.localDirectorAvatar.chatBubbleText = text;
    this.localDirectorAvatar.chatBubbleUntil = Date.now() + 6500;
  }

  public syncOnlineRoster(players: OnlinePlayerState[], selfId: string | null): void {
    this.onlineAvatars.syncRoster(players, selfId);
  }

  public applyRemotePlayerMove(playerId: string, payload: PlayerMovePayload): void {
    this.onlineAvatars.applyRemoteMove(
      playerId,
      payload.x,
      payload.y,
      payload.z,
      payload.yaw,
      payload.speedRatio,
      payload.playMode,
      payload.activity,
    );
  }

  public applyRemotePlayerActivity(playerId: string, activity: string): void {
    this.onlineAvatars.applyRemoteActivity(playerId, activity);
  }

  public showRemoteChatBubble(playerId: string, text: string): void {
    this.onlineAvatars.showChatBubble(playerId, text, Date.now());
  }

  public clearOnlinePlayers(): void {
    this.onlineAvatars.clearAll();
  }

  public teleportToCoords(x: number, y: number, z: number, yaw: number): void {
    this.playerX = x;
    this.playerY = y;
    this.playerZ = z;
    this.playerYaw = yaw;
    this.playerPitch = 0;
    this.playMode = 'roam';
    this.syncLocalDirectorAvatar(0);
    this.syncRoamCameraTransform(1);
    this.updateInteractableTarget();
    this.pushHudSnapshot(true);
    this.emitLocalMoveSync(true);
    this.cinematicEnv.updateSunShadowAnchor(this.playerX, this.playerY, this.playerZ, true);
    this.cinematicEnv.updateAtmosphere(this.elapsedSec, this.playerX, this.playerY, this.playerZ);
    this.postProcessing.render();
  }

  public honkCarHorn(): void {
    schoolAudio.playCarHorn();
  }

  private isCameraBlockedByWall(x: number, z: number, floor: number): boolean {
    const margin = 0.34;
    for (let i = 0; i < WALL_SEGMENTS.length; i++) {
      const w = WALL_SEGMENTS[i];
      if (w.floor !== floor) continue;
      if (
        x >= w.minX - margin &&
        x <= w.maxX + margin &&
        z >= w.minZ - margin &&
        z <= w.maxZ + margin
      ) {
        return true;
      }
    }
    return false;
  }

  private syncLocalDirectorAvatar(speedRatio: number): void {
    const showLocal =
      this.phase === 'playing' &&
      this.playMode !== 'drive' &&
      (this.playMode === 'desk' || this.cameraPerspective === 'third');

    this.localDirectorAvatar.rig.group.visible = showLocal;
    if (!showLocal) return;

    if (this.playMode === 'desk') {
      this.localDirectorAvatar.rig.group.position.set(
        PRINCIPAL_DESK_POS.x,
        0,
        PRINCIPAL_DESK_POS.z - 0.85,
      );
      this.localDirectorAvatar.rig.group.rotation.y = 0;
      animateCharacterLimbs(this.localDirectorAvatar.rig, 0, 0, this.elapsedSec * 1.1);
    } else {
      this.localDirectorAvatar.rig.group.position.set(this.playerX, this.playerY, this.playerZ);
      this.localDirectorAvatar.rig.group.rotation.y = this.playerYaw + Math.PI;
      animateCharacterLimbs(
        this.localDirectorAvatar.rig,
        this.walkBobPhase,
        speedRatio,
        this.elapsedSec * 1.4,
      );
    }

    this.localDirectorAvatar.nameplate.sprite.visible = this.localDirectorShowNameplate;
    if (this.localDirectorShowNameplate) {
      const nowMs = Date.now();
      const bubble =
        nowMs < this.localDirectorAvatar.chatBubbleUntil
          ? this.localDirectorAvatar.chatBubbleText
          : '';
      renderNameplate(
        this.localDirectorAvatar.nameplate,
        this.localDirectorName,
        this.localDirectorAppearance.shirtColor,
        this.localDirectorActivity,
        bubble,
        true,
      );
    }
  }

  private syncRoamCameraTransform(dt = 1): void {
    if (this.cameraPerspective === 'first') {
      const bobY = Math.sin(this.walkBobPhase) * 0.045 * this.localWalkSpeedRatio;
      this.camera.position.set(
        this.playerX,
        this.playerY + PLAYER_EYE_HEIGHT + bobY,
        this.playerZ,
      );
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.playerYaw;
      this.camera.rotation.x = this.playerPitch;
      this.camera.rotation.z = 0;
      return;
    }

    // Smooth Wall-Safe 3rd-Person Over-The-Shoulder Director Camera!
    const fwdX = -Math.sin(this.playerYaw);
    const fwdZ = -Math.cos(this.playerYaw);
    const rightX = Math.cos(this.playerYaw);
    const rightZ = -Math.sin(this.playerYaw);
    const isOutdoors = this.playerY < 1.0 && this.playerZ > 12;
    const baseDist = isOutdoors ? 3.85 : 2.75;
    const shoulderOffset = 0.44;
    const pitchClamped = THREE.MathUtils.clamp(this.playerPitch, -0.58, 0.45);
    const cosP = Math.cos(pitchClamped);
    const sinP = Math.sin(pitchClamped);

    const idealCamX = this.playerX - fwdX * baseDist * cosP + rightX * shoulderOffset;
    const idealCamZ = this.playerZ - fwdZ * baseDist * cosP + rightZ * shoulderOffset;
    const rawCamY = this.playerY + (isOutdoors ? 2.15 : 1.92) - sinP * baseDist * 0.72;
    const idealCamY = THREE.MathUtils.clamp(
      rawCamY,
      this.playerY + 0.78,
      isOutdoors ? this.playerY + 5.2 : this.playerY + 3.16,
    );

    // Ray-step backwards from player head to ideal camera so indoor walls never clip the view!
    const floorIdx = Math.round(this.playerY / FLOOR_HEIGHT);
    let safeFrac = 1.0;
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const f = s / steps;
      const sx = this.playerX + (idealCamX - this.playerX) * f;
      const sz = this.playerZ + (idealCamZ - this.playerZ) * f;
      if (this.isCameraBlockedByWall(sx, sz, floorIdx)) {
        safeFrac = Math.max(0.28, (s - 1) / steps);
        break;
      }
    }

    const targetCamX = this.playerX + (idealCamX - this.playerX) * safeFrac;
    const targetCamZ = this.playerZ + (idealCamZ - this.playerZ) * safeFrac;
    const targetCamY = THREE.MathUtils.lerp(this.playerY + 1.62, idealCamY, Math.max(0.45, safeFrac));

    if (dt >= 0.99) {
      this.camera.position.set(targetCamX, targetCamY, targetCamZ);
    } else {
      const damp = 1 - Math.exp(-15 * dt);
      this.camera.position.x += (targetCamX - this.camera.position.x) * damp;
      this.camera.position.y += (targetCamY - this.camera.position.y) * damp;
      this.camera.position.z += (targetCamZ - this.camera.position.z) * damp;
    }

    this._tmpLook.set(
      this.playerX + fwdX * 9.5 + rightX * 0.25,
      this.playerY + 1.54 + sinP * 6.5,
      this.playerZ + fwdZ * 9.5 + rightZ * 0.25,
    );
    this.camera.lookAt(this._tmpLook);
  }

  private emitLocalMoveSync(force: boolean): void {
    if (!this.callbacks.onLocalMoveSync || this.phase !== 'playing') return;
    if (!force && this.elapsedSec - this.lastNetPushSec < 0.07) return;

    const moved =
      Math.abs(this.playerX - this.lastNetX) > 0.05 ||
      Math.abs(this.playerY - this.lastNetY) > 0.05 ||
      Math.abs(this.playerZ - this.lastNetZ) > 0.05 ||
      Math.abs(this.playerYaw - this.lastNetYaw) > 0.05 ||
      this.playMode !== this.lastNetPlayMode;

    if (!force && !moved && this.elapsedSec - this.lastNetPushSec < 0.9) return;

    this.lastNetPushSec = this.elapsedSec;
    this.lastNetX = this.playerX;
    this.lastNetY = this.playerY;
    this.lastNetZ = this.playerZ;
    this.lastNetYaw = this.playerYaw;
    this.lastNetPlayMode = this.playMode;

    const loc = getLocationAt(this.playerX, this.playerY, this.playerZ);
    this.callbacks.onLocalMoveSync({
      x: this.playerX,
      y: this.playerY,
      z: this.playerZ,
      yaw: this.playerYaw,
      floor: loc.floor,
      speedRatio: this.playMode === 'roam' ? this.localWalkSpeedRatio : 0,
      playMode: this.playMode,
      roomName: loc.roomName,
      activity: this.localDirectorActivity || undefined,
    });
  }

  public setUiBlocked(blocked: boolean): void {
    this.uiBlocked = blocked;
    if (blocked) {
      this.clearInputs();
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
    }
  }

  public updateOfficeStudent(incident: StudentIncident | null): void {
    this.officeStudentVisible = Boolean(incident);
    this.officeStudentRig.group.visible = this.officeStudentVisible;
    if (incident) {
      this.officeStudentRig.skinMaterial.color.set(incident.avatarColors.skin);
      this.officeStudentRig.hairMaterial.color.set(incident.avatarColors.hair);
      this.officeStudentRig.shirtMaterial.color.set(incident.avatarColors.shirt);
      this.officeStudentRig.pantsMaterial.color.set(incident.avatarColors.pants);
    }
  }

  public setActiveMissionObjective(
    target: {
      x: number;
      z: number;
      floor: FloorIndex;
      label: string;
      sublabel: string;
    } | null,
  ): void {
    this.activeMissionObjective = target;
    if (target) {
      this.missionBeaconGroup.visible = true;
      this.missionBeaconGroup.position.set(target.x, target.floor * FLOOR_HEIGHT, target.z);
    } else {
      this.missionBeaconGroup.visible = false;
    }
    this.updateInteractableTarget();
    this.pushHudSnapshot(true);
  }

  public teleportToRoom(roomId: string): void {
    const room = SCHOOL_ROOMS.find((r) => r.id === roomId);
    if (!room) return;
    if (roomId === 'parking_profesores') {
      // Always park the Director's Car neatly in its golden VIP bay when jumping to the Parking Lot!
      this.carState = {
        x: DIRECTOR_CAR_SPAWN.x,
        z: DIRECTOR_CAR_SPAWN.z,
        yaw: DIRECTOR_CAR_SPAWN.yaw,
        speed: 0,
        steerAngle: 0,
        wheelSpin: 0,
      };
      this.directorCar.group.position.set(this.carState.x, 0, this.carState.z);
      this.directorCar.group.rotation.y = this.carState.yaw;
    }
    this.playerX = room.spawnX;
    this.playerY = room.floor * FLOOR_HEIGHT;
    this.playerZ = room.spawnZ;
    this.playerYaw = room.spawnYaw;
    this.playerPitch = 0;
    this.playMode = 'roam';
    this.syncLocalDirectorAvatar(0);
    this.syncRoamCameraTransform(1);
    this.updateInteractableTarget();
    this.pushHudSnapshot(true);
    this.emitLocalMoveSync(true);
    this.cinematicEnv.updateSunShadowAnchor(this.playerX, this.playerY, this.playerZ, true);
    this.cinematicEnv.updateAtmosphere(this.elapsedSec, this.playerX, this.playerY, this.playerZ);
    this.postProcessing.render();
  }

  public rideElevatorToFloor(targetFloor: FloorIndex): void {
    const safeFloor = Math.max(0, Math.min(NUM_FLOORS - 1, targetFloor));
    this.playerX = ELEVATOR_SHAFT.standX;
    this.playerY = safeFloor * FLOOR_HEIGHT;
    this.playerZ = ELEVATOR_SHAFT.standZ;
    this.playerYaw = 0; // Facing North (-Z) right out the open elevator doorway into the hallway!
    this.playerPitch = 0;
    this.playMode = 'roam';
    schoolAudio.playElevatorDing();
    this.syncLocalDirectorAvatar(0);
    this.syncRoamCameraTransform(1);
    this.updateInteractableTarget();
    this.pushHudSnapshot(true);
    this.emitLocalMoveSync(true);
    this.cinematicEnv.updateSunShadowAnchor(this.playerX, this.playerY, this.playerZ, true);
    this.cinematicEnv.updateAtmosphere(this.elapsedSec, this.playerX, this.playerY, this.playerZ);
    this.postProcessing.render();
  }

  public triggerInteract(): void {
    if (this.phase !== 'playing' || this.uiBlocked) return;
    if (this.playMode === 'desk') {
      this.callbacks.onInteractDesk();
      return;
    }
    if (this.playMode === 'drive') {
      this.callbacks.onExitCar();
      return;
    }
    if (!this.currentTarget) return;
    if (this.currentTarget.type === 'desk') {
      this.callbacks.onInteractDesk();
    } else if (this.currentTarget.type === 'elevator') {
      const floor = Math.max(0, Math.min(NUM_FLOORS - 1, Math.round(this.playerY / FLOOR_HEIGHT)));
      this.callbacks.onInteractElevator(floor);
    } else if (this.currentTarget.type === 'car') {
      this.callbacks.onInteractCar();
    } else if (this.currentTarget.type === 'mission_objective') {
      this.callbacks.onInteractMissionObjective();
    } else if (this.currentTarget.type === 'mission_board') {
      this.callbacks.onInteractMissionBoard();
    } else if (this.currentTarget.type === 'npc') {
      const found = this.npcById.get(this.currentTarget.id);
      if (found) {
        this.callbacks.onInteractNpc(found.profile);
      }
    }
  }

  public clearInputs(): void {
    this.keysHeld.clear();
    this.isDraggingLook = false;
  }

  private handleResize(): void {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.postProcessing.resize(w, h);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
    ) {
      return;
    }
    if (this.phase !== 'playing' || this.uiBlocked) return;

    if (e.code === 'KeyE' && !e.repeat) {
      e.preventDefault();
      this.triggerInteract();
      return;
    }
    if (this.playMode === 'roam' && e.code === 'KeyV' && !e.repeat) {
      e.preventDefault();
      this.toggleCameraPerspective();
      return;
    }
    if (this.playMode === 'drive' && !e.repeat) {
      if (e.code === 'KeyF') {
        e.preventDefault();
        this.callbacks.onExitCar();
        return;
      }
      if (e.code === 'KeyH') {
        e.preventDefault();
        this.honkCarHorn();
        return;
      }
      if (e.code === 'KeyC') {
        e.preventDefault();
        this.toggleCarCameraMode();
        return;
      }
    }
    this.keysHeld.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keysHeld.delete(e.code);
  };

  private onWindowBlur = (): void => {
    this.clearInputs();
  };

  private onPointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.pushHudSnapshot(true);
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (this.phase !== 'playing' || this.playMode !== 'roam' || this.uiBlocked) return;
    if (e.target !== this.renderer.domElement) return;
    this.isDraggingLook = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    if (!this.pointerLocked && e.button === 0) {
      try {
        this.renderer.domElement.requestPointerLock?.();
      } catch {
        // Drag-to-look stays active
      }
    }
  };

  private onMouseUp = (): void => {
    this.isDraggingLook = false;
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (this.phase !== 'playing' || this.playMode !== 'roam' || this.uiBlocked) return;
    if (this.pointerLocked) {
      this.playerYaw -= e.movementX * 0.0022;
      this.playerPitch = THREE.MathUtils.clamp(
        this.playerPitch - e.movementY * 0.002,
        -1.08,
        1.08,
      );
    } else if (this.isDraggingLook) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.playerYaw -= dx * 0.0042;
      this.playerPitch = THREE.MathUtils.clamp(
        this.playerPitch - dy * 0.0036,
        -1.08,
        1.08,
      );
    }
  };

  private onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.addEventListener('contextmenu', this.onContextMenu);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('mousemove', this.onMouseMove);
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastFrameMs) / 1000;
    this.lastFrameMs = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    const simDt = Math.min(Math.max(rawDt, 0.001), 0.22);

    if (this.phase !== 'paused') {
      this.frameCounter += 1;
      this.elapsedSec += dt;
      // Skip outdoor sports/amusement/water animations when deep indoors to maximize FPS
      const isIndoorsPlaying =
        this.phase === 'playing' &&
        this.playMode !== 'drive' &&
        (this.playerY > 1.0 ||
          (this.playerZ > -44.0 && this.playerZ < 11.8 && Math.abs(this.playerX) < 52.5));
      if (!isIndoorsPlaying) {
        this.textures.waterNormal.offset.set(this.elapsedSec * 0.032, this.elapsedSec * 0.021);
        this.textures.waterMap.offset.set(-this.elapsedSec * 0.015, this.elapsedSec * 0.012);
        this.updateMegaSports(simDt);

        // Full 60Hz amusement park rides when nearby or on title screen; smooth accumulated 20Hz when > 260m away
        const parkDx = this.playerX - AMUSEMENT_PARK.centerX;
        const parkDz = this.playerZ - AMUSEMENT_PARK.centerZ;
        const nearPark = this.phase === 'title' || parkDx * parkDx + parkDz * parkDz < 260 * 260;
        this.parkAnimAccumDt += dt;
        if (nearPark || this.parkAnimAccumDt >= 0.05) {
          this.updateAmusementPark(this.parkAnimAccumDt);
          this.parkAnimAccumDt = 0;
        }

        // Full 60Hz Mission Center animated radar/holo-ring when nearby; smooth 15Hz when > 160m away
        const mcDx = this.playerX - MISSION_CENTER.centerX;
        const mcDz = this.playerZ - MISSION_CENTER.centerZ;
        const nearMissionCenter = mcDx * mcDx + mcDz * mcDz < 160 * 160;
        this.missionCenterAnimAccumDt += dt;
        if (nearMissionCenter || this.missionCenterAnimAccumDt >= 0.066) {
          const mcDt = this.missionCenterAnimAccumDt;
          this.missionCenterAnimAccumDt = 0;
          this.missionCenter.radarDish.rotation.y += mcDt * 0.55;
          this.missionCenter.holoRing.rotation.z += mcDt * 0.45;
          this.missionCenter.beaconCrown.rotation.y += mcDt * 0.9;
        }
      }
      if (this.missionBeaconGroup.visible) {
        this.missionBeaconDiamond.rotation.y = this.elapsedSec * 1.8;
        this.missionBeaconDiamond.position.y = 2.6 + Math.sin(this.elapsedSec * 2.8) * 0.24;
        this.missionBeaconOuterRing.rotation.z = this.elapsedSec * 0.7;
        const pulse = 0.94 + Math.sin(this.elapsedSec * 3.5) * 0.08;
        this.missionBeaconInnerRing.scale.set(pulse, pulse, 1);
      }
      this.updateNpcs(dt);
      this.updateOfficeStudentIdle();
      this.onlineAvatars.update(dt, this.elapsedSec, Date.now());
    }

    if (this.phase === 'title') {
      this.localDirectorAvatar.rig.group.visible = false;
      this.updateTitleCamera();
    } else if (this.phase === 'playing') {
      if (this.playMode === 'desk') {
        this.localWalkSpeedRatio = 0;
        this.syncLocalDirectorAvatar(0);
        this.updateDeskCamera(dt);
      } else if (this.playMode === 'drive') {
        this.localWalkSpeedRatio = 0;
        this.localDirectorAvatar.rig.group.visible = false;
        this.updateDrivingCar(dt);
      } else {
        this.updateRoamPlayer(dt);
      }
      this.emitLocalMoveSync(false);
      if (this.elapsedSec - this.lastHudPushSec >= 0.12) {
        this.pushHudSnapshot(false);
      }
    }

    const focusX = this.phase === 'title' ? 0 : this.playerX;
    const focusY = this.phase === 'title' ? 8 : this.playerY;
    const focusZ = this.phase === 'title' ? 40 : this.playerZ;
    this.cinematicEnv.updateSunShadowAnchor(focusX, focusY, focusZ);
    this.cinematicEnv.updateAtmosphere(this.elapsedSec, focusX, focusY, focusZ);
    this.postProcessing.render();

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateTitleCamera(): void {
    // Sweeping epic panorama framing the 20-story IES Cervantes skyscraper, Gran Estadio Principal, Pabellón & 50+ Football Pitches!
    const t = this.elapsedSec * 0.12;
    const camX = 36 + Math.sin(t) * 44;
    const camZ = 165 + Math.cos(t * 0.7) * 20;
    const camY = 58 + Math.sin(t * 0.9) * 6;
    this.camera.position.set(camX, camY, camZ);
    this._tmpLook.set(-14, 24, 26);
    this.camera.lookAt(this._tmpLook);
  }

  private updateDeskCamera(dt: number): void {
    const damp = 1 - Math.exp(-12 * dt);
    this.camera.position.x += (PRINCIPAL_DESK_POS.seatCamX - this.camera.position.x) * damp;
    this.camera.position.y += (PRINCIPAL_DESK_POS.seatCamY - this.camera.position.y) * damp;
    this.camera.position.z += (PRINCIPAL_DESK_POS.seatCamZ - this.camera.position.z) * damp;
    this._tmpLook.set(
      PRINCIPAL_DESK_POS.seatLookX - 0.85 + Math.sin(this.elapsedSec * 0.45) * 0.05,
      PRINCIPAL_DESK_POS.seatLookY,
      PRINCIPAL_DESK_POS.seatLookZ,
    );
    this.camera.lookAt(this._tmpLook);
  }

  private updateOfficeStudentIdle(): void {
    if (!this.officeStudentVisible) return;
    // Skip office student limb animation when Director is roaming outside the office wing
    if (
      this.phase === 'playing' &&
      this.playMode !== 'desk' &&
      (this.playerY > 1.5 || this.playerX > 5 || this.playerZ > -2)
    ) {
      return;
    }
    animateCharacterLimbs(this.officeStudentRig, 0, 0, this.elapsedSec * 1.4);
  }

  private updateRoamPlayer(dt: number): void {
    if (!this.uiBlocked) {
      const turnSpeed = 2.05;
      if (this.keysHeld.has('KeyQ') || this.keysHeld.has('ArrowLeft')) {
        this.playerYaw += turnSpeed * dt;
      }
      if (this.keysHeld.has('ArrowRight')) {
        this.playerYaw -= turnSpeed * dt;
      }

      let moveForward = 0;
      let moveRight = 0;
      if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) moveForward += 1;
      if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) moveForward -= 1;
      if (this.keysHeld.has('KeyD')) moveRight += 1;
      if (this.keysHeld.has('KeyA')) moveRight -= 1;

      const isRunning = this.keysHeld.has('ShiftLeft') || this.keysHeld.has('ShiftRight');
      const isOutdoors = this.playerY < 1.0 && this.playerZ > 12;
      // Fast outdoor sprint so crossing the 520m x 408m mega sports campus feels great!
      const speed = isOutdoors
        ? isRunning
          ? 24.0
          : 12.0
        : isRunning
          ? 9.6
          : 6.0;

      if (moveForward !== 0 || moveRight !== 0) {
        const len = Math.hypot(moveForward, moveRight);
        moveForward /= len;
        moveRight /= len;

        const sinY = Math.sin(this.playerYaw);
        const cosY = Math.cos(this.playerYaw);
        const dirX = -sinY * moveForward + cosY * moveRight;
        const dirZ = -cosY * moveForward - sinY * moveRight;

        const nextX = this.playerX + dirX * speed * dt;
        const nextZ = this.playerZ + dirZ * speed * dt;

        const resolved = resolvePlayerMovement(
          this.playerX,
          this.playerY,
          this.playerZ,
          nextX,
          nextZ,
        );
        const stepDist = Math.hypot(resolved.x - this.playerX, resolved.z - this.playerZ);
        this.playerX = resolved.x;
        this.playerY = THREE.MathUtils.damp(this.playerY, resolved.y, 16, dt);
        this.playerZ = resolved.z;

        if (stepDist > 0.002) {
          this.distanceMoved += stepDist;
          this.walkBobPhase += stepDist * 2.1;
          this.localWalkSpeedRatio = isRunning ? 1.1 : 0.72;
          if (Math.sin(this.walkBobPhase) < -0.88) {
            schoolAudio.playFootstep(isOutdoors);
          }
        } else {
          this.localWalkSpeedRatio = THREE.MathUtils.damp(this.localWalkSpeedRatio, 0, 12, dt);
        }
      } else {
        this.localWalkSpeedRatio = THREE.MathUtils.damp(this.localWalkSpeedRatio, 0, 12, dt);
        const targetGroundY = computeGroundHeight(this.playerX, this.playerZ, this.playerY).y;
        if (Math.abs(this.playerY - targetGroundY) > 0.0005) {
          this.playerY = THREE.MathUtils.damp(this.playerY, targetGroundY, 14, dt);
        }
      }
    } else {
      this.localWalkSpeedRatio = THREE.MathUtils.damp(this.localWalkSpeedRatio, 0, 12, dt);
    }

    this.syncLocalDirectorAvatar(this.localWalkSpeedRatio);
    this.syncRoamCameraTransform(dt);

    if (!this.uiBlocked && this.elapsedSec - this.lastTargetCheckSec >= 0.065) {
      this.lastTargetCheckSec = this.elapsedSec;
      this.updateInteractableTarget();
    }
  }

  private updateInteractableTarget(): void {
    let best: InteractableTarget | null = null;
    let bestScore = Infinity;

    const fwdX = -Math.sin(this.playerYaw);
    const fwdZ = -Math.cos(this.playerYaw);

    if (this.playerY < 1.5) {
      const deskDist = Math.hypot(
        PRINCIPAL_DESK_POS.x - this.playerX,
        PRINCIPAL_DESK_POS.z - this.playerZ,
      );
      if (deskDist < 4.5) {
        best = {
          type: 'desk',
          id: 'principal_desk',
          label: 'Sentarse en el Despacho',
          sublabel: 'Atender alumnos y poner partes',
          distance: deskDist,
        };
        bestScore = deskDist * 0.65;
      }
    }

    // Check Central 20-Floor Elevator on ANY floor (Planta Baja .. 19ª Planta)!
    const elevDist = Math.hypot(
      ELEVATOR_SHAFT.centerX - this.playerX,
      ELEVATOR_SHAFT.centerZ - this.playerZ,
    );
    if (elevDist < 3.4) {
      const elevScore = elevDist * 0.5;
      if (elevScore < bestScore) {
        bestScore = elevScore;
        best = {
          type: 'elevator',
          id: 'ascensor_central',
          label: 'Usar Ascensor (20 Plantas)',
          sublabel: 'Subir o bajar a cualquier planta (PB – 19ª)',
          distance: elevDist,
        };
      }
    }

    // Check active Director Mission Objective Beacon on current floor!
    const currentFloorForObj = Math.round(this.playerY / FLOOR_HEIGHT);
    if (
      this.activeMissionObjective &&
      this.activeMissionObjective.floor === currentFloorForObj
    ) {
      const objDist = Math.hypot(
        this.activeMissionObjective.x - this.playerX,
        this.activeMissionObjective.z - this.playerZ,
      );
      if (objDist < 5.6) {
        const objScore = objDist * 0.25; // Highest priority when standing at the mission objective!
        if (objScore < bestScore) {
          bestScore = objScore;
          best = {
            type: 'mission_objective',
            id: 'active_mission_objective',
            label: this.activeMissionObjective.label,
            sublabel: this.activeMissionObjective.sublabel,
            distance: objDist,
          };
        }
      }
    }

    // Check Centro de Misiones del Director Command Terminal on Ground Floor!
    if (this.playerY < 1.5) {
      const boardDist = Math.hypot(
        MISSION_CENTER.terminalPos.x - this.playerX,
        MISSION_CENTER.terminalPos.z - this.playerZ,
      );
      if (boardDist < 7.5) {
        const boardScore = boardDist * 0.35;
        if (boardScore < bestScore) {
          bestScore = boardScore;
          best = {
            type: 'mission_board',
            id: 'mission_center_board',
            label: 'Abrir Tablero de Misiones (+5.400)',
            sublabel: 'Centro de Misiones del Director · ~5 min por misión',
            distance: boardDist,
          };
        }
      }
    }

    // Check proximity to the Drivable Principal's Car on Ground Floor!
    if (this.playerY < 1.5) {
      const carDist = Math.hypot(
        this.carState.x - this.playerX,
        this.carState.z - this.playerZ,
      );
      if (carDist < 6.4) {
        const carScore = carDist * 0.42;
        if (carScore < bestScore) {
          bestScore = carScore;
          best = {
            type: 'car',
            id: 'director_car',
            label: 'Conducir Coche del Director',
            sublabel: 'Conduce por todo el patio y el campus',
            distance: carDist,
          };
        }
      }
    }

    const currentFloor = Math.round(this.playerY / FLOOR_HEIGHT);
    const floorNpcs = this.npcsByFloor.get(currentFloor);
    if (floorNpcs) {
      for (let i = 0; i < floorNpcs.length; i++) {
        const npc = floorNpcs[i];
        if (Math.abs(npc.y - this.playerY) > 2.4) continue;

        const dx = npc.x - this.playerX;
        const dz = npc.z - this.playerZ;
        const distSq = dx * dx + dz * dz;
        if (distSq > 4.6 * 4.6) continue;

        const dist = Math.sqrt(distSq);
        const dot = dist > 0.05 ? (dx * fwdX + dz * fwdZ) / dist : 1;

        if (dot > 0.65 || dist < 2.6) {
          const aimPenalty = dot > 0.65 ? (1 - dot) * 3.0 : 2.2;
          const score = dist + aimPenalty;
          if (score < bestScore) {
            bestScore = score;
            best = {
              type: 'npc',
              id: npc.profile.id,
              label: `Hablar con ${npc.profile.name}`,
              sublabel: npc.profile.courseOrDept,
              distance: dist,
            };
          }
        }
      }
    }

    this.currentTarget = best;
  }

  private updateMegaSports(dt: number): void {
    // 1. Step ALL 51 Ultra-Realistic Live Football Matches (Gran Estadio 7v7+Ref + 50 Patio Pitches 4v4+Ref!)
    const isOutdoor = this.phase === 'title' || Math.round(this.playerY / FLOOR_HEIGHT) === 0;
    const { stadiumGoal, stadiumMinuteChanged } = this.footballMatches.stepAll(
      dt,
      this.playerX,
      this.playerZ,
      isOutdoor,
    );

    const stMatch = this.footballMatches.stadiumMatch;
    const stBall = stMatch.ball;
    this.stadiumBall.position.set(stBall.x, stBall.y, stBall.z);
    this.stadiumBall.rotation.set(stBall.rotX, 0, stBall.rotZ);

    // Grounded soft contact shadow beneath Stadium Ball (scales gently with aerial height!)
    const stHeightScale = Math.max(0.55, 1.0 - (stBall.y - stBall.radius) * 0.08);
    this.stadiumBallShadow.position.set(stBall.x, 0.06, stBall.z);
    this.stadiumBallShadow.scale.set(stHeightScale, 1, stHeightScale);

    if (stadiumGoal) {
      this.callbacks.onGoalScored(stadiumGoal);
    }
    this.soccerScoreRed = stMatch.scoreA;
    this.soccerScoreBlue = stMatch.scoreB;
    const sbKey = `${stMatch.scoreA}:${stMatch.scoreB}:${stMatch.minute}:${stMatch.lastEventText}`;
    if (stadiumGoal || stadiumMinuteChanged || sbKey !== this.lastScoreboardRenderKey) {
      this.lastScoreboardRenderKey = sbKey;
      this.liveScoreboard.update(
        stMatch.scoreA,
        stMatch.scoreB,
        stMatch.minute,
        stMatch.lastEventText,
      );
    }

    // 2. Sync all 50 Instanced Footballs + Shadows (with real rolling spin!), 35 Basketballs & 45 Tennis Balls!
    if (this.elapsedSec - this.lastSportsBallSyncSec >= 0.033) {
      this.lastSportsBallSyncSec = this.elapsedSec;
      const courtMatches = this.footballMatches.courtMatches;
      for (let i = 0; i < courtMatches.length; i++) {
        const b = courtMatches[i].ball;
        this._ballPos.set(b.x, b.y, b.z);
        this._ballEuler.set(b.rotX, 0, b.rotZ);
        this._ballQuat.setFromEuler(this._ballEuler);
        this._ballScale.set(1, 1, 1);
        this._ballMat.compose(this._ballPos, this._ballQuat, this._ballScale);
        this.soccerBallsInst.setMatrixAt(i, this._ballMat);

        const shScale = Math.max(0.52, 1.0 - (b.y - b.radius) * 0.09);
        this._ballPos.set(b.x, 0.055, b.z);
        this._ballQuat.identity();
        this._ballScale.set(shScale, 1, shScale);
        this._ballMat.compose(this._ballPos, this._ballQuat, this._ballScale);
        this.soccerBallShadowsInst.setMatrixAt(i, this._ballMat);
      }
      this._ballScale.set(1, 1, 1);
      this._ballQuat.identity();
      this.soccerBallsInst.instanceMatrix.needsUpdate = true;
      this.soccerBallShadowsInst.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < BASKETBALL_COURTS.length; i++) {
        const c = BASKETBALL_COURTS[i];
        const cycle = (this.elapsedSec * 0.9 + i * 1.1) % 3.6;
        const dir = Math.floor((this.elapsedSec * 0.25 + i) % 2) === 0 ? 1 : -1;
        if (cycle < 2.4) {
          const frac = cycle / 2.4;
          this._ballPos.set(
            c.centerX + dir * (-6.0 + frac * 12.5),
            0.22 + Math.abs(Math.sin(cycle * 7.5)) * 1.1,
            c.centerZ + Math.sin(cycle * 2.1 + i) * 2.2,
          );
        } else {
          const st = (cycle - 2.4) / 1.2;
          this._ballPos.set(
            THREE.MathUtils.lerp(c.centerX + dir * 6.5, c.centerX + dir * 10.1, st),
            1.6 + Math.sin(st * Math.PI) * 2.9 + st * 1.3,
            c.centerZ,
          );
        }
        this._ballMat.compose(this._ballPos, this._ballQuat, this._ballScale);
        this.basketballsInst.setMatrixAt(i, this._ballMat);
      }
      this.basketballsInst.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < TENNIS_COURTS.length; i++) {
        const c = TENNIS_COURTS[i];
        const rally = this.elapsedSec * 2.2 + i * 1.3;
        this._ballPos.set(
          c.centerX + Math.sin(rally) * 8.0,
          0.22 + Math.abs(Math.cos(rally)) * 1.7,
          c.centerZ + Math.sin(rally * 0.7 + i) * 3.0,
        );
        this._ballMat.compose(this._ballPos, this._ballQuat, this._ballScale);
        this.tennisBallsInst.setMatrixAt(i, this._ballMat);
      }
      this.tennisBallsInst.instanceMatrix.needsUpdate = true;
    }

    // 3. Subtle concert spotlight pulse inside Pabellón de Espectáculos
    for (let i = 0; i < this.pavilionSpotlights.length; i++) {
      const s = 0.85 + Math.sin(this.elapsedSec * 3.8 + i * 1.2) * 0.25;
      this.pavilionSpotlights[i].scale.setScalar(s);
    }
  }

  private updateAmusementPark(dt: number): void {
    const park = this.amusementPark;
    // 1. Twin Giant Ferris Wheels smooth rotation + counter-rotating level passenger gondolas
    for (let f = 0; f < park.ferrisRotors.length; f++) {
      const fr = park.ferrisRotors[f];
      fr.rotor.rotation.z += dt * fr.speed;
      const invRot = -fr.rotor.rotation.z;
      for (let i = 0; i < fr.gondolas.length; i++) {
        fr.gondolas[i].rotation.z = invRot;
      }
    }

    // 2. Twin Looping Roller Coaster trains gliding smoothly along pre-baked O(1) 3D spline LUTs!
    for (let c = 0; c < park.coasters.length; c++) {
      const coaster = park.coasters[c];
      const lut = this.coasterLuts[c];
      const baseT = (this.elapsedSec * coaster.speed + c * 0.35) % 1;
      for (let i = 0; i < coaster.cars.length; i++) {
        const t = (baseT - i * 0.017 + 1) % 1;
        sampleCurveLut(lut, t, this._coasterPos, this._coasterTan);
        const car = coaster.cars[i];
        car.position.copy(this._coasterPos);
        this._coasterLook.copy(this._coasterPos).add(this._coasterTan);
        car.lookAt(this._coasterLook);
      }
    }

    // 3. Twin Free-Fall Drop Towers (slow climb -> suspense -> rapid drop -> brake)
    for (let d = 0; d < park.dropTowerCarriages.length; d++) {
      const dtSpec = park.dropTowerCarriages[d];
      const cycle = (this.elapsedSec + dtSpec.phaseOffset) % 13.0;
      let towerY = 3.0;
      if (cycle < 6.5) {
        towerY = 3.0 + (cycle / 6.5) * dtSpec.maxRise;
      } else if (cycle < 8.6) {
        towerY = 3.0 + dtSpec.maxRise + Math.sin(this.elapsedSec * 14) * 0.08;
      } else if (cycle < 10.4) {
        const dropFrac = (cycle - 8.6) / 1.8;
        const eased = dropFrac < 0.75 ? (dropFrac / 0.75) ** 2 : 1 - (1 - dropFrac) * 0.25;
        towerY = 3.0 + dtSpec.maxRise - eased * dtSpec.maxRise;
      } else {
        towerY = 3.0 + Math.sin((cycle - 10.4) * 5) * 0.15 * Math.max(0, 1 - (cycle - 10.4) / 2.6);
      }
      dtSpec.carriage.position.y = Math.max(2.6, towerY);
    }

    // 4. Twin Swinging Viking Pirate Ships
    for (let p = 0; p < park.pirateShipPivots.length; p++) {
      const ps = park.pirateShipPivots[p];
      ps.pivot.rotation.z = Math.sin(this.elapsedSec * 1.15 + ps.phaseOffset) * 0.88;
    }

    // 5. Twin Grand Musical Carousels + bobbing horses
    for (let c = 0; c < park.carouselRotors.length; c++) {
      park.carouselRotors[c].rotation.y += dt * (c === 0 ? 0.65 : -0.58);
    }
    for (let i = 0; i < park.carouselHorses.length; i++) {
      park.carouselHorses[i].position.y = 1.65 + Math.sin(this.elapsedSec * 2.8 + i * 1.05) * 0.34;
    }

    // 6. Twin Spinning Flying Chairs wave swingers
    for (let fc = 0; fc < park.flyingChairsCrowns.length; fc++) {
      park.flyingChairsCrowns[fc].rotation.y -= dt * (fc === 0 ? 1.15 : -1.05);
    }

    // 7. Giant Swinging Pendulum Ride + spinning gondola ring!
    park.pendulumPivot.rotation.z = Math.sin(this.elapsedSec * 0.95) * 1.08;
    park.pendulumDisc.rotation.y += dt * 1.8;

    // 8. Bumper Cars arena playful gliding & spinning
    for (let i = 0; i < park.bumperCars.length; i++) {
      const b = park.bumperCars[i];
      const ph = this.elapsedSec * b.speed + b.phase;
      const nx = b.baseX + Math.sin(ph) * 2.6;
      const nz = b.baseZ + Math.cos(ph * 1.35) * 2.1;
      b.group.rotation.y = Math.atan2(nx - b.group.position.x, nz - b.group.position.z);
      b.group.position.x = nx;
      b.group.position.z = nz;
    }
  }

  private updateDrivingCar(dt: number): void {
    const throttle = !this.uiBlocked && (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp'));
    const brakeReverse = !this.uiBlocked && (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown'));
    const steerLeft = !this.uiBlocked && (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft'));
    const steerRight = !this.uiBlocked && (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight'));
    const handbrake = !this.uiBlocked && this.keysHeld.has('Space');
    const turbo = !this.uiBlocked && (this.keysHeld.has('ShiftLeft') || this.keysHeld.has('ShiftRight'));

    const stepped = stepCarPhysics(
      this.carState,
      { throttle, brakeReverse, steerLeft, steerRight, handbrake, turbo },
      dt,
      CAR_COLLIDERS,
      CAMPUS_OUTDOOR_BOUNDS,
    );
    this.carState = stepped.state;

    // Update 3D Hero Principal's Car mesh, steering wheel, turning front tires, spinning wheels & brake lights
    this.directorCar.group.position.set(this.carState.x, 0, this.carState.z);
    this.directorCar.group.rotation.y = this.carState.yaw;
    this.directorCar.steeringWheel.rotation.z = this.carState.steerAngle * 2.8;
    for (let i = 0; i < this.directorCar.frontWheelPivots.length; i++) {
      this.directorCar.frontWheelPivots[i].rotation.y = this.carState.steerAngle;
    }
    for (let i = 0; i < this.directorCar.wheelMeshes.length; i++) {
      this.directorCar.wheelMeshes[i].rotation.x = -this.carState.wheelSpin;
    }
    this.directorCar.brakeLightsMat.emissiveIntensity = brakeReverse || handbrake ? 2.4 : 0.7;

    // Keep player coordinates synced to car so HUD location & nearby NPCs react live!
    this.playerX = this.carState.x;
    this.playerY = 0;
    this.playerZ = this.carState.z;
    this.playerYaw = this.carState.yaw;
    this.currentTarget = null;

    this.syncDriveCameraTransform(dt);
  }

  private syncDriveCameraTransform(dt: number): void {
    const sinY = Math.sin(this.carState.yaw);
    const cosY = Math.cos(this.carState.yaw);
    const fwdX = -sinY;
    const fwdZ = -cosY;
    const rightX = cosY;
    const rightZ = -sinY;

    if (this.carCameraMode === 'cockpit') {
      // Crisp 1st-person driver seat view looking over the turning steering wheel & crimson hood!
      const driverLocalX = -0.45;
      const driverLocalZ = 0.14;
      const camX = this.carState.x + rightX * driverLocalX + fwdX * -driverLocalZ;
      const camZ = this.carState.z + rightZ * driverLocalX + fwdZ * -driverLocalZ;
      this.camera.position.set(camX, 1.32, camZ);
      this._tmpLook.set(
        camX + fwdX * 18,
        1.22,
        camZ + fwdZ * 18,
      );
      this.camera.lookAt(this._tmpLook);
    } else {
      // Smooth 3rd-person chase camera showing off the executive Principal's Car cruising across the patio!
      const targetCamX = this.carState.x - fwdX * 7.2;
      const targetCamY = 3.15;
      const targetCamZ = this.carState.z - fwdZ * 7.2;
      const damp = dt >= 1 ? 1 : 1 - Math.exp(-8.5 * dt);
      this.camera.position.x += (targetCamX - this.camera.position.x) * damp;
      this.camera.position.y += (targetCamY - this.camera.position.y) * damp;
      this.camera.position.z += (targetCamZ - this.camera.position.z) * damp;
      this._tmpLook.set(
        this.carState.x + fwdX * 5.0,
        1.15,
        this.carState.z + fwdZ * 5.0,
      );
      this.camera.lookAt(this._tmpLook);
    }
  }

  private updateNpcs(dt: number): void {
    const playerFloor = Math.round(this.playerY / FLOOR_HEIGHT);
    const isTitle = this.phase === 'title';
    const isRoamPlaying = this.phase === 'playing' && this.playMode === 'roam' && !this.uiBlocked;
    let updatedAny = false;

    // Only iterate the active floor's pre-partitioned NPCs (huge CPU win across 20 floors!)
    const activeFloor = isTitle ? 0 : playerFloor;
    const floorList = this.npcsByFloor.get(activeFloor);
    if (!floorList) return;

    // Ensure spoken-to NPC always stares directly at the Director even across floor boundary
    if (this.talkingNpcId) {
      const talking = this.npcById.get(this.talkingNpcId);
      if (talking) {
        talking.speedRatio = 0;
        talking.yaw = Math.atan2(this.playerX - talking.x, this.playerZ - talking.z);
        this.crowd.updateNpcTransform(talking, this.elapsedSec);
        updatedAny = true;
      }
    }

    const frameParity = this.frameCounter & 1;
    const isSeatedTick = (this.frameCounter & 3) === 0; // Smooth 15Hz idle bob for nearby seated NPCs

    for (let fIdx = 0; fIdx < floorList.length; fIdx++) {
      const npc = floorList[fIdx];
      const idx = npc.index;
      if (this.talkingNpcId === npc.profile.id) continue;

      let distSqToPlayer = 999999;

      // 2. Distance culling & adaptive cadence for ultra-high FPS with 2,800+ instanced NPCs
      const isFootballActor = npc.profile.role === 'futbolista';
      if (isTitle) {
        if (npc.profile.roomId === 'despacho') continue;
        // On title screen animate Stadium, Pavilion & near football pitches
        if (npc.z > 195 && !npc.profile.seated) continue;
      } else {
        const dxC = npc.x - this.playerX;
        const dzC = npc.z - this.playerZ;
        distSqToPlayer = dxC * dxC + dzC * dzC;
        if (playerFloor === 0) {
          // Allow live football matches to stay animated up to 92m so adjacent pitches look ultra-alive!
          const maxAnimDist = isFootballActor ? 92 : 62;
          if (distSqToPlayer > maxAnimDist * maxAnimDist) continue;
        }
        // Medium-distance NPCs smoothly animate at 30Hz (alternating frames) to cut matrix CPU work in half
        const halfRateDist = isFootballActor ? 52 : 30;
        if (!npc.profile.seated && distSqToPlayer > halfRateDist * halfRateDist && (idx & 1) !== frameParity) {
          continue;
        }
      }

      // Skip totally static seated spectators/students far from player (already initialized on startup)
      if (npc.profile.seated) {
        if (!isTitle) {
          // Spectators watching a football pitch jump & cheer during goal celebrations up to 62m away!
          let isCheeringGoal = false;
          if (npc.profile.role === 'espectador' && npc.profile.courtIndex !== undefined && distSqToPlayer <= 62 * 62) {
            const m = this.footballMatches.getMatchByCourtIndex(npc.profile.courtIndex);
            if (m && m.cheerTimer > 0) {
              isCheeringGoal = true;
            }
          }
          if (!isCheeringGoal && distSqToPlayer > 26 * 26) continue;
          // Nearby seated students subtly animate / greet
          if (isRoamPlaying && distSqToPlayer < 3.6 * 3.6 && this.elapsedSec - npc.lastGreetTime > 20) {
            npc.lastGreetTime = this.elapsedSec;
            this.callbacks.onProximityGreeting(npc.profile);
          }
          if (!isCheeringGoal && !isSeatedTick) continue;
          npc.speedRatio = 0;
          npc.actionType = isCheeringGoal ? 'cheer' : 'none';
          npc.jumpOffset = isCheeringGoal ? Math.abs(Math.sin(this.elapsedSec * 9.5 + idx)) * 0.22 : 0;
          this.crowd.updateNpcTransform(npc, this.elapsedSec);
          updatedAny = true;
        }
        continue;
      }

      const role = npc.profile.role;
      let speedRatio = 0;

      // If the Director walks up close to a standing NPC (<= 4.2m), they STOP moving and LOOK at the Director!
      const distToPlayer = !isTitle
        ? Math.hypot(npc.x - this.playerX, npc.z - this.playerZ)
        : 999;
      const isAthlete =
        role === 'futbolista' ||
        role === 'baloncestista' ||
        role === 'tenista' ||
        role === 'nadador' ||
        role === 'atleta';

      if (isRoamPlaying && !isAthlete && distToPlayer < 4.2) {
        npc.yaw = Math.atan2(this.playerX - npc.x, this.playerZ - npc.z);
        speedRatio = 0; // Stops politely (or defiantly!) to face the Director!
      } else if (role === 'atleta') {
        // 8 Olympic Track Sprinters racing continuously counter-clockwise around the 8-lane oval!
        const laneIdx = (npc.profile.courtIndex ?? 300) - 300;
        const laneR =
          ATHLETICS_TRACK.innerRadius +
          0.65 +
          laneIdx * (ATHLETICS_TRACK.trackWidth / ATHLETICS_TRACK.lanes);
        const sh = ATHLETICS_TRACK.straightHalf;
        const straightLen = sh * 2;
        const curveLen = Math.PI * laneR;
        const totalPerim = 2 * straightLen + 2 * curveLen;
        const runSpeed = 6.2 + (laneIdx % 4) * 0.45;
        const s = (this.elapsedSec * runSpeed + laneIdx * 19.5) % totalPerim;

        let rx = ATHLETICS_TRACK.centerX;
        let rz = ATHLETICS_TRACK.centerZ;
        let rYaw = Math.PI / 2;

        if (s < straightLen) {
          // South straightaway heading East (+X)
          rx = ATHLETICS_TRACK.centerX - sh + s;
          rz = ATHLETICS_TRACK.centerZ + laneR;
          rYaw = Math.PI / 2;
        } else if (s < straightLen + curveLen) {
          // East semicircular turn curving from South (+Z) to North (-Z)
          const ang = Math.PI / 2 - ((s - straightLen) / curveLen) * Math.PI;
          rx = ATHLETICS_TRACK.centerX + sh + Math.cos(ang) * laneR;
          rz = ATHLETICS_TRACK.centerZ + Math.sin(ang) * laneR;
          rYaw = Math.atan2(Math.sin(ang), -Math.cos(ang));
        } else if (s < 2 * straightLen + curveLen) {
          // North straightaway heading West (-X)
          const d = s - straightLen - curveLen;
          rx = ATHLETICS_TRACK.centerX + sh - d;
          rz = ATHLETICS_TRACK.centerZ - laneR;
          rYaw = -Math.PI / 2;
        } else {
          // West semicircular turn curving from North (-Z) to South (+Z)
          const ang = -Math.PI / 2 - ((s - 2 * straightLen - curveLen) / curveLen) * Math.PI;
          rx = ATHLETICS_TRACK.centerX - sh + Math.cos(ang) * laneR;
          rz = ATHLETICS_TRACK.centerZ + Math.sin(ang) * laneR;
          rYaw = Math.atan2(Math.sin(ang), -Math.cos(ang));
        }

        npc.x = rx;
        npc.z = rz;
        npc.yaw = rYaw;
        npc.walkPhase += dt * 13.5;
        speedRatio = 1.0;
      } else if (role === 'nadador') {
        // Active swimmers smoothly gliding laps back & forth in Olympic Pool & all 7 Pools!
        const isOly = npc.profile.courtIndex === -2;
        const poolSpec = !isOly && npc.profile.courtIndex !== undefined
          ? SWIMMING_POOLS[npc.profile.courtIndex - 100]
          : null;
        const centerX = isOly ? OLYMPIC_POOL.centerX : (poolSpec?.centerX ?? npc.profile.homeX);
        const halfSpan = isOly ? OLYMPIC_POOL.waterHalfWidth - 2.2 : (poolSpec ? poolSpec.halfWidth - 2.2 : 9.0);
        const swimSpeed = isOly ? 0.58 + (idx % 4) * 0.07 : 0.42 + (idx % 3) * 0.06;
        const phase = this.elapsedSec * swimSpeed + idx * 1.1;
        const nextX = centerX + Math.sin(phase) * halfSpan;
        const dir = Math.cos(phase) >= 0 ? 1 : -1;
        npc.x = nextX;
        npc.yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        npc.walkPhase += dt * (isOly ? 12.5 : 9.5);
        speedRatio = 0.95;
      } else if (
        role === 'futbolista' &&
        npc.profile.courtIndex !== undefined &&
        npc.profile.footballSlot !== undefined
      ) {
        // Ultra-realistic live tactical football simulation binding (Gran Estadio 7v7+Ref & all 50 Patio Pitches 4v4+Ref!)
        const match = this.footballMatches.getMatchByCourtIndex(npc.profile.courtIndex);
        const mp = match?.players[npc.profile.footballSlot];
        if (mp) {
          npc.x = mp.x;
          npc.z = mp.z;
          npc.yaw = mp.yaw;
          npc.walkPhase = mp.walkPhase;
          speedRatio = mp.speedRatio;
          npc.torsoPitch = mp.torsoPitch;
          npc.jumpOffset = mp.jumpOffset;
          npc.actionType = mp.action;
          npc.actionProgress =
            mp.action !== 'none' && mp.actionDuration > 0
              ? 1 - mp.actionTimer / mp.actionDuration
              : 0;
        }
      } else if (role === 'baloncestista' && npc.profile.courtIndex !== undefined) {
        const c = BASKETBALL_COURTS[npc.profile.courtIndex];
        const ph = this.elapsedSec * 1.4 + idx;
        const tx = c.centerX + Math.sin(ph) * 6.5;
        const tz = c.centerZ + Math.cos(ph * 1.3) * 3.8;
        const dx = tx - npc.x;
        const dz = tz - npc.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.25) {
          npc.x += (dx / d) * Math.min(d, 3.4 * dt);
          npc.z += (dz / d) * Math.min(d, 3.4 * dt);
          npc.yaw = Math.atan2(dx, dz);
          npc.walkPhase += dt * 9.0;
          speedRatio = 0.85;
        }
      } else if (role === 'tenista' && npc.profile.courtIndex !== undefined) {
        const c = TENNIS_COURTS[npc.profile.courtIndex];
        const rally = this.elapsedSec * 2.2 + npc.profile.courtIndex * 1.3;
        const tz = c.centerZ + Math.sin(rally * 0.7 + npc.profile.courtIndex) * 3.2;
        const dz = tz - npc.z;
        if (Math.abs(dz) > 0.1) {
          npc.z += Math.sign(dz) * Math.min(Math.abs(dz), 3.4 * dt);
          npc.walkPhase += dt * 8.5;
          speedRatio = 0.7;
        }
        npc.yaw = npc.profile.team === 'rojo' ? Math.PI / 2 : -Math.PI / 2;
      } else if (role === 'artista') {
        // Performers dancing & singing enthusiastically on the Pavilion Stage!
        npc.walkPhase += dt * 7.0;
        npc.yaw = Math.sin(this.elapsedSec * 1.5 + idx) * 0.45;
        speedRatio = 0.75;
      } else if (npc.profile.patrolRadius > 0.2) {
        npc.patrolAngle += dt * (0.28 + (idx % 4) * 0.08);
        const tx = npc.profile.homeX + Math.cos(npc.patrolAngle) * npc.profile.patrolRadius;
        const tz = npc.profile.homeZ + Math.sin(npc.patrolAngle * 1.2) * (npc.profile.patrolRadius * 0.5);
        const dx = tx - npc.x;
        const dz = tz - npc.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.08) {
          npc.x += (dx / d) * Math.min(d, 1.5 * dt);
          npc.z += (dz / d) * Math.min(d, 1.5 * dt);
          npc.yaw = Math.atan2(dx, dz);
          npc.walkPhase += dt * 5.2;
          speedRatio = 0.6;
        }
      }

      if (isRoamPlaying && distToPlayer < 3.8 && this.elapsedSec - npc.lastGreetTime > 18) {
        npc.lastGreetTime = this.elapsedSec;
        this.callbacks.onProximityGreeting(npc.profile);
      }

      npc.speedRatio = speedRatio;
      this.crowd.updateNpcTransform(npc, this.elapsedSec);
      updatedAny = true;
    }

    if (updatedAny) {
      this.crowd.commitUpdates();
    }
  }

  private pushHudSnapshot(force: boolean): void {
    if (!force && this.elapsedSec - this.lastHudPushSec < 0.12) return;
    this.lastHudPushSec = this.elapsedSec;

    const interactTarget = this.playMode === 'roam' ? this.currentTarget : null;
    const isDriving = this.playMode === 'drive';
    const carSpeedKmh = getCarSpeedKmh(this.carState.speed);
    const carGear = getCarGear(this.carState.speed);

    const playerFloor = Math.round(this.playerY / FLOOR_HEIGHT);
    const nearbyMatch = this.footballMatches.getNearbyMatchForHud(
      this.playerX,
      this.playerZ,
      playerFloor,
    );
    const liveMatchHud = nearbyMatch
      ? {
          pitchName: nearbyMatch.config.pitchName,
          teamAName: nearbyMatch.config.kit.nameA,
          teamBName: nearbyMatch.config.kit.nameB,
          teamAColor: nearbyMatch.config.kit.shirtA,
          teamBColor: nearbyMatch.config.kit.shirtB,
          scoreA: nearbyMatch.scoreA,
          scoreB: nearbyMatch.scoreB,
          minute: nearbyMatch.minute,
          eventText: nearbyMatch.lastEventText,
        }
      : null;

    // Dirty-check against last pushed snapshot to avoid 8.3 Hz redundant React re-renders while idle or reading modals!
    const prev = this.lastHudSnapshot;
    if (!force && prev) {
      const movedPos =
        Math.abs(this.playerX - prev.playerX) > 0.25 ||
        Math.abs(this.playerZ - prev.playerZ) > 0.25 ||
        Math.abs(this.playerYaw - prev.playerYaw) > 0.08;
      const targetChanged =
        (interactTarget?.id ?? null) !== (prev.interactTarget?.id ?? null) ||
        (interactTarget?.label ?? null) !== (prev.interactTarget?.label ?? null);
      const prevM = prev.liveMatchHud;
      const matchChanged =
        (liveMatchHud?.pitchName ?? null) !== (prevM?.pitchName ?? null) ||
        liveMatchHud?.scoreA !== prevM?.scoreA ||
        liveMatchHud?.scoreB !== prevM?.scoreB ||
        liveMatchHud?.minute !== prevM?.minute ||
        liveMatchHud?.eventText !== prevM?.eventText;
      const stateChanged =
        this.pointerLocked !== prev.pointerLocked ||
        this.soccerScoreRed !== prev.soccerScoreRed ||
        this.soccerScoreBlue !== prev.soccerScoreBlue ||
        matchChanged ||
        isDriving !== Boolean(prev.isDriving) ||
        carSpeedKmh !== prev.carSpeedKmh ||
        carGear !== prev.carGear ||
        this.carCameraMode !== prev.carCameraMode ||
        this.cameraPerspective !== prev.cameraPerspective ||
        playerFloor !== prev.floor;
      if (!movedPos && !targetChanged && !stateChanged) {
        return;
      }
    }

    const loc = getLocationAt(this.playerX, this.playerY, this.playerZ);
    const next: HudSnapshot = {
      roomName: loc.roomName,
      floorLabel: loc.floorLabel,
      floor: loc.floor,
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      interactTarget,
      pointerLocked: this.pointerLocked,
      soccerScoreRed: this.soccerScoreRed,
      soccerScoreBlue: this.soccerScoreBlue,
      liveMatchHud,
      isDriving,
      carSpeedKmh,
      carGear,
      carCameraMode: this.carCameraMode,
      cameraPerspective: this.cameraPerspective,
    };
    this.lastHudSnapshot = next;
    this.callbacks.onHudUpdate(next);
  }

  public dispose(): void {
    this.disposed = true;
    if (this.isSoftwareGl) {
      window.clearTimeout(this.frameId);
    } else {
      cancelAnimationFrame(this.frameId);
    }
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.removeEventListener('contextmenu', this.onContextMenu);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('mousemove', this.onMouseMove);

    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock?.();
    }

    this.onlineAvatars.clearAll();
    disposeDirectorAvatarInstance(this.localDirectorAvatar);
    this.postProcessing.dispose();
    this.cinematicEnv.dispose();
    this.crowd.dispose();
    this.textures.dispose();
    this.extraTextures.forEach((t) => t.dispose());
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => m.dispose());
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
