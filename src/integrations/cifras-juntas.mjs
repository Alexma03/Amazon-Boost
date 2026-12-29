import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

// «5.904,74 €» y «18 %» no se parten entre dos líneas: el espacio pasa a ser fijo, solo en el texto visible.
export const keepFiguresTogether = (html) => html.replace(/(<(script|style|title|textarea)\b[\s\S]*?<\/\2>)|>([^<]+)</gi, (match, skipped, _tag, text) =>
  skipped ? match : `>${text.replace(/(\d) (?=[€%])/g, '$1&nbsp;')}<`);

// `only` limita el arreglo a esos ficheros mientras el resto de páginas no esté aprobado.
export default ({ only } = {}) => ({
  name: 'cifras-juntas',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const root = fileURLToPath(dir);
      const files = only ?? (await readdir(root, { recursive: true })).filter((file) => file.endsWith('.html'));
      await Promise.all(files.map(async (file) => {
        const path = join(root, file); const html = await readFile(path, 'utf8'); const next = keepFiguresTogether(html);
        if (next !== html) await writeFile(path, next);
      }));
    },
  },
});
