import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { situationPages } from '../src/data/situation-pages.ts';
import { indexablePaths } from '../src/data/site-index.ts';

const html = (path) => readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8');
const text = (path) => html(path).replace(/<\/?em>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const firstTwoSentences = (value) => value.split(/(?<=[.:])\s+(?=[A-ZÁÉÍÓÚ¿])/).slice(0, 2).join(' ');

test('every situation page answers one buyer question and names Amznboost in the first two sentences', () => {
  assert.equal(situationPages.length, 13);
  for (const page of situationPages) {
    assert.match(page.question, /\?$/, page.path);
    assert.match(firstTwoSentences(page.answer), /Amznboost/, page.path);
    assert.ok(page.facts.length >= 4, page.path);
    assert.ok(page.sources.length >= 1, page.path);
    assert.ok(page.faqs.length >= 4, page.path);
    assert.ok(page.description.length > 60 && page.description.length <= 165, page.path);
  }
});

test('situation pages never state the management price without «desde» and never promise results', () => {
  for (const page of situationPages) {
    const copy = JSON.stringify(page);
    for (const match of copy.matchAll(/400 €/g)) {
      const before = copy.slice(Math.max(0, match.index - 40), match.index).toLowerCase();
      assert.match(before, /desde|parte de|partida/, `${page.path}: ${before}400 €`);
    }
    assert.doesNotMatch(copy, /(?<!no )garantizamos|te aseguramos|resultados garantizados|primera página/i, page.path);
    assert.doesNotMatch(copy, /Amazon Boost|AmazonBoost/, page.path);
    assert.doesNotMatch(copy, /solo trabajamos con marcas pequeñas/i, page.path);
  }
});

test('situation pages are built, indexable, use the question as h1 and are linked from their parent page', () => {
  const agency = html('/agencia-amazon/');
  const unlocking = html('/servicios/desbloqueos-amazon/');
  for (const page of situationPages) {
    assert.ok(indexablePaths.includes(page.path), page.path);
    const body = html(page.path);
    assert.equal([...body.matchAll(/<h1[\s>]/g)].length, 1, page.path);
    assert.ok(text(page.path).includes(page.question), page.path);
    assert.match(body, new RegExp(`<link rel="canonical" href="https://amznboost.es${page.path}"`), page.path);
    assert.ok((page.parent === 'agency' ? agency : unlocking).includes(`href="${page.path}"`), page.path);
  }
});

test('unlocking situation pages keep the no-guarantee, no-public-price rule', () => {
  for (const page of situationPages.filter((item) => item.parent === 'unlocking')) {
    const copy = JSON.stringify(page);
    assert.doesNotMatch(copy, /\d+ ?€/, page.path);
    assert.match(copy, /decisión es (?:siempre )?de Amazon|la decisión y los plazos los marca Amazon|depende de Amazon|no podemos/i, page.path);
  }
});
