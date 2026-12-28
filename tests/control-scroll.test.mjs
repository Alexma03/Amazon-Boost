import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/control-scroll.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { advance } = await import(`data:text/javascript,${encodeURIComponent(outputText)}`);

test('a gesture moves half as far inside the header and the full distance after it', () => {
  assert.equal(advance(0, 100, 800), 50);
  assert.equal(advance(300, -100, 800), 250);
  assert.equal(advance(900, 100, 800), 1000);
  assert.equal(advance(1000, -100, 800), 900);
});

test('the speed changes exactly at the edge, in both directions', () => {
  assert.equal(advance(750, 200, 800), 900);
  assert.equal(advance(900, -200, 800), 750);
});

test('the home holds the scroll for five seconds on computers only, never on a section link or with reduced motion', () => {
  const home = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(home, /5000 - performance\.now\(\)/);
  assert.match(home, /location\.hash \|\| left <= 0/);
  assert.match(home, /back_forward/);
  assert.match(home, /!matchMedia\('\(min-width: 1001px\) and \(hover: hover\) and \(pointer: fine\) and \(prefers-reduced-motion: no-preference\)'\)/);
  assert.doesNotMatch(source, /touchmove/);
});
