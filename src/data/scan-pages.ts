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
  /** What the visitor asks about, for the prefilled WhatsApp message. */
  topic: string;
  faqs: ScanFaq[];
  schema: unknown[];
}

export const scanUpdated = '2026-12-24';
const priced = (amount: Record<string, number>, unitText: string) => ({ '@type': 'UnitPriceSpecification', ...amount, priceCurrency: 'EUR', valueAddedTaxIncluded: false, unitText });
const faqSchema = (path: string, faqs: ScanFaq[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `https://amznboost.es${path}#preguntas`,
  mainEntity: faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })),
});

const define = (page: Omit<ScanPage, 'updated' | 'schema'>, service: unknown): ScanPage => ({
  ...page, updated: scanUpdated, schema: [service, faqSchema(page.path, page.faqs)],
});

export const precios = define({
  path: '/precios/',
  title: 'Precios de agencia de Amazon: gestión desde 400 €/mes · Amznboost',
  description: 'Gestión de cuentas de Amazon desde 400 € + IVA al mes, sin permanencia. Precios de todos los servicios de Amznboost y qué costes de Amazon van aparte.',
  h1: '¿Cuánto cuesta una agencia de Amazon? Precios de Amznboost',
  breadcrumb: 'Precios',
  topic: 'los precios de Amznboost',
  faqs: [
    { question: '¿Hay permanencia?', answer: 'No. Puedes terminar el servicio con 15 días de preaviso.', link: { href: '/agencia-amazon/sin-permanencia/', text: 'Cómo funciona la gestión sin permanencia' } },
    { question: '¿La publicidad de Amazon Ads está incluida?', answer: 'La gestión de las campañas sí. La inversión en anuncios no: la pagas tú directamente a Amazon.' },
    { question: '¿Cuánto cuesta con más de un producto?', answer: 'Depende del número de productos y mercados. Te damos el precio cerrado por escrito después de la auditoría gratuita.' },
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

export const scanPages: ScanPage[] = [precios];
