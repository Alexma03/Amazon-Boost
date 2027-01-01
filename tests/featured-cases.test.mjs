import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homeCases } from '../src/data/home-cases.ts';
import { caseChartSeries, homeShowcase, pharmaCase } from '../src/data/home-showcase.ts';
import { salesCurve } from '../src/lib/sales-curve.ts';
import { euros, spanishNumber } from '../src/lib/spanish-number.ts';
import { casePath, featuredCaseStudies } from '../src/data/case-studies/catalogue.ts';

const { parse } = createRequire(import.meta.resolve('astro'))('parse5');
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const attr = (node, key) => node.attrs?.find((item) => item.name === key)?.value;
const all = (node, check) => [...(check(node) ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => all(child, check))];
const tags = (node, name) => all(node, (item) => item.tagName === name);
const raw = (node) => (node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(raw).join(''));
const plain = (copy) => copy.replaceAll('\u00a0', ' ').replace(/\s+/g, ' ').trim();
const text = (node) => plain(raw(node));
const section = all(parse(read('dist/index.html')), (node) => attr(node, 'id') === 'caso-real')[0];
const articles = all(section, (node) => attr(node, 'data-case') !== undefined);

test('both cases can be read in the HTML, once, without running anything', () => {
  assert.equal(text(tags(section, 'h2')[0]), 'Casos de éxito');
  assert.equal(articles.length, homeCases.length);
  homeCases.forEach((item, index) => {
    const article = articles[index], copy = text(article);
    assert.equal(attr(article, 'id'), item.id);
    assert.equal(text(tags(article, 'h3')[0]), plain(item.title));
    assert.equal(text(section).split(plain(item.title)).length, 2, 'una sola vez');
    for (const piece of [item.text, item.chart.title, item.chart.source, ...(item.changes ?? []).flatMap((change) => [change.title, change.text])]) assert.ok(copy.includes(plain(piece)), piece);
    const metrics = tags(article, 'dl')[0];
    assert.deepEqual(tags(metrics, 'dt').map(text), item.metrics.map((metric) => metric.label));
    assert.deepEqual(tags(metrics, 'dd').map(text), item.metrics.map((metric) => plain([metric.value, metric.until].filter(Boolean).join(' a '))));
  });
  assert.deepEqual(all(section, (node) => attr(node, 'data-go') !== undefined).map(text), homeCases.map((item) => item.tab));
});

test('every chart carries its months and its figures in a table, and they are the published ones', () => {
  for (const [index, series] of [caseChartSeries.organic, caseChartSeries.pharma].entries()) {
    const rows = tags(tags(articles[index], 'tbody')[0], 'tr').map((row) => [text(tags(row, 'th')[0]), text(tags(row, 'td')[0])]);
    assert.deepEqual(rows, series.labels.map((label, month) => [label, plain(euros(series.values[month]))]));
    const chart = all(articles[index], (node) => attr(node, 'data-chart') !== undefined)[0];
    assert.deepEqual(JSON.parse(attr(chart, 'data-values')), [...series.values]);
    // la cifra grande y el punto están en el mes más alto antes de que se mueva nada
    const best = Math.max(...series.values);
    assert.equal(text(all(chart, (node) => attr(node, 'data-reading') !== undefined)[0]), plain(euros(best)));
    assert.equal(series.values[Number(attr(chart, 'data-peak'))], best);
    assert.ok(best < Number(attr(chart, 'data-top')));
  }
  assert.match(homeCases[0].chart.source, /valores aproximados/);
  assert.equal(homeCases[0].metrics[0].value, homeShowcase.featuredCase.metrics[0].value);
  assert.equal(plain(homeCases[1].title), 'De 2.537,70 € a 27.778,49 €');
  for (const item of homeCases) assert.equal(item.title.split(item.figure).length, 2, item.figure);
  assert.deepEqual([homeCases[1].metrics[1].value, homeCases[1].metrics[1].until], [pharmaCase.previousUnits, pharmaCase.currentUnits].map((units) => spanishNumber(units)));
  assert.equal(((pharmaCase.currentSales / pharmaCase.previousSales - 1) * 100).toFixed(1), '994.6');
});

test('the curve goes through every month and never rises above or falls below its neighbours', () => {
  for (const { values } of [caseChartSeries.organic, caseChartSeries.pharma]) {
    const { line, points } = salesCurve(values, 6600);
    points.forEach(({ y }, month) => assert.ok(Math.abs(6600 * (1 - y / 400) - values[month]) < 1, `mes ${month}`));
    const parts = line.split('C').slice(1).map((part) => part.trim().split(/[\s,]+/).map(Number));
    assert.equal(parts.length, values.length - 1);
    parts.forEach(([, first, , second], month) => {
      const [low, high] = [points[month].y, points[month + 1].y].sort((a, b) => a - b);
      for (const y of [first, second]) assert.ok(y >= low - .5 && y <= high + .5, `tramo ${month}`);
    });
  }
});

test('each case leads to its own page, and neither the text nor the photo names a brand', () => {
  assert.deepEqual(articles.map((article) => attr(tags(article, 'a')[0], 'href')), featuredCaseStudies.map(casePath));
  assert.match(text(articles[1]), /Identidad de la marca reservada/);
  // en la foto publicada antes se leían marcas ajenas en los envases: en la portada va la retocada
  assert.deepEqual(tags(section, 'img').map((image) => attr(image, 'src')), ['/images/caso-exito-canastilla.webp']);
  assert.ok(existsSync(new URL('../public/images/caso-exito-canastilla.webp', import.meta.url)));
});

test('one case at a time only when there is JavaScript, and it is decided before painting', () => {
  assert.doesNotMatch(attr(section, 'class'), /is-ready/);
  assert.match(read('dist/index.html'), /<script>[^<]*document\.getElementById\("caso-real"\)\.classList\.add\("is-ready"\)/);
  const styles = read('src/styles/featured-cases.css');
  for (const rule of styles.match(/[^{}]*\{[^{}]*visibility:hidden/g)) assert.match(rule, /\.is-ready/);
});

test('thousands always carry their dot, whatever builds or opens the page', () => {
  for (const [amount, written] of [[600, '600'], [1080, '1.080'], [5904.74, '5.904,74'], [788.6, '788,60'], [27778.49, '27.778,49'], [1234567, '1.234.567']]) assert.equal(spanishNumber(amount), written);
  assert.equal(euros(600, 2), '600,00\u00a0€');
  for (const path of ['src/data/home-cases.ts', 'src/lib/case-charts.ts', 'src/components/FeaturedCases.astro', 'src/components/CaseSummary.astro', 'src/components/CaseSalesChart.astro']) assert.doesNotMatch(read(path), /Intl\.NumberFormat|toLocaleString/, path);
});
