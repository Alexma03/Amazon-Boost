import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { footerColumns } from '../src/data/footer-links.ts';
import { indexablePaths, isIndexablePath, pendingReleasePaths } from '../src/data/site-index.ts';
import { guides } from '../src/data/guides.ts';
import { allBlogPosts } from '../src/data/blog/index.ts';
import { featuredCaseStudies, casePath } from '../src/data/case-studies/catalogue.ts';
import { legalPagePaths } from '../src/data/legal-status.ts';

const { parse } = createRequire(import.meta.resolve('astro'))('parse5');
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const all = (node, predicate) => [...(predicate(node) ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => all(child, predicate))];
const attr = (node, name) => node.attrs?.find((item) => item.name === name)?.value;
const text = (node) => node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join('');
const links = footerColumns.flat().flatMap((group) => group.links);
const footerOf = (page) => all(parse(read('dist' + page + 'index.html')), (node) => node.tagName === 'footer' && /\bab-footer\b/.test(attr(node, 'class') ?? ''))[0];

test('the footer links every public page once, with guides, articles and cases behind their index', () => {
  const behindIndex = new Set([...guides.map((guide) => guide.path).filter((path) => path.startsWith('/guias/')), ...allBlogPosts.map((post) => `/blog/${post.slug}/`), ...featuredCaseStudies.map(casePath), '/']);
  const expected = [...indexablePaths.filter((path) => !behindIndex.has(path)), ...legalPagePaths].sort();
  assert.deepEqual(links.map(([, href]) => href).sort(), expected);
});

test('footer links lead to built, published pages', () => {
  for (const [label, href] of links) {
    assert.ok(label.trim(), href);
    assert.ok(existsSync(new URL('../dist' + href + 'index.html', import.meta.url)), href);
    assert.ok(isIndexablePath(href) || legalPagePaths.includes(href), href);
    assert.ok(!pendingReleasePaths.includes(href), href);
  }
});

test('the served footer shows all the links without JavaScript and keeps decoration out of its text', () => {
  for (const page of ['/', '/sobre-nosotros/']) { // las páginas que ya llevan el pie nuevo
    const footer = footerOf(page);
    const groups = all(footer, (node) => node.tagName === 'details');
    assert.equal(groups.length, footerColumns.flat().length, page);
    for (const group of groups) assert.notEqual(attr(group, 'open'), undefined, page);
    const hrefs = all(footer, (node) => node.tagName === 'a').map((node) => attr(node, 'href'));
    for (const [, href] of links) assert.ok(hrefs.includes(href), `${page} ${href}`);
    for (const node of all(footer, (item) => attr(item, 'aria-hidden') === 'true')) assert.equal(text(node).trim(), '', page);
    assert.match(text(footer), /agencia independiente, no afiliada ni respaldada por Amazon/);
  }
  const current = all(footerOf('/sobre-nosotros/'), (node) => attr(node, 'aria-current') === 'page');
  assert.deepEqual(current.map((node) => attr(node, 'href')), ['/sobre-nosotros/']);
});
