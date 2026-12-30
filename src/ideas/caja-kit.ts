// Rama de pruebas: la caja de cartón que se abre (28 fotogramas de un render 3D) y las pantallas con vídeo real que salen de ella.
import { azar, foto, limite, llenar, mezcla, pelicula, suave } from './comun';

export const FOTOS = 28;
// Medidas del fotograma, en partes de su ancho: el frente de la caja y la boca
export const M = { alto: 0.8, izq: 0.2632, der: 0.7368, suelo: 0.6934, boca: 0.3757, fondo: 0.196, frente: 0.4737 };

export async function cajaKit(root: HTMLElement, avisar: () => void) {
  const escena = root.querySelector<HTMLElement>('[data-escena]')!;
  const clips = root.dataset.clips!.split(' ').map((c) => pelicula(`/ideas/servicios/${c}.mp4`, `/ideas/servicios/${c}.webp`, escena));
  const fotos: HTMLImageElement[] = [];
  const orden = [0, FOTOS - 1, 14, 7, 21, 4, 10, 17, 24];
  for (let i = 0; i < FOTOS; i++) if (!orden.includes(i)) orden.push(i);
  const pedir = (i: number) => foto(`/ideas/caja/${String(i).padStart(3, '0')}.webp`).then((f) => { fotos[i] = f; avisar(); });
  await Promise.all(orden.slice(0, 2).map(pedir));
  orden.slice(2).forEach((i) => { void pedir(i); });
  const humo = document.createElement('canvas'), hu = humo.getContext('2d')!; humo.width = 72; humo.height = 40;
  // color medio de cada vídeo, para la luz que sale con él
  const punto = document.createElement('canvas'); punto.width = punto.height = 4; const pc = punto.getContext('2d', { willReadFrequently: true })!;
  const tonos = clips.map(() => [255, 176, 96]);
  const mirar = (k: number) => {
    const img = clips[k].imagen; if (!img) return;
    try { pc.drawImage(img, 0, 0, 4, 4); const d = pc.getImageData(0, 0, 4, 4).data; let r = 0, g = 0, b = 0; for (let i = 0; i < 64; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const m = Math.max(r, g, b, 1); tonos[k] = [r, g, b].map((v, j) => mezcla([255, 176, 96][j], (v / m) * 255, 0.45)); } catch { /* sin color */ }
  };
  const cual = (a: number) => { const n = Math.round(limite(a) * (FOTOS - 1)); for (let d = 0; d < FOTOS; d++) { if (fotos[n - d]) return fotos[n - d]; if (fotos[n + d]) return fotos[n + d]; } return fotos[0]; };

  return {
    clips, mirar, tonos,
    /** La caja, con el centro de su base en (x, suelo) y el frente de `frente` píxeles de ancho */
    caja(ctx: CanvasRenderingContext2D, x: number, suelo: number, frente: number, abierta: number, luz = 1) {
      const w = frente / M.frente, img = cual(abierta), y = suelo - w * M.suelo;
      ctx.drawImage(img, x - w / 2, y, w, w * M.alto);
      if (luz < 1) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = `rgba(8,9,11,${(1 - luz).toFixed(3)})`; ctx.fillRect(x - w / 2, y, w, w * M.alto); ctx.restore(); }
      return { w, y, boca: y + w * M.boca, fondo: y + w * M.fondo };
    },
    /** El suelo negro refleja el frente */
    reflejo(ctx: CanvasRenderingContext2D, x: number, suelo: number, frente: number, abierta: number, fuerza = 0.26) {
      const w = frente / M.frente, img = cual(abierta), h = frente * 0.3, k = img.naturalWidth / w;
      const sx = (M.izq - 0.004) * img.naturalWidth, sw = (M.der - M.izq + 0.008) * img.naturalWidth, sy = M.suelo * img.naturalWidth - h * k;
      ctx.save(); ctx.globalAlpha = fuerza; ctx.translate(0, suelo * 2); ctx.scale(1, -1); ctx.drawImage(img, sx, sy, sw, h * k, x - frente * 0.504, suelo - h, frente * 1.008, h); ctx.restore();
      const g = ctx.createLinearGradient(0, suelo, 0, suelo + h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.fillRect(x - frente * 0.52, suelo, frente * 1.04, h + 1); ctx.restore();
    },
    /** La luz que sube de la boca: se pinta muy pequeña y, al ampliarla, los bordes quedan difuminados */
    haz(ctx: CanvasRenderingContext2D, x: number, boca: number, frente: number, alto: number, fuerza: number, tono: number[], hora = 0) {
      if (fuerza <= 0.003) return;
      const [r, g, b] = tono, c = (a: number) => `rgba(${r | 0},${g | 0},${b | 0},${a.toFixed(3)})`, L = humo.width, A = humo.height;
      hu.globalCompositeOperation = 'source-over'; hu.clearRect(0, 0, L, A); hu.globalCompositeOperation = 'lighter';
      // la caja mide aquí 16 de ancho, en el centro y abajo
      for (let i = 0; i < 9; i++) {
        const d = (i / 8 - 0.5) * 2, vibra = 0.6 + 0.4 * Math.sin(hora * (0.35 + azar(i, 8) * 0.4) + i * 2.1), w = 3 + azar(i, 9) * 4, x1 = L / 2 + d * 7.4, x2 = L / 2 + d * 25 + (azar(i, 3) - 0.5) * 6;
        const l = hu.createLinearGradient(0, A, 0, 0); l.addColorStop(0, c(0.13 * vibra)); l.addColorStop(0.5, c(0.045 * vibra)); l.addColorStop(1, c(0)); hu.fillStyle = l; hu.beginPath(); hu.moveTo(x1 - w * 0.4, A); hu.lineTo(x2 - w * 1.7, 0); hu.lineTo(x2 + w * 1.7, 0); hu.lineTo(x1 + w * 0.4, A); hu.fill();
      }
      const esc = frente / 16; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fuerza; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(humo, 0, 0, L, A, x - (L / 2) * esc, boca - alto, L * esc, alto);
      const q = ctx.createRadialGradient(x, boca - frente * 0.06, 0, x, boca - frente * 0.06, frente * 0.95); q.addColorStop(0, c(0.34)); q.addColorStop(0.35, c(0.1)); q.addColorStop(1, c(0)); ctx.fillStyle = q; ctx.fillRect(x - frente, boca - frente, frente * 2, frente * 2);
      ctx.restore();
    },
    /** Una pantalla de cristal con su vídeo. `sube` va de 0, dentro de la caja, a 1, flotando encima; nada se pinta por debajo de la boca */
    placa(ctx: CanvasRenderingContext2D, k: number, x: number, boca: number, frente: number, sube: number, { ancho = 1.24, forma = 1.6, flota = 0.07, vaiven = 0, giro = 0 } = {}) {
      if (sube <= 0.002) return;
      // primero sale entera, del ancho de la boca; ya fuera, se despliega
      const sale = limite(sube / 0.66), crece = suave((sube - 0.6) / 0.4), w = frente * mezcla(0.84, ancho, crece), h = w / forma, y = boca - h * (1 + flota) * sale + vaiven, r = w * 0.028, x0 = -w / 2;
      const [rr, gg, bb] = tonos[k], g = ctx.createRadialGradient(x, y + h / 2, w * 0.25, x, y + h / 2, w * 0.82); g.addColorStop(0, `rgba(${rr | 0},${gg | 0},${bb | 0},${0.2 * crece})`); g.addColorStop(0.5, `rgba(${rr | 0},${gg | 0},${bb | 0},${0.06 * crece})`); g.addColorStop(1, `rgba(${rr | 0},${gg | 0},${bb | 0},0)`);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - w, y - h, w * 2, h * 3); ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath(); ctx.rect(x - frente * 2, boca - 4000, frente * 4, 4001); ctx.clip();
      ctx.translate(x, y); ctx.transform(1, giro, 0, 1, 0, 0);
      ctx.beginPath(); ctx.roundRect(x0, 0, w, h, r); ctx.fillStyle = '#0c0c0e'; ctx.fill(); ctx.save(); ctx.clip();
      llenar(ctx, clips[k], x0, 0, w, h, 1.03, 0.5 + giro * 2, 0.5);
      const v = ctx.createLinearGradient(x0, 0, x0 + w * 0.62, h * 0.8); v.addColorStop(0, 'rgba(255,255,255,.15)'); v.addColorStop(0.42, 'rgba(255,255,255,.03)'); v.addColorStop(0.425, 'rgba(255,255,255,0)'); ctx.fillStyle = v; ctx.fillRect(x0, 0, w, h);
      const d = 1 - suave((sube - 0.15) / 0.5); if (d > 0.01) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,206,150,${(d * 0.8).toFixed(3)})`; ctx.fillRect(x0, 0, w, h); } // recién salida, todavía deslumbra
      ctx.restore();
      const o = ctx.createLinearGradient(0, 0, 0, h); o.addColorStop(0, 'rgba(255,255,255,.6)'); o.addColorStop(0.35, 'rgba(255,255,255,.14)'); o.addColorStop(1, 'rgba(255,196,130,.75)'); ctx.strokeStyle = o; ctx.lineWidth = Math.max(1, w * 0.0032); ctx.beginPath(); ctx.roundRect(x0, 0, w, h, r); ctx.stroke();
      ctx.restore();
    },
    /** El nombre, impreso en el cartón del frente */
    impreso(ctx: CanvasRenderingContext2D, texto: string, x: number, suelo: number, frente: number, luz = 1) {
      const c = frente * 0.158; ctx.save(); ctx.font = `600 ${c}px "Inter Display"`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(28,16,8,${0.86 * luz})`; ctx.letterSpacing = `${-c * 0.045}px`; ctx.fillText(texto, x, suelo - frente * 0.13); ctx.restore();
    },
    /** Polvo en el haz */
    polvo(ctx: CanvasRenderingContext2D, x: number, boca: number, frente: number, alto: number, hora: number, fuerza: number, n = 34) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const vida = (azar(i, 1) + hora * (0.05 + azar(i, 2) * 0.09)) % 1, abre = 0.4 + vida * 0.5, px = x + (azar(i, 3) - 0.5) * 2 * frente * abre + Math.sin(hora * 0.7 + i) * 7, py = boca - vida * alto, a = Math.sin(Math.PI * vida) * fuerza * (0.25 + azar(i, 4) * 0.6), r = 0.7 + azar(i, 5) ** 3 * 2.1;
        ctx.fillStyle = `rgba(255,214,160,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
      }
      ctx.restore();
    },
  };
}
export type CajaKit = Awaited<ReturnType<typeof cajaKit>>;
