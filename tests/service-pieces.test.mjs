import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { servicePicker } from '../src/lib/service-picker.ts';
import { construir, N } from '../src/lib/word-pieces.ts';

const { parse } = createRequire(import.meta.resolve('astro'))('parse5');
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const attr = (node, key) => node.attrs?.find((item) => item.name === key)?.value;
const hasClass = (node, name) => (attr(node, 'class') ?? '').split(/\s+/).includes(name);
const all = (node, check) => [...(check(node) ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => all(child, check))];
const text = (node) => (node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join('')).replaceAll('\u00a0', ' ').replace(/\s+/g, ' ').trim();
const words = JSON.parse(read('src/data/service-words.json'));
const services = all(parse(read('dist/index.html')), (node) => node.tagName === 'section' && attr(node, 'id') === 'services')[0];
const articles = all(services, (node) => attr(node, 'data-service') !== undefined);

test('the seven services are in the HTML once, each with its verb, its text and a link that names it', () => {
  assert.equal(articles.length, 7);
  assert.equal(all(services, (node) => node.tagName === 'h3').length, 8, 'siete servicios y la pregunta');
  assert.equal(text(services).split('Amznboost ofrece siete servicios').length, 2, 'la respuesta larga sale una sola vez');
  const verbs = articles.map((node) => text(all(node, (item) => attr(item, 'data-word') !== undefined)[0]));
  assert.deepEqual(all(services, (node) => attr(node, 'data-go') !== undefined).map(text), verbs, 'cada pestaña, su verbo');
  for (const article of articles) {
    const [name] = all(article, (node) => node.tagName === 'h3').map(text), [copy] = all(article, (node) => node.tagName === 'p').map(text), [link] = all(article, (node) => node.tagName === 'a');
    assert.ok(copy.length > 40, name);
    assert.match(attr(link, 'href'), /^\/servicios\/[a-z-]+\/$/);
    assert.equal(text(link), `Ver servicio: ${name}`);
  }
});

test('the page places each verb with the measures of its pieces', () => {
  for (const article of articles) {
    const verb = text(all(article, (item) => attr(item, 'data-word') !== undefined)[0]);
    assert.ok(words[verb], `faltan las piezas de «${verb}»: scripts/cut-service-words.py`);
    assert.equal(attr(article, 'style'), `--w:${words[verb].w / 1000};--b:${words[verb].b / 1000}`);
  }
  assert.equal(Object.keys(words).length, articles.length);
});

test('every verb is cut into the same number of pieces, and they rebuild it whole', () => {
  for (const [verb, word] of Object.entries(words)) {
    const { centros, puntos, indices, sombraPuntos, sombraIndices, ancho } = construir(word);
    assert.equal(centros.length, N, verb);
    centros.forEach(([x, y], i) => assert.ok(x > 0 && x < ancho && y > -.02 && y < .75 && (!i || x >= centros[i - 1][0] - .03), `${verb} ${i}`));
    assert.ok(puntos.every(Number.isFinite) && sombraPuntos.every(Number.isFinite), verb);
    assert.ok(Math.max(...indices) < puntos.length / 9 && Math.max(...sombraIndices) < sombraPuntos.length / 4, verb);

    // la cara de cada pieza, en triángulos, mide lo mismo que su contorno; y de lado a lado, lo que dice «w»
    const area = new Array(N).fill(0), outline = word.p.map((rings) => rings.reduce((sum, ring) => {
      const points = []; for (let j = 0, x = 0, y = 0; j < ring.length; j += 2) points.push([(x += ring[j]) / 4000, (y += ring[j + 1]) / 4000]);
      return sum + points.reduce((total, [x, y], j) => { const [u, v] = points[(j + 1) % points.length]; return total + (x * v - u * y) / 2; }, 0);
    }, 0));
    let left = Infinity, right = -Infinity;
    for (let j = 0; j < indices.length; j += 3) {
      const corners = [0, 1, 2].map((c) => puntos.subarray(indices[j + c] * 9, indices[j + c] * 9 + 9));
      if (corners.some((p) => p[5] !== 1)) continue; // solo la cara de delante
      const [[ax, ay], [bx, by], [cx, cy]] = corners;
      area[corners[0][8]] += Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2;
      for (const [x] of corners) { left = Math.min(left, x); right = Math.max(right, x); }
    }
    area.forEach((value, i) => assert.ok(Math.abs(value - outline[i]) < 1e-4 && value > .006, `${verb} ${i}: ${value} ${outline[i]}`));
    assert.ok(Math.abs(left) < .002 && Math.abs(right - ancho) < .002, `${verb}: ${left} – ${right}`);
  }
});

function stage() {
  const element = (extra = {}) => {
    const on = {}, classes = new Set(), attributes = {};
    return { dataset: {}, classes, attributes, style: { setProperty: (key, value) => { attributes[key] = value; } }, classList: { toggle: (name, yes) => (yes ? classes.add(name) : classes.delete(name)) }, setAttribute: (key, value) => { attributes[key] = value; }, contains: () => false, focus() {}, addEventListener: (type, callback) => { (on[type] ??= []).push(callback); }, emit: (type, event = {}) => on[type]?.forEach((callback) => callback({ preventDefault() {}, isPrimary: true, pointerId: 1, ...event })), ...extra };
  };
  const tabs = Array.from({ length: 7 }, () => element()), services = Array.from({ length: 7 }, () => element());
  const [back, next] = ['-1', '1'].map((step) => element({ dataset: { step } })), list = element({ scrollWidth: 100, clientWidth: 100 }), count = element();
  const root = element({ clientWidth: 400, querySelector: (query) => ({ '[data-tabs]': list, '[data-count]': count })[query], querySelectorAll: (query) => ({ '[data-go]': tabs, '[data-service]': services, '[data-step]': [back, next] })[query] });
  return { root, tabs, services, back, next, list, count };
}

test('tabs, arrows, finger and time all change the same service', () => {
  const kept = { matchMedia: globalThis.matchMedia, addEventListener: globalThis.addEventListener };
  Object.assign(globalThis, { matchMedia: () => ({ matches: false }), addEventListener() {}, scrollY: 0 });
  try {
    const { root, tabs, services, back, next, list, count } = stage(), seen = [];
    const picker = servicePicker(root, { every: 8, onChange: (index, direction) => seen.push([index, direction]) });
    const shown = () => [services.findIndex((item) => item.classes.has('is-current')), services.filter((item) => item.classes.has('is-current')).length, tabs.findIndex((tab) => tab.attributes['aria-pressed'] === 'true'), root.attributes['--view'], count.textContent];
    assert.deepEqual(shown(), [0, 1, 0, '0', '1 / 7']);

    for (let i = 0; i < 81; i++) picker.tick(.1);
    assert.deepEqual(shown(), [1, 1, 1, '1', '2 / 7'], 'si nadie toca nada, pasa solo');
    tabs[4].emit('click'); assert.deepEqual(shown(), [4, 1, 4, '4', '5 / 7']);
    for (let i = 0; i < 300; i++) picker.tick(.1);
    assert.equal(picker.index, 4, 'si se elige uno, se queda');
    root.emit('pointerleave', { pointerType: 'mouse' }); for (let i = 0; i < 112; i++) picker.tick(.1);
    assert.equal(picker.index, 5, 'al irse el ratón, vuelve a pasar');
    next.emit('click'); next.emit('click'); assert.equal(picker.index, 0, 'del último al primero');
    back.emit('click'); assert.equal(picker.index, 6);
    list.emit('keydown', { key: 'ArrowLeft' }); assert.equal(picker.index, 5);

    const finger = (moves, end = 'pointerup') => { root.emit('pointerdown', { pointerType: 'touch', clientX: 300 }); moves.forEach((clientX) => root.emit('pointermove', { pointerType: 'touch', clientX })); const drag = picker.drag; root.emit(end, { pointerType: 'touch', clientX: moves.at(-1) }); return drag; };
    assert.equal(finger([280, 220]), -.2); assert.equal(picker.drag, 0); assert.equal(picker.index, 6, 'hacia la izquierda, el siguiente');
    finger([330, 380]); assert.equal(picker.index, 5);
    finger([290, 280]); assert.equal(picker.index, 5, 'un roce no cambia nada');
    finger([200], 'pointercancel'); assert.equal(picker.index, 5, 'ni mover la página');
    assert.deepEqual(seen, [[1, 1], [4, 1], [5, 1], [6, 1], [0, 1], [6, -1], [5, -1], [6, 1], [5, -1]]);
  } finally { Object.assign(globalThis, kept); }
});

test('the scene waits until it is near, and the section never depends on it', () => {
  const component = read('src/components/ServicePieces.astro'), sheet = read('src/styles/service-pieces.css'), engine = read('src/lib/service-pieces.ts');
  assert.doesNotMatch(component, /^\s*import .*service-pieces["']/m);
  assert.match(component, /import\("\.\.\/lib\/service-pieces"\)/);
  assert.match(component, /rootMargin: "900px 0px"/);
  assert.match(component, /catch\(\(\) => \{ if \(!root\.classList\.contains\("is-live"\)\) void plain\(\); \}\)/);
  // sin JavaScript se leen los siete: solo se esconden con la clase que pone el script
  assert.match(component, /classList\.add\("has-pieces"\)/);
  for (const rule of sheet.match(/[^{}]+\{[^{}]*visibility:hidden[^{}]*\}/g)) assert.match(rule, /\.has-pieces /);
  // el verbo de texto solo se apaga cuando la escena ya lo ha pintado, y vuelve si se pierde
  assert.match(sheet, /\.has-pieces \.is-live \.ab-piece-word\{opacity:0\}/);
  assert.match(engine, /webglcontextlost', \(\) => root\.classList\.remove\('is-live'\)/);
  assert.match(engine, /prefers-reduced-motion: reduce/);
  assert.match(sheet, /touch-action:pan-y pinch-zoom/);
});
