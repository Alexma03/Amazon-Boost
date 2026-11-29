import type { Guide } from './guides';
import { agencyFacts } from './agency-facts.ts';

const training = '/servicios/formacion-amazon-empresas/';
const management = '/servicios/gestion-de-cuenta/';

export const teamGuides20261129: Guide[] = [
  {
    slug: 'curso-amazon-seller-central-empresas', path: '/guias/curso-amazon-seller-central-empresas/', updatedAt: '2026-11-29',
    title: 'Curso de Amazon Seller Central para empresas: qué opción elegir',
    metaTitle: 'Curso Amazon Seller Central para empresas: cómo elegir',
    description: 'Compara cursos grabados, másteres, recursos gratuitos de Amazon y formación a medida sobre tu propia cuenta. Qué necesita aprender un equipo para llevar Amazon con criterio.',
    category: 'Contratar ayuda y formación', service: training,
    answer: 'Para una empresa que vende o va a vender en Amazon, la mejor formación es la que se hace sobre su propia cuenta y sus productos. Los recursos gratuitos de Amazon sirven para la base, los cursos grabados para entender conceptos y la formación a medida para tomar decisiones reales. Elige según el nivel del equipo y lo que tenga que hacer después de la formación.',
    table: { caption: 'Cuatro formas de aprender Amazon', headings: ['Opción', 'Encaja cuando', 'Límite'], rows: [
      ['Recursos gratuitos de Amazon', 'El equipo empieza de cero.', 'Generales, no responden a vuestra cuenta.'],
      ['Curso grabado', 'Se necesita una base estructurada y barata.', 'Sin práctica sobre vuestros datos ni seguimiento.'],
      ['Máster o programa largo', 'Alguien se va a dedicar al ecommerce en general.', 'Amazon suele ser una parte pequeña del temario.'],
      ['Formación a medida sobre la cuenta', 'El equipo tiene que gestionar Amazon de verdad.', 'Requiere tiempo del equipo y una inversión mayor.'],
    ] },
    sections: [
      { id: 'objetivo', title: 'Primero, define qué tendrá que hacer el equipo', paragraphs: ['No es lo mismo saber qué es Seller Central que gestionar el catálogo, interpretar informes o decidir un presupuesto de Amazon Ads. Antes de elegir un curso, escribe las tareas que el equipo tendrá que asumir y con qué autonomía.', 'Esa lista es la que permite comparar opciones. Un curso que no cubre esas tareas será barato, pero el equipo seguirá dependiendo de otra persona para decidir.'] },
      { id: 'gratis', title: 'Lo que puedes aprender gratis', paragraphs: ['Amazon ofrece Seller University con vídeos y guías para vendedores, y Amazon Ads ofrece una consola de aprendizaje gratuita con cursos y certificaciones sobre sus productos publicitarios. Son la mejor base para conceptos y para la terminología.', 'Su límite es que no conocen vuestra cuenta: no os dirán qué producto priorizar, qué campaña está perdiendo margen ni qué incidencia resolver primero.'], source: 0 },
      { id: 'a-medida', title: 'Cuándo compensa una formación a medida', paragraphs: ['Compensa cuando el equipo va a llevar la cuenta y necesita aprender con sus propios datos: catálogo, informes, campañas y decisiones de stock. Cada sesión parte de un problema real y termina con una tarea que el equipo hace sola.', `En Amznboost la formación para empresas es un programa de 3 meses, desde 350 € + IVA al mes, con sesiones por videollamada sobre vuestra propia cuenta de Seller Central. ${agencyFacts.independenceNotice}`] },
      { id: 'medir', title: 'Cómo saber si la formación ha funcionado', paragraphs: ['Mide la autonomía, no las horas de curso: qué tareas hace ahora el equipo sin ayuda, qué decisiones toma con datos y qué errores han desaparecido. Fija dos o tres tareas de referencia al principio y revísalas al final.', 'Si al terminar sigue habiendo áreas que el equipo no puede asumir, es más honesto delegarlas que alargar la formación indefinidamente.'], bullets: ['Tareas que el equipo hace solo.', 'Informes que sabe leer y explicar.', 'Decisiones tomadas con datos propios.', 'Incidencias que resuelve sin ayuda.'] },
    ],
    checklist: ['Lista de tareas que el equipo debe asumir.', 'Nivel de partida de cada persona.', 'Recursos gratuitos de Amazon revisados.', 'Formación elegida según las tareas, no por precio.', 'Tareas de referencia para medir el progreso.'],
    faqs: [
      { question: '¿Basta con las certificaciones gratuitas de Amazon Ads?', answer: 'Son una buena base sobre publicidad, pero no cubren catálogo, stock, incidencias ni rentabilidad de vuestra cuenta. Combínalas con práctica sobre vuestros datos.' },
      { question: '¿Cuánto cuesta la formación de Amznboost?', answer: 'El programa de 3 meses parte de 350 € + IVA al mes. La propuesta concreta se cierra tras una primera conversación gratuita.' },
    ],
    related: ['plan-formacion-equipo-amazon', 'formacion-amazon-ads-equipos', 'equipo-interno-amazon-roles', 'agencia-amazon-vs-consultor', 'externalizar-amazon-ads-gestion-integral'],
    sources: [
      { label: 'Amazon España: Seller University', url: 'https://sell.amazon.es/vender-online/seller-university' },
      { label: 'Amazon Ads: consola de aprendizaje', url: 'https://advertising.amazon.com/resources/learning-console' },
    ],
  },
  {
    slug: 'formacion-amazon-ads-equipos', path: '/guias/formacion-amazon-ads-equipos/', updatedAt: '2026-11-29',
    title: 'Formación en Amazon Ads para equipos: qué debe aprender cada persona',
    metaTitle: 'Formación en Amazon Ads para equipos de empresa',
    description: 'Qué necesita aprender un equipo para gestionar Amazon Ads: estructura de campañas, términos de búsqueda, presupuesto y lectura de resultados ligada al margen.',
    category: 'Contratar ayuda y formación', service: training, relatedServices: ['/servicios/gestion-de-ppc/'],
    answer: 'Un equipo que gestiona Amazon Ads necesita dominar cuatro cosas: cómo se estructuran las campañas, cómo se leen los términos de búsqueda, cómo se decide el presupuesto y cómo se conectan los resultados con el margen. Las certificaciones gratuitas de Amazon Ads cubren la base; la práctica sobre vuestras campañas es la que convierte ese conocimiento en decisiones.',
    table: { caption: 'Qué aprender por bloques', headings: ['Bloque', 'Qué debe saber hacer el equipo', 'Señal de que ya lo domina'], rows: [
      ['Estructura', 'Crear campañas por objetivo y producto, automáticas y manuales.', 'Cada campaña tiene un propósito escrito.'],
      ['Búsquedas', 'Leer el informe de términos y decidir negativas y nuevas palabras.', 'Revisa el informe con una rutina fija.'],
      ['Presupuesto', 'Repartir inversión según margen y prioridad.', 'Justifica cada aumento con datos.'],
      ['Resultados', 'Leer ACOS, TACOS y ventas totales junto al margen.', 'No decide solo por el ACOS.'],
    ] },
    sections: [
      { id: 'base', title: 'La base: qué cubren las certificaciones de Amazon Ads', paragraphs: ['Amazon Ads ofrece certificaciones gratuitas, como la de anuncios patrocinados, que validan el conocimiento de Sponsored Products y Sponsored Brands: configuración de campañas, segmentación, pujas, presupuestos y políticas. Es un buen punto de partida para cualquier persona que vaya a tocar campañas.', 'Lo que no cubren es el criterio de negocio: qué producto merece inversión, cuánto margen puede consumir la publicidad o cuándo una campaña está comprando ventas que habrían llegado igual.'], source: 0 },
      { id: 'practica', title: 'La práctica: rutinas sobre vuestras campañas', paragraphs: ['Una formación útil termina con rutinas: qué se revisa cada día, cada semana y cada mes, y con qué informe. El equipo aprende a hacer esa rutina con sus datos, con acompañamiento al principio y solo después.', 'Conviene trabajar con casos reales del propio catálogo: un producto con clics sin ventas, otro con ACOS alto pero rentable, otro sin impresiones. Cada caso enseña una decisión distinta.'], bullets: ['Revisión diaria: presupuesto y anomalías.', 'Revisión semanal: términos de búsqueda y pujas.', 'Revisión mensual: resultados frente a margen.', 'Registro de cambios y su motivo.'] },
      { id: 'roles', title: 'Quién debe aprender qué', paragraphs: ['No todo el equipo necesita el mismo nivel. La persona que ejecuta necesita dominar la consola y las rutinas; quien decide el presupuesto necesita entender los indicadores y su relación con el margen; dirección necesita saber leer un informe y hacer las preguntas correctas.', 'Separar estos niveles ahorra horas de formación y evita que una sola persona concentre todo el conocimiento.'] },
      { id: 'cuando-delegar', title: 'Cuándo formar y cuándo delegar', paragraphs: ['Formar compensa si el equipo tendrá tiempo para aplicar las rutinas y el catálogo justifica tener a alguien dedicado. Si no hay tiempo o la publicidad es solo una parte de lo que falla, puede tener más sentido delegar la gestión y formar al equipo en la lectura de resultados.', 'En Amznboost hacemos las dos cosas, y lo decidimos con la marca según su equipo, no según lo que más conviene vender.'] },
    ],
    checklist: ['Persona responsable de ejecutar las campañas.', 'Certificación básica de Amazon Ads completada.', 'Rutinas diaria, semanal y mensual definidas.', 'Margen por producto disponible para decidir.', 'Registro de cambios en campañas.'],
    faqs: [
      { question: '¿Cuánto tarda alguien en llevar Amazon Ads con autonomía?', answer: 'Depende del punto de partida, del tamaño del catálogo y del tiempo que pueda dedicarle. Lo importante es fijar al principio qué tareas debe hacer solo y revisar si las hace al final del programa.' },
      { question: '¿La formación incluye trabajar sobre nuestras campañas?', answer: 'En la formación de Amznboost, sí: las sesiones se hacen sobre vuestra propia cuenta y vuestras campañas.' },
    ],
    related: ['curso-amazon-seller-central-empresas', 'campanas-automaticas-manuales-amazon', 'informe-terminos-busqueda-amazon-ads', 'acos-tacos-amazon', 'presupuesto-amazon-ads'],
    sources: [
      { label: 'Amazon Ads: certificación de anuncios patrocinados', url: 'https://advertising.amazon.com/academy/student/path/1535' },
      { label: 'Amazon Ads: certificaciones disponibles', url: 'https://advertising.amazon.com/academy/certifications' },
    ],
  },
  {
    slug: 'equipo-interno-amazon-roles', path: '/guias/equipo-interno-amazon-roles/', updatedAt: '2026-11-29',
    title: 'Quién debe llevar Amazon en tu empresa: roles, tareas y frecuencia',
    metaTitle: 'Equipo interno para Amazon: roles y tareas',
    description: 'Qué roles necesita una empresa para gestionar Amazon internamente, qué tareas son diarias, semanales y mensuales, y cómo repartir permisos en Seller Central.',
    category: 'Contratar ayuda y formación', service: training, relatedServices: [management],
    answer: 'Gestionar Amazon internamente exige cubrir cuatro funciones: operativa de catálogo y stock, publicidad, análisis de resultados y decisión. Pueden recaer en una o en varias personas, pero cada función necesita un responsable claro, tiempo asignado y permisos de Seller Central adecuados. Si alguna queda sin dueño, es la candidata a formar o a delegar.',
    table: { caption: 'Funciones y frecuencia de las tareas', headings: ['Función', 'Tareas principales', 'Frecuencia'], rows: [
      ['Operativa', 'Pedidos, incidencias, catálogo, envíos a FBA.', 'Diaria.'],
      ['Publicidad', 'Presupuestos, términos de búsqueda, pujas.', 'Diaria y semanal.'],
      ['Análisis', 'Ventas, margen, stock y rendimiento por producto.', 'Semanal y mensual.'],
      ['Decisión', 'Prioridades, inversión, lanzamientos y precios.', 'Mensual.'],
    ] },
    sections: [
      { id: 'funciones', title: 'Las cuatro funciones que nadie puede dejar sin dueño', paragraphs: ['La operativa mantiene el producto comprable: catálogo correcto, stock disponible e incidencias resueltas. La publicidad genera tráfico rentable. El análisis convierte los informes en conclusiones. La decisión fija prioridades e inversión.', 'En empresas pequeñas, una persona cubre varias funciones. El problema aparece cuando todas dependen de alguien que además tiene otro trabajo y Amazon queda para el final del día.'] },
      { id: 'permisos', title: 'Permisos de Seller Central por persona', paragraphs: ['Seller Central permite crear usuarios secundarios con permisos por área. Da a cada persona acceso a lo que necesita y nunca compartas la contraseña del titular. Esto también facilita trabajar con una agencia o un formador sin perder el control de la cuenta.', 'Revisa los usuarios activos cada cierto tiempo y retira los accesos que ya no se usan.'], source: 0 },
      { id: 'tiempo', title: 'Cómo estimar el tiempo necesario', paragraphs: ['El tiempo depende del número de productos, de los marketplaces, de si usas FBA o FBM y del peso de la publicidad. En lugar de partir de una cifra general, apunta durante dos semanas cuánto tiempo dedica hoy el equipo a cada función y qué tareas se quedan sin hacer.', 'Las tareas que se quedan sin hacer son el dato más útil: indican dónde falta tiempo, conocimiento o ambas cosas.'], bullets: ['Registro de horas por función durante dos semanas.', 'Lista de tareas pendientes recurrentes.', 'Incidencias que se repiten.', 'Decisiones que se aplazan por falta de datos.'] },
      { id: 'formar-delegar', title: 'Formar, contratar o delegar', paragraphs: ['Si la función existe pero falta conocimiento, la formación suele ser la opción más eficiente. Si falta tiempo, hay que contratar o delegar. Si faltan las dos cosas en varias funciones a la vez, la gestión externa con formación en la lectura de resultados suele ser más realista.', 'En Amznboost ofrecemos formación para equipos y gestión mensual de cuentas; ayudamos a decidir qué combinación tiene sentido para cada empresa.'] },
    ],
    checklist: ['Responsable asignado para cada función.', 'Usuarios secundarios con permisos por área.', 'Tiempo real dedicado medido durante dos semanas.', 'Tareas que se quedan sin hacer identificadas.', 'Decisión tomada: formar, contratar o delegar.'],
    faqs: [
      { question: '¿Puede una sola persona llevar Amazon?', answer: 'En catálogos pequeños, sí, si tiene tiempo asignado y criterio en las cuatro funciones. Conforme crece el catálogo o se añaden marketplaces, suele ser necesario repartir tareas.' },
      { question: '¿Es seguro dar acceso a la cuenta a una agencia?', answer: 'Sí, si se hace con usuarios secundarios y permisos limitados. Nunca es necesario compartir la contraseña del titular.' },
    ],
    related: ['curso-amazon-seller-central-empresas', 'formacion-amazon-ads-equipos', 'plan-formacion-equipo-amazon', 'externalizar-amazon-ads-gestion-integral', 'agencia-amazon-vs-consultor'],
    sources: [
      { label: 'Amazon: Seller Central, herramientas y gestión de la cuenta', url: 'https://sell.amazon.com/es/tools/seller-central' },
    ],
  },
  {
    slug: 'como-elegir-agencia-amazon', path: '/guias/como-elegir-agencia-amazon/', updatedAt: '2026-11-29',
    title: 'Cómo elegir una agencia de Amazon: preguntas antes de firmar',
    metaTitle: 'Cómo elegir agencia de Amazon: preguntas antes de firmar',
    description: 'Las preguntas que conviene hacer a una agencia de Amazon antes de contratarla: alcance, interlocutor, accesos, informes, precio, permanencia y cómo comprobar su experiencia.',
    category: 'Contratar ayuda y formación', service: management,
    answer: 'Para elegir una agencia de Amazon, compara alcance, interlocutor, forma de trabajo y pruebas, no solo el precio. Pregunta qué hará cada mes, quién lo hará, con qué accesos, qué informes recibirás, cuánto cuesta y en qué condiciones puedes terminar. Pide casos o referencias comprobables y desconfía de las garantías de ventas o posiciones.',
    table: { caption: 'Preguntas y qué respuesta buscar', headings: ['Pregunta', 'Respuesta que da confianza', 'Señal de alerta'], rows: [
      ['¿Qué haréis exactamente cada mes?', 'Tareas concretas y calendario.', '«Optimizar la cuenta» sin más detalle.'],
      ['¿Quién llevará mi cuenta?', 'Una persona identificada y su papel.', 'No saber quién trabaja la cuenta.'],
      ['¿Qué accesos necesitáis?', 'Usuario secundario con permisos.', 'Pedir la contraseña del titular.'],
      ['¿Qué informes recibiré?', 'Informe periódico ligado a decisiones y margen.', 'Solo capturas de ventas.'],
      ['¿Cuánto cuesta y qué incluye?', 'Precio claro y qué queda fuera.', 'Costes que aparecen después.'],
      ['¿Hay permanencia?', 'Condiciones de salida por escrito.', 'Permanencias largas sin motivo.'],
      ['¿Qué resultados garantizáis?', 'Objetivos y forma de medirlos.', 'Garantías de ventas o de primera posición.'],
    ] },
    sections: [
      { id: 'alcance', title: 'Empieza por el alcance', paragraphs: ['Antes de comparar agencias, decide qué quieres delegar: toda la gestión, solo la publicidad, el lanzamiento de un producto o la resolución de incidencias. Sin ese alcance, las propuestas no son comparables.', 'Pide que el alcance quede por escrito, con lo que incluye y lo que no. Las discrepancias sobre «esto no estaba incluido» son el origen de muchos cambios de agencia.'] },
      { id: 'pruebas', title: 'Cómo comprobar la experiencia', paragraphs: ['Pide casos con cifras, plazo y tipo de producto, y si es posible una referencia con la que hablar. Revisa reseñas en plataformas externas y perfiles profesionales.', 'Amazon tiene directorios propios: la Service Provider Network para servicios de venta y el directorio de partners de Amazon Ads para publicidad, con distintivos para algunos partners. Estar en ellos es una señal más, no una garantía.'], source: 0, bullets: ['Casos con cifras y plazos.', 'Referencias de clientes reales.', 'Reseñas en plataformas independientes.', 'Presencia en directorios de Amazon, si aplica.'] },
      { id: 'contrato', title: 'Precio, permanencia y salida', paragraphs: ['Compara el precio con el alcance: una cuota baja que solo cubre publicidad no es comparable con una gestión integral. Pregunta si la inversión en Amazon Ads está incluida (normalmente no) y si hay costes extra por fotografía, contenido A+ o incidencias.', 'Pide por escrito cómo se termina la relación: preaviso, entrega de accesos, documentación y campañas. Una buena agencia facilita la salida.'] },
      { id: 'primer-mes', title: 'Qué debería pasar el primer mes', paragraphs: ['El primer mes debería producir un diagnóstico, prioridades acordadas y los primeros cambios con su motivo. Si al final del primer mes no sabes qué se ha hecho ni por qué, es una señal importante.', `En Amznboost la gestión mensual parte de 400 € + IVA al mes; cada cuenta tiene un interlocutor y trabajamos con accesos delegados que controla la marca.`] },
    ],
    checklist: ['Alcance a delegar definido por escrito.', 'Interlocutor identificado.', 'Accesos por usuario secundario.', 'Informe periódico acordado.', 'Precio y extras claros.', 'Condiciones de salida por escrito.', 'Casos o referencias comprobados.'],
    faqs: [
      { question: '¿Es mejor una agencia grande o una pequeña?', answer: 'Depende de lo que necesites. Una agencia grande puede ofrecer más servicios; una pequeña o boutique suele dar más cercanía y un interlocutor estable. Pregunta en ambos casos quién trabajará tu cuenta.' },
      { question: '¿Debo desconfiar de una agencia que garantiza resultados?', answer: 'Las ventas dependen también del producto, el precio, el stock y la competencia. Una agencia seria puede comprometer trabajo, plazos y forma de medir, pero no posiciones ni ventas garantizadas.' },
    ],
    related: ['cuanto-cuesta-agencia-amazon', 'agencia-amazon-vs-consultor', 'primer-mes-agencia-amazon-prioridades', 'cambiar-agencia-amazon', 'que-hace-agencia-amazon-cada-mes'],
    sources: [
      { label: 'Amazon: Service Provider Network', url: 'https://sell.amazon.com/tools/service-provider-network' },
      { label: 'Amazon Ads: directorio de partners', url: 'https://advertising.amazon.com/partners/overview' },
    ],
  },
  {
    slug: 'que-hace-agencia-amazon-cada-mes', path: '/guias/que-hace-agencia-amazon-cada-mes/', updatedAt: '2026-11-29',
    title: 'Qué hace una agencia de Amazon cada mes: calendario de trabajo',
    metaTitle: 'Qué hace una agencia de Amazon cada mes',
    description: 'Calendario mensual de una gestión de cuenta en Amazon: revisión semanal, publicidad, catálogo, stock, reuniones de seguimiento e informe. Qué debe recibir la marca.',
    category: 'Contratar ayuda y formación', service: management,
    answer: 'Una gestión mensual de Amazon combina trabajo diario (incidencias, stock y presupuestos), revisiones semanales (publicidad, búsquedas y catálogo) y un cierre mensual (informe, resultados frente a margen y prioridades del mes siguiente). La marca debería saber en todo momento qué se ha hecho, por qué y qué decisiones le corresponden.',
    table: { caption: 'Un mes de gestión, semana a semana', headings: ['Momento', 'Trabajo de la agencia', 'Qué recibe la marca'], rows: [
      ['Cada día', 'Incidencias, pedidos con problemas, presupuesto de campañas.', 'Aviso solo si hay algo urgente.'],
      ['Semana 1', 'Cierre del mes anterior y prioridades del nuevo.', 'Informe mensual y reunión de seguimiento.'],
      ['Semana 2', 'Términos de búsqueda, pujas y cambios de catálogo.', 'Resumen de cambios.'],
      ['Semana 3', 'Reunión de seguimiento, stock y próximos envíos.', 'Decisiones que necesitan aprobación.'],
      ['Semana 4', 'Revisión de campañas, precios y preparación del cierre.', 'Avance de resultados.'],
    ] },
    sections: [
      { id: 'diario', title: 'Lo que se hace cada día', paragraphs: ['La parte diaria es la que evita pérdidas: un listing suprimido, una rotura de stock, una campaña que agota el presupuesto a media mañana o una incidencia en Salud de la cuenta. Rara vez se ve en un informe, pero sostiene las ventas.', 'Lo razonable es que la agencia avise solo de lo urgente y deje el resto para el resumen semanal o la reunión.'] },
      { id: 'semanal', title: 'Las revisiones semanales', paragraphs: ['Cada semana se revisan los términos de búsqueda, las pujas, la conversión por producto y los cambios de catálogo pendientes. Es el ritmo en el que se ven tendencias sin reaccionar a ruido de un solo día.', 'Cada cambio debería quedar registrado con su motivo y la fecha en que se revisará su efecto.'], bullets: ['Términos de búsqueda: negativas y nuevas palabras.', 'Pujas y presupuestos por campaña.', 'Conversión y sesiones por producto.', 'Catálogo: contenido, imágenes y variantes.'] },
      { id: 'reuniones', title: 'Reuniones y decisiones', paragraphs: ['Una o dos reuniones al mes bastan si el informe es bueno. En ellas se revisa la situación, se explican los cambios y se toman las decisiones que corresponden a la marca: inversión, precios, lanzamientos o stock.', 'La marca no debería enterarse de un cambio importante después de hecho. Lo que afecta al margen, al precio o a la inversión se decide con ella.'] },
      { id: 'cierre', title: 'El cierre de mes', paragraphs: ['El cierre resume ventas, publicidad, margen y stock del mes, compara con periodos equivalentes y fija las prioridades del siguiente. Es el documento que permite evaluar si la gestión aporta.', `En Amznboost trabajamos con reuniones quincenales y un informe mensual; la gestión parte de 400 € + IVA al mes.`] },
    ],
    checklist: ['Avisos urgentes acordados.', 'Revisión semanal de publicidad y catálogo.', 'Registro de cambios con motivo y fecha.', 'Reuniones de seguimiento en calendario.', 'Informe mensual con margen y prioridades.'],
    faqs: [
      { question: '¿Cuántas reuniones al mes son normales?', answer: 'Depende de la cuenta. Una o dos reuniones al mes suelen bastar si hay un informe claro y avisos para lo urgente.' },
      { question: '¿La agencia toma decisiones de precio sin consultarme?', answer: 'No debería. Las decisiones que afectan al margen, al precio o a la inversión deben acordarse con la marca.' },
    ],
    related: ['informe-mensual-agencia-amazon', 'como-elegir-agencia-amazon', 'primer-mes-agencia-amazon-prioridades', 'cuanto-cuesta-agencia-amazon', 'rentabilidad-amazon-coste-agencia'],
    sources: [
      { label: 'Amazon: herramientas de Seller Central para gestionar la cuenta', url: 'https://sell.amazon.com/es/tools/seller-central' },
    ],
  },
  {
    slug: 'informe-mensual-agencia-amazon', path: '/guias/informe-mensual-agencia-amazon/', updatedAt: '2026-11-29',
    title: 'Qué debe incluir el informe mensual de tu agencia de Amazon',
    metaTitle: 'Informe mensual de agencia Amazon: qué debe incluir',
    description: 'Las métricas y secciones que debe tener un informe mensual de Amazon: ventas, margen, publicidad, TACOS, sesiones, conversión, stock, cambios realizados y próximos pasos.',
    category: 'Contratar ayuda y formación', service: management, relatedServices: ['/servicios/auditoria-de-cuenta/'],
    answer: 'Un buen informe mensual de Amazon explica qué ha pasado, por qué y qué se hará después. Debe incluir ventas y margen, publicidad (inversión, ACOS y TACOS), tráfico y conversión por producto, stock, los cambios realizados con su motivo y las prioridades del mes siguiente. Si solo muestra ventas, no sirve para decidir.',
    table: { caption: 'Secciones mínimas del informe', headings: ['Sección', 'Qué debe mostrar', 'Pregunta que responde'], rows: [
      ['Resumen', 'Tres o cuatro conclusiones del mes.', '¿Qué ha pasado y por qué?'],
      ['Ventas y margen', 'Ventas totales y contribución por producto.', '¿Ganamos dinero?'],
      ['Publicidad', 'Inversión, ventas atribuidas, ACOS y TACOS.', '¿La publicidad es rentable?'],
      ['Tráfico y conversión', 'Sesiones y porcentaje de conversión por producto.', '¿Dónde se pierde la venta?'],
      ['Stock', 'Cobertura y próximos envíos.', '¿Podemos sostener las ventas?'],
      ['Cambios y próximos pasos', 'Qué se hizo, con qué motivo y qué viene.', '¿Qué se está haciendo?'],
    ] },
    sections: [
      { id: 'resumen', title: 'Empieza por las conclusiones', paragraphs: ['La primera página debería poder leerse en un minuto: qué ha ido bien, qué ha ido mal, por qué y qué se propone. Las tablas vienen después, para quien quiera comprobar los datos.', 'Si el informe empieza con veinte gráficos sin conclusión, el trabajo de interpretar recae en la marca.'] },
      { id: 'metricas', title: 'Las métricas que importan', paragraphs: ['Las ventas solas engañan. El informe debe relacionar ventas, publicidad y margen: el ACOS muestra la eficiencia de los anuncios, el TACOS el peso de la publicidad sobre las ventas totales y la contribución si el producto deja dinero.', 'Las sesiones y la conversión por producto, del informe de Negocio de Seller Central, indican si el problema es de tráfico o de ficha.'], source: 0, bullets: ['Ventas totales y por producto.', 'Contribución o margen por producto.', 'ACOS, TACOS e inversión publicitaria.', 'Sesiones y conversión.', 'Cobertura de stock.'] },
      { id: 'comparar', title: 'Compara periodos comparables', paragraphs: ['Compara con el mes anterior y con el mismo mes del año anterior, y anota lo que altera la comparación: promociones, roturas de stock, cambios de precio o eventos como Prime Day. Sin ese contexto, una subida o una caída se interpretan mal.', 'Las cifras del informe deben poder rastrearse hasta los datos de Seller Central y Amazon Ads.'] },
      { id: 'acciones', title: 'Cambios realizados y próximos pasos', paragraphs: ['Lista los cambios del mes con su motivo y el resultado observado. Después, las prioridades del mes siguiente y las decisiones que necesitan aprobación de la marca.', 'En Amznboost el informe mensual se revisa en una reunión de seguimiento; el objetivo es decidir, no solo informar.'] },
    ],
    checklist: ['Conclusiones en la primera página.', 'Ventas y margen por producto.', 'ACOS, TACOS e inversión.', 'Sesiones y conversión por producto.', 'Stock y próximos envíos.', 'Cambios con motivo y próximos pasos.'],
    faqs: [
      { question: '¿Un informe con ACOS bajo significa que todo va bien?', answer: 'No necesariamente. El ACOS no incluye el margen ni las ventas no atribuidas. Revisa también el TACOS, la contribución y la evolución de las ventas totales.' },
      { question: '¿Puedo pedir los datos en bruto?', answer: 'Sí, y es recomendable. Las cifras del informe deben poder comprobarse en Seller Central y Amazon Ads, a las que la marca siempre tiene acceso.' },
    ],
    related: ['que-hace-agencia-amazon-cada-mes', 'acos-tacos-amazon', 'ventas-beneficio-amazon', 'rentabilidad-amazon-coste-agencia', 'caida-ventas-amazon'],
    sources: [
      { label: 'Amazon Ads: ACOS, ROAS y ACOS de equilibrio', url: 'https://advertising.amazon.com/es-es/library/guides/acos-advertising-cost-of-sales' },
    ],
  },
];
