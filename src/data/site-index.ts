import { serviceDirectory, serviceAliases } from './service-pages.ts';
import { guides } from './guides.ts';
import { allBlogPosts } from './blog/index.ts';
import { featuredCaseStudies, excludedCasePaths, casePath } from './case-studies/catalogue.ts';
import { releasePendingPages } from './release-status.ts';
import { situationPages } from './situation-pages.ts';
import { geoInboundLinks } from './geo-pages.ts';
import { scanPages } from './scan-pages.ts';

export const siteUrl = 'https://amznboost.es';
// Publication date of the GEO brief of 20 December 2026. Change it, and scanUpdated in scan-pages.ts, to the real deployment day.
export const geoUpdated = '2026-12-22';
export const pendingReleasePaths = releasePendingPages.map((page) => page.path);
export const indexablePaths = [...new Set([
  '/', '/servicios/', '/guias/', '/blog/', '/casos-de-exito/', '/contacto/', '/opiniones/', '/glosario/',
  ...(pendingReleasePaths.includes('/sobre-nosotros/') ? [] : ['/sobre-nosotros/']),
  ...serviceDirectory.map((page) => page.path),
  ...situationPages.map((page) => page.path),
  ...scanPages.map((page) => page.path),
  ...guides.map((guide) => guide.path),
  ...allBlogPosts.map((post) => `/blog/${post.slug}/`),
  ...featuredCaseStudies.map(casePath),
])];
const indexable = new Set(indexablePaths);

export function normalizePagePath(path: string): string {
  const pathname = new URL(path, siteUrl).pathname;
  return /\.[^/]+$/.test(pathname) ? pathname : pathname.replace(/\/?$/, '/');
}

export const canonicalPageUrl = (path: string) => new URL(normalizePagePath(path), siteUrl).href;
export const isIndexablePath = (path: string) => indexable.has(normalizePagePath(path));
export const isInternalPath = (path: string) => /^\/(admin|api|control|mensajes)(\/|$)/.test(path);
export const isPrivateToolPath = (path: string) => /^\/(admin|control|mensajes)(\/|$)/.test(path);
export const shouldNoindex = (path: string) => isInternalPath(path) || pendingReleasePaths.includes(normalizePagePath(path)) || excludedCasePaths.includes(normalizePagePath(path)) || ['/dejar-resena/', '/404/', '/404.html', '/asistente/conocimiento.json'].includes(normalizePagePath(path));

// Redirect only known page addresses. Keep queries, and never redirect a POST
// or convert an unknown URL into a successful page.
export function pageRedirect(url: URL, method: string): string | undefined {
  if (!['GET', 'HEAD'].includes(method)) return;
  const path = normalizePagePath(url.pathname);
  const alias = serviceAliases[path];
  if (alias) return alias + url.search;
  if (indexable.has(path) && path !== url.pathname) return path + url.search;
}

// GEO brief of 20 December 2026: new pages, pages that now carry «Amznboost en datos» and pages with new links or copy.
export const geoModifiedPaths = new Set([...indexablePaths.filter((path) => /^\/(servicios|agencia-amazon)\//.test(path)), '/', '/sobre-nosotros/', '/contacto/', '/consultoria-amazon/', '/guias/cuanto-cuesta-agencia-amazon/', ...Object.keys(geoInboundLinks)]);
// Pages that carry their own Service and FAQPage JSON-LD.
export const geoSchemaPaths = scanPages.map((page) => page.path);

const modified = new Map([
  ...allBlogPosts.map((post) => [`/blog/${post.slug}/`, post.updatedAt] as const),
  ...guides.filter((guide) => guide.updatedAt).map((guide) => [guide.path, guide.updatedAt!] as const),
  ...situationPages.map((page) => [page.path, '2026-12-01'] as const),
  ...[...geoModifiedPaths].map((path) => [path, geoUpdated] as const),
  ...scanPages.map((page) => [page.path, page.updated] as const),
]);
export const sitemapLastModified = (path: string) => modified.get(normalizePagePath(path));
