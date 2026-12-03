import type { FloorIndex } from './types';

export type MissionCategoryId =
  | 'mascota'
  | 'inspeccion'
  | 'neiraland'
  | 'comedor'
  | 'olimpiada'
  | 'gimnasio'
  | 'plantas20'
  | 'parking'
  | 'shows'
  | 'delegados'
  | 'prensa'
  | 'legendaria';

export interface MissionCategoryInfo {
  id: MissionCategoryId;
  label: string;
  shortLabel: string;
  accentHex: string;
  summary: string;
}

export interface MissionWaypoint {
  roomId: string;
  locationName: string;
  floor: FloorIndex;
  x: number;
  z: number;
}

export interface MissionChoice {
  id: 'a' | 'b' | 'c';
  styleLabel: string;
  text: string;
  outcomeText: string;
  points: number;
  orderBonus: number;
}

export interface MissionStage {
  stageIndex: number; // 0..4
  totalStages: number; // 5
  phaseLabel: string;
  title: string;
  objectiveHud: string;
  waypoint: MissionWaypoint;
  speakerName: string;
  speakerRole: string;
  sceneNarrative: string;
  speakerQuote: string;
  choices: [MissionChoice, MissionChoice, MissionChoice];
}

export interface DirectorMission {
  missionNumber: number; // 1 .. 5400
  code: string; // e.g. "OP-0001"
  categoryId: MissionCategoryId;
  categoryLabel: string;
  title: string;
  synopsis: string;
  difficulty: 'Divertida' | 'Caótica' | 'Épica';
  estimatedSeconds: number; // ~270..330s (~5 min real-time!)
  estimatedMinutesLabel: string;
  rewardXp: number;
  rewardOrder: number;
  stages: MissionStage[];
  newspaperHeadline: string;
  newspaperSubhead: string;
}

export interface ActiveMissionState {
  mission: DirectorMission;
  currentStageIndex: number;
  elapsedSeconds: number;
  pointsEarned: number;
  orderBonusEarned: number;
  stageChoices: Array<{
    stageIndex: number;
    choiceId: 'a' | 'b' | 'c';
    outcomeText: string;
    points: number;
  }>;
  completed: boolean;
}

export interface DirectorRankInfo {
  rankName: string;
  nextRankName: string | null;
  level: number;
  progressPct: number;
}

// =========================================================================
// 12 COMEDIC MISSION CATEGORIES
// =========================================================================
export const MISSION_CATEGORIES: MissionCategoryInfo[] = [
  {
    id: 'mascota',
    label: 'Operación Mascota Fugada',
    shortLabel: 'Mascotas',
    accentHex: '#d97706',
    summary: 'Ranas de laboratorio, cabras traviesas y mascotas rebeldes sueltas por el campus.',
  },
  {
    id: 'inspeccion',
    label: 'Inspección Sorpresa',
    shortLabel: 'Inspección',
    accentHex: '#b45309',
    summary: 'Inspectores hiperexigentes recorren el centro y toca improvisar con elegancia.',
  },
  {
    id: 'neiraland',
    label: 'Misterio en NeiraLand 7×',
    shortLabel: 'NeiraLand',
    accentHex: '#e11d48',
    summary: 'Sabotajes cómicos en la Noria, el Dragón y los puestos de algodón de azúcar.',
  },
  {
    id: 'comedor',
    label: 'Crisis Culinaria',
    shortLabel: 'Comedor',
    accentHex: '#ea580c',
    summary: 'Croquetas desaparecidas, paelleras gigantes y rebeliones en la cafetera del claustro.',
  },
  {
    id: 'olimpiada',
    label: 'Olimpiada Relámpago',
    shortLabel: 'Olimpiada',
    accentHex: '#16a34a',
    summary: 'Testigos de oro robados, patos en la Piscina Olímpica y récords disparatados.',
  },
  {
    id: 'gimnasio',
    label: 'Rescate en el Gimnasio 10×',
    shortLabel: 'Gimnasio 10×',
    accentHex: '#f97316',
    summary: 'Cintas de correr a velocidad turbo, batidos misteriosos y retos en el rocódromo.',
  },
  {
    id: 'plantas20',
    label: 'Expediente 20 Plantas',
    shortLabel: '20 Plantas',
    accentHex: '#7c3aed',
    summary: 'Aventuras verticales por el ascensor, aulas secretas y pasillos en esquina.',
  },
  {
    id: 'parking',
    label: 'Operación Mega Parking 7×',
    shortLabel: 'Parking 7×',
    accentHex: '#0284c7',
    summary: 'Rallies con el coche del Director, plazas VIP ocupadas y atascos del claustro.',
  },
  {
    id: 'shows',
    label: 'Caos en el Pabellón Shows',
    shortLabel: 'Shows',
    accentHex: '#db2777',
    summary: 'Bandas escolares con aires de diva, focos perdidos y flashmobs imprevistos.',
  },
  {
    id: 'delegados',
    label: 'Rebelión de Delegados',
    shortLabel: 'Delegados',
    accentHex: '#0d9488',
    summary: 'Asambleas surrealistas con peticiones imposibles que solo el Director puede negociar.',
  },
  {
    id: 'prensa',
    label: 'Visita VIP y Televisión',
    shortLabel: 'Prensa VIP',
    accentHex: '#ca8a04',
    summary: 'Cámaras en directo, famosos despistados y reportajes que no pueden salir mal.',
  },
  {
    id: 'legendaria',
    label: 'Director Legendario',
    shortLabel: 'Legendarias',
    accentHex: '#c2410c',
    summary: 'Grandes operaciones multicampus dignas de la historia del IES ADRIAN NEIRA.',
  },
];

const CATEGORY_MAP = new Map<MissionCategoryId, MissionCategoryInfo>(
  MISSION_CATEGORIES.map((c) => [c.id, c]),
);

// =========================================================================
// REAL WALKABLE CAMPUS WAYPOINTS (100% INSIDE CAMPUS BOUNDS & CLEAR OF WALLS)
// =========================================================================
export const MISSION_HQ_WAYPOINT: MissionWaypoint = {
  roomId: 'centro_misiones',
  locationName: 'Centro de Misiones del Director',
  floor: 0,
  x: 368,
  z: 204.8,
};

const CAMPUS_WAYPOINTS: Record<string, MissionWaypoint> = {
  hq: MISSION_HQ_WAYPOINT,
  gym_north: {
    roomId: 'gimnasio_gigante',
    locationName: 'Gimnasio 10× · Zona Cardio y Entrada',
    floor: 0,
    x: 368,
    z: 48,
  },
  gym_center: {
    roomId: 'gimnasio_gigante',
    locationName: 'Gimnasio 10× · Arena de Pesas y Ring',
    floor: 0,
    x: 368,
    z: 102,
  },
  gym_climb: {
    roomId: 'gimnasio_gigante',
    locationName: 'Gimnasio 10× · Rocódromo Pro 15m',
    floor: 0,
    x: 446,
    z: 102,
  },
  park_entry: {
    roomId: 'parque_atracciones',
    locationName: 'NeiraLand 7× · Plaza de Taquillas',
    floor: 0,
    x: 134,
    z: 2,
  },
  park_ferris: {
    roomId: 'parque_atracciones',
    locationName: 'NeiraLand 7× · La Gran Noria',
    floor: 0,
    x: 126,
    z: -82,
  },
  park_coaster: {
    roomId: 'parque_atracciones',
    locationName: 'NeiraLand 7× · Montaña Rusa El Dragón',
    floor: 0,
    x: 194,
    z: -52,
  },
  park_circus: {
    roomId: 'parque_atracciones',
    locationName: 'NeiraLand 7× · Gran Carpa de Circo',
    floor: 0,
    x: 138,
    z: -178,
  },
  park_pendulum: {
    roomId: 'parque_atracciones',
    locationName: 'NeiraLand 7× · Sector Adrenalina y Péndulo',
    floor: 0,
    x: 382,
    z: -146,
  },
  olympic_pool: {
    roomId: 'piscina_olimpica',
    locationName: 'Piscina Olímpica · Andén de Gradas',
    floor: 0,
    x: 174,
    z: 76,
  },
  pools_7: {
    roomId: 'complejo_piscinas',
    locationName: 'Complejo Acuático · 7 Piscinas',
    floor: 0,
    x: -194,
    z: 50,
  },
  stadium: {
    roomId: 'estadio_principal',
    locationName: 'Gran Estadio Principal · Banda Norte',
    floor: 0,
    x: 0,
    z: 45,
  },
  show_pavilion: {
    roomId: 'pabellon_espectaculos',
    locationName: 'Pabellón de Espectáculos · Escenario',
    floor: 0,
    x: -102,
    z: 76,
  },
  athletics: {
    roomId: 'pista_atletismo',
    locationName: 'Pista de Atletismo Olímpica · Recta de Meta',
    floor: 0,
    x: -161,
    z: -14,
  },
  parking_vip: {
    roomId: 'parking_profesores',
    locationName: 'Mega Parking 7× · Plaza VIP del Director',
    floor: 0,
    x: 42,
    z: -62,
  },
  parking_north: {
    roomId: 'parking_profesores',
    locationName: 'Mega Parking 7× · Bulevar Norte',
    floor: 0,
    x: -98,
    z: -180,
  },
  football_zone: {
    roomId: 'patio_futbol',
    locationName: 'Patio Sur · 50 Pistas de Fútbol',
    floor: 0,
    x: -23,
    z: 112,
  },
  basketball_zone: {
    roomId: 'patio_baloncesto',
    locationName: 'Patio Sur · 35 Pistas de Baloncesto',
    floor: 0,
    x: -19,
    z: 258,
  },
  tennis_zone: {
    roomId: 'patio_tenis',
    locationName: 'Patio Sur · 45 Pistas de Tenis',
    floor: 0,
    x: 0,
    z: 339,
  },
  cafeteria: {
    roomId: 'cafeteria',
    locationName: 'Cafetería del Instituto (Planta Baja)',
    floor: 0,
    x: -20,
    z: 7.5,
  },
  comedor: {
    roomId: 'comedor',
    locationName: 'Gran Comedor Escolar (Planta Baja)',
    floor: 0,
    x: 20,
    z: 7.5,
  },
  teachers_lounge: {
    roomId: 'sala_profesores',
    locationName: 'Sala de Profesores (Planta Baja)',
    floor: 0,
    x: 24,
    z: -10,
  },
  lobby: {
    roomId: 'pasillo_pb',
    locationName: 'Vestíbulo Central · Ascensor 20 Plantas',
    floor: 0,
    x: 0,
    z: 1.5,
  },
  floor_3: {
    roomId: 'pasillo_p3',
    locationName: '3ª Planta · Pasillo de Ciencias',
    floor: 3,
    x: 2,
    z: 0.5,
  },
  floor_7: {
    roomId: 'pasillo_p7',
    locationName: '7ª Planta · Galería con Giros',
    floor: 7,
    x: -28,
    z: 9.2,
  },
  floor_12: {
    roomId: 'pasillo_p12',
    locationName: '12ª Planta · Ala de Bachillerato',
    floor: 12,
    x: 26,
    z: 9.2,
  },
  floor_19: {
    roomId: 'pasillo_p19',
    locationName: '19ª Planta · Ático Panorámico',
    floor: 19,
    x: 0,
    z: 0.5,
  },
};

// =========================================================================
// COMBINATORIAL ENGINE: 12 ARCS × 15 INCIDENTS × 10 TWISTS × 3 FINALES = 5,400 MISSIONS!
// =========================================================================
interface ArcBlueprint {
  categoryId: MissionCategoryId;
  routeKeys: [string, string, string, string]; // 4 field zones + Stage 5 returns to HQ!
  altRouteKeys: [string, string, string, string];
  witnesses: Array<{ name: string; role: string }>;
  subjects: Array<{
    codeWord: string;
    titlePart: string;
    problem: string;
    itemOrTarget: string;
    funnyDetail: string;
  }>;
}

const ARC_BLUEPRINTS: ArcBlueprint[] = [
  {
    categoryId: 'mascota',
    routeKeys: ['lobby', 'cafeteria', 'olympic_pool', 'park_entry'],
    altRouteKeys: ['floor_3', 'comedor', 'pools_7', 'gym_north'],
    witnesses: [
      { name: 'Profa. Marta Biología', role: 'Jefa de Laboratorio' },
      { name: 'Conserje Don Julián', role: 'Vigilante de Llaves' },
      { name: 'Lucía Delegada', role: '4º ESO · Voluntaria' },
      { name: 'Socorrista Raúl', role: 'Piscina Olímpica' },
    ],
    subjects: [
      { codeWord: 'Rana Turbo', titlePart: 'La fuga de la rana saltarina del laboratorio', problem: 'una rana con medalla olímpica saltó de la pecera y cruza el patio a saltos de tres metros', itemOrTarget: 'la rana campeona «Croac-9000»', funnyDetail: 'lleva un diminuto silbato de educación física colgado al cuello' },
      { codeWord: 'Cabra Enana', titlePart: 'La cabra invitada de la granja escuela', problem: 'una cabrita entusiasta se escapó de la charla de biología y se está comiendo los deberes de mates', itemOrTarget: 'la cabrita «Paquita»', funnyDetail: 'solo se calma si le cantan la tabla periódica' },
      { codeWord: 'Loro Chivato', titlePart: 'El loro que recita los exámenes del trimestre', problem: 'el loro de la clase de idiomas memorizó las respuestas de Historia y las va gritando por el patio', itemOrTarget: 'el loro «Don Quijote»', funnyDetail: 'imita exactamente la voz del director pidiendo silencio' },
      { codeWord: 'Hámster Rodante', titlePart: 'El hámster en bola gigante todoterreno', problem: 'un hámster dentro de una bola acrílica fosforescente está haciendo carreras con los patinetes', itemOrTarget: 'el hámster «Bolita Turbo»', funnyDetail: 'ha batido el récord de velocidad del pasillo de planta baja' },
      { codeWord: 'Gaviota Ladrona', titlePart: 'La gaviota con el trofeo del instituto', problem: 'una gaviota gigantesca ha secuestrado la copa dorada del IES ADRIAN NEIRA', itemOrTarget: 'la copa dorada del torneo intercentros', funnyDetail: 'exige dos bocadillos de tortilla como rescate oficial' },
      { codeWord: 'Pato Director', titlePart: 'El pato con corbata que da órdenes', problem: 'un pato de la laguna se coló con una corbata roja y los de 1º ESO le están haciendo caso', itemOrTarget: 'el pato «Señor Cuac»', funnyDetail: 'ya ha puesto tres notas positivas con huellas de pata' },
      { codeWord: 'Tortuga Ninja', titlePart: 'La tortuga sobre un monopatín eléctrico', problem: 'la tortuga del aula de naturales se subió a un patinete con piloto automático', itemOrTarget: 'la tortuga «Relámpago»', funnyDetail: 'va sorteando conos mejor que muchos alumnos' },
      { codeWord: 'Hurón Travieso', titlePart: 'El hurón coleccionista de tizas y llaves', problem: 'un hurón juguetón ha montado un búnker secreto con 40 rotuladores de pizarra y un llavero', itemOrTarget: 'el llavero maestro de las pistas deportivas', funnyDetail: 'hace volteretas cada vez que suena el timbre del recreo' },
      { codeWord: 'Gato Inspector', titlePart: 'El gato siamés que evalúa a los profesores', problem: 'un gato elegantísimo se sienta en primera fila y maúlla decepcionado si la clase aburre', itemOrTarget: 'el gato «Don Bigotes»', funnyDetail: 'tiene más seguidores en el instituto que el equipo de fútbol' },
      { codeWord: 'Perro Balón', titlePart: 'El golden retriever portero imbatible', problem: 'el perro del vecino saltó la valla y no deja pasar ni un gol en las 50 pistas', itemOrTarget: 'el perro «Casillas»', funnyDetail: 'se niega a salir sin una foto en el podio del estadio' },
      { codeWord: 'Erizo Punk', titlePart: 'El erizo aficionado a los altavoces', problem: 'un erizo muy simpático se ha quedado dormido encima de la mesa de mezclas', itemOrTarget: 'el erizo «Pinchos»', funnyDetail: 'ronca al ritmo exacto del himno del instituto' },
      { codeWord: 'Paloma Mensajera', titlePart: 'La paloma repartidora de notas falsas', problem: 'una paloma adiestrada reparte permisos de «recreo eterno» firmados con una pluma', itemOrTarget: 'el sello falso de recreo infinito', funnyDetail: 'aterriza con precisión militar sobre los bocadillos' },
      { codeWord: 'Conejito Mágico', titlePart: 'El conejo fugado del club de magia', problem: 'desapareció de una chistera y ahora aparece en sitios imposibles del campus', itemOrTarget: 'el conejo blanco «Houdini»', funnyDetail: 'deja cartas de póker por cada pasillo que cruza' },
      { codeWord: 'Iguana Sol', titlePart: 'La iguana tomando el sol en el marcador', problem: 'una iguana tranquilísima ha tapado el marcador electrónico del patio deportivo', itemOrTarget: 'la iguana «Verdecita»', funnyDetail: 'lleva gafas de sol de plástico puestas por 3º B' },
      { codeWord: 'Llama Excursión', titlePart: 'La llama fotogénica del autobús rural', problem: 'una llama peluda bajó antes de tiempo y está haciéndose selfis con todo el claustro', itemOrTarget: 'la llama «Estrella»', funnyDetail: 'posa de perfil en cuanto ve una cámara' },
    ],
  },
  {
    categoryId: 'inspeccion',
    routeKeys: ['teachers_lounge', 'floor_7', 'comedor', 'stadium'],
    altRouteKeys: ['lobby', 'floor_12', 'gym_center', 'athletics'],
    witnesses: [
      { name: 'Inspector Don Severo', role: 'Inspección Educativa' },
      { name: 'Jefa de Estudios Elena', role: 'Equipo Directivo' },
      { name: 'Prof. Carlos Historia', role: 'Claustro IES ADRIAN NEIRA' },
      { name: 'Secretaria Doña Carmen', role: 'Administración' },
    ],
    subjects: [
      { codeWord: 'Plan B', titlePart: 'Auditoría sorpresa de excelencia académica', problem: 'llega el inspector jefe 40 minutos antes y media planta está disfrazada de romanos', itemOrTarget: 'el acta de excelencia del centro', funnyDetail: 'el inspector cree que las togas son el nuevo uniforme oficial' },
      { codeWord: 'Timbre Loco', titlePart: 'El timbre escolar toca reguetón sin parar', problem: 'alguien cambió la melodía del timbre justo antes de la visita del consejero', itemOrTarget: 'la consola central del timbre', funnyDetail: 'cada cinco minutos todos los pasillos se ponen a bailar sincronizados' },
      { codeWord: 'Pizarra Viva', titlePart: 'Las pizarras digitales muestran memes del claustro', problem: 'todas las pantallas proyectan caricaturas cariñosas de los profes en pleno control', itemOrTarget: 'el código de reinicio audiovisual', funnyDetail: 'incluso el inspector ha soltado una carcajada disimulada' },
      { codeWord: 'Certificado', titlePart: 'La placa dorada del instituto desapareció', problem: 'hay que inaugurar la placa conmemorativa y alguien la cambió por una bandeja de churros', itemOrTarget: 'la placa oficial de bronce', funnyDetail: 'los churros todavía están calentitos' },
      { codeWord: 'Silencio Pro', titlePart: 'Prueba oficial de acústica y calma', problem: 'miden los decibelios del instituto justo el día del torneo de tambores', itemOrTarget: 'el sonómetro oficial de inspección', funnyDetail: 'el aula de música está ensayando una sinfonía con cacerolas' },
      { codeWord: 'Mapa Real', titlePart: 'El inspector quiere comprobar las 20 plantas a pie', problem: 'el inspector insiste en verificar que no nos hemos inventado ninguna planta del rascacielos', itemOrTarget: 'la firma de verificación de plantas', funnyDetail: 'se quedó maravillado con los giros de pasillo y las vistas' },
      { codeWord: 'Huerto VIP', titlePart: 'Inspección del proyecto ecológico estrella', problem: 'los tomates gigantes de biología resultaron ser globos pintados por un bromista', itemOrTarget: 'las macetas reales del invernadero', funnyDetail: 'uno de los «tomates» salió volando con helio hacia el techo' },
      { codeWord: 'Bilingüe', titlePart: 'Evaluación exprés de inmersión en idiomas', problem: 'el evaluador internacional pregunta en inglés y el voluntario solo sabe frases de videojuegos', itemOrTarget: 'el dossier bilingüe del centro', funnyDetail: 'ha llamado «final boss» al examen de selectividad' },
      { codeWord: 'Seguridad', titlePart: 'Simulacro sorpresa con cronómetro oficial', problem: 'hay que evacuar ordenadamente pero el equipo de teatro cree que es una escena dramática', itemOrTarget: 'el certificado de simulacro perfecto', funnyDetail: 'salen a cámara lenta haciendo caras épicas de película' },
      { codeWord: 'Biblioteca', titlePart: 'Recuento de libros raros de dirección', problem: 'falta el tomo número uno de la historia del instituto y aparece una pista en cada ala', itemOrTarget: 'el códice fundacional del IES', funnyDetail: 'alguien dejó marcapáginas con chistes malos como pistas' },
      { codeWord: 'Laboratorio', titlePart: 'Revisión de seguridad química sin humo rosa', problem: 'un volcán de bicarbonato se volvió gigante y cubre el pasillo de espuma brillante', itemOrTarget: 'la válvula neutralizadora de espuma', funnyDetail: 'huele sospechosamente a chicle de fresa' },
      { codeWord: 'Uniformes', titlePart: 'Control de etiqueta en día temático', problem: 'coinciden el día del pijama solidario y la inspección formal del ministerio', itemOrTarget: 'el permiso especial de día solidario', funnyDetail: 'el propio conserje lleva pantuflas de dinosaurio' },
      { codeWord: 'Menú Sano', titlePart: 'Auditoría nutricional sorpresa del comedor', problem: 'la inspectora quiere probar el plato estrella pero la cocina hizo torreznos en forma de brócoli', itemOrTarget: 'el menú mediterráneo certificado', funnyDetail: 'están tan buenos que la inspectora pide repetir' },
      { codeWord: 'Deporte Total', titlePart: 'Homologación de las 130 pistas deportivas', problem: 'el comité deportivo quiere sellar las instalaciones pero falta la cinta métrica oficial', itemOrTarget: 'el sello de campus deportivo europeo', funnyDetail: 'midieron una pista usando mochilas en fila' },
      { codeWord: 'Beca Oro', titlePart: 'Evaluación para ganar la Super-Subvención', problem: 'si demostramos que el IES ADRIAN NEIRA es el más innovador nos regalan un observatorio', itemOrTarget: 'el sobre sellado de la subvención', funnyDetail: 'el jurado está flipando con el parque de atracciones propio' },
    ],
  },
  {
    categoryId: 'neiraland',
    routeKeys: ['park_entry', 'park_ferris', 'park_coaster', 'park_circus'],
    altRouteKeys: ['park_entry', 'park_pendulum', 'park_coaster', 'park_ferris'],
    witnesses: [
      { name: 'Operador Lucas Feria', role: 'Taquilla NeiraLand 7×' },
      { name: 'Operadora Paula Noria', role: 'La Gran Noria' },
      { name: 'Operador Diego Dragón', role: 'Montaña Rusa El Dragón' },
      { name: 'Operadora Carmen Circo', role: 'Gran Carpa de Circo' },
    ],
    subjects: [
      { codeWord: 'Noria Musical', titlePart: 'La Gran Noria canta ópera a todo volumen', problem: 'un alumno conectó su playlist de arias italianas a los altavoces de la noria', itemOrTarget: 'el mando de audio de la noria', funnyDetail: 'las góndolas suben y bajan al compás de Pavarotti' },
      { codeWord: 'Algodón XXL', titlePart: 'Nube gigante de algodón de azúcar fugada', problem: 'la máquina de algodón se puso al 300% y creó una nube rosa de cuatro metros que rueda por el parque', itemOrTarget: 'el interruptor de azúcar maestro', funnyDetail: 'los niños intentan morderla mientras corren detrás' },
      { codeWord: 'Dragón Lento', titlePart: 'El tren de El Dragón quiere ir marcha atrás', problem: 'el sensor de estación cree que el circuito es al revés y los pasajeros no paran de reír', itemOrTarget: 'la llave de calibración del Dragón', funnyDetail: 'todos bajan peinados como estrellas de rock de los 80' },
      { codeWord: 'Choque VIP', titlePart: 'Torneo clandestino de profesores en Autos de Choque', problem: 'el departamento de Física y el de Lengua han montado una final épica bloqueando la cola', itemOrTarget: 'el trofeo de gomaespuma de la pista', funnyDetail: 'el profe de Física calcula ángulos de rebote en voz alta' },
      { codeWord: 'Peluche Oro', titlePart: 'El misterio del oso gigante de la caseta de feria', problem: 'alguien sustituyó el premio estrella por una estatua del director hecha con globos', itemOrTarget: 'el peluche dorado original', funnyDetail: 'la estatua de globos tiene incluso las gafas exactas' },
      { codeWord: 'Carpa Mágica', titlePart: 'Los malabaristas perdieron las mazas luminosas', problem: 'en cinco minutos arranca la función de circo y las mazas acabaron repartidas por el parque', itemOrTarget: 'el maletín de mazas LED', funnyDetail: 'mientras tanto hacen malabares con manzanas del comedor' },
      { codeWord: 'Mansión Risa', titlePart: 'Los fantasmas de la Mansión dan ataques de risa', problem: 'el susto automático cuenta chistes de padres en lugar de dar miedo', itemOrTarget: 'la cinta de efectos tenebrosos', funnyDetail: 'la gente entra para apuntarse los chistes malos' },
      { codeWord: 'Barco Pirata', titlePart: 'Motín cómico a bordo del Galeón Neira', problem: 'un grupo de 2º Bachillerato exige que el barco llegue «hasta el Caribe del patio sur»', itemOrTarget: 'el timón ceremonial del capitán', funnyDetail: 'llevan parches de cartulina hechos en plástica' },
      { codeWord: 'Sillas Voladoras', titlePart: 'Lluvia de confeti dorado desde las Sillas Voladoras', problem: 'alguien cargó los cañones de fiesta con 50 kilos de confeti biodegradable', itemOrTarget: 'la llave del compresor de confeti', funnyDetail: 'todo el parque parece la final de la Champions' },
      { codeWord: 'Tickets VIP', titlePart: 'Invasión de pases VIP dibujados con rotulador', problem: 'un estudiante emprendedor imprimió pases «Director Honorífico» con su cara', itemOrTarget: 'el talonario oficial de NeiraLand', funnyDetail: 'incluso les puso un sello hecho con una patata tallada' },
      { codeWord: 'Péndulo Zen', titlePart: 'El Péndulo Gigante se quedó en modo siesta', problem: 'en vez de dar giros extremos se balancea tan despacio que la gente se duerme', itemOrTarget: 'el selector de velocidad adrenalina', funnyDetail: 'dos profesores han aprovechado para corregir exámenes arriba' },
      { codeWord: 'Churros Express', titlePart: 'La churrería del parque lanzó un reto viral', problem: 'prometieron churros gratis a quien recite las capitales de Europa sin respirar', itemOrTarget: 'el reglamento del puesto de churros', funnyDetail: 'hay una cola que da la vuelta a la carpa del circo' },
      { codeWord: 'Caída Libre', titlePart: 'Las gafas del subdirector volaron desde la Torre', problem: 'las gafas salieron disparadas en la caída libre y aterrizaron en otro sector', itemOrTarget: 'las gafas graduadas del subdirector', funnyDetail: 'sin ellas está saludando a las farolas pensando que son alumnos' },
      { codeWord: 'Desfile Luces', titlePart: 'El carrito musical del desfile se desvió', problem: 'la carroza de luces LED tomó vida propia y da vueltas alrededor de la noria norte', itemOrTarget: 'el mando a distancia de la carroza', funnyDetail: 'va disparando burbujas de jabón con olor a palomitas' },
      { codeWord: 'Récord Feria', titlePart: 'El inspector de parques evalúa NeiraLand 7×', problem: 'quieren darnos el premio al mejor parque escolar del planeta pero faltan 4 firmas de seguridad', itemOrTarget: 'la carpeta de 5 estrellas NeiraLand', funnyDetail: 'el evaluador ya ha subido cuatro veces seguidas a El Dragón' },
    ],
  },
  {
    categoryId: 'comedor',
    routeKeys: ['comedor', 'cafeteria', 'teachers_lounge', 'parking_vip'],
    altRouteKeys: ['cafeteria', 'comedor', 'floor_3', 'football_zone'],
    witnesses: [
      { name: 'Chef Don Bernardo', role: 'Jefe de Cocina del Comedor' },
      { name: 'Mari Carmen', role: 'Encargada de Cafetería' },
      { name: 'Prof. Miguel Química', role: 'Catador Oficial de Café' },
      { name: 'Delegada Sara', role: 'Comisión de Menú Escolar' },
    ],
    subjects: [
      { codeWord: 'Croqueta Oro', titlePart: 'El robo de la receta secreta de croquetas', problem: 'la libreta de las croquetas legendarias de los jueves ha desaparecido justo antes de comer', itemOrTarget: 'la receta manuscrita de la abuela de Bernardo', funnyDetail: 'hay migas de pan rallado formando un rastro sospechoso' },
      { codeWord: 'Paella 1000', titlePart: 'La paellera gigante para 1.000 alumnos', problem: 'el camión de arroz se perdió en el Mega Parking 7× y el sofrito ya está chisporroteando', itemOrTarget: 'los sacos de arroz bomba VIP', funnyDetail: 'el aroma se huele hasta desde la planta 19' },
      { codeWord: 'Cafetera Rebelde', titlePart: 'La cafetera de profesores solo sirve espuma', problem: 'sin café matutino el claustro está entrando en modo zombi a las diez de la mañana', itemOrTarget: 'el filtro italiano de repuesto', funnyDetail: 'el profe de Filosofía lleva veinte minutos mirando una taza vacía' },
      { codeWord: 'Tortilla Récord', titlePart: 'Operación vuelta a la tortilla gigante', problem: 'han cocinado una tortilla de 60 huevos y hace falta coordinación de dirección para girarla', itemOrTarget: 'la paleta colosal de acero', funnyDetail: 'hay debate nacional en el patio: con cebolla o sin cebolla' },
      { codeWord: 'Zumo Volcán', titlePart: 'La exprimidora turbo disparó naranjas', problem: 'la máquina de zumos se desajustó y lanzó una lluvia de naranjas por toda la cafetería', itemOrTarget: 'el regulador de presión cítrica', funnyDetail: 'los de baloncesto las están encestando en las papeleras' },
      { codeWord: 'Churros Viernes', titlePart: 'Misterio del chocolate con churros desaparecido', problem: 'el termo gigante de chocolate caliente cambió de sitio y nadie sabe quién se lo llevó', itemOrTarget: 'el termo gigante de chocolate', funnyDetail: 'la mitad de 3º ESO tiene bigotes de cacao sospechosos' },
      { codeWord: 'Menú Espacial', titlePart: 'Concurso de cocina futurista en el comedor', problem: 'los alumnos hicieron espaguetis azules fluorescentes con remolacha y espirulina', itemOrTarget: 'el veredicto del jurado gastronómico', funnyDetail: 'brillan bajo la luz pero saben increíblemente bien' },
      { codeWord: 'Bandeja Express', titlePart: 'Atasco monumental en la cinta de bandejas', problem: 'un tenedor gigante de adorno bloqueó la entrega de postres en hora punta', itemOrTarget: 'la llave de la cinta transportadora', funnyDetail: 'el chef está repartiendo yogures lanzándolos como frisbees' },
      { codeWord: 'Bocata XXL', titlePart: 'El bocadillo de 8 metros del aniversario', problem: 'para celebrar el día del IES ADRIAN NEIRA hay que escoltar el súper bocadillo intacto', itemOrTarget: 'el bocadillo conmemorativo de 8 metros', funnyDetail: 'las gaviotas del patio ya vuelan en formación táctica' },
      { codeWord: 'Helado Verano', titlePart: 'El congelador de polos se abrió por sorpresa', problem: 'hay 500 polos a punto de derretirse y hay que organizar un reparto épico en tiempo récord', itemOrTarget: 'los carros térmicos de reparto', funnyDetail: 'el director puede ganarse la ovación eterna del instituto' },
      { codeWord: 'Sopa Letras', titlePart: 'La sopa de letras predice los aprobados', problem: 'los alumnos juran que las letras de la sopa escriben las notas del próximo examen', itemOrTarget: 'el cucharón dorado del chef', funnyDetail: 'a un alumno le salió literalmente «ESTUDIA MÁS»' },
      { codeWord: 'Pizzería Escolar', titlePart: 'El horno de pizzas se cree una discoteca', problem: 'los LEDs del horno nuevo parpadean con música disco cada vez que se funde la mozzarella', itemOrTarget: 'el manual del horno inteligente', funnyDetail: 'las pizzas salen crujientes y con ritmo' },
      { codeWord: 'Tarta Director', titlePart: 'La tarta sorpresa de tres pisos se tambalea', problem: 'los alumnos prepararon una tarta secreta pero el carrito perdió una rueda en el pasillo', itemOrTarget: 'el carro estabilizador de pastelería', funnyDetail: 'tiene una figura de azúcar del instituto de 20 plantas' },
      { codeWord: 'Especias Misterio', titlePart: 'Confusión entre canela y pimentón picante', problem: 'alguien intercambió los botes antes de hacer las natillas y hay que avisar a tiempo', itemOrTarget: 'las etiquetas reales de la despensa', funnyDetail: 'el primer catador escupió fuego de dibujos animados' },
      { codeWord: 'Critico Michelin', titlePart: 'Un crítico gastronómico visita el comedor', problem: 'ha venido a puntuar el mejor comedor escolar del país y necesita ver todo impecable', itemOrTarget: 'la estrella dorada del comedor escolar', funnyDetail: 'pidió servilleta de tela y dos raciones de lentejas' },
    ],
  },
  {
    categoryId: 'olimpiada',
    routeKeys: ['athletics', 'olympic_pool', 'stadium', 'football_zone'],
    altRouteKeys: ['stadium', 'basketball_zone', 'tennis_zone', 'pools_7'],
    witnesses: [
      { name: 'Entrenador Álvaro', role: 'Selección Atletismo' },
      { name: 'Árbitro Don Paco', role: 'Gran Estadio Principal' },
      { name: 'Entrenadora Laura', role: 'Natación Olímpica' },
      { name: 'Capitán Hugo', role: 'Equipo Escolar' },
    ],
    subjects: [
      { codeWord: 'Testigo Oro', titlePart: 'Desaparición del testigo dorado de relevos', problem: 'la carrera de relevos 4×400 empieza ya y el testigo dorado desapareció del podio', itemOrTarget: 'el testigo olímpico grabado', funnyDetail: 'alguien dejó una barra de pan en su lugar como broma' },
      { codeWord: 'Patos Piscina', titlePart: 'Flotilla de 100 patitos de goma en la Olímpica', problem: 'la Piscina Olímpica amaneció cubierta de patitos de goma con gafas de natación', itemOrTarget: 'las redes gigantes de recogida', funnyDetail: 'los nadadores los esquivan como si fueran boyas profesionales' },
      { codeWord: 'Balón Helio', titlePart: 'El balón del partido estrella flota hacia el cielo', problem: 'un bromista infló el balón de la final con helio y cada chute se va a 40 metros', itemOrTarget: 'el balón oficial reglamentario', funnyDetail: 'el portero intentó blocarlo y casi despega con él' },
      { codeWord: 'Antorcha LED', titlePart: 'Relevo de la antorcha del IES ADRIAN NEIRA', problem: 'la antorcha electrónica necesita recargarse en cuatro puntos deportivos antes de la ceremonia', itemOrTarget: 'la antorcha ceremonial del campus', funnyDetail: 'lanza chispas frías de colores cada vez que alguien aplaude' },
      { codeWord: 'Silbato Mudo', titlePart: 'Todos los silbatos suenan a bocina de payaso', problem: 'los árbitros de las 50 pistas no pueden pitar faltas porque todo el mundo se parte de risa', itemOrTarget: 'la caja de silbatos profesionales', funnyDetail: 'el partido de 4º A parece un espectáculo de circo' },
      { codeWord: 'Récord 100m', titlePart: 'El cronómetro láser marca velocidades supersónicas', problem: 'el sensor de meta cree que los velocistas corren a 140 km/h por culpa de una paloma', itemOrTarget: 'el prisma calibrador de meta', funnyDetail: 'un alumno ya está pidiendo contrato con la selección mundial' },
      { codeWord: 'Tenis Gigante', titlePart: 'Pelotas de tenis tamaño sandía en las 45 pistas', problem: 'cambiaron los tubos de pelotas normales por pelotas gigantes hinchables', itemOrTarget: 'los barriles de pelotas reglamentarias', funnyDetail: 'los saques rebotan hasta la zona de baloncesto' },
      { codeWord: 'Canasta Imán', titlePart: 'Una racha imposible de 50 triples seguidos', problem: 'sospechan que alguien ajustó el aro de la pista 12 para que entren todos los tiros', itemOrTarget: 'el nivel láser de canastas', funnyDetail: 'el alumno menos deportivo lleva 24 puntos en dos minutos' },
      { codeWord: 'Podio Giratorio', titlePart: 'El podio de medallas gira como un tiovivo', problem: 'usaron una plataforma de NeiraLand para el podio y los ganadores salen mareados', itemOrTarget: 'el freno de plataforma del podio', funnyDetail: 'mientras gira saludan como la realeza' },
      { codeWord: 'Mascota Estadio', titlePart: 'El disfraz de mascota deportiva se atascó la cremallera', problem: 'el alumno disfrazado de águila gigante necesita rescate antes del saque de honor', itemOrTarget: 'la cremallera de repuesto y ventilador', funnyDetail: 'solo puede comunicarse moviendo las alas con dramatismo' },
      { codeWord: 'Grada Ola', titlePart: 'Récord Guinness de la ola más larga del campus', problem: 'hay que coordinar a estadio, piscinas y atletismo para batir el récord mundial escolar', itemOrTarget: 'el megáfono sincronizador oficial', funnyDetail: 'hasta los profesores de matemáticas están levantando los brazos' },
      { codeWord: 'Medallas Choco', titlePart: 'Las medallas de oro resultaron ser de chocolate', problem: 'con el sol del patio las medallas se están derritiendo en la mesa de ceremonia', itemOrTarget: 'el cofre con las medallas metálicas reales', funnyDetail: 'los finalistas prefieren casi que sean de chocolate' },
      { codeWord: 'Salto Pértiga', titlePart: 'El listón de salto de altura desapareció', problem: 'el concurso de salto de altura está parado porque usaron el listón para colgar una pancarta', itemOrTarget: 'el listón oficial de fibra de vidrio', funnyDetail: 'la pancarta decía «¡PROFE PONNOS UN 10!»' },
      { codeWord: 'Clavados Pro', titlePart: 'Exhibición de saltos bomba del claustro', problem: 'tres profesores apostaron tirarse desde el trampolín si el equipo ganaba, y acaban de ganar', itemOrTarget: 'las toallas VIP y puntuación del jurado', funnyDetail: 'llevan flotadores de flamenco rosa por seguridad' },
      { codeWord: 'Copa Neira', titlePart: 'Gran Final Inter-Plantas del Instituto', problem: 'los equipos de la planta 1 y la planta 19 empataron y requieren arbitraje supremo del Director', itemOrTarget: 'el acta de la gran final deportiva', funnyDetail: 'la afición llena todas las gradas animando con bufandas' },
    ],
  },
  {
    categoryId: 'gimnasio',
    routeKeys: ['gym_north', 'gym_center', 'gym_climb', 'olympic_pool'],
    altRouteKeys: ['gym_center', 'gym_climb', 'gym_north', 'athletics'],
    witnesses: [
      { name: 'Monitor Rubén Fit', role: 'Gimnasio 10× · Zona Pesas' },
      { name: 'Monitora Irene', role: 'Coordinadora Cardio & Spinning' },
      { name: 'Escalador Marcos', role: 'Rocódromo Pro 15m' },
      { name: 'Fisioterapeuta Ana', role: 'Zona Recuperación' },
    ],
    subjects: [
      { codeWord: 'Cinta Turbo', titlePart: 'Las 24 cintas de correr entran en modo Fórmula 1', problem: 'una actualización de consola puso las cintas en modo «Escape de Dinosaurio»', itemOrTarget: 'la tarjeta maestra de consolas cardio', funnyDetail: 'las pantallas muestran un T-Rex persiguiéndote en 3D' },
      { codeWord: 'Batido Misterio', titlePart: 'El batido de proteínas que da voz de pitufo', problem: 'la barra de batidos mezcló helio alimentario por error y todo el gimnasio habla agudísimo', itemOrTarget: 'la fórmula correcta de batidos', funnyDetail: 'los más cachas suenan como ardillas cantoras' },
      { codeWord: 'Rocódromo VIP', titlePart: 'El profe de Latín coronó el rocódromo y no quiere bajar', problem: 'subió los 15 metros por una apuesta y ahora recita a Julio César desde la cima', itemOrTarget: 'el arnés de descenso asistido', funnyDetail: 'grita «Alea iacta est» cada vez que le ofrecen una colchoneta' },
      { codeWord: 'Ring Comedia', titlePart: 'Combate de almohadas gigante en el ring de boxeo', problem: 'el club de debate decidió resolver sus argumentos con guantes gigantes de espuma', itemOrTarget: 'la campana oficial del ring', funnyDetail: 'el árbitro puntúa también la elegancia de los argumentos' },
      { codeWord: 'Mancuerna Pluma', titlePart: 'Alguien pintó mancuernas de corcho como si pesaran 100 kg', problem: 'los alumnos graban vídeos fingiendo levantar 200 kilos con una sola mano', itemOrTarget: 'las etiquetas reales de pesas', funnyDetail: 'una corriente de aire hizo salir volando una pesa de «100 kg»' },
      { codeWord: 'Spinning Disco', titlePart: 'La clase de spinning genera electricidad para medio patio', problem: 'conectaron las bicis estáticas al equipo de luces y cuanto más pedalean más brilla el techo', itemOrTarget: 'el regulador eléctrico de spinning', funnyDetail: 'están a punto de iluminar hasta el aparcamiento' },
      { codeWord: 'Yoga Siesta', titlePart: 'La clase de relajación fue demasiado efectiva', problem: 'cuarenta alumnos y dos profes se quedaron profundamente dormidos en las esterillas', itemOrTarget: 'el cuenco tibetano despertador', funnyDetail: 'roncan todos en una armonía casi musical' },
      { codeWord: 'Trineo Expreso', titlePart: 'Carrera de trineos CrossFit con profesor de pasajero', problem: 'han convertido la pista de césped verde del gimnasio en un servicio de taxi exprés', itemOrTarget: 'el reglamento de la zona funcional', funnyDetail: 'cobran un caramelo de menta por trayecto' },
      { codeWord: 'Báscula Halago', titlePart: 'La báscula inteligente solo suelta piropos exagerados', problem: 'a todo el que se sube le dice que tiene físico de superhéroe de Hollywood', itemOrTarget: 'el chip de calibración del gym', funnyDetail: 'hay una cola de 60 personas solo para subirse la autoestima' },
      { codeWord: 'Saco Parlante', titlePart: 'Los sacos de boxeo responden con refranes', problem: 'alguien metió altavoces dentro de los sacos y al golpearlos dicen «¡A quien madruga...!»', itemOrTarget: 'los altavoces ocultos de los sacos', funnyDetail: 'el profe de Lengua está encantado con el invento' },
      { codeWord: 'Cajón Salto', titlePart: 'Torre imposible de cajones pliométricos', problem: 'alguien construyó una pirámide maya con los cajones de madera de la zona CrossFit', itemOrTarget: 'el plano de ordenación del gimnasio', funnyDetail: 'han puesto una bandera escolar en la cúspide' },
      { codeWord: 'Anillas Circo', titlePart: 'El club de gimnasia ensaya acrobacias dignas del circo', problem: 'necesitan permiso y supervisión del director para su gran pirámide humana', itemOrTarget: 'el sello de exhibición segura', funnyDetail: 'el de arriba del todo va tocando la flauta dulce' },
      { codeWord: 'Música 80s', titlePart: 'El gimnasio solo reproduce aeróbic de 1984', problem: 'el hilo musical se bloqueó en VHS vintage y todos llevan cintas de neón en la frente', itemOrTarget: 'la consola de música del gimnasio', funnyDetail: 'hay que admitir que nunca habían entrenado con tanta energía' },
      { codeWord: 'Toallas Mapa', titlePart: 'Desaparecieron las 200 toallas deportivas', problem: 'alguien las ha usado para montar una fortaleza gigante en la zona de estiramientos', itemOrTarget: 'los carros de lavandería deportiva', funnyDetail: 'tienen hasta un puente levadizo de esterillas azules' },
      { codeWord: 'Reto Director', titlePart: 'El desafío oficial de los 10 gimnasios en 1', problem: 'los alumnos retan al Director a inspeccionar y validar cada sector del colosal gimnasio 10×', itemOrTarget: 'el diploma de gimnasio legendario', funnyDetail: 'si lo superas ponen una estatua tuya junto a las mancuernas' },
    ],
  },
  {
    categoryId: 'plantas20',
    routeKeys: ['lobby', 'floor_3', 'floor_7', 'floor_19'],
    altRouteKeys: ['lobby', 'floor_12', 'floor_19', 'floor_3'],
    witnesses: [
      { name: 'Técnico Ascensor Luis', role: 'Mantenimiento 20 Plantas' },
      { name: 'Profa. Beatriz Física', role: '7ª Planta · Departamento' },
      { name: 'Delegado Óscar', role: '12ª Planta · Bachillerato' },
      { name: 'Conserje Ático Rosa', role: '19ª Planta Panorámica' },
    ],
    subjects: [
      { codeWord: 'Ascensor DJ', titlePart: 'El ascensor de 20 plantas se convirtió en karaoke', problem: 'cada vez que pulsas un piso suena una canción distinta y te pide cantar para abrir puertas', itemOrTarget: 'la placa de sonido del ascensor', funnyDetail: 'en la planta 14 todos salen haciendo coros' },
      { codeWord: 'Pasillo Laberinto', titlePart: 'Señales troleadas en los pasillos con giros', problem: 'un bromista giró las flechas de las esquinas y los de 1º ESO llevan 10 minutos dando vueltas', itemOrTarget: 'las señales originales de pasillo', funnyDetail: 'juraban que habían descubierto una dimensión paralela' },
      { codeWord: 'Club Secreto', titlePart: 'El misterioso club de ajedrez de la planta 19', problem: 'han montado un torneo relámpago con piezas gigantes y necesitan arbitraje oficial', itemOrTarget: 'el rey dorado de ajedrez gigante', funnyDetail: 'juegan vestidos con capas de mago hechas con batas' },
      { codeWord: 'Avión Papel', titlePart: 'El avión de papel que bajó 19 pisos planeando', problem: 'un prototipo aerodinámico lleva un mensaje importante y aterrizó en una planta distinta', itemOrTarget: 'el avión de papel «Cóndor 19»', funnyDetail: 'tiene más ingeniería que algunos drones comerciales' },
      { codeWord: 'Taquilla Musical', titlePart: 'La taquilla 407 toca melodías cuando pasas', problem: 'alguien instaló un sensor musical en una taquilla y asusta simpáticamente a todo el pasillo', itemOrTarget: 'la llave maestra de taquillas', funnyDetail: 'suena la fanfarria imperial cada vez que pasa el director' },
      { codeWord: 'Exámenes Voladores', titlePart: 'Corriente de aire en la planta 12 con folios', problem: 'una racha de viento esparció las copias de un examen de prueba por cuatro plantas', itemOrTarget: 'la carpeta completa de exámenes', funnyDetail: 'los alumnos los devuelven sin mirar... o casi' },
      { codeWord: 'Tiza Gigante', titlePart: 'Obra maestra anónima en las pizarras del edificio', problem: 'un artista misterioso dibujó cómics épicos del instituto en pizarras de varias plantas', itemOrTarget: 'la firma del artista misterioso', funnyDetail: 'el director sale dibujado como un superhéroe con capa' },
      { codeWord: 'Wifi Fantasma', titlePart: 'La señal WiFi solo funciona si haces sentadillas', problem: 'el router del departamento tiene una broma de informática que pide retos para dar clave', itemOrTarget: 'la clave real de administración', funnyDetail: 'los profesores están más en forma que nunca' },
      { codeWord: 'Reloj Retro', titlePart: 'Los relojes de las plantas van marcha atrás', problem: 'los relojes digitales descuentan hacia el recreo como si fuera el lanzamiento de un cohete', itemOrTarget: 'el servidor horario del centro', funnyDetail: 'a los 10 segundos finales toda la clase hace cuenta atrás' },
      { codeWord: 'Planta Nube', titlePart: 'Visión de telescopio desde el mirador de la 19ª', problem: 'el club de astronomía vio algo brillando en el campus y organiza una búsqueda del tesoro', itemOrTarget: 'las coordenadas del telescopio', funnyDetail: 'resultó ser el reflejo del coche recién encerado del director' },
      { codeWord: 'Botas Eco', titlePart: 'Misterio del eco multiplicado en la 7ª planta', problem: 'si estornudas en el pasillo oeste se oye hasta en el ala este con efecto catedral', itemOrTarget: 'los paneles acústicos descolgados', funnyDetail: 'los alumnos aprovechan para practicar voces de tráiler de cine' },
      { codeWord: 'Mapa Tesoro', titlePart: 'Gymkana histórica por las 20 plantas', problem: 'los antiguos alumnos dejaron cápsulas del tiempo escondidas y toca abrir la de este año', itemOrTarget: 'la cápsula del tiempo de 1998', funnyDetail: 'dentro hay un disquete que nadie de 1º ESO sabe qué es' },
      { codeWord: 'Sillas Ruedas', titlePart: 'La gran migración de sillas giratorias', problem: 'todas las sillas de profesores subieron misteriosamente en ascensor hasta la última planta', itemOrTarget: 'el parte de inventario de mobiliario', funnyDetail: 'formaban una espiral perfecta frente a la ventana' },
      { codeWord: 'Póster Cine', titlePart: 'Rodaje de corto escolar en las escaleras', problem: 'el taller de cine grababa una persecución cómica y perdió el guion principal', itemOrTarget: 'el guion con anotaciones del rodaje', funnyDetail: 'quieren que el director haga un cameo inolvidable' },
      { codeWord: 'Llave Ático', titlePart: 'Inauguración del mirador panorámico 19ª Planta', problem: 'falta recoger las cintas inaugurales en tres plantas antes de cortar el lazo oficial', itemOrTarget: 'las tijeras doradas de inauguración', funnyDetail: 'desde arriba se ve NeiraLand, el Gimnasio 10× y las 130 pistas' },
    ],
  },
  {
    categoryId: 'parking',
    routeKeys: ['parking_vip', 'parking_north', 'stadium', 'park_entry'],
    altRouteKeys: ['parking_vip', 'parking_north', 'athletics', 'gym_north'],
    witnesses: [
      { name: 'Don Anselmo', role: 'Vigilante Mega Parking 7×' },
      { name: 'Profa. Lucía Tecnología', role: 'Claustro · Parking Norte' },
      { name: 'Prof. Javier Música', role: 'Dueño del Coche Musical' },
      { name: 'Conserje Pedro', role: 'Control de Accesos' },
    ],
    subjects: [
      { codeWord: 'Plaza VIP', titlePart: 'Alguien aparcó un carrito de helados en la Plaza VIP', problem: 'un carrito de helados con sombrilla ocupa el sitio dorado del coche del Director', itemOrTarget: 'el ticket de permiso del carrito', funnyDetail: 'el heladero jura que le dijeron que era la «zona de sabores VIP»' },
      { codeWord: 'Rally Campus', titlePart: 'Inspección motorizada por los cuatro puntos del campus', problem: 'hay que revisar los accesos perimetrales rápido y el coche del Director es la mejor herramienta', itemOrTarget: 'el registro de inspección vial', funnyDetail: 'los alumnos animan desde las aceras como si fuera Mónaco' },
      { codeWord: 'Llaves Perdi', titlePart: 'El profe de Historia olvidó dónde aparcó entre 360 coches', problem: 'en un Mega Parking 7× encontrar un sedán gris sin recordar la fila es una odisea', itemOrTarget: 'la plaza exacta del coche del profe', funnyDetail: 'lleva veinte minutos pulsando el mando y mirando al horizonte' },
      { codeWord: 'Claxon Sinfonía', titlePart: 'Alarma sincronizada de 12 coches de profesores', problem: 'doce coches pita en canon formando «Cumpleaños Feliz» sin parar', itemOrTarget: 'el inhibidor de interferencias del parking', funnyDetail: 'efectivamente hoy es el cumpleaños de la profesora de Música' },
      { codeWord: 'Conos Laberinto', titlePart: 'Circuito de habilidad con conos en el bulevar', problem: 'educación vial montó un circuito de conos tan chulo que todo el claustro quiere probarlo', itemOrTarget: 'el certificado de conductor ejemplar', funnyDetail: 'Don Anselmo cronometra con un reloj de arena' },
      { codeWord: 'Coche Brillo', titlePart: 'Lavado sorpresa hiperbrillante del coche oficial', problem: 'los alumnos lavaron el coche del Director con tanta cera que deslumbra desde el espacio', itemOrTarget: 'las gafas polarizadas de conducción', funnyDetail: 'las palomas lo usan de espejo para peinarse' },
      { codeWord: 'Patinetes 50', titlePart: 'Aparcamiento artístico de 50 patinetes eléctricos', problem: 'formaron un corazón gigante bloqueando la salida norte del parking', itemOrTarget: 'el plano del parking de patinetes', funnyDetail: 'desde la planta 19 se lee «IES ADRIAN NEIRA»' },
      { codeWord: 'Autobús Excursión', titlePart: 'El autobús de la excursión busca la puerta correcta', problem: 'el chófer dio tres vueltas al Mega Parking 7× fascinado por su tamaño', itemOrTarget: 'la hoja de ruta de excursiones', funnyDetail: 'pensaba que había entrado por error en un aeropuerto' },
      { codeWord: 'Cinta Roja', titlePart: 'Inauguración del carril bici del patio', problem: 'hay que entregar las señales reflectantes en cada cruce antes del primer pelotón', itemOrTarget: 'el kit de señales reflectantes', funnyDetail: 'el profe de Educación Física lidera el pelotón en tándem' },
      { codeWord: 'Carga Solar', titlePart: 'Prueba de los nuevos cargadores solares VIP', problem: 'un cargador nuevo celebra el 100% lanzando confeti y pitando como una máquina arcade', itemOrTarget: 'el módulo de silencio del cargador', funnyDetail: 'muestra «HIGH SCORE: DIRECTOR» en la pantallita' },
      { codeWord: 'GPS Rebelde', titlePart: 'El GPS de entregas envía paquetes a la Piscina', problem: 'los repartidores de material escolar están apareciendo por las pistas deportivas', itemOrTarget: 'el código postal interno del muelle', funnyDetail: 'un repartidor casi descarga 40 cajas de tizas en el trampolín' },
      { codeWord: 'Bandera Capó', titlePart: 'Desfile oficial de apertura del curso', problem: 'toca colocar los banderines oficiales y recorrer el campus saludando a todas las zonas', itemOrTarget: 'los banderines dorados oficiales', funnyDetail: 'todos sacan el móvil creyendo que llega una estrella de cine' },
      { codeWord: 'Rueda Repuesto', titlePart: 'Operación pinchazo exprés del claustro', problem: 'la furgoneta de material deportivo pinchó y hay que reunir gato, llave y rueda', itemOrTarget: 'el kit de asistencia rápida', funnyDetail: 'cuatro alumnos hicieron una parada en boxes en 9 segundos' },
      { codeWord: 'Valla Automática', titlePart: 'La barrera del parking solo sube si cuentas un chiste', problem: 'los de informática programaron reconocimiento de humor en la barrera automática', itemOrTarget: 'la tarjeta bypass de dirección', funnyDetail: 'si el chiste es muy malo la barrera baja lentamente' },
      { codeWord: 'Gran Convoy', titlePart: 'Escoltar los trofeos del campus hasta el Centro de Misiones', problem: 'hay que recoger los premios de deportes, feria y aulas en una gran vuelta triunfal', itemOrTarget: 'el baúl de trofeos del curso', funnyDetail: 'todo el patio aplaude al paso del Director' },
    ],
  },
  {
    categoryId: 'shows',
    routeKeys: ['show_pavilion', 'cafeteria', 'park_circus', 'stadium'],
    altRouteKeys: ['show_pavilion', 'lobby', 'gym_center', 'pools_7'],
    witnesses: [
      { name: 'Técnico Santi Luces', role: 'Pabellón de Espectáculos' },
      { name: 'Vocalista Noa', role: 'Banda «Los Aprobados»' },
      { name: 'Profa. Clara Teatro', role: 'Directora de Escena' },
      { name: 'DJ Mateo', role: '4º ESO · Sonido' },
    ],
    subjects: [
      { codeWord: 'Diva Banda', titlePart: 'La banda escolar exige camerino con 100 gominolas azules', problem: 'el concierto del recreo empieza en nada y el guitarrista no sale sin su púa de la suerte', itemOrTarget: 'la púa dorada de la suerte', funnyDetail: 'tiene grabado «Si desafino es jazz experimental»' },
      { codeWord: 'Foco Arcoíris', titlePart: 'El foco principal se quedó atascado siguiendo a una mosca', problem: 'el foco robotizado gira a toda pastilla iluminando al público al azar', itemOrTarget: 'el cable DMX de control', funnyDetail: 'el público cree que es un concurso de baile improvisado' },
      { codeWord: 'Flashmob 500', titlePart: 'Flashmob sorpresa de 500 alumnos en el patio', problem: 'la coreografía secreta necesita coordinación de sonido en cuatro zonas del campus', itemOrTarget: 'la pista musical sincronizada', funnyDetail: 'hasta el conserje se sabe el paso final con giro incluido' },
      { codeWord: 'Humo Escena', titlePart: 'La máquina de humo convirtió el escenario en Londres', problem: 'no se ve ni al presentador y la nube blanca se escapa hacia las gradas', itemOrTarget: 'el extractor de niebla escénica', funnyDetail: 'el coro suena misteriosísimo cantando desde la nube' },
      { codeWord: 'Micro Ardilla', titlePart: 'El micrófono del discurso tiene filtro de voz robótica', problem: 'todo el que habla suena como un robot de película espacial de los años 70', itemOrTarget: 'el botón de bypass vocal', funnyDetail: 'leer las normas del instituto con voz de robot las hace épicas' },
      { codeWord: 'Teatro Sombras', titlePart: 'Obra de teatro clásico con espadas de globo', problem: 'se extravió el vestuario de la función de Romeo y Julieta a diez minutos del telón', itemOrTarget: 'el baúl de vestuario renacentista', funnyDetail: 'Julieta iba a salir en chándal del gimnasio 10×' },
      { codeWord: 'Batería Fugada', titlePart: 'Los platillos de la batería rodaron cuesta abajo', problem: 'mientras descargaban el escenario los platillos salieron rodando hacia el estadio', itemOrTarget: 'el juego de platillos brillantes', funnyDetail: 'suenan «¡ba-dum-tss!» cada vez que golpean un banco' },
      { codeWord: 'Talent Show', titlePart: 'Empate quíntuple en el Got Talent del Instituto', problem: 'cinco actuaciones geniales empataron y el Director tiene el voto de desempate supremo', itemOrTarget: 'el botón dorado del Pabellón Shows', funnyDetail: 'un concursante hace beatbox mientras resuelve un cubo de Rubik' },
      { codeWord: 'Telón Rebelde', titlePart: 'El telón sube solo hasta la mitad', problem: 'los actores solo se ven de rodillas para abajo y el público llora de risa', itemOrTarget: 'la polea maestra del telón', funnyDetail: 'han improvisado un espectáculo entero de calcetines parlantes' },
      { codeWord: 'Coro Épico', titlePart: 'Estreno del nuevo himno pop del IES ADRIAN NEIRA', problem: 'las partituras finales volaron con la brisa y hay que reunir las cuatro estrofas', itemOrTarget: 'la partitura completa del himno', funnyDetail: 'el estribillo es tan pegadizo que no te lo sacas en una semana' },
      { codeWord: 'Mago Escolar', titlePart: 'El gran truco de hacer desaparecer la campana', problem: 'el mago de 2º Bachillerato hizo desaparecer la campana de verdad y ahora no sabe traerla', itemOrTarget: 'la caja de doble fondo del mago', funnyDetail: 'en su lugar apareció un ramo gigante de zanahorias' },
      { codeWord: 'Batalla Gallos', titlePart: 'Batalla de rimas sobre Literatura Española', problem: 'Góngora contra Quevedo versión rap escolar tiene al pabellón vibrando', itemOrTarget: 'el trofeo de la Pluma de Oro', funnyDetail: 'la profe de Lengua está haciendo de DJ con auriculares pro' },
      { codeWord: 'Cine Verano', titlePart: 'Noche de cine al aire libre con palomitas gigantes', problem: 'el proyector proyecta al revés y los subtítulos están en formato espejo', itemOrTarget: 'la lente inversora del proyector', funnyDetail: 'los de primera fila intentaban ver la peli haciendo el pino' },
      { codeWord: 'Baile Robots', titlePart: 'Los robots de robótica se colaron en el concierto', problem: 'ocho robots con ruedas han tomado el escenario haciendo breakdance coordinado', itemOrTarget: 'la tableta de robótica escolar', funnyDetail: 'el público pide a gritos que sean teloneros oficiales' },
      { codeWord: 'Festival Gran', titlePart: 'Gran Gala Anual de Premios Neira', problem: 'hay que recoger los sobres sellados de los ganadores antes de subir al escenario', itemOrTarget: 'los sobres dorados de los Premios Neira', funnyDetail: 'el premio al «Mejor Excusa de Deberes» es el más reñido' },
    ],
  },
  {
    categoryId: 'delegados',
    routeKeys: ['lobby', 'teachers_lounge', 'cafeteria', 'football_zone'],
    altRouteKeys: ['floor_7', 'comedor', 'gym_north', 'show_pavilion'],
    witnesses: [
      { name: 'Presidenta Alba', role: 'Consejo de Delegados' },
      { name: 'Delegado Dani', role: 'Portavoz de 3º ESO' },
      { name: 'Prof. Tomás Ética', role: 'Mediador Escolar' },
      { name: 'Delegada Sofía', role: '2º Bachillerato' },
    ],
    subjects: [
      { codeWord: 'Viernes Pijama', titlePart: 'Petición formal de «Viernes de Croquetas y Siesta»', problem: 'los delegados han recogido 1.400 firmas para instaurar un recreo con hamacas', itemOrTarget: 'el borrador del pacto estudiantil', funnyDetail: 'ofrecen a cambio sacar todo sobresalientes en el próximo control' },
      { codeWord: 'Ascensor Turbo', titlePart: 'Debate acalorado por el carril rápido del ascensor', problem: 'los de la planta 19 piden prioridad absoluta y los de la planta 2 protestan con pancartas', itemOrTarget: 'el reglamento justo del ascensor', funnyDetail: 'proponen poner música épica de ascenso espacial' },
      { codeWord: 'Deberes Cero', titlePart: 'La gran negociación de los deberes del fin de semana', problem: 'una asamblea cómica propone sustituir deberes por misiones creativas en el campus', itemOrTarget: 'el acuerdo claustro-alumnado', funnyDetail: 'han presentado un PowerPoint de 87 diapositivas con gatitos' },
      { codeWord: 'Mascota Oficial', titlePart: 'Elecciones democráticas de mascota del instituto', problem: 'empate técnico entre un lince con gafas, un dragón de feria y un capibara estudioso', itemOrTarget: 'la urna oficial de votación', funnyDetail: 'el partido del capibara reparte pegatinas por todo el patio' },
      { codeWord: 'Parque Recreo', titlePart: 'Petición de recreo de 15 minutos en NeiraLand', problem: 'los delegados aseguran que subir a la noria mejora la concentración en matemáticas', itemOrTarget: 'el estudio científico de los delegados', funnyDetail: 'sus gráficas están dibujadas con ceras de colores' },
      { codeWord: 'Radio Patio', titlePart: 'Inauguración de «Radio Neira FM»', problem: 'los locutores estrenan emisora escolar y quieren una entrevista en vivo con el Director', itemOrTarget: 'el guion de preguntas sorpresa', funnyDetail: 'la pregunta estrella es cuál es la nota más rara que has puesto' },
      { codeWord: 'Torneo Ajedrez', titlePart: 'Alianza inesperada entre deportistas y frikis del tablero', problem: 'quieren crear el primer «Ajedrez-Fútbol»: cada gol te permite mover la reina', itemOrTarget: 'el reglamento del nuevo deporte', funnyDetail: 'ya hay 30 equipos apuntados en diez minutos' },
      { codeWord: 'Buzón Ideas', titlePart: 'El buzón de sugerencias explotó de propuestas locas', problem: 'hay desde «tobogán desde la planta 19» hasta «fuente de horchata en el patio»', itemOrTarget: 'la selección de las 3 mejores ideas reales', funnyDetail: 'la del tobogán de 90 metros recibió el 98% de apoyo' },
      { codeWord: 'Huelga Risas', titlePart: 'Sentada pacífica de chistes malos frente al claustro', problem: 'los delegados solo levantarán la sentada cuando el Director cuente un chiste digno', itemOrTarget: 'el micrófono de la asamblea', funnyDetail: 'llevan carteles que dicen «QUEREMOS MÁS RECREO Y MENOS LUNES»' },
      { codeWord: 'Día Inverso', titlePart: 'Propuesta del «Día de Profes Alumnos»', problem: 'durante una hora los profes se sientan en pupitres y los delegados explican memes históricos', itemOrTarget: 'el programa del Día Inverso', funnyDetail: 'el profe de Física ya está pidiendo ir al baño en medio de clase' },
      { codeWord: 'Eco Patrulla', titlePart: 'Misión reciclaje competitivo entre plantas', problem: 'las 20 plantas compiten por ser la más limpia y alguien escondió los puntos de la 7ª', itemOrTarget: 'el marcador verde inter-plantas', funnyDetail: 'la planta ganadora tiene derecho a elegir la canción del timbre' },
      { codeWord: 'Club Siesta', titlePart: 'Reivindicación de sofás ergonómicos en el vestíbulo', problem: 'han traído tres pufs gigantes y prometen usarlos exclusivamente para leer a Cervantes', itemOrTarget: 'el permiso de zona de lectura chill', funnyDetail: 'realmente están leyendo El Quijote muy concentrados' },
      { codeWord: 'Carnet VIP', titlePart: 'Sistema de puntos por buen comportamiento', problem: 'los delegados diseñaron una moneda escolar «NeiraCoins» para canjear en la cafetería', itemOrTarget: 'la autorización oficial de NeiraCoins', funnyDetail: 'en diez minutos ya cotizan más alto que los cromos de fútbol' },
      { codeWord: 'Mural Patio', titlePart: 'Diseño del mega mural colectivo del curso', problem: 'dos facciones discuten si pintar un cohete espacial o una croqueta gigante en el muro', itemOrTarget: 'el boceto definitivo consensuado', funnyDetail: 'la solución genial: un cohete propulsado por croquetas' },
      { codeWord: 'Asamblea Gran', titlePart: 'Cumbre diplomática de las 20 plantas', problem: 'representantes de todo el instituto esperan el discurso conciliador del Director', itemOrTarget: 'el acta de paz y diversión escolar', funnyDetail: 'si sale bien te proclaman «Director del Siglo»' },
    ],
  },
  {
    categoryId: 'prensa',
    routeKeys: ['lobby', 'park_entry', 'gym_north', 'stadium'],
    altRouteKeys: ['olympic_pool', 'show_pavilion', 'floor_19', 'parking_vip'],
    witnesses: [
      { name: 'Reportera Valeria TV', role: 'Televisión Nacional en Directo' },
      { name: 'Cámara Nacho', role: 'Unidad Móvil 4K' },
      { name: 'Fotógrafo Leo', role: 'Revista Educación Hoy' },
      { name: 'Influencer Álex', role: 'Invitado Especial' },
    ],
    subjects: [
      { codeWord: 'Directo TV', titlePart: 'Conexión en directo para el telediario de las 15:00', problem: 'las cámaras quieren grabar un recorrido épico por el IES ADRIAN NEIRA sin ningún tropiezo', itemOrTarget: 'la escaleta de la emisión en vivo', funnyDetail: 'veinte alumnos intentan saludar a su abuela detrás de la reportera' },
      { codeWord: 'Documental', titlePart: 'Documental internacional «El Instituto Más Grande del Mundo»', problem: 'el equipo de rodaje se quedó fascinado y quiere entrevistar a cuatro zonas icónicas', itemOrTarget: 'la claqueta oficial del documental', funnyDetail: 'el narrador habla con voz dramática sobre el comedor escolar' },
      { codeWord: 'Famoso Visita', titlePart: 'Un futbolista estrella viene a dar una charla sorpresa', problem: 'se despistó entrando por NeiraLand y está haciéndose fotos junto a los autos de choque', itemOrTarget: 'la escolta discreta al estadio', funnyDetail: 'lleva una gorra y gafas falsas pero todo el mundo lo ha reconocido' },
      { codeWord: 'Portada Año', titlePart: 'Sesión de fotos de portada para revista educativa', problem: 'el fotógrafo busca la luz perfecta y cuatro rincones emblemáticos del campus', itemOrTarget: 'la tarjeta de memoria con las fotos', funnyDetail: 'insiste en que el Director pose señalando hacia el horizonte' },
      { codeWord: 'Dron Travieso', titlePart: 'El dron de televisión se quedó sin batería sobre el campus', problem: 'aterrizó suavemente en otra zona con la mejor toma aérea del instituto', itemOrTarget: 'el dron 4K de prensa', funnyDetail: 'grabó sin querer a un profesor bailando solo en el pasillo' },
      { codeWord: 'YouTuber Reto', titlePart: 'Un creador de contenido graba «24h en el IES ADRIAN NEIRA»', problem: 'quiere superar cuatro retos divertidos supervisados por el Director', itemOrTarget: 'el contrato de retos seguros', funnyDetail: 'no se cree que tengamos 50 pistas de fútbol y un gimnasio 10×' },
      { codeWord: 'Podcast Live', titlePart: 'Grabación de podcast viral desde el campus', problem: 'los invitados buscan historias legendarias de partes disciplinarios cómicos', itemOrTarget: 'el dossier de anécdotas divertidas', funnyDetail: 'se parten de risa con las respuestas de los padres' },
      { codeWord: 'Premio Europa', titlePart: 'Visita del jurado del Premio Europeo de Innovación', problem: 'toca demostrar que el instituto combina disciplina, deporte y alegría como ninguno', itemOrTarget: 'el informe dorado de candidatura', funnyDetail: 'el jurado pregunta si pueden matricularse ellos mismos' },
      { codeWord: 'Alcalde Visita', titlePart: 'Recorrido institucional con prensa local', problem: 'el protocolo se mezcló con el ensayo de la batucada y hay que reconducirlo con gracia', itemOrTarget: 'el itinerario oficial de la visita', funnyDetail: 'al final la comitiva acabó dando palmas al ritmo de los tambores' },
      { codeWord: 'Astronauta', titlePart: 'Charla inspiradora de una astronauta invitada', problem: 'su maqueta de cohete se separó en tres cajas repartidas por el instituto', itemOrTarget: 'las piezas del cohete de demostración', funnyDetail: 'al ver las 20 plantas dijo que el ascensor casi llega a órbita' },
      { codeWord: 'Chef Famoso', titlePart: 'Programa de cocina en directo desde el comedor', problem: 'el chef televisivo quiere probar el secreto del menú escolar y hacer un duelo amistoso', itemOrTarget: 'el delantal dorado del programa', funnyDetail: 'nuestro cocinero Don Bernardo le está ganando en croquetas' },
      { codeWord: 'Prensa Deporte', titlePart: 'Reportaje especial sobre la cantera olímpica del centro', problem: 'los periodistas deportivos cubren atletismo, natación y estadio en tiempo récord', itemOrTarget: 'la acreditación de prensa deportiva', funnyDetail: 'están alucinando con las 7 piscinas y la piscina olímpica' },
      { codeWord: 'Viral TikTok', titlePart: 'El vídeo del Director bailando se hizo viral por accidente', problem: 'un alumno grabó un paso de baile en el recreo y ahora todos piden la segunda parte', itemOrTarget: 'la declaración oficial con mucho humor', funnyDetail: 'tiene ya dos millones de visitas y comentarios diciendo «¡Qué jefazo!»' },
      { codeWord: 'Museo Prensa', titlePart: 'Exposición fotográfica de la historia del instituto', problem: 'faltan cuatro fotos históricas icónicas antes de que entren los periodistas', itemOrTarget: 'los marcos de la exposición', funnyDetail: 'en una foto antigua el patio solo tenía una portería de madera' },
      { codeWord: 'Gala Directo', titlePart: 'Retransmisión global desde el Pabellón de Espectáculos', problem: 'el enlace satélite necesita señal limpia desde cuatro puntos antes de salir al aire', itemOrTarget: 'el código de emisión en directo', funnyDetail: 'nos están viendo institutos de doce países diferentes' },
    ],
  },
  {
    categoryId: 'legendaria',
    routeKeys: ['parking_vip', 'park_pendulum', 'gym_climb', 'floor_19'],
    altRouteKeys: ['athletics', 'olympic_pool', 'park_coaster', 'show_pavilion'],
    witnesses: [
      { name: 'Doña Sofía Vega', role: 'Coordinadora de Operaciones' },
      { name: 'Inspector Jefe Don Ernesto', role: 'Consejería de Educación' },
      { name: 'Conserje Mayor Don Julián', role: 'Veterano del Campus' },
      { name: 'Capitana Valeria', role: 'Consejo General IES ADRIAN NEIRA' },
    ],
    subjects: [
      { codeWord: 'Sello Supremo', titlePart: 'La búsqueda del Sello Dorado de Dirección', problem: 'una gymkana secreta organizada por el claustro ha escondido el Sello Supremo en 4 zonas míticas', itemOrTarget: 'el Sello Dorado Legendario', funnyDetail: 'cada pista está escrita en verso heroico' },
      { codeWord: 'Día Perfecto', titlePart: 'Operación 100% Felicidad en todo el Campus', problem: 'hay cuatro mini-crisis simultáneas en los extremos del instituto y solo el Director puede resolverlas todas', itemOrTarget: 'el balance perfecto de convivencia', funnyDetail: 'cuando terminas suena una ovación que recorre 800 metros' },
      { codeWord: 'Vuelta Mundo', titlePart: 'La Vuelta al Campus en 5 Minutos', problem: 'desafío oficial: cruzar parking, parque 7×, gimnasio 10× y rascacielos resolviendo acertijos', itemOrTarget: 'el pasaporte sellado de las 4 zonas', funnyDetail: 'puedes usar el coche del Director para llegar como un rayo' },
      { codeWord: 'Cápsula 2050', titlePart: 'Sellado de la Gran Cápsula del Tiempo 2050', problem: 'recoge un objeto simbólico de cada gran área del IES ADRIAN NEIRA para los alumnos del futuro', itemOrTarget: 'el cilindro de titanio de 2050', funnyDetail: 'alguien insistió en meter una foto de la croqueta perfecta' },
      { codeWord: 'Misterio Llave', titlePart: 'El Enigma de las Cuatro Llaves Maestras', problem: 'cuatro llaves legendarias abren la vitrina de honor del Centro de Misiones', itemOrTarget: 'el juego de cuatro llaves de latón', funnyDetail: 'cada guardián te pone un dilema cómico antes de entregarla' },
      { codeWord: 'Feria Total', titlePart: 'Gran Carnaval Multicampus IES ADRIAN NEIRA', problem: 'coordina el desfile gigante que une NeiraLand, el Estadio, las Piscinas y el Gimnasio', itemOrTarget: 'la batuta dorada del gran desfile', funnyDetail: 'es la fiesta escolar más épica jamás vista' },
      { codeWord: 'Rescate Trofeos', titlePart: 'Operación Escolta de la Triple Corona Escolar', problem: 'hemos ganado Deportes, Ciencias y Artes a la vez y hay que reunir los tres trofeos', itemOrTarget: 'la Triple Corona del IES ADRIAN NEIRA', funnyDetail: 'los otros institutos llaman pidiendo consejos' },
      { codeWord: 'Super Inspector', titlePart: 'El Reto Imposible del Súper-Inspector', problem: 'el inspector más exigente del país pone cuatro pruebas sorpresa de ingenio directivo', itemOrTarget: 'la matrícula de honor institucional', funnyDetail: 'al final confiesa que nunca se lo había pasado tan bien trabajando' },
      { codeWord: 'Misión Reloj', titlePart: 'Sincronización del Gran Reloj del Instituto', problem: 'un desfase cómico hace que cada ala del campus viva en un huso horario distinto', itemOrTarget: 'el cristal maestro de sincronización', funnyDetail: 'en el gimnasio ya era hora de merendar mientras en la 19ª amanecía' },
      { codeWord: 'Búsqueda Mapa', titlePart: 'El Plano Secreto del Arquitecto Original', problem: 'aparecieron cuatro fragmentos de un plano humorístico con secretos ocultos del campus', itemOrTarget: 'el plano histórico completo', funnyDetail: 'revela que la planta 20 originalmente iba a ser una pista de bolos' },
      { codeWord: 'Copa Claustro', titlePart: 'Gran Duelo Amistoso Profesores vs Alumnos', problem: 'cuatro pruebas épicas por todo el campus deciden quién invita a churros el viernes', itemOrTarget: 'el marcador global de la gran copa', funnyDetail: 'la rivalidad es máxima pero las risas aún mayores' },
      { codeWord: 'Estrella Neira', titlePart: 'Operación Estrella Polar del Director', problem: 'cuatro departamentos necesitan tu firma creativa para lanzar proyectos increíbles', itemOrTarget: 'la ordenanza de proyectos estrella', funnyDetail: 'incluye un club de drones y una orquesta de ukeleles' },
      { codeWord: 'Fuga Notas', titlePart: 'El Misterio del Boletín con Notas Musicales', problem: 'la impresora imprimió los boletines como partituras y los padres están desconcertados', itemOrTarget: 'el controlador correcto de boletines', funnyDetail: 'un padre tocó las notas de su hijo al piano y sonaba a sobresaliente' },
      { codeWord: 'Rally Leyenda', titlePart: 'El Gran Tour del Director en Coche VIP', problem: 'recorre los grandes hitos del campus atendiendo emergencias hilarantes al volante', itemOrTarget: 'la placa de piloto oficial del claustro', funnyDetail: 'el coche oficial luce como nunca bajo el cielo azul' },
      { codeWord: 'Corona Neira', titlePart: 'Misión Suprema · Leyenda del IES ADRIAN NEIRA', problem: 'la prueba definitiva que combina diplomacia, humor, estrategia y recorrido total del campus', itemOrTarget: 'la Medalla de Oro del Director Legendario', funnyDetail: 'tu nombre quedará grabado en el vestíbulo de honor' },
    ],
  },
];

// 10 COMEDIC TWISTS (Stage 3 complication!)
interface MissionTwist {
  label: string;
  tag: string;
  complication: string;
  quote: string;
  optionA: string;
  outcomeA: string;
  optionB: string;
  outcomeB: string;
  optionC: string;
  outcomeC: string;
}

const MISSION_TWISTS: MissionTwist[] = [
  {
    label: 'con invasión de bocadillos',
    tag: 'Giro Bocata',
    complication: 'Justo al llegar, un tropel de alumnos en hora de recreo rodea la escena creyendo que estás repartiendo bocadillos gratis.',
    quote: '«¡Director! ¿Es verdad que hoy regalan bocatas de calamares con esta misión?»',
    optionA: 'Improvisar un chiste buenísimo y despejar el paso con estilo',
    outcomeA: 'Todo el grupo estalla en carcajadas y te abren un pasillo de honor aplaudiendo.',
    optionB: 'Prometer un vale de croquetas al alumno que encuentre la pista antes',
    outcomeB: 'En doce segundos veinte voluntarios te entregan exactamente lo que buscabas.',
    optionC: 'Activar la «Mirada de Director Legendario» con una ceja levantada',
    outcomeC: 'Se hace un silencio respetuoso de película y te ceden el paso inmediatamente.',
  },
  {
    label: 'bajo música épica por megafonía',
    tag: 'Giro Banda Sonora',
    complication: 'Alguien encendió la megafonía del patio con banda sonora de película de espías narrando cada paso que das.',
    quote: '«Atención campus: el Director se acerca al objetivo con pasos decididos... ¡qué tensión!»',
    optionA: 'Seguir el juego haciendo una entrada triunfal a cámara lenta',
    outcomeA: 'El patio entero vitorea y los testigos colaboran encantados contigo.',
    optionB: 'Coger el micro auxiliar y dar una réplica épica en directo',
    outcomeB: 'Tu frase se convierte al instante en el lema favorito de la semana.',
    optionC: 'Mandar un gesto táctico a conserjería para cambiar a música relajante',
    outcomeC: 'La escena recupera la calma elegante y resuelves la pista sin distracciones.',
  },
  {
    label: 'con un profe despistado en medio',
    tag: 'Giro Claustro',
    complication: 'Un profesor muy simpático cree que todo es una práctica de teatro experimental y empieza a improvisar un monólogo dramático.',
    quote: '«¡Oh destino cruel! ¡Contemplad cómo la burocracia desafía al alma humana!»',
    optionA: 'Unirte al monólogo dos segundos para ganártelo y pedirle la pista',
    outcomeA: 'El profe aplaude emocionado tu talento teatral y te entrega la clave al momento.',
    optionB: 'Explicarle suavemente con una sonrisa que es una operación real del centro',
    outcomeB: 'Se ríe de sí mismo, se disculpa y te guía directamente al siguiente punto.',
    optionC: 'Nombrarle «Asesor Dramático Oficial» de la misión',
    outcomeC: 'Súper orgulloso, se encarga de despejar el camino con eficacia absoluta.',
  },
  {
    label: 'con lluvia sorpresa de confeti',
    tag: 'Giro Confeti',
    complication: 'Un cañón de confeti de una fiesta escolar se dispara por error cubriendo la pista bajo una montaña multicolor.',
    quote: '«¡Perdón Director! Era para el cumpleaños del departamento de Dibujo, no para enterrar pruebas...»',
    optionA: 'Organizar un reto relámpago de búsqueda entre el confeti',
    outcomeA: 'En un abrir y cerrar de ojos aparece la pista brillando intacta.',
    optionB: 'Usar el soplador de hojas del conserje con precisión quirúrgica',
    outcomeB: 'Creas un remolino espectacular de colores y recuperas la pista sin despeinarte.',
    optionC: 'Convertir el momento en foto oficial de recuerdo mientras recoges el objeto',
    outcomeC: 'Queda una imagen inolvidable para el anuario y el objetivo queda resuelto.',
  },
  {
    label: 'con apuesta secreta de 4º ESO',
    tag: 'Giro Apuesta',
    complication: 'Un grupo de 4º ESO apostó si el Director resolvería esto en menos de cinco minutos y están cronometrando con cara de asombro.',
    quote: '«¡Lleva un ritmo brutal! Como supere esta fase perdemos la apuesta de limpiar las pizarras!»',
    optionA: 'Guiñar un ojo y acelerar la jugada con precisión magistral',
    outcomeA: 'Se quedan boquiabiertos y ya van a por el borrador para cumplir su apuesta.',
    optionB: 'Proponer un trato: si colaboran ahora, conmutas la apuesta por aplausos',
    outcomeB: 'Aceptan encantados y te chivan el atajo más rápido hacia la solución.',
    optionC: 'Mostrar el cronómetro oficial del Centro de Misiones con orgullo',
    outcomeC: 'Te proclaman oficialmente «El Director más rápido del oeste».',
  },
  {
    label: 'con pista escrita en acertijo',
    tag: 'Giro Acertijo',
    complication: 'El responsable dejó una nota rimada con un acertijo ingenioso en lugar de decir dónde está el objetivo.',
    quote: '«Si quieres hallar lo que vuela sin alas y manda en el recreo, busca donde todos sonríen...»',
    optionA: 'Descifrar el acertijo a la primera tirando de ingenio puro',
    outcomeA: '¡Bingo absoluto! Los testigos se quedan impresionados con tu deducción.',
    optionB: 'Consultar en equipo a los alumnos presentes haciendo lluvia de ideas',
    outcomeB: 'Entre risas y ocurrencias dais con la respuesta exacta en segundos.',
    optionC: 'Darle la vuelta al papel: ¡la solución venía escrita en pequeño detrás!',
    outcomeC: 'Clásico golpe maestro de experiencia directiva; todos se ríen del truco.',
  },
  {
    label: 'con invasión de patinetes',
    tag: 'Giro Patinete',
    complication: 'Cinco alumnos pasan haciendo slalom simpático alrededor de la baliza creyendo que es una meta de carrera.',
    quote: '«¡Oye, qué señal dorada más guapa han puesto para el circuito de curvas!»',
    optionA: 'Sacar tarjeta amarilla imaginaria con humor de árbitro internacional',
    outcomeA: 'Frenan riéndose, aparcan en fila y te ayudan a revisar la zona.',
    optionB: 'Reclutar al más rápido como mensajero oficial durante diez segundos',
    outcomeB: 'Te trae la confirmación exacta del siguiente sector en tiempo récord.',
    optionC: 'Recordarles el récord de velocidad del Coche del Director',
    outcomeC: 'Asienten admirados y despejan toda la avenida con una reverencia.',
  },
  {
    label: 'con reportero escolar improvisado',
    tag: 'Giro Entrevista',
    complication: 'Un estudiante del periódico escolar te planta un micrófono de cartulina delante pidiendo declaraciones exclusivas.',
    quote: '«¡Última hora para El Diario de Neira! ¿Confirma que la situación está bajo control total?»',
    optionA: 'Dar una declaración digna de rueda de prensa de película',
    outcomeA: 'Tu frase sale en portada y eleva el prestigio del instituto al máximo.',
    optionB: 'Dar la vuelta al micro y entrevistar tú al reportero sobre lo que vio',
    outcomeB: '¡Brillante! Sin querer te acaba de revelar la pista más valiosa del caso.',
    optionC: 'Posar con el pulgar arriba y seguir avanzando con temple de acero',
    outcomeC: 'El reportero aplaude fascinado: «¡Qué serenidad bajo presión!»',
  },
  {
    label: 'con timbre inesperado del recreo',
    tag: 'Giro Timbre',
    complication: '¡RIIIIING! Suena el timbre justo en el instante decisivo y el flujo de estudiantes amenaza con mezclar las pruebas.',
    quote: '«¡Cuidado Director, viene la marea del recreo de las 11:15!»',
    optionA: 'Dirigir el tráfico estudiantil como un maestro de orquesta',
    outcomeA: 'La multitud fluye en perfecto orden dejándote el objetivo despejado.',
    optionB: 'Resguardar la pista con reflejos felinos antes de que nadie la pise',
    outcomeB: '¡Atrapada al vuelo! Ovación espontánea de los testigos cercanos.',
    optionC: 'Aprovechar el movimiento para detectar quién actúa sospechosamente',
    outcomeC: 'En tres segundos localizas al bromista sonriendo nervioso en una esquina.',
  },
  {
    label: 'con cameo de la mascota del patio',
    tag: 'Giro Mascota',
    complication: 'Un alumno con cabeza gigante de mascota del instituto intenta ayudarte, pero no ve casi nada por los agujeros.',
    quote: '«¡Voy a ayudarle Director! Uy... perdón, creo que acabo de saludar a una papelera.»',
    optionA: 'Guiar a la mascota suavemente para que haga la distracción perfecta',
    outcomeA: 'Su baile improvisado atrae todas las miradas mientras tú aseguras el objetivo.',
    optionB: 'Chocar esos cinco gigantes y pedirle que vigile la entrada',
    outcomeB: 'Cumple su guardia como un campeón haciendo poses de superhéroe.',
    optionC: 'Ajustarle el casco para que vea y formar un dúo imparable',
    outcomeC: 'Juntos resolvéis el contratiempo más rápido que nadie.',
  },
];

// 3 ESCALATION FINALES (Stage 4 climax + Newspaper Headline!)
interface MissionFinale {
  suffix: string;
  difficulty: 'Divertida' | 'Caótica' | 'Épica';
  extraSeconds: number;
  xpBonus: number;
  climaxSetup: string;
  quote: string;
  choices: [
    { styleLabel: string; text: string; outcomeText: string; points: number; orderBonus: number },
    { styleLabel: string; text: string; outcomeText: string; points: number; orderBonus: number },
    { styleLabel: string; text: string; outcomeText: string; points: number; orderBonus: number },
  ];
  headlineVerb: string;
}

const MISSION_FINALES: MissionFinale[] = [
  {
    suffix: '· Edición Express',
    difficulty: 'Divertida',
    extraSeconds: 0,
    xpBonus: 120,
    climaxSetup: '¡Último obstáculo en campo! Tienes delante la resolución final ante la mirada expectante de medio campus.',
    quote: '«¡Ahora o nunca, Director! Todos confían en que salga con un toque genial.»',
    choices: [
      {
        styleLabel: 'Diplomacia Brillante',
        text: 'Cerrar el incidente con humor inteligente y un pacto ganador para todos',
        outcomeText: '¡Aplauso unánime! Profesores y alumnos celebran una resolución impecable.',
        points: 120,
        orderBonus: 4,
      },
      {
        styleLabel: 'Golpe Teatral',
        text: 'Hacer una revelación espectacular digna de película de comedia',
        outcomeText: '¡Épico! Medio patio grita «¡Director, Director!» mientras queda todo resuelto.',
        points: 135,
        orderBonus: 3,
      },
      {
        styleLabel: 'Autoridad Firme',
        text: 'Aplicar el reglamento del IES ADRIAN NEIRA con serenidad impecable',
        outcomeText: 'Orden restaurado al 100%. Hasta el claustro más estricto asiente admirado.',
        points: 115,
        orderBonus: 5,
      },
    ],
    headlineVerb: 'resuelve con maestría',
  },
  {
    suffix: '· Caos Total',
    difficulty: 'Caótica',
    extraSeconds: 18,
    xpBonus: 170,
    climaxSetup: '¡Clímax desatado! El enredo alcanzó proporciones cómicas legendarias y hace falta una jugada maestra para rematarlo.',
    quote: '«Director, esto ya parece una comedia de enredo... ¡solo usted puede darle un final glorioso!»',
    choices: [
      {
        styleLabel: 'Plan Genial',
        text: 'Dar la vuelta a la situación convirtiendo el caos en un evento memorable',
        outcomeText: '¡Genialidad pura! Lo que parecía un lío acaba convertido en tradición escolar.',
        points: 150,
        orderBonus: 4,
      },
      {
        styleLabel: 'Maniobra Relámpago',
        text: 'Ejecutar la recuperación al segundo exacto con reflejos de campeón',
        outcomeText: '¡De película! Lo aseguras justo a tiempo entre vítores de todo el sector.',
        points: 145,
        orderBonus: 4,
      },
      {
        styleLabel: 'Pacto del Claustro',
        text: 'Movilizar a conserjes, delegados y profes en una jugada sincronizada',
        outcomeText: 'Trabajo en equipo perfecto: el campus entero funciona como un reloj suizo.',
        points: 135,
        orderBonus: 5,
      },
    ],
    headlineVerb: 'domina el caos en',
  },
  {
    suffix: '· Gran Final Épica',
    difficulty: 'Épica',
    extraSeconds: 32,
    xpBonus: 230,
    climaxSetup: '¡Gran Clímax Legendario! Todo el IES ADRIAN NEIRA contiene la respiración esperando tu decisión histórica.',
    quote: '«¡Esto va directo a los libros de historia del instituto! ¿Cuál es su orden final, Director?»',
    choices: [
      {
        styleLabel: 'Leyenda del Campus',
        text: 'Sellar la hazaña con un discurso breve, divertido y memorable',
        outcomeText: '¡Ovación histórica! Te acompañan con aplausos rumbo al Centro de Misiones.',
        points: 175,
        orderBonus: 5,
      },
      {
        styleLabel: 'Ingenio Supremo',
        text: 'Sorprender a todos con una solución creativa que nadie esperaba',
        outcomeText: '¡Obra maestra! Incluso los bromistas reconocen que les has superado con creces.',
        points: 185,
        orderBonus: 4,
      },
      {
        styleLabel: 'Protocolo de Oro',
        text: 'Dejar el expediente tan perfecto que merezca medalla institucional',
        outcomeText: 'Excelencia absoluta: el orden y la reputación del centro suben como la espuma.',
        points: 165,
        orderBonus: 6,
      },
    ],
    headlineVerb: 'hace historia con',
  },
];

// =========================================================================
// TOTAL COUNT = 12 × 15 × 10 × 3 = 5,400 DISTINCT MISSIONS!
// =========================================================================
export const TOTAL_DIRECTOR_MISSIONS =
  ARC_BLUEPRINTS.length * 15 * MISSION_TWISTS.length * MISSION_FINALES.length;

function decodeMissionNumber(missionNumber: number): {
  arcIdx: number;
  subjectIdx: number;
  twistIdx: number;
  finaleIdx: number;
} {
  const clamped = Math.max(1, Math.min(TOTAL_DIRECTOR_MISSIONS, Math.floor(missionNumber)));
  const zeroBased = clamped - 1;
  // Strictly bijective distribution so consecutive missions vary category, twist & difficulty right from Page 1!
  const arcIdx = zeroBased % ARC_BLUEPRINTS.length;
  const q1 = Math.floor(zeroBased / ARC_BLUEPRINTS.length);
  const subjectIdx = q1 % 15;
  const q2 = Math.floor(q1 / 15);
  const rawTwist = q2 % MISSION_TWISTS.length;
  const rawFinale = Math.floor(q2 / MISSION_TWISTS.length) % MISSION_FINALES.length;
  const twistIdx = (rawTwist + arcIdx * 3 + subjectIdx * 7) % MISSION_TWISTS.length;
  const finaleIdx = (rawFinale + arcIdx + subjectIdx) % MISSION_FINALES.length;
  return { arcIdx, subjectIdx, twistIdx, finaleIdx };
}

export function getDirectorMissionByNumber(missionNumber: number): DirectorMission {
  const safeNum = Math.max(1, Math.min(TOTAL_DIRECTOR_MISSIONS, Math.floor(missionNumber)));
  const { arcIdx, subjectIdx, twistIdx, finaleIdx } = decodeMissionNumber(safeNum);

  const arc = ARC_BLUEPRINTS[arcIdx];
  const category = CATEGORY_MAP.get(arc.categoryId)!;
  const subject = arc.subjects[subjectIdx];
  const twist = MISSION_TWISTS[twistIdx];
  const finale = MISSION_FINALES[finaleIdx];

  const useAltRoute = (subjectIdx + twistIdx) % 2 === 1;
  const routeKeys = useAltRoute ? arc.altRouteKeys : arc.routeKeys;
  const wp1 = CAMPUS_WAYPOINTS[routeKeys[0]];
  const wp2 = CAMPUS_WAYPOINTS[routeKeys[1]];
  const wp3 = CAMPUS_WAYPOINTS[routeKeys[2]];
  const wp4 = CAMPUS_WAYPOINTS[routeKeys[3]];

  const w1 = arc.witnesses[subjectIdx % arc.witnesses.length];
  const w2 = arc.witnesses[(subjectIdx + 1) % arc.witnesses.length];
  const w3 = arc.witnesses[(subjectIdx + 2) % arc.witnesses.length];
  const w4 = arc.witnesses[(subjectIdx + 3) % arc.witnesses.length];

  const estimatedSeconds = 278 + ((safeNum * 7) % 24) + finale.extraSeconds; // ~278..333s (~5 min!)
  const code = `OP-${String(safeNum).padStart(4, '0')}`;
  const title = `${subject.titlePart} ${twist.label} ${finale.suffix}`;
  const synopsis = `Alerta en el IES ADRIAN NEIRA: ${subject.problem}. Para colmo, ${subject.funnyDetail}. Recorre 4 zonas clave del campus, localiza ${subject.itemOrTarget}, supera el giro inesperado («${twist.tag}») y regresa al Centro de Misiones para cerrar el expediente.`;

  const stages: MissionStage[] = [
    {
      stageIndex: 0,
      totalStages: 5,
      phaseLabel: 'Fase 1/5 · Alerta inicial',
      title: `Inspección en ${wp1.locationName}`,
      objectiveHud: `Ve a ${wp1.locationName} e inspecciona el aviso`,
      waypoint: wp1,
      speakerName: w1.name,
      speakerRole: w1.role,
      sceneNarrative: `Al llegar a ${wp1.locationName} encuentras un revuelo divertidísimo: ${subject.problem}. Todo el mundo señala hacia el rastro de ${subject.itemOrTarget} porque, encima, ${subject.funnyDetail}.`,
      speakerQuote: `«¡Menos mal que ha venido, Director! Necesitamos su primer movimiento para rastrear ${subject.itemOrTarget} antes de que llegue a ${wp2.locationName}.»`,
      choices: [
        {
          id: 'a',
          styleLabel: 'Investigación Rápida',
          text: `Examinar las pistas del suelo y preguntar a los alumnos de ${wp1.locationName}`,
          outcomeText: `¡Pista de oro! Descubres que el rastro continúa directo hacia ${wp2.locationName}.`,
          points: 85,
          orderBonus: 2,
        },
        {
          id: 'b',
          styleLabel: 'Humor de Director',
          text: 'Hacer una broma elegante para relajar el ambiente y sonsacar la verdad',
          outcomeText: `Entre risas, un alumno confiesa haber visto ${subject.itemOrTarget} rumbo a ${wp2.locationName}.`,
          points: 95,
          orderBonus: 1,
        },
        {
          id: 'c',
          styleLabel: 'Protocolo Directivo',
          text: 'Asegurar el perímetro, tomar nota oficial y activar el rastreo por campus',
          outcomeText: `Conserjería confirma por radio: actividad sospechosa detectada en ${wp2.locationName}.`,
          points: 80,
          orderBonus: 3,
        },
      ],
    },
    {
      stageIndex: 1,
      totalStages: 5,
      phaseLabel: 'Fase 2/5 · Interrogatorio',
      title: `Pista clave en ${wp2.locationName}`,
      objectiveHud: `Desplázate a ${wp2.locationName} y habla con ${w2.name}`,
      waypoint: wp2,
      speakerName: w2.name,
      speakerRole: w2.role,
      sceneNarrative: `En ${wp2.locationName}, ${w2.name} te espera señalando una escena surrealista relacionada con ${subject.codeWord}. Un testigo asegura que ${subject.funnyDetail} y que todo apunta hacia ${wp3.locationName}.`,
      speakerQuote: `«¡Director, por aquí! Acaba de pasar ${subject.itemOrTarget} delante de nuestras narices. ¿Cómo quiere proceder ahora?»`,
      choices: [
        {
          id: 'a',
          styleLabel: 'Interrogatorio Astuto',
          text: 'Cruzar dos testimonios con preguntas ingeniosas tipo detective',
          outcomeText: `¡Acertaste de pleno! Te revelan el punto exacto donde aparecerá en ${wp3.locationName}.`,
          points: 95,
          orderBonus: 2,
        },
        {
          id: 'b',
          styleLabel: 'Plan Creativo',
          text: 'Improvisar un señuelo gracioso aprovechando el ambiente de la zona',
          outcomeText: `El señuelo funciona a las mil maravillas y te da una ventaja enorme rumbo a ${wp3.locationName}.`,
          points: 105,
          orderBonus: 2,
        },
        {
          id: 'c',
          styleLabel: 'Coordinación Rápida',
          text: 'Pedir apoyo a los delegados de la zona para vigilar los accesos',
          outcomeText: `Los delegados te marcan el camino despejado hacia ${wp3.locationName}.`,
          points: 90,
          orderBonus: 3,
        },
      ],
    },
    {
      stageIndex: 2,
      totalStages: 5,
      phaseLabel: `Fase 3/5 · ${twist.tag}`,
      title: `Giro inesperado en ${wp3.locationName}`,
      objectiveHud: `Ve a ${wp3.locationName} y supera el imprevisto`,
      waypoint: wp3,
      speakerName: w3.name,
      speakerRole: w3.role,
      sceneNarrative: `¡Complicación cómica en ${wp3.locationName}! ${twist.complication} Mientras tanto, ${subject.itemOrTarget} acaba de moverse hacia el desenlace en ${wp4.locationName}.`,
      speakerQuote: twist.quote,
      choices: [
        {
          id: 'a',
          styleLabel: 'Estilo Ingenioso',
          text: twist.optionA,
          outcomeText: `${twist.outcomeA} Siguiente destino: ${wp4.locationName}.`,
          points: 110,
          orderBonus: 2,
        },
        {
          id: 'b',
          styleLabel: 'Jugada Maestra',
          text: twist.optionB,
          outcomeText: `${twist.outcomeB} Siguiente destino: ${wp4.locationName}.`,
          points: 120,
          orderBonus: 2,
        },
        {
          id: 'c',
          styleLabel: 'Templanza Total',
          text: twist.optionC,
          outcomeText: `${twist.outcomeC} Siguiente destino: ${wp4.locationName}.`,
          points: 105,
          orderBonus: 3,
        },
      ],
    },
    {
      stageIndex: 3,
      totalStages: 5,
      phaseLabel: 'Fase 4/5 · Clímax',
      title: `Resolución en ${wp4.locationName}`,
      objectiveHud: `Llega a ${wp4.locationName} y resuelve ${subject.codeWord}`,
      waypoint: wp4,
      speakerName: w4.name,
      speakerRole: w4.role,
      sceneNarrative: `${finale.climaxSetup} Aquí en ${wp4.locationName} tienes por fin frente a ti ${subject.itemOrTarget}. Recuerda que ${subject.funnyDetail}. ¡Es tu momento estelar!`,
      speakerQuote: finale.quote,
      choices: [
        { id: 'a', ...finale.choices[0] },
        { id: 'b', ...finale.choices[1] },
        { id: 'c', ...finale.choices[2] },
      ],
    },
    {
      stageIndex: 4,
      totalStages: 5,
      phaseLabel: 'Fase 5/5 · Cierre en Base',
      title: 'Regreso triunfal al Centro de Misiones',
      objectiveHud: 'Vuelve al Centro de Misiones (delante del Gimnasio 10×) y sella el informe',
      waypoint: MISSION_HQ_WAYPOINT,
      speakerName: 'Doña Sofía Vega',
      speakerRole: 'Coordinadora del Centro de Misiones',
      sceneNarrative: `¡Regreso glorioso al Centro de Misiones frente al Gimnasio 10×! Las pantallas tácticas del pabellón parpadean en verde celebrando el cierre de la operación ${code} (${subject.codeWord}). Solo falta firmar el titular oficial del día.`,
      speakerQuote: `«¡Qué despliegue por todo el IES ADRIAN NEIRA, Director! ¿Cómo desea cerrar el informe oficial de "${subject.titlePart}"?»`,
      choices: [
        {
          id: 'a',
          styleLabel: 'Cierre Legendario',
          text: 'Sellar el expediente con mención especial al buen humor de todo el campus',
          outcomeText: '¡Expediente sellado! El Centro de Misiones añade otra estrella dorada a tu historial.',
          points: 110,
          orderBonus: 3,
        },
        {
          id: 'b',
          styleLabel: 'Ronda de Churros',
          text: 'Aprobar un aplauso general y bonus de buen ambiente para los colaboradores',
          outcomeText: '¡Aclamación total! La reputación del Director alcanza niveles estratosféricos.',
          points: 125,
          orderBonus: 2,
        },
        {
          id: 'c',
          styleLabel: 'Archivo Ejemplar',
          text: 'Registrar el protocolo como caso modelo para futuras generaciones del instituto',
          outcomeText: '¡Impecable! Tu método quedará guardado en la vitrina oficial del Centro de Misiones.',
          points: 105,
          orderBonus: 4,
        },
      ],
    },
  ];

  const rewardXp = 220 + finale.xpBonus + (subjectIdx % 5) * 15;
  const rewardOrder = 4 + finaleIdx * 2;
  const newspaperHeadline = `EL DIRECTOR ${finale.headlineVerb.toUpperCase()} «${subject.codeWord.toUpperCase()}» EN EL IES ADRIAN NEIRA`;
  const newspaperSubhead = `${subject.titlePart} ${twist.label}: 5 fases superadas desde ${wp1.locationName} hasta el Centro de Misiones.`;

  return {
    missionNumber: safeNum,
    code,
    categoryId: arc.categoryId,
    categoryLabel: category.label,
    title,
    synopsis,
    difficulty: finale.difficulty,
    estimatedSeconds,
    estimatedMinutesLabel: '~5 min',
    rewardXp,
    rewardOrder,
    stages,
    newspaperHeadline,
    newspaperSubhead,
  };
}

// =========================================================================
// FAST SEARCH & FILTER ACROSS ALL 5,400 MISSIONS (ZERO LAG!)
// =========================================================================
export interface MissionCatalogSummary {
  missionNumber: number;
  code: string;
  categoryId: MissionCategoryId;
  categoryLabel: string;
  title: string;
  difficulty: 'Divertida' | 'Caótica' | 'Épica';
  estimatedMinutesLabel: string;
  rewardXp: number;
}

export function getMissionSummaryByNumber(missionNumber: number): MissionCatalogSummary {
  const safeNum = Math.max(1, Math.min(TOTAL_DIRECTOR_MISSIONS, Math.floor(missionNumber)));
  const { arcIdx, subjectIdx, twistIdx, finaleIdx } = decodeMissionNumber(safeNum);
  const arc = ARC_BLUEPRINTS[arcIdx];
  const category = CATEGORY_MAP.get(arc.categoryId)!;
  const subject = arc.subjects[subjectIdx];
  const twist = MISSION_TWISTS[twistIdx];
  const finale = MISSION_FINALES[finaleIdx];
  return {
    missionNumber: safeNum,
    code: `OP-${String(safeNum).padStart(4, '0')}`,
    categoryId: arc.categoryId,
    categoryLabel: category.label,
    title: `${subject.titlePart} ${twist.label} ${finale.suffix}`,
    difficulty: finale.difficulty,
    estimatedMinutesLabel: '~5 min',
    rewardXp: 220 + finale.xpBonus + (subjectIdx % 5) * 15,
  };
}

export function queryMissionCatalog(params: {
  categoryId?: MissionCategoryId | 'todas';
  search?: string;
  page?: number;
  pageSize?: number;
}): {
  items: MissionCatalogSummary[];
  totalMatches: number;
  page: number;
  totalPages: number;
} {
  const pageSize = Math.max(1, Math.min(60, params.pageSize ?? 20));
  const categoryFilter = params.categoryId && params.categoryId !== 'todas' ? params.categoryId : null;
  const rawSearch = (params.search ?? '').trim().toLowerCase();

  // Direct numeric jump (e.g., "4200" or "#4200" or "op-4200")
  const numericMatch = rawSearch.match(/^(?:#|op-?)?(\d{1,4})$/i);
  if (numericMatch) {
    const num = parseInt(numericMatch[1], 10);
    if (num >= 1 && num <= TOTAL_DIRECTOR_MISSIONS) {
      const item = getMissionSummaryByNumber(num);
      if (!categoryFilter || item.categoryId === categoryFilter) {
        return { items: [item], totalMatches: 1, page: 1, totalPages: 1 };
      }
    }
  }

  // Fast O(1) slice when no text search is active!
  if (!rawSearch) {
    if (!categoryFilter) {
      const totalMatches = TOTAL_DIRECTOR_MISSIONS;
      const totalPages = Math.ceil(totalMatches / pageSize);
      const page = Math.max(1, Math.min(totalPages, params.page ?? 1));
      const start = (page - 1) * pageSize + 1;
      const end = Math.min(totalMatches, start + pageSize - 1);
      const items: MissionCatalogSummary[] = [];
      for (let n = start; n <= end; n++) {
        items.push(getMissionSummaryByNumber(n));
      }
      return { items, totalMatches, page, totalPages };
    } else {
      const targetArcIdx = ARC_BLUEPRINTS.findIndex((a) => a.categoryId === categoryFilter);
      if (targetArcIdx < 0) return { items: [], totalMatches: 0, page: 1, totalPages: 1 };
      const countPerArc = TOTAL_DIRECTOR_MISSIONS / ARC_BLUEPRINTS.length; // 450 per category!
      const totalPages = Math.ceil(countPerArc / pageSize);
      const page = Math.max(1, Math.min(totalPages, params.page ?? 1));
      const startIdx = (page - 1) * pageSize;
      const endIdx = Math.min(countPerArc - 1, startIdx + pageSize - 1);
      const items: MissionCatalogSummary[] = [];
      for (let k = startIdx; k <= endIdx; k++) {
        const missionNumber = k * ARC_BLUEPRINTS.length + targetArcIdx + 1;
        items.push(getMissionSummaryByNumber(missionNumber));
      }
      return { items, totalMatches: countPerArc, page, totalPages };
    }
  }

  // Keyword filter across all 5,400 missions (takes < 3ms in JS!)
  const matchedNumbers: number[] = [];
  for (let n = 1; n <= TOTAL_DIRECTOR_MISSIONS; n++) {
    const s = getMissionSummaryByNumber(n);
    if (categoryFilter && s.categoryId !== categoryFilter) continue;
    const haystack = `${s.code} ${s.title} ${s.categoryLabel} ${s.difficulty}`.toLowerCase();
    if (haystack.includes(rawSearch)) {
      matchedNumbers.push(n);
    }
  }

  const totalMatches = matchedNumbers.length;
  const totalPages = Math.max(1, Math.ceil(totalMatches / pageSize));
  const page = Math.max(1, Math.min(totalPages, params.page ?? 1));
  const sliceStart = (page - 1) * pageSize;
  const items = matchedNumbers
    .slice(sliceStart, sliceStart + pageSize)
    .map((n) => getMissionSummaryByNumber(n));

  return { items, totalMatches, page, totalPages };
}

export function pickRandomMissionNumber(
  categoryId?: MissionCategoryId | 'todas',
  excludeNumbers: number[] = [],
): number {
  const excluded = new Set(excludeNumbers);
  const categoryFilter = categoryId && categoryId !== 'todas' ? categoryId : null;
  const targetArcIdx = categoryFilter
    ? ARC_BLUEPRINTS.findIndex((a) => a.categoryId === categoryFilter)
    : -1;

  for (let attempt = 0; attempt < 25; attempt++) {
    let candidate: number;
    if (targetArcIdx >= 0) {
      const countPerArc = TOTAL_DIRECTOR_MISSIONS / ARC_BLUEPRINTS.length;
      const k = Math.floor(Math.random() * countPerArc);
      candidate = k * ARC_BLUEPRINTS.length + targetArcIdx + 1;
    } else {
      candidate = 1 + Math.floor(Math.random() * TOTAL_DIRECTOR_MISSIONS);
    }
    if (!excluded.has(candidate)) return candidate;
  }
  return 1;
}

// =========================================================================
// ACTIVE MISSION STATE MACHINE (PURE & UNIT-TESTABLE)
// =========================================================================
export function startDirectorMission(missionNumber: number): ActiveMissionState {
  return {
    mission: getDirectorMissionByNumber(missionNumber),
    currentStageIndex: 0,
    elapsedSeconds: 0,
    pointsEarned: 0,
    orderBonusEarned: 0,
    stageChoices: [],
    completed: false,
  };
}

export function resolveMissionStageChoice(
  state: ActiveMissionState,
  choiceId: 'a' | 'b' | 'c',
): {
  nextState: ActiveMissionState;
  chosen: MissionChoice;
  justCompletedMission: boolean;
} {
  const stage = state.mission.stages[state.currentStageIndex];
  const chosen = stage.choices.find((c) => c.id === choiceId) ?? stage.choices[0];
  const isFinalStage = state.currentStageIndex >= state.mission.stages.length - 1;

  const nextState: ActiveMissionState = {
    ...state,
    currentStageIndex: isFinalStage ? state.currentStageIndex : state.currentStageIndex + 1,
    pointsEarned: state.pointsEarned + chosen.points,
    orderBonusEarned: state.orderBonusEarned + chosen.orderBonus,
    stageChoices: [
      ...state.stageChoices,
      {
        stageIndex: state.currentStageIndex,
        choiceId: chosen.id,
        outcomeText: chosen.outcomeText,
        points: chosen.points,
      },
    ],
    completed: isFinalStage,
  };

  return {
    nextState,
    chosen,
    justCompletedMission: isFinalStage,
  };
}

export function formatMissionTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeWaypointNavigation(
  playerX: number,
  playerZ: number,
  playerFloor: FloorIndex,
  waypoint: MissionWaypoint,
): {
  distanceMeters: number;
  cardinalLabel: string;
  floorDeltaLabel: string | null;
} {
  const dx = waypoint.x - playerX;
  const dz = waypoint.z - playerZ;
  const distanceMeters = Math.round(Math.hypot(dx, dz));

  // World convention: -Z is North, +Z is South, +X is East, -X is West
  let cardinalLabel = 'Aquí';
  if (distanceMeters >= 3) {
    const angle = Math.atan2(dx, -dz); // 0 = North, +PI/2 = East, PI = South, -PI/2 = West
    const dirs = ['Norte', 'Noreste', 'Este', 'Sureste', 'Sur', 'Suroeste', 'Oeste', 'Noroeste'];
    const idx = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
    cardinalLabel = dirs[idx];
  }

  let floorDeltaLabel: string | null = null;
  if (waypoint.floor !== playerFloor) {
    floorDeltaLabel =
      waypoint.floor === 0
        ? 'Baja a Planta Baja (Ascensor)'
        : `Sube a ${waypoint.floor}ª Planta (Ascensor)`;
  }

  return { distanceMeters, cardinalLabel, floorDeltaLabel };
}

const DIRECTOR_RANKS: Array<{ minXp: number; name: string }> = [
  { minXp: 0, name: 'Director Novato' },
  { minXp: 350, name: 'Director de Operaciones' },
  { minXp: 900, name: 'Estratega del Campus' },
  { minXp: 1800, name: 'Comandante Escolar' },
  { minXp: 3200, name: 'Gran Maestro de Neira' },
  { minXp: 5500, name: 'Leyenda del IES ADRIAN NEIRA' },
];

export function computeDirectorRank(totalXp: number): DirectorRankInfo {
  const xp = Math.max(0, totalXp);
  let idx = 0;
  for (let i = DIRECTOR_RANKS.length - 1; i >= 0; i--) {
    if (xp >= DIRECTOR_RANKS[i].minXp) {
      idx = i;
      break;
    }
  }
  const current = DIRECTOR_RANKS[idx];
  const next = DIRECTOR_RANKS[idx + 1] ?? null;
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return {
    rankName: current.name,
    nextRankName: next ? next.name : null,
    level: idx + 1,
    progressPct,
  };
}
