import { situationPages } from '../src/data/situation-pages.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { scanPages } from '../src/data/scan-pages.ts';
import { indexablePaths, siteUrl , geoSchemaPaths } from '../src/data/site-index.ts';
import { guides } from '../src/data/guides.ts';

const require = createRequire(import.meta.resolve('astro'));
const { parse } = require('parse5');
const file = (path) => new URL('../' + path, import.meta.url);
const all = (node, predicate) => [...(predicate(node) ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => all(child, predicate))];
const attr = (node, name) => node?.attrs?.find((entry) => entry.name === name)?.value;
const content = (node) => node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(content).join('');
const schemas = (path) => {
  const html = readFileSync(file('dist' + path + 'index.html'), 'utf8');
  return all(parse(html), (node) => node.tagName === 'script' && attr(node, 'type') === 'application/ld+json')
    .flatMap((node) => {
      const value = JSON.parse(content(node));
      return value['@graph'] ?? [value];
    });
};

test('every page carries the single Organization of the GEO brief, and the home links founder and website to it', () => {
  const entities = schemas('/');
  const one = (type) => entities.find((entry) => entry['@type'] === type);
  const organization = one('Organization');
  const founder = one('Person');
  const website = one('WebSite');
  const webpage = one('WebPage');
  assert.equal(entities.filter((entry) => ['Organization', 'ProfessionalService'].includes(entry['@type'])).length, 1);
  assert.deepEqual(organization, {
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
  });
  assert.equal(founder.worksFor['@id'], organization['@id']);
  assert.equal(founder.name, 'Sergio Porras de Román');
  assert.equal(website.publisher['@id'], organization['@id']);
  assert.equal(webpage.mainEntity['@id'], organization['@id']);
  assert.equal('aggregateRating' in organization, false);
});

test('indexable content connects to the same provider and only real blog dates are emitted', () => {
  for (const path of indexablePaths.filter((path) => existsSync(file('dist' + path + 'index.html')))) {
    const entities = schemas(path);
    const page = entities.find((entry) => entry['@type'] === 'WebPage');
    assert.ok(page, path);
    assert.equal(page.publisher['@id'], `${siteUrl}/#organization`);
    assert.equal(entities.filter((entry) => ['Organization', 'ProfessionalService'].includes(entry['@type'])).length, 1, path);
    const service = entities.find((entry) => entry['@type'] === 'Service');
    if (service) {
      assert.equal(service.provider['@id'], `${siteUrl}/#organization`);
      if (!geoSchemaPaths.includes(path)) assert.equal(page.mainEntity['@id'], service['@id']);
    }
    const article = entities.find((entry) => ['Article', 'BlogPosting'].includes(entry['@type']));
    if (article) {
      assert.equal(article.publisher['@id'], `${siteUrl}/#organization`);
      if (guides.some((entry) => entry.path === path) || path.startsWith('/blog/')) {
        assert.equal(article.author['@id'], `${siteUrl}/#fundador`, path);
        assert.equal(article.author.name, 'Sergio Porras de Román');
      } else {
        assert.equal(article.author['@id'], `${siteUrl}/#organization`, path);
      }
      assert.equal(page.mainEntity['@id'], article['@id']);
      if (path.startsWith('/guias/') || path.startsWith('/casos-de-exito/')) {
        const guide = guides.find((entry) => entry.path === path);
        assert.equal(article.dateModified, guide?.updatedAt, path);
        assert.equal(article.datePublished, guide?.publishedAt, path);
        if (guide) assert.ok(article.datePublished <= article.dateModified, path);
      }
    }
    const breadcrumb = entities.find((entry) => entry['@type'] === 'BreadcrumbList');
    if (breadcrumb) {
      assert.equal(breadcrumb['@id'], `${siteUrl}${path}#breadcrumb`);
      assert.equal(breadcrumb.itemListElement.at(-1).item, siteUrl + path);
    }
    const guideWithFaq = guides.some((entry) => entry.path === path && entry.faqs.length);
    assert.equal(entities.filter((entry) => entry['@type'] === 'FAQPage').length, ['/', '/servicios/formacion-amazon-empresas/', '/servicios/desbloqueos-amazon/'].includes(path) || guideWithFaq || situationPages.some((entry) => entry.path === path) || scanPages.some((entry) => entry.path === path) ? 1 : 0, path);
  }
});

test('about page has its own WebPage and no duplicate agency entity', () => {
  const entities = schemas('/sobre-nosotros/');
  assert.equal(entities.filter((entry) => entry['@type'] === 'WebPage').length, 1);
  assert.equal(entities.filter((entry) => ['Organization', 'ProfessionalService'].includes(entry['@type'])).length, 1);
});
