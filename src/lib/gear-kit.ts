// Lo que comparten los dos mecanismos de «Servicios», el del móvil (service-gears.ts) y el de ordenador (service-mechanism.ts):
// las medidas de los engranajes, sus fotogramas, los vídeos de dentro y cómo se pinta cada cosa.
// Los engranajes son fotogramas de un render 3D (seis por diente, así el brillo no gira con la pieza) y dentro va vídeo real.
import { renew } from './pause-button';

export const DIENTES_PIEZA = 36,
  DIENTES_RUEDA = 48,
  PIEZAS = 6;
export const RP = 1.15,
  RS = (RP * DIENTES_RUEDA) / DIENTES_PIEZA,
  DIENTE = ((2 * Math.PI * RP) / DIENTES_PIEZA) * 0.34;
export const MARCO_PIEZA = (RP + DIENTE) * 1.03,
  MARCO_RUEDA = (RS + DIENTE) * 1.03; // medio lado de cada fotograma, en las mismas unidades
export const SEPARACION = Math.PI / 3,
  TAU = 2 * Math.PI;
const FOTOS = 6;

export const limite = (n: number) => Math.min(1, Math.max(0, n));
export const suave = (n: number) => {
  const t = limite(n);
  return t * t * (3 - 2 * t);
};
export const frena = (n: number) => 1 - (1 - limite(n)) ** 3;
export const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
// cuánto gira una pieza, en el ángulo `beta` alrededor de la rueda, para que un diente de una caiga en el hueco de la otra
export const encaje = (beta: number, central: number) => beta + Math.PI + ((beta - central) * DIENTES_RUEDA - Math.PI) / DIENTES_PIEZA;

// Un degradado redondo, dibujado una vez y reutilizado en cada fotograma
const mancha = (desde: number, hasta: number, tono: number, dx = 0, dy = 0) => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const d = g.createRadialGradient(128 + dx * 128, 128 + dy * 128, desde * 128, 128, 128, hasta * 128);
  if (tono > 0) {
    d.addColorStop(0, `rgba(0,0,0,${tono})`);
    d.addColorStop(1, 'rgba(0,0,0,0)');
  } else {
    d.addColorStop(0, 'rgba(0,0,0,0)');
    d.addColorStop(1, `rgba(0,0,0,${-tono})`);
  }
  g.fillStyle = d;
  g.fillRect(0, 0, 256, 256);
  return c;
};

// `avisar` pide otro cuadro cuando llega una imagen
export function gearKit(root: HTMLElement, avisar: () => void) {
  const lienzo = renew<HTMLCanvasElement>(root, '[data-canvas]'),
    ctx = lienzo.getContext('2d')!,
    clips = (root.dataset.clips ?? '').split(' ').filter(Boolean);
  const piezas: HTMLImageElement[] = [],
    ruedas: HTMLImageElement[] = [],
    carteles: HTMLImageElement[] = [],
    videos: (HTMLVideoElement | undefined)[] = [],
    nacio: number[] = [];
  let halo: HTMLCanvasElement,
    sombra: HTMLCanvasElement,
    cerca = false,
    listo = false,
    dpr = 1,
    alza = 0,
    fino = true;

  const imagen = (ruta: string) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = ruta;
    return img;
  };
  const cargar = () => {
    if (cerca) return;
    cerca = true;
    halo = mancha(0.78, 0.936, 0.34);
    sombra = mancha(0.62, 1, -0.72, 0.05, 0.08);
    for (let i = 0; i < FOTOS; i++) {
      piezas.push(imagen(`/images/servicios/pieza-${i}.webp`));
      ruedas.push(imagen(`/images/servicios/rueda-${i}.webp`));
    }
    clips.forEach((clip) => {
      const cartel = imagen(`/videos/servicios/${clip}.webp`);
      cartel.onload = () => avisar();
      carteles.push(cartel);
    });
    Promise.all([...piezas, ...ruedas].map((img) => img.decode()))
      .then(() => {
        listo = true;
        root.classList.add('is-live');
        avisar();
      })
      .catch(() => {
        cerca = false;
      });
  };
  const video = (k: number) => {
    if (k < 0 || k >= clips.length || videos[k]) return videos[k];
    const v = document.createElement('video');
    v.muted = v.loop = v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.src = `/videos/servicios/${clips[k]}.mp4`;
    v.className = 'ab-gears-video';
    v.tabIndex = -1;
    lienzo.after(v); // en la página, invisible: así iOS lo reproduce
    return (videos[k] = v);
  };
  // Solo se reproducen los que se ven
  const reproducir = (toca: (k: number) => boolean) => {
    for (let k = 0; k < clips.length; k++) {
      if (toca(k)) {
        const v = video(k);
        if (v?.paused) v.play().catch(() => {});
      } else if (videos[k] && !videos[k]!.paused) videos[k]!.pause();
    }
  };

  // `margen` es lo que el lienzo sube por encima de la sección: el origen de los dibujos está en el borde de la sección
  const medir = (ancho: number, alto: number, resolucion: number, margen: number, nitido: boolean) => {
    dpr = resolucion;
    alza = margen;
    fino = nitido;
    lienzo.width = Math.round(ancho * dpr);
    lienzo.height = Math.round(alto * dpr);
  };
  const limpiar = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
  };
  const situar = (x: number, y: number) => ctx.setTransform(dpr, 0, 0, dpr, x * dpr, (y + alza) * dpr);

  const girar = (fotos: HTMLImageElement[], x: number, y: number, medio: number, angulo: number, dientes: number, alfa: number) => {
    ctx.imageSmoothingQuality = medio < 130 ? 'medium' : 'low'; // de lejos, los dientes sin dientes de sierra
    const diente = TAU / dientes,
      f = ((((angulo / diente) % 1) + 1) % 1) * FOTOS,
      i = Math.floor(f) % FOTOS,
      t = f - Math.floor(f);
    const poner = (img: HTMLImageElement, resto: number, opaco: number) => {
      const c = Math.cos(resto) * dpr,
        s = Math.sin(resto) * dpr;
      ctx.setTransform(c, s, -s, c, x * dpr, (y + alza) * dpr);
      ctx.globalAlpha = opaco;
      ctx.drawImage(img, -medio, -medio, 2 * medio, 2 * medio);
    };
    poner(fotos[i], (t * diente) / FOTOS, alfa);
    if (t > 0.03 && medio > 70 && fino) poner(fotos[(i + 1) % FOTOS], ((t - 1) * diente) / FOTOS, alfa * t);
  };
  const rueda = (x: number, y: number, medio: number, angulo: number, alfa: number) => girar(ruedas, x, y, medio, angulo, DIENTES_RUEDA, alfa);
  const pieza = (x: number, y: number, medio: number, angulo: number, alfa: number) => girar(piezas, x, y, medio, angulo, DIENTES_PIEZA, alfa);

  // sombra suave bajo la pieza: sobre el negro no se nota, sobre el papel la despega
  const apoyo = (x: number, y: number, medio: number, alfa: number) => {
    situar(x, y);
    ctx.globalAlpha = alfa;
    ctx.drawImage(halo, -medio, -medio, medio * 2, medio * 2);
  };

  const ventana = (k: number, x: number, y: number, radio: number, alfa: number) => {
    const v = videos[k],
      vivo = v && v.readyState >= 2,
      fuente = vivo ? v : carteles[k];
    situar(x, y);
    ctx.globalAlpha = alfa;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, radio, 0, TAU);
    ctx.clip();
    ctx.fillStyle = '#0b0b0b';
    ctx.fillRect(-radio, -radio, 2 * radio, 2 * radio);
    const w = vivo ? v.videoWidth : (fuente as HTMLImageElement)?.naturalWidth,
      h = vivo ? v.videoHeight : (fuente as HTMLImageElement)?.naturalHeight;
    if (w && h) {
      const e = (2 * radio) / Math.min(w, h);
      ctx.drawImage(fuente!, (-w * e) / 2, (-h * e) / 2, w * e, h * e);
    }
    if (vivo) {
      // del cartel al vídeo sin salto
      const paso = (performance.now() - (nacio[k] ??= performance.now())) / 450;
      if (paso < 1 && carteles[k]?.naturalWidth) {
        ctx.globalAlpha = alfa * (1 - paso);
        ctx.drawImage(carteles[k], -radio, -radio, 2 * radio, 2 * radio);
        ctx.globalAlpha = alfa;
      }
    }
    // la pared del engranaje da sombra sobre lo que hay dentro
    ctx.drawImage(sombra, -radio, -radio, 2 * radio, 2 * radio);
    ctx.restore();
  };

  // oscurece lo ya pintado dentro de un círculo, sin tocar lo que hay detrás del lienzo
  const velar = (x: number, y: number, radio: number, alfa: number) => {
    if (alfa <= 0) return;
    ctx.globalCompositeOperation = 'source-atop';
    situar(x, y);
    ctx.globalAlpha = alfa;
    ctx.fillStyle = '#0b0b0b';
    ctx.beginPath();
    ctx.arc(0, 0, radio, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  };

  // El anillo naranja, cerrado en `parte` de la vuelta
  const anillo = (x: number, y: number, radio: number, parte: number, alfa: number, grosor: number) => {
    if (alfa <= 0) return;
    situar(x, y);
    ctx.globalAlpha = alfa;
    ctx.lineWidth = grosor;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ff9900';
    ctx.beginPath();
    ctx.arc(0, 0, radio, -Math.PI / 2, -Math.PI / 2 + TAU * parte);
    ctx.stroke();
  };

  return {
    lienzo,
    ctx,
    cargar,
    video,
    reproducir,
    medir,
    limpiar,
    rueda,
    pieza,
    apoyo,
    ventana,
    velar,
    anillo,
    listo: () => listo && lienzo.isConnected,
  };
}
