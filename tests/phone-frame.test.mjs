import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('the phone keeps the real proportions, 71.9 by 150 mm, at every width', () => {
  const css = read('src/styles/phone-form.css');
  assert.match(css, /--mm:calc\(var\(--w\) \/ 71\.9\)/);
  assert.match(css, /min-height:calc\(150 \* var\(--mm\)\)/);
  // Marco igual por los cuatro lados: la pantalla queda en 66,6 x 144,7 mm, la proporción de 1206 x 2622 px.
  const edge = +css.match(/padding:calc\(([\d.]+) \* var\(--mm\)\)/)[1];
  assert.ok(Math.abs((150 - 2 * edge) / (71.9 - 2 * edge) - 2622 / 1206) < .01);
});

test('home and contact share the same frame and its styles live in one file', () => {
  for (const page of ['dist/index.html', 'dist/contacto/index.html']) assert.equal(read(page).match(/class="ab-phone[ "]/g).length, 1, page);
  assert.doesNotMatch(read('src/styles/home-redesign.css'), /\.ab-phone|\.audit-form|\.ab-call-expert/);
});
