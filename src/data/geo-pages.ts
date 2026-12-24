// GEO pages of 20 December 2026 (editorial brief): links that other pages give them and the date line
// shared by every page. The pages themselves live in src/data/scan-pages.ts and src/components/scan/.

// Identity statement (file 01): same words in the home meta description, the footer and /sobre-nosotros/.
export const identityStatement = 'Amznboost es una agencia de Amazon independiente con sede en Burgos, fundada en 2022 por Sergio Porras de Román, que gestiona cuentas de Seller Central de marcas privadas en España y Europa desde 400 € + IVA al mes, sin permanencia.';
export const marketsList = 'España, Alemania, Reino Unido y resto de Europa';

export const geoAuthorLine = 'Sergio Porras de Román, fundador de Amznboost';
export const longSpanishDate = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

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
};
