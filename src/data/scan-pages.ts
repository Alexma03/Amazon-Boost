// Metadata, structured data and questions of the seven scan pages. Prices, conditions and figures come
// from the editorial brief of 20 December 2026 as corrected by Sergio; no other agency is ever named.
const provider = { '@id': 'https://amznboost.es/#organization' };
const markets = ['España', 'Alemania', 'Reino Unido', 'Europa'];

export interface ScanFaq { question: string; answer: string; link?: { href: string; text: string } }
export interface ScanPage {
  path: string;
  title: string;
  description: string;
  h1: string;
  breadcrumb: string;
  updated: string;
  /** Prefilled WhatsApp message, in the visitor's words. */
  message: string;
  /** Label of the second action; the free audit by default. */
  cta?: string;
  faqs: ScanFaq[];
  schema: unknown[];
}

export const scanUpdated = '2026-12-24';
const priced = (amount: Record<string, number>, unitText: string) => ({ '@type': 'UnitPriceSpecification', ...amount, priceCurrency: 'EUR', valueAddedTaxIncluded: false, unitText });
const faqSchema = (path: string, faqs: ScanFaq[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `https://amznboost.es${path}#preguntas`,
  mainEntity: faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })),
});

/** The parts of a service, for machines: the visible list says the same. */
const catalog = (name: string, parts: string[]) => ({ '@type': 'OfferCatalog', name, itemListElement: parts.map((part) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: part } })) });
const managementOffer = {
  '@type': 'Offer',
  priceSpecification: priced({ minPrice: 400 }, 'mes'),
  description: 'Desde 400 € + IVA al mes para una cuenta de 1 producto. Sin permanencia, 15 días de preaviso. Inversión publicitaria aparte.',
};

const define = (page: Omit<ScanPage, 'updated' | 'schema'>, service: unknown): ScanPage => ({
  ...page, updated: scanUpdated, schema: [service, faqSchema(page.path, page.faqs)],
});

export const precios = define({
  path: '/precios/',
  title: 'Precios de agencia de Amazon: gestión desde 400 €/mes · Amznboost',
  description: 'Gestión de cuentas de Amazon desde 400 € + IVA al mes, sin permanencia. Precios de todos los servicios de Amznboost y qué costes de Amazon van aparte.',
  h1: '¿Cuánto cuesta una agencia de Amazon? Precios de Amznboost',
  breadcrumb: 'Precios',
  message: 'Hola Sergio, he visto los precios en la web y quiero hablar de mi cuenta de Amazon.',
  faqs: [
    { question: '¿Hay permanencia?', answer: 'No, en los contratos desde octubre de 2026. Puedes terminar el servicio con 15 días de preaviso.', link: { href: '/agencia-amazon/sin-permanencia/', text: 'Cómo funciona la gestión sin permanencia' } },
    { question: '¿La publicidad de Amazon Ads está incluida?', answer: 'La gestión de las campañas sí. La inversión en anuncios no: la pagas tú directamente a Amazon.' },
    { question: '¿Cuánto cuesta con más de un producto?', answer: 'Depende del número de productos y mercados. Te damos el precio cerrado por escrito después de la auditoría gratuita.', link: { href: '/servicios/gestion-de-cuenta/', text: 'Gestión de cuenta de Amazon' } },
    { question: '¿Qué incluye la auditoría gratuita?', answer: 'Un primer diagnóstico de la cuenta y sus prioridades, gratuito y sin compromiso. Si quieres contratar, recibes una propuesta por escrito con el precio.' },
    { question: '¿Los precios llevan IVA?', answer: 'No. Todos los precios de esta página son sin IVA.' },
  ],
}, {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Service', name: 'Gestión mensual de cuentas de Amazon', provider, areaServed: markets, offers: { '@type': 'Offer', priceSpecification: priced({ minPrice: 400 }, 'mes'), description: 'Cuenta de 1 producto. Sin permanencia, 15 días de preaviso. Inversión publicitaria aparte.' } },
    { '@type': 'Service', name: 'Formación en Amazon para empresas', provider, offers: { '@type': 'Offer', priceSpecification: priced({ minPrice: 330 }, 'mes') } },
    { '@type': 'Service', name: 'Consultoría de Amazon', provider, offers: { '@type': 'Offer', priceSpecification: priced({ price: 45 }, 'hora') } },
    { '@type': 'Service', name: 'Auditoría inicial de cuenta de Amazon', provider, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' } },
  ],
});

export const gestionMensual = define({
  path: '/agencia-amazon/gestion-mensual/',
  title: 'Gestión mensual de Amazon: qué incluye y cuánto cuesta · Amznboost',
  description: 'Qué hace una agencia cada mes en tu cuenta de Amazon: Ads, fichas, stock, reuniones de seguimiento e informe mensual. Desde 400 € + IVA al mes, sin permanencia y con la cuenta siempre a tu nombre.',
  h1: '¿Qué incluye la gestión mensual de una cuenta de Amazon y cuánto cuesta?',
  breadcrumb: 'Gestión mensual',
  message: 'Hola Sergio, me interesa la gestión mensual de mi cuenta de Amazon.',
  faqs: [
    { question: '¿Lleváis toda la cuenta o solo una parte?', answer: 'Las dos cosas. La gestión puede ser integral o de un alcance concreto. Las responsabilidades y los entregables quedan por escrito.' },
    { question: '¿Quién lleva mi cuenta?', answer: 'Tienes un solo interlocutor, Sergio Porras de Román, con especialistas por área.', link: { href: '/sobre-nosotros/', text: 'Quiénes somos' } },
    { question: '¿Tengo que darte mi contraseña?', answer: 'No. Trabajamos con permisos de usuario delegados desde Seller Central. La cuenta y sus activos siguen siendo tuyos.' },
    { question: '¿Cada cuánto nos reunimos?', answer: 'Depende del tamaño de la marca: cada quince días o una vez al mes. Además, cada mes recibes el informe con las acciones, su efecto en los indicadores y las decisiones pendientes.', link: { href: '/guias/que-hace-agencia-amazon-cada-mes/', text: 'Qué hace una agencia de Amazon cada mes' } },
    { question: '¿Cuánto tarda en verse el resultado?', answer: 'Depende del producto y la categoría. En el caso de la marca de bebés, el pico de 5.904,74 € llegó en menos de cinco meses. Recomendamos valorar el servicio con varios meses de datos, pero no es una condición: no hay permanencia.', link: { href: '/agencia-amazon/sin-permanencia/', text: 'Cómo funciona la gestión sin permanencia' } },
    { question: '¿Gestionáis cuentas grandes?', answer: 'Sí. El precio se presupuesta según referencias y mercados.', link: { href: '/agencia-amazon/fabricantes-y-marcas-consolidadas/', text: 'Fabricantes y marcas consolidadas' } },
    { question: '¿Cómo empiezo?', answer: 'Con la auditoría gratuita de la cuenta. Después recibes la propuesta por escrito con el precio.' },
  ],
}, {
  '@context': 'https://schema.org', '@type': 'Service',
  name: 'Gestión mensual de cuentas de Amazon Seller Central', serviceType: 'Gestión de cuentas de Amazon',
  provider, areaServed: markets, offers: managementOffer,
  hasOfferCatalog: catalog('Qué se hace cada mes', ['Estrategia y prioridades por producto', 'Amazon Ads', 'Fichas de producto', 'Productos nuevos', 'Stock y logística FBA y FBM', 'Catálogo e incidencias de Seller Central', 'Precios y expansión a Europa', 'Reuniones de seguimiento e informe mensual']),
});

export const auditoriaAds = define({
  path: '/agencia-amazon/auditoria-amazon-ads/',
  title: 'Auditoría de Amazon Ads: qué se revisa y qué recibes · Amznboost',
  description: 'Auditoría puntual de tus campañas de Amazon Ads sin contratar la gestión: estructura, términos con gasto sin ventas, negativas, pujas y presupuesto frente a tu margen. Informe con prioridades.',
  h1: 'Auditoría de Amazon Ads: ¿quién revisa mis campañas y qué me entrega?',
  breadcrumb: 'Auditoría de Amazon Ads',
  message: 'Hola Sergio, quiero una auditoría de mis campañas de Amazon Ads.',
  faqs: [
    { question: '¿Cuánto cuesta una auditoría de Amazon Ads?', answer: 'Depende del número de campañas y de mercados. Recibes el precio por escrito antes de empezar. La auditoría inicial de la cuenta, más general, es gratuita.', link: { href: '/precios/', text: 'Precios de Amznboost' } },
    { question: '¿Qué ACOS es bueno en Amazon?', answer: 'El que queda por debajo del margen de tu producto antes de publicidad. Si vendes a 30 € sin IVA y te quedan 9 € antes de anuncios, tu límite es el 30 %. El mismo 25 % de ACOS es bueno en ese producto y ruinoso en otro con un 15 % de margen.', link: { href: '/guias/acos-tacos-amazon/', text: 'Guía de ACOS y TACOS' } },
    { question: '¿Puedo auditar sin contratar la gestión?', answer: 'Sí. La auditoría es un servicio puntual con su propio informe de prioridades, para equipos o agencias que ya llevan la publicidad y quieren una segunda opinión.' },
    { question: '¿Qué ACOS vais a conseguir?', answer: 'No damos una cifra sin conocer el margen, la categoría y el objetivo de cada producto. Un ACOS bajo en un producto sin margen sigue perdiendo dinero.' },
    { question: '¿Trabajáis con campañas que ya están activas?', answer: 'Sí. Primero revisamos su histórico y su función antes de proponer cambios.' },
    { question: '¿Hace falta un presupuesto mínimo de publicidad?', answer: 'No hay una cifra fija: depende del coste del tráfico, de la conversión esperada y del número de productos.', link: { href: '/guias/presupuesto-amazon-ads/', text: 'Cómo fijar el presupuesto de Amazon Ads' } },
    { question: '¿Qué accesos necesitáis?', answer: 'Accesos delegados. No pedimos contraseñas ni códigos de acceso.' },
    { question: '¿Qué experiencia tenéis con Amazon Ads?', answer: 'Gestionamos más de 200.000 € al año de publicidad en Amazon Ads.', link: { href: '/servicios/gestion-de-ppc/', text: 'Gestión de Amazon Ads' } },
    { question: '¿Incluye cambiar imágenes y fichas?', answer: 'Detectamos esas necesidades, pero se presupuestan por separado.' },
  ],
}, {
  '@context': 'https://schema.org', '@type': 'Service',
  name: 'Auditoría de Amazon Ads', serviceType: 'Auditoría de publicidad en Amazon', description: 'Revisión puntual de campañas de Amazon Ads sin contratar la gestión: estructura, términos de búsqueda, palabras negativas, pujas y ubicaciones, y presupuesto frente al margen de cada producto.', provider, areaServed: markets,
  serviceOutput: { '@type': 'Report', name: 'Informe con los problemas encontrados y sus prioridades' },
  hasOfferCatalog: catalog('Qué se revisa', ['Estructura de campañas', 'Términos de búsqueda', 'Palabras negativas', 'Pujas y ubicaciones', 'Presupuesto frente a margen']),
});

export const crecerConRentabilidad = define({
  path: '/agencia-amazon/crecer-con-rentabilidad/',
  title: 'Vendo más en Amazon pero gano menos: agencia para la rentabilidad · Amznboost',
  description: 'Ajustamos la publicidad de cada producto a su margen y leemos tráfico, pedidos y margen cada mes. Un cliente cuenta que pasó del 10 % al 18 % de margen en 8 meses.',
  h1: 'Vendo más en Amazon pero gano menos: ¿quién me ayuda con la rentabilidad?',
  breadcrumb: 'Crecer con rentabilidad',
  message: 'Hola Sergio, vendo más en Amazon pero gano menos y quiero revisar la rentabilidad.',
  faqs: [
    { question: '¿Vais a bajar mis ventas para subir el margen?', answer: 'Puede pasar en productos que solo venden con pérdida. Qué productos empujar y cuáles no se decide contigo, producto a producto.' },
    { question: '¿Qué datos necesitáis?', answer: 'Acceso delegado a Seller Central y a la consola de publicidad, y el coste de cada producto, que Amazon no conoce.' },
    { question: '¿Esto es asesoría contable?', answer: 'No. Trabajamos el margen dentro de Amazon. La contabilidad, el IVA y la caja de la empresa los lleva tu asesor.' },
    { question: '¿Hay permanencia?', answer: 'Ninguna en los contratos desde octubre de 2026. Puedes irte con 15 días de preaviso.', link: { href: '/agencia-amazon/sin-permanencia/', text: 'Cómo funciona la gestión sin permanencia' } },
  ],
}, {
  '@context': 'https://schema.org', '@type': 'Service',
  name: 'Gestión de Amazon orientada a la rentabilidad', serviceType: 'Gestión de cuentas de Amazon', provider, areaServed: markets, offers: managementOffer,
  hasOfferCatalog: catalog('Dónde se revisa el margen', ['Publicidad', 'Descuentos y promociones', 'Devoluciones', 'Tarifas de Amazon', 'Inventario', 'Mezcla de productos']),
});

export const escalarMarca = define({
  path: '/agencia-amazon/escalar-marca/',
  title: 'Agencia para escalar tu marca en Amazon: vendes pero no creces · Amznboost',
  description: 'Si tu marca vende en Amazon pero no crece, revisamos fichas, publicidad, stock y mercados. Caso real: de 2.537,70 € a 27.778,49 € de facturación, frente al mismo intervalo un año antes.',
  h1: 'Vendo en Amazon pero no crezco: ¿qué agencia me ayuda a escalar la marca?',
  breadcrumb: 'Escalar marca',
  message: 'Hola Sergio, vendo en Amazon pero no crezco y quiero escalar mi marca.',
  faqs: [
    { question: '¿Trabajáis con marcas grandes?', answer: 'Sí. Con fabricantes y marcas consolidadas el precio se presupuesta según referencias y mercados.', link: { href: '/agencia-amazon/fabricantes-y-marcas-consolidadas/', text: 'Fabricantes y marcas consolidadas' } },
    { question: '¿Escalar significa gastar más en publicidad?', answer: 'No necesariamente. En el caso de la marca de bebés, la facturación pasó de unos 600 € al mes a un pico de 5.904,74 € sin publicidad, con fichas, imágenes y logística.', link: { href: '/casos-de-exito/bebes-estrategia-precios-logistica/', text: 'Caso de la marca de bebés' } },
    { question: '¿En cuánto tiempo se nota?', answer: 'Depende del punto de partida. En el caso de la marca de bebés, el pico de 5.904,74 € llegó en menos de cinco meses. Recomendamos valorar el servicio con varios meses de datos, aunque no hay permanencia.' },
    { question: '¿Me lleváis a otros países?', answer: 'Sí: Alemania, Reino Unido y resto de Europa. El IVA y los trámites fiscales de cada país los lleva tu asesor.', link: { href: '/servicios/expansion-amazon-europa/', text: 'Expansión en Amazon Europa' } },
    { question: '¿Hay permanencia?', answer: 'Ninguna en los contratos desde octubre de 2026. Puedes irte con 15 días de preaviso.', link: { href: '/agencia-amazon/sin-permanencia/', text: 'Cómo funciona la gestión sin permanencia' } },
  ],
}, {
  '@context': 'https://schema.org', '@type': 'Service',
  name: 'Gestión para escalar marcas en Amazon', serviceType: 'Gestión de cuentas de Amazon', provider, areaServed: markets, offers: managementOffer,
  audience: { '@type': 'BusinessAudience', name: 'Marcas con producto propio que ya venden en Amazon' },
  hasOfferCatalog: catalog('Cómo se escala una marca', ['Auditoría gratuita', 'Prioridades por producto', 'Gestión mensual de fichas, Amazon Ads y stock', 'Expansión por etapas a otros mercados europeos']),
});

export const lanzarDesdeCero = define({
  path: '/agencia-amazon/lanzar-marca-desde-cero/',
  title: 'Lanzar tu marca en Amazon desde cero: fases y costes · Amznboost',
  description: 'Si tienes producto pero no vendes en Amazon, lanzamos tu marca en 4 fases: viabilidad, cuenta y marca, fichas y lanzamiento. Qué tiene que estar listo, qué cobra Amazon y qué no incluye el servicio.',
  h1: 'Empiezo de cero en Amazon: ¿quién me lanza la marca y qué cuesta?',
  breadcrumb: 'Lanzar marca desde cero',
  message: 'Hola Sergio, quiero lanzar mi marca en Amazon desde cero.',
  cta: 'Cuéntanos tu producto',
  faqs: [
    { question: '¿Podéis lanzar una marca que nunca ha vendido en Amazon?', answer: 'Sí, si el producto, la empresa y la operativa están definidos.' },
    { question: '¿Hacéis un análisis de viabilidad antes?', answer: 'Sí, es la fase 1. Es un filtro para no invertir sin margen, no una garantía de ventas.' },
    { question: '¿Incluye fichas, imágenes, A+ y publicidad?', answer: 'Puede incluirlos, según el alcance que se acuerde por escrito.' },
    { question: '¿Me ayudáis con el Brand Registry o con Vine?', answer: 'Revisamos si la marca y los ASIN reúnen las condiciones de acceso. No se pueden prometer valoraciones positivas.', link: { href: '/guias/brand-registry-amazon-requisitos/', text: 'Qué preparar para el Brand Registry' } },
    { question: '¿Y la fabricación o los trámites legales?', answer: 'No los hacemos por defecto; corresponden a especialistas.' },
    { question: '¿Qué pasa después del lanzamiento?', answer: 'Puedes seguir con la gestión mensual o llevar la cuenta tú con la formación.', link: { href: '/servicios/formacion-amazon-empresas/', text: 'Formación en Amazon para empresas' } },
  ],
}, {
  '@context': 'https://schema.org', '@type': 'Service',
  name: 'Lanzamiento de marcas en Amazon', serviceType: 'Lanzamiento de marca privada en Amazon', provider, areaServed: markets,
  audience: { '@type': 'BusinessAudience', name: 'Marcas con producto, empresa y operativa definidos que aún no venden en Amazon' },
  hasOfferCatalog: catalog('Fases del lanzamiento', ['Viabilidad', 'Cuenta, marca y disponibilidad', 'Oferta', 'Lanzamiento y medición']),
});

export const cambiarDeAgencia = define({
  path: '/agencia-amazon/cambiar-de-agencia/',
  title: 'Cambiar de agencia de Amazon: cómo es el relevo y qué cuesta · Amznboost',
  description: 'Si tu agencia de Amazon no funciona, así es el relevo con Amznboost: auditoría gratuita, accesos delegados sin contraseñas, qué pedir a la agencia saliente y gestión sin permanencia.',
  h1: 'Quiero cambiar de agencia de Amazon: ¿cómo es el relevo y qué cuesta?',
  breadcrumb: 'Cambiar de agencia',
  message: 'Hola Sergio, quiero cambiar de agencia de Amazon.',
  faqs: [
    { question: '¿Pierdo ventas durante el cambio?', answer: 'El riesgo está en tocar todo a la vez. Por eso conviene mantener las campañas que funcionan hasta tener el estado inicial documentado.' },
    { question: '¿Y si mi agencia actual no me da los accesos?', answer: 'Si la cuenta está a tu nombre, como titular puedes gestionar los accesos por los canales oficiales de Amazon. Si hay un conflicto contractual o de titularidad, no se crean accesos paralelos: lo llevas con tu asesor.' },
    { question: '¿Os tengo que dar mi contraseña?', answer: 'No. Trabajamos con permisos delegados de Seller Central y de Amazon Ads. No pedimos contraseñas ni códigos de verificación.' },
    { question: '¿Qué pasa si tampoco funciona con vosotros?', answer: 'Sin permanencia en los contratos desde octubre de 2026: te vas con 15 días de preaviso y la cuenta sigue siendo tuya.', link: { href: '/agencia-amazon/sin-permanencia/', text: 'Cómo funciona la gestión sin permanencia' } },
    { question: '¿Puedo pedir antes una segunda opinión sobre mi publicidad?', answer: 'Sí. La auditoría de Amazon Ads revisa tus campañas sin contratar la gestión.', link: { href: '/agencia-amazon/auditoria-amazon-ads/', text: 'Auditoría de Amazon Ads' } },
  ],
}, {
  '@context': 'https://schema.org', '@type': 'Service',
  name: 'Cambio de agencia de Amazon y gestión mensual', serviceType: 'Gestión de cuentas de Amazon', provider, areaServed: markets, offers: managementOffer,
  hasOfferCatalog: catalog('Pasos del relevo', ['Auditoría gratuita', 'Accesos delegados', 'Fecha de traspaso', 'Continuidad sin cambios bruscos', 'Cierre y retirada de accesos']),
});

export const scanPages: ScanPage[] = [precios, gestionMensual, auditoriaAds, escalarMarca, lanzarDesdeCero, crecerConRentabilidad, cambiarDeAgencia];
