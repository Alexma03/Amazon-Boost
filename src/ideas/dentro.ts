// Idea «Desde dentro»: estás dentro de la caja. Se abren las solapas y fuera está el servicio, en vídeo, a toda pantalla.
// Al cambiar, la caja se cierra y se abre otra vez. En el teléfono, los mismos fotogramas girados.
import { pauseButton } from '../lib/pause-button';
import { bucle, foto, limite, llenar, mezcla, pelicula, suave } from './comun';
import { elegir } from './elegir';
import { deslizar } from './caja';
import type { Mando } from './ideas';

const FOTOS = 18;
export async function dentro(root: HTMLElement, { wide, quiet }: Mando) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, ctx = lienzo.getContext('2d')!, escena = root.querySelector<HTMLElement>('[data-escena]')!;
  const v = wide ? "" : "-v", clips = root.dataset.clips!.split(" ").map((c) => pelicula(`/ideas/servicios/${c}${v}.mp4`, `/ideas/servicios/${c}${v}.webp`, escena));
  let pedir = () => {};
  const fotos: HTMLImageElement[] = [], traer = (i: number) => foto(`/ideas/dentro/${String(i).padStart(3, '0')}.webp`).then((f) => { fotos[i] = f; pedir(); });
  await Promise.all([0, FOTOS - 1].map(traer)); for (let i = 1; i < FOTOS - 1; i++) void traer(i);
  const cual = (a: number) => { const n = Math.round(limite(a) * (FOTOS - 1)); for (let d = 0; d < FOTOS; d++) { if (fotos[n - d]) return fotos[n - d]; if (fotos[n + d]) return fotos[n + d]; } return fotos[0]; };
  let ancho = 0, alto = 0, dpr = 1, abre = quiet ? 1 : 0, hora = 0, pausado = false, espera = 0.75, k = 0, px = 0, py = 0, qx = 0, qy = 0;
  const elige = elegir(root, { wide, cada: 5.6, avisar: () => pedir() });

  const medir = () => { const c = lienzo.getBoundingClientRect(); if (!c.width) return; ancho = c.width; alto = c.height; dpr = Math.min(2, devicePixelRatio || 1); lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(alto * dpr); pedir(); };
  const pintar = () => {
    const a = suave(abre), fuera = mezcla(0.9, 1, suave(abre * 1.3)), respira = 1 + Math.sin(hora * 0.25) * 0.006;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#ffe3bd'; ctx.fillRect(0, 0, ancho, alto);
    llenar(ctx, clips[k], 0, 0, ancho, alto, (1.16 - 0.1 * a) * respira, 0.5 + qx * 0.12, 0.5 + qy * 0.12);
    if (abre < 0.7) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,206,150,${(0.85 * (1 - suave(abre / 0.7))).toFixed(3)})`; ctx.fillRect(0, 0, ancho, alto); ctx.globalCompositeOperation = 'source-over'; } // hasta que se abre, fuera deslumbra
    // los fotogramas de la caja: 16:9 en ordenador y girados en vertical; el borde se queda a la vista
    const img = cual(a), de = wide ? 16 / 9 : 9 / 16, e = 1.0 + 0.05 * a, w = Math.max(ancho, alto * de * (wide ? 0.96 : 0.9)) * e * fuera ** -1, h = Math.max(alto, (ancho / de) * (wide ? 0.96 : 0.9)) * e * fuera ** -1;
    ctx.save(); ctx.translate(ancho / 2 - qx * 9, alto / 2 - qy * 7);
    if (wide) ctx.drawImage(img, -w / 2, -h / 2, w, h); else { ctx.rotate(Math.PI / 2); ctx.drawImage(img, -h / 2, -w / 2, h, w); }
    ctx.restore();
  };
  pedir = bucle(lienzo, (dt, { visible }) => {
    const marcha = visible && !pausado; if (marcha) hora += dt;
    if (marcha && espera > 0) espera -= dt;
    const cambia = elige.k !== k;
    if (quiet) { if (cambia) k = elige.k; }
    else if (espera <= 0) {
      if (cambia) { abre = Math.max(0, abre - dt / 0.5); if (abre === 0) { k = elige.k; clips[k].desdeElPrincipio(); } }
      else if (abre < 1) abre = Math.min(1, abre + dt / 1.15);
      else if (visible) elige.pasa(marcha ? dt : 0);
    }
    root.classList.toggle('is-cambiando', cambia);
    qx += (px - qx) * (1 - Math.exp(-dt * 3)); qy += (py - qy) * (1 - Math.exp(-dt * 3));
    clips.forEach((c, i) => c.mover(marcha && !quiet && (i === k || i === elige.k)));
    if (ancho) pintar();
    return marcha || cambia || (espera <= 0 && abre < 1);
  }, 0.35);
  if (wide) root.addEventListener('pointermove', (ev) => { const c = root.getBoundingClientRect(); px = limite((ev.clientX - c.left) / c.width) * 2 - 1; py = limite((ev.clientY - c.top) / c.height) * 2 - 1; });
  else deslizar(root, (a) => elige.poner(elige.k + a, a, true));
  new ResizeObserver(medir).observe(lienzo);
  pauseButton(root.querySelector('[data-pause]')!, (si) => { pausado = si; pedir(); });
  medir(); root.classList.add('is-live');
}
