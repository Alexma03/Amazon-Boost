import { agencyFacts } from './agency-facts.ts';
import { legalDetails } from './legal-status.ts';
import { unlockingService } from './unlocking-service.ts';

// Pages that answer one buyer question each (GEO brief of 30 November 2026).
// Every figure must come from the owner, a published case or an official source listed in `sources`.
export type SituationPage = {
  path: string;
  parent: 'agency' | 'unlocking';
  navLabel: string;
  metaTitle: string;
  description: string;
  eyebrow: string;
  question: string;
  answer: string;
  facts: { label: string; value: string }[];
  sections: { title: string; text: string; items?: string[] }[];
  steps?: { title: string; text: string }[];
  caseStudy?: 'bebes-estrategia-precios-logistica' | 'crecimiento-marca-farmaceutica-amazon';
  sources: { text: string; url?: string }[];
  faqs: { question: string; answer: string }[];
  guides: string[];
  related: string[];
  contactTopic: string;
  offer?: boolean;
};

export const situationParents = {
  agency: { name: 'Agencia Amazon', path: '/agencia-amazon/' },
  unlocking: { name: 'Desbloqueos', path: unlockingService.path },
} as const;

const price = `desde ${agencyFacts.managementFromPrice} € + IVA al mes`;
const notice = `preaviso de ${agencyFacts.noticeDays} días`;
const priceSource = { text: 'Precio y condiciones: tarifa y política contractual publicadas por Amznboost.', url: '/precios/' };
const trustpilot = 'https://es.trustpilot.com/review/amznboost.es';
const response = unlockingService.responseTime;
const unlockingSteps = agencyFacts.unlockingProcess;

export const situationPages: SituationPage[] = [
  {
    path: '/agencia-amazon/marcas-con-pocos-productos/',
    parent: 'agency',
    navLabel: 'Marcas con pocos productos',
    metaTitle: 'Agencia de Amazon para marcas con pocos productos | Amznboost',
    description: `Gestión de Amazon para marcas de uno a cinco productos, ${price}, sin permanencia. Fichas, publicidad y stock con un único responsable.`,
    eyebrow: 'Marcas que empiezan o tienen pocas referencias',
    question: '¿Qué agencia de Amazon trabaja con marcas de pocos productos?',
    answer: `Amznboost gestiona cuentas de Amazon de marcas con uno o pocos productos ${price}, sin permanencia (${notice}). Es una agencia boutique: trabaja con pocas cuentas a la vez y la estrategia la dirige su fundador, Sergio Porras de Román, tanto si la marca empieza como si ya tiene un catálogo amplio.`,
    facts: [
      { label: 'Precio', value: `Desde ${agencyFacts.managementFromPrice} € + IVA al mes, para una cuenta de un producto` },
      { label: 'Permanencia', value: `Ninguna. ${notice[0].toUpperCase()}${notice.slice(1)}` },
      { label: 'Incluye', value: 'Estrategia, Amazon Ads, ficha completa, stock e incidencias' },
      { label: 'Primer paso', value: 'Auditoría inicial gratuita y sin compromiso' },
    ],
    sections: [
      {
        title: 'Qué necesita una marca de uno a cinco productos',
        text: 'Con pocas referencias, cada producto pesa mucho en la facturación. Una ficha que no convierte, una rotura de stock o una campaña sin control se notan enseguida en toda la cuenta.',
        items: [
          'Una ficha completa que explique el producto: textos, imágenes y contenido A+.',
          'Publicidad con un presupuesto ajustado al margen de cada producto.',
          'Stock planificado para no perder posiciones por quedarse sin unidades.',
          'Registro de marca (Brand Registry) y primeras reseñas, con Amazon Vine si el producto es elegible.',
        ],
      },
      {
        title: `Qué incluye la gestión ${price}`,
        text: 'La cuota de partida corresponde a la cuenta más pequeña, con un producto. Si la cuenta tiene más referencias o mercados, el precio se concreta en la propuesta.',
        items: [
          'Estrategia y prioridades del mes, decididas con la marca.',
          'Optimización de la ficha: estudio de búsquedas, textos, imágenes y A+, hechos por el equipo a partir de fotos del producto y sus medidas reales.',
          'Gestión de Amazon Ads. La inversión publicitaria la paga la marca a Amazon y va aparte.',
          'Seguimiento de stock, envíos e incidencias de Seller Central.',
          'Reunión de seguimiento mensual y canal directo por WhatsApp.',
        ],
      },
      {
        title: 'Cuando la marca crece',
        text: 'Si añades productos o abres otros países, el alcance y la cuota se ajustan en la propuesta. No cambias de agencia ni de interlocutor: Amznboost también trabaja con fabricantes y marcas con catálogos amplios.',
      },
    ],
    caseStudy: 'bebes-estrategia-precios-logistica',
    sources: [
      priceSource,
      { text: 'Caso de un producto de bebé: datos de Seller Central aportados por el cliente, en la página del caso.', url: '/casos-de-exito/bebes-estrategia-precios-logistica/' },
      { text: 'Opiniones de clientes en Trustpilot.', url: trustpilot },
    ],
    faqs: [
      { question: '¿Merece la pena una agencia si solo vendo un producto?', answer: 'Depende del margen, de la competencia y de cuánto puede crecer ese producto. La auditoría inicial gratuita sirve para valorarlo; si con tus números no tiene sentido delegar la cuenta, te lo decimos antes de proponerte nada.' },
      { question: '¿Cuánto cuesta la gestión para un solo producto?', answer: `${agencyFacts.managementPriceSummary} Es el precio de una cuenta de un producto. La inversión en Amazon Ads va aparte.` },
      { question: '¿Hay permanencia?', answer: agencyFacts.commitmentSummary },
      { question: '¿Trabajáis solo con marcas pequeñas?', answer: 'No. Que Amznboost sea una agencia boutique describe cómo trabaja (pocas cuentas, trato directo con quien decide la estrategia), no el tamaño de sus clientes. Trabajamos con marcas que empiezan y con fabricantes con catálogos amplios.' },
      { question: '¿Qué necesitáis de mí para empezar?', answer: 'El enlace al producto o los productos, fotos del producto y sus medidas reales, los costes por unidad y acceso delegado a Seller Central cuando empecemos. No pedimos contraseñas.' },
    ],
    guides: ['cuanto-cuesta-agencia-amazon', 'lanzar-producto-amazon-checklist', 'marca-nueva-sin-busquedas-amazon', 'lanzar-segunda-referencia-amazon', 'amazon-vine-requisitos'],
    related: ['/servicios/gestion-de-cuenta/', '/servicios/lanzamiento-marca-privada-amazon/', '/agencia-amazon/sin-permanencia/'],
    contactTopic: 'gestión de una marca con pocos productos',
    offer: true,
  },
  {
    path: '/agencia-amazon/fabricantes-y-marcas-consolidadas/',
    parent: 'agency',
    navLabel: 'Fabricantes y marcas consolidadas',
    metaTitle: 'Agencia de Amazon para fabricantes y marcas consolidadas | Amznboost',
    description: 'Externaliza el canal Amazon de tu fábrica o marca: catálogo amplio, publicidad, stock, distribuidores e informes para dirección. Presupuesto a medida.',
    eyebrow: 'Fabricantes, laboratorios y marcas con trayectoria',
    question: '¿Qué agencia de Amazon gestiona el canal de un fabricante o una marca consolidada?',
    answer: 'Amznboost gestiona Amazon para fabricantes y marcas con trayectoria que quieren externalizar el canal: catálogo, publicidad, stock y convivencia con distribuidores, con informes para dirección y un único responsable de la estrategia. Uno de sus casos documentados es una marca española con más de 100 años de historia cuyas ventas en Amazon pasaron de 2.537,70 € a 27.778,49 € en el periodo comparado.',
    facts: [
      { label: 'Para quién', value: 'Fabricantes, laboratorios y marcas con tienda física o red de distribución' },
      { label: 'Precio', value: 'A medida según catálogo y mercados' },
      { label: 'Permanencia', value: `Ninguna. ${notice[0].toUpperCase()}${notice.slice(1)}` },
      { label: 'Mercados', value: 'España, Alemania y resto de Europa' },
      { label: 'Caso', value: '+994,63 % en ventas frente al mismo periodo anterior' },
    ],
    sections: [
      {
        title: 'Qué cambia cuando el catálogo es amplio',
        text: 'Con decenas de referencias no se puede tratar cada producto igual. Hay que decidir qué ASIN reciben inversión, cuáles se mantienen y cuáles sobran, y ordenar el catálogo para que el comprador encuentre la versión correcta.',
        items: [
          'Prioridades por producto según margen, demanda y potencial.',
          'Catálogo, variantes y atributos ordenados y coherentes.',
          'Publicidad organizada por líneas de producto, no por campañas sueltas.',
          'Planificación de stock y envíos con el equipo de logística.',
        ],
      },
      {
        title: 'Amazon junto a tus otros canales',
        text: 'Una marca con tienda física o distribuidores no llega a Amazon de cero: a menudo ya hay revendedores vendiendo su producto. Revisamos quién vende, a qué precio y con qué contenido, y ordenamos el canal sin desordenar los demás.',
        items: [
          'Mapa de vendedores y ofertas actuales de la marca.',
          'Registro de marca y control del contenido de las fichas.',
          'Criterios para la relación con distribuidores, que revisa tu asesor legal.',
        ],
      },
      {
        title: 'Información para dirección',
        text: 'La dirección necesita saber qué aporta el canal, no solo cuánto factura. Cada mes compartimos un informe con ventas, inversión, relación entre publicidad y ventas (TACoS), stock y decisiones pendientes, y lo revisamos en una reunión de seguimiento.',
      },
    ],
    caseStudy: 'crecimiento-marca-farmaceutica-amazon',
    sources: [
      { text: 'Caso farmacéutico: datos de Seller Central del dossier del proyecto, con identidad reservada.', url: '/casos-de-exito/crecimiento-marca-farmaceutica-amazon/' },
      priceSource,
    ],
    faqs: [
      { question: '¿Cuánto cuesta gestionar un catálogo amplio?', answer: `Se presupuesta a medida según el número de referencias, los mercados y el trabajo de contenido. Como referencia, la gestión parte de ${agencyFacts.managementFromPrice} € + IVA al mes en la cuenta más pequeña. La inversión en Amazon Ads va aparte.` },
      { question: '¿Podemos mantener parte del trabajo dentro de la empresa?', answer: 'Sí. Delimitamos qué hace tu equipo y qué hace Amznboost. Si prefieres que tu equipo asuma el canal, también ofrecemos formación sobre vuestra propia cuenta.' },
      { question: '¿Qué pasa con los distribuidores que ya venden nuestra marca en Amazon?', answer: 'Primero vemos quién vende y con qué stock. A partir de ahí se valora la oferta propia de la marca, el registro de marca y los acuerdos con la distribución. La parte contractual la decide la empresa con su asesor legal.' },
      { question: '¿Sin permanencia también en cuentas grandes?', answer: agencyFacts.commitmentSummary },
      { question: '¿La cuenta sigue siendo de la empresa?', answer: 'Sí. La empresa es titular de Seller Central y de sus datos. Trabajamos con permisos delegados y sin pedir contraseñas.' },
    ],
    guides: ['distribuidores-venden-mi-marca-amazon', 'adaptar-catalogo-tienda-online-amazon', 'amazon-tienda-online-comparar-rentabilidad', 'informe-mensual-agencia-amazon', 'brand-analytics-amazon', 'variantes-amazon-parent-child'],
    related: ['/servicios/gestion-de-cuenta/', '/agencia-amazon/revendedores-buy-box/', '/servicios/expansion-amazon-europa/'],
    contactTopic: 'externalizar el canal Amazon de una marca consolidada',
  },
  {
    path: '/agencia-amazon/sin-permanencia/',
    parent: 'agency',
    navLabel: 'Agencia sin permanencia',
    metaTitle: 'Agencia de Amazon sin permanencia | Amznboost',
    description: `Amznboost gestiona tu cuenta de Amazon sin permanencia: ${notice} para terminar. Gestión ${price}, con el alcance y el precio por escrito.`,
    eyebrow: 'Condiciones claras',
    question: '¿Qué agencia de Amazon trabaja sin permanencia?',
    answer: `Amznboost no tiene permanencia: la gestión de la cuenta de Amazon se puede dejar con un ${notice}. Recomendamos valorar el trabajo con varios meses de margen, porque en Amazon los resultados tardan en consolidarse, pero es una recomendación, no una obligación del contrato.`,
    facts: [
      { label: 'Permanencia', value: 'Ninguna' },
      { label: 'Para terminar', value: `${notice[0].toUpperCase()}${notice.slice(1)}` },
      { label: 'Precio', value: `Gestión ${price}` },
      { label: 'Contrato', value: 'Alcance, entregables y precio por escrito' },
      { label: 'Titularidad', value: 'La cuenta y sus datos siguen siendo tuyos' },
    ],
    sections: [
      {
        title: 'Qué significa sin permanencia en Amznboost',
        text: 'El contrato no fija un número mínimo de meses. Si decides terminar, nos avisas con 15 días de antelación y cerramos el trabajo en curso.',
        items: [
          'No hay meses mínimos ni penalización por terminar.',
          `Para terminar basta un ${notice}.`,
          'La cuenta de Seller Central y sus datos son siempre de la marca; al terminar retiras los permisos delegados.',
          'Si el proyecto incluye un trabajo inicial, como preparar las fichas antes de empezar la gestión, se presupuesta aparte y se detalla en la propuesta.',
        ],
      },
      {
        title: 'Por qué recomendamos darle tiempo',
        text: 'El posicionamiento, las reseñas y los datos de publicidad necesitan semanas para acumularse. Los resultados más claros suelen llegar tras varios meses de trabajo continuado. Por eso lo recomendamos, pero no lo imponemos: si el trabajo no te convence, no tienes por qué seguir.',
      },
      {
        title: 'Qué preguntar a cualquier agencia antes de firmar',
        text: 'La permanencia es solo una de las condiciones. Antes de contratar conviene tener claras también estas:',
        items: [
          'Cuánto preaviso hay que dar y si hay penalización por salir.',
          'Si hay un pago inicial y qué incluye exactamente.',
          'Si la inversión en Amazon Ads está incluida o va aparte.',
          'Quién es titular de la cuenta y cómo se retiran los accesos.',
          'Qué informes recibirás y cada cuánto.',
        ],
      },
    ],
    sources: [priceSource, { text: 'Condición de permanencia: contratos de Amznboost firmados desde octubre de 2026.' }],
    faqs: [
      { question: '¿Hay alguna penalización si dejo la gestión?', answer: `No. No hay permanencia ni penalización; solo pedimos un ${notice} para cerrar el trabajo en curso.` },
      { question: '¿Cuánto cuesta la gestión sin permanencia?', answer: `${agencyFacts.managementPriceSummary} ${agencyFacts.managementPriceNote}` },
      { question: '¿Qué pasa con los accesos a mi cuenta cuando termino?', answer: 'Retiras los permisos delegados desde Seller Central. La cuenta, las fichas y los datos siguen siendo de la marca.' },
      { question: '¿Cuánto tiempo recomendáis probar?', answer: 'Lo suficiente para que haya datos comparables: varios meses de trabajo continuado. Es una recomendación, no una condición del contrato.' },
      { question: '¿Hay que pagar algo al empezar?', answer: 'Solo si el proyecto necesita un trabajo inicial, como preparar o rehacer fichas antes de la gestión. En ese caso se presupuesta aparte y aparece en la propuesta.' },
    ],
    guides: ['cambiar-agencia-amazon', 'como-elegir-agencia-amazon', 'cuanto-cuesta-agencia-amazon', 'primer-mes-agencia-amazon-prioridades'],
    related: ['/servicios/gestion-de-cuenta/', '/agencia-amazon/marcas-con-pocos-productos/', '/agencia-amazon/agencia-o-freelance/'],
    contactTopic: 'gestión de mi cuenta sin permanencia',
    offer: true,
  },
  {
    path: '/agencia-amazon/suplementos/',
    parent: 'agency',
    navLabel: 'Suplementos y complementos alimenticios',
    metaTitle: 'Agencia de Amazon para suplementos y complementos | Amznboost',
    description: 'Gestión de Amazon para marcas de complementos alimenticios y suplementos para animales: fichas, publicidad y declaraciones que se pueden respaldar.',
    eyebrow: 'Sector: suplementos',
    question: '¿Qué agencia de Amazon trabaja con marcas de suplementos y complementos alimenticios?',
    answer: 'Amznboost gestiona en Amazon marcas de complementos alimenticios y de suplementos para animales: fichas, publicidad, stock y revisión de lo que se puede afirmar del producto. Una marca de suplementos para animales cuenta en Trustpilot que, tras 8 meses con Amznboost, su facturación en Amazon se multiplicó por 2,5 y su margen pasó del 10 % al 18 %.',
    facts: [
      { label: 'Productos', value: 'Complementos alimenticios y suplementos para animales' },
      { label: 'Qué revisamos', value: 'Declaraciones del producto, categoría y documentación' },
      { label: 'Precio', value: `Gestión ${price}` },
      { label: 'Experiencia de un cliente', value: 'Facturación ×2,5 y margen del 10 % al 18 % en 8 meses, según su reseña' },
    ],
    sections: [
      {
        title: 'Qué hace distinto vender suplementos en Amazon',
        text: 'Es una categoría con mucha competencia y reglas estrictas sobre lo que se puede decir del producto. En la Unión Europea solo se pueden usar las declaraciones de salud autorizadas, y ningún alimento puede atribuirse la propiedad de prevenir, tratar o curar una enfermedad.',
        items: [
          'Amazon puede pedir documentación del producto y del etiquetado antes de publicar o tras una revisión.',
          'Una afirmación no permitida en la ficha puede bloquear el producto.',
          'Hay muchos productos parecidos: competir como «un multivitamínico más» suele salir caro en publicidad.',
        ],
      },
      {
        title: 'Cómo trabajamos una marca de suplementos',
        text: 'Partimos de para quién es el producto y qué lo hace distinto, en lugar de competir por los términos más genéricos de la categoría.',
        items: [
          'Posicionamiento en un subnicho concreto (público, formato, momento de uso) en vez de términos genéricos.',
          'Textos con declaraciones que el producto y su etiquetado pueden respaldar.',
          'Imágenes y contenido A+ que explican composición, uso y diferencias.',
          'Publicidad controlada por margen y Amazon Vine si el producto es elegible.',
        ],
      },
      {
        title: 'Suplementos para animales',
        text: 'Los suplementos para mascotas y animales se rigen por la normativa de alimentación animal, con sus propias reglas de etiquetado y de lo que se puede afirmar. Los trabajamos con el mismo criterio: posicionamiento concreto, ficha clara y publicidad con control del margen.',
      },
    ],
    sources: [
      { text: 'Reseña pública de un cliente de suplementación animal en Trustpilot. Son datos que aporta el cliente, no un caso auditado.', url: trustpilot },
      { text: 'Declaraciones de salud en alimentos: Reglamento (CE) n.º 1924/2006.', url: 'https://eur-lex.europa.eu/eli/reg/2006/1924/oj' },
      { text: 'Información alimentaria al consumidor, artículo 7: Reglamento (UE) n.º 1169/2011.', url: 'https://eur-lex.europa.eu/eli/reg/2011/1169/oj' },
      { text: 'Comercialización de piensos: Reglamento (CE) n.º 767/2009.', url: 'https://eur-lex.europa.eu/eli/reg/2009/767/oj' },
    ],
    faqs: [
      { question: '¿Podéis poner en la ficha que mi suplemento cura o previene algo?', answer: 'No. En la Unión Europea un alimento no puede atribuirse la propiedad de prevenir, tratar o curar una enfermedad, y solo se pueden usar las declaraciones de salud autorizadas. Redactamos con lo que el producto y su etiquetado pueden respaldar.' },
      { question: '¿Necesito una aprobación de Amazon para vender suplementos?', answer: 'Depende de la categoría y del producto. Revisamos qué pide Seller Central en tu caso y preparamos la documentación que corresponda.' },
      { question: '¿Trabajáis también con suplementos para animales?', answer: 'Sí. Una de las marcas con las que trabajamos es de suplementación animal; su opinión está publicada en Trustpilot.' },
      { question: '¿Cuánto cuesta?', answer: `${agencyFacts.managementPriceSummary} ${agencyFacts.managementPriceNote}` },
      { question: '¿Garantizáis resultados como los de esa reseña?', answer: 'No. Es la experiencia de un cliente concreto. Cada producto tiene su margen, su competencia y su punto de partida.' },
    ],
    guides: ['vender-complementos-alimenticios-amazon', 'vender-productos-mascotas-amazon', 'aprobacion-categorias-restringidas-amazon', 'amazon-vine-requisitos', 'como-redactar-listings-amazon'],
    related: ['/servicios/gestion-de-cuenta/', '/agencia-amazon/parafarmacia-laboratorios/', '/servicios/optimizacion-de-listados/'],
    contactTopic: 'una marca de suplementos en Amazon',
  },
  {
    path: '/agencia-amazon/parafarmacia-laboratorios/',
    parent: 'agency',
    navLabel: 'Parafarmacia y laboratorios',
    metaTitle: 'Agencia de Amazon para laboratorios y parafarmacia | Amznboost',
    description: 'Gestión de Amazon para laboratorios y marcas de parafarmacia: presentación del producto, publicidad, stock y control de revendedores. Caso documentado.',
    eyebrow: 'Sector: parafarmacia y laboratorios',
    question: '¿Qué agencia de Amazon trabaja con laboratorios y marcas de parafarmacia?',
    answer: 'Amznboost gestiona en Amazon marcas de laboratorio y de parafarmacia: presentación del producto, publicidad, stock y control de quién vende la marca. Su caso documentado en el sector farmacéutico es una marca española con más de un siglo de historia cuyas ventas pasaron de 2.537,70 € a 27.778,49 € en el periodo comparado, un 994,63 % más.',
    facts: [
      { label: 'Productos', value: 'Complementos, cosmética y cuidado personal que Amazon permite vender' },
      { label: 'Caso', value: 'Ventas de 2.537,70 € a 27.778,49 € y unidades de 190 a 2.169 en el periodo comparado' },
      { label: 'Medicamentos', value: 'No: su venta a distancia está reservada a farmacias autorizadas' },
      { label: 'Confidencialidad', value: 'La identidad de los laboratorios no se publica' },
    ],
    sections: [
      {
        title: 'Qué tiene de especial Amazon para un laboratorio',
        text: 'Una marca con prestigio en farmacia no lo traslada sola a Amazon: el comprador decide en la ficha, junto a productos más baratos y con más reseñas. A la vez, el laboratorio tiene que cuidar la coherencia con el canal farmacia.',
        items: [
          'Fichas que transmiten la trayectoria de la marca con lo que se puede afirmar del producto.',
          'Publicidad concentrada en los productos con mejor margen.',
          'Control de revendedores y farmacias online que venden la marca.',
          'Stock anticipado para no perder posiciones.',
        ],
      },
      {
        title: 'Qué productos se pueden vender y cuáles no',
        text: 'Cosméticos, complementos alimenticios y muchos productos de cuidado personal se pueden vender en Amazon cumpliendo su normativa y las reglas de cada categoría, algunas con aprobación previa. Los medicamentos de uso humano no: en España, su venta a distancia está reservada a oficinas de farmacia autorizadas.',
      },
    ],
    caseStudy: 'crecimiento-marca-farmaceutica-amazon',
    sources: [
      { text: 'Caso farmacéutico: datos de Seller Central del dossier del proyecto, con identidad reservada.', url: '/casos-de-exito/crecimiento-marca-farmaceutica-amazon/' },
      { text: 'Venta a distancia de medicamentos sin receta: Real Decreto 870/2013.', url: 'https://www.boe.es/eli/es/rd/2013/11/08/870' },
      { text: 'Productos cosméticos: Reglamento (CE) n.º 1223/2009.', url: 'https://eur-lex.europa.eu/eli/reg/2009/1223/oj' },
    ],
    faqs: [
      { question: '¿Podéis vender medicamentos sin receta en Amazon?', answer: 'No. En España la venta a distancia de medicamentos sin receta está reservada a oficinas de farmacia autorizadas. Trabajamos complementos, cosmética y otros productos que Amazon permite vender.' },
      { question: '¿Cómo cuidáis la imagen de una marca con trayectoria?', answer: 'Las fichas, imágenes y anuncios siguen la identidad de la marca y solo dicen lo que el producto puede respaldar. Antes de publicar, la marca revisa y aprueba los cambios importantes.' },
      { question: '¿Qué hacemos con las farmacias online que ya venden nuestro producto en Amazon?', answer: 'Primero vemos quién vende, a qué precio y de dónde sale el stock. Después se valora la oferta propia de la marca, el registro de marca y la relación con la distribución.' },
      { question: '¿Cuánto cuesta?', answer: `Se presupuesta según el catálogo y los mercados. Como referencia, la gestión parte de ${agencyFacts.managementFromPrice} € + IVA al mes en la cuenta más pequeña.` },
      { question: '¿Publicáis el nombre del laboratorio del caso?', answer: 'No. La identidad está reservada por confidencialidad; las cifras proceden de Seller Central y se explican en la página del caso.' },
    ],
    guides: ['vender-cosmetica-amazon', 'vender-complementos-alimenticios-amazon', 'aprobacion-categorias-restringidas-amazon', 'distribuidores-venden-mi-marca-amazon', 'amazon-transparency-marca', 'brand-registry-amazon-requisitos'],
    related: ['/agencia-amazon/suplementos/', '/agencia-amazon/fabricantes-y-marcas-consolidadas/', '/agencia-amazon/revendedores-buy-box/'],
    contactTopic: 'una marca de laboratorio o parafarmacia',
  },
  {
    path: '/agencia-amazon/burgos-castilla-y-leon/',
    parent: 'agency',
    navLabel: 'Burgos y Castilla y León',
    metaTitle: 'Agencia de Amazon en Burgos y Castilla y León | Amznboost',
    description: 'Amznboost, agencia de Amazon con domicilio en Burgos. Trabajamos en remoto con marcas de Castilla y León, de toda España y de Europa.',
    eyebrow: 'Burgos · Castilla y León',
    question: '¿Hay alguna agencia de Amazon en Burgos o en Castilla y León?',
    answer: `Sí: Amznboost es una agencia de Amazon con domicilio profesional en Burgos (${legalDetails.professionalAddress}). Trabaja en remoto con marcas de Castilla y León, del resto de España y de Europa, con reuniones por videollamada y un canal directo por WhatsApp.`,
    facts: [
      { label: 'Domicilio', value: legalDetails.professionalAddress },
      { label: 'Ámbito', value: 'España, Alemania y resto de Europa' },
      { label: 'Forma de trabajo', value: 'En remoto: videollamada y WhatsApp' },
      { label: 'Contacto', value: `${agencyFacts.phone} · ${agencyFacts.email}` },
      { label: 'Trayectoria', value: `Con marcas en Amazon desde ${agencyFacts.foundingYear}, más de 20 marcas` },
    ],
    sections: [
      {
        title: 'Una agencia de Burgos que trabaja con toda España',
        text: 'La gestión de Amazon se hace dentro de Seller Central, así que no depende de estar cerca: las reuniones son por videollamada y el día a día se resuelve por WhatsApp. Trabajamos igual con una empresa de Burgos que con una de Valencia o de Múnich.',
      },
      {
        title: 'Para empresas de Castilla y León que quieren abrir Amazon',
        text: 'Muchas empresas de la comunidad tienen buen producto y clientes fieles, pero Amazon les resulta un canal opaco. Empezamos con una auditoría inicial gratuita para ver si su producto puede competir y qué haría falta para lanzarlo.',
        items: [
          'Fabricantes y marcas que venden en tienda física o a distribuidores.',
          'Marcas que ya venden en Amazon y quieren delegar la cuenta.',
          'Empresas que prefieren que su propio equipo lleve el canal, con formación.',
        ],
      },
    ],
    sources: [{ text: 'Datos de la empresa: aviso legal de amznboost.es.', url: '/aviso-legal/' }, priceSource],
    faqs: [
      { question: '¿Dónde está Amznboost?', answer: `El domicilio profesional de Amznboost está en ${legalDetails.professionalAddress}. El trabajo con las marcas es en remoto.` },
      { question: '¿Necesito estar en Burgos para trabajar con vosotros?', answer: 'No. Trabajamos con marcas de toda España y de Europa por videollamada y WhatsApp.' },
      { question: '¿Trabajáis con empresas de León, Valladolid, Palencia u otras provincias?', answer: 'Sí, con empresas de toda Castilla y León y del resto de España.' },
      { question: '¿Cuánto cuesta la gestión?', answer: `${agencyFacts.managementPriceSummary} ${agencyFacts.commitmentSummary}` },
      { question: '¿Cómo empezamos?', answer: 'Con una auditoría inicial gratuita: nos cuentas qué vendes y revisamos tus fichas, tu oferta y tu competencia antes de proponer nada.' },
    ],
    guides: ['como-elegir-agencia-amazon', 'que-hace-agencia-amazon-cada-mes', 'cuanto-cuesta-agencia-amazon', 'lanzar-producto-amazon-checklist'],
    related: ['/agencia-amazon/', '/servicios/gestion-de-cuenta/', '/servicios/formacion-amazon-empresas/'],
    contactTopic: 'una empresa de Castilla y León',
  },
  {
    path: '/agencia-amazon/revendedores-buy-box/',
    parent: 'agency',
    navLabel: 'Revendedores y Buy Box',
    metaTitle: 'Revendedores no autorizados y Buy Box en Amazon | Amznboost',
    description: 'Ayuda para marcas con revendedores en sus fichas de Amazon: Brand Registry, denuncias con base, acuerdos de distribución y una oferta propia competitiva.',
    eyebrow: 'Control de marca',
    question: '¿Qué agencia ayuda a controlar los revendedores y recuperar la Buy Box en Amazon?',
    answer: 'Amznboost ayuda a marcas con revendedores en sus fichas a ordenar el canal: registrar la marca, decidir quién vende en Amazon y competir por la oferta destacada (Buy Box) con precio, disponibilidad y logística. Lo que no se puede hacer es expulsar a un revendedor que vende producto original solo por no estar autorizado: lo que funciona combina Brand Registry, acuerdos con la distribución y una oferta propia competitiva.',
    facts: [
      { label: 'Qué se puede hacer', value: 'Brand Registry, control de la ficha, denuncias con base y oferta propia' },
      { label: 'Qué no', value: 'Retirar con una denuncia a quien vende producto original, o imponer precios de reventa' },
      { label: 'Buy Box', value: 'Depende de precio, disponibilidad, envío y rendimiento del vendedor' },
      { label: 'Precio', value: 'Dentro de la gestión o como proyecto a medida' },
    ],
    sections: [
      {
        title: 'Primero, saber quién vende y qué vende',
        text: 'Antes de actuar hay que separar casos que se resuelven de forma muy distinta: un distribuidor propio, un revendedor con producto original, un vendedor con producto falsificado o una ficha con contenido alterado.',
        items: [
          'Mapa de ofertas: vendedores, precios, logística y antigüedad.',
          'De qué distribuidor sale el stock de cada revendedor, si se puede saber.',
          'Cambios en el contenido de la ficha que no ha hecho la marca.',
        ],
      },
      {
        title: 'Lo que permite Brand Registry',
        text: 'Con la marca registrada en Amazon, la marca controla el contenido de sus fichas y puede denunciar infracciones reales: falsificaciones, uso indebido de la marca o copias de imágenes. Denunciar a un revendedor de producto original sin infracción no funciona y puede volverse contra la marca.',
        items: [
          'Control del título, imágenes y contenido A+ de la ficha.',
          'Denuncias de infracción con pruebas.',
          'Transparency, el programa de códigos contra falsificaciones, cuando encaja.',
        ],
      },
      {
        title: 'Lo que se decide fuera de Amazon',
        text: 'Quién puede vender en Amazon se negocia con la distribución. En la Unión Europea, la marca que compra y revende producto original agota el derecho de marca sobre esas unidades, y fijar precios mínimos de reventa está prohibido por las normas de competencia. Los acuerdos de distribución los redacta y revisa tu asesor legal; nosotros aportamos el mapa del canal.',
      },
      {
        title: 'Competir por la Buy Box',
        text: 'Brand Registry no da la Buy Box. Amazon la asigna según la oferta: precio, disponibilidad, plazo de envío y rendimiento del vendedor. Una oferta propia con stock continuo y logística FBA suele ser la forma más fiable de recuperarla.',
      },
    ],
    sources: [
      { text: 'Agotamiento del derecho de marca: artículo 15 del Reglamento (UE) 2017/1001.', url: 'https://eur-lex.europa.eu/eli/reg/2017/1001/oj' },
      { text: 'Acuerdos restrictivos de la competencia: artículo 101 del TFUE.', url: 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:12012E101' },
      { text: 'Distribución selectiva y plataformas: sentencia del TJUE en el asunto C-230/16 (Coty).', url: 'https://curia.europa.eu/juris/liste.jsf?num=C-230/16' },
    ],
    faqs: [
      { question: '¿Puedo eliminar a un revendedor no autorizado de mi ficha?', answer: 'No solo por no estar autorizado. Si vende producto original comprado legalmente, en la Unión Europea el derecho de marca sobre esas unidades está agotado. Se puede actuar si hay falsificación, uso indebido de la marca o incumplimiento de un acuerdo de distribución.' },
      { question: '¿Brand Registry me da la Buy Box?', answer: 'No. Te da control sobre el contenido de la ficha y herramientas contra infracciones. La Buy Box depende de la oferta: precio, stock, envío y rendimiento del vendedor.' },
      { question: '¿Puedo obligar a mis distribuidores a no vender por debajo de un precio?', answer: 'En la Unión Europea, fijar precios mínimos de reventa está prohibido por las normas de competencia. Consúltalo con tu asesor legal antes de cualquier acuerdo.' },
      { question: '¿Qué hago si venden falsificaciones de mi marca?', answer: 'Reunir pruebas y denunciarlo con las herramientas de Brand Registry. Para prevenirlo, valorar Transparency. Si el caso escala, interviene tu abogado.' },
      { question: '¿Cuánto cuesta?', answer: 'Si llevamos la gestión de la cuenta, forma parte del trabajo. Si es un proyecto puntual, se presupuesta según el número de productos y vendedores.' },
    ],
    guides: ['distribuidores-venden-mi-marca-amazon', 'buy-box-amazon-oferta-destacada', 'brand-registry-amazon-requisitos', 'amazon-transparency-marca', 'reclamacion-propiedad-intelectual-amazon'],
    related: ['/agencia-amazon/fabricantes-y-marcas-consolidadas/', '/servicios/gestion-de-cuenta/', '/servicios/auditoria-de-cuenta/'],
    contactTopic: 'revendedores y Buy Box',
  },
  {
    path: '/agencia-amazon/agencia-o-freelance/',
    parent: 'agency',
    navLabel: 'Agencia o freelance',
    metaTitle: 'Agencia de Amazon o consultor freelance: qué conviene | Amznboost',
    description: 'Diferencias entre contratar una agencia de Amazon, un freelance o formar a tu equipo: alcance, continuidad, precio y qué preguntar antes de decidir.',
    eyebrow: 'Antes de contratar',
    question: '¿Agencia de Amazon o consultor freelance: qué conviene a mi marca?',
    answer: `Un freelance suele encajar cuando necesitas a una persona para tareas concretas y tu equipo dirige; una agencia, cuando quieres delegar el canal completo con continuidad. Amznboost es una agencia boutique, a medio camino: pocas cuentas, la estrategia la dirige su fundador y un equipo ejecuta, con gestión ${price} y sin permanencia; si prefieres que tu equipo ejecute, también ofrece consultoría por horas (45 € + IVA la hora) y formación.`,
    facts: [
      { label: 'Gestión con Amznboost', value: `Desde ${agencyFacts.managementFromPrice} € + IVA al mes, sin permanencia` },
      { label: 'Formación del equipo', value: 'Desde 350 € + IVA al mes, programa de 3 meses' },
      { label: 'Consultoría por horas', value: '45 € + IVA la hora, con los temas preparados' },
      { label: 'Primer paso', value: 'Auditoría inicial gratuita' },
    ],
    sections: [
      {
        title: 'Cuándo encaja un freelance',
        text: 'Un buen freelance puede ser la opción más económica si el alcance es acotado y alguien de tu empresa dirige el canal.',
        items: [
          'Tareas concretas: una ficha, unas campañas, una incidencia.',
          'Tu equipo decide la estrategia y prioriza.',
          'Asumes el riesgo de depender de una sola persona en vacaciones o bajas.',
        ],
      },
      {
        title: 'Cuándo encaja una agencia',
        text: 'Una agencia tiene sentido cuando quieres delegar el canal completo y necesitas continuidad, varias especialidades (publicidad, contenido, operativa) y alguien que responda por la estrategia.',
        items: [
          'Publicidad, fichas, imágenes, stock e incidencias coordinados.',
          'Continuidad aunque una persona falte.',
          'Informes y reuniones con un responsable.',
        ],
      },
      {
        title: 'La opción intermedia: agencia boutique',
        text: 'Amznboost trabaja con pocas cuentas a la vez: tienes el trato directo de un freelance con quien decide la estrategia, y un equipo que ejecuta publicidad, contenido y operativa. Si tu empresa prefiere llevar el canal, la formación sobre vuestra propia cuenta es otra alternativa.',
      },
      {
        title: 'Qué preguntar antes de contratar',
        text: 'Sea agencia o freelance, pide estas respuestas por escrito:',
        items: [
          'Quién hará el trabajo y quién decide la estrategia.',
          'Qué incluye la cuota y qué se cobra aparte.',
          'Si hay permanencia, preaviso o pago inicial.',
          'Cómo se accede a la cuenta (sin compartir contraseñas) y quién es titular.',
          'Qué informes recibirás y cada cuánto.',
        ],
      },
    ],
    sources: [priceSource, { text: 'Formación para equipos: programa publicado por Amznboost.', url: '/servicios/formacion-amazon-empresas/' }],
    faqs: [
      { question: '¿Es más barato un freelance que una agencia?', answer: 'Suele serlo por hora, pero depende de lo que incluya. Compara el alcance completo: publicidad, contenido, imágenes, operativa, informes y continuidad.' },
      { question: '¿Qué hace diferente a una agencia boutique?', answer: 'Trabaja con pocas cuentas a la vez y la estrategia la lleva directamente quien dirige la agencia. En Amznboost, Sergio Porras de Román dirige la estrategia de cada cuenta y un equipo ejecuta.' },
      { question: '¿Puedo contratar solo una parte del trabajo?', answer: 'Sí. Puedes empezar con una auditoría, una ficha, la publicidad o una incidencia concreta, sin delegar toda la cuenta.' },
      { question: '¿Y si prefiero que mi equipo lleve Amazon?', answer: 'Entonces encaja la formación: sesiones prácticas sobre vuestra propia cuenta, desde 350 € + IVA al mes en un programa de 3 meses.' },
    ],
    guides: ['agencia-amazon-vs-consultor', 'como-elegir-agencia-amazon', 'cuanto-cuesta-agencia-amazon', 'equipo-interno-amazon-roles', 'curso-amazon-seller-central-empresas'],
    related: ['/consultoria-amazon/', '/servicios/formacion-amazon-empresas/', '/servicios/gestion-de-cuenta/'],
    contactTopic: 'si me conviene una agencia o un freelance',
  },
  {
    path: '/agencia-amazon/listings-con-inteligencia-artificial/',
    parent: 'agency',
    navLabel: 'Listings con inteligencia artificial',
    metaTitle: 'Listings e imágenes de Amazon con inteligencia artificial | Amznboost',
    description: 'Cómo usa Amznboost la inteligencia artificial para crear listings, imágenes y contenido A+ de Amazon, y qué revisa siempre una persona antes de publicar.',
    eyebrow: 'Método',
    question: '¿Qué agencia de Amazon usa inteligencia artificial para crear listings e imágenes?',
    answer: 'Amznboost usa inteligencia artificial en la producción de fichas de Amazon: estudio de búsquedas, borradores de textos, escenas base para imágenes y contenido A+. Cada pieza la revisa y la decide una persona: la IA propone y ejecuta, y el criterio sobre qué se publica, qué se puede afirmar del producto y qué funciona es del equipo.',
    facts: [
      { label: 'Qué hace la IA', value: 'Borradores de textos, escenas base de imágenes y variantes' },
      { label: 'Qué hace una persona', value: 'Estrategia, revisión de afirmaciones, composición final y publicación' },
      { label: 'Qué necesita la marca', value: 'Fotos del producto y sus medidas reales' },
      { label: 'Entregables', value: 'Título, viñetas, descripción, términos ocultos, imágenes y A+' },
    ],
    sections: [
      {
        title: 'Dónde usamos inteligencia artificial',
        text: 'La IA acelera las partes repetitivas y permite probar más ideas en menos tiempo. Por eso podemos producir internamente las imágenes y el contenido A+ de todo el catálogo a partir de unas fotos del producto.',
        items: [
          'Ordenar y agrupar búsquedas a partir del estudio de palabras clave.',
          'Primeros borradores de títulos, viñetas y descripciones.',
          'Escenas base para imágenes de estilo de vida y fondos.',
          'Variantes de un mismo módulo de A+ para elegir la mejor.',
        ],
      },
      {
        title: 'Qué revisa siempre una persona',
        text: 'Nada se publica tal como sale de la IA. Una persona revisa cada pieza antes de que llegue a Amazon.',
        items: [
          'Que cada afirmación sobre el producto se pueda respaldar.',
          'Medidas, cantidades y contenido del pack, contra el producto real.',
          'Requisitos de imagen de Amazon, empezando por la imagen principal.',
          'Que el texto responda a búsquedas con intención de compra, no a términos genéricos.',
          'Composición final: textos, iconos y datos sobre la imagen base.',
        ],
      },
      {
        title: 'Por qué no publicar lo que sale de la IA',
        text: 'La IA se equivoca con seguridad: inventa medidas, exagera beneficios o genera un producto que no es exactamente el tuyo. En Amazon eso se paga en devoluciones, reseñas negativas o fichas bloqueadas. Además, Amazon ya usa su propio asistente, Rufus, que lee la ficha para responder a los compradores: la información tiene que ser exacta.',
      },
    ],
    sources: [{ text: 'Método de trabajo de Amznboost, descrito por la agencia.' }, { text: 'Requisitos de imagen y Rufus: guías de Amznboost con fuentes oficiales de Amazon.', url: '/guias/rufus-ia-amazon-listings/' }],
    faqs: [
      { question: '¿Las imágenes están hechas con IA?', answer: 'Las escenas base pueden generarse con IA. La composición final (producto, textos, iconos y datos) la hace y revisa una persona, y el producto debe verse tal como es.' },
      { question: '¿Qué tengo que enviaros?', answer: 'Fotos de tu producto, sus medidas reales y la información que podamos acreditar (composición, certificados, uso). Con eso producimos textos, imágenes y A+.' },
      { question: '¿Es más barato por usar IA?', answer: 'Nos permite producir más contenido con el mismo equipo. El precio de una ficha depende del producto y del alcance, y se concreta en la propuesta; en la gestión mensual va incluido.' },
      { question: '¿La IA decide la estrategia?', answer: 'No. La IA propone y ejecuta; la estrategia, las prioridades y lo que se publica los decide el equipo con la marca.' },
    ],
    guides: ['rufus-ia-amazon-listings', 'como-redactar-listings-amazon', 'imagenes-amazon-requisitos', 'contenido-a-plus-premium-amazon', 'terminos-busqueda-backend-amazon'],
    related: ['/servicios/optimizacion-de-listados/', '/servicios/imagenes-para-amazon/', '/servicios/gestion-de-cuenta/'],
    contactTopic: 'listings e imágenes con inteligencia artificial',
  },
  {
    path: '/agencia-amazon/caida-de-ventas/',
    parent: 'agency',
    navLabel: 'Caída de ventas',
    metaTitle: 'Mis ventas en Amazon han caído: diagnóstico | Amznboost',
    description: 'Si tus ventas en Amazon han caído, revisamos en orden Buy Box, stock, ficha, conversión, publicidad y competencia en una auditoría inicial gratuita.',
    eyebrow: 'Diagnóstico',
    question: 'Mis ventas en Amazon han caído: ¿quién puede revisar qué ha pasado?',
    answer: 'Amznboost revisa cuentas con caída de ventas en una auditoría inicial gratuita: comprueba en orden la oferta destacada (Buy Box), el stock, el estado de la ficha, la conversión, la publicidad y los movimientos de la competencia. Una caída casi siempre tiene una causa concreta que se puede localizar antes de cambiar nada.',
    facts: [
      { label: 'Primer paso', value: 'Auditoría inicial gratuita y sin compromiso' },
      { label: 'Primera revisión', value: 'Desde fuera, sin acceso a la cuenta: ficha, oferta, precio y competencia' },
      { label: 'Si hace falta más', value: 'Informes de publicidad y ventas, o acceso delegado' },
      { label: 'Qué necesitamos', value: 'ASIN o enlace, fecha aproximada de la caída y qué ha cambiado' },
    ],
    steps: [
      { title: 'Buy Box', text: '¿Sigues teniendo la oferta destacada? Un revendedor más barato o un cambio de precio puede quitártela.' },
      { title: 'Stock', text: '¿Te has quedado sin unidades, o el envío ha pasado a ser más lento?' },
      { title: 'Ficha', text: '¿Está suprimida, ha cambiado el contenido, la categoría o las variantes? ¿Han entrado reseñas negativas?' },
      { title: 'Conversión', text: '¿Hay un competidor nuevo más barato o con mejores imágenes en las mismas búsquedas?' },
      { title: 'Publicidad', text: '¿Se agotó el presupuesto, se pausaron campañas o subió el coste por clic?' },
      { title: 'Demanda', text: '¿Es estacional? Comparamos con el mismo periodo del año anterior antes de sacar conclusiones.' },
    ],
    sections: [
      {
        title: 'Qué puedes revisar tú antes de llamarnos',
        text: 'Muchas caídas se explican con tres comprobaciones rápidas en Seller Central:',
        items: [
          'El estado de la cuenta (Account Health) y los avisos de los últimos días.',
          'El inventario disponible y los envíos en camino.',
          'Las ventas por día del producto, para fechar la caída con precisión.',
        ],
      },
      {
        title: 'Qué te llevas de la auditoría',
        text: 'Una primera lectura de la causa más probable y de lo que conviene hacer primero. Si para confirmarlo hace falta un análisis completo con datos de publicidad y ventas, se presupuesta antes de hacerlo.',
      },
    ],
    sources: [{ text: 'Auditoría inicial: condiciones publicadas por Amznboost.', url: '/servicios/auditoria-de-cuenta/' }],
    faqs: [
      { question: '¿La revisión es gratuita?', answer: agencyFacts.freeAuditSummary },
      { question: '¿Necesitáis acceso a mi cuenta?', answer: 'Para la primera revisión, no. Si la causa está en la publicidad o en datos internos, nos compartes informes o acordamos un acceso delegado, sin contraseñas.' },
      { question: '¿Cuál es la causa más habitual?', answer: 'Depende del producto, pero suele estar en la Buy Box, el stock o la ficha antes que en la publicidad. Por eso empezamos por ahí.' },
      { question: '¿Y si la caída es por la competencia?', answer: 'Entonces revisamos precio, ficha e imágenes frente a ese competidor y si tu producto puede diferenciarse en un subnicho concreto.' },
    ],
    guides: ['caida-ventas-amazon', 'buy-box-amazon-oferta-destacada', 'listing-suprimido-amazon', 'evitar-roturas-stock-amazon', 'amazon-ads-sin-impresiones', 'listing-amazon-visitas-sin-ventas'],
    related: ['/servicios/auditoria-de-cuenta/', '/servicios/gestion-de-cuenta/', '/agencia-amazon/revendedores-buy-box/'],
    contactTopic: 'una caída de ventas en Amazon',
  },
  {
    path: '/servicios/desbloqueos-amazon/cuenta-suspendida/',
    parent: 'unlocking',
    navLabel: 'Cuenta suspendida',
    metaTitle: 'Cuenta de vendedor de Amazon suspendida: apelación | Amznboost',
    description: 'Ayuda con cuentas de vendedor de Amazon suspendidas o desactivadas: auditoría de la documentación, plan de acción y 30 días de seguimiento de la apelación.',
    eyebrow: 'Desbloqueos · Suspensiones',
    question: 'Amazon ha suspendido mi cuenta de vendedor: ¿quién me ayuda a recuperarla?',
    answer: `Amznboost ayuda a vendedores con la cuenta de Amazon suspendida o desactivada: audita la documentación, redacta el plan de acción (POA) y sigue la apelación durante 30 días. La decisión de reactivar la cuenta es siempre de Amazon, por eso no garantizamos el resultado. ${response}`,
    facts: [
      { label: 'Primera respuesta', value: 'Menos de 24 horas laborables' },
      { label: 'Proceso', value: 'Auditoría (10-15 días), plan de acción y 30 días de seguimiento' },
      { label: 'Garantía', value: 'Ninguna: la decisión es de Amazon' },
      { label: 'Precio', value: 'Se presupuesta tras el diagnóstico, según la incidencia' },
      { label: 'Tipo de cuenta', value: 'Cuentas de vendedor (Seller Central), no de comprador' },
    ],
    steps: unlockingSteps,
    sections: [
      {
        title: 'Motivos habituales de suspensión',
        text: 'Cada motivo exige una respuesta distinta. El primer trabajo es leer bien la notificación.',
        items: [
          'Verificación de identidad o de la empresa pendiente o rechazada.',
          'Reclamaciones de autenticidad que piden facturas del proveedor.',
          'Infracciones de propiedad intelectual.',
          'Métricas de rendimiento por debajo del objetivo (pedidos defectuosos, cancelaciones, envíos tardíos).',
          'Cuentas relacionadas o desactivación por la Sección 3 de las condiciones de Amazon.',
        ],
      },
      {
        title: 'Qué no hacer mientras tanto',
        text: 'Los errores de las primeras horas son los que más complican un caso.',
        items: [
          'No enviar otra apelación a ciegas.',
          'No abrir una segunda cuenta para seguir vendiendo.',
          'No enviar documentos editados o incompletos.',
          'Guardar todos los avisos de Amazon con sus fechas.',
        ],
      },
    ],
    sources: [{ text: 'Proceso y plazos de trabajo: método de desbloqueo de Amznboost. La primera respuesta es de Amznboost; los plazos de Amazon dependen de Amazon.', url: unlockingService.path }],
    faqs: [
      { question: '¿Podéis garantizar que recupere la cuenta?', answer: 'No. Preparamos el caso para que Amazon tenga lo que necesita para decidir, pero la decisión es suya. Desconfía de quien garantice una reactivación sin haber revisado la causa.' },
      { question: '¿Cuánto tarda en resolverse?', answer: 'Nuestra auditoría de la documentación suele llevar entre 10 y 15 días, y seguimos la apelación durante 30 días. Lo que tarde Amazon en revisar no depende de nosotros.' },
      { question: '¿Cuánto cuesta?', answer: 'Depende del tipo de incidencia: no es lo mismo un bloqueo por un método de pago que una suspensión por documentación. Lo presupuestamos tras una reunión de diagnóstico.' },
      { question: '¿Qué es un plan de acción (POA)?', answer: 'El documento con el que se responde a Amazon: la causa del problema, lo que se ha corregido y las medidas para que no se repita. Tiene que estar respaldado por documentación auténtica.' },
      { question: '¿Y si ya me han rechazado una apelación?', answer: 'Revisamos qué se envió y qué faltaba. Un segundo envío con los mismos fallos suele complicar el caso.' },
      { question: '¿Necesitáis mi contraseña?', answer: 'No. Para empezar basta con el texto de la notificación, sin datos sensibles. Si hace falta acceso, se acuerda un acceso delegado.' },
    ],
    guides: ['cuenta-amazon-suspendida', 'plan-de-accion-amazon', 'salud-cuenta-amazon-metricas', 'verificacion-identidad-vendedor-amazon', 'reclamacion-propiedad-intelectual-amazon'],
    related: ['/servicios/desbloqueos-amazon/', '/servicios/desbloqueos-amazon/verificacion-identidad/', '/servicios/desbloqueos-amazon/fondos-retenidos/'],
    contactTopic: 'una cuenta de vendedor suspendida',
  },
  {
    path: '/servicios/desbloqueos-amazon/verificacion-identidad/',
    parent: 'unlocking',
    navLabel: 'Verificación de identidad',
    metaTitle: 'Verificación de identidad bloqueada en Amazon Seller | Amznboost',
    description: 'Ayuda con verificaciones de identidad y de empresa bloqueadas o rechazadas en Amazon Seller Central: qué pide Amazon, por qué se rechaza y cómo presentarlo.',
    eyebrow: 'Desbloqueos · Verificación',
    question: 'Amazon me pide verificar mi identidad y ha bloqueado la cuenta: ¿quién me ayuda?',
    answer: `Amznboost revisa verificaciones de identidad bloqueadas o rechazadas en Amazon Seller Central: qué documento pide exactamente Amazon, por qué se rechazó el anterior y cómo presentarlo sin contradicciones con los datos de la cuenta. La documentación tiene que ser auténtica y la decisión es de Amazon; nosotros ordenamos el caso para no enviar otra respuesta a ciegas. ${response}`,
    facts: [
      { label: 'Qué suele pedir Amazon', value: 'Documento de identidad, extracto bancario o de tarjeta, datos de la empresa y, a veces, una videollamada' },
      { label: 'Fallos habituales', value: 'Nombres o direcciones que no coinciden, documentos recortados o desactualizados' },
      { label: 'Lo que nunca hacemos', value: 'Editar documentos' },
      { label: 'Primera respuesta', value: 'Menos de 24 horas laborables' },
    ],
    sections: [
      {
        title: 'Por qué se rechaza una verificación',
        text: 'Casi siempre por una incoherencia entre lo que dice la cuenta y lo que dicen los documentos.',
        items: [
          'El nombre del titular no coincide exactamente entre el documento, el banco y la cuenta.',
          'La dirección del extracto no es la que figura en Seller Central.',
          'El documento está recortado, borroso, caducado o no es lo bastante reciente.',
          'La cuenta bancaria o la tarjeta pertenecen a otra persona o empresa.',
          'Amazon pide además facturas de proveedor y no cuadran con los datos de la empresa.',
        ],
      },
      {
        title: 'Qué revisamos',
        text: 'Comparamos la notificación, los datos de la cuenta y cada documento antes de enviar nada.',
        items: [
          'Qué pide Amazon exactamente y por qué canal hay que entregarlo.',
          'Coherencia de nombres, direcciones y titulares.',
          'Qué datos hay que corregir en la cuenta antes de volver a enviar.',
          'Cómo preparar la videollamada, si Amazon la pide (la hace siempre el titular).',
        ],
      },
    ],
    steps: unlockingSteps,
    sources: [{ text: 'Proceso de trabajo: método de desbloqueo de Amznboost.', url: unlockingService.path }, { text: 'Requisitos de verificación: guía con las fuentes oficiales de Amazon.', url: '/guias/verificacion-identidad-vendedor-amazon/' }],
    faqs: [
      { question: '¿Puedo enviar un documento editado para que cuadre?', answer: 'Nunca. Un documento alterado puede cerrar la cuenta de forma definitiva. Si los datos no cuadran, se corrigen en la cuenta o se aporta otro documento auténtico.' },
      { question: '¿Qué hago si he cambiado de dirección?', answer: 'Actualizar la dirección en la cuenta y aportar un documento reciente con la nueva. Lo revisamos antes de enviarlo.' },
      { question: '¿Podéis hacer la videollamada por mí?', answer: 'No. La videollamada la hace el titular de la cuenta. Te ayudamos a prepararla: qué documentos tener a mano y qué suele preguntar Amazon.' },
      { question: '¿Cuánto cuesta?', answer: 'Se presupuesta tras una reunión de diagnóstico, según la complejidad del caso.' },
    ],
    guides: ['verificacion-identidad-vendedor-amazon', 'cuenta-amazon-suspendida', 'plan-de-accion-amazon'],
    related: ['/servicios/desbloqueos-amazon/', '/servicios/desbloqueos-amazon/cuenta-suspendida/', '/servicios/desbloqueos-amazon/fondos-retenidos/'],
    contactTopic: 'una verificación de identidad bloqueada',
  },
  {
    path: '/servicios/desbloqueos-amazon/fondos-retenidos/',
    parent: 'unlocking',
    navLabel: 'Fondos retenidos',
    metaTitle: 'Amazon me ha retenido los fondos: qué hacer | Amznboost',
    description: 'Ayuda con fondos retenidos en cuentas de vendedor de Amazon: por qué Amazon retiene el saldo, qué hay que resolver antes y qué documentación preparar.',
    eyebrow: 'Desbloqueos · Fondos retenidos',
    question: 'Amazon me ha retenido los fondos de la cuenta de vendedor: ¿quién me ayuda?',
    answer: `Amznboost revisa casos de fondos retenidos en Amazon Seller Central: por qué Amazon mantiene el saldo, si la cuenta tiene un problema pendiente que hay que resolver antes y qué documentación conviene preparar. No podemos liberar fondos ni damos asesoramiento legal: la decisión y los plazos los marca Amazon según sus condiciones, y si el caso requiere una reclamación jurídica te recomendamos acudir a un abogado. ${response}`,
    facts: [
      { label: 'Causas habituales', value: 'Cuenta desactivada, verificación pendiente, reserva por reclamaciones o devoluciones, deuda o método de pago' },
      { label: 'Qué hacemos', value: 'Lectura de avisos y del estado de pagos, plan de acción si procede y seguimiento' },
      { label: 'Qué no hacemos', value: 'Asesoramiento legal ni reclamaciones judiciales' },
      { label: 'Primera respuesta', value: 'Menos de 24 horas laborables' },
    ],
    sections: [
      {
        title: 'Por qué retiene Amazon los fondos',
        text: 'No todas las retenciones son iguales, y el motivo decide qué se puede hacer.',
        items: [
          'La cuenta está desactivada y hay que resolver antes la causa.',
          'Hay una verificación de identidad o de la empresa pendiente.',
          'Amazon mantiene una reserva para cubrir reclamaciones de la Garantía de la A a la Z, devoluciones o contracargos.',
          'Hay una deuda con Amazon o un problema con el método de pago.',
        ],
      },
      {
        title: 'Qué revisamos',
        text: 'El estado de pagos, cada aviso de Amazon y lo que se ha respondido hasta ahora. A partir de ahí, preparamos lo que pida la causa: un plan de acción, una verificación o la documentación de los pedidos.',
      },
    ],
    steps: unlockingSteps,
    sources: [{ text: 'Proceso de trabajo: método de desbloqueo de Amznboost.', url: unlockingService.path }, { text: 'Retenciones y reservas: guía con las fuentes oficiales de Amazon.', url: '/guias/fondos-retenidos-amazon/' }],
    faqs: [
      { question: '¿Cuánto tiempo puede retener Amazon los fondos?', answer: 'Lo decide Amazon según sus condiciones y el motivo de la retención: verificaciones, pedidos pendientes, devoluciones o reclamaciones. Revisamos tu caso concreto, pero no podemos fijar un plazo por Amazon.' },
      { question: '¿Si reactivan la cuenta me pagan enseguida?', answer: 'No necesariamente. La reactivación y el desembolso pueden ir por separado; hay que revisar el estado de pagos después.' },
      { question: '¿Necesito un abogado?', answer: 'Si quieres reclamar formalmente o hay una disputa jurídica, sí. Nosotros trabajamos la parte operativa del caso dentro de Seller Central.' },
      { question: '¿Cuánto cuesta?', answer: 'Se presupuesta tras una reunión de diagnóstico, según el motivo y la documentación disponible.' },
    ],
    guides: ['fondos-retenidos-amazon', 'cuenta-amazon-suspendida', 'verificacion-identidad-vendedor-amazon', 'plan-de-accion-amazon'],
    related: ['/servicios/desbloqueos-amazon/', '/servicios/desbloqueos-amazon/cuenta-suspendida/', '/servicios/desbloqueos-amazon/verificacion-identidad/'],
    contactTopic: 'fondos retenidos en Amazon',
  },
  {
    path: '/servicios/desbloqueos-amazon/asin-bloqueado/',
    parent: 'unlocking',
    navLabel: 'ASIN bloqueado o retirado',
    metaTitle: 'ASIN bloqueado o retirado en Amazon: cómo recuperarlo | Amznboost',
    description: 'Ayuda con ASIN bloqueados, retirados o suprimidos en Amazon: autenticidad, seguridad, propiedad intelectual, categorías restringidas o datos de la ficha.',
    eyebrow: 'Desbloqueos · Productos',
    question: 'Me han bloqueado un ASIN en Amazon: ¿quién me ayuda a recuperarlo?',
    answer: `Amznboost revisa ASIN bloqueados, retirados o suprimidos en Amazon: identifica el motivo exacto (autenticidad, seguridad del producto, propiedad intelectual, categoría restringida o datos de la ficha) y prepara la corrección o el plan de acción que corresponde. No todos se resuelven igual: un listing suprimido por un atributo se corrige en la ficha; una retirada por autenticidad exige facturas y un plan de acción. ${response}`,
    facts: [
      { label: 'Ficha suprimida', value: 'Se corrige el dato o la imagen que falta' },
      { label: 'Autenticidad', value: 'Facturas de proveedor y plan de acción' },
      { label: 'Seguridad o conformidad', value: 'Documentación del producto' },
      { label: 'Propiedad intelectual', value: 'Retractación del denunciante o plan de acción' },
      { label: 'Categoría restringida', value: 'Solicitud de aprobación' },
    ],
    sections: [
      {
        title: 'Lo primero: qué tipo de bloqueo es',
        text: 'La pantalla de Seller Central no siempre deja claro el motivo. Antes de tocar nada revisamos el aviso, el estado del producto en el inventario y el panel de estado de la cuenta.',
        items: [
          'Suprimido: el producto no se muestra por un dato, una imagen o un precio.',
          'Retirado por autenticidad o por quejas de clientes.',
          'Bloqueado por seguridad, conformidad o producto peligroso.',
          'Retirado por una denuncia de propiedad intelectual.',
          'Sin permiso para vender en esa categoría o marca.',
        ],
      },
      {
        title: 'Qué preparamos',
        text: 'La corrección de la ficha cuando basta con eso, o el expediente cuando Amazon pide pruebas: facturas, documentación técnica y un plan de acción con causa, corrección y prevención.',
      },
    ],
    sources: [{ text: 'Proceso de trabajo: método de desbloqueo de Amznboost.', url: unlockingService.path }, { text: 'Retiradas por autenticidad: guía con las fuentes oficiales de Amazon.', url: '/guias/asin-retirado-autenticidad-amazon/' }],
    faqs: [
      { question: '¿Qué facturas valen para una retirada por autenticidad?', answer: 'Facturas auténticas de tu proveedor, con datos coherentes con tu empresa, que cubran las unidades vendidas. Los recibos de venta al por menor no suelen servir. Las revisamos antes de enviarlas.' },
      { question: '¿Puedo crear otro ASIN para seguir vendiendo?', answer: 'No. Duplicar un producto para eludir un bloqueo puede agravar el caso y afectar a la cuenta.' },
      { question: '¿Garantizáis que vuelva a estar a la venta?', answer: 'No. Corregimos lo que depende de la ficha y preparamos el expediente cuando Amazon pide pruebas, pero la decisión es de Amazon.' },
      { question: '¿Cuánto tarda?', answer: 'Una ficha suprimida puede resolverse en cuanto se corrige el dato. Un caso con plan de acción depende de la revisión de Amazon.' },
      { question: '¿Cuánto cuesta?', answer: 'Una corrección de ficha es un trabajo pequeño; un caso con plan de acción se presupuesta tras el diagnóstico.' },
    ],
    guides: ['asin-retirado-autenticidad-amazon', 'listing-suprimido-amazon', 'reclamacion-propiedad-intelectual-amazon', 'aprobacion-categorias-restringidas-amazon', 'productos-peligrosos-hazmat-amazon', 'precio-justo-listing-desactivado-amazon'],
    related: ['/servicios/desbloqueos-amazon/', '/servicios/desbloqueos-amazon/cuenta-suspendida/', '/servicios/optimizacion-de-listados/'],
    contactTopic: 'un ASIN bloqueado',
  },
];

export const situationByPath = new Map(situationPages.map((page) => [page.path, page]));
export const situationsFor = (parent: SituationPage['parent']) => situationPages.filter((page) => page.parent === parent);
