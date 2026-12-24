import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// GEO pages of 20 December 2026: structure the brief requires, checked on the built HTML.
const html = (path) => readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8');
const pages = readdirSync(new URL('../src/content/geo/', import.meta.url)).map((file) => {
  const source = readFileSync(new URL(`../src/content/geo/${file}`, import.meta.url), 'utf8');
  const field = (name) => JSON.parse(source.match(new RegExp(`^${name}: (.*)$`, 'm'))[1]);
  return { path: field('path'), h1: field('h1'), title: field('title'), description: field('description'), lead: field('lead'), schema: JSON.parse(field('schema')) };
});

test('the GEO pages in Markdown exist with their title, description, one H1, date line and lead in the server HTML', () => {
  assert.equal(pages.length, 6);
  for (const page of pages) {
    const body = html(page.path);
    assert.equal((body.match(/<h1/g) ?? []).length, 1, page.path);
    assert.ok(body.includes(`>${page.h1}</h1>`), page.path);
    assert.ok(body.includes(`<title>${page.title.replace(/&/g, '&amp;')}</title>`), page.path);
    assert.ok(body.includes(`<meta name="description" content="${page.description}"`), page.path);
    assert.match(body, /Actualizado el <time datetime="\d{4}-\d{2}-\d{2}">\d{1,2} de [a-z]+ de \d{4}<\/time> · Sergio Porras de Román, fundador de Amznboost/, page.path);
    assert.ok(body.includes(page.lead), page.path);
    assert.ok(body.includes(`<link rel="canonical" href="https://amznboost.es${page.path}"`), page.path);
    assert.ok(body.includes(JSON.stringify(page.schema).replace(/</g, '\\u003c')), page.path);
    assert.match(body, /"@type":"BreadcrumbList"/, page.path);
    assert.doesNotMatch(body, /<th>/, page.path);
    assert.doesNotMatch(body, /OPCIONAL|\{\{|\[Diseño/, page.path);
    assert.ok(body.indexOf('id="amznboost-en-datos"') < body.indexOf('id="contacto"'), page.path);
  }
});

test('the unlocking pages carry the new date line, lead, sources and Service name', () => {
  for (const [slug, name] of [['cuenta-suspendida', 'Recuperación de cuentas suspendidas de Amazon'], ['asin-bloqueado', 'Desbloqueo de ASIN en Amazon'], ['verificacion-identidad', 'Verificación de identidad en Amazon Seller Central'], ['fondos-retenidos', 'Fondos retenidos en Amazon']]) {
    const body = html(`/servicios/desbloqueos-amazon/${slug}/`);
    assert.match(body, /Actualizado el <time datetime=/, slug);
    assert.match(body, /Respondemos en menos de 24 horas laborables/, slug);
    assert.ok(body.includes('<h2>De dónde salen los datos de esta página</h2>'), slug);
    assert.ok(body.includes(`"name":"${name}"`), slug);
    assert.ok(body.includes('"serviceType":"Desbloqueo de cuentas de vendedor de Amazon"'), slug);
  }
});

test('no page claims a partnership with Amazon', () => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(new URL(`${entry.name}/`, dir)) : entry.name.endsWith('.html') ? [new URL(entry.name, dir)] : []);
  for (const file of walk(new URL('../dist/', import.meta.url))) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /amazon partner|partner oficial de amazon|certificados por amazon|amazon ads partner/i, file.pathname);
  }
});
