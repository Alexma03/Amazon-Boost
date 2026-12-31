// Rama de pruebas: qué servicio está delante. Lo deciden las pestañas (al pulsar o al parar el ratón encima), el dedo, las flechas del
// teclado y, si nadie toca nada, el tiempo.
import { HOVER_WAIT, pageRest } from '../lib/hover-intent';

export interface Mando { readonly k: number; readonly tocado: boolean; pasa(dt: number): void; poner(n: number, mano?: boolean): void }

export function mando(root: HTMLElement, { cada = 6.5, avisar }: { cada?: number; avisar: (k: number, sentido: number, desde: number) => void }): Mando {
  const pestanas = [...root.querySelectorAll<HTMLButtonElement>('[data-go]')], fichas = [...root.querySelectorAll<HTMLElement>('[data-fila]')];
  const lista = root.querySelector<HTMLElement>('[data-lista]')!, cuenta = root.querySelector<HTMLElement>('[data-cuenta]'), quieta = pageRest(), total = fichas.length;
  let k = 0, reloj = 0, tocado = false, espera = 0, sobre = -1;
  const poner = (n: number, mano = false) => {
    if (mano) tocado = true;
    n = (n + total) % total;
    if (n === k) return;
    const desde = k, sentido = Math.sign(n - k) * (Math.abs(n - k) > total / 2 ? -1 : 1);
    k = n; reloj = 0; pinta();
    avisar(k, sentido, desde);
  };
  const pinta = () => {
    root.style.setProperty('--view', String(k));
    fichas.forEach((f, i) => { f.classList.toggle('is-open', i === k); f.classList.toggle('is-past', i < k); });
    pestanas.forEach((p, i) => p.setAttribute('aria-pressed', String(i === k)));
    if (cuenta) cuenta.textContent = `${k + 1} / ${total}`;
    if (lista.scrollWidth > lista.clientWidth + 4) { const p = pestanas[k]; lista.scrollTo({ left: p.offsetLeft - (lista.clientWidth - p.offsetWidth) / 2, behavior: 'smooth' }); }
  };
  pinta();
  pestanas.forEach((p, i) => p.addEventListener('click', () => poner(i, true)));
  root.querySelectorAll<HTMLElement>('[data-paso]').forEach((b) => b.addEventListener('click', () => poner(k + Number(b.dataset.paso), true)));
  lista.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); poner(k + d, true); pestanas[k].focus(); });
  // con el ratón, solo si se detiene: pasar de largo no va cambiando de servicio
  const armar = () => { clearTimeout(espera); espera = window.setTimeout(() => { if (quieta() < HOVER_WAIT) armar(); else if (sobre >= 0) poner(sobre, true); }, HOVER_WAIT); };
  lista.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const n = pestanas.indexOf((e.target as HTMLElement).closest<HTMLButtonElement>('[data-go]')!); if (n === sobre) return; sobre = n; clearTimeout(espera); if (n >= 0) armar(); });
  lista.addEventListener('pointerleave', () => { sobre = -1; clearTimeout(espera); });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { tocado = false; reloj = -3; } });
  // con el dedo, de lado; hacia arriba y hacia abajo se mueve la página
  let x0 = 0, y0 = 0, dedo = false;
  root.addEventListener('touchstart', (e) => { dedo = e.touches.length === 1 && !lista.contains(e.target as Node); x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  root.addEventListener('touchend', (e) => { if (!dedo) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) poner(k - Math.sign(dx), true); }, { passive: true });
  return { get k() { return k; }, get tocado() { return tocado; }, poner, pasa(dt) { if (tocado) return; reloj += dt; if (reloj > cada) poner(k + 1); } };
}
