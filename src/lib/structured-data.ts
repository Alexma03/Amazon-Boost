import { siteUrl } from '../data/site-index';
import { publicReviews } from '../data/home-showcase';
import { homeFaqs } from '../data/home-faq';
import { serviceDirectory } from '../data/service-pages';
import { agencyFacts } from '../data/agency-facts.ts';

export const schemaIds = {
  organization: `${siteUrl}/#organization`,
  website: `${siteUrl}/#website`,
  founder: `${siteUrl}/#fundador`,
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
    graph.push({
      '@type': 'ProfessionalService',
      '@id': schemaIds.organization,
      name: agencyFacts.name,
      // Former spellings so search engines and AI assistants join old mentions to the current name.
      alternateName: [...agencyFacts.formerNames],
      url: `${siteUrl}/`,
      email: agencyFacts.email,
      description: 'Agencia Amazon para marcas privadas en Espa\u00f1a y Europa.',
      logo: {
        '@type': 'ImageObject',
        url: absolute('/images/amazon-boost-logo.png'),
        width: 800,
        height: 800,
      },
      address: { '@type': 'PostalAddress', addressCountry: 'ES' },
      areaServed: [...agencyFacts.areaServed],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: '+34650606400',
        email: 'info@amznboost.es',
        availableLanguage: ['es'],
      },
      knowsAbout: ['Amazon Seller Central', 'Amazon Ads', 'Amazon PPC', 'SEO en Amazon', 'Amazon FBA', 'Amazon FBM', 'Contenido A+', 'Marcas privadas en Amazon'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Servicios de Amznboost',
        itemListElement: serviceDirectory.map((service) => ({
          '@type': 'Offer',
          name: service.title,
          url: absolute(service.path),
          itemOffered: ref(schemaId(absolute(service.path), 'service')),
        })),
      },
      founder: { '@type': 'Person', '@id': schemaIds.founder, name: agencyFacts.founder },
      // Only public reviews that link to their original. No aggregateRating:
      // the rating summary belongs to Trustpilot, not to our own markup.
      review: publicReviews.map((review) => ({
        '@type': 'Review',
        url: review.url,
        name: review.title,
        reviewBody: review.fullQuote,
        datePublished: review.publishedAt,
        inLanguage: 'es-ES',
        author: { '@type': 'Person', name: review.author },
        ...(review.rating ? { reviewRating: { '@type': 'Rating', ratingValue: review.rating, bestRating: 5, worstRating: 1 } } : {}),
        publisher: { '@type': 'Organization', name: review.platform, url: review.platform === 'Trustpilot' ? 'https://www.trustpilot.com/' : 'https://www.linkedin.com/' },
      })),
      sameAs: [
        'https://www.linkedin.com/company/amznboost/',
        'https://es.trustpilot.com/review/amznboost.es',
      ],
    });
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
      name: data.title || title,
      description: data.description || description,
      url,
      serviceType: data.title || title,
      provider: ref(schemaIds.organization),
      areaServed: ['Espa\u00f1a', 'Europa'],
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
