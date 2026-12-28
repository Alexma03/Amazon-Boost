import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(read('src/lib/hover-intent.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });

// Página mínima con reloj propio: dos filas, ratón y scroll.
function page() {
  let clock = 0, id = 0; const timers = new Map(), onScroll = [], onList = {};
  class Element { constructor() { this.on = new Set(); this.classList = { add: (name) => this.on.add(name), remove: (name) => this.on.delete(name) }; } closest() { return this; } }
  const box = { exports: {}, scrollY: 0, Element, performance: { now: () => clock }, clearTimeout: (key) => timers.delete(key), addEventListener: (type, fn) => type === 'scroll' && onScroll.push(fn) };
  box.window = { setTimeout: (fn, wait) => { timers.set(++id, [clock + wait, fn]); return id; } };
  vm.runInNewContext(outputText, box);
  const rows = [new Element(), new Element()];
  box.exports.hoverIntent({ addEventListener: (type, fn) => { onList[type] = fn; } }, '.row');
  return {
    rows, wait: box.exports.HOVER_WAIT,
    over: (row, pointerType = 'mouse') => onList.pointerover({ pointerType, target: row }), leave: () => onList.pointerleave(),
    scroll: (by) => { box.scrollY += by; onScroll.forEach((fn) => fn()); },
    pass: (ms) => { for (let i = 0; i < ms; i++) { clock++; for (const [key, [at, fn]] of [...timers]) if (at <= clock) { timers.delete(key); fn(); } } },
    lit: () => rows.map((row) => row.on.has('is-on')),
  };
}

test('a row lights up only after the pointer rests on it, and goes off on leaving', () => {
  const p = page();
  p.over(p.rows[0]); p.pass(p.wait - 10); assert.deepEqual(p.lit(), [false, false]);
  p.pass(20); assert.deepEqual(p.lit(), [true, false]);
  p.over(p.rows[1]); assert.deepEqual(p.lit(), [false, false]);
  p.leave(); p.pass(500); assert.deepEqual(p.lit(), [false, false]);
});

test('nothing lights up while the page is scrolling under the pointer', () => {
  const p = page();
  p.over(p.rows[0]);
  for (let i = 0; i < 40; i++) { p.pass(16); p.scroll(20); assert.deepEqual(p.lit(), [false, false]); }
  p.pass(400); assert.deepEqual(p.lit(), [true, false]);
});

test('touch does not trigger it and the services no longer animate on plain hover', () => {
  const p = page(); p.over(p.rows[0], 'touch'); p.pass(500); assert.deepEqual(p.lit(), [false, false]);
  const css = read('src/styles/home-nuevo.css');
  assert.doesNotMatch(css, /\.ab-service-row:hover/); assert.match(css, /\.ab-service-row:is\([^)]*\.is-on\)::before/);
});
