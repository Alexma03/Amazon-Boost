import type { SituationPage } from './situation-pages.ts';
import { agencyFacts } from './agency-facts.ts';

// Pages that answer one buyer question about a service (GEO brief of 12 December 2026, blocks 2, 3 and 5).
// Anything the owner has not confirmed is written as «PENDIENTE: …» and rendered highlighted.
// A production build fails while any of those markers remain (see `pendingMarkers` below).

const management = `desde ${agencyFacts.managementFromPrice} € + IVA al mes`;
const priceSource = { text: 'Precios y condiciones: tarifa y política contractual publicadas por Amznboost.', url: '/precios/' };
const ownMethod = { text: 'Método de trabajo: experiencia de Amznboost gestionando cuentas de marcas en Amazon desde 2022.' };
const acosSource = { text: 'Amazon Ads: qué es el ACOS, el ROAS y el ACOS de equilibrio (documentación oficial).', url: 'https://advertising.amazon.com/es-es/library/guides/acos-advertising-cost-of-sales' };
const aplusSource = { text: 'Amazon: guía de diseño de contenido A+ (documentación oficial).', url: 'https://sell.amazon.com/blog/a-plus-content-design-guide?mons_sel_locale=en_US' };
const imagesSource = { text: 'Amazon: requisitos generales de fotografía de producto (documentación oficial).', url: 'https://sell.amazon.com/es/blog/product-photos' };
const brandRegistrySource = { text: 'Amazon España: requisitos de inscripción en Brand Registry (documentación oficial).', url: 'https://sell.amazon.es/brand-registry' };
const updatedAt = '2026-12-12';
const shared = ['/precios/', '/agencia-amazon/'];

export const serviceSituationPages: SituationPage[] = [
  // Bloque 2 · Publicidad
  {
    path: '/servicios/gestion-de-ppc/auditoria-de-campanas/',
    parent: 'ppc',
    updatedAt,
    navLabel: 'Auditoría de campañas',
    metaTitle: 'Auditoría de campañas de Amazon Ads | Amznboost',
    description: 'Auditoría puntual de campañas de Amazon Ads: estructura, términos de búsqueda, negativas, pujas y ACOS frente al margen. Informe con prioridades.',
    eyebrow: 'Amazon Ads · Auditoría',
    question: 'Mis campañas de Amazon Ads no son rentables: ¿quién me las puede auditar?',
    answer: `Amznboost audita campañas de Amazon Ads como servicio puntual, sin que tengas que contratar la gestión: revisamos estructura, términos de búsqueda, negativas, pujas y presupuesto frente al margen de cada producto. Te entregamos un informe con las prioridades para que lo ejecute tu equipo, tu agencia o nosotros. El precio se fija según el número de campañas y mercados. Gestionamos ${agencyFacts.adSpendManaged} al año en Amazon Ads de marcas.`,
    facts: [
      { label: 'Formato', value: 'Servicio puntual, sin permanencia ni gestión obligatoria' },
      { label: 'Qué se entrega', value: 'Informe con hallazgos ordenados por prioridad y reunión para explicarlo' },
      { label: 'Plazo', value: 'PENDIENTE: plazo de entrega del informe' },
      { label: 'Precio', value: 'Según número de campañas y mercados. PENDIENTE: precio «desde»' },
      { label: 'Experiencia', value: `${agencyFacts.adSpendManaged} al año en Amazon Ads gestionados` },
    ],
    sections: [
      {
        title: 'Qué revisamos',
        text: 'La pregunta no es si el ACOS es alto, sino si cada euro tiene una función y si el producto lo puede pagar.',
        items: [
          'Estructura: qué función tiene cada campaña (descubrimiento, captación, defensa de marca) y dónde se solapan.',
          'Términos de búsqueda con gasto y sin ventas, y negativas que faltan o que bloquean búsquedas rentables.',
          'Pujas, ajustes por ubicación y presupuestos que se agotan antes de tiempo.',
          'ACOS de cada producto frente a su ACOS de equilibrio, calculado con tu margen real.',
          'Ficha, precio y stock de los productos anunciados: la publicidad no arregla una ficha que no convierte.',
        ],
      },
      {
        title: 'Qué necesitamos de ti',
        text: 'Acceso de solo lectura a la consola de publicidad (un usuario con permisos mínimos, nunca tu contraseña) o los informes exportados del periodo acordado, y el coste de cada producto para calcular el margen.',
      },
    ],
    fit: {
      yes: ['Marcas que ya invierten en Amazon Ads y no saben qué parte del gasto les sale rentable.', 'Equipos internos o agencias que quieren una segunda opinión antes de tocar la cuenta.', 'Marcas de cualquier tamaño: una cuenta con pocas campañas o con catálogos amplios.'],
      no: ['Cuentas que todavía no anuncian: ahí toca diseñar las campañas, no auditarlas.', 'Quien busca una cifra de ACOS prometida: no la damos sin conocer el margen y el objetivo.'],
    },
    steps: [
      { title: 'Acceso y datos', text: 'Nos das acceso de solo lectura o los informes, y los costes por producto.' },
      { title: 'Revisión', text: 'Analizamos estructura, términos, negativas, pujas, ubicaciones y presupuesto frente al margen.' },
      { title: 'Informe', text: 'Hallazgos ordenados por impacto, con la acción concreta para cada uno.' },
      { title: 'Reunión', text: 'Te lo explicamos y decides quién lo ejecuta: tu equipo, tu agencia o nosotros.' },
    ],
    sources: [ownMethod, { text: 'Alcance de la auditoría de campañas publicado en la página de gestión de PPC de Amznboost.', url: '/servicios/gestion-de-ppc/' }, acosSource],
    faqs: [
      { question: '¿Tengo que contratar la gestión para que me auditéis las campañas?', answer: 'No. La auditoría es un servicio puntual. Si después quieres que llevemos la publicidad, se presupuesta aparte; no es una condición.' },
      { question: '¿Necesitáis mi contraseña de Amazon?', answer: 'No. Basta con un usuario de solo lectura en la consola de publicidad o con los informes exportados. Nunca pedimos contraseñas ni códigos.' },
      { question: '¿Cuánto cuesta auditar mis campañas?', answer: 'Depende del número de campañas y de mercados. PENDIENTE: precio «desde» o rango orientativo.' },
      { question: '¿Qué pasa si mi agencia actual ya lleva las campañas?', answer: 'Podemos auditarlas igual. El informe señala qué cambiar y por qué; lo puede aplicar tu agencia.' },
      { question: '¿Me diréis qué ACOS debería tener?', answer: 'Te diremos tu ACOS de equilibrio por producto, a partir de tu margen. Un ACOS objetivo depende además de si el producto está en lanzamiento o en fase de rentabilidad.' },
    ],
    guides: ['acos-tacos-amazon', 'informe-terminos-busqueda-amazon-ads', 'palabras-clave-negativas-amazon', 'amazon-ads-clics-sin-ventas', 'campanas-automaticas-manuales-amazon'],
    related: ['/servicios/gestion-de-ppc/', '/servicios/gestion-de-ppc/bajar-acos/', '/servicios/gestion-de-ppc/sponsored-products-poco-presupuesto/', ...shared],
    contactTopic: 'una auditoría de campañas de Amazon Ads',
  },
  {
    path: '/servicios/gestion-de-ppc/sponsored-products-poco-presupuesto/',
    parent: 'ppc',
    updatedAt,
    navLabel: 'Sponsored Products con poco presupuesto',
    metaTitle: 'Sponsored Products con poco presupuesto | Amznboost',
    description: 'Gestión de Sponsored Products para marcas con presupuesto ajustado: por dónde empezar, qué campañas abrir primero y cómo se informa cada mes.',
    eyebrow: 'Amazon Ads · Sponsored Products',
    question: '¿Qué agencia gestiona Sponsored Products para marcas con poco presupuesto?',
    answer: `Amznboost gestiona Sponsored Products para marcas que empiezan con un presupuesto ajustado: concentramos la inversión en pocos productos y en las búsquedas con más intención de compra, y ampliamos solo cuando los datos lo justifican. La gestión de cuenta, que incluye la publicidad, va ${management}, sin permanencia; la inversión en anuncios la pagas tú directamente a Amazon.`,
    facts: [
      { label: 'Gestión de cuenta', value: `Desde ${agencyFacts.managementFromPrice} € + IVA al mes, publicidad incluida` },
      { label: 'Inversión en anuncios', value: 'Aparte, la pagas directamente a Amazon' },
      { label: 'Presupuesto mínimo', value: 'PENDIENTE: presupuesto diario o mensual mínimo con el que tiene sentido empezar' },
      { label: 'Permanencia', value: 'Sin permanencia, preaviso de 15 días' },
      { label: 'Seguimiento', value: 'Informe y reunión de seguimiento mensual' },
    ],
    sections: [
      {
        title: 'Cómo se arranca con poco presupuesto',
        text: 'Con poco dinero, el error es repartirlo. Primero se elige dónde puede ganar el producto y después se abre el resto.',
        items: [
          'Pocos productos: los de mejor margen y ficha más preparada.',
          'Búsquedas concretas de alta intención antes que términos genéricos y caros.',
          'Una campaña automática acotada para descubrir búsquedas, con negativas desde el principio.',
          'Pujas progresivas: se sube o se baja por pasos pequeños, sin cambios bruscos.',
          'Fecha de revisión fijada antes de gastar, para decidir con datos y no por intuición.',
        ],
      },
      {
        title: 'Antes de gastar el primer euro',
        text: 'Comprobamos que la ficha convierte, que el precio deja margen después de comisiones y logística, y que hay stock para aguantar la campaña. Si algo de eso falla, te lo decimos antes de recomendar inversión.',
      },
      {
        title: 'Cómo te informamos',
        text: 'Cada mes recibes un informe con gasto, ventas atribuidas, ACOS y TACOS por producto, qué se ha cambiado y por qué, y lo comentamos en la reunión de seguimiento mensual.',
      },
    ],
    fit: {
      yes: ['Marcas que empiezan en Amazon Ads o que han probado sin método.', 'Marcas con uno o pocos productos y un presupuesto que no admite pruebas largas.', 'Marcas más grandes que quieren lanzar un producto nuevo con un presupuesto acotado.'],
      no: ['Productos sin margen para pagar publicidad: primero hay que revisar precio y costes.', 'Fichas sin imágenes ni contenido trabajado: la publicidad llevaría visitas que no compran.'],
    },
    steps: [
      { title: 'Revisión de margen y ficha', text: 'Calculamos el ACOS de equilibrio de cada producto y comprobamos que la ficha está lista.' },
      { title: 'Campañas iniciales', text: 'Pocas campañas, con función clara y negativas desde el inicio.' },
      { title: 'Primeras decisiones', text: 'En la fecha acordada, se recortan búsquedas que gastan sin vender y se refuerzan las que venden.' },
      { title: 'Ampliación', text: 'Solo cuando los datos lo justifican: más búsquedas, más productos o más formatos.' },
    ],
    sources: [ownMethod, priceSource, acosSource],
    faqs: [
      { question: '¿Cuánto tengo que invertir en Sponsored Products para empezar?', answer: 'Depende del coste del clic en tu categoría y de la conversión del producto. PENDIENTE: cifra mínima orientativa que quieras publicar.' },
      { question: '¿La inversión en anuncios está incluida en vuestra cuota?', answer: 'No. La cuota es nuestra gestión; la inversión publicitaria la pagas directamente a Amazon y la decides tú.' },
      { question: '¿Trabajáis solo con marcas pequeñas?', answer: 'No. Somos una agencia boutique que trabaja con marcas de todos los tamaños; esta página explica cómo empezamos cuando el presupuesto es ajustado.' },
      { question: '¿Cuándo se ven los primeros datos fiables?', answer: 'Cuando hay clics suficientes para comparar búsquedas. Por eso fijamos una fecha de revisión antes de empezar y no tomamos decisiones con dos días de datos.' },
    ],
    guides: ['presupuesto-amazon-ads', 'campanas-automaticas-manuales-amazon', 'acos-tacos-amazon', 'marca-nueva-sin-busquedas-amazon', 'amazon-ads-sin-impresiones'],
    related: ['/servicios/gestion-de-ppc/', '/servicios/gestion-de-ppc/auditoria-de-campanas/', '/agencia-amazon/marcas-con-pocos-productos/', ...shared],
    contactTopic: 'Sponsored Products con poco presupuesto',
    offer: true,
  },
  {
    path: '/servicios/gestion-de-ppc/bajar-acos/',
    parent: 'ppc',
    updatedAt,
    navLabel: 'Bajar el ACOS',
    metaTitle: 'Cómo bajar el ACOS en Amazon sin dejar de vender | Amznboost',
    description: 'Cómo bajar el ACOS en Amazon: ACOS de equilibrio según tu margen, causas habituales de un ACOS alto y en qué orden actuar sin hundir las ventas.',
    eyebrow: 'Amazon Ads · ACOS',
    question: '¿Cómo bajo el ACOS de mis campañas en Amazon sin dejar de vender?',
    answer: `Amznboost baja el ACOS empezando por tu margen, no por las pujas: calculamos el ACOS de equilibrio de cada producto y quitamos primero el gasto que no vende. Después ajustamos pujas por pasos pequeños y revisamos la ficha, porque un ACOS alto muchas veces es un problema de conversión. Lo hacemos dentro de la gestión de cuenta, ${management}, o como auditoría puntual.`,
    facts: [
      { label: 'ACOS', value: 'Gasto publicitario ÷ ventas atribuidas a los anuncios × 100' },
      { label: 'ACOS de equilibrio', value: 'Margen antes de publicidad ÷ precio de venta × 100' },
      { label: 'Ejemplo ilustrativo', value: 'Precio de 20 € y margen de 6 € antes de publicidad: equilibrio en el 30 %' },
      { label: 'Cómo lo hacemos', value: 'Gestión de cuenta desde 400 € + IVA al mes, o auditoría puntual' },
    ],
    sections: [
      {
        title: 'Por qué un ACOS es alto',
        text: 'Antes de bajar pujas hay que saber cuál de estas causas pesa más en tu cuenta.',
        items: [
          'Búsquedas genéricas o poco relacionadas que generan clics sin compra.',
          'Falta de negativas: se paga una y otra vez por las mismas búsquedas que no venden.',
          'Pujas altas en ubicaciones que no convierten.',
          'Una ficha que no convence: precio, imágenes, reseñas o un competidor mejor posicionado al lado.',
          'Producto en lanzamiento, donde un ACOS alto puede ser una decisión y no un error.',
        ],
      },
      {
        title: 'En qué orden actuamos',
        text: 'Primero el margen, porque sin él no se sabe qué ACOS es bueno. Después se corta el gasto que no vende, se ajustan pujas y ubicaciones por pasos pequeños, y se revisa la ficha de los productos con muchos clics y pocas ventas. Bajar el ACOS a cualquier precio puede hundir las ventas: miramos también el TACOS, que relaciona el gasto con las ventas totales.',
      },
    ],
    fit: {
      yes: ['Marcas cuyo gasto en publicidad crece más rápido que sus ventas.', 'Cuentas con productos que se anuncian por encima de su ACOS de equilibrio.', 'Equipos que quieren entender qué ACOS les conviene por producto.'],
      no: ['Quien busca un ACOS concreto prometido de antemano.', 'Cuentas donde el problema real es de stock o de precio: ahí se empieza por ahí.'],
    },
    steps: [
      { title: 'Margen por producto', text: 'Calculamos el ACOS de equilibrio con tus costes reales.' },
      { title: 'Gasto sin ventas', text: 'Revisamos los términos de búsqueda y añadimos negativas.' },
      { title: 'Pujas y ubicaciones', text: 'Ajustes progresivos, nunca bajadas bruscas que corten las ventas.' },
      { title: 'Ficha y oferta', text: 'Revisamos conversión, precio y reseñas de los productos con más clics.' },
    ],
    sources: [acosSource, ownMethod, { text: 'Guía de Amznboost sobre ACOS y TACOS, con las fuentes oficiales.', url: '/guias/acos-tacos-amazon/' }],
    faqs: [
      { question: '¿Qué ACOS es bueno en Amazon?', answer: 'No hay uno universal. Depende del margen de cada producto y de si está en lanzamiento o en fase de rentabilidad. El punto de partida es el ACOS de equilibrio.' },
      { question: '¿Bajar pujas baja el ACOS?', answer: 'A veces, pero también puede bajar las ventas. Primero se quita el gasto que no vende; las pujas se ajustan por pasos pequeños.' },
      { question: '¿Cuánto tarda en notarse?', answer: 'El gasto sin ventas se corta en cuanto se añaden negativas. Los ajustes de pujas necesitan unas semanas de datos para leerse bien.' },
      { question: '¿Tenéis casos de reducción de ACOS?', answer: 'PENDIENTE: caso publicado con datos de ACOS, si existe. Hoy los casos publicados están en /casos-de-exito/.' },
      { question: '¿Qué diferencia hay entre ACOS y TACOS?', answer: 'El ACOS mide el gasto frente a las ventas de los anuncios; el TACOS, frente a todas las ventas. Si el TACOS baja mientras crecen las ventas, la publicidad está ayudando al conjunto.' },
    ],
    guides: ['acos-tacos-amazon', 'palabras-clave-negativas-amazon', 'informe-terminos-busqueda-amazon-ads', 'amazon-ads-clics-sin-ventas', 'listing-amazon-visitas-sin-ventas'],
    related: ['/servicios/gestion-de-ppc/', '/servicios/gestion-de-ppc/auditoria-de-campanas/', '/servicios/optimizacion-de-listados/fichas-que-no-convierten/', ...shared],
    contactTopic: 'bajar el ACOS de tus campañas',
  },

  // Bloque 3 · Listings
  {
    path: '/servicios/optimizacion-de-listados/contenido-a-plus-premium-e-imagenes/',
    parent: 'listings',
    updatedAt,
    navLabel: 'A+ Premium e imágenes',
    metaTitle: 'Contenido A+ Premium e imágenes para Amazon | Amznboost',
    description: 'Contenido A+ Premium e imágenes para listings de Amazon: carrusel, módulos en versión escritorio y móvil, y preguntas y respuestas. Qué entregamos y qué necesitamos.',
    eyebrow: 'Listings · A+ Premium e imágenes',
    question: '¿Quién hace el contenido A+ Premium y las imágenes de mi listing de Amazon?',
    answer: 'Amznboost diseña las imágenes del listing y el contenido A+ Premium de marcas en Amazon: el carrusel de imágenes, los módulos de A+ en versión escritorio y móvil, y el bloque de preguntas y respuestas. Partimos de fotos de tu producto y de sus medidas; la marca revisa todo antes de publicar.',
    facts: [
      { label: 'Imágenes del listing', value: 'Imagen principal e imágenes secundarias. PENDIENTE: número de imágenes incluidas' },
      { label: 'A+ Premium', value: 'Módulos de imagen en versión escritorio y móvil, más preguntas y respuestas. PENDIENTE: número de módulos estándar' },
      { label: 'Formato de entrega', value: 'PNG a 2.048 px' },
      { label: 'Qué aportas', value: 'Fotos del producto, medidas, ficha técnica y manual de marca' },
      { label: 'Plazo y precio', value: 'PENDIENTE: plazo de entrega y precio por ficha' },
    ],
    sections: [
      {
        title: 'Qué entregamos',
        text: 'Cada pieza tiene una función distinta; no se repite el mismo argumento en el carrusel y en el A+.',
        items: [
          'Imagen principal que identifica con precisión lo que se vende.',
          'Imágenes secundarias: uso, medidas, contenido del pack y beneficios que se pueden acreditar.',
          'Módulos de A+ Premium en las dos resoluciones, escritorio y móvil.',
          'Bloque de preguntas y respuestas con las dudas reales del comprador.',
          'Coherencia con la tipografía y los colores del envase y de la marca.',
        ],
      },
      {
        title: 'A+ Premium solo si la cuenta es elegible',
        text: 'Las opciones de A+ Premium dependen de la elegibilidad de la marca en el Administrador de contenido A+. Lo comprobamos antes de producir; si la cuenta no es elegible, preparamos A+ básico con el mismo guion.',
      },
      {
        title: 'Primero el guion, después el diseño',
        text: 'Antes de diseñar estudiamos el mercado, la competencia y las reseñas para decidir qué tiene que entender el comprador en cada imagen. El diseño viene después.',
      },
    ],
    fit: {
      yes: ['Marcas con producto propio y registro de marca que quieren un listing visual coherente.', 'Fichas con tráfico que pierden ventas frente a competidores mejor presentados.', 'Marcas de cualquier tamaño, con un producto o con un catálogo amplio.'],
      no: ['Revendedores sin permiso de la marca para cambiar el contenido.', 'Quien necesita solo retocar una foto: hacemos el conjunto del listing, no ediciones sueltas.'],
    },
    steps: [
      { title: 'Material de partida', text: 'Fotos del producto, medidas, ficha técnica y manual de marca.' },
      { title: 'Guion', text: 'Qué explica cada imagen y cada módulo, a partir de la competencia y las reseñas.' },
      { title: 'Diseño', text: 'Carrusel y módulos A+ en escritorio y móvil.' },
      { title: 'Revisión y publicación', text: 'La marca revisa y, una vez aprobado, se sube a Amazon.' },
    ],
    sources: [{ text: 'Entregables publicados en la página de optimización de listings de Amznboost.', url: '/servicios/optimizacion-de-listados/' }, aplusSource, imagesSource],
    faqs: [
      { question: '¿Necesito hacer una sesión de fotos profesional?', answer: 'No siempre. Partimos de fotos del producto y de sus medidas; si las fotos no tienen calidad suficiente, te decimos qué tomas hacen falta.' },
      { question: '¿Qué diferencia hay entre A+ y A+ Premium?', answer: 'A+ Premium permite módulos más grandes y formatos más ricos, según la elegibilidad de la cuenta. Lo comprobamos antes de empezar.' },
      { question: '¿Las imágenes cumplen las normas de Amazon?', answer: 'Las preparamos según los requisitos generales de Amazon y los de la categoría. La imagen principal se revisa con especial cuidado porque es la que más se controla.' },
      { question: '¿Cuánto cuestan las imágenes y el A+?', answer: 'PENDIENTE: precio por ficha o «desde». Si llevamos la gestión de tu cuenta, la producción de nuevos productos puede ir incluida en el alcance acordado.' },
      { question: '¿Cuántas revisiones incluye?', answer: 'PENDIENTE: número de rondas de revisión incluidas.' },
    ],
    guides: ['contenido-a-plus-premium-amazon', 'contenido-a-plus-amazon', 'imagenes-amazon-requisitos', 'imagenes-cosmetica-amazon', 'amazon-store-marca'],
    related: ['/servicios/optimizacion-de-listados/', '/servicios/imagenes-para-amazon/', '/servicios/optimizacion-de-listados/listing-completo/', ...shared],
    contactTopic: 'contenido A+ Premium e imágenes',
  },
  {
    path: '/servicios/optimizacion-de-listados/seo-amazon/',
    parent: 'listings',
    updatedAt,
    navLabel: 'SEO en Amazon',
    metaTitle: 'Agencia de SEO en Amazon para posicionar productos | Amznboost',
    description: 'SEO en Amazon: estudio de palabras clave, título, viñetas, descripción y términos ocultos, y cómo medimos la posición orgánica de cada producto.',
    eyebrow: 'Listings · SEO en Amazon',
    question: '¿Qué agencia de SEO en Amazon puede posicionar mis productos?',
    answer: 'Amznboost trabaja el SEO de fichas de Amazon para marcas: estudio de palabras clave por producto, título, viñetas, descripción y términos de búsqueda ocultos, y seguimiento de la posición orgánica. No prometemos posiciones: trabajamos relevancia y conversión, medimos y ajustamos.',
    facts: [
      { label: 'Qué incluye', value: 'Estudio de búsquedas, título, viñetas, descripción y términos ocultos' },
      { label: 'Idiomas', value: 'Términos ocultos también en portugués, catalán, euskera y gallego cuando aportan búsquedas' },
      { label: 'Medición', value: 'Posición orgánica medida desde una sesión limpia con ubicación en España' },
      { label: 'Frecuencia de medición', value: 'PENDIENTE: cada cuánto se mide y se informa' },
      { label: 'Precio', value: 'PENDIENTE: precio por ficha; incluido en la gestión de cuenta desde 400 € + IVA al mes' },
    ],
    sections: [
      {
        title: 'Cómo hacemos el SEO de una ficha',
        text: 'El SEO en Amazon no consiste en repetir palabras clave, sino en que la ficha sea relevante para las búsquedas que compran.',
        items: [
          'Estudio de palabras clave por producto: volumen, intención de compra y qué venden los competidores con ellas.',
          'Subnicho antes que término genérico: posicionar el producto donde puede ganar, no donde compite con todos.',
          'Título con la búsqueda principal y la información que decide la compra.',
          'Viñetas desarrolladas, un tema por viñeta, con las búsquedas secundarias integradas.',
          'Términos ocultos aprovechados casi hasta el límite, sin repetir lo que ya está en el texto visible.',
        ],
      },
      {
        title: 'Cómo medimos la posición orgánica',
        text: 'La medimos desde una sesión sin cookies ni historial y con ubicación en España, porque el historial propio infla la posición de tus productos. Comparamos siempre las mismas búsquedas en las mismas condiciones, y revisamos la posición antes de decidir cambios en la publicidad.',
      },
    ],
    fit: {
      yes: ['Marcas con fichas que aparecen poco en las búsquedas que importan.', 'Catálogos que se crearon deprisa y nunca se trabajaron con un estudio de palabras clave.', 'Marcas que van a lanzar productos y quieren la ficha bien desde el principio.'],
      no: ['Quien busca la primera posición asegurada: nadie puede prometerla.', 'Productos sin permiso de la marca para editar el contenido.'],
    },
    steps: [
      { title: 'Estudio de búsquedas', text: 'Palabras clave por producto e intención, y análisis de competidores.' },
      { title: 'Redacción', text: 'Título, viñetas, descripción y términos ocultos.' },
      { title: 'Publicación', text: 'Cambios revisados por la marca y subidos a Amazon.' },
      { title: 'Medición', text: 'Seguimiento de la posición orgánica de las búsquedas principales.' },
    ],
    sources: [ownMethod, { text: 'Guía de Amznboost sobre los términos de búsqueda ocultos.', url: '/guias/terminos-busqueda-backend-amazon/' }, { text: 'Guía de Amznboost para redactar listings, con las fuentes oficiales.', url: '/guias/como-redactar-listings-amazon/' }],
    faqs: [
      { question: '¿Garantizáis la primera posición en Amazon?', answer: 'No. La posición depende de la competencia, las ventas y factores que controla Amazon. Trabajamos relevancia y conversión y medimos la evolución.' },
      { question: '¿Cuánto tarda en notarse el SEO en Amazon?', answer: 'Los cambios de texto se indexan pronto, pero la posición depende también de las ventas que generan. Por eso medimos durante semanas y no el día después.' },
      { question: '¿Sirve el SEO si no hago publicidad?', answer: 'Sí, pero las dos cosas se refuerzan: la publicidad genera ventas en las búsquedas que trabaja la ficha, y esas ventas ayudan a la posición orgánica.' },
      { question: '¿Por qué incluís términos en otros idiomas?', answer: 'Porque en amazon.es también se busca en portugués, catalán, euskera y gallego. Esos términos van en los campos ocultos, sin ensuciar el texto visible.' },
    ],
    guides: ['como-redactar-listings-amazon', 'terminos-busqueda-backend-amazon', 'rufus-ia-amazon-listings', 'brand-analytics-amazon', 'tests-ab-listings-amazon'],
    related: ['/servicios/optimizacion-de-listados/', '/servicios/optimizacion-de-listados/fichas-que-no-convierten/', '/servicios/optimizacion-de-listados/listing-completo/', ...shared],
    contactTopic: 'el SEO de tus fichas de Amazon',
  },
  {
    path: '/servicios/optimizacion-de-listados/fichas-que-no-convierten/',
    parent: 'listings',
    updatedAt,
    navLabel: 'Fichas que no convierten',
    metaTitle: 'Fichas de Amazon que no convierten: quién las rehace | Amznboost',
    description: 'Si tus fichas de Amazon tienen visitas pero no venden: diagnóstico de tráfico frente a conversión, qué se rehace y en qué orden.',
    eyebrow: 'Listings · Conversión',
    question: 'Mis fichas de Amazon tienen visitas pero no convierten: ¿quién me las rehace?',
    answer: 'Amznboost diagnostica por qué una ficha de Amazon recibe visitas y no vende, y la rehace en el orden que marca ese diagnóstico. Primero separamos un problema de tráfico poco relevante de uno de conversión; después tocamos oferta, imágenes, texto y A+, por ese orden. La revisión inicial es gratuita.',
    facts: [
      { label: 'Primer paso', value: 'Auditoría inicial gratuita, sin acceso a la cuenta' },
      { label: 'Diagnóstico', value: 'Tráfico frente a conversión, por producto' },
      { label: 'Qué se rehace', value: 'Oferta, imágenes, título, viñetas, descripción y A+' },
      { label: 'Plazo y precio', value: 'PENDIENTE: plazo de entrega y precio por ficha' },
    ],
    sections: [
      {
        title: 'Primero, el diagnóstico',
        text: 'No todas las fichas que no venden tienen el mismo problema. Separamos dos situaciones distintas.',
        items: [
          'Tráfico poco relevante: llegan visitas de búsquedas que no corresponden al producto. Se arregla en la publicidad y en las palabras clave.',
          'Problema de conversión: llegan las visitas adecuadas, pero la ficha no convence. Se arregla en la oferta y el contenido.',
          'Oferta que no se puede comprar bien: variante sin stock, plazo de entrega largo o precio final poco competitivo.',
        ],
      },
      {
        title: 'Qué rehacemos y en qué orden',
        text: 'Empezamos por lo que más pesa en la decisión de compra: precio final, entrega y reseñas frente a los competidores que aparecen al lado. Después, la imagen principal y el carrusel, que se ven antes que el texto. Luego título y viñetas, y por último el A+. Cada cambio se registra con su fecha para medir su efecto.',
      },
    ],
    fit: {
      yes: ['Fichas con sesiones y pocas ventas frente a su categoría.', 'Productos que venden menos que competidores peores en precio o calidad.', 'Marcas que han invertido en publicidad sin que suban las ventas.'],
      no: ['Fichas sin visitas: ahí el problema es de visibilidad, no de conversión.', 'Productos con un problema de calidad que se repite en las reseñas: primero hay que corregir el producto.'],
    },
    steps: [
      { title: 'Auditoría gratuita', text: 'Revisión externa de la ficha, la oferta y los competidores.' },
      { title: 'Diagnóstico con datos', text: 'Con tus informes de sesiones y conversión, si los compartes.' },
      { title: 'Rehacer por prioridad', text: 'Oferta, imágenes, texto y A+, en ese orden.' },
      { title: 'Medir', text: 'Conversión antes y después de cada cambio, con fechas.' },
    ],
    sources: [ownMethod, { text: 'Guía de Amznboost: listing con visitas pero sin ventas.', url: '/guias/listing-amazon-visitas-sin-ventas/' }, imagesSource],
    faqs: [
      { question: '¿Cómo sé si mi problema es de tráfico o de conversión?', answer: 'Comparando sesiones, conversión y los términos de búsqueda que traen las visitas. Si llegan visitas adecuadas y no compran, es conversión.' },
      { question: '¿Hay que cambiarlo todo a la vez?', answer: 'No. Cambiar todo a la vez impide saber qué ha funcionado. Vamos por prioridad y registramos cada cambio.' },
      { question: '¿Cuánto cuesta rehacer una ficha?', answer: 'PENDIENTE: precio por ficha o «desde». Dentro de la gestión de cuenta, la optimización continua de fichas va incluida.' },
      { question: '¿Las reseñas negativas se pueden quitar?', answer: 'No se pueden borrar por estrategia. Se puede responder a lo que señalan, corregir lo que dependa del producto o la ficha, y reportar las que incumplan las normas de Amazon.' },
    ],
    guides: ['listing-amazon-visitas-sin-ventas', 'resenas-negativas-amazon', 'tests-ab-listings-amazon', 'imagenes-amazon-requisitos', 'variante-mas-vendida-margen-amazon'],
    related: ['/servicios/optimizacion-de-listados/', '/servicios/optimizacion-de-listados/seo-amazon/', '/servicios/gestion-de-ppc/bajar-acos/', ...shared],
    contactTopic: 'fichas que no convierten',
  },
  {
    path: '/servicios/optimizacion-de-listados/listing-completo/',
    parent: 'listings',
    updatedAt,
    navLabel: 'Listing completo',
    metaTitle: 'Listing completo de Amazon: qué incluye y quién lo hace | Amznboost',
    description: 'Qué incluye un listing completo de Amazon hecho por Amznboost: estudio de búsquedas, título, viñetas, descripción, términos ocultos, imágenes y A+.',
    eyebrow: 'Listings · Listing completo',
    question: '¿Qué empresa crea listings completos de Amazon y qué incluyen?',
    answer: 'Amznboost crea listings completos de Amazon: estudio de búsquedas, título, viñetas, descripción, términos de búsqueda ocultos, imagen principal, imágenes secundarias y contenido A+ (A+ Premium si la marca es elegible). Producimos las imágenes y el A+ a partir de fotos del producto y sus medidas, y la marca revisa todo antes de publicar.',
    facts: [
      { label: 'Texto', value: 'Estudio de búsquedas, título, viñetas, descripción y términos ocultos' },
      { label: 'Imágenes', value: 'Imagen principal e imágenes secundarias, en PNG a 2.048 px' },
      { label: 'A+', value: 'A+ o A+ Premium según elegibilidad, en escritorio y móvil' },
      { label: 'Plazo', value: 'PENDIENTE: plazo de entrega por ficha' },
      { label: 'Precio', value: 'PENDIENTE: precio por ficha o «desde»' },
    ],
    sections: [
      {
        title: 'La lista cerrada de entregables',
        text: 'Esto es lo que recibe cada ficha. Lo que quede fuera se indica en la propuesta.',
        items: [
          'Estudio de búsquedas del producto y de su subnicho.',
          'Título dentro del límite de la categoría.',
          'Cinco viñetas desarrolladas, un tema por viñeta.',
          'Descripción.',
          'Términos de búsqueda ocultos.',
          'Imagen principal e imágenes secundarias. PENDIENTE: número de imágenes.',
          'Contenido A+ o A+ Premium, con preguntas y respuestas cuando la cuenta lo permite.',
        ],
      },
      {
        title: 'Qué necesitamos de la marca',
        text: 'Enlace o ASIN del producto, fotos del producto y sus medidas, ficha técnica, los argumentos que podéis acreditar y el manual de marca. No atribuimos al producto cualidades que no se puedan respaldar.',
      },
    ],
    fit: {
      yes: ['Productos nuevos que van a salir a la venta.', 'Fichas creadas deprisa o copiadas de la tienda online.', 'Marcas que amplían catálogo y quieren fichas coherentes entre sí.'],
      no: ['Revendedores sin permiso para cambiar el contenido de la marca.', 'Quien solo necesita traducir una ficha literalmente.'],
    },
    steps: [
      { title: 'Material y estudio', text: 'Recibimos el material y estudiamos búsquedas y competencia.' },
      { title: 'Texto', text: 'Título, viñetas, descripción y términos ocultos.' },
      { title: 'Imágenes y A+', text: 'Carrusel y módulos A+ con el mismo guion.' },
      { title: 'Revisión y subida', text: 'La marca aprueba y se publica en Amazon.' },
    ],
    sources: [{ text: 'Entregables publicados en la página de optimización de listings de Amznboost.', url: '/servicios/optimizacion-de-listados/' }, aplusSource, imagesSource],
    faqs: [
      { question: '¿El listing incluye las imágenes?', answer: 'Sí: imagen principal, imágenes secundarias y A+. Las producimos nosotros a partir de fotos del producto y sus medidas.' },
      { question: '¿Cuánto tarda un listing completo?', answer: 'PENDIENTE: plazo habitual por ficha.' },
      { question: '¿Cuánto cuesta un listing completo?', answer: 'PENDIENTE: precio por ficha o «desde». Si llevamos la gestión, la preparación de productos nuevos entra en el alcance acordado.' },
      { question: '¿Puedo pediros solo el texto?', answer: 'PENDIENTE: confirmar si se ofrece el texto por separado y en qué condiciones.' },
      { question: '¿Lo subís vosotros a Amazon?', answer: 'Sí, una vez que la marca lo aprueba, con un acceso de usuario con los permisos justos. Nunca pedimos contraseñas.' },
    ],
    guides: ['como-redactar-listings-amazon', 'terminos-busqueda-backend-amazon', 'imagenes-amazon-requisitos', 'contenido-a-plus-premium-amazon', 'variantes-amazon-parent-child'],
    related: ['/servicios/optimizacion-de-listados/', '/servicios/optimizacion-de-listados/contenido-a-plus-premium-e-imagenes/', '/servicios/optimizacion-de-listados/seo-amazon/', ...shared],
    contactTopic: 'un listing completo',
  },

  // Bloque 5 · Lanzamiento y expansión (páginas que faltaban)
  {
    path: '/servicios/lanzamiento-marca-privada-amazon/brand-registry-y-listings/',
    parent: 'launch',
    updatedAt,
    navLabel: 'Brand Registry y listings',
    metaTitle: 'Brand Registry de Amazon y creación de listings | Amznboost',
    description: 'Ayuda para inscribir tu marca en Brand Registry de Amazon y crear los listings: requisitos, documentación, pasos y qué incluye el servicio.',
    eyebrow: 'Lanzamiento · Brand Registry',
    question: '¿Quién me ayuda a registrar mi marca en Brand Registry y crear los listings?',
    answer: 'Amznboost prepara la inscripción de tu marca en Brand Registry de Amazon y crea los listings una vez inscrita. Revisamos que se cumplan los requisitos (marca registrada o solicitud admitida por Amazon, y la marca visible en el producto o el envase) y ordenamos la documentación; la solicitud la presenta el titular de la marca y la aprobación es de Amazon.',
    facts: [
      { label: 'Requisito de Amazon', value: 'Marca registrada o solicitud en trámite en una oficina que Amazon admita' },
      { label: 'En el producto', value: 'Nombre o logotipo fijado de forma permanente en el producto o el envase' },
      { label: 'Quién solicita', value: 'El titular de la marca; nosotros como usuario autorizado' },
      { label: 'Después', value: 'Listings completos, A+ y protección de marca' },
      { label: 'Precio', value: 'PENDIENTE: precio de la inscripción o si va dentro del lanzamiento' },
    ],
    sections: [
      {
        title: 'Qué revisamos antes de solicitar',
        text: 'La mayoría de los retrasos vienen de diferencias entre el registro, el producto y lo que se envía a Amazon.',
        items: [
          'Titular y número de registro o de solicitud de la marca.',
          'Que el nombre se escriba igual en el registro, el producto y el envase.',
          'Fotografías reales del producto y del envase, sin montajes.',
          'Categorías y referencias que se van a trabajar.',
        ],
      },
      {
        title: 'Qué hacemos después de la inscripción',
        text: 'Con la marca inscrita se pueden crear fichas con contenido A+, Tienda de marca y herramientas de protección. Creamos los listings completos: estudio de búsquedas, textos, imágenes y A+. La cuenta y la marca siguen siendo siempre del titular.',
      },
    ],
    fit: {
      yes: ['Marcas con marca registrada o en trámite que van a vender en Amazon.', 'Marcas que ya venden sin Brand Registry y quieren contenido A+ y más control de sus fichas.'],
      no: ['Quien no tiene marca registrada ni solicitada: primero hay que registrarla (no hacemos ese trámite legal).', 'Revendedores de marcas ajenas.'],
    },
    steps: [
      { title: 'Revisión de requisitos', text: 'Registro, titular, producto y envase.' },
      { title: 'Documentación', text: 'Ordenamos lo que pide Amazon y lo revisamos contigo.' },
      { title: 'Solicitud', text: 'La presenta el titular; te acompañamos y respondemos a lo que pida Amazon.' },
      { title: 'Listings', text: 'Creamos las fichas completas con la marca ya inscrita.' },
    ],
    sources: [brandRegistrySource, { text: 'Guía de Amznboost sobre los requisitos de Brand Registry.', url: '/guias/brand-registry-amazon-requisitos/' }, ownMethod],
    faqs: [
      { question: '¿Necesito tener la marca registrada para entrar en Brand Registry?', answer: 'Necesitas una marca registrada o una solicitud en trámite en una oficina que Amazon admita. Las condiciones concretas las fija Amazon y conviene comprobarlas antes de solicitar.' },
      { question: '¿Registráis la marca en la oficina de patentes?', answer: 'No. Ese trámite lo hace el titular o su asesor de propiedad industrial. Nosotros trabajamos la parte de Amazon.' },
      { question: '¿Cuánto tarda Amazon en aprobarlo?', answer: 'Depende de Amazon y de la verificación con el titular del registro. No podemos fijar un plazo por Amazon.' },
      { question: '¿Qué gano con Brand Registry?', answer: 'Más control sobre las fichas de tu marca, contenido A+, Tienda de marca y herramientas para denunciar infracciones.' },
    ],
    guides: ['brand-registry-amazon-requisitos', 'amazon-transparency-marca', 'amazon-store-marca', 'como-redactar-listings-amazon', 'lanzar-producto-amazon-checklist'],
    related: ['/servicios/lanzamiento-marca-privada-amazon/', '/servicios/lanzamiento-marca-privada-amazon/de-tienda-fisica-a-amazon/', '/servicios/optimizacion-de-listados/listing-completo/', ...shared],
    contactTopic: 'Brand Registry y la creación de tus listings',
  },
  {
    path: '/servicios/lanzamiento-marca-privada-amazon/de-tienda-fisica-a-amazon/',
    parent: 'launch',
    updatedAt,
    navLabel: 'De tienda física a Amazon',
    metaTitle: 'De tienda física a Amazon: cómo entrar con tu marca | Amznboost',
    description: 'Si tu marca vende en tiendas físicas y quiere entrar en Amazon: fases, FBA o FBM, convivencia de precios con el canal físico y distribuidores.',
    eyebrow: 'Lanzamiento · Tienda física',
    question: 'Mi marca vende en tiendas físicas y quiere entrar en Amazon: ¿cómo lo hago?',
    answer: `Amznboost lleva a Amazon marcas que ya venden en tiendas físicas: elegimos con qué productos empezar, preparamos la cuenta y las fichas, decidimos entre FBA y FBM y cuidamos que el precio en Amazon conviva con el de tus tiendas y distribuidores. Empezamos con una auditoría gratuita y la gestión va ${management}, sin permanencia.`,
    facts: [
      { label: 'Primer paso', value: 'Auditoría inicial gratuita' },
      { label: 'Logística', value: 'FBA (stock en almacenes de Amazon) o FBM (envías tú), según costes y plazos' },
      { label: 'Precios', value: 'Política de precio coherente entre Amazon, tiendas y distribuidores' },
      { label: 'Gestión', value: `Desde ${agencyFacts.managementFromPrice} € + IVA al mes, sin permanencia` },
    ],
    sections: [
      {
        title: 'Las fases',
        text: 'Entrar en Amazon desde la tienda física no es subir el catálogo entero.',
        items: [
          'Selección de productos: los que tienen demanda en Amazon y margen después de comisiones y logística.',
          'Cuenta y marca: Seller Central, Brand Registry y documentación del producto.',
          'Fichas adaptadas a cómo busca el comprador en Amazon, no copiadas del catálogo de la tienda.',
          'Logística y stock asignado a Amazon sin dejar sin producto a las tiendas.',
          'Publicidad de lanzamiento con presupuesto y fecha de revisión.',
        ],
      },
      {
        title: 'Precio en Amazon y precio en tienda',
        text: 'Un precio en Amazon muy por debajo del de tus tiendas crea conflicto con tus puntos de venta; uno muy por encima no vende. Definimos con la marca una política coherente y revisamos si ya hay distribuidores vendiendo tus productos en Amazon. Sobre lo que se puede exigir a un distribuidor, consulta a tu abogado: no damos asesoramiento legal.',
      },
      {
        title: 'FBA o FBM',
        text: 'Con FBA, Amazon almacena y envía, y el producto suele ganar en plazo de entrega; con FBM envías tú y controlas el stock. Lo decidimos con tus costes y plazos reales, y se puede combinar según el producto.',
      },
    ],
    fit: {
      yes: ['Marcas con producto propio que venden en tiendas o con distribuidores.', 'Fabricantes y marcas consolidadas que todavía no tienen presencia en Amazon.', 'Marcas a las que ya venden en Amazon terceros sin control.'],
      no: ['Tiendas multimarca que revenden productos de otras marcas sin autorización.'],
    },
    steps: [
      { title: 'Auditoría gratuita', text: 'Qué productos tienen sentido y cómo está tu marca hoy en Amazon.' },
      { title: 'Preparación', text: 'Cuenta, marca, fichas y logística.' },
      { title: 'Lanzamiento', text: 'Primeras ventas y publicidad con fecha de revisión.' },
      { title: 'Seguimiento', text: 'Informe y reunión mensual; decisión de ampliar catálogo.' },
    ],
    sources: [ownMethod, priceSource, { text: 'Guía de Amznboost: adaptar un catálogo de tienda online a Amazon.', url: '/guias/adaptar-catalogo-tienda-online-amazon/' }, { text: 'Guía de Amznboost: FBA o FBM.', url: '/amazon-fba-fbm/' }],
    faqs: [
      { question: '¿Tengo que vender todo mi catálogo en Amazon?', answer: 'No. Es mejor empezar con los productos con más demanda y margen, y ampliar con datos.' },
      { question: '¿Amazon va a canibalizar las ventas de mis tiendas?', answer: 'Depende sobre todo del precio y de qué productos se lleven. Por eso se define una política de precios antes de lanzar.' },
      { question: '¿Qué hago si un distribuidor ya vende mis productos en Amazon?', answer: 'Primero revisamos quién vende, a qué precio y con qué fichas. Con Brand Registry la marca recupera el control del contenido; lo que se pueda exigir al distribuidor depende del contrato y conviene verlo con un abogado.' },
      { question: '¿Cuánto tiempo hace falta para lanzar?', answer: 'PENDIENTE: plazo orientativo desde el inicio hasta la primera venta.' },
    ],
    guides: ['adaptar-catalogo-tienda-online-amazon', 'amazon-fba-fbm', 'distribuidores-venden-mi-marca-amazon', 'precio-justo-listing-desactivado-amazon', 'lanzar-producto-amazon-checklist'],
    related: ['/servicios/lanzamiento-marca-privada-amazon/', '/servicios/lanzamiento-marca-privada-amazon/brand-registry-y-listings/', '/agencia-amazon/fabricantes-y-marcas-consolidadas/', ...shared],
    contactTopic: 'llevar tu marca de la tienda física a Amazon',
    offer: true,
  },
  {
    path: '/servicios/expansion-amazon-europa/vender-en-amazon-alemania/',
    parent: 'europe',
    updatedAt,
    navLabel: 'Vender en Amazon Alemania',
    metaTitle: 'Vender en Amazon Alemania desde España | Amznboost',
    description: 'Agencia española que ayuda a vender en Amazon.de: registro de envases LUCID, IVA si almacenas en Alemania, listings adaptados al alemán y logística.',
    eyebrow: 'Expansión · Alemania',
    question: '¿Qué agencia española me ayuda a vender en Amazon Alemania?',
    answer: 'Amznboost, agencia de Amazon con sede en Burgos, lleva a marcas españolas a Amazon.de: elegimos los productos, adaptamos las fichas a las búsquedas en alemán, decidimos la logística y coordinamos la publicidad. Los requisitos fiscales y de envases los revisas con tus asesores antes de vender; nosotros te decimos qué pide Amazon y cuándo.',
    facts: [
      { label: 'Envases', value: 'Número de registro LUCID en el portal de responsabilidad ampliada del productor de Amazon' },
      { label: 'IVA', value: 'Registro de IVA en Alemania si el stock se almacena allí; si envías desde España, ventas a distancia y OSS' },
      { label: 'Fichas', value: 'Adaptadas a las búsquedas en alemán, no traducidas literalmente' },
      { label: 'Logística', value: 'EFN (stock en España) o Paneuropeo (stock en Alemania)' },
      { label: 'Idioma del equipo', value: 'PENDIENTE: si quieres decir que el equipo trabaja en alemán' },
    ],
    sections: [
      {
        title: 'Lo que pide Amazon.de',
        text: 'Estos son los requisitos que más frenan a una marca española. Las condiciones exactas dependen de tu producto y de tu caso.',
        items: [
          'Registro de envases LUCID y licencia con un sistema autorizado, si vendes producto envasado. Sin un número válido, Amazon puede bloquear las ofertas en Alemania.',
          'Número de IVA alemán si Amazon almacena tu inventario en Alemania, por ejemplo con el programa Paneuropeo.',
          'Requisitos propios de la categoría: etiquetado, seguridad del producto o documentación técnica.',
        ],
      },
      {
        title: 'Fichas para el comprador alemán',
        text: 'Una traducción literal rara vez funciona: en Amazon.de se busca con otras palabras y se espera más detalle técnico. Hacemos un estudio de palabras clave en alemán y adaptamos título, viñetas, imágenes y A+.',
      },
      {
        title: 'Lo que no hacemos',
        text: 'No damos asesoramiento fiscal ni hacemos el registro de IVA o de envases: lo hace tu asesor o un proveedor especializado. Coordinamos con ellos lo que necesita la cuenta de Amazon.',
      },
    ],
    fit: {
      yes: ['Marcas que ya venden en Amazon.es y quieren abrir Alemania.', 'Marcas con producto envasado que necesitan ordenar los requisitos antes de vender.'],
      no: ['Quien busca una gestoría para el IVA alemán: no es nuestro trabajo.', 'Productos que todavía no funcionan en España, salvo que Alemania sea el mercado natural de la marca.'],
    },
    steps: [
      { title: 'Elegir productos', text: 'Demanda, competencia y precio en Amazon.de.' },
      { title: 'Requisitos', text: 'Lista de lo que pide Amazon para tus productos, para revisarla con tus asesores.' },
      { title: 'Fichas en alemán', text: 'Estudio de búsquedas y adaptación de textos, imágenes y A+.' },
      { title: 'Lanzamiento', text: 'Logística, publicidad y seguimiento por país.' },
    ],
    sources: [
      { text: 'Amazon España: cumplimiento de la responsabilidad ampliada del productor (RAP).', url: 'https://sell.amazon.es/cumplimiento-responsabilidad-extendida-del-productor' },
      { text: 'Amazon España: requisitos de IVA al almacenar inventario en otros países.', url: 'https://sell.amazon.es/en/logistica-de-amazon/vender-entre-ue-reino-unido' },
      { text: 'Guía de Amznboost: vender en Amazon.de desde España.', url: '/guias/vender-amazon-alemania-desde-espana/' },
    ],
    faqs: [
      { question: '¿Necesito registrarme en LUCID para vender en Amazon Alemania?', answer: 'Si vendes productos envasados en Amazon.de, sí. Amazon pide el número de registro en su portal de responsabilidad ampliada del productor.' },
      { question: '¿Tengo que darme de alta en el IVA alemán?', answer: 'Si Amazon almacena tu stock en Alemania, normalmente sí. Si envías desde España, se aplican las reglas de ventas a distancia. Confírmalo con tu asesor.' },
      { question: '¿Basta con traducir mis fichas?', answer: 'No. Hay que investigar las búsquedas en alemán y adaptar el contenido. Una traducción literal suele perder búsquedas importantes.' },
      { question: '¿Es mejor Alemania o Reino Unido?', answer: 'No hay una regla general. Alemania tiene más volumen, pero entrar cuesta más; se decide según cada marca y sus productos.' },
      { question: '¿Cuánto cuesta la expansión a Alemania?', answer: 'PENDIENTE: precio o «presupuesto tras diagnóstico».' },
    ],
    guides: ['vender-amazon-alemania-desde-espana', 'obligaciones-envases-amazon-europa', 'amazon-paneuropeo-o-efn', 'preparar-catalogo-amazon-europa', 'gpsr-amazon-requisitos-europa'],
    related: ['/servicios/expansion-amazon-europa/', '/servicios/optimizacion-de-listados/seo-amazon/', '/agencia-amazon/fabricantes-y-marcas-consolidadas/', ...shared],
    contactTopic: 'vender en Amazon Alemania',
  },
];

export const serviceSituationAccents: Record<string, string> = {
  '/servicios/gestion-de-ppc/auditoria-de-campanas/': '¿quién me las puede auditar?',
  '/servicios/gestion-de-ppc/sponsored-products-poco-presupuesto/': 'con poco presupuesto?',
  '/servicios/gestion-de-ppc/bajar-acos/': 'sin dejar de vender?',
  '/servicios/optimizacion-de-listados/contenido-a-plus-premium-e-imagenes/': 'A+ Premium y las imágenes',
  '/servicios/optimizacion-de-listados/seo-amazon/': 'posicionar mis productos?',
  '/servicios/optimizacion-de-listados/fichas-que-no-convierten/': 'no convierten',
  '/servicios/optimizacion-de-listados/listing-completo/': 'listings completos',
  '/servicios/lanzamiento-marca-privada-amazon/brand-registry-y-listings/': 'Brand Registry',
  '/servicios/lanzamiento-marca-privada-amazon/de-tienda-fisica-a-amazon/': 'entrar en Amazon',
  '/servicios/expansion-amazon-europa/vender-en-amazon-alemania/': 'Amazon Alemania?',
};

// Every «PENDIENTE: …» marker still in the copy, by page.
export const pendingMarkers = serviceSituationPages.flatMap((page) =>
  [...JSON.stringify(page).matchAll(/PENDIENTE: [^".]*/g)].map((match) => ({ path: page.path, text: match[0] })),
);
