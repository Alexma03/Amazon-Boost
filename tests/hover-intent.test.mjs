import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(read('src/lib/hover-intent.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });

// Página mínima con reloj propio: dos pestañas, ratón y scroll. `rested` guarda en cuáles se ha parado el ratón.
function page() {
  let clock = 0, id = 0; const timers = new Map(), onScroll = [], onList = {};
  class Element { closest() { return this; } }
  const box = { exports: {}, scrollY: 0, Element, performance: { now: () => clock }, clearTimeout: (key) => timers.delete(key), addEventListener: (type, fn) => type === 'scroll' && onScroll.push(fn) };
  box.window = { setTimeout: (fn, wait) => { timers.set(++id, [clock + wait, fn]); return id; } };
  vm.runInNewContext(outputText, box);
  const tabs = [new Element(), new Element()], rested = [];
  box.exports.hoverIntent({ addEventListener: (type, fn) => { onList[type] = fn; } }, '.tab', (tab) => rested.push(tabs.indexOf(tab)));
  return {
    tabs, rested, wait: box.exports.HOVER_WAIT,
    over: (tab, pointerType = 'mouse') => onList.pointerover({ pointerType, target: tab }), leave: () => onList.pointerleave(),
    scroll: (by) => { box.scrollY += by; onScroll.forEach((fn) => fn()); },
    pass: (ms) => { for (let i = 0; i < ms; i++) { clock++; for (const [key, [at, fn]] of [...timers]) if (at <= clock) { timers.delete(key); fn(); } } },
  };
}

test('it only counts when the pointer rests, and once', () => {
  const p = page();
  p.over(p.tabs[0]); p.pass(p.wait - 10); assert.deepEqual(p.rested, []);
  p.pass(20); assert.deepEqual(p.rested, [0]);
  p.pass(900); assert.deepEqual(p.rested, [0]);
  p.over(p.tabs[1]); p.pass(p.wait - 10); p.leave(); p.pass(500); assert.deepEqual(p.rested, [0], 'pasar de largo no cuenta');
});

test('nothing happens while the page is scrolling under the pointer', () => {
  const p = page();
  p.over(p.tabs[0]);
  for (let i = 0; i < 40; i++) { p.pass(16); p.scroll(20); assert.deepEqual(p.rested, []); }
  p.pass(400); assert.deepEqual(p.rested, [0]);
});

test('touch does not trigger it, and the services change through it', () => {
  const p = page(); p.over(p.tabs[0], 'touch'); p.pass(500); assert.deepEqual(p.rested, []);
  assert.match(read('src/lib/service-picker.ts'), /hoverIntent\(list, '\[data-go\]', \(tab\) => go\(/);
  assert.doesNotMatch(read('src/lib/service-picker.ts'), /mouseenter|mouseover/);
});
