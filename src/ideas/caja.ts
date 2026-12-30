// Idea «La caja»: una sola caja, enorme. Se abre, sale la luz y, de dentro, sube una pantalla con el vídeo del servicio elegido.
import { pauseButton } from '../lib/pause-button';
import { bucle, frena, limite, muySuave, suave } from './comun';
import { cajaKit } from './caja-kit';
import { elegir } from './elegir';
import type { Mando } from './ideas';

export async function caja(root: HTMLElement, { wide, quiet }: Mando) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, ctx = lienzo.getContext('2d')!;
  let pedir = () => {};
  const kit = await cajaKit(root, () => pedir());
  let ancho = 0, alto = 0, dpr = 1, frente = 0, x = 0, suelo = 0;
  let abierta = quiet ? 1 : 0, hora = 0, pausado = false, espera = 0.5, k = 0, sube = quiet ? 1 : 0, viene = -1, px = 0, qx = 0;
  const elige = elegir(root, { wide, avisar: () => pedir() });

  const medir = () => {
    const c = lienzo.getBoundingClientRect(); if (!c.width) return;
    ancho = c.width; alto = c.height; dpr = Math.min(2, devicePixelRatio || 1); lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(alto * dpr);
    // la caja ocupa lo que cabe: abierta mide 1,95 frentes de ancho, y encima va la pantalla
    frente = Math.min(ancho / (wide ? 1.86 : 1.62), alto / 1.86); x = ancho * (wide ? 0.51 : 0.5); suelo = alto - frente * 0.17;
    pedir();
  };
  const pintar = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, ancho, alto);
    const luz = suave(abierta * 2.4), tono = kit.tonos[k];
    // luz en la pared del fondo
    const c = ctx.createRadialGradient(x, suelo - frente * 1.15, 0, x, suelo - frente * 1.15, frente * 1.35); c.addColorStop(0, `rgba(255,170,90,${0.16 * luz})`); c.addColorStop(0.5, `rgba(255,150,60,${0.05 * luz})`); c.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = c; ctx.fillRect(0, 0, ancho, alto);
    kit.reflejo(ctx, x, suelo, frente, abierta);
    const m = kit.caja(ctx, x, suelo, frente, abierta);
    kit.haz(ctx, x, m.boca, frente, alto * 0.95, luz * 0.95, tono, hora);
    const vaiven = Math.sin(hora * 0.8) * frente * 0.006 * suave(sube * 2 - 1);
    kit.placa(ctx, k, x + qx * frente * 0.02, m.boca, frente, sube, { vaiven, giro: qx * 0.022, ancho: wide ? 1.3 : 1.42 });
    kit.polvo(ctx, x, m.boca, frente, alto * 0.86, hora, luz * 0.85, wide ? 46 : 26);
    // el frente de la caja tapa lo que aún no ha salido
    ctx.globalCompositeOperation = 'source-over';
  };
  pedir = bucle(lienzo, (dt, { visible }) => {
    const marcha = visible && !pausado; if (marcha) hora += dt;
    if (marcha && espera > 0) espera -= dt;
    if (espera <= 0 && !quiet) {
      if (abierta < 1) abierta = Math.min(1, abierta + dt / 1.05);
      if (elige.k !== k && viene < 0) viene = 0;
      if (viene >= 0) { // baja la que estaba, y sube la nueva
        viene += dt; sube = 1 - muySuave(viene / 0.42);
        if (viene >= 0.42) { k = elige.k; viene = -1; sube = 0; kit.clips[k].desdeElPrincipio(); kit.mirar(k); }
      } else if (abierta > 0.52 && sube < 1) sube = Math.min(1, sube + dt / 1.25);
      if (visible && sube === 1) elige.pasa(marcha ? dt : 0);
    } else if (quiet && elige.k !== k) k = elige.k;
    qx += (px - qx) * (1 - Math.exp(-dt * 4));
    kit.clips.forEach((c, i) => c.mover(marcha && !quiet && (i === k || i === elige.k)));
    if (Math.random() < 0.05) kit.mirar(k);
    const real = sube; sube = viene >= 0 ? real : frena(real, 2.2);
    if (ancho) pintar(); sube = real;
    return marcha || viene >= 0 || (espera <= 0 && (abierta < 1 || sube < 1)) || elige.k !== k;
  }, 0.35);
  if (wide) root.addEventListener('pointermove', (ev) => { const c = root.getBoundingClientRect(); px = limite((ev.clientX - c.left) / c.width) * 2 - 1; });
  else deslizar(root, (a) => elige.poner(elige.k + a, a, true));
  new ResizeObserver(medir).observe(lienzo);
  pauseButton(root.querySelector('[data-pause]')!, (si) => { pausado = si; pedir(); });
  medir(); kit.mirar(0); root.classList.add('is-live');
}

/** En el teléfono, un gesto lateral sobre la escena pasa de un servicio a otro */
export function deslizar(root: HTMLElement, pasar: (a: number) => void, zona = '[data-escena]') {
  const e = root.querySelector<HTMLElement>(zona)!; let x = 0, y = 0;
  e.addEventListener('pointerdown', (ev) => { x = ev.clientX; y = ev.clientY; });
  e.addEventListener('pointerup', (ev) => { const dx = ev.clientX - x; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(ev.clientY - y) * 1.4) pasar(dx < 0 ? 1 : -1); });
}
