import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { scanPages } from '../src/data/scan-pages.ts';
import { encode, lightBars } from '../src/lib/code128.ts';
import { sitemapLastModified } from '../src/data/site-index.ts';

// Commercial pages of 20 December 2026 with the scan interface, checked on the built HTML.
const html = (path) => readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8');
const plain = (value) => value.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const main = (path) => html(path).match(/<article class="sc"[\s\S]*<\/article>/)[0];
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(new URL(`${entry.name}/`, dir)) : entry.name.endsWith('.html') ? [new URL(entry.name, dir)] : []);

test('the seven pages keep their title, description, single H1, date line, canonical and structured data in the server HTML', () => {
  assert.equal(scanPages.length, 7);
  for (const page of scanPages) {
    const body = html(page.path);
    const headings = [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((match) => plain(match[1]));
    assert.deepEqual(headings, [page.h1], page.path);
    assert.ok(body.includes(`<title>${page.title}</title>`), page.path);
    assert.ok(body.includes(`<meta name="description" content="${page.description}"`), page.path);
    assert.ok(body.includes(`<link rel="canonical" href="https://amznboost.es${page.path}"`), page.path);
    assert.match(plain(body), /Actualizado el \d{1,2} de [a-z]+ de \d{4} por Sergio Porras de Román, fundador de Amznboost/, page.path);
    assert.ok(body.includes(`<time datetime="${page.updated}">`), page.path);
    assert.equal(sitemapLastModified(page.path), page.updated, page.path);
    for (const schema of page.schema) assert.ok(body.includes(JSON.stringify(schema).replace(/</g, '\\u003c')), page.path);
    assert.match(body, /"@type":"BreadcrumbList"/, page.path);
    assert.match(main(page.path), /id="contacto"[^>]*data-audit-contact/, page.path);
  }
});

test('no key facts box, no raw addresses as link text and real tables with column headers', () => {
  for (const page of scanPages) {
    const body = main(page.path);
    assert.doesNotMatch(body, /Datos clave|geo-keyfacts|OPCIONAL|\{\{|undefined|\[object/, page.path);
    for (const [, text] of body.matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)) assert.doesNotMatch(plain(text), /^\/|^https?:/, page.path);
    for (const [table] of body.matchAll(/<table[\s\S]*?<\/table>/g)) {
      assert.match(table, /<th [^>]*scope="col"/, page.path);
      assert.match(table, /<th [^>]*scope="row"/, page.path);
      assert.doesNotMatch(table, /<th>/, page.path);
    }
    assert.ok((body.match(/<table/g) ?? []).length >= 1, page.path);
  }
});

test('every question is visible and matches the FAQPage data', () => {
  for (const page of scanPages) {
    const details = [...main(page.path).matchAll(/<details[^>]*><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((match) => [plain(match[1]), plain(match[2])]);
    const faq = page.schema.find((schema) => schema['@type'] === 'FAQPage').mainEntity;
    assert.equal(details.length, faq.length, page.path);
    faq.forEach((entry, index) => {
      assert.equal(details[index][0], entry.name);
      assert.ok(details[index][1].startsWith(entry.acceptedAnswer.text), entry.name);
    });
  }
});

test('the prices page states every public price and nothing beyond them', () => {
  const text = plain(main('/precios/'));
  for (const price of ['Desde 400 € + IVA/mes (1 producto)', 'Desde 330 € + IVA/mes en el programa de 6 meses', '350 € + IVA/mes en el de 3 meses', '45 € + IVA/hora', 'Gratis', '39 € al mes', 'Del 8 % al 15 %']) assert.ok(text.includes(price), price);
  const amounts = new Set([...text.matchAll(/(\d[\d.]*(?:,\d+)?) €/g)].map((match) => match[1]));
  assert.deepEqual([...amounts].sort(), ['0', '330', '350', '39', '400', '45']);
});

test('the bands are valid Code 128 and keep their length within a page, so the bars can move', () => {
  assert.equal(encode('400 EUR').reduce((sum, width) => sum + width, 0), 112);
  for (const page of scanPages) {
    for (const attribute of ['data-code', 'data-short']) {
      const scene = main(page.path).match(/<div class="sc-scene[\s\S]*?(?=<section class="sc-(?:section|case|close|choices))/)[0];
      const codes = [...scene.matchAll(new RegExp(`${attribute}="([^"]+)"`, 'g'))].map((match) => match[1]);
      assert.equal(new Set(codes.map((code) => lightBars(code).length)).size, 1, page.path);
    }
  }
});

test('no page names another agency', () => {
  for (const file of walk(new URL('../dist/', import.meta.url))) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /agencia ?amazon ?360|insytia|raise ?your ?sales|albor[aá]n internet/i, file.pathname);
  }
  assert.equal(existsSync(new URL('../src/content/geo/', import.meta.url)), false);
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
  for (const file of walk(new URL('../dist/', import.meta.url))) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /amazon partner|partner oficial de amazon|certificados por amazon|amazon ads partner/i, file.pathname);
  }
});
