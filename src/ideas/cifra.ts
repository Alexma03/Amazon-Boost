// Idea «La cifra»: un solo número. Empieza pequeño y crece a la vez que las ventas, a escala real, con vídeo de un almacén dentro.
// Escrito como los precios de Amazon: el entero grande y, arriba, los céntimos y el símbolo.
import { spanishNumber } from '../lib/spanish-number';
import { pauseButton } from '../lib/pause-button';
import { bucle, frena, limite, llenar, mezcla, muySuave, pelicula, suave } from './comun';
import type { Mando } from './ideas';

const ALZA = 0.36; // tamaño de los céntimos y el símbolo
export async function cifra(root: HTMLElement, { position, wide, quiet }: Mando) {
  await document.fonts.load('600 100px "Inter Display"', '0123456789.,€');
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, ctx = lienzo.getContext('2d')!;
  const escena = lienzo.parentElement!, hoja = document.createElement('canvas'), hc = hoja.getContext('2d')!, pared = document.createElement('canvas'), pc = pared.getContext('2d')!;
  const aura = document.createElement('canvas'), ac = aura.getContext('2d')!;
  aura.width = 48; aura.height = 20; aura.className = 'cifra-aura'; escena.prepend(aura);
  const nave = pelicula('/ideas/nave.mp4', '/ideas/nave.jpg', escena);
  const paneles = [...root.querySelectorAll<HTMLElement>('[data-panel]')].map((panel) => {
    const pasos = [...panel.querySelectorAll<HTMLElement>('[data-importe]')], importes = pasos.map((p) => Number(p.dataset.importe));
    return { pasos, importes, meta: Number(panel.dataset.meta), tope: Math.max(...importes) };
  });
  let ancho = 0, alto = 0, dpr = 1, base = 0, izquierda = 0, util = 0;
  let caso = position(), pausado = false, hora = 0, valor = paneles[caso].importes[0], desde = valor, hacia = valor, t = 1, dura = 1, tam = 0;
  let elegido = -1, contando = false, empezado = quiet, espera = 0.55, sale = 0, zoom = 1;

  const medirTexto = (texto: string) => { ctx.font = '600 100px "Inter Display"'; return ctx.measureText(texto).width / 100; };
  const digito = medirTexto('0');
  const partes = (v: number) => { const s = spanishNumber(v, Number.isInteger(paneles[caso].importes[elegidoOmeta()]) ? 0 : 2), [a, b] = s.split(','); return [a, `${b ? `,${b}` : ''}\u2009€`]; };
  const elegidoOmeta = () => (elegido >= 0 ? elegido : paneles[caso].meta);
  const apretado = -0.045;
  const anchura = (a: string, b: string, tab: number) => [...a].reduce((s, c) => s + (/\d/.test(c) ? mezcla(medirTexto(c), digito, tab) : medirTexto(c)) + apretado, 0) + 0.03 + medirTexto(b) * ALZA;
  const maximo = () => { const [a, b] = partes(paneles[caso].tope); return util / anchura(a, b, 0); };

  const medir = () => {
    const c = lienzo.getBoundingClientRect(); if (!c.width) return;
    ancho = c.width; alto = c.height; dpr = Math.min(2, devicePixelRatio || 1);
    lienzo.width = hoja.width = pared.width = Math.round(ancho * dpr); lienzo.height = hoja.height = pared.height = Math.round(alto * dpr);
    const h3 = [...root.querySelectorAll('[data-panel] h3')].map((h) => h.getBoundingClientRect()), s = getComputedStyle(root);
    izquierda = wide ? h3[0].left - c.left : parseFloat(s.getPropertyValue('--orilla')) || 16; util = ancho - izquierda - Math.min(izquierda, 44);
    base = wide ? Math.min(...h3.map((h) => h.top)) - c.top - Math.max(26, alto * 0.052) : alto * (parseFloat(s.getPropertyValue('--base')) || 0.5); // apoyada justo encima del título
    pedir();
  };
  const ir = (v: number, segundos: number) => { desde = valor; hacia = v; t = 0; dura = segundos; };
  const pintar = () => {
    const tab = contando ? 1 - suave((t - 0.86) / 0.14) : 0, tope = paneles[caso].tope;
    const grande = Math.min(maximo(), (base - (wide ? 74 : 12)) / 0.74), px = Math.max(wide ? 22 : 18, grande * (valor / tope)) * tam;
    const [a, b] = partes(valor), video = suave((px / grande - 0.14) / 0.3);
    hc.setTransform(dpr, 0, 0, dpr, 0, 0); hc.globalCompositeOperation = 'source-over'; hc.clearRect(0, 0, ancho, alto);
    hc.fillStyle = '#fff'; hc.textBaseline = 'alphabetic';
    let x = izquierda - px * 0.045 * suave(px / 120); hc.font = `600 ${px}px "Inter Display"`;
    for (const c of a) { const propio = medirTexto(c), paso = /\d/.test(c) ? mezcla(propio, digito, tab) : propio; hc.fillText(c, x + ((paso - propio) / 2) * px, base); x += (paso + apretado) * px; }
    hc.font = `600 ${px * ALZA}px "Inter Display"`; hc.fillText(b, x + 0.03 * px, base - px * 0.727 * (1 - ALZA));
    if (video > 0) {
      const arriba = base - px * 0.78, h = px * 0.9;
      // el hueco de cada cifra, recortado en una pared negra: su sombra y el brillo del canto caen dentro
      pc.setTransform(1, 0, 0, 1, 0, 0); pc.globalCompositeOperation = 'source-over'; pc.fillStyle = '#000'; pc.fillRect(0, 0, pared.width, pared.height); pc.globalCompositeOperation = 'destination-out'; pc.drawImage(hoja, 0, 0);
      hc.globalCompositeOperation = 'source-atop'; hc.globalAlpha = video; hc.fillStyle = '#1b0f02'; hc.fillRect(0, arriba, ancho, h + 40);
      llenar(hc, nave, 0, arriba, ancho, h, zoom, 0.5, 0.44);
      const g = hc.createLinearGradient(0, arriba, 0, arriba + h); g.addColorStop(0, 'rgba(255,170,60,.36)'); g.addColorStop(0.55, 'rgba(255,150,30,.20)'); g.addColorStop(1, 'rgba(255,140,0,.42)'); hc.fillStyle = g; hc.fillRect(0, arriba, ancho, h + 40);
      hc.setTransform(1, 0, 0, 1, 0, 0);
      const sombra = (color: string, dx: number, dy: number, borra: number) => { hc.shadowColor = color; hc.shadowOffsetX = dx * px * dpr; hc.shadowOffsetY = dy * px * dpr; hc.shadowBlur = borra * px * dpr; hc.drawImage(pared, 0, 0); };
      sombra('rgba(0,0,0,.85)', 0.012, 0.022, 0.05); sombra('rgba(255,216,160,.9)', -0.0035, -0.005, 0.006); hc.shadowColor = 'transparent'; hc.shadowBlur = hc.shadowOffsetX = hc.shadowOffsetY = 0; hc.globalAlpha = 1;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    ctx.drawImage(hoja, 0, 0);
    // el suelo la refleja
    const r = px * 0.2, y0 = base * dpr;
    ctx.save(); ctx.globalAlpha = 0.2; ctx.setTransform(1, 0, 0, -1, 0, 2 * y0 + 3 * dpr); ctx.beginPath(); ctx.rect(0, y0 - r * dpr, lienzo.width, r * dpr); ctx.clip(); ctx.drawImage(hoja, 0, 0); ctx.restore();
    const f = ctx.createLinearGradient(0, y0, 0, y0 + r * dpr); f.addColorStop(0, 'rgba(0,0,0,.1)'); f.addColorStop(1, '#000'); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = f; ctx.fillRect(0, y0 + dpr, lienzo.width, r * dpr + 4 * dpr); ctx.globalCompositeOperation = 'source-over';
    // la luz del vídeo, alrededor
    ac.globalAlpha = 0.25; if (nave.imagen) ac.drawImage(nave.imagen as CanvasImageSource, 0, 0, 48, 20);
    aura.style.opacity = (video * 0.2 * tam).toFixed(3); aura.style.transform = `translateY(${(base - px * 0.36 - alto / 2).toFixed(1)}px) scaleY(${((px / alto) * 1.15).toFixed(3)})`;
    // la línea de los meses
    paneles[caso].pasos.forEach((paso, i) => { const v = paneles[caso].importes[i]; paso.classList.toggle('is-on', elegido >= 0 ? i === elegido : !contando || t === 1 ? i === paneles[caso].meta : i <= paneles[caso].meta && valor >= v * 0.985); });
  };
  const pedir = bucle(lienzo, (dt, { visible }) => {
    const marcha = visible && !pausado;
    if (marcha) hora += dt;
    if (position() !== caso) { sale += dt / 0.32; if (sale >= 1) { caso = position(); sale = 0; elegido = -1; contando = true; valor = paneles[caso].importes[0]; ir(paneles[caso].importes[paneles[caso].meta], 2.4); espera = 0.35; tam = 0.6; } }
    else sale = 0;
    if (visible && !empezado) { espera -= dt; if (espera <= 0) { empezado = true; contando = true; ir(paneles[caso].importes[paneles[caso].meta], 2.9); } }
    else if (empezado && t < 1) { if (espera > 0) espera -= dt; else t = Math.min(1, t + dt / dura); }
    const e = contando ? muySuave(t) ** 1.5 : frena(t, 4);
    valor = mezcla(desde, hacia, e); if (t === 1) valor = hacia;
    if (quiet) valor = paneles[caso].importes[elegidoOmeta()];
    tam += ((sale > 0 ? 1 - suave(sale) * 0.5 : 1) - tam) * (1 - Math.exp(-dt * 12));
    lienzo.style.opacity = String(1 - suave(sale));
    zoom = 1.06 + Math.sin(hora * 0.12) * 0.04;
    nave.mover(marcha && !quiet && valor / paneles[caso].tope > 0.1);
    if (ancho) pintar();
    return marcha || t < 1 || sale > 0 || Math.abs(1 - tam) > 0.002;
  }, 0.4);
  // pararse en un mes enseña su cifra, a su tamaño
  paneles.forEach((p, k) => p.pasos.forEach((paso, i) => {
    const poner = () => { if (k !== caso || t < 0.98 && contando) return; elegido = i; contando = false; ir(p.importes[i], 0.7); pedir(); };
    const quitar = () => { if (k !== caso || elegido < 0) return; elegido = -1; ir(p.importes[p.meta], 0.7); pedir(); };
    let temporizador = 0;
    paso.addEventListener('pointerenter', (ev) => { if (ev.pointerType !== 'mouse') return; clearTimeout(temporizador); temporizador = window.setTimeout(poner, 90); });
    paso.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'mouse') return; clearTimeout(temporizador); temporizador = window.setTimeout(quitar, 60); });
    paso.addEventListener('click', () => { if (elegido === i) quitar(); else poner(); });
  }));
  new ResizeObserver(medir).observe(lienzo);
  pauseButton(root.querySelector('[data-pause]')!, (si) => { pausado = si; pedir(); });
  medir(); root.classList.add('is-live');
}
