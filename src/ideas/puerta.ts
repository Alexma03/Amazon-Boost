// Idea «La puerta»: un muelle de carga a oscuras. En la persiana, pintada, la cifra de antes; al subir, entra la luz de la nave
// y detrás está el resultado, en letras de verdad. Las placas son renders 3D y lo de detrás, vídeo real de un almacén.
import { pauseButton } from '../lib/pause-button';
import { azar, bucle, foto, limite, mezcla, pelicula, suave } from './comun';
import type { Mando } from './ideas';

// Medidas de la escena, en metros, y de la placa, en píxeles
const W = 1920, H = 1152, K = W / 9.675, DX = 2.12, OJO = 1.55, HX = W / 2 + DX * K, HY = H / 2 - 0.008 * W, PH = 3.55;
const HUECO = { x: HX - 2.165 * K, y: HY - (PH - OJO) * K, w: 4.33 * K, h: PH * K }, SUELO = HY + OJO * K;
const GRANDES = [5, 1000], PASOS = [5, 12, 30, 60, 110, 190, 300, 450, 680, 1000];

export async function puerta(root: HTMLElement, { position, wide, quiet }: Mando) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, ctx = lienzo.getContext('2d')!, escena = lienzo.parentElement!;
  const nave = pelicula('/ideas/nave.mp4', '/ideas/nave.jpg', escena);
  const lejos = document.createElement('canvas'); lejos.width = 640; lejos.height = 360; const lc = lejos.getContext('2d')!;
  const tela = document.createElement('canvas'), tc = tela.getContext('2d')!; tela.width = Math.round(HUECO.w); tela.height = Math.round(HUECO.h);
  const placas: (HTMLImageElement | undefined)[][] = [[], []];
  const ruta = (caso: number, paso: number) => `/ideas/puerta/${paso === 5 ? 'a' : 'ab'[caso]}-${String(paso).padStart(4, '0')}.webp`;
  const [luz, ...persianas] = await Promise.all(['luz', 'persiana-a', 'persiana-b'].map((n) => foto(`/ideas/puerta/${n}.webp`)));
  await Promise.all(GRANDES.map(async (paso) => { placas[0][PASOS.indexOf(paso)] = await foto(ruta(0, paso)); }));
  placas[1][0] = placas[0][0];
  const cargar = (caso: number) => Promise.all(PASOS.map(async (paso, i) => { placas[caso][i] ??= await foto(ruta(caso, paso)); pedir(); }));

  let ancho = 0, alto = 0, dpr = 1, e = 1, ox = 0, oy = 0;
  let caso = position(), abre = 0, vel = 0, meta = 0, mano = -1, pausado = false, espera = quiet ? 0 : 0.95, hora = 0, elegido: number | null = null, px = 0, qx = 0, golpe = 0;
  const paneles = [...root.querySelectorAll<HTMLElement>('[data-panel]')].map((p) => [...p.querySelectorAll<HTMLElement>('[data-importe]')]);

  const medir = () => {
    const c = lienzo.getBoundingClientRect(); if (!c.width) return;
    ancho = c.width; alto = c.height; dpr = Math.min(wide ? 2 : 2.5, devicePixelRatio || 1); lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(alto * dpr);
    if (wide) { e = Math.min(ancho / W, alto / (H * 0.82)); if (H * e < alto) e = alto / H; ox = ancho - W * e; oy = -Math.min(62 * e, (H * e - alto) * 0.45); } // la puerta entera y suelo delante; lo que falte a la izquierda es muro negro
    else { e = ancho / (4.98 * K); ox = ancho / 2 - HX * e; oy = Math.min(0, Math.max(alto - H * e, 20 - (HUECO.y - 0.36 * K) * e)); }
    pedir();
  };
  const placa = (n: number) => { // la abertura cae entre dos placas: se funden
    const lista = placas[caso], v = Math.max(5, n * 1000); let a = 0, b = PASOS.length - 1;
    for (let i = 0; i < PASOS.length; i++) { if (!lista[i]) continue; if (PASOS[i] <= v) a = i; }
    for (let i = PASOS.length - 1; i >= 0; i--) if (lista[i] && PASOS[i] >= v) b = i;
    const [pa, pb] = [lista[a] ?? placas[0][0]!, lista[b]];
    ctx.drawImage(pa, 0, 0, W, H);
    if (pb && b !== a) { ctx.globalAlpha = limite((v - PASOS[a]) / (PASOS[b] - PASOS[a])); ctx.drawImage(pb, 0, 0, W, H); ctx.globalAlpha = 1; }
  };
  const pintar = () => {
    const sube = Math.max(0.005, abre + golpe) * PH * K * 0.983, fuerte = suave(abre * 2.2);
    ctx.setTransform(dpr * e, 0, 0, dpr * e, dpr * ox, dpr * oy); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#e9e2d8'; ctx.fillRect(HUECO.x - 14, HUECO.y - 8, HUECO.w + 28, HUECO.h + 8);
    if (abre > 0.004 && nave.imagen) { // la nave, un poco desenfocada, con su punto de fuga en el horizonte de la escena
      lc.drawImage(nave.imagen as CanvasImageSource, 0, 0, 640, 360);
      const vw = HUECO.w * 1.78, vh = (vw * 9) / 16; ctx.save(); ctx.beginPath(); ctx.rect(HUECO.x - 14, HUECO.y - 8, HUECO.w + 28, HUECO.h + 8); ctx.clip(); ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(lejos, HX - vw * 0.57 - qx * 16, HY - vh * 0.48, vw, vh);
      ctx.fillStyle = 'rgba(255,214,166,.10)'; ctx.fillRect(HUECO.x - 14, HUECO.y - 8, HUECO.w + 28, HUECO.h);
      // al fondo, la luz se come el suelo: la nave sale de ella y no se ve dónde acaba uno y empieza la otra
      const g = ctx.createLinearGradient(0, HY - 70, 0, 711); g.addColorStop(0, 'rgba(226,218,208,0)'); g.addColorStop(0.5, 'rgba(226,218,208,.34)'); g.addColorStop(1, 'rgba(219,213,206,1)'); ctx.fillStyle = g; ctx.fillRect(HUECO.x - 14, HY - 70, HUECO.w + 28, 400); ctx.restore();
    }
    placa(abre);
    // la persiana, movida bajo la luz fija de la barra
    const queda = HUECO.h - sube - 5; // por debajo de la goma asoma el suelo
    if (queda > 1) {
      tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, tela.width, tela.height); tc.drawImage(persianas[caso], 0, -sube, tela.width, tela.height);
      tc.save(); tc.beginPath(); tc.rect(0, 0, tela.width, queda); tc.clip(); tc.globalCompositeOperation = 'multiply'; tc.drawImage(luz, 0, 0, tela.width, tela.height); tc.restore();
      ctx.drawImage(tela, HUECO.x, HUECO.y, HUECO.w, HUECO.h);
      // el canto de abajo recibe la luz de dentro
      if (abre > 0.01) { const y = HUECO.y + queda, g = ctx.createLinearGradient(0, y - 46, 0, y); g.addColorStop(0, 'rgba(255,205,150,0)'); g.addColorStop(1, `rgba(255,214,166,${(0.34 * fuerte).toFixed(3)})`); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(HUECO.x, Math.max(HUECO.y, y - 46), HUECO.w, Math.min(46, queda)); }
    }
    // el aire: la luz que sale y el polvo que la cruza
    ctx.globalCompositeOperation = 'lighter';
    const f = fuerte * (0.9 + Math.sin(hora * 0.7) * 0.05);
    if (f > 0.01) {
      const alta = Math.min(HUECO.h, sube), cy = SUELO - alta * 0.42, g = ctx.createRadialGradient(HX, cy, 40, HX, cy, 780); g.addColorStop(0, `rgba(255,214,164,${0.17 * f})`); g.addColorStop(0.45, `rgba(255,190,120,${0.06 * f})`); g.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    for (let i = 0; i < 46; i++) {
      const vida = (azar(i, 1) + hora * (0.018 + azar(i, 2) * 0.03)) % 1, x = HX + (azar(i, 3) - 0.5) * 1500 + Math.sin(hora * 0.35 + i * 2) * 26, y = SUELO + 150 - vida * 900 - azar(i, 4) * 120, cerca = Math.exp(-(((x - HX) / 620) ** 2)), a = Math.sin(Math.PI * vida) * (0.10 + 0.55 * f) * cerca * (0.25 + azar(i, 5) * 0.75), r = 0.9 + azar(i, 6) ** 3 * 4.2;
      if (a < 0.01) continue; ctx.fillStyle = `rgba(255,222,180,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    // hacia la izquierda, el muro se funde con el fondo
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!wide) { const g = ctx.createLinearGradient(0, alto - 70, 0, alto); g.addColorStop(0, 'rgba(8,9,11,0)'); g.addColorStop(1, '#08090b'); ctx.fillStyle = g; ctx.fillRect(0, alto - 70, ancho, 70); const u = ctx.createLinearGradient(0, 0, 0, 34); u.addColorStop(0, '#08090b'); u.addColorStop(1, 'rgba(8,9,11,0)'); ctx.fillStyle = u; ctx.fillRect(0, 0, ancho, 34); }
    else {
      const g = ctx.createLinearGradient(0, alto - 90, 0, alto); g.addColorStop(0, 'rgba(8,9,11,0)'); g.addColorStop(1, 'rgba(8,9,11,.85)'); ctx.fillStyle = g; ctx.fillRect(0, alto - 90, ancho, 90);
      if (ox > 0) { ctx.fillStyle = '#08090b'; ctx.fillRect(0, 0, ox + 1, alto); } const m = Math.max(0, ox), l = ctx.createLinearGradient(m, 0, m + 420 * e, 0); l.addColorStop(0, '#08090b'); l.addColorStop(1, 'rgba(8,9,11,0)'); ctx.fillStyle = l; ctx.fillRect(m, 0, 420 * e, alto);
    }
  };
  const pedir = bucle(lienzo, (dt, { visible }) => {
    const marcha = visible && !pausado; if (marcha) hora += dt;
    const toca = position(), cambia = Math.round(toca) !== caso;
    if (cambia) { elegido = null; meta = 0; mano = -1; if (abre < 0.004) { caso = Math.round(toca); espera = 0.5; void cargar(caso); } }
    else if (!visible) { /* espera a que se vea */ }
    else if (espera > 0) espera -= dt;
    else if (mano < 0) meta = elegido === 0 ? 0 : 1;
    if (quiet) { abre = meta; }
    else if (mano >= 0) { vel = (mano - abre) / Math.max(dt, 0.008); abre += (mano - abre) * (1 - Math.exp(-dt * 20)); }
    else { // un motor: arranca con un tirón, coge velocidad y frena al llegar
      const falta = meta - abre, tope = falta > 0 ? 0.62 : 1.5, quiere = Math.sign(falta) * Math.min(tope, Math.abs(falta) * (falta > 0 ? 3.2 : 9) + 0.012);
      vel += (quiere - vel) * (1 - Math.exp(-dt * (falta > 0 ? 3.4 : 9))); abre = limite(abre + vel * dt);
      if (Math.abs(falta) < 0.0016) { abre = meta; vel = 0; }
    }
    golpe = Math.abs(vel) > 0.02 ? Math.sin(hora * 46) * 0.0011 * Math.min(1, Math.abs(vel) * 3) : 0;
    qx += (px - qx) * (1 - Math.exp(-dt * 4));
    nave.mover(marcha && !quiet && abre > 0.004);
    paneles[caso].forEach((p, i) => p.classList.toggle('is-on', (i === 0) === abre < 0.5));
    if (ancho) pintar();
    return marcha || Math.abs(meta - abre) > 0.001 || cambia;
  }, 0.4);
  void cargar(0).then(() => cargar(1));

  paneles.forEach((pasos, k) => pasos.forEach((paso, i) => paso.addEventListener('click', () => { if (k !== caso) return; elegido = i ? 1 : 0; espera = 0; pedir(); })));
  if (wide) { // con el ratón, la persiana también se sube y se baja a mano
    const donde = (ev: PointerEvent) => { const c = lienzo.getBoundingClientRect(), x = (ev.clientX - c.left - ox) / e, y = (ev.clientY - c.top - oy) / e; return { x, y, dentro: x > HUECO.x && x < HUECO.x + HUECO.w && y > HUECO.y && y < SUELO + 20 }; };
    let desde = 0, base = 0;
    root.addEventListener('pointermove', (ev) => { const c = lienzo.getBoundingClientRect(); px = ((ev.clientX - c.left) / c.width) * 2 - 1; const d = donde(ev); if (mano >= 0) mano = limite(base + (desde - d.y) / HUECO.h); else root.style.cursor = d.dentro && !(ev.target as HTMLElement).closest('a,button') ? 'grab' : ''; });
    root.addEventListener('pointerdown', (ev) => { const d = donde(ev); if (!d.dentro || (ev.target as HTMLElement).closest('a,button,[data-importe]')) return; desde = d.y; base = mano = abre; espera = 0; root.style.cursor = 'grabbing'; root.setPointerCapture(ev.pointerId); ev.preventDefault(); });
    const soltar = () => { if (mano < 0) return; elegido = Math.abs(mano - base) < 0.02 ? (base > 0.5 ? 0 : 1) : mano > 0.4 ? 1 : 0; mano = -1; root.style.cursor = ''; pedir(); };
    root.addEventListener('pointerup', soltar); root.addEventListener('pointercancel', soltar);
  }
  else root.querySelector('[data-track]')!.addEventListener('click', (ev) => { const m = ev as MouseEvent; if (m.clientY < lienzo.getBoundingClientRect().bottom - 60 && !(m.target as HTMLElement).closest('a,button,dl')) { elegido = abre > 0.5 ? 0 : 1; espera = 0; pedir(); } });
  new ResizeObserver(medir).observe(lienzo);
  pauseButton(root.querySelector('[data-pause]')!, (si) => { pausado = si; pedir(); });
  medir(); root.classList.add('is-live');
}
