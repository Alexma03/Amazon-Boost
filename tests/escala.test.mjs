import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

// Una sola escala para toda la web: si una página nueva inventa sus tamaños, pesos o márgenes, esto avisa.
const postcss = createRequire(import.meta.url)('postcss');
const folder = new URL('../src/styles/', import.meta.url);
const sheets = readdirSync(folder).filter((name) => name.endsWith('.css') && !['boost-assistant.css', 'display-fonts.css', 'phone-form.css', 'macbook-scroll.css'].includes(name)).map((name) => [name, postcss.parse(readFileSync(new URL(name, folder), 'utf8'))]);
const each = (prop, check) => { for (const [name, root] of sheets) root.walkDecls(prop, (decl) => { if (decl.parent.type === 'rule') check(decl, `${name} · ${decl.parent.selector} { ${decl.prop}: ${decl.value} }`); }); };

test('only three weights exist: 400, 500 and 600', () => {
  each('font-weight', (decl, where) => assert.match(decl.value, /^(400|500|600|inherit)$/, where));
  assert.doesNotMatch(readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8'), /inter\/700/);
});

test('every title takes its size from the scale', () => {
  each('font-size', (decl, where) => { if (decl.parent.selectors.some((selector) => /(^|[\s>])h[1-4]$/.test(selector))) assert.match(decl.value, /^var\(--t-/, where); });
});

test('sections share the same air and the same side margin', () => {
  const scale = readFileSync(new URL('escala.css', folder), 'utf8');
  for (const token of ['--gutter', '--seccion', '--seccion-corta', '--cabeza', '--t-1', '--t-2', '--t-texto']) assert.ok(scale.includes(token + ':'), token);
  for (const [name, selector] of [['growth-pages.css', '.growth-band'], ['info-pages.css', '.ip-band'], ['about-page.css', '.about-band'], ['training.css', '.training-band'], ['home-redesign.css', '.ab-method-section'], ['case-studies.css', '.case-summary']]) {
    const paddings = []; sheets.find(([sheet]) => sheet === name)[1].walkRules((rule) => { if (rule.selectors.includes(selector)) rule.walkDecls(/^padding(-block)?$/, (decl) => paddings.push(decl.value)); });
    assert.ok(paddings.length && paddings.every((value) => value.includes('var(--seccion)')), `${selector}: ${paddings}`);
  }
  each('width', (decl, where) => { if (/-shell$/.test(decl.parent.selector) && !/legal/.test(decl.parent.selector)) assert.match(decl.value, /var\(--gutter\)|100%/, where); });
});

test('nothing readable goes below 12 px', () => {
  each('font-size', (decl, where) => { const size = decl.value.match(/^([\d.]+)(rem|px)$/); if (size && +size[1] > 0) assert.ok(+size[1] * (size[2] === 'rem' ? 16 : 1) >= 12, where); });
});
