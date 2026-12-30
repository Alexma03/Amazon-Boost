import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { EUROS_PER_PACK, homeCases } from '../src/data/home-cases.ts';
import { caseChartSeries, homeShowcase, pharmaCase } from '../src/data/home-showcase.ts';
import { euros, spanishNumber } from '../src/lib/spanish-number.ts';
import { casePath, featuredCaseStudies } from '../src/data/case-studies/catalogue.ts';

const { parse } = createRequire(import.meta.resolve('astro'))('parse5');
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const attr = (node, key) => node.attrs?.find((item) => item.name === key)?.value;
const all = (node, check) => [...(check(node) ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => all(child, check))];
const raw = (node) => (node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(raw).join(''));
const text = (node) => raw(node).replaceAll('\u00a0', ' ').replace(/\s+/g, ' ').trim();
const plain = (copy) => copy.replaceAll('\u00a0', ' ');
const number = (copy) => Number(copy.match(/[\d.]+(,\d+)?/)[0].replaceAll('.', '').replace(',', '.'));
const section = all(parse(read('dist/index.html')), (node) => attr(node, 'id') === 'caso-real')[0];
const panels = all(section, (node) => attr(node, 'data-panel') !== undefined);
const barsOf = (panel) => all(panel, (node) => attr(node, 'data-packs') !== undefined);

test('both cases can be read in the HTML, once, without running the 3D stage', () => {
  assert.equal(text(all(section, (node) => node.tagName === 'h2')[0]), 'Casos de éxito');
  assert.equal(panels.length, homeCases.length);
  homeCases.forEach((item, index) => {
    const panel = panels[index], copy = text(panel);
    assert.equal(attr(panel, 'id'), item.id);
    assert.equal(text(all(panel, (node) => node.tagName === 'h3')[0]), plain(item.title));
    for (const piece of [item.text, item.note]) assert.ok(copy.includes(plain(piece)), piece);
    const bars = barsOf(panel);
    for (const [tag, key] of [['dt', 'label'], ['dd', 'value']]) assert.deepEqual(bars.map((bar) => text(all(bar, (node) => node.tagName === tag)[0])), item.bars.map((bar) => plain(bar[key])));
    assert.deepEqual(bars.map((bar) => Number(attr(bar, 'data-packs'))), item.bars.map((bar) => bar.packs));
    assert.equal(text(section).split(plain(item.title)).length, 2, 'una sola vez');
  });
  assert.deepEqual(all(section, (node) => attr(node, 'data-go') !== undefined).map(text), homeCases.map((item) => item.tab));
});

test('the figures are the published ones and every bar has the parcels its note says', () => {
  const [organic, pharma] = homeCases;
  assert.deepEqual(organic.bars.map((bar) => number(bar.value)), caseChartSeries.organic.values);
  organic.bars.forEach((bar, index) => assert.ok(Math.abs(bar.packs * EUROS_PER_PACK - caseChartSeries.organic.values[index]) <= EUROS_PER_PACK / 2, bar.label));
  assert.ok(plain(organic.note).startsWith(`Cada paquete, ${EUROS_PER_PACK} € de facturación mensual.`));
  assert.match(organic.note, /valores aproximados/);
  assert.equal(`${organic.prefix} ${organic.sign}`, homeShowcase.featuredCase.metrics[0].value.toLowerCase());

  assert.deepEqual(pharma.bars.map((bar) => bar.packs), [pharmaCase.previousUnits, pharmaCase.currentUnits]);
  assert.deepEqual(pharma.bars.map((bar) => number(bar.value)), [190, 2169]);
  assert.match(pharma.note, /una unidad vendida/); assert.ok(pharma.note.includes(pharmaCase.period));
  assert.ok(plain(pharma.title).includes('2.537,70 €') && plain(pharma.title).includes('27.778,49 €'));
  // el rótulo es el porcentaje publicado, sin redondear al alza
  assert.ok(pharmaCase.growthSummary.startsWith(pharma.sign.slice(0, -1)));
  assert.equal(Math.floor((pharmaCase.currentSales / pharmaCase.previousSales - 1) * 100), 994);
});

test('each case leads to its own page and no brand is named', () => {
  assert.deepEqual(panels.map((panel) => attr(all(panel, (node) => node.tagName === 'a')[0], 'href')), featuredCaseStudies.map(casePath));
  assert.match(text(panels[1]), /Identidad de la marca reservada/);
  assert.equal(all(section, (node) => node.tagName === 'img').length, 0, 'sin fotos de producto: en ellas se leen marcas');
});

test('without 3D the bars are drawn with CSS and keep their proportions', () => {
  for (const panel of panels) {
    const bars = barsOf(panel).map((node) => ({ packs: Number(attr(node, 'data-packs')), rows: Number(attr(node, 'style').match(/--rows:(\d+)/)[1]) }));
    const most = Math.max(...bars.map((bar) => bar.packs));
    for (const { packs, rows } of bars) assert.ok(rows >= 1 && Math.abs(rows - (15 * packs) / most) <= 0.5, `${packs}: ${rows}`);
  }
  assert.ok(existsSync(new URL('../public/images/casos/paquetes.webp', import.meta.url)));
  assert.match(read('src/styles/featured-cases.css'), /\.ab-cases-bars>div::before\{[^}]*height:calc\(var\(--box\) \* \.72 \* var\(--rows\)\)/);
});

test('the figure that counts up is painted apart: the real one never changes in the page', () => {
  const engine = read('src/lib/case-diorama.ts');
  assert.match(engine, /cifra\.dataset\.figure = /);
  assert.doesNotMatch(engine, /cifra\.(textContent|innerHTML|innerText) ?=/);
  assert.match(read('src/styles/featured-cases.css'), /dd\[data-figure\]::after\{content:attr\(data-figure\) attr\(data-unit\)/);
  // la unidad va aparte para poder quitarla de la vista en teléfonos sin quitarla de la página
  for (const node of all(section, (item) => attr(item, 'data-unit') !== undefined)) assert.ok(raw(node).endsWith(attr(node, 'data-unit')), text(node));
});

test('thousands always carry their dot, whatever builds or opens the page', () => {
  for (const [amount, written] of [[600, '600'], [1080, '1.080'], [5904.74, '5.904,74'], [788.6, '788,60'], [27778.49, '27.778,49'], [1234567, '1.234.567']]) assert.equal(spanishNumber(amount), written);
  assert.equal(euros(600, 2), '600,00\u00a0€');
  for (const path of ['src/data/home-cases.ts', 'src/lib/case-diorama.ts', 'src/components/CaseSummary.astro', 'src/components/CaseSalesChart.astro']) assert.doesNotMatch(read(path), /Intl\.NumberFormat|toLocaleString/, path);
});
