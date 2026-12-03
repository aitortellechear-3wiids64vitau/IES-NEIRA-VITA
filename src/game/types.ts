export type GamePhase = 'title' | 'playing' | 'paused';

export type PlayMode = 'desk' | 'roam' | 'drive';

export type FloorIndex = number; // 0 (Planta Baja) through 19 (19ª Planta)

export type FaultSeverity = 'leve' | 'grave' | 'muy_grave';

export type SanctionType =
  | 'amonestacion_escrita'
  | 'sin_recreo'
  | 'tareas_tarde'
  | 'expulsion_1_dia'
  | 'expulsion_3_dias'
  | 'aviso_verbal';

export type NpcRole =
  | 'alumno'
  | 'gamberro'
  | 'profesor'
  | 'cafeteria'
  | 'conserje'
  | 'bibliotecaria'
  | 'comedor'
  | 'futbolista'
  | 'baloncestista'
  | 'tenista'
  | 'espectador'
  | 'artista'
  | 'nadador'
  | 'socorrista'
  | 'gimnasio'
  | 'entrenador'
  | 'atleta'
  | 'operador_parque';

export type NpcPersonality =
  | 'empollon'
  | 'gracioso'
  | 'rebelde'
  | 'gamberro'
  | 'deportista'
  | 'cotilla'
  | 'agotado'
  | 'estricto'
  | 'enrollado'
  | 'veterano';

export interface StudentIncident {
  id: string;
  studentName: string;
  course: string;
  parentName: string;
  parentRelation: 'Madre' | 'Padre' | 'Tutor legal';
  parentPhone: string;
  reporterTeacher: string;
  subject: string;
  location: string;
  incidentTitle: string;
  teacherReport: string;
  studentConfession: string;
  studentExcuse: string;
  witnessNote: string;
  recommendedSeverity: FaultSeverity;
  recommendedSanction: SanctionType;
  avatarColors: {
    skin: string;
    hair: string;
    shirt: string;
    pants: string;
  };
  mood: 'arrepentido' | 'chulo' | 'nervioso' | 'indignado' | 'gracioso';
  fromHallwayCitation?: boolean;
  incidentCategory?: string;
  motiveNumber?: number;
  totalMotives?: number;
}

export interface SentParteRecord {
  id: string;
  expedienteNum: string;
  timestamp: string;
  studentName: string;
  course: string;
  parentName: string;
  incidentTitle: string;
  severity: FaultSeverity;
  sanction: SanctionType;
  principalNotes: string;
  signedBy: string;
  signatureDataUrl: string;
  parentReply: string;
  parentReplyNumber?: number;
  totalParentReplies?: number;
  fairnessRating: 'justo' | 'blando' | 'severo';
}

export interface NpcProfile {
  id: string;
  name: string;
  role: NpcRole;
  isStaff: boolean;
  isRude?: boolean;
  isWaitingInOffice?: boolean;
  personality: NpcPersonality;
  courseOrDept: string;
  roomId: string;
  floor: FloorIndex;
  homeX: number;
  homeZ: number;
  homeYOffset?: number;
  patrolRadius: number;
  facingAngle: number;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  pantsColor: string;
  hasBackpack?: boolean;
  hasGlasses?: boolean;
  courtIndex?: number; // -1 for Main Stadium, -2 for Olympic Pool, >=100 for Pools 1..7
  team?: 'rojo' | 'azul';
  footballRole?: 'gk' | 'df' | 'mf' | 'fw' | 'ref';
  footballSlot?: number;
  seated?: boolean;
  misbehaving?: boolean;
  misbehaviorHint?: string;
}

export type DialogueAction =
  | 'personal'
  | 'room_talk'
  | 'gossip'
  | 'principal_opinion'
  | 'followup_deep'
  | 'ask_sports'
  | 'ask_studies'
  | 'ask_facilities'
  | 'ask_anecdote'
  | 'ask_advice'
  | 'check_rules'
  | 'confront_insult'
  | 'ask_why_rude'
  | 'scold'
  | 'praise'
  | 'cite_office'
  | 'close';

export interface DialogueOption {
  id: string;
  label: string;
  action: DialogueAction;
}

export interface DialogueTurn {
  speaker: 'director' | 'npc';
  name: string;
  text: string;
}

export interface ActiveDialogue {
  npc: NpcProfile;
  subContext: string;
  personalityLabel: string;
  turns: DialogueTurn[];
  options: DialogueOption[];
  citedAlready: boolean;
  askedTopics: DialogueAction[];
  turnCount: number;
}

export interface ProximityGreeting {
  id: number;
  npcName: string;
  roleLabel: string;
  text: string;
  isInsult?: boolean;
}

export interface RoomDefinition {
  id: string;
  name: string;
  shortName: string;
  floor: FloorIndex;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  spawnX: number;
  spawnZ: number;
  spawnYaw: number;
  accentColor: string;
  category:
    | 'direccion'
    | 'aula'
    | 'bano'
    | 'comun'
    | 'patio'
    | 'estadio'
    | 'pabellon'
    | 'piscina'
    | 'gimnasio'
    | 'ascensor'
    | 'escalera'
    | 'atracciones'
    | 'atletismo'
    | 'parking'
    | 'misiones';
}

export interface WallSegment {
  floor: FloorIndex;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface SportsCourt {
  id: string;
  name: string;
  sport: 'futbol' | 'baloncesto' | 'tenis';
  index: number;
  centerX: number;
  centerZ: number;
  halfWidth: number;
  halfDepth: number;
}

export interface SwimmingPoolSpec {
  id: string;
  name: string;
  index: number;
  centerX: number;
  centerZ: number;
  halfWidth: number;
  halfDepth: number;
  lanes: number;
  isOlympic?: boolean;
}

export interface ParkedCarSpec {
  id: string;
  x: number;
  z: number;
  yaw: number;
  color: string;
  ownerLabel: string;
}

export interface InteractableTarget {
  type: 'desk' | 'npc' | 'elevator' | 'car' | 'mission_board' | 'mission_objective';
  id: string;
  label: string;
  sublabel: string;
  distance: number;
}

export interface HudSnapshot {
  roomName: string;
  floorLabel: string;
  floor: FloorIndex;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  interactTarget: InteractableTarget | null;
  pointerLocked: boolean;
  soccerScoreRed: number;
  soccerScoreBlue: number;
  liveMatchHud?: {
    pitchName: string;
    teamAName: string;
    teamBName: string;
    teamAColor: string;
    teamBColor: string;
    scoreA: number;
    scoreB: number;
    minute: number;
    eventText: string;
  } | null;
  isDriving?: boolean;
  carSpeedKmh?: number;
  carGear?: 'P' | 'D' | 'R';
  carCameraMode?: 'cockpit' | 'chase';
  cameraPerspective?: 'third' | 'first';
}
