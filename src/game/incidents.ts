import { INCIDENT_CATALOG_A } from './incidentCatalogA';
import { INCIDENT_CATALOG_B } from './incidentCatalogB';
import { INCIDENT_CATALOG_C } from './incidentCatalogC';
import { INCIDENT_CATALOG_D } from './incidentCatalogD';
import {
  resolveBlueprintVariant,
  type IncidentBlueprint,
  type IncidentCategory,
  type ResolvedIncidentMotive,
} from './incidentCatalogTypes';
import {
  generateContextualParentReply,
  getTotalParentRepliesCount,
  resetParentReplyHistory,
  resolveParentReplyByIndex,
  TOTAL_PARENT_REPLIES,
} from './parentReplies';
import type {
  FaultSeverity,
  SanctionType,
  SentParteRecord,
  StudentIncident,
} from './types';

export type { IncidentBlueprint, IncidentCategory, ResolvedIncidentMotive };
export {
  generateContextualParentReply,
  getTotalParentRepliesCount,
  resetParentReplyHistory,
  resolveParentReplyByIndex,
  TOTAL_PARENT_REPLIES,
};

export const ALL_INCIDENT_BLUEPRINTS: readonly IncidentBlueprint[] = [
  ...INCIDENT_CATALOG_A,
  ...INCIDENT_CATALOG_B,
  ...INCIDENT_CATALOG_C,
  ...INCIDENT_CATALOG_D,
];

// Precompute cumulative variant offsets for O(1) lookup across all 5,292 motives
const BLUEPRINT_OFFSETS: number[] = [];
let _totalMotivesAccum = 0;
for (const bp of ALL_INCIDENT_BLUEPRINTS) {
  BLUEPRINT_OFFSETS.push(_totalMotivesAccum);
  _totalMotivesAccum += bp.objects.length * bp.methods.length;
}
export const TOTAL_UNIQUE_MOTIVES = _totalMotivesAccum;

export function getTotalUniqueMotivesCount(): number {
  return TOTAL_UNIQUE_MOTIVES;
}

export function resolveIncidentMotiveByIndex(motiveIndex: number): ResolvedIncidentMotive {
  const safeIndex = ((Math.floor(motiveIndex) % TOTAL_UNIQUE_MOTIVES) + TOTAL_UNIQUE_MOTIVES) % TOTAL_UNIQUE_MOTIVES;
  // Binary search in BLUEPRINT_OFFSETS
  let lo = 0;
  let hi = ALL_INCIDENT_BLUEPRINTS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (BLUEPRINT_OFFSETS[mid] <= safeIndex) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  const bp = ALL_INCIDENT_BLUEPRINTS[lo];
  const local = safeIndex - BLUEPRINT_OFFSETS[lo];
  const methodsCount = bp.methods.length;
  const objIdx = Math.floor(local / methodsCount);
  const methIdx = local % methodsCount;
  return resolveBlueprintVariant(bp, objIdx, methIdx, safeIndex);
}

const FIRST_NAMES = [
  'Hugo', 'Lucía', 'Mateo', 'Sofía', 'Martín', 'Valeria', 'Daniel', 'Paula',
  'Pablo', 'Alba', 'Alejandro', 'Carla', 'Álvaro', 'Noa', 'Adrián', 'Emma',
  'Diego', 'Claudia', 'Javier', 'Irene', 'Marcos', 'Sara', 'Iker', 'Marta',
  'Leo', 'Nerea', 'Mario', 'Ainhoa', 'Sergio', 'Elena', 'Raúl', 'Vega',
  'David', 'Jimena', 'Rubén', 'Laia', 'Iván', 'Celia', 'Óscar', 'Aitana',
  'Lucas', 'Martina', 'Enzo', 'Julia', 'Nicolás', 'Daniela', 'Bruno', 'Olivia',
  'Gael', 'Chloe', 'Thiago', 'Mía', 'Manuel', 'Alma', 'Gonzalo', 'Lola',
  'Samuel', 'Candela', 'Carlos', 'Vera', 'Jorge', 'Abril', 'Miguel', 'Inés',
  'Héctor', 'Marina', 'Darío', 'Ariadna', 'Eric', 'Triana', 'Pau', 'Zoe',
  'Jaime', 'Rocío', 'Víctor', 'Clara', 'Unai', 'Nuria', 'Aitor', 'Miriam',
];

const LAST_NAMES = [
  'García', 'Martínez', 'López', 'Sánchez', 'González', 'Gómez', 'Fernández',
  'Moreno', 'Jiménez', 'Pérez', 'Rodríguez', 'Navarro', 'Ruiz', 'Díaz',
  'Serrano', 'Hernández', 'Muñoz', 'Sáez', 'Romero', 'Rubio', 'Alfaro',
  'Molina', 'Delgado', 'Castillo', 'Ortiz', 'Morales', 'Vargas', 'Ramos',
  'Castro', 'Torres', 'Vidal', 'Pardo', 'Iglesias', 'Méndez', 'Blanco',
  'Marín', 'Ortega', 'Núñez', 'Medina', 'Garrido', 'Cortés', 'Santos',
  'Lozano', 'Guerrero', 'Cano', 'Prieto', 'Calvo', 'Gallego', 'Cruz',
  'León', 'Herrera', 'Márquez', 'Peña', 'Flores', 'Cabrera', 'Campos',
  'Vega', 'Fuentes', 'Carrasco', 'Diez', 'Caballero', 'Reyes', 'Nieto',
  'Aguilar', 'Pascual',
];

// All 156 A–Z courses across 1º–4º ESO & 1º–2º Bachillerato
const COURSE_LEVELS = [
  '1º ESO',
  '2º ESO',
  '3º ESO',
  '4º ESO',
  '1º Bachillerato',
  '2º Bachillerato',
] as const;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const COURSES: string[] = COURSE_LEVELS.flatMap((lvl) =>
  ALPHABET.map((letter) => `${lvl} ${letter}`),
);

interface StaffReporter {
  name: string;
  subject: string;
}

const GENERAL_TEACHERS: readonly StaffReporter[] = [
  { name: 'Prof. Don Ernesto', subject: 'Matemáticas' },
  { name: 'Profa. Doña Carmen', subject: 'Lengua y Literatura' },
  { name: 'Prof. Don Javier', subject: 'Historia' },
  { name: 'Profa. Miss Patricia', subject: 'Inglés' },
  { name: 'Prof. Don Ramón', subject: 'Física y Química' },
  { name: 'Profa. Doña Beatriz', subject: 'Biología' },
  { name: 'Prof. Don Alberto', subject: 'Informática' },
  { name: 'Profa. Doña Teresa', subject: 'Música' },
  { name: 'Prof. Don Miguel', subject: 'Educación Física' },
  { name: 'Profa. Doña Alicia', subject: 'Filosofía' },
  { name: 'Prof. Don Fernando', subject: 'Economía' },
  { name: 'Profa. Doña Isabel', subject: 'Dibujo Técnico y Arte' },
  { name: 'Prof. Don Rodrigo', subject: 'Tecnología' },
  { name: 'Profa. Madame Claire', subject: 'Francés' },
  { name: 'Prof. Don Guillermo', subject: 'Geografía' },
  { name: 'Profa. Doña Raquel', subject: 'Orientación Escolar' },
  { name: 'Prof. Don Andrés', subject: 'Jefatura de Estudios' },
  { name: 'Doña Encarna (Conserjería)', subject: 'Guardia de Pasillo' },
];

const CATEGORY_REPORTERS: Partial<Record<IncidentCategory, readonly StaffReporter[]>> = {
  'Cafetería y Comedor': [
    { name: 'Doña Pilar (Cafetería)', subject: 'Servicio de Cafetería' },
    { name: 'Don Luis (Comedor)', subject: 'Comedor Escolar' },
    { name: 'Doña Rosa (Comedor)', subject: 'Supervisión de Comedor' },
    { name: 'Doña Encarna (Conserjería)', subject: 'Guardia de Recreo' },
  ],
  'Fútbol y Gran Estadio': [
    { name: 'Prof. Don Miguel', subject: 'Educación Física' },
    { name: 'Entrenador Don Santi', subject: 'Liga de Fútbol del Patio' },
    { name: 'Prof. Don Pablo', subject: 'Guardia de Patio Deportivo' },
  ],
  'Baloncesto y Tenis': [
    { name: 'Prof. Don Miguel', subject: 'Educación Física' },
    { name: 'Profa. Doña Lucía', subject: 'Deportes de Pista y Raqueta' },
    { name: 'Entrenador Don Marcos', subject: 'Guardia de Pistas' },
  ],
  'Piscinas y Olímpica': [
    { name: 'Socorrista Don Marcos', subject: 'Seguridad Acuática' },
    { name: 'Entrenadora Doña Silvia', subject: 'Natación Olímpica' },
    { name: 'Socorrista Doña Laura', subject: 'Complejo de 7 Piscinas' },
  ],
  'Gimnasio 10×': [
    { name: 'Entrenador Don Óscar', subject: 'Mega Gimnasio 10×' },
    { name: 'Entrenadora Doña Marta', subject: 'Sala de Fuerza y CrossFit' },
    { name: 'Prof. Don Miguel', subject: 'Educación Física' },
  ],
  'Parque NeiraLand 7×': [
    { name: 'Operador Don Sergio', subject: 'Seguridad NeiraLand 7×' },
    { name: 'Operadora Doña Nuria', subject: 'Atracciones NeiraLand 7×' },
    { name: 'Jefe de Parque Don Tomás', subject: 'Parque de Atracciones 7×' },
  ],
  'Pista de Atletismo': [
    { name: 'Entrenador Don Víctor', subject: 'Atletismo y Velocidad' },
    { name: 'Prof. Don Miguel', subject: 'Educación Física' },
    { name: 'Profa. Doña Elena', subject: 'Pruebas de Pista' },
  ],
  'Mega Parking 7×': [
    { name: 'Don Julián (Vigilancia)', subject: 'Control del Mega Parking 7×' },
    { name: 'Doña Encarna (Conserjería)', subject: 'Accesos y Parking' },
    { name: 'Prof. Don Ernesto', subject: 'Claustro de Profesores' },
  ],
  'Pabellón y Espectáculos': [
    { name: 'Profa. Doña Teresa', subject: 'Música y Artes Escénicas' },
    { name: 'Prof. Don Héctor', subject: 'Coordinación de Espectáculos' },
    { name: 'Profa. Doña Carmen', subject: 'Taller de Teatro' },
  ],
  'Baños y Taquillas': [
    { name: 'Doña Encarna (Conserjería)', subject: 'Vigilancia de Plantas' },
    { name: 'Don Mateo (Mantenimiento)', subject: 'Mantenimiento del Centro' },
    { name: 'Prof. Don Andrés', subject: 'Guardia de Pasillo' },
  ],
  'Laboratorio e Informática': [
    { name: 'Prof. Don Ramón', subject: 'Física y Química' },
    { name: 'Profa. Doña Beatriz', subject: 'Biología y Laboratorio' },
    { name: 'Prof. Don Alberto', subject: 'Informática' },
    { name: 'Prof. Don Rodrigo', subject: 'Taller de Tecnología' },
  ],
  'Biblioteca y Arte': [
    { name: 'Doña Sofía (Bibliotecaria)', subject: 'Biblioteca del Centro' },
    { name: 'Profa. Doña Isabel', subject: 'Educación Plástica y Arte' },
    { name: 'Profa. Doña Teresa', subject: 'Música' },
  ],
};

function pickCategoryLocation(
  category: IncidentCategory,
  blueprintId: string,
  rng: () => number,
): string {
  const floorNum = 1 + Math.floor(rng() * 19);
  const clsCourse = pick(COURSES, rng);
  switch (category) {
    case 'Aulas y Exámenes':
      return `el Aula ${clsCourse} (${floorNum}ª Planta)`;
    case 'Móviles y Tecnología':
      return pick(
        [
          `el Aula ${clsCourse} (${floorNum}ª Planta)`,
          'el Aula de Informática',
          `el Pasillo con Giros de la ${floorNum}ª Planta`,
          'el Vestíbulo Principal',
        ],
        rng,
      );
    case 'Pasillos y Ascensor 20 Plantas':
      if (blueprintId.includes('ascensor')) {
        return `el Ascensor Panorámico (Planta ${floorNum})`;
      }
      if (blueprintId.includes('escaleras')) {
        return `las Escaleras entre la ${Math.max(1, floorNum - 1)}ª y ${floorNum}ª Planta`;
      }
      return pick(
        [
          `los Pasillos con Giros de la ${floorNum}ª Planta`,
          `la Galería Soleada de la ${floorNum}ª Planta`,
          'el Vestíbulo de Planta Baja',
        ],
        rng,
      );
    case 'Cafetería y Comedor':
      if (blueprintId.startsWith('comedor_')) {
        return 'el Comedor Escolar';
      }
      return pick(
        [
          'la Cafetería del IES ADRIAN NEIRA',
          'la ventanilla exterior de la Cafetería',
          'la barra de desayunos de Cafetería',
        ],
        rng,
      );
    case 'Fútbol y Gran Estadio': {
      const pitch = 1 + Math.floor(rng() * 50);
      if (blueprintId.includes('estadio')) {
        return pick(
          ['el Gran Estadio Principal del IES ADRIAN NEIRA', 'la Grada Norte del Gran Estadio'],
          rng,
        );
      }
      return pick(
        [
          'el Gran Estadio Principal del IES ADRIAN NEIRA',
          `la Pista de Fútbol ${pitch} del Patio`,
          `la Mini-Grada de la Pista de Fútbol ${pitch}`,
        ],
        rng,
      );
    }
    case 'Baloncesto y Tenis': {
      const bball = 1 + Math.floor(rng() * 35);
      const tennis = 1 + Math.floor(rng() * 45);
      if (blueprintId.startsWith('basket_')) {
        return pick([`la Pista de Baloncesto ${bball}`, 'el Complejo de Pistas de Baloncesto del Patio'], rng);
      }
      return pick([`la Pista de Tenis ${tennis}`, 'la zona central de las 45 Pistas de Tenis'], rng);
    }
    case 'Piscinas y Olímpica': {
      const pool = 1 + Math.floor(rng() * 7);
      if (blueprintId.includes('olimpica')) {
        return pick(['la Piscina Olímpica de Competición', 'la Inmensa Grada de la Piscina Olímpica'], rng);
      }
      if (blueprintId.includes('vestuarios')) {
        return 'los Vestuarios del Complejo Acuático';
      }
      return pick(
        [
          'la Piscina Olímpica de Competición',
          `la Piscina Recreativa ${pool}`,
          'el borde del Complejo de 7 Piscinas',
        ],
        rng,
      );
    }
    case 'Gimnasio 10×':
      if (blueprintId.includes('rings')) return 'los Rings de Boxeo del Gimnasio 10×';
      if (blueprintId.includes('cardio')) return 'la Zona Cardio del Mega Gimnasio 10×';
      if (blueprintId.includes('crossfit')) return 'el Área CrossFit del Gimnasio 10×';
      return pick(
        [
          'el Mega Gimnasio 10× (Zona de Pesas)',
          'el Mega Gimnasio 10× (Pista Central)',
          'la Zona de Máquinas del Gimnasio 10×',
        ],
        rng,
      );
    case 'Parque NeiraLand 7×':
      if (blueprintId.includes('choque')) return 'los Coches de Choque de NeiraLand 7×';
      if (blueprintId.includes('feria')) return 'la Avenida de Puestos de Feria de NeiraLand 7×';
      if (blueprintId.includes('circo')) return 'el Gran Circo NeiraLand 7×';
      return pick(
        [
          'la Montaña Rusa El Dragón (NeiraLand 7×)',
          'la Noria Gigante de NeiraLand 7×',
          'la Torre de Caída Libre (NeiraLand 7×)',
          'el Carrusel y Sillas Voladoras (NeiraLand 7×)',
          'el Parque de Atracciones NeiraLand 7×',
        ],
        rng,
      );
    case 'Pista de Atletismo': {
      const lane = 1 + Math.floor(rng() * 8);
      if (blueprintId.includes('longitud')) return 'el Foso de Salto de Longitud';
      return pick(
        [
          `la Pista de Atletismo (Calle ${lane})`,
          'la Grada de la Pista de Atletismo',
          'la Recta de Meta del Costado Oeste',
        ],
        rng,
      );
    }
    case 'Mega Parking 7×':
      if (blueprintId.includes('director')) return 'la Plaza VIP del Mega Parking 7×';
      return pick(
        [
          'el Mega Parking de Profesores 7× (Sector Norte)',
          'la Avenida Este de Acceso al Patio',
          'la Entrada Principal del Mega Parking 7×',
        ],
        rng,
      );
    case 'Pabellón y Espectáculos':
      if (blueprintId.includes('camerinos')) return 'los Camerinos del Pabellón de Espectáculos';
      return pick(
        [
          'el Escenario del Pabellón de Espectáculos',
          'el Patio de Butacas del Pabellón',
          'la Cabina Técnica del Pabellón',
        ],
        rng,
      );
    case 'Baños y Taquillas':
      if (blueprintId.startsWith('taquillas_')) {
        return pick(
          [
            `la Zona de Taquillas de la ${floorNum}ª Planta`,
            `el Pasillo de Taquillas del Ala Oeste (${floorNum}ª Planta)`,
          ],
          rng,
        );
      }
      return pick(
        [`los Baños de la ${floorNum}ª Planta`, 'los Baños de Planta Baja'],
        rng,
      );
    case 'Laboratorio e Informática':
      if (blueprintId.startsWith('info_')) return 'el Aula de Informática';
      if (blueprintId.includes('taller')) return 'el Taller de Tecnología';
      return pick(['el Laboratorio de Física y Química', 'el Laboratorio de Biología'], rng);
    case 'Biblioteca y Arte':
      if (blueprintId.startsWith('biblio_')) return 'la Biblioteca del IES ADRIAN NEIRA';
      if (blueprintId.startsWith('musica_')) return 'el Aula de Música';
      return pick(['el Aula de Educación Plástica', 'la Galería de Exposiciones del Vestíbulo'], rng);
    case 'Faltas de Respeto y Convivencia':
    case 'Contrabando y Negocios':
    case 'Bromas y Retos Virales':
      return pick(
        [
          `el Aula ${clsCourse} (${floorNum}ª Planta)`,
          `los Pasillos con Giros de la ${floorNum}ª Planta`,
          'el Patio Principal',
          'la puerta de la Sala de Profesores',
          'el Vestíbulo Principal',
          'la Cafetería del IES ADRIAN NEIRA',
          `las Escaleras de la ${floorNum}ª Planta`,
        ],
        rng,
      );
  }
}

const EXTRA_TWISTS = [
  'Además, llevaba auriculares inalámbricos escondidos bajo la capucha.',
  'Al ser preguntado, intentó culpar a un alumno imaginario de 4ºZ.',
  'Varios compañeros de la fila de atrás grabaron la escena riéndose.',
  'Es la segunda incidencia que acumula esta misma semana.',
  'Al llegar a Dirección preguntó si esto contaba como nota de actitud.',
  'El conserje tuvo que intervenir para devolver la calma al pasillo.',
  'Ocurrió justo cinco minutos antes de sonar el timbre del recreo.',
  'Insiste en que fue un malentendido totalmente desproporcionado.',
  'Durante el incidente se volcó una mochila llena de apuntes de Historia.',
  'Promete solemnemente que no volverá a ocurrir en todo el trimestre.',
  'Otros dos compañeros del patio confirmaron exactamente lo ocurrido.',
  'Llegaba además con diez minutos de retraso de la cafetería.',
  'Intentó sobornar al delegado con una bolsa de pipas para que no dijera nada.',
  'En mitad de la explicación preguntó si todavía quedaban napolitanas en cafetería.',
  'Llevaba la mochila abierta dejando caer bolígrafos por toda la planta.',
  'Asegura que un vídeo de internet decía que eso era totalmente legal.',
  'Es la tercera vez este mes que pasa por las sillas de espera de Dirección.',
  'Pidió permiso para volver un segundo a recoger su gorra favorita.',
  'Todo el pasillo de la planta se enteró en menos de dos minutos.',
  'Un grupo de alumnos de 1º ESO presenció atónito toda la escena.',
  'Mientras bajaba en el ascensor hacia Dirección iba ensayando su disculpa.',
  'Su tutor ya había advertido a la familia la semana pasada por correo.',
  'Al entrar en el Megadespacho se quedó mirando los trofeos del instituto.',
  'Insiste en que la culpa fue de una apuesta que perdió en el patio.',
  'Durante el lío perdió un zapato y tuvo que volver a buscarlo cojeando.',
  'Afirma haber aprendido la lección en los cinco minutos que esperó sentado.',
  'Dos profesores de guardia coincidieron en redactar el mismo aviso.',
  'El suceso retrasó el inicio normal de la clase siguiente diez minutos.',
  'Incluso sus propios amigos le dijeron que esta vez se había pasado.',
  'Llevaba un justificante arrugado del mes pasado que no tenía nada que ver.',
  'Preguntó si podía convalidar el parte ayudando a limpiar el Gran Estadio.',
  'Al salir del lugar del incidente todavía se reía sin darse cuenta de la gravedad.',
  'Asegura que el cielo azul tan despejado de hoy le desconcentró por completo.',
  'Varios testigos confirman que ya había intentado algo parecido ayer.',
  'En el momento de los hechos llevaba puesta la sudadera del revés.',
  'Intentó cambiar de tema elogiando la vista desde la planta 19.',
  'El delegado del grupo dejó constancia escrita en el parte diario.',
  'Al oír el nombre del Director se quedó blanco al instante.',
  'Juró que a partir de mañana va a sentarse en primera fila voluntariamente.',
  'Reconoce que la idea sonaba mucho mejor en su cabeza hace diez minutos.',
  'Varios alumnos de la cola del despacho le aplaudieron irónicamente al entrar.',
  'Pide por favor que no se lo cuenten a su abuela cuando llamen a casa.',
];

const WITNESS_NOTES = [
  'Confirmado por la delegada de clase.',
  'Visto directamente por el profesor de guardia.',
  'Varios alumnos presentes corroboran los hechos.',
  'El conserje recogió las pruebas materiales en el lugar.',
  'Reconocido parcialmente por el propio estudiante al entrar al despacho.',
  'Anotado en el cuaderno de incidencias de Jefatura de Estudios.',
  'Confirmado por el responsable de turno de la instalación.',
  'Presenciado por tres profesores durante el cambio de clase.',
  'Corroborado por el personal de vigilancia de la zona.',
  'Varios compañeros cercanos coincidieron en la misma versión.',
  'Registrado en el parte diario del departamento correspondiente.',
  'Comprobado in situ por Jefatura de Estudios dos minutos después.',
  'El subdelegado acompañó al estudiante hasta la sala de espera de Dirección.',
  'Ratificado por el personal de mantenimiento que acudió al aviso.',
  'Visto desde la galería cercana por el tutor del grupo.',
  'Dos alumnos de 2º de Bachillerato confirmaron lo sucedido sin dudas.',
  'Quedó constancia en la hoja de incidencias de conserjería.',
  'El propio estudiante entregó los objetos implicados sobre tu escritorio.',
  'El encargado de guardia firmó el informe adjunto.',
  'Confirmado por dos testigos presenciales y personal del centro.',
  'Varios docentes que pasaban por la zona presenciaron la escena.',
  'Se dejó nota detallada con la hora exacta en el registro oficial.',
  'Los compañeros afectados pidieron que se dejara constancia.',
  'Anotado con urgencia en la agenda disciplinaria del IES ADRIAN NEIRA.',
];

const MOODS: StudentIncident['mood'][] = [
  'arrepentido',
  'chulo',
  'nervioso',
  'indignado',
  'gracioso',
];

const SKIN_TONES = ['#f2c9a0', '#e5b288', '#d49a6a', '#f7d8bc', '#b97c52', '#c88d64'];
const HAIR_COLORS = ['#221b17', '#4a3222', '#7a5230', '#18181b', '#8f4b24', '#c59b57'];
const SHIRT_COLORS = [
  '#2c5282', '#9b2c2c', '#2f855a', '#b7791f', '#4a5568',
  '#553c9a', '#2b6cb0', '#c05621', '#285e61', '#742a2a',
];
const PANTS_COLORS = ['#1e293b', '#2d3748', '#3f3f46', '#1e3a5f', '#44403c'];

export const SEVERITY_LABELS: Record<FaultSeverity, string> = {
  leve: 'Falta Leve',
  grave: 'Falta Grave',
  muy_grave: 'Falta Muy Grave',
};

export const SANCTION_LABELS: Record<SanctionType, string> = {
  aviso_verbal: 'Aviso escrito y comunicación',
  amonestacion_escrita: 'Amonestación oficial en expediente',
  sin_recreo: '3 días sin salir al patio en recreo',
  tareas_tarde: 'Tareas educativas y limpieza (1 tarde)',
  expulsion_1_dia: 'Suspensión de asistencia (1 día)',
  expulsion_3_dias: 'Expulsión temporal del centro (3 días)',
};

const SEVERITY_RANK: Record<FaultSeverity, number> = {
  leve: 1,
  grave: 2,
  muy_grave: 3,
};

const SANCTION_WEIGHT: Record<SanctionType, number> = {
  aviso_verbal: 1,
  amonestacion_escrita: 1,
  sin_recreo: 2,
  tareas_tarde: 2,
  expulsion_1_dia: 3,
  expulsion_3_dias: 3,
};

// Runtime anti-repetition history so consecutive Jefatura cases feel fresh for thousands of partes
const recentMotiveIndices: number[] = [];
const recentMotiveSet = new Set<number>();
const recentBlueprintIds: string[] = [];
const recentCategories: IncidentCategory[] = [];

const MAX_RECENT_MOTIVES = 4000;
const MAX_RECENT_BLUEPRINTS = 55;
const MAX_RECENT_CATEGORIES = 4;

export function resetIncidentHistory(): void {
  recentMotiveIndices.length = 0;
  recentMotiveSet.clear();
  recentBlueprintIds.length = 0;
  recentCategories.length = 0;
}

function selectFreshMotive(rng: () => number, useHistory: boolean): ResolvedIncidentMotive {
  if (!useHistory) {
    const idx = Math.floor(rng() * TOTAL_UNIQUE_MOTIVES);
    return resolveIncidentMotiveByIndex(idx);
  }

  // Try picking a blueprint from a fresh category & not recently used
  let chosenBpIndex = Math.floor(rng() * ALL_INCIDENT_BLUEPRINTS.length);
  for (let attempt = 0; attempt < 28; attempt++) {
    const candidateIdx = Math.floor(rng() * ALL_INCIDENT_BLUEPRINTS.length);
    const bp = ALL_INCIDENT_BLUEPRINTS[candidateIdx];
    const bpUsed = recentBlueprintIds.includes(bp.id);
    const catUsed = recentCategories.includes(bp.category);
    if (!bpUsed && !catUsed) {
      chosenBpIndex = candidateIdx;
      break;
    }
    if (!bpUsed && attempt >= 14) {
      chosenBpIndex = candidateIdx;
      break;
    }
  }

  const bp = ALL_INCIDENT_BLUEPRINTS[chosenBpIndex];
  const baseOffset = BLUEPRINT_OFFSETS[chosenBpIndex];
  const variantCount = bp.objects.length * bp.methods.length;

  let motiveIdx = baseOffset + Math.floor(rng() * variantCount);
  for (let tries = 0; tries < 18; tries++) {
    const candidate = baseOffset + Math.floor(rng() * variantCount);
    if (!recentMotiveSet.has(candidate)) {
      motiveIdx = candidate;
      break;
    }
  }

  // Record into anti-repetition buffers
  recentMotiveIndices.push(motiveIdx);
  recentMotiveSet.add(motiveIdx);
  if (recentMotiveIndices.length > MAX_RECENT_MOTIVES) {
    const evicted = recentMotiveIndices.shift();
    if (evicted !== undefined) recentMotiveSet.delete(evicted);
  }

  recentBlueprintIds.push(bp.id);
  if (recentBlueprintIds.length > MAX_RECENT_BLUEPRINTS) {
    recentBlueprintIds.shift();
  }

  recentCategories.push(bp.category);
  if (recentCategories.length > MAX_RECENT_CATEGORIES) {
    recentCategories.shift();
  }

  return resolveIncidentMotiveByIndex(motiveIdx);
}

/**
 * Deterministic-friendly PRNG helper so tests can supply a seed while runtime uses variety.
 */
export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function getTotalPossibleSituationsCount(): number {
  return (
    FIRST_NAMES.length *
    LAST_NAMES.length *
    COURSES.length *
    GENERAL_TEACHERS.length *
    TOTAL_UNIQUE_MOTIVES *
    EXTRA_TWISTS.length *
    WITNESS_NOTES.length
  );
}

export function generateStudentIncident(
  index: number,
  options?: {
    rng?: () => number;
    forcedStudentName?: string;
    forcedCourse?: string;
    forcedLocation?: string;
    forcedHint?: string;
    forcedColors?: StudentIncident['avatarColors'];
    forcedMotiveIndex?: number;
  },
): StudentIncident {
  const rng = options?.rng ?? Math.random;
  const firstName = pick(FIRST_NAMES, rng);
  const last1 = pick(LAST_NAMES, rng);
  const last2 = pick(LAST_NAMES, rng);
  const studentName = options?.forcedStudentName ?? `${firstName} ${last1} ${last2}`;
  const course = options?.forcedCourse ?? pick(COURSES, rng);

  const motive =
    options?.forcedMotiveIndex !== undefined
      ? resolveIncidentMotiveByIndex(options.forcedMotiveIndex)
      : selectFreshMotive(rng, options?.rng === undefined);

  const categoryReporters = CATEGORY_REPORTERS[motive.category];
  const teacher =
    categoryReporters && rng() < 0.78
      ? pick(categoryReporters, rng)
      : pick(GENERAL_TEACHERS, rng);

  const location = options?.forcedLocation ?? pickCategoryLocation(motive.category, motive.blueprintId, rng);
  const twist = pick(EXTRA_TWISTS, rng);
  const witness = pick(WITNESS_NOTES, rng);

  const relationRoll = rng();
  const parentRelation: StudentIncident['parentRelation'] =
    relationRoll < 0.48 ? 'Madre' : relationRoll < 0.92 ? 'Padre' : 'Tutor legal';
  const parentFirstName =
    parentRelation === 'Madre'
      ? pick(
          ['María', 'Ana', 'Isabel', 'Laura', 'Rosa', 'Cristina', 'Marta', 'Beatriz', 'Carmen', 'Elena', 'Silvia', 'Patricia'],
          rng,
        )
      : pick(
          ['Antonio', 'Carlos', 'José', 'Manuel', 'David', 'Miguel', 'Francisco', 'Luis', 'Javier', 'Pedro', 'Sergio', 'Fernando'],
          rng,
        );
  const studentSurname = studentName.split(' ')[1] ?? last1;
  const parentName = `${parentFirstName} ${studentSurname}`;
  const phoneSuffix = String(100000 + Math.floor(rng() * 899999));
  const parentPhone = `6${phoneSuffix.slice(0, 2)} ${phoneSuffix.slice(2, 4)} ${phoneSuffix.slice(4, 6)}`;

  const teacherReport = options?.forcedHint
    ? `El Director ha citado al alumno desde ${location}: ${options.forcedHint} Además, ${motive.action}. ${twist}`
    : `${teacher.name} (${teacher.subject}) informa de que en ${location} el alumno ${motive.action}. ${twist}`;

  return {
    id: `inc-${Date.now()}-${index}-${Math.floor(rng() * 9999)}`,
    studentName,
    course,
    parentName,
    parentRelation,
    parentPhone,
    reporterTeacher: options?.forcedHint ? 'Dirección (Inspección directa)' : teacher.name,
    subject: options?.forcedHint ? 'Convivencia del Centro' : teacher.subject,
    location,
    incidentTitle: motive.title,
    incidentCategory: motive.category,
    motiveNumber: motive.motiveIndex + 1,
    totalMotives: TOTAL_UNIQUE_MOTIVES,
    teacherReport,
    studentConfession: motive.confession,
    studentExcuse: motive.excuse,
    witnessNote: witness,
    recommendedSeverity: motive.severity,
    recommendedSanction: motive.sanction,
    avatarColors: options?.forcedColors ?? {
      skin: pick(SKIN_TONES, rng),
      hair: pick(HAIR_COLORS, rng),
      shirt: pick(SHIRT_COLORS, rng),
      pants: pick(PANTS_COLORS, rng),
    },
    mood: pick(MOODS, rng),
    fromHallwayCitation: Boolean(options?.forcedHint),
  };
}

export interface ParteValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateParteSubmission(input: {
  principalNotes: string;
  hasSignature: boolean;
  severity: FaultSeverity;
  sanction: SanctionType;
}): ParteValidationResult {
  const errors: string[] = [];
  if (input.principalNotes.trim().length < 8) {
    errors.push('Escribe brevemente el motivo u observaciones del parte (mínimo 8 caracteres).');
  }
  if (!input.hasSignature) {
    errors.push('Debes firmar el parte antes de sellarlo y enviarlo a los padres.');
  }
  return {
    valid: errors.length === 0,
    errors,
  };
}

export function evaluateParteFairness(
  incident: StudentIncident,
  chosenSeverity: FaultSeverity,
  chosenSanction: SanctionType,
): {
  fairness: 'justo' | 'blando' | 'severo';
  orderDelta: number;
  reputationDelta: number;
} {
  const target = SEVERITY_RANK[incident.recommendedSeverity];
  const chosenAvg = (SEVERITY_RANK[chosenSeverity] + SANCTION_WEIGHT[chosenSanction]) / 2;
  const diff = chosenAvg - target;

  if (Math.abs(diff) <= 0.55) {
    return { fairness: 'justo', orderDelta: 6, reputationDelta: 5 };
  }
  if (diff < -0.55) {
    return { fairness: 'blando', orderDelta: -3, reputationDelta: 2 };
  }
  return { fairness: 'severo', orderDelta: 4, reputationDelta: -4 };
}

export function createSentParteRecord(params: {
  incident: StudentIncident;
  expedienteIndex: number;
  severity: FaultSeverity;
  sanction: SanctionType;
  principalNotes: string;
  signedBy: string;
  signatureDataUrl: string;
  clockTime: string;
  rng?: () => number;
}): {
  record: SentParteRecord;
  orderDelta: number;
  reputationDelta: number;
} {
  const evalResult = evaluateParteFairness(
    params.incident,
    params.severity,
    params.sanction,
  );
  const contextualReply = generateContextualParentReply({
    incident: params.incident,
    chosenSeverity: params.severity,
    chosenSanction: params.sanction,
    fairness: evalResult.fairness,
    principalNotes: params.principalNotes,
    rng: params.rng,
  });
  const expNum = `IES-2026-${String(params.expedienteIndex).padStart(4, '0')}`;

  return {
    record: {
      id: `parte-${params.expedienteIndex}-${Date.now()}`,
      expedienteNum: expNum,
      timestamp: params.clockTime,
      studentName: params.incident.studentName,
      course: params.incident.course,
      parentName: params.incident.parentName,
      incidentTitle: params.incident.incidentTitle,
      severity: params.severity,
      sanction: params.sanction,
      principalNotes: params.principalNotes.trim(),
      signedBy: params.signedBy,
      signatureDataUrl: params.signatureDataUrl,
      parentReply: contextualReply.text,
      parentReplyNumber: contextualReply.replyNumber,
      totalParentReplies: contextualReply.totalReplies,
      fairnessRating: evalResult.fairness,
    },
    orderDelta: evalResult.orderDelta,
    reputationDelta: evalResult.reputationDelta,
  };
}
