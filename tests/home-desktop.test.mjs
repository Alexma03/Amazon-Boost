import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { stageScroll } from '../src/lib/stage-scroll.ts';

const { parse } = createRequire(import.meta.url)('postcss');
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('the desktop version is decided before painting and never without what it needs', () => {
  const html = read('dist/index.html');
  const stage = html.match(/if \((matchMedia\([^{;]*)\) document\.getElementById\("diagnostico"\)\.classList\.add\("has-stage"\)/);
  assert.ok(stage, 'el escenario se decide en la propia página');
  for (const need of ['min-width: 1024px', 'min-height: 540px', 'prefers-reduced-motion: no-preference', 'WebGL2RenderingContext', 'CSS.supports("overflow", "clip")']) assert.ok(stage[1].includes(need), need);
  // los casos llevan escenario solo si lo lleva el diagnóstico, y se decide igual de pronto
  assert.match(html, /<\/section>\s*<script>[^<]*if \(document\.querySelector\("#diagnostico\.has-stage"\)\) document\.getElementById\("caso-real"\)\.classList\.add\("has-stage"\)/);
  // sin JavaScript no hay ninguna de las dos clases: se ven el panel, los casos y las filas sin escenario
  assert.doesNotMatch(html, /class="[^"]*has-(stage|gears)/);
  // sin 3D, tanto si se sabe antes como si falla al montarlo, vuelve lo que hay debajo
  const mount = read('src/lib/home-desktop.ts');
  assert.match(mount, /const drop = \(\) => \{[^}]*section\.classList\.remove\('has-stage'\)/);
  assert.match(mount, /graphics \?\?= hasGraphics\(\)/);
  for (const engine of ['diagnostic-diorama', 'case-diorama']) assert.ok(mount.includes(`import('./${engine}')`), engine);
  assert.match(mount, /if \(able\(\)\) load\([^\n]*\.catch\(drop\);\s*else drop\(\);/);
  assert.match(mount, /const early = \(\) => \{ if \(!able\(\)\) drop\(\); \}/);
  assert.doesNotMatch(mount, /from '(three|\.\/(diagnostic|case)-diorama)'/);
});

test('nothing of the desktop version leaks below 1024 px, and it needs its class', () => {
  const sheet = parse(read('src/styles/home-desktop.css'));
  sheet.each((node) => { if (node.type !== 'comment') assert.match(`${node.name} ${node.params}`, /^media \(min-width:1024px\)/); });
  sheet.walkRules((rule) => rule.selectors.forEach((selector) => assert.match(selector, /^(main$|\.has-(stage|gears)[ .{]?|\.has-(stage|gears)$)/, selector)));
  assert.equal(sheet.nodes.find((node) => node.type === 'atrule').params, '(min-width:1024px) and (min-height:540px)', 'la misma ventana que decide la página');
});

test('scrolling takes the stage through the four areas and every tab goes to its own', () => {
  const kept = {};
  const page = { y: 0, listeners: {} };
  const fake = {
    getComputedStyle: () => ({ top: '64px' }),
    requestAnimationFrame: (callback) => { callback(); return 0; },
    addEventListener: (type, callback) => { page.listeners[type] = callback; },
    scrollTo: ({ top }) => { page.y = top; page.listeners.scroll(); },
  };
  for (const key of Object.keys(fake)) { kept[key] = globalThis[key]; globalThis[key] = fake[key]; }
  Object.defineProperty(globalThis, 'scrollY', { configurable: true, get: () => page.y });
  try {
    const element = (extra = {}) => { const classes = new Set(), attributes = {}, on = {}; return { dataset: {}, classes, attributes, classList: { toggle: (name, yes) => (yes ? classes.add(name) : classes.delete(name)) }, setAttribute: (key, value) => { attributes[key] = value; }, addEventListener: (type, callback) => { on[type] = callback; }, click: () => on.click(), ...extra }; };
    const panels = [0, 1, 2, 3].map(() => element());
    const tabs = [0, 1, 2, 3].map((go) => element({ dataset: { go: String(go) } }));
    const stage = element({ offsetHeight: 756, querySelectorAll: (query) => (query === '[data-go]' ? tabs : panels) });
    const rail = { offsetHeight: 756 + 1100, getBoundingClientRect: () => ({ top: 1300 - page.y }) }; // se fija al bajar 1236 px
    const { position } = stageScroll(rail, stage);
    const shown = () => panels.map((panel, index) => (panel.classes.has('is-current') ? index : '')).join('');

    assert.equal(position(), 0); assert.equal(shown(), '0');
    let before = 0;
    for (let y = 1100; y <= 2500; y += 10) {
      scrollTo({ top: y });
      const now = position();
      assert.ok(now >= before && now <= 3, `${y}: ${before} → ${now}`); // nunca va hacia atrás
      assert.equal(shown(), String(Math.round(now)), `${y}`); // un solo texto, el del área que toca
      before = now;
    }
    assert.equal(before, 3);
    tabs.forEach((tab, index) => {
      tab.click();
      assert.equal(position(), index); assert.equal(shown(), String(index));
      assert.equal(tabs.map((item) => item.attributes['aria-pressed']).indexOf('true'), index);
    });
    // si la ventana se estrecha y el escenario deja de estar fijo, una pestaña no mueve la página
    rail.offsetHeight = 756; const y = page.y;
    tabs[0].click(); assert.equal(page.y, y); assert.equal(shown(), '3');
    // y el 3D sigue teniendo un sitio: sin «top» no hay cuenta que hacer y se queda donde estaba
    globalThis.getComputedStyle = () => ({ top: 'auto' });
    assert.equal(position(), 3);
  } finally { Object.assign(globalThis, kept); delete globalThis.scrollY; }
});
