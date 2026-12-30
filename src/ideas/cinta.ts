// Idea «La cinta»: siete cajas en una cinta de almacén, cada una con su verbo impreso. La del centro se para, se abre y enseña su vídeo.
import { pauseButton } from '../lib/pause-button';
import { bucle, foto, frena, limite, mezcla, muySuave, suave } from './comun';
import { cajaKit } from './caja-kit';
import { elegir } from './elegir';
import type { Mando } from './ideas';

const SEPARA = 1.62; // de una caja a la siguiente, en frentes de caja
export async function cinta(root: HTMLElement, { wide, quiet }: Mando) {
  await document.fonts.load('600 100px "Inter Display"', 'Rentabilizar');
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, ctx = lienzo.getContext('2d')!, escena = root.querySelector<HTMLElement>('[data-escena]')!;
  const capa = document.createElement('canvas'), cc = capa.getContext('2d')!;
  let pedir = () => {};
  const kit = await cajaKit(root, () => pedir()), [goma, perfil] = await Promise.all(['goma', 'perfil'].map((n) => foto(`/ideas/cinta/${n}.webp`)));
  const verbos = [...root.querySelectorAll('.idea-verbo')].map((v) => v.textContent!), n = verbos.length;
  let ancho = 0, alto = 0, dpr = 1, frente = 0, suelo = 0;
  let donde = 0, desde = 0, hasta = 0, viaje = 1, abierta = quiet ? 1 : 0, sube = quiet ? 1 : 0, hora = 0, pausado = false, espera = 0.35, k = 0, px = 0, qx = 0, mano: number | null = null;
  const elige = elegir(root, { wide: false, cada: 4.4, avisar: (nuevo, a) => { let d = nuevo - (((Math.round(hasta) % n) + n) % n); if (a > 0 && d < 0) d += n; if (a < 0 && d > 0) d -= n; hasta = Math.round(hasta) + d; pedir(); } });

  const medir = () => {
    const c = lienzo.getBoundingClientRect(); if (!c.width) return;
    ancho = c.width; alto = c.height; dpr = Math.min(2, devicePixelRatio || 1); lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(alto * dpr);
    frente = Math.min(ancho / (wide ? 3.1 : 1.66), alto / 2.03); suelo = alto - frente * 0.27;
    capa.width = Math.round((frente / 0.4737) * dpr); capa.height = Math.round((frente / 0.4737) * 0.8 * dpr);
    pedir();
  };
  const mosaico = (img: HTMLImageElement, y: number, corre: number) => { // un tramo de cinta mide 4 frentes de caja
    const w = frente * 4, h = (w * img.naturalHeight) / img.naturalWidth; let x = ancho / 2 - ((((corre * SEPARA * frente) % w) + w) % w) - w * Math.ceil(ancho / 2 / w);
    for (; x < ancho; x += w) ctx.drawImage(img, x, y, w + 0.6, h);
  };
  const pintar = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, ancho, alto);
    const luz = suave(abierta * 2.4), x0 = ancho / 2, tono = kit.tonos[k];
    const c = ctx.createRadialGradient(x0, suelo - frente * 1.1, 0, x0, suelo - frente * 1.1, frente * 1.9); c.addColorStop(0, `rgba(255,170,90,${0.05 + 0.13 * luz})`); c.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = c; ctx.fillRect(0, 0, ancho, alto);
    // la cinta: el perfil no se mueve y la goma, sí
    mosaico(goma, suelo - frente * 0.418, donde); mosaico(perfil, suelo - frente * 0.418, 0);
    const primera = Math.floor(donde - ancho / 2 / (SEPARA * frente) - 1), ultima = Math.ceil(donde + ancho / 2 / (SEPARA * frente) + 1);
    let boca = suelo - frente * 0.67;
    const orden = []; for (let i = primera; i <= ultima; i++) orden.push(i); orden.sort((a, b) => Math.abs(b - donde) - Math.abs(a - donde));
    for (const i of orden) {
      const lejos = Math.abs(i - donde), centro = lejos < 0.5, x = x0 + (i - donde) * SEPARA * frente, a = centro ? abierta : 0, brillo = mezcla(1, 0.4, suave(lejos / 1.15));
      // la sombra, pegada a la goma
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.ellipse(x, suelo - frente * 0.02, frente * 0.55, frente * 0.045, 0, 0, 7); ctx.fill();
      cc.setTransform(dpr, 0, 0, dpr, 0, 0); cc.globalCompositeOperation = 'source-over'; cc.clearRect(0, 0, capa.width, capa.height);
      const w = frente / 0.4737, cx = w / 2, base = w * 0.6934; kit.caja(cc, cx, base, frente, a, brillo);
      kit.impreso(cc, verbos[((i % n) + n) % n], cx, base, frente, mezcla(0.75, 1, brillo));
      ctx.drawImage(capa, x - w / 2, suelo - base, w, w * 0.8); if (centro) boca = suelo - base + w * 0.3757;
    }
    if (abierta > 0.01) {
      const x = x0 + (Math.round(donde) - donde) * SEPARA * frente;
      kit.haz(ctx, x, boca, frente, alto * 0.95, luz * 0.9, tono, hora);
      kit.placa(ctx, k, x + qx * frente * 0.02, boca, frente, sube, { vaiven: Math.sin(hora * 0.8) * frente * 0.006 * suave(sube * 2 - 1), giro: qx * 0.02, ancho: wide ? 1.42 : 1.4 });
      kit.polvo(ctx, x, boca, frente, alto * 0.8, hora, luz * 0.8, wide ? 40 : 24);
    }
  };
  pedir = bucle(lienzo, (dt, { visible }) => {
    const marcha = visible && !pausado; if (marcha) hora += dt;
    if (marcha && espera > 0) espera -= dt;
    const quietaCinta = mano === null && viaje === 1 && Math.abs(donde - hasta) < 0.001;
    if (quiet) { donde = hasta; k = elige.k; }
    else if (!quietaCinta || mano !== null) { // antes de moverse, baja la pantalla y se cierra la caja
      if (sube > 0) sube = Math.max(0, sube - dt / 0.36); if (sube < 0.5 && abierta > 0) abierta = Math.max(0, abierta - dt / 0.42);
      if (mano !== null) donde += (mano - donde) * (1 - Math.exp(-dt * 22));
      else if (abierta < 0.35) { if (viaje === 1) { desde = donde; viaje = 0; } viaje = Math.min(1, viaje + dt / (0.75 + Math.min(1.1, Math.abs(hasta - desde) * 0.22))); donde = mezcla(desde, hasta, muySuave(viaje)); if (viaje === 1) { donde = hasta; k = elige.k; kit.clips[k].desdeElPrincipio(); kit.mirar(k); } }
    } else if (espera <= 0) { if (abierta < 1) abierta = Math.min(1, abierta + dt / 0.85); if (abierta > 0.5 && sube < 1) sube = Math.min(1, sube + dt / 1.15); if (visible && sube === 1) elige.pasa(marcha ? dt : 0); }
    qx += (px - qx) * (1 - Math.exp(-dt * 4)); if (Math.random() < 0.05) kit.mirar(k);
    kit.clips.forEach((c, i) => c.mover(marcha && !quiet && i === elige.k));
    const real = sube; sube = quietaCinta ? frena(real, 2.2) : suave(real); if (ancho) pintar(); sube = real;
    return marcha || !quietaCinta || (espera <= 0 && sube < 1);
  }, 0.3);
  // se arrastra con el dedo o con el ratón
  let x = 0, y = 0, base = 0, id = -1, sigue = false;
  escena.addEventListener('pointerdown', (ev) => { x = ev.clientX; y = ev.clientY; base = donde; id = ev.pointerId; sigue = false; });
  escena.addEventListener('pointermove', (ev) => { const c = escena.getBoundingClientRect(); px = limite((ev.clientX - c.left) / c.width) * 2 - 1; if (ev.pointerId !== id) return; const dx = ev.clientX - x; if (!sigue && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(ev.clientY - y)) { sigue = true; escena.setPointerCapture(id); } if (sigue) { mano = base - dx / (SEPARA * frente); viaje = 1; pedir(); } });
  const soltar = (ev: PointerEvent) => {
    if (ev.pointerId !== id) return; id = -1; const dx = ev.clientX - x;
    if (sigue && mano !== null) { const pasos = Math.abs(dx) < 30 ? 0 : -Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / (SEPARA * frente))); mano = null; hasta = Math.round(base); if (pasos) elige.poner(elige.k + pasos, pasos, true); viaje = 1; }
    else if (Math.abs(dx) < 6) { const c = escena.getBoundingClientRect(), i = Math.round((ev.clientX - c.left - ancho / 2) / (SEPARA * frente)); if (i) elige.poner(elige.k + i, i, true); }
    pedir();
  };
  escena.addEventListener('pointerup', soltar); escena.addEventListener('pointercancel', (ev) => { if (ev.pointerId === id) { id = -1; mano = null; viaje = 1; pedir(); } });
  new ResizeObserver(medir).observe(lienzo);
  pauseButton(root.querySelector('[data-pause]')!, (si) => { pausado = si; pedir(); });
  medir(); kit.mirar(0); root.classList.add('is-live');
}
