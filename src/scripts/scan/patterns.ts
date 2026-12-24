// What the bars draw while a row is being read. They are drawings, not data: no axis, no figures.
// Every function receives the position of the bar in the chart (0 to 1), its index and how many there are,
// and returns two heights from 0 to 1: the orange part and the grey part behind it.
export type Pattern = (t: number, index: number, count: number) => [orange: number, grey: number];

const noise = (index: number) => { const value = Math.sin(index * 12.9898) * 43758.5453; return value - Math.floor(value); };
const bump = (t: number, centre: number, width: number) => Math.exp(-(((t - centre) / width) ** 2));

export const patterns: Record<string, Pattern> = {
  // Monthly work, one per area
  prioridades: (t) => [t < 0.3 ? 0.96 - t * 0.9 : 0, 0.96 - t * 0.9],
  anuncios: (t, index) => { const spend = 0.25 + noise(index + 3) * 0.7; return [noise(index + 11) > 0.45 ? spend : 0, spend]; },
  fichas: (t) => [0.16 + 0.62 * t ** 1.6, 0.86],
  nuevos: (t, index) => t < 0.68 ? [0, 0.42 + noise(index) * 0.16] : [0.18 + ((t - 0.68) / 0.32) * 0.78, 0],
  stock: (t) => { const cycle = (t * 3) % 1; return [0.92 - cycle * 0.66, 0]; },
  incidencias: (t, index, count) => index === Math.round(count * 0.62) ? [0, 0.18] : [0.62, 0],
  europa: (t) => { const market = Math.min(3, Math.floor(t * 4)); const inside = (t * 4) % 1; return inside > 0.8 ? [0, 0] : [[0.94, 0.62, 0.48, 0.3][market] * (1 - inside * 0.12), 0]; },
  seguimiento: (t) => [bump(t, 0.24, 0.02) > 0.3 || bump(t, 0.72, 0.02) > 0.3 ? 0.92 : 0, 0.12],
  // What an Amazon Ads audit looks at
  estructura: (t) => [bump(t, 0.36, 0.2) * 0.86, bump(t, 0.6, 0.22) * 0.96],
  terminos: (t, index) => { const spend = 0.95 - t * 0.7 + noise(index + 2) * 0.1; return [noise(index + 17) > 0.5 ? spend : 0, spend]; },
  negativas: (t, index) => { const spend = 0.95 - t * 0.7 + noise(index + 2) * 0.1; return noise(index + 17) > 0.5 ? [spend, 0] : [0, 0.05]; },
  pujas: (t) => [0.14 + 0.72 * t, 0.94 - 0.62 * t],
  presupuesto: (t, index) => { const spend = 0.2 + noise(index + 23) * 0.72; return [Math.min(spend, 0.52), spend > 0.52 ? spend : 0]; },
  // Where the margin leaks
  publicidad: (t) => [0.6 - 0.42 * t, 0.62 + 0.3 * t],
  descuentos: (t, index) => { const peak = bump(t, 0.2, 0.05) + bump(t, 0.52, 0.05) + bump(t, 0.84, 0.05); return [0.14 + noise(index) * 0.04, 0.2 + peak * 0.76]; },
  devoluciones: (t, index) => { const gross = 0.72 + noise(index + 7) * 0.22; return [gross * 0.62, gross]; },
  tarifas: (t) => t < 0.24 ? [0.94, 0] : t < 0.49 ? [0.72, 0.94] : t < 0.74 ? [0.5, 0.72] : [0.36, 0.5],
  inventario: (t) => [0.9 * (1 - t) ** 3 + 0.03, 0.9 - 0.12 * t],
  mezcla: (t) => [0.5 - 0.38 * t, 0.22 + 0.74 * t],
  // Symptoms of a stalled brand
  conversion: (t, index) => { const visits = 0.72 + noise(index) * 0.24; return [visits * 0.09, visits]; },
  invisible: (t, index) => { const visits = 0.1 + noise(index + 5) * 0.09; return [visits * 0.45, visits]; },
  margen: (t) => [0.24 - 0.16 * t, 0.26 + 0.7 * t],
  rotura: (t, index) => t < 0.46 ? [0.66 + noise(index) * 0.26, 0] : t < 0.72 ? [0.02, 0] : [0.1 + (t - 0.72) * 1.1, 0],
  techo: (t) => [Math.min(0.78, 0.14 + t * 1.9), t > 0.33 ? 0.78 : 0],
  dependencia: (t, index) => Math.abs(t - 0.3) < 0.045 ? [0.98, 0] : [0.07 + noise(index) * 0.06, 0],
};

/** Two blocks drawn to scale: the first is `ratio` times the height of the second. */
export const compare = (ratio: number): Pattern => (t) => t < 0.38 ? [ratio, 0] : t > 0.5 ? [1, 0] : [0, 0];
export { bump, noise };
