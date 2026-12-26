// Turns the site paths and full URLs written in literal copy into links (GEO brief of 20 December 2026):
// internal paths keep their text; external URLs open in a new tab with rel="noopener".
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pattern = /(https:\/\/[^\s,;)]+)|(?<![\w./:-])(\/(?:agencia-amazon|servicios|precios|guias|casos-de-exito|opiniones|sobre-nosotros)(?:\/[a-z0-9-]+)*\/)/g;
export function autolink(text: string) {
  return escape(text).replace(pattern, (match, url: string | undefined, path: string | undefined) => {
    if (url) {
      const tail = url.match(/\.+$/)?.[0] ?? '';
      const href = tail ? url.slice(0, -tail.length) : url;
      return `<a href="${href}" target="_blank" rel="noopener">${href}</a>${tail}`;
    }
    return `<a href="${path}">${path}</a>`;
  });
}
