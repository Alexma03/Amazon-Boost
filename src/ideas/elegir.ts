// Rama de pruebas: qué servicio está abierto. Pasa solo al siguiente hasta que alguien elige; con el ratón, solo si se detiene encima.
import { HOVER_WAIT, pageRest } from '../lib/hover-intent';

export function elegir(root: HTMLElement, { wide, cada = 5.2, avisar }: { wide: boolean; cada?: number; avisar: (k: number, a: number) => void }) {
  const filas = [...root.querySelectorAll<HTMLElement>('[data-fila]')], cuenta = root.querySelector('[data-cuenta]'), quieta = pageRest();
  let k = 0, reloj = 0, tocado = false, temporizador = 0;
  const poner = (n: number, a = Math.sign(n - k) || 1) => {
    n = (n + filas.length) % filas.length; if (n === k) return;
    k = n; reloj = 0; filas.forEach((f, i) => f.classList.toggle('is-open', i === k)); if (cuenta) cuenta.textContent = `${k + 1} / ${filas.length}`; avisar(k, a);
  };
  if (wide) {
    const lista = root.querySelector<HTMLElement>('[data-lista]')!; let sobre = -1;
    const armar = () => { clearTimeout(temporizador); temporizador = window.setTimeout(() => { if (quieta() < HOVER_WAIT) armar(); else if (sobre >= 0) { tocado = true; root.classList.add('is-picking'); poner(sobre); } }, HOVER_WAIT); };
    // cuenta el ratón que se mueve, no la lista: al abrirse una fila las demás se corren, y eso no elige otra
    let x0 = -9, y0 = -9;
    lista.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'mouse' || Math.hypot(ev.clientX - x0, ev.clientY - y0) < 3) return; x0 = ev.clientX; y0 = ev.clientY; const n = filas.indexOf((ev.target as HTMLElement).closest<HTMLElement>('[data-fila]')!); if (n === sobre) return; sobre = n; clearTimeout(temporizador); if (n >= 0) armar(); });
    lista.addEventListener('pointerleave', () => { sobre = -1; clearTimeout(temporizador); root.classList.remove('is-picking'); tocado = false; reloj = -2; });
    filas.forEach((f, i) => f.addEventListener('focus', () => { if (f.matches(':focus-visible')) { tocado = true; poner(i); } }));
  }
  root.querySelectorAll<HTMLElement>('[data-paso]').forEach((b) => b.addEventListener('click', () => { tocado = true; const a = Number(b.dataset.paso); poner(k + a, a); }));
  return { get k() { return k; }, get tocado() { return tocado; }, filas, poner(n: number, a?: number, mano = false) { if (mano) tocado = true; poner(n, a); }, pasa(dt: number) { if (tocado) return; reloj += dt; if (reloj > cada) poner(k + 1, 1); } };
}
