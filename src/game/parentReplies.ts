import type { IncidentCategory } from './incidentCatalogTypes';
import type { FaultSeverity, SanctionType, StudentIncident } from './types';

export type FairnessRating = 'justo' | 'blando' | 'severo';

const ALL_CATEGORIES: readonly IncidentCategory[] = [
  'Aulas y Exámenes',
  'Móviles y Tecnología',
  'Pasillos y Ascensor 20 Plantas',
  'Cafetería y Comedor',
  'Fútbol y Gran Estadio',
  'Baloncesto y Tenis',
  'Piscinas y Olímpica',
  'Gimnasio 10×',
  'Parque NeiraLand 7×',
  'Pista de Atletismo',
  'Mega Parking 7×',
  'Pabellón y Espectáculos',
  'Baños y Taquillas',
  'Laboratorio e Informática',
  'Biblioteca y Arte',
  'Faltas de Respeto y Convivencia',
  'Contrabando y Negocios',
  'Bromas y Retos Virales',
];

const ALL_FAIRNESS: readonly FairnessRating[] = ['justo', 'blando', 'severo'];

const ALL_SANCTIONS: readonly SanctionType[] = [
  'aviso_verbal',
  'amonestacion_escrita',
  'sin_recreo',
  'tareas_tarde',
  'expulsion_1_dia',
  'expulsion_3_dias',
];

/**
 * 18 categories × 6 unique openings = 108 category-specific reactions to the teacher's report.
 * Supports {TEACHER} and {LOC} interpolation so the parent explicitly references what the teacher reported.
 */
const CATEGORY_TEACHER_OPENINGS: Record<IncidentCategory, readonly string[]> = {
  'Aulas y Exámenes': [
    'Acabamos de leer el informe de {TEACHER} sobre lo ocurrido en {LOC} y no damos crédito; ¡en casa juraba que estudiaba como un santo!',
    'Qué bochorno recibir este aviso de {TEACHER} desde {LOC} en plena clase; a estudiar se va al instituto, no a montar números.',
    'Hemos leído dos veces lo que cuenta {TEACHER} sobre {LOC} y todavía nos cuesta creer que hiciera eso en horario de exámenes.',
    'Nos ha caído como un jarro de agua fría el parte de {TEACHER} en {LOC}; con lo que nos cuesta llevarle los estudios al día.',
    'Vaya disgusto nos acaba de dar con lo que relata {TEACHER} en {LOC}; en clase hay que atender y respetar el esfuerzo de los demás.',
    'Recibido el informe académico de {TEACHER} respecto a {LOC}; hoy mismo le revisaremos la mochila y los cuadernos de arriba abajo.',
  ],
  'Móviles y Tecnología': [
    '¡Otra vez con el teléfono o la tecnología en {LOC}! Le dijimos mil veces lo que {TEACHER} acaba de confirmar en su informe.',
    'Nos hervía la sangre al leer lo que cuenta {TEACHER} sobre el uso indebido de dispositivos en {LOC}.',
    'Acabamos de recibir la nota de {TEACHER} desde {LOC}; ¡se le acabó llevar móvil o aparato alguno al IES ADRIAN NEIRA!',
    'Qué vergüenza leer lo que hizo con la tecnología en {LOC} según {TEACHER}; tanto confiarle el teléfono para urgencias y mire para qué lo usa.',
    'Hemos visto el parte enviado por {TEACHER} en {LOC} y ya hemos decidido requisarle el móvil nada más cruce la puerta de casa.',
    'Totalmente inaceptable lo que describe {TEACHER} sobre pantallas y grabaciones en {LOC}; tendrá que aprender a vivir sin Wi-Fi una temporada.',
  ],
  'Pasillos y Ascensor 20 Plantas': [
    '¡Menudo peligro lo que nos cuenta {TEACHER} en {LOC}! Con veinte plantas de instituto no se puede hacer el loco por pasillos y ascensores.',
    'Nos hemos llevado las manos a la cabeza con el informe de {TEACHER} sobre su comportamiento en {LOC}.',
    'Acabamos de leer lo que relata {TEACHER} ocurrido en {LOC}; ¡parece mentira que haya que recordarle cómo moverse por un edificio de 20 pisos!',
    'Qué papelón nos hace pasar ante {TEACHER} con ese escándalo en {LOC}; los pasillos con giros y el ascensor no son un circuito de carreras.',
    'Recibido el parte de {TEACHER} sobre el lío montado en {LOC}; suerte que no provocó un accidente serio en las plantas.',
    'Nos avergüenza muchísimo el episodio que detalla {TEACHER} en {LOC}; le dejaremos clarísimo cómo comportarse en los cambios de clase.',
  ],
  'Cafetería y Comedor': [
    '¡Qué falta de educación en la mesa! Acabamos de leer lo que informa {TEACHER} sobre el espectáculo en {LOC}.',
    'Nos da hasta apuro cruzarnos con {TEACHER} después de leer lo que montó en {LOC} durante la comida o el recreo.',
    'Hemos recibido el parte de {TEACHER} desde {LOC}; con la comida y el trabajo del personal de cocina no se juega jamás.',
    'No nos entra en la cabeza el jaleo que describe {TEACHER} en {LOC}; en casa come súper tranquilo y en el instituto se transforma.',
    'Vaya bochorno el relato de {TEACHER} sobre lo sucedido en {LOC}; mañana irá con un tupper sencillo y sin un euro extra para cafetería.',
    'Acabamos de enterarnos por {TEACHER} del desastre en {LOC}; le pediremos que baje a disculparse personalmente con el equipo de comedor.',
  ],
  'Fútbol y Gran Estadio': [
    'Con cincuenta pistas de fútbol y un Gran Estadio espectacular, ¡y va a liarla en {LOC} según nos cuenta {TEACHER}!',
    'Acabamos de leer el informe de {TEACHER} sobre el partido en {LOC}; el deporte es para disfrutar, no para perder las formas.',
    'Qué disgusto leer lo que ocurrió en {LOC} según {TEACHER}; si no sabe jugar limpio al fútbol, se queda sin botas un mes.',
    'Hemos leído el parte deportivo de {TEACHER} en {LOC} y nos parece fatal que estropee el recreo a sus compañeros por picarse.',
    'Nos ha dejado boquiabiertos lo que informa {TEACHER} desde {LOC}; tanto fútbol en la tele y luego olvida el juego limpio en el patio.',
    'Recibido el aviso de {TEACHER} por el altercado en {LOC}; en cuanto llegue le explicaremos qué significa la deportividad de verdad.',
  ],
  'Baloncesto y Tenis': [
    'Acabamos de leer el parte de {TEACHER} sobre lo ocurrido en {LOC}; ¡qué manera de estropear unas pistas de deporte tan buenas!',
    'Nos parece fatal lo que relata {TEACHER} en {LOC}; las canastas, raquetas y redes del instituto cuestan dinero y hay que cuidarlas.',
    'Hemos recibido el informe de {TEACHER} desde {LOC} y no entendemos cómo puede montar semejante lío jugando en el patio.',
    'Qué vergüenza leer lo que hizo en {LOC} según {TEACHER}; si no sabe comportarse en baloncesto y tenis, se quedará mirando desde el banco.',
    'Vaya disgusto con la nota de {TEACHER} sobre {LOC}; en casa siempre dice que respeta las normas del patio y luego mire.',
    'Acabamos de ver lo que nos traslada {TEACHER} desde {LOC}; hablaremos seriamente sobre cuidar el material deportivo común.',
  ],
  'Piscinas y Olímpica': [
    '¡Qué susto nos acaba de dar el informe de {TEACHER} sobre lo sucedido en {LOC}! En las piscinas cualquier tontería puede acabar en accidente.',
    'Hemos leído con el corazón en un puño lo que cuenta {TEACHER} desde {LOC}; con el agua y los socorristas no se bromea jamás.',
    'Nos parece imperdonable lo que relata {TEACHER} en {LOC}; tener siete piscinas y una olímpica es un privilegio que no está valorando.',
    'Acabamos de recibir el aviso de {TEACHER} sobre el caos en {LOC}; ¡se acabaron los baños y las piscinas hasta nuevo aviso!',
    'Qué bochorno el expediente que firma {TEACHER} en {LOC}; desobedecer en una piscina de competición es una irresponsabilidad enorme.',
    'Leído el parte de {TEACHER} sobre {LOC}; esta noche tendrá una charla muy seria sobre seguridad acuática y respeto al personal.',
  ],
  'Gimnasio 10×': [
    '¡Se nos han puesto los pelos de punta con el parte de {TEACHER} desde {LOC}! Con pesas, máquinas y rings de boxeo no se hacen tonterías.',
    'Acabamos de leer lo que cuenta {TEACHER} en {LOC}; el Mega Gimnasio 10× es para entrenar con cabeza, no para hacerse el valiente.',
    'Qué disgusto recibir este informe de {TEACHER} sobre {LOC}; podía haberse lesionado gravemente o haber hecho daño a un compañero.',
    'Nos parece inaceptable la imprudencia que relata {TEACHER} en {LOC}; si no respeta a los entrenadores, no merece pisar el gimnasio.',
    'Hemos leído el aviso de {TEACHER} sobre el desorden en {LOC}; en casa no recoge ni su cuarto y encima descoloca un gimnasio entero.',
    'Recibido el informe de {TEACHER} desde {LOC}; agradecemos que lo hayan parado a tiempo antes de que pasara una desgracia con las máquinas.',
  ],
  'Parque NeiraLand 7×': [
    '¡No podemos creer lo que nos cuenta {TEACHER} desde {LOC}! Tener un Parque NeiraLand 7× en el instituto y hacer esas imprudencias no tiene perdón.',
    'Se nos ha cortado la respiración al leer el parte de {TEACHER} sobre lo ocurrido en {LOC}; en las atracciones la seguridad es sagrada.',
    'Qué vergüenza recibir esta notificación de {TEACHER} sobre {LOC}; si no sabe respetar a los operadores del parque, que no vuelva a subir.',
    'Acabamos de leer el lío que armó en {LOC} según {TEACHER}; ¡al instituto se va a aprender, no a fugarse a las atracciones!',
    'Nos ha dejado sin palabras el informe de {TEACHER} en {LOC}; nos parece increíble que se arriesgue así en un parque de atracciones.',
    'Recibido el aviso de {TEACHER} desde {LOC}; por nuestra parte tiene prohibido acercarse a NeiraLand el resto del trimestre.',
  ],
  'Pista de Atletismo': [
    'Acabamos de leer lo que informa {TEACHER} sobre {LOC}; ¡parece mentira que haya que vigilarle hasta en la pista de atletismo!',
    'Qué disgusto recibir este aviso de {TEACHER} desde {LOC}; las vallas, el tartán y el foso son para entrenar, no para destrozarlos.',
    'Hemos visto el parte de {TEACHER} respecto a {LOC} y nos da vergüenza que interrumpa el entrenamiento de sus compañeros así.',
    'Nos parece fatal la picaresca y el desorden que cuenta {TEACHER} en {LOC}; el atletismo requiere disciplina y juego limpio.',
    'Leído el relato de {TEACHER} sobre lo sucedido en {LOC}; hoy mismo hablaremos con él sobre el cuidado de las instalaciones deportivas.',
    'Recibido el parte de {TEACHER} en {LOC}; con lo bonita que es la pista de ocho calles y él liándola en lugar de esforzarse.',
  ],
  'Mega Parking 7×': [
    '¡Qué vergüenza más grande leer el informe de {TEACHER} sobre {LOC}! ¿Qué demonios hacía metiéndose entre los coches de los profesores?',
    'Nos hemos quedado helados con lo que relata {TEACHER} en {LOC}; tocar coches ajenos o merodear por el parking es gravísimo.',
    'Acabamos de recibir el aviso de {TEACHER} desde {LOC}; ¡si llega a rayar un vehículo docente o su coche, Director, nos da un infarto!',
    'Inaceptable por completo lo que cuenta {TEACHER} ocurrido en {LOC}; el Mega Parking 7× es una zona de vehículos peligrosísima para jugar.',
    'Nos morimos de apuro al leer el parte de {TEACHER} en {LOC}; jamás le hemos consentido acercarse a coches ajenos sin permiso.',
    'Recibido con gran preocupación el informe de {TEACHER} sobre {LOC}; vamos a dejarle clarísimo que el parking está terminantemente prohibido.',
  ],
  'Pabellón y Espectáculos': [
    'Qué bochorno leer lo que relata {TEACHER} desde {LOC}; arruinar el trabajo y los ensayos de otros compañeros no tiene disculpa.',
    'Acabamos de recibir el parte de {TEACHER} sobre lo ocurrido en {LOC}; en un escenario y ante público hay que saber comportarse.',
    'Nos da muchísima pena leer el informe de {TEACHER} en {LOC}; el equipo de sonido, luces e instrumentos del pabellón merecen máximo respeto.',
    'Hemos leído el desastre que cuenta {TEACHER} en {LOC}; en casa dice que le encanta el teatro y luego va a boicotear el pabellón.',
    'Recibido el aviso de {TEACHER} sobre el incidente en {LOC}; es una falta de respeto enorme hacia artistas, músicos y público.',
    'Vaya disgusto el relato de {TEACHER} desde {LOC}; le obligaremos a disculparse con todos los organizadores del espectáculo.',
  ],
  'Baños y Taquillas': [
    '¡Qué auténtica barbaridad lo que cuenta {TEACHER} sobre {LOC}! Ensuciar o destrozar aseos y taquillas es de una falta de civismo terrible.',
    'Nos da una vergüenza tremenda el informe de {TEACHER} en {LOC}; en casa jamás se atrevería a hacer algo así en el cuarto de baño.',
    'Acabamos de leer lo ocurrido en {LOC} según {TEACHER}; pobre personal de limpieza y mantenimiento teniendo que arreglar sus gracias.',
    'Hemos recibido el parte de {TEACHER} desde {LOC} y estamos indignados; los baños y las taquillas son de todos los alumnos del centro.',
    'Vaya papelón nos hace pasar con el relato de {TEACHER} en {LOC}; le va a tocar aprender lo que cuesta mantener limpio un edificio.',
    'Leído el parte de {TEACHER} sobre {LOC}; hoy mismo revisaremos todo lo que guarda en su taquilla escolar.',
  ],
  'Laboratorio e Informática': [
    '¡Qué peligro y qué irresponsabilidad lo que cuenta {TEACHER} desde {LOC}! Con material de laboratorio y ordenadores no se juega.',
    'Acabamos de leer el informe de {TEACHER} sobre {LOC}; el equipamiento científico e informático del instituto cuesta un dineral.',
    'Nos hemos llevado un buen susto al leer lo que relata {TEACHER} en {LOC}; saltarse normas en prácticas o tocar equipos ajenos es muy serio.',
    'Qué disgusto el parte de {TEACHER} en {LOC}; tanto decir que se le dan bien las ciencias y la informática para acabar haciendo trastadas.',
    'Recibido el aviso técnico de {TEACHER} desde {LOC}; si ha averiado algún ordenador o material, asumiremos nuestra responsabilidad.',
    'Hemos visto con mucha preocupación lo que narra {TEACHER} en {LOC}; en casa también le limitaremos el ordenador hasta que madure.',
  ],
  'Biblioteca y Arte': [
    'Acabamos de leer el informe de {TEACHER} sobre lo ocurrido en {LOC}; ¡ni en la tranquilidad de la biblioteca ni en arte sabe estar formal!',
    'Qué falta de sensibilidad lo que relata {TEACHER} en {LOC}; los libros, los instrumentos y las obras de los demás se respetan siempre.',
    'Nos da mucha vergüenza recibir este parte de {TEACHER} desde {LOC}; interrumpir a quienes estudian o estropear trabajos ajenos está fatal.',
    'Hemos leído lo que cuenta {TEACHER} sobre {LOC}; en casa le vamos a poner a leer en silencio toda la tarde para que practique.',
    'Recibido el aviso de {TEACHER} desde {LOC}; si ha dañado libros o material artístico, que sepa que lo va a reponer con sus ahorros.',
    'Vaya decepción el episodio que describe {TEACHER} en {LOC}; creíamos que en actividades culturales se portaba mucho mejor.',
  ],
  'Faltas de Respeto y Convivencia': [
    'Estamos profundamente avergonzados tras leer el informe de {TEACHER} sobre {LOC}; en nuestra casa jamás hemos consentido faltas de respeto.',
    'Nos duele en el alma recibir este parte de {TEACHER} desde {LOC}; la buena educación hacia profesores y compañeros es innegociable.',
    'Acabamos de leer lo que cuenta {TEACHER} ocurrido en {LOC} y estamos indignados; hablar así o tratar mal a los demás no tiene excusa.',
    'Qué decepción tan enorme con el relato de {TEACHER} en {LOC}; hoy mismo tendremos una conversación muy seria sobre convivencia.',
    'Hemos recibido el parte de {TEACHER} sobre {LOC} y pedimos mil disculpas al centro; su actitud no representa los valores de nuestra familia.',
    'Leído el grave informe de {TEACHER} desde {LOC}; nadie tiene derecho a amargar la jornada escolar a docentes ni a compañeros.',
  ],
  'Contrabando y Negocios': [
    '¡Nos hemos quedado de piedra con el informe de {TEACHER} en {LOC}! ¡Al instituto se va a estudiar, no a montar negocios clandestinos!',
    'Acabamos de leer lo que relata {TEACHER} desde {LOC} y no sabíamos si llorar o enfadarnos; ¡menuda ocurrencia traer eso al centro!',
    'Qué vergüenza el expediente de {TEACHER} sobre {LOC}; revisaremos su mochila cada mañana antes de salir de casa a partir de mañana.',
    'Hemos recibido el aviso de {TEACHER} en {LOC}; le vamos a dejar muy claro que las apuestas, ventas y contrabando están prohibidísimos.',
    'Vaya sorpresa desagradable nos hemos llevado con el parte de {TEACHER} desde {LOC}; devolverá hoy mismo cada céntimo u objeto implicado.',
    'Leído el parte de {TEACHER} sobre {LOC}; si tiene tanta energía para inventar negocios, que la emplee en sacar buenas notas.',
  ],
  'Bromas y Retos Virales': [
    '¡Malditos retos de internet! Acabamos de leer el informe de {TEACHER} sobre la tontería que montó en {LOC} por hacerse el gracioso.',
    'Nos parece lamentable lo que cuenta {TEACHER} desde {LOC}; por buscar cuatro risas fáciles acaba molestando a todo el instituto.',
    'Hemos leído el parte de {TEACHER} en {LOC} y estamos hartos de sus bromitas pesadas que siempre se le van de las manos.',
    'Qué vergüenza recibir esta notificación de {TEACHER} sobre {LOC}; ya tiene edad de distinguir una broma sana de una falta de disciplina.',
    'Acabamos de enterarnos por {TEACHER} del show que preparó en {LOC}; hoy mismo le quitamos el acceso a redes sociales donde ve esas ideas.',
    'Recibido el informe de {TEACHER} desde {LOC}; si tan gracioso se cree, que le cuente ahora el chiste a su padre esta noche.',
  ],
};

/**
 * 3 fairness levels × 6 sanctions × 2 unique reactions = 36 distinct reactions
 * specifically adapted to the Director's chosen sanction AND fairness rating.
 */
const DIRECTOR_DECISION_REACTIONS: Record<
  FairnessRating,
  Record<SanctionType, readonly [string, string]>
> = {
  justo: {
    aviso_verbal: [
      'Agradecemos que usted, Director, haya optado por un aviso escrito y comunicación proporcional a la falta.',
      'Nos parece muy acertada su resolución de dejarlo en un aviso oficial; así queda constancia sin pasarse.',
    ],
    amonestacion_escrita: [
      'Totalmente de acuerdo con la amonestación oficial en su expediente que usted ha impuesto.',
      'Respaldamos plenamente su decisión de registrar esta amonestación escrita; es justo lo que necesitaba.',
    ],
    sin_recreo: [
      'Nos parece un castigo ejemplar y muy justo dejarle tres días sin salir al patio en el recreo.',
      'Apoyamos al cien por cien su medida de quitarle tres recreos; a ver si sin patio aprende a reflexionar.',
    ],
    tareas_tarde: [
      'Qué acierto su resolución de imponerle una tarde de tareas educativas y limpieza en el centro.',
      'Nos parece una sanción estupenda y muy formativa que se quede una tarde ayudando y reparando el daño.',
    ],
    expulsion_1_dia: [
      'Acatamos sin dudarlo la suspensión de asistencia de un día que ha firmado Dirección; se la ha ganado a pulso.',
      'Entendemos y respaldamos completamente este día de expulsión; ante una falta así hace falta mano firme.',
    ],
    expulsion_3_dias: [
      'Aunque nos duele, aceptamos totalmente los tres días de expulsión temporal; la gravedad del caso lo exige.',
      'Respaldamos con total firmeza su decisión de expulsarle tres días del centro; no puede quedar impune algo tan serio.',
    ],
  },
  blando: {
    aviso_verbal: [
      'Sinceramente, Director, un simple aviso escrito nos parece hasta demasiado suave para lo que ha hecho hoy.',
      'Le agradecemos la paciencia al ponerle solo un aviso verbal, aunque creemos que merecía un escarmiento mayor.',
    ],
    amonestacion_escrita: [
      'Le ha salido muy barata la broma con solo una amonestación en expediente; agradecemos su mano izquierda.',
      'Esperábamos una sanción bastante más dura que una amonestación escrita, pero valoramos que le dé otra oportunidad.',
    ],
    sin_recreo: [
      'Con lo grave que ha sido el incidente, quedarse solo tres días sin recreo nos parece un regalo por su parte.',
      'Agradecemos que haya sido indulgente dejándolo en tres días sin patio, aunque no se merecía tanta comprensión.',
    ],
    tareas_tarde: [
      'Una sola tarde de tareas educativas nos parece hasta benevolente vista la magnitud del asunto, Director.',
      'Gracias por darle margen con una tarde de limpieza y tareas; sinceramente pensábamos que caería expulsión.',
    ],
    expulsion_1_dia: [
      'Con lo ocurrido nos parece que un solo día de suspensión le ha salido incluso barato, aunque agradecemos su templanza.',
      'Gracias por no aplicar la sanción máxima y dejarlo en un día; aprovecharemos esta oportunidad para enderezarle.',
    ],
    expulsion_3_dias: [
      'Agradecemos la mesura con que Dirección ha gestionado el expediente pese a la enorme gravedad de los hechos.',
      'Valoramos su criterio equilibrado en esta expulsión de tres días; en casa reforzaremos aún más la disciplina.',
    ],
  },
  severo: {
    aviso_verbal: [
      'Recibido el aviso oficial, aunque nos ha sorprendido recibir un parte formal de Dirección por algo tan puntual.',
      'Entendemos que quieran cortar pronto estas conductas, pero el tono del aviso nos parece un poco estricto.',
    ],
    amonestacion_escrita: [
      'Aceptamos la amonestación en el expediente, aunque nos parece algo severa para una incidencia menor.',
      'Tomamos nota de la amonestación oficial, si bien creemos que una charla previa habría bastado.',
    ],
    sin_recreo: [
      'Nos parece un castigo bastante duro dejarle tres días enteros sin recreo por lo que ha pasado, Director.',
      'Acatamos la norma, pero quitarle tres días de patio nos resulta algo desproporcionado para esta falta.',
    ],
    tareas_tarde: [
      'Cumplirá la tarde de tareas y limpieza por respeto al centro, aunque consideramos la sanción algo excesiva.',
      'Nos ha sorprendido una tarde entera de tareas correctivas para este suceso; pediremos hablar con tutoría.',
    ],
    expulsion_1_dia: [
      'Entendemos que obró mal, pero expulsarle un día entero de clase nos parece una medida demasiado severa.',
      'Nos preocupa que pierda un día lectivo por una falta que creemos que podía haberse resuelto dentro del centro.',
    ],
    expulsion_3_dias: [
      'Tres días completos de expulsión nos parecen claramente desproporcionados, Director; solicitaremos revisión en tutoría.',
      'Nos ha caído muy mal la dureza de tres días sin asistir a clase; colaboraremos, pero discrepamos del castigo.',
    ],
  },
};

/**
 * 3 fairness levels × 3 unique family home-action closers = 9 distinct closers (3 per fairness).
 */
const FAMILY_HOME_CLOSERS: Record<FairnessRating, readonly [string, string, string]> = {
  justo: [
    'En cuanto llegue a casa se queda sin móvil ni consola toda la semana y mañana irá a pedir disculpas en persona.',
    'Esta noche tendremos una conversación muy seria en familia y nos aseguraremos de que nunca vuelva a repetirse.',
    'Muchas gracias por mantener el orden en el IES ADRIAN NEIRA; cuenta con todo nuestro apoyo desde casa.',
  ],
  blando: [
    'No se preocupe porque en casa no se va a librar tan fácil: añadiremos castigo extra durante todo el fin de semana.',
    'Aunque usted haya tenido mano izquierda, aquí al llegar a casa le espera una buena charla y cero pantallas.',
    'Aprovecharemos esta segunda oportunidad que le da Dirección para apretarle las tuercas hoy mismo en casa.',
  ],
  severo: [
    'Hablaremos seriamente con nuestro hijo hoy mismo, pero pediremos cita con el tutor para comentar el alcance del castigo.',
    'Reforzaremos las normas en casa como siempre hacemos, aunque nos gustaría revisar la proporcionalidad en tutoría.',
    'Confirmamos el acuse de recibo y colaboraremos con el instituto, esperando que la próxima vez haya más margen de diálogo.',
  ],
};

/**
 * Smart analyzer that reads what the Director actually wrote in `principalNotes`
 * and produces a natural, specific parent clause reacting directly to it!
 */
interface NoteTopicRule {
  pattern: RegExp;
  responses: readonly string[];
}

const DIRECTOR_NOTE_RULES: readonly NoteTopicRule[] = [
  {
    pattern: /reparar|dañ|rot[oa]|romp|pagar|desperfect|limpi|manch/i,
    responses: [
      'Respecto a lo que usted redacta sobre reparar o limpiar el daño, díganos qué hace falta cubrir y nos encargaremos hoy mismo.',
      'Tomo muy buena nota de sus observaciones sobre los desperfectos; se responsabilizará personalmente de ayudar a dejarlo impecable.',
      'Sobre lo que nos indica en su nota acerca de los daños causados, asumimos por completo cualquier reposición necesaria.',
    ],
  },
  {
    pattern: /disculp|perd[oó]n|arrepentid|reconoc|asume|admit/i,
    responses: [
      'Al menos nos alivia leer en sus observaciones que ha reconocido los hechos y está dispuesto a disculparse.',
      'Me tranquiliza un poco lo que usted añade de que asume su error, porque en casa la sinceridad es lo mínimo.',
      'Agradecemos que refleje en su nota que ha reconocido lo ocurrido; mañana confirmaremos que cumpla su palabra.',
    ],
  },
  {
    pattern: /reiterad|reinciden|repetid|segunda|tercera|varias veces|otra vez|siempre|acumul/i,
    responses: [
      'Lo que más nos alarma de su escrito es leer que se trata de una conducta reiterada; hoy mismo cortamos esta dinámica de raíz.',
      'Tiene toda la razón al subrayar en su nota la reincidencia; ya le advertimos en casa y esta vez no habrá excusas.',
      'Nos preocupa enormemente lo que señala sobre que repite estas faltas; revisaremos su agenda diaria con lupa.',
    ],
  },
  {
    pattern: /m[oó]vil|tel[eé]fon|graba|v[ií]deo|foto|redes|pantalla|auricular/i,
    responses: [
      'En cuanto a lo que usted detalla sobre el móvil o grabaciones, esta misma tarde se lo guardamos bajo llave un mes entero.',
      'Sobre su observación acerca del uso de dispositivos, mañana irá al instituto sin teléfono ni reloj inteligente.',
      'Tomo nota exacta de lo que usted comenta sobre pantallas; en casa también le cortamos el acceso de inmediato.',
    ],
  },
  {
    pattern: /respeto|insult|pelea|empuj|golp|amenaz|convivencia|actitud|malas maneras|grit/i,
    responses: [
      'Nos duele especialmente lo que usted escribe sobre la convivencia y el respeto; nadie en esta familia tolera esos modales.',
      'Hemos leído con mucha preocupación su comentario sobre la falta de respeto; le exigiremos una rectificación inmediata.',
      'Sobre lo que destaca en su parte respecto a su actitud, hoy mismo repasaremos en casa las normas básicas de educación.',
    ],
  },
  {
    pattern: /examen|copi|chuleta|estudi|deberes|suspens|nota|trampa|acad[eé]mic/i,
    responses: [
      'Respecto a lo que usted indica sobre sus estudios y exámenes, a partir de hoy estudiará todas las tardes bajo nuestra supervisión.',
      'Tomo nota de su advertencia académica; se acabaron las excusas con los exámenes y los deberes sin hacer.',
      'Sobre lo que señala en el parte acerca de su rendimiento y honestidad en pruebas, tendrá que ganarse de nuevo nuestra confianza.',
    ],
  },
  {
    pattern: /seguridad|peligr|riesgo|accidente|ca[ií]da|lesi[oó]n|emergencia/i,
    responses: [
      'Se nos ha encogido el corazón al leer en sus observaciones el riesgo de seguridad que generó; podría haber acabado muy mal.',
      'Sobre su aviso acerca de la seguridad en las instalaciones, le daremos una charla severísima para que mida el peligro.',
      'Agradecemos muchísimo que nos advierta del riesgo físico que describió en su nota; es lo que más nos preocupa como padres.',
    ],
  },
  {
    pattern: /tutor[ií]a|cita|reuni[oó]n|colaboraci[oó]n|seguimiento|hablar|familia|domicilio/i,
    responses: [
      'Recogemos inmediatamente su petición de colaboración familiar y seguimiento; esta misma semana pedimos cita con Tutoría.',
      'Sobre lo que solicita en sus observaciones de trabajar juntos, cuente con nuestra total disponibilidad para reunirnos.',
      'Agradecemos que nos pida seguimiento estrecho en su nota; estaremos en contacto constante con el centro.',
    ],
  },
  {
    pattern: /fuga|escap|saltar|retras|tarde|ausencia|ba[ñn]o|pasillo/i,
    responses: [
      'Respecto a lo que usted explica sobre sus escapadas o retrasos, a partir de mañana comprobaremos cada entrada y salida.',
      'Sobre su observación de que abandonó su sitio sin permiso, se acabó el margen de libertad por las tardes.',
      'Tomo buena nota de lo que nos avisa sobre su puntualidad y permanencia en clase; vigilaremos cada justificante.',
    ],
  },
  {
    pattern: /testigo|confirmad|guardia|conserje|presencial|comprobad/i,
    responses: [
      'Al leer en su nota que los hechos están confirmados por testigos y personal de guardia, no le vamos a admitir ni una sola excusa en casa.',
      'Gracias por precisar en sus observaciones que hubo testigos presenciales; así no podrá venirnos con historias inventadas.',
      'Con lo claro que deja en su escrito que todo quedó comprobado, en casa asumirá las consecuencias sin rechistar.',
    ],
  },
];

function extractCustomNoteExcerpt(notes: string): string {
  const cleaned = notes.replace(/\s+/g, ' ').replace(/[«»""]/g, '').trim().replace(/[.!?]+$/, '');
  if (cleaned.length <= 78) return cleaned;
  const cut = cleaned.slice(0, 75);
  const lastSpace = cut.lastIndexOf(' ');
  return `${lastSpace > 40 ? cut.slice(0, lastSpace) : cut}…`;
}

export function buildDirectorNotesReaction(
  principalNotes: string,
  rng: () => number,
): string {
  const trimmed = principalNotes.trim();
  if (trimmed.length < 8) return '';

  // Check if the Director wrote a distinctive custom note (not just one of the standard boilerplate chips)
  const matches: NoteTopicRule[] = [];
  for (const rule of DIRECTOR_NOTE_RULES) {
    if (rule.pattern.test(trimmed)) {
      matches.push(rule);
    }
  }

  // If the Director wrote custom text that doesn't match boilerplate templates, quote their exact words!
  if (matches.length === 0) {
    const excerpt = extractCustomNoteExcerpt(trimmed);
    const templates = [
      `Además, sobre lo que usted destaca en su parte («${excerpt}»), vamos a pedirle explicaciones esta misma tarde.`,
      `Nos hemos quedado de piedra al leer su anotación («${excerpt}»); hablaremos muy en serio en cuanto entre por la puerta.`,
      `Tomo muy buena nota de lo que usted nos advierte («${excerpt}») para atajarlo hoy mismo en casa.`,
    ];
    return templates[Math.floor(rng() * templates.length) % templates.length];
  }

  const chosenRule = matches[Math.floor(rng() * matches.length) % matches.length];
  return chosenRule.responses[Math.floor(rng() * chosenRule.responses.length) % chosenRule.responses.length];
}

// ============================================================================
// DETERMINISTIC 11,664-REPLY CATALOG (18 × 6 × 3 × 6 × 2 × 3 = 11,664)
// ============================================================================
const OPENINGS_PER_CATEGORY = 6;
const MIDDLES_PER_PAIR = 2;
const CLOSERS_PER_FAIRNESS = 3;

export const TOTAL_PARENT_REPLIES =
  ALL_CATEGORIES.length *
  OPENINGS_PER_CATEGORY *
  ALL_FAIRNESS.length *
  ALL_SANCTIONS.length *
  MIDDLES_PER_PAIR *
  CLOSERS_PER_FAIRNESS; // 18 * 6 * 3 * 6 * 2 * 3 = 11,664 unique parent replies!

export function getTotalParentRepliesCount(): number {
  return TOTAL_PARENT_REPLIES;
}

export interface ResolvedParentReply {
  replyIndex: number;
  category: IncidentCategory;
  fairness: FairnessRating;
  sanction: SanctionType;
  text: string;
}

/**
 * Deterministically resolves any parent reply index 0..11,663 into a complete,
 * grammatical, unique Spanish parent reply (using default placeholders if no live context given).
 */
export function resolveParentReplyByIndex(
  replyIndex: number,
  context?: {
    reporterTeacher?: string;
    location?: string;
    principalNotes?: string;
    rng?: () => number;
  },
): ResolvedParentReply {
  const safe = ((Math.floor(replyIndex) % TOTAL_PARENT_REPLIES) + TOTAL_PARENT_REPLIES) % TOTAL_PARENT_REPLIES;
  let rem = safe;

  const closeIdx = rem % CLOSERS_PER_FAIRNESS;
  rem = Math.floor(rem / CLOSERS_PER_FAIRNESS);

  const midIdx = rem % MIDDLES_PER_PAIR;
  rem = Math.floor(rem / MIDDLES_PER_PAIR);

  const sancIdx = rem % ALL_SANCTIONS.length;
  rem = Math.floor(rem / ALL_SANCTIONS.length);

  const fairIdx = rem % ALL_FAIRNESS.length;
  rem = Math.floor(rem / ALL_FAIRNESS.length);

  const openIdx = rem % OPENINGS_PER_CATEGORY;
  const catIdx = Math.floor(rem / OPENINGS_PER_CATEGORY) % ALL_CATEGORIES.length;

  const category = ALL_CATEGORIES[catIdx];
  const fairness = ALL_FAIRNESS[fairIdx];
  const sanction = ALL_SANCTIONS[sancIdx];

  const teacherLabel = context?.reporterTeacher ?? 'el profesorado';
  const locLabel = context?.location ?? 'el centro';

  const opener = CATEGORY_TEACHER_OPENINGS[category][openIdx]
    .replace('{TEACHER}', teacherLabel)
    .replace('{LOC}', locLabel)
    .replace(/\b(respecto a|frente a|hacia a|a)\s+el\s+/g, (_m, prep: string) =>
      prep === 'a' ? 'al ' : `${prep.slice(0, -1)}al `,
    )
    .replace(/\bde\s+el\s+/g, 'del ');
  const middle = DIRECTOR_DECISION_REACTIONS[fairness][sanction][midIdx];
  const noteClause =
    context?.principalNotes && context.principalNotes.trim().length >= 8
      ? buildDirectorNotesReaction(context.principalNotes, context.rng ?? Math.random)
      : '';
  const closer = FAMILY_HOME_CLOSERS[fairness][closeIdx];

  const parts = [opener, middle, noteClause, closer].filter(Boolean);
  return {
    replyIndex: safe,
    category,
    fairness,
    sanction,
    text: parts.join(' '),
  };
}

// Anti-repetition ring buffer for runtime parent replies
const recentReplyIndices: number[] = [];
const recentReplySet = new Set<number>();
const MAX_RECENT_REPLIES = 2000;

export function resetParentReplyHistory(): void {
  recentReplyIndices.length = 0;
  recentReplySet.clear();
}

/**
 * Generates a deeply tailored parent reply adapted to BOTH:
 * - What the teacher reported (category, reporterTeacher, location, incidentTitle)
 * - What the Director decided and wrote (severity, sanction, fairnessRating, principalNotes)
 */
export function generateContextualParentReply(params: {
  incident: StudentIncident;
  chosenSeverity: FaultSeverity;
  chosenSanction: SanctionType;
  fairness: FairnessRating;
  principalNotes: string;
  rng?: () => number;
}): {
  text: string;
  replyNumber: number;
  totalReplies: number;
} {
  const rng = params.rng ?? Math.random;
  const useHistory = params.rng === undefined;

  const catIdx = Math.max(
    0,
    ALL_CATEGORIES.indexOf(
      (params.incident.incidentCategory as IncidentCategory) ?? 'Aulas y Exámenes',
    ),
  );
  const fairIdx = Math.max(0, ALL_FAIRNESS.indexOf(params.fairness));
  const sancIdx = Math.max(0, ALL_SANCTIONS.indexOf(params.chosenSanction));

  const encodeIndex = (openIdx: number, midIdx: number, closeIdx: number): number =>
    ((((catIdx * OPENINGS_PER_CATEGORY + openIdx) * ALL_FAIRNESS.length + fairIdx) *
      ALL_SANCTIONS.length +
      sancIdx) *
      MIDDLES_PER_PAIR +
      midIdx) *
      CLOSERS_PER_FAIRNESS +
    closeIdx;

  let chosenIdx = encodeIndex(
    Math.floor(rng() * OPENINGS_PER_CATEGORY),
    Math.floor(rng() * MIDDLES_PER_PAIR),
    Math.floor(rng() * CLOSERS_PER_FAIRNESS),
  );

  if (useHistory) {
    for (let attempt = 0; attempt < 24; attempt++) {
      const candidate = encodeIndex(
        Math.floor(rng() * OPENINGS_PER_CATEGORY),
        Math.floor(rng() * MIDDLES_PER_PAIR),
        Math.floor(rng() * CLOSERS_PER_FAIRNESS),
      );
      if (!recentReplySet.has(candidate)) {
        chosenIdx = candidate;
        break;
      }
    }
    recentReplyIndices.push(chosenIdx);
    recentReplySet.add(chosenIdx);
    if (recentReplyIndices.length > MAX_RECENT_REPLIES) {
      const evicted = recentReplyIndices.shift();
      if (evicted !== undefined) recentReplySet.delete(evicted);
    }
  }

  const resolved = resolveParentReplyByIndex(chosenIdx, {
    reporterTeacher: params.incident.reporterTeacher,
    location: params.incident.location,
    principalNotes: params.principalNotes,
    rng,
  });

  return {
    text: resolved.text,
    replyNumber: resolved.replyIndex + 1,
    totalReplies: TOTAL_PARENT_REPLIES,
  };
}
