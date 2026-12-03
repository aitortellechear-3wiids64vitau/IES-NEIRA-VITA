import type {
  ActiveDialogue,
  DialogueAction,
  DialogueOption,
  NpcPersonality,
  NpcProfile,
  NpcRole,
} from './types';

const ROLE_LABELS: Record<NpcRole, string> = {
  alumno: 'Estudiante',
  gamberro: 'Alumno Conflictivo',
  profesor: 'Profesorado',
  cafeteria: 'Personal de Cafetería',
  conserje: 'Conserjería',
  bibliotecaria: 'Biblioteca',
  comedor: 'Comedor Escolar',
  futbolista: 'Jugador de Fútbol',
  baloncestista: 'Jugador de Baloncesto',
  tenista: 'Jugador de Tenis',
  espectador: 'Público / Gradas',
  artista: 'Artista del Pabellón',
  nadador: 'Nadador del Centro',
  socorrista: 'Socorrista',
  gimnasio: 'Deportista de Gimnasio',
  entrenador: 'Entrenador Deportivo',
  atleta: 'Atleta de Pista',
  operador_parque: 'Operador de Atracciones',
};

const PERSONALITY_LABELS: Record<NpcPersonality, string> = {
  empollon: 'Aplicado y estudioso',
  gracioso: 'Bromista y ocurrente',
  rebelde: 'Inquieto y contestón',
  gamberro: 'Hostil, chulo e irrespetuoso',
  deportista: 'Competitivo y deportista',
  cotilla: 'Siempre enterado de todo',
  agotado: 'Agotado tras recorrer 20 plantas',
  estricto: 'Muy exigente con las normas',
  enrollado: 'Cercano y dialogante',
  veterano: 'Veterano del instituto',
};

// =========================================================================
// RUDE / INSULTING PROXIMITY BARKS & CONVERSATIONS (GAMBERROS / ALUMNOS MUY MALOS)
// =========================================================================
const RUDE_PROXIMITY_INSULTS = [
  '¿Qué miras, viejales? ¡Vete a tu megadespacho a sellar papelitos y déjanos en paz!',
  '¡Anda, ya llegó el mandamás pesado! Qué aburrimiento de director tenemos...',
  '¡Pírate, Dire! ¿No tienes otra cosa que hacer que husmear como un espía barato?',
  '¡Booo! ¡Mirad, el señor partes! Me limpio las zapatillas con tus amonestaciones.',
  '¡Qué pintas llevas hoy, Director! Pareces un pingüino perdido por las veinte plantas.',
  '¡Ufff, qué plasta eres! En cuanto apareces se estropea el ambiente en todo el pasillo.',
  '¿Otra vez tú por los baños? ¡Consíguete una vida fuera del despacho, pesadito!',
  '¡A mí tus partes me dan risa! Mándaselos a mis padres en avión de papel si quieres.',
  '¡Vaya cara de vinagre que traes, Dire! Ni un limón amarga tanto el recreo.',
  '¡Chavales, tapad las mochilas que viene el policía de pacotilla del instituto!',
  '¿Subes en ascensor porque te cansas al tercer escalón, jefecito? ¡Qué flojo!',
  '¡Ni se te ocurra venir a dar la chapa al gimnasio ni a las piscinas, pesado!',
  '¡Jajaja, mira qué serio va el Dire! Parece que se ha tragado un bolígrafo rojo.',
  '¡Oye, mandón! Cuando te das la vuelta hacemos el doble de ruido solo para fastidiarte.',
];

const PROXIMITY_GREETINGS: Record<NpcRole, string[]> = {
  gamberro: RUDE_PROXIMITY_INSULTS,
  alumno: [
    '¡Buenos días, Director! Hoy en nuestra clase nos estamos portando de diez.',
    '¡Uy, que pasa el Dire! ¡Guardad los móviles y abrid los libros rápido!',
    '¡Qué bendición el nuevo ascensor, Director! Subir veinte plantas andando era una locura.',
    '¡Buenas, señor Director! ¿Es verdad que hoy hay concierto en el Pabellón de Espectáculos?',
    'Director, si baja a la Piscina Olímpica alucina con la grada inmensa llena hasta arriba.',
    '¡Hola, Dire! Prometo que hoy no piso esa sala de espera gigante de su despacho.',
    'Buenos días, Director. Con clases de la A a la Z, ¡menos mal que ya tenemos ascensor!',
    '¡Shhh, silencio, que entra el Director! Buenos días, señor.',
    'Director, tenga cuidado en los baños de esta planta, que hay unos cuantos gamberros liándola.',
    '¡Qué pasa, Dire! ¿Ha probado ya las cintas de correr del cubículo gigante del gimnasio?',
    '¡Hola, Director! Entre las siete piscinas y las ciento treinta pistas, este instituto parece un resort.',
    'Buenos días, señor Director. En nuestra letra hemos apostado a ver quién aprueba todo sin un solo parte.',
  ],
  profesor: [
    '¡Buenos días, Director! El ascensor central ha salvado nuestras rodillas en estas veinte plantas.',
    'Director, hoy tengo la clase hasta arriba, pero en cuanto ven su sombra atienden el doble.',
    '¡Hola, Director! Cuando baje pásese por la Sala de Profesores, que hay café recién hecho.',
    'Buenos días. Gracias por poner mano dura con los alumnos conflictivos de los baños.',
    'Director, entre nosotros: hay un par de chavales muy insolentes hoy, no dude en citarlos.',
    '¡Hola! Menuda maratón de clases de la A a la Z, pero este instituto es un orgullo.',
    'Qué tranquilidad da ver a Dirección patrullando desde la planta 19 hasta la piscina olímpica.',
    'Director, los alumnos de Educación Física están encantados con el gimnasio gigante y las siete piscinas.',
  ],
  cafeteria: [
    '¡Buenos días, Director! Le tengo reservado un café doble y tortilla recién cuajada.',
    '¡Director! Con clases hasta la letra Z y tanta piscina hemos servido quinientos bocadillos hoy.',
    'Buenas, jefe. Los que salen del gimnasio gigante arrasan con los batidos de plátano y los sándwiches.',
    '¡Hola, Director! Si los gamberros le dan dolor de cabeza, aquí tiene un descanso.',
  ],
  conserje: [
    'Ascensor revisado de la planta baja a la diecinueve, Director. Sube como la seda.',
    '¡Buenos días, Director! Ya han llenado casi todas las filas de asientos de su megadespacho.',
    'Director, acabo de revisar el filtro de las siete piscinas, la piscina olímpica y el gimnasio gigante.',
    'Todo en orden en el vestíbulo, Director. Si necesita subir rápido, tiene el ascensor aquí mismo.',
  ],
  bibliotecaria: [
    '¡Shhh! Buenos días, Director. Aquí se escucha hasta volar una mosca.',
    'Hola Director. Qué alegría ver alumnos leyendo de verdad entre tanto jaleo de estadios y piscinas.',
  ],
  comedor: [
    '¡Buenas, Director! Hoy el menú está espectacular y los nadadores repiten pasta todos los días.',
    'Director, en cuanto usted entra al comedor todo el mundo coge los cubiertos bien.',
    '¡Hola, Dire! Entre los deportistas del gimnasio y las veinte plantas no paramos de servir bandejas.',
  ],
  futbolista: [
    '¡Director, mire este caño! ¡Estamos entrenando para subir al Gran Estadio Principal!',
    '¡Gooool! ¡Señor Director, hasta la mini-grada se ha puesto en pie a aplaudir!',
    '¡Eh, eso era falta! ¡Director, pite usted penalti que aquí en las 50 pistas se juega duro!',
    '¡Pásamela al hueco! ¡Buenos días, Dire, hoy ganamos el torneo del IES ADRIAN NEIRA!',
  ],
  baloncestista: [
    '¡Triple limpio! ¿Ha visto eso, Director? En estas 35 canchas hay nivel NBA.',
    '¡Buenos días, Director! Si quiere tirarse unos libres con nosotros le pasamos el balón.',
    '¡Rebote mío! ¡Director, vigile al equipo azul que no paran de hacer pasos!',
  ],
  tenista: [
    '¡Ace directo a la línea! ¡Buenos días, Director, qué gozada las 45 pistas de tierra batida!',
    '¡Qué globazo, 40-15! Director, haga de juez de silla en el siguiente punto.',
  ],
  espectador: [
    '¡Qué espectáculo, Director! ¡Así da gusto tener gradas en cada pista, en el estadio y en la olímpica!',
    '¡Bravo, bravo! ¡Director, siéntese aquí con nosotros que la competición está al rojo vivo!',
    '¡Vamos equipo rojo! ¡Hola Director, menuda instalación de primer nivel tenemos este año!',
    '¡Increíble esta grada inmensa! Desde la fila de arriba se ven las ocho calles enteras.',
  ],
  artista: [
    '¡Probando micro, un dos, tres! ¡Hola Director, bienvenido al Pabellón de Espectáculos!',
    '¡Director! En cinco minutos empezamos el número musical, ¡el público está entregado!',
    '¡Qué honor tener al Director en primera fila del pabellón! ¡Subid las luces!',
  ],
  nadador: [
    '¡Brrr, el agua está perfecta hoy, Director! ¡Mire qué viraje acabo de hacer en la calle!',
    '¡Hola, Director! Estoy preparando los cien metros libres para el campeonato de la piscina olímpica.',
    '¡Glup! ¡Buenos días, Dire! Con siete piscinas y la olímpica no falta sitio para entrenar ni un segundo.',
    '¡A tope de brazadas, Director! La grada inmensa nos pone los pelos de punta cuando animan.',
  ],
  socorrista: [
    '¡Buenos días, Director! Ni un solo alumno corriendo por el borde mojado mientras yo vigile.',
    'Todo despejado en las calles de natación, Director. Calidad del agua y seguridad al cien por cien.',
    '¡Silbato listo, Director! Hace cinco minutos tuve que llamar la atención a un gamberro que hacía bombas.',
  ],
  gimnasio: [
    '¡Ufff, última serie de press banca! ¡Buenos días, Director, menuda pasada este gimnasio gigante!',
    '¡Hola, Dire! Llevo treinta minutos en la cinta y todavía me quedan diez rondas en el saco de boxeo.',
    '¡A hierro, Director! Tener este cubículo gigante de cristal en pleno patio motiva a todo el instituto.',
    '¡Buenas, señor Director! ¿Se anima a hacer unas dominadas o unos guantes en el ring?',
  ],
  entrenador: [
    '¡Buenos días, Director! El rendimiento físico de los alumnos se ha disparado con el gimnasio, la pista de atletismo y las piscinas.',
    'Director, estamos preparando a la selección del IES ADRIAN NEIRA para batir todos los récords este trimestre.',
    '¡Hola, jefe! En cuanto los chavales pisan la pista de atletismo o el gimnasio 10× se olvidan del móvil y entrenan de verdad.',
  ],
  atleta: [
    '¡A toda velocidad, Director! ¡Estoy bajando mi marca en los 400 metros lisos en esta pista olímpica!',
    '¡Buenos días, Dire! Con estas ocho calles de tartán y las vallas nuevas vamos directos al campeonato nacional.',
    '¡Cuidado con el carril interior, Director, que voy a tope de esprint hacia la línea de meta!',
    '¡Hola, Director! Cuando termine las series me paso al foso de salto de longitud y al salto de altura.',
  ],
  operador_parque: [
    '¡Bienvenidos a NeiraLand 7×, Director! Las dos Norias, las dos Montañas Rusas, la Carpa de Circo y las Torres de Caída Libre funcionan a pleno rendimiento.',
    '¡Hola, jefe! Los alumnos alucinan con el Barco Pirata y los Autos de Choque en el costado derecho del instituto.',
    '¡Todo revisado y seguro, Director! El Carrusel, las Sillas Voladoras y El Dragón están listos para el recreo.',
    '¡Buenos días, señor Director! Si ve a algún gamberro intentando colarse en la Montaña Rusa, dígame y lo frenamos.',
  ],
};

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

// =========================================================================
// MASSIVE COMBINATORIAL SCRIPT LIBRARY (MILLIONS OF RICH SPANISH VARIATIONS)
// =========================================================================
const RUDE_OPENERS = [
  '¿Y tú qué quieres ahora, listillo? ¿Me vas a soltar un sermón de abuelo aburrido porque no te hago caso?',
  '¡Anda, mira quién viene a molestar! El señor Director haciéndose el importante. ¿Qué narices buscas, pesado?',
  'Mira, tío, paso totalmente de tus charlitas de convivencia. Eres el director más plasta de toda la provincia.',
  '¿Te crees gracioso mirándome así? Hazme un favor y lárgate a tu despacho gigante a coleccionar partes, que das pena.',
  '¡Jajaja, qué susto, viene el jefe de pacotilla! Como me vuelvas a dirigir la palabra me río en tu cara.',
  'Oye, cabezón, ¿no tienes veinte plantas llenas de empollones a los que dar la lata? Déjame en paz ya.',
  '¡Qué pesadilla de tío! Ni en las piscinas ni en el gimnasio nos podemos librar de tus sermones de cartón.',
  '¿Vienes a vigilarme o es que te aburres en el ascensor subiendo y bajando todo el día? ¡Pírate ya!',
  '¡Mira qué cara de enfadado pones! Das menos miedo que un gatito mojado, señor Director.',
  'A ver, genio, suelta rápido la chapa que tengas que soltar, que tengo cosas mejores que hacer que escuchar tus tonterías.',
];

const RUDE_CONFRONT_REPLIES = [
  '¡Uy, qué miedo, se ha enfadado el señorito! ¿Y qué me vas a hacer, mandarme una cartita a casa? ¡Me importa un pimiento lo que escribas!',
  '¡Ja! Tú a mí no me das órdenes. Hablo como me da la gana y si no te gusta te tapas los oídos, pesado.',
  '¡Venga ya, no me hagas reír! Todos los de mi clase saben que solo sabes firmar papelitos con cara de enfadado.',
  '¿Respeto? El respeto se gana, y tú solo te paseas vigilando como un guardia aburrido. ¡Pírate de mi vista!',
  '¡Qué dramático te pones, Dire! Si me pones un parte lo enmarco en mi cuarto como trofeo, listillo.',
  '¡Blablabla, normas, convivencia, despacho! ¿No te sabes otro disco, abuelito? Qué pereza das.',
];

const RUDE_WHY_REPLIES = [
  '¿Que por qué estoy de tan mal humor? ¡Porque me han puesto tres exámenes seguidos, odio madrugar y encima vienes tú a pincharme!',
  'Porque estoy harto de este instituto gigante, de que los profes me tengan manía desde septiembre y de que nadie me deje respirar.',
  'Pues porque sí, porque me aburro como una ostra en clase y aquí fuera al menos nadie me suelta la chapa de Sintaxis.',
  'Mira, no te voy a contar mi vida, Dire. Solo quiero que suene el timbre, pillar mis cosas y desaparecer de aquí.',
  'Porque ayer el profe me quitó el móvil delante de toda la clase y ahora todos se creen con derecho a darme lecciones.',
  'Porque me da rabia que siempre me echen la culpa a mí aunque la mitad de la clase esté haciendo exactamente lo mismo.',
];

const WAITING_OFFICE_OPENERS = [
  'Hola, Director... llevo sentado en esta fila del despacho desde segunda hora. Le juro que lo que ha escrito el profesor está exageradísimo.',
  '¡Por fin sale de detrás de la mesa, Director! Con lo grande que es este despacho y tanta gente sentada esperando, parece una terminal de aeropuerto.',
  'Señor Director, ¿me toca pronto? Mis padres me van a castigar sin consola todo el mes como les mande un parte grave hoy...',
  'Buenas, Director. Aquí sentados en las sillas nos hemos hecho amigos los de 1º ESO y los de 2º Bach esperando a que nos llame.',
  'Director, por favor, atienda primero a los del fondo que yo todavía estoy ensayando mi disculpa para no ponerme nervioso.',
  '¡Qué solemnidad tiene este megadespacho, señor Director! Solo con ver la alfombra roja ya se me han quitado las ganas de volver a liarla.',
];

const BATHROOM_FLAVORS = [
  'Aquí en los baños siempre pasa lo mismo: la mitad vienen a lavarse las manos y la otra mitad se esconde del examen de Matemáticas.',
  'Menos mal que ha entrado usted a revisar los baños, Director. Hace cinco minutos había unos gamberros haciendo ruido y mojando el espejo.',
  'En un instituto de veinte plantas tener baños en cada piso salva vidas... aunque los más listillos los usan de club social clandestino.',
  'Por suerte ahora con el ascensor la gente ya no baja corriendo diez pisos para ir al baño en los cambios de clase.',
];

const STADIUM_FLAVORS = [
  '¡El Gran Estadio Principal es una auténtica pasada, Director! Aquí solo juegan los mejores cracks de todas las clases de la A a la Z, y las gradas rugen en cada gol.',
  '¿Ha visto el ambientazo de estas gradas? Parece una final europea. Todo el instituto sueña con que le convoquen para la selección del estadio.',
  'Desde los focos hasta el césped, este estadio es el orgullo del IES ADRIAN NEIRA. ¡Hoy el equipo rojo y el azul van a dejarse la piel!',
  'Me encanta que al salir del estadio tengas a un lado el Pabellón de Espectáculos y al otro el colosal cubículo 10× del gimnasio.',
];

const PAVILION_FLAVORS = [
  '¡Bienvenido al Pabellón de Espectáculos! Hoy tenemos música en directo, teatro improvisado y concurso de talentos con alumnos de todas las plantas.',
  'Aquí dentro se olvidan todos los exámenes y los partes. El escenario suena brutal y el público llena cada fila de asientos.',
  'Director, si se queda dos minutos va a ver el mejor número de guitarra y comedia del curso. ¡Hasta los profes de Guardia se cuelan a mirar!',
  'Esta semana ensayamos una obra sobre el propio IES ADRIAN NEIRA con humor sobre los partes y los viajes en ascensor hasta la planta 19.',
];

const OLYMPIC_POOL_FLAVORS = [
  '¡Mire qué barbaridad de grada inmensa, Director! Ocho alturas llenas de compañeros gritando mientras los ocho nadadores vuelan por las calles olímpicas.',
  'En esta Piscina Olímpica de Competición el cronómetro marca hasta las centésimas. Los mejores nadadores de cada curso entrenan aquí mañana y tarde.',
  'Cuando las gradas inmensas hacen la ola entera, ¡el eco del agua y los aplausos se oye hasta en las pistas de tenis del fondo!',
  'El entrenador dice que de estas ocho calles va a salir algún campeón nacional. ¡Qué orgullo tener una piscina olímpica así en el instituto!',
];

const SEVEN_POOLS_FLAVORS = [
  '¡Tener siete piscinas juntas en el patio es un sueño hecho realidad, Director! En una hacen waterpolo, en otra saltos, en otra sincronizada y en las demás natación libre.',
  'Gracias a que hay siete piscinas distintas nadie se estorba ni se golpea nadando, y siempre hay un socorrista atento en cada borde.',
  'Después de tres horas seguidas de Física y Latín en la planta 14, bajar en ascensor y darte unos largos aquí te resetea el cerebro entero.',
  'Algunos gamberros intentan colarse a tirar bombas sin gorro, pero los socorristas les tienen fichadísimos desde el primer minuto.',
];

const GIANT_GYM_FLAVORS = [
  '¡Este cubículo gigante de cristal en medio del patio es espectacular, Director! Tienes cintas de correr, press banca, jaulas de fuerza, bicis y hasta ring de boxeo.',
  'Lo mejor del Gimnasio Gigante es que entra luz natural por todas las paredes acristaladas mientras entrenas mirando al estadio y a las veinte plantas.',
  'Los entrenadores nos enseñan técnica correcta para que nadie se lesione levantando demasiado peso por chulería delante de los amigos.',
  'Antes muchos alumnos se quedaban aburridos sentados en los bancos del patio, y ahora todos hacen cola para entrenar en el ring o en las pesas.',
];

const ELEVATOR_AND_TOWER_FLAVORS = [
  '¡El ascensor central ha cambiado la historia del IES ADRIAN NEIRA! Antes llegar a 2º Bach Z en la planta 19 era una expedición de alpinismo.',
  'A veces en el ascensor coincidimos alumnos de 1º ESO A con los mayores de 2º Bach y nos contamos los exámenes del día mientras suben los pisos.',
  'Las vistas desde las plantas altas son impresionantes: ves el Parque de Atracciones 7×, el Gimnasio 10×, el Mega Parking 7×, las 8 piscinas y las 130 pistas a la vez.',
  'Con los pasillos de giro y taquillas de cada planta esto parece de verdad un gran instituto clásico pero a escala gigante.',
];

const FLOOR_CONTEXT_INTROS = [
  'En esta zona del edificio se nota muchísimo el ritmo del instituto:',
  'Si te fijas bien en el ambiente que tenemos hoy por aquí,',
  'Te voy a ser completamente sincero sobre cómo se vive este rincón del centro:',
  'Después de tantas semanas recorriendo el IES ADRIAN NEIRA,',
  'Entre nosotros, Director, que usted siempre escucha con atención:',
  'Lo comentábamos justo antes en el cambio de clase:',
];

const COURSE_STORY_MIDDLES = [
  'con clases desde la A hasta la Z en cada curso, siempre conoces gente nueva en cada cambio de hora',
  'el profesorado intenta mantener el nivel altísimo, aunque a veces cuesta seguir el ritmo de tantos temas',
  'cuando baja el rumor de los pasillos se nota que hay ganas de aprobar, pero los gamberros siempre intentan montar jaleo',
  'entre los proyectos en grupo, el gimnasio gigante, las siete piscinas y los torneos del patio, no hay ni un solo día aburrido',
  'la gente se organiza en grupos de estudio y comparte apuntes entre distintas letras del mismo curso',
  'desde que instalaron el ascensor hasta la planta 19 ya nadie llega sin aliento a primera hora',
  'los equipos deportivos de cada letra se pican sanamente por llenar la grada inmensa de la piscina olímpica y el estadio',
];

const COURSE_STORY_ENDINGS = [
  'y al final el buen ambiente depende muchísimo de cómo actúe Dirección cuando hace falta.',
  'así que se agradece un montón que usted se pare a escucharnos cara a cara.',
  'y ya le aviso que en el recreo de hoy se va a hablar de esto en las cincuenta pistas de fútbol y en las piscinas.',
  'por eso casi todo el mundo está orgulloso de estudiar y trabajar aquí.',
  'aunque siempre toca recordar a los cuatro rebeldes de turno que las instalaciones son para cuidarlas.',
];

const GOSSIP_LEADS = [
  'Me han soplado que en los baños de la tercera y quinta planta hay un grupo de chavales faltando al respeto a todo el que entra.',
  'Dicen que el delantero estrella de 2º Bach Z ha prometido marcar un gol de chilena hoy en el Gran Estadio Principal.',
  'Corre el rumor de que alguien pulsó todos los botones del ascensor desde Planta Baja hasta la 19ª y salió corriendo muerto de risa.',
  'En la cafetería comentan que hay lista de espera en las filas de asientos de su megadespacho porque hoy los profes han puesto mil avisos.',
  'Me han contado que los artistas del Pabellón de Espectáculos están preparando una canción sorpresa dedicada a usted, Director.',
  'En la Piscina Olímpica se rumorea que una alumna de 4º ESO M acaba de batir el récord histórico del instituto en 100 metros mariposa.',
  'Dos gamberros intentaron levantar la barra más pesada del Gimnasio Gigante sin discos de seguridad y el entrenador Bruno les pegó una bronca legendaria.',
  'En la pista de fútbol 17 hubo una discusión épica porque el balón voló por encima de la mini-grada y casi le da al bocadillo de un espectador.',
  'Se rumorea que unos gamberros de 3º ESO quieren retar a los de 4º ESO a un relevo clandestino en la Piscina 4 de waterpolo.',
  'Alguien de la planta 19 aseguró que desde el mirador panorámico se ven al mismo tiempo las 7 piscinas, la Olímpica, el Gimnasio Gigante y las 130 pistas.',
  'Dicen que el profesor de Historia se quedó encerrado leyendo en la biblioteca y casi llega tarde a su guardia de la planta 12.',
  'En el comedor escolar hoy han hecho pasta extra porque los nadadores y los del gimnasio se comen dos platos cada uno.',
];

const SPORTS_SCRIPTS = [
  'El deporte aquí es otro mundo, Director: 50 campos de fútbol con mini-grada, 35 de baloncesto, 45 de tenis, 7 piscinas, la Olímpica con esa grada inmensa y el Gimnasio Gigante.',
  'Yo intento alternar: dos días a la semana hago pesas y saco de boxeo en el cubículo gigante del gimnasio, y otros dos días nado largos en la Piscina 2.',
  'Lo más emocionante del trimestre es la gran final de natación en la Piscina Olímpica; cuando se llenan las ocho filas de la grada inmensa tiembla hasta el agua.',
  'En las cincuenta pistas de fútbol hay liga por letras de la A a la Z. ¡El campeón juega un partido de exhibición en el Gran Estadio Principal!',
  'Los entrenadores del gimnasio nos han montado rutinas por niveles para que tanto los de 1º ESO como los de 2º Bach progresen sin hacerse daño.',
  'Incluso los que antes odiaban Educación Física ahora bajan encantados a las piscinas o a tirar triples en las 35 canchas de baloncesto.',
];

const STUDIES_SCRIPTS = [
  'Esta semana viene cargadita: tenemos comentario de texto, examen de Matemáticas y exposición oral con diapositivas, pero con organización se saca.',
  'En mi curso hemos montado un grupo de repaso antes de bajar al patio; así cuando terminamos los ejercicios podemos disfrutar del gimnasio o las piscinas sin remordimientos.',
  'La verdad es que los profes aprietan bastante, sobre todo pensando en la Selectividad de 2º de Bachillerato, pero cuando preguntas dudas siempre te echan un cable.',
  'Lo único difícil es concentrarse en la última hora cuando miras por el ventanal y ves la Piscina Olímpica brillando al sol y el estadio lleno.',
  'Entre tantas aulas de la A a la Z hay muchísimo talento: unos son máquinas en Ciencias, otros en Literatura y otros brillan en el Pabellón de Espectáculos.',
  'Yo llevo todos los apuntes con colores y esquemas. Si algún día necesita delegados responsables para ayudar a los nuevos de 1º ESO, cuente conmigo.',
];

const ANECDOTE_SCRIPTS = [
  '¡No se va a creer lo que pasó ayer! Un alumno subió en el ascensor hasta la planta 18 pensando que era su aula y entró en mitad de un examen de 2º Bach X diciendo "perdón, me equivoqué de siglo".',
  'El lunes en la Piscina 3 un chaval intentó hacer un salto mortal espectacular y cayó de plancha levantando una ola que empapó hasta las zapatillas del socorrista.',
  'La semana pasada en el Gimnasio Gigante un profe intentó hacer una apuesta de flexiones contra el equipo de fútbol y acabó ganándoles a todos con aplausos incluidos.',
  'Un día se coló una paloma en el Pabellón de Espectáculos en pleno ensayo de teatro y se posó justo en el foco principal como si fuera la directora de escena.',
  'En el comedor hubo una tarde de silencio absoluto porque alguien dijo "viene el Director con diez partes en blanco" y resultó ser el conserje trayendo servilletas.',
  'En la Piscina Olímpica se cayó un gorro amarillo al fondo y tres nadadores compitieron buceando a ver quién lo rescataba antes bajo la ovación de la grada.',
];

const ADVICE_SCRIPTS = [
  'Si me permite un consejo humilde, Director: siga combinando mano firme con los gamberros que faltan al respeto y cercanía con quienes nos esforzamos cada día.',
  'Sería genial organizar una Olimpiada Adrian Neira anual que una el Gran Estadio, la Piscina Olímpica, las 7 piscinas, el Gimnasio 10× y las 130 pistas.',
  'Un tablón de récords en la entrada del Gimnasio Gigante y de la Piscina Olímpica motivaría todavía más a todas las clases de la A a la Z.',
  'Siga dándose paseos por los baños y usando el ascensor para aparecer por sorpresa en las plantas altas: eso mantiene a los problemáticos a raya al instante.',
  'Cuando felicita en persona a un alumno que trabaja bien, le alegra toda la semana y hace que el resto quiera imitarle.',
  'Deje siempre un rato de música tranquila en el Pabellón de Espectáculos para desconectar después de los exámenes trimestrales.',
];

const RULES_CHECK_SCRIPTS = [
  'Aquí las normas están clarísimas, Director: respeto absoluto a profes y compañeros, cero insultos, cuidar el material y mantener limpios los baños y vestuarios.',
  'En las piscinas está prohibidísimo correr por el bordillo o empujar a nadie al agua; en el gimnasio, obligatorio recoger las pesas y usar toalla en los bancos.',
  'En el ascensor damos prioridad a profes con material y a quien suba a las plantas más altas, y nada de apretar botones sin sentido.',
  'Todos sabemos que cualquier falta grave o insulto a Dirección acaba directo en las filas de espera de su megadespacho con parte firmado a casa.',
];

const DEEP_SUGGESTIONS_STUDENT = [
  'Si yo fuera Director por un día, pondría un campeonato oficial con trofeo gigante en el Gran Estadio y finales retransmitidas en la Piscina Olímpica.',
  'Lo que más valoramos es que sea duro con los gamberros que insultan y molestan, pero justo con los que venimos a estudiar y pasarlo bien.',
  'Ahora que tenemos ascensor para las veinte plantas, siete piscinas, piscina olímpica y gimnasio gigante, ¡este es sin duda el mejor instituto del país!',
  'Cuando usted entra en clase o se para a charlar con nosotros mirando a los ojos, el respeto sube al instante mucho más que con gritos.',
];

const DEEP_SUGGESTIONS_STAFF = [
  'Con 156 aulas de la A a la Z en 20 plantas, el nuevo ascensor central ha multiplicado la puntualidad y la presencia de guardias en todos los pisos.',
  'Los alumnos problemáticos que insultan en pasillos, baños o gimnasio solo entienden un parte bien fundamentado enviado directamente a sus familias.',
  'El megadespacho con filas de espera ha sido un acierto total: los alumnos llegan más calmados cuando ven el orden y la solemnidad de Dirección.',
  'Coordinar 130 pistas, 7 piscinas, la Piscina Olímpica con su grada inmensa, el Pabellón y el Gimnasio Gigante convierte este centro en un referente único.',
];

function getOpenerByPersonality(npc: NpcProfile, rng: () => number): string {
  if (npc.isRude || npc.role === 'gamberro' || npc.personality === 'gamberro') {
    return pick(RUDE_OPENERS, rng);
  }
  if (npc.isWaitingInOffice) {
    return pick(WAITING_OFFICE_OPENERS, rng);
  }
  if (npc.role === 'nadador') {
    return pick(
      [
        `¡Hola, Director! Perdón si salpico un poco desde ${npc.courseOrDept}. Estoy haciendo series de velocidad y el agua está increíble hoy.`,
        `¡Buenas, señor Director! Qué lujo tener siete piscinas y esta piscina olímpica para entrenar cada día. ¿Viene a cronometrarnos un largo?`,
        `¡Director! Cuando miras hacia arriba y ves esa grada inmensa animando, te salen fuerzas hasta en la última piscina.`,
      ],
      rng,
    );
  }
  if (npc.role === 'socorrista') {
    return pick(
      [
        `¡Buenos días, Director! Todo bajo control en ${npc.courseOrDept}. Temperatura del agua óptima, calles despejadas y cero incidentes graves.`,
        `Hola, Director. Me alegra que supervise la zona acuática: con siete piscinas y la olímpica a pleno rendimiento, la disciplina en el borde es sagrada.`,
      ],
      rng,
    );
  }
  if (npc.role === 'gimnasio') {
    return pick(
      [
        `¡Buenas, Director! Estoy terminando mi circuito en el Gimnasio Gigante: veinte minutos de cinta, pesas y unos asaltos al saco de boxeo.`,
        `¡Qué pasada este cubículo gigante acristalado, Director! Da gusto entrenar aquí en el patio rodeado de compañeros con tantas ganas.`,
        `¡Hola, Dire! No se preocupe que recojo todas las mancuernas al terminar, aquí respetamos las normas del gimnasio al cien por cien.`,
      ],
      rng,
    );
  }
  if (npc.role === 'entrenador') {
    return pick(
      [
        `¡Buenos días, Director! Bienvenido a ${npc.courseOrDept}. Los chicos y chicas están demostrando una disciplina y una forma física admirables.`,
        `Hola, señor Director. Qué acierto haber construido el Gimnasio Gigante y la Piscina Olímpica con grada inmensa: el deporte ha transformado la convivencia del centro.`,
      ],
      rng,
    );
  }
  if (npc.roomId.startsWith('bano_')) {
    return pick(
      [
        `¡Hola, Director! Solo venía a lavarme las manos rápido antes de volver a ${npc.courseOrDept}, lo prometo.`,
        `Buenas, señor Director. Qué susto me ha dado al entrar a los baños, pensé que venía buscando a los gamberros del pasillo.`,
      ],
      rng,
    );
  }
  if (npc.role === 'artista') {
    return pick(
      [
        `¡Señor Director! ¡Qué subidón verle aquí en el Pabellón de Espectáculos! Estamos ensayando el gran número de hoy y el público está volcado.`,
        `¡Bienvenido al escenario, Director! Hoy actuamos frente a decenas de compañeros de todas las plantas. ¿Le apetece quedarse a ver la función?`,
      ],
      rng,
    );
  }
  if (npc.role === 'espectador') {
    return pick(
      [
        `¡Hola, Director! Desde esta grada se ve todo de maravilla. Hoy la competición está siendo inolvidable.`,
        `¡Buenas, Dire! Menudo ambiente tenemos aquí sentado con toda la afición animando sin parar.`,
        `¡Director! ¡Qué locura de instalación tenemos este curso, esto parece un campeonato internacional!`,
      ],
      rng,
    );
  }
  if (npc.isStaff) {
    return pick(
      [
        `¡Buenos días, Director! Qué alegría verle por ${npc.courseOrDept}. Con el nuevo ascensor recorrer las veinte plantas es una maravilla.`,
        `Hola, Director. Me alegra poder hablar con usted un momento con calma; entre tantas clases de la A a la Z siempre surgen cosas interesantes que comentar.`,
        `Buenas, Director. Si necesita un informe rápido sobre cómo se están portando los grupos o si algún gamberro está dando guerra, dígame.`,
      ],
      rng,
    );
  }

  switch (npc.personality) {
    case 'empollon':
      return `¡Buenos días, Director! Estaba repasando los esquemas de ${npc.courseOrDept}. Me encanta cuando se para a charlar con nosotros sobre cómo va el curso.`;
    case 'gracioso':
      return `¡Hombre, el mismísimo Director en persona! Pensaba que venía a retarme a una carrera en la Piscina Olímpica o a invitarme a un bocadillo en cafetería.`;
    case 'rebelde':
      return `Ehhh... hola, Director. Que conste que esta vez no he roto nada ni he pulsado todos los botones del ascensor, así que espero que solo venga a hablar tranquilo.`;
    case 'deportista':
      return `¡Buenas, Dire! Aquí dejándonos la piel en ${npc.courseOrDept}. ¡Entre las 130 pistas, las 7 piscinas, la Olímpica y el Gimnasio Gigante no paramos!`;
    case 'cotilla':
      return `¡Director, justo la persona con la que quería hablar! Si supiera los líos y récords que se cuentan hoy desde la planta 19 hasta las piscinas...`;
    case 'agotado':
      return `Buenos días, Director... menos mal que han puesto el ascensor hasta la planta ${npc.floor}, porque hoy llevaba la mochila cargada de libros hasta los topes.`;
    default:
      return `¡Hola, Director! Qué bien que se pase por aquí a saludar. Soy de ${npc.courseOrDept} y hoy el día está llenísimo de actividad.`;
  }
}

function getLocationFlavor(npc: NpcProfile, rng: () => number): string {
  if (npc.roomId.startsWith('bano_')) return pick(BATHROOM_FLAVORS, rng);
  if (npc.roomId === 'estadio_principal') return pick(STADIUM_FLAVORS, rng);
  if (npc.roomId === 'pabellon_espectaculos') return pick(PAVILION_FLAVORS, rng);
  if (npc.roomId === 'piscina_olimpica') return pick(OLYMPIC_POOL_FLAVORS, rng);
  if (npc.roomId === 'complejo_piscinas') return pick(SEVEN_POOLS_FLAVORS, rng);
  if (npc.roomId === 'gimnasio_gigante') return pick(GIANT_GYM_FLAVORS, rng);
  if (npc.roomId === 'vestibulo' || npc.roomId === 'ascensor_central') {
    return pick(ELEVATOR_AND_TOWER_FLAVORS, rng);
  }
  if (npc.roomId === 'despacho') {
    return 'Este megadespacho de Dirección impone muchísimo: con la alfombra roja, el escritorio al fondo y todas estas filas de sillas llenas de alumnos esperando, nadie se atreve a levantar la voz.';
  }
  if (npc.roomId === 'patio_futbol') {
    return 'Las cincuenta pistas de fútbol con sus mini-gradas son una locura. Siempre hay amigos sentados animando cada partido y ojeadores buscando talentos para el Gran Estadio Principal.';
  }
  if (npc.roomId === 'patio_baloncesto') {
    return 'En las treinta y cinco pistas de baloncesto no paran de sonar triples y tableros. Cada recreo se montan torneos de tres contra tres entre clases de la A a la Z.';
  }
  if (npc.roomId === 'patio_tenis') {
    return 'Las cuarenta y cinco pistas de tenis de tierra batida son el lugar favorito de los que buscan duelos elegantes. Cuando hace sol parece un Grand Slam escolar.';
  }
  if (npc.roomId === 'cafeteria') {
    return 'La cafetería nunca descansa: con veinte plantas, el gimnasio gigante y ocho piscinas, aquí se despachan bocadillos, fruta y cafés a velocidad de vértigo.';
  }
  if (npc.roomId === 'comedor') {
    return 'En el comedor escolar todo funciona como un reloj por turnos, aunque siempre hay que vigilar que los más gamberros no escondan el postre de otros.';
  }
  if (npc.roomId === 'sala_profes') {
    return 'La Sala de Profesores es el cuartel general del claustro. Entre exámenes corregidos y tazas de café, aquí se comentan las últimas hazañas de cada clase y quién ha aparcado mejor en el parking.';
  }
  if (npc.roomId === 'parque_atracciones') {
    return '¡Este Parque de Atracciones 7× NeiraLand en el costado derecho del IES ADRIAN NEIRA es descomunal! Tiene dos Norias Gigantes, dos Montañas Rusas, dos Torres de Caída Libre, Péndulo Gigante, Carpa de Circo, Casa del Terror, dos Barcos Pirata, Carruseles, Sillas Voladoras y Autos de Choque.';
  }
  if (npc.roomId === 'pista_atletismo') {
    return 'La Pista de Atletismo del costado izquierdo es de nivel olímpico: ocho calles de tartán rojo impecables, zona de vallas, foso de longitud, salto de altura, círculo de lanzamiento de peso, podio y una grada cubierta con el público animando cada vuelta.';
  }
  if (npc.roomId === 'parking_profesores') {
    return '¡Menudo Mega Parking 7× tenemos ahora en el IES ADRIAN NEIRA! Caben 360 coches de profesores entre la explanada sur y el inmenso aparcamiento norte, y justo en la plaza dorada VIP está su coche oficial listo para salir y conducir por todo el patio.';
  }

  return `${pick(FLOOR_CONTEXT_INTROS, rng)} ${pick(COURSE_STORY_MIDDLES, rng)}, ${pick(COURSE_STORY_ENDINGS, rng)} (Planta ${npc.floor === 0 ? 'Baja' : `${npc.floor}ª`}).`;
}

function getPersonalReply(npc: NpcProfile, rng: () => number): string {
  if (npc.isRude || npc.role === 'gamberro') {
    return pick(RUDE_WHY_REPLIES, rng);
  }
  if (npc.role === 'atleta') {
    return `Pues aquí en ${npc.courseOrDept} llevo ya diez vueltas al óvalo de atletismo, Director. El tartán nuevo agarra de maravilla y esta tarde quiero probar también el salto de altura y las vallas.`;
  }
  if (npc.role === 'operador_parque') {
    return `En ${npc.courseOrDept} no paramos ni un segundo, Director. Comprobamos arneses, frenos y colas en la Noria, la Montaña Rusa y la Caída Libre para que los estudiantes disfruten al máximo con seguridad total.`;
  }
  if (npc.role === 'nadador') {
    return `Pues aquí en ${npc.courseOrDept} llevo ya mil quinientos metros nadados hoy, Director. Entre el entrenamiento de crol, espalda y salidas desde el poyete acabo cansadísimo pero feliz.`;
  }
  if (npc.role === 'gimnasio') {
    return `Hoy toca día completo de fuerza y cardio en el Gimnasio Gigante, Director. Me encanta empezar con quince minutos en cinta, pasar por las barras y cerrar en el ring de boxeo.`;
  }
  if (npc.role === 'socorrista' || npc.role === 'entrenador') {
    return `En ${npc.courseOrDept} no bajamos la guardia ni un segundo, Director. Supervisamos técnica, seguridad y compañerismo para que cientos de alumnos disfruten del deporte sin ningún percance.`;
  }
  if (npc.isStaff) {
    return `En ${npc.courseOrDept} no paramos ni un segundo, Director. Preparo actividades prácticas cada semana para que hasta los alumnos más distraídos se enganchen, y además el parking de profesores es comodísimo.`;
  }
  return `Pues en ${npc.courseOrDept} vamos a tope, Director. Cuando terminamos las clases nos encanta pasarnos por la pista de atletismo, el parque de atracciones o verle pasar con su coche oficial por la avenida del patio.`;
}

function getPrincipalOpinionReply(
  npc: NpcProfile,
  partesSentCount: number,
  orderScore: number,
  rng: () => number,
): string {
  if (npc.isRude || npc.role === 'gamberro') {
    return partesSentCount > 0
      ? `¿Que qué opino de ti? ¡Que eres un pesado con obsesión por los sellos rojos! Llevas ${partesSentCount} parte${partesSentCount === 1 ? '' : 's'} hoy y todavía te crees el héroe del instituto.`
      : `Pues que mucho hablar y cero acción, Dire. Ni un solo parte has puesto hoy... ¡así cualquiera se pasea de jefe en ascensor por las veinte plantas!`;
  }
  if (partesSentCount === 0) {
    return pick(
      [
        `De momento está siendo un director súper dialogante: cero partes enviados todavía. Eso sí, tenga ojo con los gamberros de los baños y el gimnasio, que se confían rápido.`,
        `Por las clases comentan que usted prefiere escuchar antes de sancionar. Con el orden al ${Math.round(orderScore)}%, el ambiente general es muy bueno.`,
      ],
      rng,
    );
  }
  if (partesSentCount >= 5) {
    return `¡Bua, Director, su fama ya ha subido en ascensor hasta la planta 19! Todo el mundo sabe que lleva ${partesSentCount} partes enviados a casa y que el orden está al ${Math.round(orderScore)}%. Los conflictivos ya se lo piensan dos veces.`;
  }
  return `Se habla muy bien de su gestión, Director. Ha tramitado ${partesSentCount} parte${partesSentCount === 1 ? '' : 's'} con criterio, mantiene el orden al ${Math.round(orderScore)}% y además se para a hablar de tú a tú con la gente.`;
}

const DIRECTOR_QUESTIONS: Record<Exclude<DialogueAction, 'close'>, string> = {
  personal: '¿Qué tal llevas el día y tu actividad en el centro?',
  room_talk: '¿Cómo ves el ambiente por esta zona del instituto?',
  gossip: '¿Te has enterado de alguna incidencia, lío o rumor importante hoy?',
  principal_opinion: 'Dime con sinceridad: ¿qué se comenta sobre mi trabajo como Director?',
  followup_deep: 'Cuéntame algo más: ¿qué mejorarías del IES ADRIAN NEIRA?',
  ask_sports: '¿Qué te parecen las instalaciones deportivas, las 7 piscinas, la Olímpica y el Gimnasio Gigante?',
  ask_studies: '¿Cómo lleváis los exámenes, trabajos y clases de la A a la Z esta semana?',
  ask_facilities: '¿Qué tal funciona el nuevo ascensor de 20 plantas y el resto de instalaciones?',
  ask_anecdote: 'Cuéntame alguna anécdota divertida o curiosa que haya pasado últimamente por aquí.',
  ask_advice: 'Si pudieras darme un consejo o idea para dirigir mejor este mega-instituto, ¿cuál sería?',
  check_rules: '¿Se están respetando bien las normas de seguridad y convivencia por aquí?',
  confront_insult: '¡Basta ya! A la Dirección no se le insulta ni se le falta al respeto. Corrige ese tono inmediatamente.',
  ask_why_rude: '¿Se puede saber por qué vienes con esa actitud tan agresiva hoy?',
  praise: 'Muy buena actitud hoy. Sigue dando ejemplo al resto del instituto.',
  scold: 'Atención: mantén el orden y respeta las normas de convivencia.',
  cite_office: 'Se acabó. Vas directo a sentarte en la fila de mi Despacho: te voy a abrir un parte disciplinario ahora mismo.',
};

function buildOptionsForNpc(
  npc: NpcProfile,
  citedAlready: boolean,
  askedTopics: DialogueAction[],
): DialogueOption[] {
  const opts: DialogueOption[] = [];

  if (npc.isRude || npc.role === 'gamberro') {
    if (!askedTopics.includes('confront_insult')) {
      opts.push({
        id: 'confront_insult',
        label: '¡A mí no me insultes! Exigir respeto inmediato',
        action: 'confront_insult',
      });
    }
    if (!askedTopics.includes('ask_why_rude')) {
      opts.push({
        id: 'ask_why_rude',
        label: 'Preguntar por qué tiene esa actitud tan chula',
        action: 'ask_why_rude',
      });
    }
    if (!askedTopics.includes('principal_opinion')) {
      opts.push({
        id: 'principal_opinion',
        label: '¿Qué problema tienes conmigo como Director?',
        action: 'principal_opinion',
      });
    }
    if (!askedTopics.includes('check_rules')) {
      opts.push({
        id: 'check_rules',
        label: 'Recordarle el reglamento del instituto',
        action: 'check_rules',
      });
    }
    if (!citedAlready) {
      opts.push({
        id: 'cite_office',
        label: '¡PARTE MUY GRAVE! Mandar ahora mismo al Despacho',
        action: 'cite_office',
      });
    }
    opts.push({ id: 'close', label: 'Cortar la discusión y seguir patrullando', action: 'close' });
    return opts;
  }

  // Deterministic rich subset of topics tailored to role & conversation turn so every chat feels deep and fresh!
  const isAthletic =
    npc.role === 'nadador' ||
    npc.role === 'socorrista' ||
    npc.role === 'gimnasio' ||
    npc.role === 'entrenador' ||
    npc.role === 'futbolista' ||
    npc.role === 'baloncestista' ||
    npc.role === 'tenista';

  if (!askedTopics.includes('personal')) {
    opts.push({
      id: 'personal',
      label: npc.isStaff ? '¿Cómo va la jornada laboral hoy?' : '¿Cómo llevas el día por el instituto?',
      action: 'personal',
    });
  }
  if (!askedTopics.includes('room_talk')) {
    opts.push({
      id: 'room_talk',
      label: 'Preguntar por el ambiente de esta zona',
      action: 'room_talk',
    });
  }
  if (isAthletic && !askedTopics.includes('ask_sports')) {
    opts.push({
      id: 'ask_sports',
      label: 'Hablar sobre piscinas, gimnasio y deporte',
      action: 'ask_sports',
    });
  } else if (!isAthletic && !askedTopics.includes('ask_studies')) {
    opts.push({
      id: 'ask_studies',
      label: '¿Cómo van los exámenes y clases de la A a la Z?',
      action: 'ask_studies',
    });
  }
  if (!askedTopics.includes('ask_facilities')) {
    opts.push({
      id: 'ask_facilities',
      label: '¿Qué tal el ascensor de 20 plantas y las nuevas zonas?',
      action: 'ask_facilities',
    });
  }
  if (!askedTopics.includes('gossip')) {
    opts.push({
      id: 'gossip',
      label: '¿Alguna incidencia, récord o rumor importante?',
      action: 'gossip',
    });
  }
  if (askedTopics.length >= 1 && !askedTopics.includes('ask_anecdote')) {
    opts.push({
      id: 'ask_anecdote',
      label: 'Pedir una anécdota divertida del instituto',
      action: 'ask_anecdote',
    });
  }
  if (askedTopics.length >= 1 && !askedTopics.includes('principal_opinion')) {
    opts.push({
      id: 'principal_opinion',
      label: '¿Qué opina la gente de mi labor como Director?',
      action: 'principal_opinion',
    });
  }
  if (askedTopics.length >= 2 && !askedTopics.includes('ask_advice')) {
    opts.push({
      id: 'ask_advice',
      label: 'Pedir consejo para mejorar el IES ADRIAN NEIRA',
      action: 'ask_advice',
    });
  }
  if (askedTopics.length >= 2 && !askedTopics.includes('followup_deep')) {
    opts.push({
      id: 'followup_deep',
      label: 'Profundizar en la vida del instituto',
      action: 'followup_deep',
    });
  }

  // Keep modal compact & crisp (max 5 topic buttons + action buttons)
  const trimmed = opts.slice(0, 5);

  if (!npc.isStaff) {
    if (!askedTopics.includes('praise') && !npc.misbehaving) {
      trimmed.push({
        id: 'praise',
        label: 'Felicitar por su actitud ejemplar',
        action: 'praise',
      });
    }
    if (!askedTopics.includes('scold')) {
      trimmed.push({
        id: 'scold',
        label: 'Recordar las normas de convivencia',
        action: 'scold',
      });
    }
    if (!citedAlready) {
      trimmed.push({
        id: 'cite_office',
        label: '¡Al despacho ahora mismo! (Citar para parte)',
        action: 'cite_office',
      });
    }
  } else {
    if (!askedTopics.includes('check_rules')) {
      trimmed.push({
        id: 'check_rules',
        label: 'Revisar seguridad y normas de esta zona',
        action: 'check_rules',
      });
    }
    if (!askedTopics.includes('praise')) {
      trimmed.push({
        id: 'praise',
        label: 'Agradecer su dedicación al centro',
        action: 'praise',
      });
    }
  }

  trimmed.push({ id: 'close', label: 'Despedirse y seguir recorriendo el instituto', action: 'close' });
  return trimmed;
}

export function getRoleLabel(role: NpcRole): string {
  return ROLE_LABELS[role];
}

export function getProximityGreeting(
  npc: NpcProfile,
  partesSentCount: number,
  rng: () => number = Math.random,
): string {
  if (npc.isRude || npc.role === 'gamberro') {
    return pick(RUDE_PROXIMITY_INSULTS, rng);
  }
  if (npc.misbehaving && !npc.isStaff && rng() < 0.6) {
    return '¡Uy, que viene el Director hacia aquí! ¡Disimulad rápido o acabamos en la fila de su despacho!';
  }
  if (partesSentCount >= 3 && !npc.isStaff && rng() < 0.25) {
    return `¡Cuidado, que el Director ya lleva ${partesSentCount} partes enviados hoy a las familias!`;
  }
  return pick(PROXIMITY_GREETINGS[npc.role], rng);
}

export function createInitialDialogue(
  npc: NpcProfile,
  citedAlready: boolean,
  rng: () => number = Math.random,
): ActiveDialogue {
  const opener = getOpenerByPersonality(npc, rng);
  return {
    npc,
    subContext: `${ROLE_LABELS[npc.role]} · ${npc.courseOrDept}`,
    personalityLabel: PERSONALITY_LABELS[npc.personality],
    turns: [{ speaker: 'npc', name: npc.name, text: opener }],
    options: buildOptionsForNpc(npc, citedAlready, []),
    citedAlready,
    askedTopics: [],
    turnCount: 1,
  };
}

export function advanceDialogue(
  current: ActiveDialogue,
  action: DialogueAction,
  context?: { partesSentCount?: number; orderScore?: number; rng?: () => number },
): { next: ActiveDialogue | null; shouldCiteToOffice: boolean; orderDelta: number } {
  if (action === 'close') {
    return { next: null, shouldCiteToOffice: false, orderDelta: 0 };
  }

  const rng = context?.rng ?? Math.random;
  const partesSent = context?.partesSentCount ?? 0;
  const orderScore = context?.orderScore ?? 76;
  const npc = current.npc;

  let reply = '';
  let shouldCiteToOffice = false;
  let citedAlready = current.citedAlready;
  let orderDelta = 0;

  switch (action) {
    case 'personal':
      reply = getPersonalReply(npc, rng);
      break;
    case 'room_talk':
      reply = getLocationFlavor(npc, rng);
      break;
    case 'gossip':
      reply = pick(GOSSIP_LEADS, rng);
      break;
    case 'ask_sports':
      reply = pick(SPORTS_SCRIPTS, rng);
      break;
    case 'ask_studies':
      reply = pick(STUDIES_SCRIPTS, rng);
      break;
    case 'ask_facilities':
      reply = pick(ELEVATOR_AND_TOWER_FLAVORS, rng);
      break;
    case 'ask_anecdote':
      reply = pick(ANECDOTE_SCRIPTS, rng);
      break;
    case 'ask_advice':
      reply = pick(ADVICE_SCRIPTS, rng);
      break;
    case 'check_rules':
      reply =
        npc.isRude || npc.role === 'gamberro'
          ? '¡Bla, bla, reglamento! Me sé tus normas de memoria y me siguen dando exactamente igual, señorito.'
          : pick(RULES_CHECK_SCRIPTS, rng);
      break;
    case 'principal_opinion':
      reply = getPrincipalOpinionReply(npc, partesSent, orderScore, rng);
      break;
    case 'followup_deep':
      reply = npc.isStaff
        ? pick(DEEP_SUGGESTIONS_STAFF, rng)
        : pick(DEEP_SUGGESTIONS_STUDENT, rng);
      break;
    case 'confront_insult':
      reply = pick(RUDE_CONFRONT_REPLIES, rng);
      orderDelta = 1;
      break;
    case 'ask_why_rude':
      reply = pick(RUDE_WHY_REPLIES, rng);
      break;
    case 'praise':
      reply = npc.isStaff
        ? `Muchas gracias, Director. Que Dirección reconozca el esfuerzo del equipo da muchísima energía para seguir adelante.`
        : `¡Gracias, Director! Qué orgullo escuchar eso delante de mis compañeros. ¡Seguiré esforzándome al máximo!`;
      orderDelta = 1;
      break;
    case 'scold':
      reply = npc.misbehaving
        ? `Vale, vale, tiene razón, Director. Dejo de montar alboroto ahora mismo y vuelvo a lo mío sin rechistar.`
        : `¡Entendido, Director! Por mi parte cumplo las normas al pie de la letra, avisaré si veo algún gamberro liándola.`;
      orderDelta = npc.misbehaving ? 2 : 0;
      break;
    case 'cite_office':
      reply =
        npc.isRude || npc.role === 'gamberro'
          ? `¡Bah, qué pesado eres! Vale, ya cojo el ascensor hasta tu despacho gigante a sentarme en la fila, pero esto no se va a quedar así... ¡menudo rollo de director!`
          : npc.misbehaving
            ? `¡Agh, qué mala suerte...! Está bien, Director, bajo ahora mismo a sentarme en las sillas de su despacho para que rellene el parte.`
            : `¿Al despacho ahora mismo? Bueno... no voy a discutirle, voy bajando a la sala de espera de Dirección.`;
      shouldCiteToOffice = !current.citedAlready;
      citedAlready = true;
      orderDelta = npc.isRude ? 3 : 1;
      break;
  }

  const nextAsked = current.askedTopics.includes(action)
    ? current.askedTopics
    : [...current.askedTopics, action];

  const nextTurns = [
    ...current.turns,
    { speaker: 'director' as const, name: 'Director', text: DIRECTOR_QUESTIONS[action] },
    { speaker: 'npc' as const, name: npc.name, text: reply },
  ];

  return {
    next: {
      ...current,
      turns: nextTurns,
      citedAlready,
      askedTopics: nextAsked,
      turnCount: current.turnCount + 1,
      options: buildOptionsForNpc(npc, citedAlready, nextAsked),
    },
    shouldCiteToOffice,
    orderDelta,
  };
}
