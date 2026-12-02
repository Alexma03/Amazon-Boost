import { agencyFacts } from './agency-facts.ts';
import { trainingService } from './training.ts';

export type ServicePage = {
  path: string;
  title: string;
  metaTitle: string;
  description: string;
  promise: string;
  category: string;
  intro: string;
  needs: string[];
  scope: { title: string; text: string; items: string[] }[];
  deliverable: string;
  preparation: string[];
  faqs: { question: string; answer: string }[];
  guides: string[];
  related: string[];
  proof: 'organic' | 'team' | 'visual';
  accent?: string;
  // Documented case shown in place of the generic proof block.
  caseStudy?: string;
  price?: { summary: string; note: string; offer: { name: string; description: string; minPrice: number; currency: string; billingDuration: string } };
};

export const servicePages: ServicePage[] = [
  {
    path: '/servicios/gestion-de-cuenta/',
    title: 'Gestión de cuentas Amazon',
    accent: 'cuentas Amazon',
    metaTitle: 'Gestión de cuentas Amazon Seller Central | Amznboost',
    description: 'Gestión de cuentas de Amazon desde 400 € + IVA al mes, sin permanencia: estrategia, Amazon Ads, fichas, stock e incidencias con un único responsable.',
    promise: 'Delega la cuenta. Conserva el control.',
    category: 'Gestión integral',
    intro: 'Amznboost gestiona cuentas de Amazon de marcas privadas desde 400 € + IVA al mes, sin permanencia: estrategia, Amazon Ads, fichas, stock e incidencias de Seller Central, con un único responsable. La cuota de partida corresponde a una cuenta de un producto; con más referencias o mercados, el precio se concreta en la propuesta. Trabajamos en España y Europa, con prioridades claras e informes que explican qué cambia y por qué.',
    needs: ['La operativa absorbe a tu equipo.', 'Publicidad, catálogo y stock avanzan por separado.', 'Necesitas entender el margen antes de crecer.'],
    scope: [
      { title: 'Qué incluye cada mes', text: 'La gestión cubre el trabajo recurrente de la cuenta. Lo que no entre en el alcance queda por escrito en la propuesta.', items: ['Estrategia y prioridades del mes, acordadas con la marca.', 'Gestión de Amazon Ads: estructura, pujas, términos de búsqueda y negativas. La inversión publicitaria va aparte.', 'Optimización continua de fichas: textos, imágenes y contenido A+, producidos por el equipo.', 'Preparación de nuevos productos cuando el catálogo crece: estudio de mercado, textos, imágenes y A+ Premium.', 'Seguimiento de stock, envíos a FBA e incidencias de Seller Central.', 'Informe de resultados y reuniones de seguimiento.'] },
      { title: 'Dirección de cuenta', text: 'Partimos de tu catálogo, tus recursos y tus objetivos. Acordamos qué delegas y qué decisiones necesitan tu aprobación.', items: ['Diagnóstico inicial y prioridades por ASIN.', 'Plan de trabajo compartido con responsables.', 'Informes de evolución y siguientes decisiones.'] },
      { title: 'Publicidad y conversión', text: 'El presupuesto no se decide al margen del producto. Coordinamos campañas, fichas y propuesta visual para trabajar sobre el mismo objetivo.', items: ['Estructura y seguimiento de campañas PPC.', 'SEO de listings e imágenes según el alcance.', 'Lectura conjunta de tráfico, pedidos y margen.'] },
      { title: 'Catálogo y disponibilidad', text: 'Cuidamos la operativa que sostiene las ventas y anticipamos los cambios que exige cada mercado.', items: ['Incidencias de catálogo y variantes.', 'Seguimiento de inventario FBA y FBM.', 'Coordinación de precios y expansión europea.'] },
    ],
    deliverable: 'Una cuenta con responsables, prioridades e información para decidir. Tú sabes qué está pasando; nosotros nos ocupamos de ejecutar el alcance acordado.',
    preparation: ['Enlace a tu marca o catálogo.', 'Países en los que vendes y modelo FBA o FBM.', 'Qué gestiona hoy tu equipo y qué quieres delegar.'],
    faqs: [
      { question: '¿Podéis gestionar toda la cuenta o solo una parte?', answer: 'Podemos abordar la gestión integral o un alcance concreto. Antes de empezar dejamos por escrito responsabilidades, entregables y coordinación con tu equipo.' },
      { question: '¿Cuánto cuesta la gestión mensual?', answer: `${agencyFacts.managementPriceSummary} ${agencyFacts.managementPriceNote}` },
      { question: '¿La inversión en Amazon Ads está incluida?', answer: 'No. La inversión publicitaria la paga la marca directamente a Amazon y va aparte de la cuota de gestión. La recomendamos según el margen y el objetivo de cada producto.' },
      { question: '¿Hay permanencia?', answer: `No. ${agencyFacts.commitmentSummary} Recomendamos valorar el trabajo con varios meses de datos, pero no es una condición del contrato.` },
      { question: '¿Trabajáis con cuentas grandes?', answer: 'Sí. Gestionamos desde marcas con un producto hasta fabricantes con catálogos amplios; en estos casos el precio se presupuesta según referencias y mercados.' },
      { question: '¿Sigo siendo titular de la cuenta?', answer: 'Sí. La cuenta y sus activos siguen siendo tuyos. Cuando se necesite acceso, trabajamos con permisos delegados, sin pedirte que compartas tu contraseña.' },
      { question: '¿Cómo sabré qué se está haciendo?', answer: 'Acordamos la frecuencia de seguimiento y los informes. Revisamos acciones, evolución de indicadores y decisiones pendientes; no solo la cifra de ventas.' },
    ],
    guides: ['evitar-roturas-stock-amazon', 'variantes-amazon-parent-child', 'buy-box-amazon-oferta-destacada', 'inventario-varado-amazon', 'cambiar-agencia-amazon', 'suscribete-y-ahorra-amazon-vendedores', 'reducir-devoluciones-amazon', 'amazon-store-marca', 'vender-cosmetica-amazon', 'vender-complementos-alimenticios-amazon', 'vender-productos-mascotas-amazon', 'tarifas-fba-calcular-rentabilidad', 'indice-rendimiento-inventario-ipi-amazon', 'reembolsos-inventario-fba-perdido', 'tarifas-fba-bajo-precio-amazon', 'asin-duplicados-amazon', 'ventas-beneficio-amazon', 'inventario-fba-baja-rotacion', 'caida-ventas-amazon', 'plan-reposicion-fba-amazon', 'rentabilidad-amazon-coste-agencia', 'externalizar-amazon-ads-gestion-integral', 'distribuidores-venden-mi-marca-amazon', 'reponer-amazon-beneficio-sin-caja', 'variante-mas-vendida-margen-amazon', 'reactivar-producto-amazon-tras-agotado', 'como-elegir-agencia-amazon', 'que-hace-agencia-amazon-cada-mes', 'informe-mensual-agencia-amazon', 'resenas-negativas-amazon', 'precio-justo-listing-desactivado-amazon'],
    related: ['/servicios/gestion-de-ppc/', '/servicios/auditoria-de-cuenta/', '/consultoria-amazon/'],
    proof: 'organic',
    price: {
      summary: agencyFacts.managementPriceSummary,
      note: agencyFacts.managementPriceNote,
      offer: { name: 'Gestión mensual de cuenta de Amazon', description: `${agencyFacts.managementPriceSummary} ${agencyFacts.managementPriceNote}`, minPrice: agencyFacts.managementFromPrice, currency: 'EUR', billingDuration: 'P1M' },
    },
  },
  {
    path: '/servicios/gestion-de-ppc/',
    title: 'Agencia PPC Amazon',
    metaTitle: 'Agencia PPC Amazon para marcas privadas | Amznboost',
    description: 'Gestión de Amazon Ads para marcas privadas: estrategia, campañas, términos de búsqueda y seguimiento del margen. Solicita una revisión de tu publicidad.',
    promise: 'Publicidad con dirección. Crecimiento con criterio.',
    category: 'Amazon Ads',
    intro: 'Diseñamos una estrategia para escalar la cuenta y trabajar el posicionamiento sin perder de vista la rentabilidad. Cada campaña tiene una función; cada decisión, una razón.',
    needs: ['El gasto crece sin una lectura clara del retorno.', 'Hay campañas activas, pero no una estrategia común.', 'Quieres lanzar o escalar productos con control.'],
    scope: [
      { title: 'Entender dónde puede competir el producto', text: 'Revisamos margen, precio, disponibilidad y ficha antes de decidir cuánto sentido tiene atraer más tráfico.', items: ['Objetivos por ASIN y fase del producto.', 'Lectura de ACOS y TACOS con el contexto de la cuenta.', 'Revisión del histórico y de los periodos de atribución.'] },
      { title: 'Dar una función a cada campaña', text: 'Ordenamos descubrimiento, captación y defensa de marca para que la estructura se pueda interpretar y mantener.', items: ['Segmentación por búsquedas y productos.', 'Campañas y formatos según elegibilidad y objetivo.', 'Negativas y presupuestos con criterio documentado.'] },
      { title: 'Auditoría de campañas como servicio puntual', text: 'Si tu equipo o tu agencia llevan la publicidad y quieres una segunda opinión, revisamos las campañas sin necesidad de contratar la gestión. El precio se fija según el número de campañas y mercados.', items: ['Estructura, función de cada campaña y solapamientos.', 'Términos de búsqueda con gasto sin ventas y negativas que faltan.', 'Pujas, ubicaciones y presupuesto frente al margen de cada producto.', 'Informe con las prioridades, para que las ejecute tu equipo o nosotros.'] },
      { title: 'Optimizar y explicar las decisiones', text: 'Contrastar hipótesis exige datos comparables. Registramos cambios y revisamos su efecto sin confundir una oscilación puntual con una tendencia.', items: ['Revisión de términos, pujas y asignación de inversión.', 'Coordinación con cambios de listing y stock.', 'Informe de rendimiento y siguientes acciones.'] },
    ],
    deliverable: 'Una estructura publicitaria que se entiende, objetivos ligados al producto y seguimiento del gasto. Sin comprometer un ACOS universal ni prometer ventas que nadie puede asegurar.',
    preparation: ['Catálogo prioritario y países.', 'Inversión actual y objetivos de negocio.', 'Informes publicitarios del periodo que acordemos.'],
    faqs: [
      { question: '¿Qué ACOS podéis conseguir?', answer: 'No fijamos una cifra sin conocer el margen, la categoría y el objetivo. Un lanzamiento, una campaña de marca y una de captación no se evalúan de la misma manera.' },
      { question: '¿Trabajáis con campañas que ya están activas?', answer: 'Sí. Primero revisamos su histórico y su función. Conservamos lo que aporta información útil y proponemos cambios con una razón, no una reconstrucción automática.' },
      { question: '¿Podéis auditar solo mis campañas sin llevar la gestión?', answer: 'Sí. La auditoría de campañas es un servicio puntual: revisamos estructura, términos, pujas y presupuesto, y te entregamos un informe con prioridades. Se presupuesta según el número de campañas y mercados.' },
      { question: '¿Hace falta un presupuesto mínimo?', answer: 'La viabilidad depende del coste del tráfico, la conversión esperada y la cantidad de productos. Revisamos si la inversión permite aprender antes de recomendar un alcance.' },
      { question: '¿PPC incluye cambiar mis imágenes y listings?', answer: 'Detectamos esas necesidades al revisar la cuenta. La producción de imágenes o una optimización completa se concreta de forma separada en la propuesta.' },
    ],
    guides: ['acos-tacos-amazon', 'listing-amazon-visitas-sin-ventas', 'evitar-roturas-stock-amazon', 'amazon-ads-sin-impresiones', 'palabras-clave-negativas-amazon', 'amazon-attribution-trafico-externo', 'cupones-promociones-amazon', 'amazon-ads-clics-sin-ventas', 'informe-terminos-busqueda-amazon-ads', 'campanas-automaticas-manuales-amazon', 'presupuesto-amazon-ads', 'cpc-alto-amazon-ads', 'ctr-bajo-amazon-ads', 'calendario-estacional-amazon', 'marca-nueva-sin-busquedas-amazon', 'amazon-ads-promocion-resultado-real', 'sponsored-brands-display-video-amazon', 'prime-day-black-friday-vendedores-amazon', 'formacion-amazon-ads-equipos'],
    related: ['/servicios/optimizacion-de-listados/', '/servicios/gestion-de-cuenta/', '/servicios/auditoria-de-cuenta/'],
    proof: 'team',
  },
  {
    path: '/servicios/auditoria-de-cuenta/',
    title: 'Auditoría de cuenta Amazon',
    metaTitle: 'Auditoría de cuenta Amazon: diagnóstico inicial | Amznboost',
    description: 'Identifica qué frena tu cuenta Amazon: campañas, conversión, catálogo y stock. Solicita una auditoría inicial y conoce las prioridades de tu cuenta.',
    promise: 'Antes de invertir más, entiende qué está pasando.',
    category: 'Diagnóstico',
    intro: 'La auditoría inicial de Amznboost es gratuita y sin compromiso: una revisión externa de tus fichas, tu oferta, tu precio y tu competencia, sin acceso a la cuenta. Te devolvemos una primera lectura de qué frena las ventas y qué haríamos primero; si hace falta un análisis completo con datos de publicidad y de Seller Central, se presupuesta antes de hacerlo.',
    needs: ['Las ventas se han estancado y no sabes por dónde empezar.', 'La publicidad parece funcionar, pero el margen no acompaña.', 'Necesitas una segunda lectura antes de delegar.'],
    scope: [
      { title: 'Publicidad y demanda', text: 'Relacionamos búsquedas, inversión y rendimiento del producto para localizar dónde merece la pena profundizar.', items: ['Estructura publicitaria y términos de búsqueda.', 'Visibilidad del catálogo y competencia relevante.', 'Consistencia de periodos y métricas.'] },
      { title: 'La decisión de compra', text: 'Leemos la ficha desde la perspectiva del comprador: qué entiende, qué le falta y qué puede frenar el pedido.', items: ['Título, contenido e imágenes.', 'Precio, disponibilidad y condiciones de entrega.', 'Diferencias entre productos y variantes.'] },
      { title: 'Lo que sostiene la venta', text: 'Una ficha bien trabajada necesita una cuenta operativa. Revisamos los obstáculos que pueden limitar cualquier mejora comercial.', items: ['Incidencias y estado de cuenta.', 'Inventario, reposición y operativa FBA o FBM.', 'Prioridades según impacto y esfuerzo.'] },
    ],
    deliverable: 'Una primera lectura de la situación y una conversación sobre prioridades. Si hace falta un análisis profundo, delimitamos su alcance y presupuesto antes de realizarlo.',
    preparation: ['Enlace a la tienda o ASIN principales.', 'El problema que quieres resolver.', 'Países y una descripción breve de la operativa.'],
    faqs: [
      { question: '¿La auditoría inicial es gratuita?', answer: 'Sí. Es una revisión externa de fichas, oferta, precio y competencia, sin acceso a la cuenta ni coste. No equivale a una auditoría exhaustiva de cada ASIN, campaña y obligación del negocio.' },
      { question: '¿Necesitáis acceso a Seller Central?', answer: 'Para una primera conversación podemos empezar con enlaces y datos que compartas. Si necesitamos revisar más, acordamos permisos delegados o informes específicos.' },
      { question: '¿Me obliga a contratar una gestión mensual?', answer: 'No. Después del diagnóstico puedes valorar una intervención puntual, consultoría o gestión, según lo que necesite tu cuenta.' },
      { question: '¿También revisáis cuentas suspendidas?', answer: 'Sí, pero las tratamos como una incidencia específica. El primer paso es revisar la notificación y la documentación, no una auditoría comercial genérica.' },
    ],
    guides: ['listing-amazon-visitas-sin-ventas', 'acos-tacos-amazon', 'cuenta-amazon-suspendida', 'preparar-datos-auditoria-amazon', 'amazon-tienda-online-comparar-rentabilidad', 'informe-mensual-agencia-amazon', 'plan-de-accion-amazon'],
    related: ['/consultoria-amazon/', '/servicios/gestion-de-cuenta/', '/servicios/desbloqueos-amazon/'],
    proof: 'team',
  },
  {
    path: '/servicios/optimizacion-de-listados/',
    title: 'Optimización de listings Amazon',
    metaTitle: 'Optimización de listings y SEO Amazon | Amznboost',
    description: 'SEO, títulos, contenido A+ e imágenes para fichas de Amazon que se entienden y convierten. Revisamos tus listings y definimos qué mejorar primero.',
    promise: 'Ganar el clic es solo el principio.',
    category: 'SEO y conversión',
    intro: 'Conectamos lo que busca el comprador con lo que ve al llegar a tu producto. Trabajamos relevancia, argumentos y claridad visual para que la ficha ayude a tomar una decisión.',
    needs: ['Tienes visitas, pero pocos pedidos.', 'El producto se diferencia más de lo que explica la ficha.', 'El catálogo necesita coherencia entre países o variantes.'],
    scope: [
      { title: 'Encontrar las búsquedas adecuadas', text: 'Partimos del producto, del lenguaje del cliente y de la intención de compra. No todas las palabras con tráfico encajan con tu oferta.', items: ['Mapa de términos por producto y mercado.', 'Revisión de títulos, atributos y términos de búsqueda.', 'Priorización de relevancia frente a repetición.'] },
      { title: 'Convertir características en argumentos', text: 'Ordenamos beneficios y objeciones sin atribuir al producto cualidades que no se puedan respaldar.', items: ['Títulos y bullet points fáciles de leer.', 'Descripción y propuesta de contenido A+ según acceso.', 'Coherencia de medidas, compatibilidad y contenido del pack.'] },
      { title: 'Conectar texto, imágenes y A+', text: 'Construimos una secuencia que responda a las preguntas importantes, especialmente en móvil.', items: ['Dirección de imagen principal y secundarias.', 'Contenido A+ y A+ Premium según elegibilidad.', 'Revisión de variantes y seguimiento de conversión.'] },
    ],
    deliverable: 'Por cada ficha: estudio de búsquedas, título, viñetas, descripción, términos de búsqueda ocultos, imagen principal, imágenes secundarias y contenido A+ (A+ Premium si la marca es elegible). Las imágenes y el A+ los producimos nosotros a partir de fotos del producto y sus medidas; la marca revisa antes de publicar.',
    preparation: ['ASIN o enlaces de los productos.', 'Ficha técnica y argumentos que puedas acreditar.', 'Mercados, idiomas y materiales visuales disponibles.'],
    faqs: [
      { question: '¿Garantizáis la primera posición?', answer: 'No. La visibilidad depende de múltiples factores y de la competencia. Trabajamos relevancia y conversión, medimos la evolución y ajustamos las decisiones.' },
      { question: '¿Podéis incluir imágenes, A+ y A+ Premium?', answer: 'Sí. Podemos coordinar la redacción con la producción del set visual y preparar contenido A+ o A+ Premium cuando la cuenta sea elegible. La propuesta concreta las piezas y revisiones incluidas.' },
      { question: '¿Traducís listings para otros países?', answer: 'Trabajamos la adaptación al mercado: búsquedas, lenguaje del comprador y características del producto. No basta con trasladar literalmente el texto español.' },
    ],
    guides: ['listing-amazon-visitas-sin-ventas', 'imagenes-amazon-requisitos', 'imagenes-cosmetica-amazon', 'contenido-a-plus-amazon', 'como-redactar-listings-amazon', 'tests-ab-listings-amazon', 'terminos-busqueda-backend-amazon', 'contenido-a-plus-premium-amazon', 'infografias-packs-cantidades-amazon', 'brief-fotografia-producto-amazon', 'adaptar-catalogo-tienda-online-amazon', 'rufus-ia-amazon-listings', 'resenas-negativas-amazon'],
    related: ['/servicios/imagenes-para-amazon/', '/servicios/gestion-de-ppc/', '/servicios/gestion-de-cuenta/'],
    proof: 'organic',
  },
  {
    path: '/servicios/desbloqueos-amazon/',
    title: 'Desbloqueo de cuentas Amazon',
    metaTitle: 'Desbloqueo de cuentas Amazon y fondos retenidos | Amznboost',
    description: 'Ayuda con cuentas Amazon suspendidas, verificaciones y fondos retenidos. Revisamos el motivo, la documentación y los siguientes pasos de tu incidencia.',
    promise: 'Cuando la cuenta se para, cada respuesta importa.',
    category: 'Resolución de incidencias',
    intro: 'Revisamos la comunicación de Amazon, ordenamos los antecedentes y preparamos una respuesta coherente con el motivo del bloqueo. Sin promesas de reactivación ni plazos que dependan de terceros.',
    needs: ['Cuenta suspendida o desactivada.', 'Verificación de identidad / verificación KYC pendiente o rechazada.', 'Amazon me pide facturas del proveedor o documentación adicional.', 'Fondos retenidos o pagos bloqueados.', 'Problemas de rendimiento de la cuenta (métricas, Account Health).', 'Apelaciones rechazadas o respuestas sin solución.'],
    scope: [
      { title: 'Entender el motivo exacto', text: 'Una suspensión, una reserva de fondos y una verificación no son el mismo problema. Empezamos por identificar el alcance de la notificación.', items: ['Lectura de avisos y antecedentes.', 'Cronología de comunicaciones y respuestas.', 'Identificación de documentos que faltan.'] },
      { title: 'Preparar el expediente y el plan de acción (POA)', text: 'Preparamos la respuesta y, cuando la incidencia lo requiere, un plan de acción (POA) adaptado al motivo del bloqueo. El expediente se apoya en hechos y documentación auténtica para solicitar la reactivación de la cuenta.', items: ['Plan de acción (POA): causa raíz, medidas correctoras y prevención.', 'Revisión de coherencia documental y organización de evidencias.', 'Respuesta adaptada a lo que Amazon solicita en tu caso.'] },
      { title: 'Seguimiento completo con Amazon', text: 'Hacemos seguimiento del expediente con Amazon: registramos las respuestas, revisamos los nuevos requerimientos y preparamos las aclaraciones necesarias para avanzar hacia la reactivación. Te mantenemos informado del estado del caso.', items: ['Seguimiento de casos y comunicaciones por los canales indicados en la cuenta.', 'Revisión de nuevas solicitudes de información y preparación de aclaraciones.', 'Recomendaciones para reducir la recurrencia del problema.'] },
    ],
    deliverable: 'Trabajamos con el objetivo de reactivar tu cuenta lo antes posible: expediente ordenado, plan de acción (POA) cuando proceda y seguimiento completo con Amazon. La decisión sobre reactivación y desembolso corresponde a Amazon; no podemos garantizar el resultado.',
    preparation: ['Texto de la notificación, ocultando datos sensibles.', 'Fecha y resumen de lo ocurrido.', 'Respuestas ya enviadas y estado actual de la cuenta.'],
    faqs: [
      { question: '¿Podéis garantizar que se desbloquee la cuenta?', answer: 'No. Evaluamos la situación y preparamos el caso, pero la decisión es de Amazon. Desconfía de una garantía de reactivación sin revisar la causa.' },
      { question: '¿Cuenta bloqueada y fondos retenidos se resuelven igual?', answer: 'No necesariamente. Hay que revisar cada comunicación y el estado de pagos. No asumimos que recuperar la actividad implique un desembolso inmediato.' },
      { question: '¿Cuánto tarda una apelación?', answer: 'Depende del motivo, de la documentación y de las revisiones de Amazon. Podemos concretar nuestro trabajo, pero no el plazo de respuesta o resolución de la plataforma.' },
      { question: '¿Os envío documentos por WhatsApp?', answer: 'Para empezar basta un resumen sin datos sensibles. Acordamos después un canal adecuado para la documentación. No envíes contraseñas, códigos de acceso ni documentos de identidad por el primer mensaje.' },
      { question: '¿Qué hago si Amazon me pide la verificación KYC o facturas de proveedor?', answer: 'Lee la notificación en Seller Central y confirma qué documento pide Amazon, a quién debe identificar y por qué canal se entrega. Reúne archivos auténticos, completos y legibles, con los datos coherentes con la cuenta y con la operación que deban acreditar. Revisamos la solicitud, los documentos disponibles y los rechazos anteriores antes de preparar la respuesta. No alteres documentos ni envíes archivos que no correspondan al requerimiento. Para la primera consulta basta un resumen sin datos sensibles; la verificación la decide Amazon.' },
      { question: '¿Cuánto tiempo retiene Amazon los fondos de una cuenta bloqueada?', answer: 'Depende del caso y lo decide Amazon conforme a las condiciones aplicables y a las comunicaciones de la cuenta. Influyen el motivo de la retención, las verificaciones pendientes, el estado de pedidos, devoluciones o reclamaciones y las revisiones de la plataforma. Revisamos el estado de pagos, la notificación, los plazos que indique y las vías disponibles para solicitar información, aportar documentación o recurrir cuando proceda. Reactivar la cuenta no implica un desembolso inmediato. No garantizamos una fecha de liberación ni la recuperación de los fondos.' },
    ],
    guides: ['cuenta-amazon-suspendida', 'fondos-retenidos-amazon', 'variantes-amazon-parent-child', 'listing-suprimido-amazon', 'salud-cuenta-amazon-metricas', 'error-8541-amazon', 'aprobacion-categorias-restringidas-amazon', 'plan-de-accion-amazon', 'verificacion-identidad-vendedor-amazon', 'asin-retirado-autenticidad-amazon', 'reclamacion-propiedad-intelectual-amazon', 'productos-peligrosos-hazmat-amazon'],
    related: ['/servicios/auditoria-de-cuenta/', '/servicios/gestion-de-cuenta/', '/consultoria-amazon/'],
    proof: 'team',
  },
  {
    path: '/agencia-amazon/',
    title: 'Agencia Amazon para marcas privadas',
    accent: 'marcas privadas',
    metaTitle: 'Agencia Amazon para marcas privadas en España | Amznboost',
    description: 'Amznboost, agencia Amazon boutique para marcas privadas de todos los tamaños. Gestión integral desde 400 € + IVA al mes, sin permanencia.',
    promise: 'Tu marca. Un plan. Una dirección clara.',
    category: 'España y Europa',
    intro: 'Amznboost es una agencia boutique de Amazon para marcas privadas de todos los tamaños, desde marcas con un solo producto hasta fabricantes con catálogos amplios. Boutique describe cómo trabajamos, no el tamaño de nuestros clientes: un número limitado de cuentas y la estrategia dirigida por Sergio Porras de Román. Revisamos la cuenta, acordamos prioridades y ejecutamos el trabajo que tu marca necesita, desde el lanzamiento hasta el escalado. La gestión de cuenta parte de 400 € + IVA al mes, sin permanencia.',
    needs: ['Quieres un equipo al que delegar la cuenta.', 'Necesitas conectar marketing y operativa.', 'Buscas una dirección clara para la siguiente etapa.'],
    scope: [
      { title: 'Una visión completa', text: 'No aislamos la publicidad de lo que ocurre en la ficha o en el almacén. El plan parte del conjunto.', items: ['Auditoría de cuenta y prioridades.', 'Dirección estratégica con tu equipo.', 'Alcance adaptado a la fase de la marca.'] },
      { title: 'Especialistas que ejecutan', text: 'Trabajamos con un número limitado de cuentas para conocer cada marca y seguir de cerca las decisiones y entregables.', items: ['PPC y seguimiento del rendimiento.', 'SEO, listings e imágenes de producto.', 'Catálogo, incidencias y disponibilidad.'] },
      { title: 'Crecimiento con visibilidad', text: 'La relación con la agencia debe darte contexto, no incertidumbre.', items: ['Informes y decisiones explicadas.', 'Coordinación para España y Europa.', 'Permisos delegados y propiedad de tus activos.'] },
    ],
    deliverable: 'Una propuesta que explica qué necesita tu cuenta, qué asumimos y cómo mediremos el trabajo. Empezamos por conocer la marca, no por encajarte en un paquete.',
    preparation: ['Enlace a tu marca y productos.', 'Situación actual en Amazon.', 'Qué esperas de una agencia y de tu equipo.'],
    faqs: [
      { question: '¿Qué hace una agencia Amazon para una marca privada?', answer: 'Ayuda a decidir y ejecutar lo que necesita el canal: cuenta, publicidad, fichas, catálogo y disponibilidad. En Amznboost empezamos por revisar la situación de la marca y acordar prioridades; no aplicamos el mismo plan a todos los productos.' },
      { question: '¿Cómo sé si Amznboost encaja con mi marca?', answer: 'Trabajamos con marcas privadas que ya venden en Amazon o preparan su entrada. En la primera conversación revisamos catálogo, mercado, recursos y objetivo. Si el problema requiere otro tipo de ayuda, lo decimos antes de proponer un servicio.' },
      { question: '¿Qué significa que seáis una agencia boutique?', answer: 'Trabajamos con un número limitado de cuentas para conocer cada marca. Acordamos el alcance, explicamos las decisiones y mantenemos una comunicación cercana, con la dirección estratégica de Sergio Porras de Román. Boutique describe cómo trabajamos, no el tamaño del cliente: gestionamos marcas con un producto y fabricantes con catálogos amplios.' },
      { question: '¿Trabajáis solo con marcas pequeñas?', answer: 'No. Trabajamos con marcas que empiezan con uno o pocos productos y con fabricantes y marcas consolidadas, como una marca española con más de 100 años de historia. El alcance y el precio se ajustan al catálogo y a los mercados.' },
      { question: '¿Cuándo necesito una agencia y cuándo una consultoría?', answer: 'Si buscas una dirección externa pero tu equipo ejecutará el plan, una consultoría puede ser suficiente. Si necesitas que también asumamos tareas de publicidad, contenido o gestión de cuenta, delimitamos ese trabajo en una propuesta de agencia.' },
      { question: '¿Puedo contratar solo un servicio?', answer: 'Sí. Puedes empezar con una auditoría, PPC, listings, imágenes o una incidencia concreta, sin delegar toda la cuenta. El alcance se acuerda antes de comenzar.' },
      { question: '¿Cómo empezamos y cuánto cuesta?', answer: 'La auditoría inicial es gratuita y sin compromiso. La gestión de cuenta parte de 400 € + IVA al mes para la cuenta más pequeña, con un producto; las cuentas con más referencias o mercados se presupuestan a medida. No hay permanencia: se puede dejar con un preaviso de 15 días. La inversión en Amazon Ads va aparte.' },
      { question: '¿La cuenta y los datos siguen siendo míos?', answer: 'Sí. Tu empresa conserva la titularidad de Seller Central y de sus activos. Cuando necesitamos acceso, acordamos permisos delegados y compartimos el seguimiento de acciones, indicadores y decisiones.' },
      { question: '¿Sois Amazon o una agencia independiente?', answer: 'Amznboost es una agencia independiente. Trabajamos sobre el canal Amazon, pero las decisiones de la plataforma y sus políticas no dependen de nosotros.' },
    ],
    guides: ['acos-tacos-amazon', 'amazon-fba-fbm', 'listing-amazon-visitas-sin-ventas', 'cuanto-cuesta-agencia-amazon', 'agencia-amazon-vs-consultor', 'primer-mes-agencia-amazon-prioridades', 'como-elegir-agencia-amazon', 'que-hace-agencia-amazon-cada-mes'],
    related: ['/servicios/gestion-de-cuenta/', '/servicios/gestion-de-ppc/', '/consultoria-amazon/', '/servicios/optimizacion-de-listados/', '/servicios/lanzamiento-marca-privada-amazon/', '/servicios/expansion-amazon-europa/'],
    proof: 'organic',
  },
  {
    path: '/consultoria-amazon/',
    title: 'Consultoría Amazon',
    metaTitle: 'Consultoría Amazon para marcas y equipos internos | Amznboost',
    description: 'Consultoría Amazon por horas a 45 € + IVA la hora, con los temas preparados antes de la sesión. Estrategia de catálogo, publicidad y crecimiento para tu equipo.',
    promise: 'Tu equipo ejecuta. La dirección se decide con criterio.',
    category: 'Dirección estratégica',
    intro: 'Amznboost ofrece consultoría de Amazon por horas a 45 € + IVA la hora. Antes de cada sesión nos envías los temas y los ordenamos y preparamos, para que la hora se dedique a decidir y no a ponerse en contexto. Si ya tienes equipo, una visión externa ayuda a desbloquear decisiones: analizamos la cuenta contigo y convertimos los hallazgos en un plan que tus responsables puedan llevar a la práctica.',
    needs: ['Tienes equipo, pero faltan prioridades compartidas.', 'Quieres contrastar una decisión de inversión o expansión.', 'Necesitas un plan puntual, no delegar toda la operativa.'],
    scope: [
      { title: 'Delimitar la decisión', text: 'Una consultoría útil empieza por una pregunta concreta y por los datos necesarios para responderla.', items: ['Objetivo de negocio y punto de partida.', 'Revisión de informes y restricciones operativas.', 'Hipótesis que conviene contrastar.'] },
      { title: 'Priorizar con tu equipo', text: 'Comparamos alternativas según impacto, recursos y dependencias. No todo lo que se puede hacer debe hacerse ahora.', items: ['Plan por productos y mercados.', 'Criterios para asignar inversión y esfuerzo.', 'Responsables y secuencia de acciones.'] },
      { title: 'Dar continuidad al criterio', text: 'Dejamos documentado cómo evaluar el avance y cuándo replantear una decisión.', items: ['Resumen de conclusiones y prioridades.', 'Indicadores para revisar con el equipo.', 'Sesiones de seguimiento si se acuerdan.'] },
    ],
    deliverable: 'Un plan de decisiones aplicable a tus recursos. Tú mantienes la ejecución interna y cuentas con una lectura externa para contrastar el rumbo.',
    preparation: ['La decisión o problema que quieres trabajar.', 'Funciones de tu equipo y recursos disponibles.', 'Informes que ayuden a entender la situación.'],
    faqs: [
      { question: '¿Qué diferencia hay con la gestión integral?', answer: 'En consultoría trabajamos el análisis y la dirección; tu equipo mantiene la ejecución. En gestión asumimos también las tareas operativas pactadas.' },
      { question: '¿Cuánto cuesta la consultoría?', answer: `${agencyFacts.consultingPriceSummary} Puedes contratar una sola sesión o las que necesites.` },
      { question: '¿Cómo se prepara una sesión?', answer: 'Nos envías antes los temas o las dudas y, si hace falta, los informes o enlaces. Los ordenamos por prioridad y llegamos a la sesión con el análisis hecho.' },
      { question: '¿Puede ser una intervención puntual?', answer: 'Sí. Definimos una pregunta y un alcance concreto. Si después tiene sentido acompañar la ejecución, lo valoramos por separado.' },
      { question: '¿Entregáis conclusiones por escrito?', answer: 'La propuesta concreta los entregables. El objetivo es que queden claras las conclusiones, prioridades y criterios de seguimiento para tu equipo.' },
    ],
    guides: ['acos-tacos-amazon', 'evitar-roturas-stock-amazon', 'amazon-fba-fbm', 'brand-analytics-amazon', 'amazon-business-vender-empresas', 'agencia-amazon-vs-consultor', 'precio-producto-amazon-margen', 'plan-formacion-equipo-amazon', 'curso-amazon-seller-central-empresas', 'equipo-interno-amazon-roles'],
    related: ['/servicios/gestion-de-cuenta/', '/servicios/lanzamiento-marca-privada-amazon/', '/servicios/expansion-amazon-europa/', trainingService.path],
    proof: 'team',
    price: {
      summary: agencyFacts.consultingPriceSummary,
      note: 'Puedes contratar una sola sesión. Si después quieres que ejecutemos el plan, la gestión se presupuesta aparte.',
      offer: { name: 'Consultoría de Amazon por horas', description: agencyFacts.consultingPriceSummary, minPrice: agencyFacts.consultingHourlyPrice, currency: 'EUR', billingDuration: 'PT1H' },
    },
  },
  {
    path: '/servicios/lanzamiento-marca-privada-amazon/',
    title: 'Lanzamiento de marca privada en Amazon',
    metaTitle: 'Lanzamiento de marca privada en Amazon | Amznboost',
    description: 'Lanza tu marca privada en Amazon desde cero con un plan de viabilidad, Seller Central, listings, logística y Amazon Ads. Del primer ASIN al escalado.',
    promise: 'De la primera decisión al crecimiento de la cuenta.',
    category: 'Lanzamiento de marcas',
    intro: 'Acompañamos a marcas con producto propio desde el análisis de la oportunidad hasta el arranque comercial y el escalado. Primero comprobamos si el precio, los costes y la demanda permiten competir; después coordinamos cuenta, catálogo, logística y publicidad.',
    needs: ['Tienes producto, pero no sabes si el margen permite venderlo en Amazon.', 'Quieres lanzar una marca o gama sin improvisar la cuenta ni la oferta.', 'Necesitas conectar contenido, stock y presupuesto desde el inicio.'],
    scope: [
      { title: 'Comprobar si la oportunidad sostiene el lanzamiento', text: 'Contrastamos demanda, búsquedas, competencia y precio antes de recomendar inversión. Calculamos el margen por unidad con costes del producto, comisiones, logística y una hipótesis publicitaria explícita.', items: ['Selección de referencias y primer marketplace.', 'Comparación de ofertas y argumentos de competidores.', 'Escenarios de precio, margen y presupuesto inicial.'] },
      { title: 'Preparar cuenta, marca y disponibilidad', text: 'Ordenamos lo que debe estar listo en Seller Central para poder vender. Comparamos FBA y FBM con los costes y plazos reales de la marca; verificamos el acceso a Brand Registry cuando corresponda.', items: ['Estado de cuenta, documentación y requisitos del producto.', 'Estructura de catálogo, variantes y protección de marca.', 'Stock inicial, modalidad logística y plan de reposición.'] },
      { title: 'Construir una oferta que se pueda entender', text: 'La investigación de términos se traduce en un listing claro, no en una lista de palabras repetidas. Textos, imagen principal, infografías y contenido A+ deben explicar el producto y responder a las dudas de compra.', items: ['Mapa de búsquedas por producto e intención.', 'Ficha, creatividades y A+ según acceso y alcance.', 'Comprobación de precio, entrega y experiencia móvil.'] },
      { title: 'Lanzar, medir y decidir si escalar', text: 'Acordamos qué queremos aprender con las primeras unidades y campañas de Amazon Ads. Revisamos conversión, gasto, TACoS y disponibilidad juntos; Vine solo se valora si el ASIN es elegible y su coste tiene sentido.', items: ['Campañas y presupuesto de prueba con fecha de revisión.', 'Seguimiento de ventas, publicidad, incidencias y stock.', 'Decisión documentada: corregir, mantener o ampliar.'] },
    ],
    deliverable: 'Una hoja de ruta desde la validación inicial hasta las primeras decisiones de escalado, con responsables y criterios para avanzar o detenerse. La propuesta concreta qué analizamos, producimos y ejecutamos; no presupone una fecha de ventas ni un resultado garantizado.',
    preparation: ['Productos, variantes y materiales de marca.', 'Costes, stock disponible y plazos de reposición.', 'Estado de la cuenta y de la marca registrada.'],
    faqs: [
      { question: '¿Podéis lanzar una marca desde cero?', answer: 'Sí, si el producto, la empresa y la operativa están definidos. Coordinamos la preparación de la cuenta, el catálogo y la salida al mercado; la cuenta siempre pertenece al titular del negocio.' },
      { question: '¿Analizáis si el producto puede ser viable antes de invertir?', answer: 'Sí. Revisamos demanda, competencia, precio y costes estimados por unidad. Es un filtro para decidir con criterio, no una garantía de ventas o beneficio futuro.' },
      { question: '¿Qué debe estar listo antes de empezar?', answer: 'Producto, costes, stock, documentación y materiales de marca. Si falta alguna pieza, la detectamos al inicio y la incorporamos a la hoja de ruta antes de invertir.' },
      { question: '¿Incluye listings, imágenes, A+ y PPC?', answer: 'Puede incluirlos. Diseñamos el alcance según el catálogo y dejamos por escrito qué contenido producimos, qué campañas activamos y qué debe aportar la marca.' },
      { question: '¿Utilizáis Brand Registry o Amazon Vine?', answer: 'Revisamos si la marca y los ASIN reúnen las condiciones de acceso. Brand Registry puede habilitar herramientas de marca; Vine se plantea solo cuando sea elegible y su coste y unidades encajen en el lanzamiento. No se pueden prometer valoraciones positivas.' },
      { question: '¿Cuánto presupuesto necesito para lanzar?', answer: 'Depende del catálogo, la logística, el contenido y la publicidad. Separamos cada partida para recomendar una inversión ajustada al producto, no una cifra universal.' },
      { question: '¿Incluye fabricación y trámites legales?', answer: 'No por defecto. Trabajamos con un producto ya definido y coordinamos la información necesaria para Amazon; fabricación, propiedad industrial y validaciones regulatorias corresponden a sus especialistas.' },
      { question: '¿Tenéis algún caso de lanzamiento?', answer: 'Sí. Una marca española de laboratorio, con más de un siglo de historia en farmacia, llegaba a Amazon con ventas mínimas. Ordenamos la presentación del producto, la publicidad y el stock, y sus ventas pasaron de 2.537,70 € a 27.778,49 € en el periodo comparado (de 190 a 2.169 unidades). Los datos proceden de Seller Central y la identidad de la marca es confidencial.' },
      { question: '¿Garantizáis pedidos durante el primer mes?', answer: 'No. Un lanzamiento bien preparado reduce improvisación y permite aprender con datos, pero la demanda, la competencia y la disponibilidad también influyen.' },
    ],
    guides: ['lanzar-producto-amazon-checklist', 'cuando-no-lanzar-en-amazon', 'cuanto-cuesta-lanzar-en-amazon', 'brand-registry-amazon-requisitos', 'tarifas-fba-calcular-rentabilidad', 'acos-tacos-amazon', 'amazon-vine-requisitos', 'amazon-transparency-marca', 'exencion-gtin-amazon', 'cantidad-primer-lote-amazon', 'lanzar-segunda-referencia-amazon', 'marca-nueva-sin-busquedas-amazon', 'adaptar-catalogo-tienda-online-amazon', 'aprobacion-categorias-restringidas-amazon', 'productos-peligrosos-hazmat-amazon'],
    related: ['/servicios/imagenes-para-amazon/', '/servicios/gestion-de-ppc/', '/servicios/gestion-de-cuenta/'],
    proof: 'team',
    caseStudy: 'crecimiento-marca-farmaceutica-amazon',
  },
  {
    path: '/servicios/expansion-amazon-europa/',
    title: 'Expansión en Amazon Europa',
    metaTitle: 'Expansión en Amazon Europa para marcas | Amznboost',
    description: 'Expansión desde España a Amazon Alemania, Reino Unido y resto de Europa: catálogo, contenido local, publicidad y logística. Un plan por país y producto.',
    promise: 'Otra tienda. Otra demanda. La misma marca.',
    category: 'Crecimiento internacional',
    intro: 'Amznboost lleva a marcas españolas a otros mercados de Amazon en Europa: elige los productos con más opciones, adapta las fichas a cómo busca el comprador de cada país y coordina publicidad, precios y stock. Alemania y Reino Unido suelen ser los dos mercados más interesantes: Alemania por volumen, aunque entrar cuesta más; Reino Unido porque el papeleo de entrada reduce la competencia y permite entrar con menos inversión. No hay una regla general: el país se decide según cada marca, y las obligaciones fiscales y de envases se revisan con tus asesores antes de vender.',
    needs: ['Vendes en España y quieres decidir el siguiente mercado.', 'Tu catálogo está traducido, pero no preparado para competir.', 'Necesitas ordenar publicidad, precios y stock por país.'],
    scope: [
      { title: 'Decidir dónde tiene sentido entrar', text: 'Contrastamos demanda, oferta competidora y recursos. La expansión se organiza por combinación de producto y mercado, no solo por tamaño del país.', items: ['Selección del catálogo piloto y mercados prioritarios.', 'Lectura de precios, búsquedas y competencia local.', 'Revisión de costes y restricciones con los responsables del negocio.'] },
      { title: 'Preparar catálogo y contenido local', text: 'Adaptamos la ficha a las búsquedas y dudas del comprador. Mantener la identidad de marca no significa replicar literalmente cada texto.', items: ['Revisión de referencias, atributos y variantes.', 'Adaptación de títulos, argumentos e imágenes según alcance.', 'Comprobación de oferta, precio y disponibilidad en destino.'] },
      { title: 'Coordinar el crecimiento', text: 'Conectamos inversión y reposición para que la apertura de un mercado no desordene los que ya funcionan.', items: ['Plan publicitario y seguimiento por marketplace.', 'Coordinación operativa de FBA, FBM y opciones logísticas.', 'Informe por país y decisión sobre la siguiente etapa.'] },
    ],
    deliverable: 'Una hoja de ruta por mercado con catálogo, materiales, responsables y condiciones de salida. Los trámites fiscales, aduaneros y regulatorios se contrastan con tus asesores antes de activar la operativa correspondiente.',
    preparation: ['Mercados actuales y países que estás valorando.', 'Catálogo prioritario, costes y capacidad de reposición.', 'Situación logística y asesores fiscales o regulatorios disponibles.'],
    faqs: [
      { question: '¿Por qué país conviene empezar?', answer: 'No hay una regla general: se decide según cada marca y sus productos. Como referencia, Alemania y Reino Unido suelen ser los más interesantes. Alemania tiene más volumen, pero entrar es más caro. En Reino Unido las barreras de entrada son altas por el papeleo, lo que reduce la competencia y permite entrar con menos inversión.' },
      { question: '¿Debo abrir todos los países a la vez?', answer: 'No necesariamente. Podemos plantear una entrada por etapas para concentrar recursos y aprender con un catálogo piloto. La elección depende de la demanda, los costes y tu capacidad operativa.' },
      { question: '¿Traducir los listings es suficiente?', answer: 'No. También hay que comprobar búsquedas, atributos, oferta, precio, entrega y requisitos del producto. La adaptación debe validar qué verá realmente el comprador en cada mercado.' },
      { question: '¿Incluís declaraciones de IVA o trámites regulatorios?', answer: 'No se incluyen por defecto. Coordinamos las necesidades operativas con tus especialistas, pero no sustituimos al asesor fiscal, jurídico o de cumplimiento del producto.' },
      { question: '¿Tengo que utilizar el programa Paneuropeo?', answer: 'No lo damos por hecho. Comparamos alternativas logísticas según catálogo, costes y capacidad. Antes de autorizar almacenamiento se revisan condiciones y obligaciones aplicables con tus asesores.' },
      { question: '¿Podéis continuar con la gestión tras el lanzamiento?', answer: 'Sí, podemos acordar la gestión de los mercados activos. Delimitamos seguimiento, contenido, publicidad y operativa para que sepas qué queda cubierto.' },
    ],
    guides: ['preparar-catalogo-amazon-europa', 'amazon-paneuropeo-o-efn', 'evitar-roturas-stock-amazon', 'gpsr-amazon-requisitos-europa', 'vender-amazon-alemania-desde-espana', 'obligaciones-envases-amazon-europa'],
    related: ['/consultoria-amazon/', '/servicios/gestion-de-cuenta/', '/servicios/optimizacion-de-listados/'],
    proof: 'team',
  },
];

// This existing visual service keeps its dedicated gallery and URL.
export const visualService = {
  path: '/servicios/imagenes-para-amazon/', title: 'Imágenes para Amazon',
  category: 'Diseño y conversión',
  description: 'Imagen principal, infografías y contenido visual a medida para tu producto.',
};
export const serviceDirectory = [...servicePages, visualService, trainingService];
export const serviceByPath = new Map(servicePages.map((page) => [page.path, page]));
export const serviceAliases: Record<string, string> = {
  '/ads/agencia-amazon/': '/agencia-amazon/',
  '/gestion-cuenta-amazon-seller-central/': '/servicios/gestion-de-cuenta/',
  '/agencia-ppc-amazon/': '/servicios/gestion-de-ppc/',
  '/auditoria-cuenta-amazon/': '/servicios/auditoria-de-cuenta/',
  '/optimizacion-listings-amazon/': '/servicios/optimizacion-de-listados/',
  '/servicios/belleza/': '/guias/imagenes-cosmetica-amazon/',
  '/servicios/agencia-amazon-cosmetica/': '/guias/vender-cosmetica-amazon/',
  '/servicios/agencia-amazon-suplementos/': '/guias/vender-complementos-alimenticios-amazon/',
  '/servicios/agencia-amazon-mascotas/': '/guias/vender-productos-mascotas-amazon/',
};
