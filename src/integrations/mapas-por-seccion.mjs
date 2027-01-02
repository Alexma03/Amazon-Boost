import { readFile, writeFile } from 'node:fs/promises';

// Un mapa por tipo de página: así Search Console dice cuántas se indexan de cada uno.
// Salen del mapa completo, que se queda en sitemap-0.xml por si alguien ya lo tenía dado de alta.
export const sitemapSections = ['servicios', 'guias', 'blog'];
export const sitemapSection = (path) => sitemapSections.find((name) => name !== 'servicios' && path.startsWith(`/${name}/`)) ?? 'servicios';

export default () => ({
  name: 'mapas-por-seccion',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const xml = await readFile(new URL('sitemap-0.xml', dir), 'utf8');
      const open = xml.slice(0, xml.indexOf('<url>')), pages = xml.match(/<url>[\s\S]*?<\/url>/g);
      const address = (page) => new URL(page.match(/<loc>([^<]+)<\/loc>/)[1]);
      await Promise.all(sitemapSections.map((name) =>
        writeFile(new URL(`sitemap-${name}.xml`, dir), `${open}${pages.filter((page) => sitemapSection(address(page).pathname) === name).join('')}</urlset>`)));
      const { origin } = address(pages[0]);
      await writeFile(new URL('sitemap-index.xml', dir), `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapSections.map((name) => `<sitemap><loc>${origin}/sitemap-${name}.xml</loc></sitemap>`).join('')}</sitemapindex>`);
    },
  },
});
