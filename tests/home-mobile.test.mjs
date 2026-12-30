import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { diagnosticSignals } from '../src/data/home-signals.ts';
import { swipeTrack } from '../src/lib/swipe-track.ts';

const { parse } = createRequire(import.meta.resolve('astro'))('parse5');
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const attr = (node, key) => node.attrs?.find((item) => item.name === key)?.value;
const hasClass = (node, name) => (attr(node, 'class') ?? '').split(/\s+/).includes(name);
const all = (node, check) => [...(check(node) ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => all(child, check))];
const text = (node) => (node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join('')).replaceAll('\u00a0', ' ').replace(/\s+/g, ' ');
const home = parse(read('dist/index.html'));
const section = (id) => all(home, (node) => node.tagName === 'section' && attr(node, 'id') === id)[0];

test('the services are written once: the mobile mechanism uses the same list as the desktop', () => {
  const services = section('services');
  const rows = all(services, (node) => hasClass(node, 'ab-service-row'));
  assert.equal(rows.length, 7);
  assert.equal(all(services, (node) => node.tagName === 'h3').length, 8, 'siete servicios y la pregunta');
  for (const row of rows) assert.match(attr(row, 'href'), /^\/servicios\/[a-z-]+\/$/);
  assert.equal(text(services).split('Amznboost ofrece siete servicios').length, 2, 'la respuesta larga sale una sola vez');
});

test('every gear has its own clip, named after the verb of its service', () => {
  const gears = all(home, (node) => attr(node, 'data-gears') !== undefined)[0];
  const verbs = all(gears, (node) => hasClass(node, 'ab-service-step')).map((node) => text(node).trim().toLowerCase());
  assert.deepEqual(attr(gears, 'data-clips').split(' '), verbs);
  for (const verb of verbs) for (const type of ['mp4', 'webp']) assert.ok(existsSync(new URL(`../public/videos/servicios/${verb}.${type}`, import.meta.url)), `${verb}.${type}`);
  for (let photo = 0; photo < 6; photo++) for (const part of ['pieza', 'rueda']) assert.ok(existsSync(new URL(`../public/images/servicios/${part}-${photo}.webp`, import.meta.url)));
});

test('the four diagnostic areas can be read in the HTML without running the 3D stage', () => {
  const stage = all(section('diagnostico'), (node) => attr(node, 'data-stage') !== undefined)[0];
  const panels = all(stage, (node) => attr(node, 'data-panel') !== undefined);
  assert.equal(panels.length, 4);
  Object.values(diagnosticSignals).forEach((signal, index) => {
    assert.ok(text(panels[index]).includes(signal.title), signal.title);
    assert.ok(text(panels[index]).includes(signal.text), signal.label);
    assert.equal(attr(all(panels[index], (node) => node.tagName === 'a')[0], 'href'), '#auditoria');
  });
  // sin 3D se copian los dibujos publicados: tienen que estar los cuatro
  const scenes = all(section('diagnostico'), (node) => attr(node, 'data-diagnostic-scene') !== undefined);
  assert.deepEqual(scenes.map((node) => attr(node, 'data-diagnostic-scene')), Object.keys(diagnosticSignals));
});

test('each screen downloads only its own version, and the 3D waits until it is needed', () => {
  const page = read('src/components/HomeRedesign.astro');
  assert.match(page, /if \(media\.matches\) void mount\(media\)/);
  assert.match(page, /mountOn\("\(max-width: 760px\)", [^\n]*import\("\.\.\/lib\/home-mobile"\)/);
  assert.match(page, /mountOn\("\(min-width: 1024px\)", [^\n]*import\("\.\.\/lib\/home-desktop"\)/);
  assert.doesNotMatch(page, /^\s*import .*home-(mobile|desktop)"/m);
  const stages = read('src/lib/mobile-stages.ts');
  for (const engine of ['diagnostic-diorama', 'case-diorama']) assert.ok(stages.includes(`import('./${engine}')`), engine);
  assert.match(stages, /if \(quiet \|\| !\('WebGL2RenderingContext' in window\)\) \{ still\(quiet\); return; \}/);
  assert.match(stages, /prefers-reduced-motion: reduce/);
  assert.match(stages, /load\(\)\.catch\(\(\) => still\(\)\)/);
  assert.doesNotMatch(stages, /from '(three|\.\/(diagnostic|case)-diorama)'/);
  assert.doesNotMatch(read('dist/index.html'), /(diagnostic|case)-diorama|pruebas-movil/);
});

test('the swipe track keeps tabs, arrows and count in step with the panel in front', () => {
  const kept = { matchMedia: globalThis.matchMedia, ResizeObserver: globalThis.ResizeObserver, requestAnimationFrame: globalThis.requestAnimationFrame };
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.ResizeObserver = class { constructor(callback) { this.callback = callback; } observe() { this.callback(); } };
  globalThis.requestAnimationFrame = (callback) => { callback(); return 0; };
  try {
    const element = (extra = {}) => {
      const listeners = {}, classes = new Set(), attributes = {};
      return { dataset: {}, classes, attributes, classList: { add: (name) => classes.add(name), toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)) }, setAttribute: (key, value) => { attributes[key] = value; }, addEventListener: (type, callback) => { listeners[type] = callback; }, emit: (type) => listeners[type]?.(), ...extra };
    };
    const panels = [0, 1, 2].map((index) => element({ offsetLeft: index * 300 }));
    const track = element({ scrollLeft: 0, scrollWidth: 960, clientWidth: 360, querySelectorAll: () => panels, scrollTo({ left }) { this.scrollLeft = Math.min(left, 600); this.emit('scroll'); } });
    const tabs = [0, 1, 2].map((go) => element({ dataset: { go: String(go) } }));
    const [back, next] = ['-1', '1'].map((step) => element({ dataset: { step } }));
    const count = element();
    const root = element({ querySelector: (query) => ({ '[data-track]': track, '[data-count]': count })[query], querySelectorAll: (query) => ({ '[data-go]': tabs, '[data-step]': [back, next] })[query] });
    const state = () => [panels.findIndex((panel) => panel.classes.has('is-current')), tabs.map((tab) => tab.attributes['aria-pressed']).indexOf('true'), back.disabled, next.disabled, count.textContent];

    const { go } = swipeTrack(root);
    assert.deepEqual(state(), [0, 0, true, false, '1 / 3']);
    track.scrollLeft = 290; track.emit('scroll');
    assert.deepEqual(state(), [1, 1, false, false, '2 / 3']);
    next.emit('click');
    assert.deepEqual(state(), [2, 2, false, true, '3 / 3']);
    tabs[0].emit('click');
    assert.deepEqual(state(), [0, 0, true, false, '1 / 3']);
    go(9);
    assert.deepEqual(state(), [2, 2, false, true, '3 / 3'], 'no se pasa del último');
    assert.ok(root.classes.has('is-track'));
  } finally { Object.assign(globalThis, kept); }
});
