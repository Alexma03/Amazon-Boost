import { siteUrl } from '../data/site-index';
import { homeFaqs } from '../data/home-faq';
import { agencyFacts } from '../data/agency-facts.ts';

export const schemaIds = {
  organization: `${siteUrl}/#organization`,
  website: `${siteUrl}/#website`,
  founder: `${siteUrl}/#fundador`,
};

// Organization of the GEO brief of 20 December 2026 (file 01), verbatim. It replaces the former
// ProfessionalService node of the home page so there is a single Organization on the site.
export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://amznboost.es/#organization',
  name: 'Amznboost',
  url: 'https://amznboost.es/',
  description: 'Agencia de Amazon independiente con sede en Burgos, fundada en 2022 por Sergio Porras de Román, que gestiona cuentas de Seller Central de marcas privadas en España y Europa desde 400 € + IVA al mes, sin permanencia.',
  foundingDate: '2022',
  founder: { '@type': 'Person', name: 'Sergio Porras de Román', jobTitle: 'Fundador' },
  email: 'info@amznboost.es',
  telephone: '+34650606400',
  areaServed: ['España', 'Alemania', 'Reino Unido', 'Europa'],
  address: { '@type': 'PostalAddress', addressLocality: 'Burgos', addressCountry: 'ES' },
  logo: { '@type': 'ImageObject', url: 'https://amznboost.es/images/amazon-boost-logo.png' },
  sameAs: ['https://es.trustpilot.com/review/amznboost.es', 'https://www.linkedin.com/company/amznboost/'],
};

export const schemaId = (url: string, entity: 'webpage' | 'service' | 'article' | 'breadcrumb') => `${url}#${entity}`;

export interface PageData {
  title?: string;
  description?: string;
  image?: string | null;
  date?: string;
  dateModified?: string;
  termsOfService?: string;
  offer?: { name: string; description: string; minPrice: number; currency: string; billingDuration: string };
  faqSchema?: { question: string; answer: string }[];
  authorIsFounder?: boolean;
  // Service fields given verbatim by a page (GEO brief of 20 December 2026).
  serviceName?: string;
  serviceType?: string;
  areaServed?: string[];
}

interface SchemaOptions {
  url: string;
  title: string;
  description: string;
  type: 'organization' | 'article' | 'service' | 'breadcrumb';
  pageType?: string;
  image?: string | null;
  data?: PageData;
}

const ref = (id: string) => ({ '@id': id });
const absolute = (path: string) => new URL(path, siteUrl).href;

export function buildPageSchema({ url, title, description, type, pageType, image, data }: SchemaOptions) {
  const pageId = schemaId(url, 'webpage');
  const page: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': pageId,
    url,
    name: title,
    description,
    inLanguage: 'es-ES',
    isPartOf: ref(schemaIds.website),
    publisher: ref(schemaIds.organization),
    ...(url === `${siteUrl}/` ? { mainEntity: ref(schemaIds.organization) } : {}),
  };

  const graph: Record<string, unknown>[] = [page];

  if (url === `${siteUrl}/`) {
    // The Organization node lives in `organizationSchema`, printed once on every page.
    graph.push({
      '@type': 'Person',
      '@id': schemaIds.founder,
      name: 'Sergio Porras de Román',
      url: schemaIds.founder,
      jobTitle: 'Fundador de Amznboost',
      worksFor: ref(schemaIds.organization),
      sameAs: ['https://www.linkedin.com/in/sergio-deroman-amazon/'],
    });
    graph.push({
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faq`,
      isPartOf: ref(pageId),
      inLanguage: 'es-ES',
      mainEntity: homeFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
    graph.push({
      '@type': 'WebSite',
      '@id': schemaIds.website,
      name: 'Amznboost',
      url: `${siteUrl}/`,
      inLanguage: 'es-ES',
      publisher: ref(schemaIds.organization),
    });
  }

  if (type === 'service' && data) {
    const serviceId = schemaId(url, 'service');
    page.mainEntity = ref(serviceId);
    graph.push({
      '@type': 'Service',
      '@id': serviceId,
      name: data.serviceName || data.title || title,
      description: data.description || description,
      url,
      serviceType: data.serviceType || data.title || title,
      provider: ref(schemaIds.organization),
      areaServed: data.areaServed ?? ['Espa\u00f1a', 'Europa'],
      mainEntityOfPage: ref(pageId),
      ...(data.termsOfService ? { termsOfService: data.termsOfService } : {}),
      ...(data.offer ? { offers: {
        '@type': 'Offer',
        name: data.offer.name,
        description: data.offer.description,
        url,
        itemOffered: ref(serviceId),
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          minPrice: data.offer.minPrice,
          priceCurrency: data.offer.currency,
          valueAddedTaxIncluded: false,
          unitCode: data.offer.billingDuration === 'PT1H' ? 'HUR' : 'MON',
          unitText: data.offer.billingDuration === 'PT1H' ? 'hora' : 'mes',
          billingDuration: data.offer.billingDuration,
        },
      } } : {}),
    });
    if (data.faqSchema?.length) graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      isPartOf: ref(pageId),
      inLanguage: 'es-ES',
      mainEntity: data.faqSchema.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  if (type === 'article' && data) {
    const articleId = schemaId(url, 'article');
    page.mainEntity = ref(articleId);
    graph.push({
      '@type': pageType === 'blog' ? 'BlogPosting' : 'Article',
      '@id': articleId,
      headline: data.title || title,
      description: data.description || description,
      mainEntityOfPage: ref(pageId),
      author: data.authorIsFounder
        ? { '@type': 'Person', '@id': schemaIds.founder, name: agencyFacts.founder, url: `${siteUrl}/sobre-nosotros/`, worksFor: ref(schemaIds.organization) }
        : ref(schemaIds.organization),
      publisher: ref(schemaIds.organization),
      inLanguage: 'es-ES',
      ...(data.image || image ? { image: absolute(data.image || image!) } : {}),
      ...(data.date ? { datePublished: data.date } : {}),
      ...(data.dateModified ? { dateModified: data.dateModified } : {}),
    });
    if (data.faqSchema?.length) graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      isPartOf: ref(pageId),
      inLanguage: 'es-ES',
      mainEntity: data.faqSchema.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildBreadcrumbSchema(url: string, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': schemaId(url, 'breadcrumb'),
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}
