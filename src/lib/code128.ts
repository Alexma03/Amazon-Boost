// Code 128 (set B): the symbology Amazon uses on its own product labels. Every strip on the site is a
// real, scannable code. Shared by the server render (SVG) and the browser (canvas).
const PATTERNS = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
const START_B = 104;
const STOP = 106;
/** Light margin each side, in modules: without it readers do not find the code. */
export const QUIET = 10;

export interface LightBar { x: number; w: number }

/** Alternating dark and light widths in modules, starting and ending with a dark bar. */
export function encode(text: string): number[] {
  const values = [...text].map((char) => {
    const value = char.charCodeAt(0) - 32;
    if (value < 0 || value > 94) throw new Error(`Code 128 B cannot encode "${char}"`);
    return value;
  });
  const checksum = values.reduce((sum, value, index) => sum + value * (index + 1), START_B) % 103;
  return [START_B, ...values, checksum, STOP].flatMap((value) => [...PATTERNS[value]].map(Number));
}

/** The light stripes of the code, quiet zones included, as fractions of the total width (0 to 1). */
export function lightBars(text: string): LightBar[] {
  const widths = encode(text);
  const total = widths.reduce((sum, width) => sum + width, 0) + QUIET * 2;
  const bars: LightBar[] = [{ x: 0, w: QUIET / total }];
  let cursor = QUIET;
  widths.forEach((width, index) => {
    if (index % 2) bars.push({ x: cursor / total, w: width / total });
    cursor += width;
  });
  bars.push({ x: cursor / total, w: QUIET / total });
  return bars;
}

/** A small label as a CSS mask, so many of them cost one image and no markup. */
export function labelMask(text: string): string {
  const path = lightBars(text).map((item) => `M${+(item.x * 100).toFixed(2)} 0h${+(item.w * 100).toFixed(2)}v1h-${+(item.w * 100).toFixed(2)}z`).join('');
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 1' preserveAspectRatio='none' shape-rendering='crispEdges'><path d='${path}'/></svg>`)}")`;
}
