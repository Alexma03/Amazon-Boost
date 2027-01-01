import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const track = JSON.parse(read('src/components/cabeceras/almacen.json'));
const width = (quad) => Math.hypot((quad[1][0] - quad[0][0]) * 1920, (quad[1][1] - quad[0][1]) * 1080);

test('the laptop turns on soon and the camera only moves forward', () => {
  assert.ok(track.enciende / track.fps <= 1.2, 'enciende');
  assert.ok((track.quads.length - 1) * track.paso >= track.frames - track.paso);
  const steps = track.quads.slice(1).map((quad, i) => width(quad) - width(track.quads[i]));
  assert.ok(steps.every((step) => step > -.05), 'el portátil nunca se aleja');
  // El centro de la pantalla recorre una sola curva: ni sube y baja ni va de lado a lado.
  for (const [axis, size] of [[0, 1920], [1, 1080]]) {
    const centre = track.quads.map((quad) => quad.reduce((sum, point) => sum + point[axis] * size, 0) / 4);
    const turns = centre.slice(1).map((value, i) => value - centre[i]).filter((step) => Math.abs(step) > 1).map(Math.sign);
    assert.equal(new Set(turns).size, 1, `eje ${axis}`);
  }
});

test('the laptop stays back and nothing floats over it', () => {
  const end = track.quads.at(-1);
  assert.ok(width(end) / 1920 < .4, 'el portátil ocupa menos de dos quintas partes del plano');
  assert.ok(Math.max(...end.map(([, y]) => y)) < .75, 'debajo de la pantalla caben el teclado y el cuerpo entero');
  const page = read('dist/index.html');
  assert.doesNotMatch(page, /Buy Box recuperada|Reseña de 5 estrellas|Pedido nuevo|x2-avisos/);
  // Dentro de la pantalla, pocas cosas y grandes: dos cifras como mucho en cada vista.
  const views = read('src/components/cabeceras/Viva.astro').split('data-vista=').slice(1).map((view) => view.split('data-vista=')[0].split('<div class="vv-cursor"')[0]);
  assert.equal(views.length, 3);
  for (const view of views) assert.ok((view.match(/<strong /g) ?? []).length <= 2);
});

test('the clip, its stills and its versions exist, and reduced motion loads no video', () => {
  const header = read('src/components/cabeceras/X2.astro');
  const files = [...header.matchAll(/\/videos\/[\w-]+\.(?:mp4|jpg)/g)].map((match) => match[0]);
  assert.equal(new Set(files).size, 4);
  for (const file of files) assert.ok(existsSync(new URL('../public' + file, import.meta.url)), file);
  assert.match(header, /<video [^>]*preload="none"/); assert.doesNotMatch(header, /<video [^>]*(?:autoplay| src=)/); assert.match(header, /if \(calm\) still\(\);/);
});
