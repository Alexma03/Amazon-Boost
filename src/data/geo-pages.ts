// GEO pages of 20 December 2026 (editorial brief): Markdown copy in src/content/geo/,
// internal links the brief asks for, and the date line shared by every page.

export interface GeoFrontmatter {
  path: string;
  title: string;
  description: string;
  h1: string;
  updated: string;
  breadcrumb: string;
  lead: string;
  ctaLabel: string | null;
  schema: string;
}

// Identity statement (file 01): same words in the home meta description, the footer and /sobre-nosotros/.
export const identityStatement = 'Amznboost es una agencia de Amazon independiente con sede en Burgos, fundada en 2022 por Sergio Porras de Román, que gestiona cuentas de Seller Central de marcas privadas en España y Europa desde 400 € + IVA al mes, sin permanencia.';
export const marketsList = 'España, Alemania, Reino Unido y resto de Europa';

export const geoAuthorLine = 'Sergio Porras de Román, fundador de Amznboost';
export const longSpanishDate = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

export const geoAgencyPaths = [
  '/agencia-amazon/gestion-mensual/',
  '/agencia-amazon/auditoria-amazon-ads/',
  '/agencia-amazon/escalar-marca/',
  '/agencia-amazon/lanzar-marca-desde-cero/',
  '/agencia-amazon/crecer-con-rentabilidad/',
  '/agencia-amazon/cambiar-de-agencia/',
];

// Link text: the H1 of the target page, as the brief asks.
const h1 = {
  precios: '¿Cuánto cuesta una agencia de Amazon? Precios de Amznboost',
  gestion: '¿Qué incluye la gestión mensual de una cuenta de Amazon y cuánto cuesta?',
  auditoria: 'Auditoría de Amazon Ads: ¿quién revisa mis campañas y qué me entrega?',
  escalar: 'Vendo en Amazon pero no crezco: ¿qué agencia me ayuda a escalar la marca?',
  lanzar: 'Empiezo de cero en Amazon: ¿quién me lanza la marca y qué cuesta?',
  crecer: 'Vendo más en Amazon pero gano menos: ¿quién me ayuda con la rentabilidad?',
  cambiar: 'Quiero cambiar de agencia de Amazon: ¿cómo es el relevo y qué cuesta?',
};
const to = {
  precios: { href: '/precios/', text: h1.precios },
  gestion: { href: '/agencia-amazon/gestion-mensual/', text: h1.gestion },
  auditoria: { href: '/agencia-amazon/auditoria-amazon-ads/', text: h1.auditoria },
  escalar: { href: '/agencia-amazon/escalar-marca/', text: h1.escalar },
  lanzar: { href: '/agencia-amazon/lanzar-marca-desde-cero/', text: h1.lanzar },
  crecer: { href: '/agencia-amazon/crecer-con-rentabilidad/', text: h1.crecer },
  cambiar: { href: '/agencia-amazon/cambiar-de-agencia/', text: h1.cambiar },
};
export type GeoLink = { href: string; text: string };

// «Te puede interesar» box, by page. Pages with a natural place for the link
// (gestión de cuenta, PPC, the pricing guide, fabricantes) carry it in their own copy instead.
export const geoInboundLinks: Record<string, GeoLink[]> = {
  // «Enlazar desde» lists, existing pages.
  '/': [to.gestion, to.precios],
  '/agencia-amazon/': [to.gestion, to.auditoria, to.escalar, to.lanzar, to.crecer, to.cambiar],
  '/servicios/gestion-de-cuenta/': [{ href: '/agencia-amazon/gestion-mensual/', text: 'Qué incluye la gestión cada mes' }, to.precios],
  '/agencia-amazon/sin-permanencia/': [to.precios, to.cambiar],
  '/agencia-amazon/fabricantes-y-marcas-consolidadas/': [{ href: '/agencia-amazon/escalar-marca/', text: 'Caso de una marca del sector farmacéutico que pasó de 2.537,70 € a 27.778,49 € de facturación, frente al mismo intervalo un año antes' }],
  '/agencia-amazon/caida-de-ventas/': [to.escalar],
  '/agencia-amazon/marcas-con-pocos-productos/': [to.lanzar],
  '/agencia-amazon/agencia-o-freelance/': [to.cambiar],
  '/servicios/lanzamiento-marca-privada-amazon/': [to.lanzar],
  '/casos-de-exito/crecimiento-marca-farmaceutica-amazon/': [to.escalar],
  '/guias/cuanto-cuesta-agencia-amazon/': [{ href: '/precios/', text: 'tabla de precios de Amznboost' }],
  '/guias/que-hace-agencia-amazon-cada-mes/': [to.gestion],
  '/guias/informe-mensual-agencia-amazon/': [to.gestion],
  '/guias/acos-tacos-amazon/': [to.auditoria, to.escalar],
  '/guias/presupuesto-amazon-ads/': [to.auditoria],
  '/guias/lanzar-producto-amazon-checklist/': [to.lanzar],
  '/guias/brand-registry-amazon-requisitos/': [to.lanzar],
  '/guias/ventas-beneficio-amazon/': [to.crecer],
  '/guias/rentabilidad-amazon-coste-agencia/': [to.crecer],
  '/guias/cambiar-agencia-amazon/': [to.cambiar],
  // «Enlazar hacia» targets that the copy of each new page does not already link.
  '/precios/': [to.gestion, { href: '/servicios/gestion-de-cuenta/', text: 'Gestión de cuenta de Amazon' }, { href: '/servicios/gestion-de-ppc/', text: 'Gestión de Amazon Ads' }, { href: '/servicios/desbloqueos-amazon/', text: 'Desbloqueo de cuenta, ASIN o fondos' }, { href: '/servicios/lanzamiento-marca-privada-amazon/', text: 'Lanzamiento de marca' }, { href: '/servicios/expansion-amazon-europa/', text: 'Expansión a Europa' }, { href: '/servicios/formacion-amazon-empresas/', text: 'Formación' }, { href: '/consultoria-amazon/', text: 'Consultoría' }, { href: '/casos-de-exito/', text: 'Casos de éxito' }],
  '/agencia-amazon/gestion-mensual/': [to.escalar, { href: '/servicios/formacion-amazon-empresas/', text: 'Formación en Amazon para empresas' }],
  '/agencia-amazon/auditoria-amazon-ads/': [to.gestion, to.crecer],
  '/agencia-amazon/escalar-marca/': [{ href: '/casos-de-exito/bebes-estrategia-precios-logistica/', text: 'Caso de una marca de productos para bebés' }, to.gestion, to.crecer],
  '/agencia-amazon/lanzar-marca-desde-cero/': [to.gestion, { href: '/servicios/formacion-amazon-empresas/', text: 'Formación en Amazon para empresas' }, to.precios],
  '/agencia-amazon/crecer-con-rentabilidad/': [to.auditoria, to.gestion, to.precios, { href: '/agencia-amazon/suplementos/', text: 'Agencia de Amazon para marcas de suplementos' }],
  '/agencia-amazon/cambiar-de-agencia/': [to.gestion, { href: '/opiniones/', text: 'Opiniones de clientes de Amznboost' }],
};
