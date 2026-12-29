import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { keepFiguresTogether } from '../src/integrations/cifras-juntas.mjs';

test('figures and their symbol never split between lines, and structured data keeps plain spaces', () => {
  assert.equal(keepFiguresTogether('<title>400 €</title><p>De 600 € a 5.904,74 €, un 18 % más</p><script>"400 €"</script>'), '<title>400 €</title><p>De 600&nbsp;€ a 5.904,74&nbsp;€, un 18&nbsp;% más</p><script>"400 €"</script>');
  for (const file of readdirSync(new URL('../dist/', import.meta.url), { recursive: true }).filter((name) => name.endsWith('.html'))) {
    const html = readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8').replace(/<(script|style|title|textarea)\b[\s\S]*?<\/\1>/gi, '');
    assert.doesNotMatch(html.replace(/<[^>]+>/g, '>'), /\d [€%]/, file);
  }
});
