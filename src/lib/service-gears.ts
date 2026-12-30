// «Servicios» en el móvil: seis engranajes que encajan en una rueda central y, al final, la cámara se aleja.
// Los engranajes son fotogramas de un render 3D (seis por diente, así el brillo no gira con la pieza) y dentro va vídeo real.
// La pista ([data-track]) es la misma lista de servicios del ordenador; `ir` la lleva a un servicio.
import { pauseButton } from './pause-button';

const DIENTES_PIEZA = 36,
  DIENTES_RUEDA = 48,
  FOTOS = 6,
  PIEZAS = 6;
const RP = 1.15,
  RS = (RP * DIENTES_RUEDA) / DIENTES_PIEZA,
  DIENTE = ((2 * Math.PI * RP) / DIENTES_PIEZA) * 0.34;
const MARCO_PIEZA = (RP + DIENTE) * 1.03,
  MARCO_RUEDA = (RS + DIENTE) * 1.03; // medio lado de cada fotograma, en las mismas unidades
const SEPARACION = Math.PI / 3,
  TAU = 2 * Math.PI;
const limite = (n: number) => Math.min(1, Math.max(0, n));
const suave = (n: number) => {
  const t = limite(n);
  return t * t * (3 - 2 * t);
};
const frena = (n: number) => 1 - (1 - limite(n)) ** 3;
const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;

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

export function serviceGears(root: HTMLElement, ir: (servicio: number) => void) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!,
    ctx = lienzo.getContext('2d')!;
  const pista = root.querySelector<HTMLElement>('[data-track]')!,
    paneles = [...pista.querySelectorAll<HTMLElement>('[data-panel]')];
  const boton = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const clips = (root.dataset.clips ?? '').split(' ').filter(Boolean);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let halo: HTMLCanvasElement, sombra: HTMLCanvasElement;
  const piezas: HTMLImageElement[] = [],
    rueda: HTMLImageElement[] = [],
    carteles: HTMLImageElement[] = [],
    videos: (HTMLVideoElement | undefined)[] = [],
    nacio: number[] = [];
  const centros: { x: number; y: number; r: number }[] = []; // dónde está cada pieza, para poder tocarla al final
  let ancho = 0,
    alto = 0,
    alza = 0,
    dpr = 1,
    paso = 1,
    listo = false,
    cerca = false,
    visible = false,
    pausado = false,
    giro = 0,
    ritmo = 0.1,
    entrada = 0,
    completo = false,
    antes = 0,
    pedido = 0;
  let nivel = 0,
    media = 16,
    pasada = 0,
    movido = 0,
    turno = false; // si el móvil va justo, baja la resolución; en reposo pinta a 30 por segundo

  const medir = () => {
    const caja = lienzo.getBoundingClientRect();
    if (!caja.width) return;
    ancho = caja.width;
    alto = caja.height;
    dpr = Math.min([2, 1.5, 1.1][nivel], devicePixelRatio || 1);
    alza = parseFloat(getComputedStyle(root).getPropertyValue('--rise')) || 0;
    paso = paneles[1].offsetLeft - paneles[0].offsetLeft || 1;
    lienzo.width = Math.round(ancho * dpr);
    lienzo.height = Math.round(alto * dpr);
    turno = true; // al cambiar de tamaño el lienzo se borra: el siguiente cuadro no se salta
    pedir();
  };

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
      rueda.push(imagen(`/images/servicios/rueda-${i}.webp`));
    }
    clips.forEach((clip) => {
      const cartel = imagen(`/videos/servicios/${clip}.webp`);
      cartel.onload = () => pedir();
      carteles.push(cartel);
    });
    Promise.all([...piezas, ...rueda].map((img) => img.decode()))
      .then(() => {
        listo = true;
        root.classList.add('is-live');
        pedir();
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

  // Solo se reproducen los que se ven; el siguiente se va cargando
  const turnos = (a: number) => {
    const marcha = visible && !pausado && !quieto.matches,
      final = a > 5.3;
    for (let k = 0; k < clips.length; k++) {
      const toca = marcha && (final || Math.abs(a - k) < 0.98);
      if (toca) {
        const v = video(k);
        if (v?.paused) v.play().catch(() => {});
      } else if (videos[k] && !videos[k]!.paused) videos[k]!.pause();
    }
    if (marcha && !final) video(Math.min(6, Math.round(a) + 1));
  };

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
    if (t > 0.03 && medio > 70 && nivel < 2) poner(fotos[(i + 1) % FOTOS], ((t - 1) * diente) / FOTOS, alfa * t);
  };
  const ventana = (k: number, x: number, y: number, radio: number, alfa: number) => {
    const v = videos[k],
      vivo = v && v.readyState >= 2,
      fuente = vivo ? v : carteles[k];
    ctx.setTransform(dpr, 0, 0, dpr, x * dpr, (y + alza) * dpr);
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

  // El anillo se cierra un tramo con cada pieza que encaja; en la última está completo
  const anillo = (x: number, y: number, radio: number, parte: number, alfa: number, grosor: number) => {
    if (alfa <= 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, x * dpr, (y + alza) * dpr);
    ctx.globalAlpha = alfa;
    ctx.lineWidth = grosor;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ff9900';
    ctx.beginPath();
    ctx.arc(0, 0, radio, -Math.PI / 2, -Math.PI / 2 + TAU * parte);
    ctx.stroke();
  };

  const pintar = () => {
    const a = limite(pista.scrollLeft / (paso * 6)) * 6,
      e = ancho / 390,
      lejos = suave(a - 5);
    const escala = ((160 * e) / RP) * (356 / (2 * (RS + 2 * RP + DIENTE)) / (160 / RP)) ** lejos;
    const cx = ancho / 2,
      cy = mezcla((140 + 160) * e + RS * ((160 * e) / RP), 143 * e, lejos);
    const orbita = -a * SEPARACION,
      central = giro + 1.9 * orbita;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    girar(rueda, cx, cy, MARCO_RUEDA * escala, central, DIENTES_RUEDA, 1);
    if (lejos) {
      ctx.globalCompositeOperation = 'lighter';
      girar(rueda, cx, cy, MARCO_RUEDA * escala, central, DIENTES_RUEDA, 0.85 * lejos);
      ctx.globalCompositeOperation = 'source-over';
    } // de lejos, el acero necesita más luz
    const luz = suave((a - 5.3) / 0.55);
    if (luz > 0) {
      const r = RS * escala * 0.7;
      ventana(6, cx, cy, r, luz);
      anillo(cx, cy, r, luz, luz, 3);
    }
    for (let k = 0; k < PIEZAS; k++) {
      const llega = k ? frena((a - (k - 1) - 0.1) / 0.78) : frena(entrada);
      if (llega <= 0) continue;
      const beta = orbita + k * SEPARACION + (k ? 0 : (1 - llega) * 1.15);
      const lejania = (RS + RP) * escala + (k ? (1 - llega) * ancho * 0.7 : 0);
      const x = cx + lejania * Math.sin(beta),
        y = cy - lejania * Math.cos(beta),
        medio = MARCO_PIEZA * escala;
      if (x + medio < 0 || x - medio > ancho || y - medio > alto || y + medio < -alza) continue;
      const vuelta = beta + Math.PI + ((beta - central) * DIENTES_RUEDA - Math.PI) / DIENTES_PIEZA; // un diente de una, en el hueco de la otra
      // sombra suave: sobre el negro no se nota, sobre el papel despega la pieza
      ctx.setTransform(dpr, 0, 0, dpr, x * dpr, (y + alza + 9 * e) * dpr);
      ctx.globalAlpha = limite(llega * 2);
      ctx.drawImage(halo, -medio * 1.1, -medio * 1.1, medio * 2.2, medio * 2.2);
      ventana(k, x, y, RP * escala * 0.835, limite(llega * 2));
      girar(piezas, x, y, medio, vuelta, DIENTES_PIEZA, limite(llega * 2));
      centros[k] = { x, y, r: medio };
      if (!lejos) anillo(x, y, RP * escala * 0.815, (k + 1) / 7, Math.min(llega, 1 - Math.abs(a - k) * 2.4), 3.5 * e);
    }
    ctx.globalAlpha = 1;
    turnos(a);
  };

  const cuadro = (ahora: number) => {
    pedido = 0;
    const entre = ahora - pasada;
    pasada = ahora;
    if (listo && entre < 400 && entrada === 1) {
      media += (entre - media) * 0.05;
      if (media > [42, 60, 1e9][nivel]) {
        nivel++;
        media = 16;
        medir();
      }
    }
    const marcha = visible && !pausado && !quieto.matches;
    turno = !turno;
    if (listo && marcha && turno && entrada === 1 && ahora - movido > 250 && ritmo < 0.5) return pedir();
    const dt = Math.min(0.05, (ahora - antes) / 1000 || 0);
    antes = ahora;
    if (!listo || !ancho) return;
    // al completarse arranca con fuerza y luego se asienta
    const lleno = pista.scrollLeft > paso * 5.6;
    if (lleno !== completo) {
      completo = lleno;
      if (lleno) ritmo = 1.5;
    }
    ritmo += ((completo ? 0.26 : 0.1) - ritmo) * Math.min(1, dt * 1.3);
    if (marcha) giro += dt * ritmo;
    entrada = quieto.matches ? 1 : visible ? Math.min(1, entrada + dt / 1.6) : entrada;
    pintar();
    if (marcha || (visible && entrada < 1)) pedir();
  };
  function pedir() {
    pedido ||= requestAnimationFrame(cuadro);
  }

  new ResizeObserver(medir).observe(lienzo);
  pista.addEventListener(
    'scroll',
    () => {
      movido = performance.now();
      turno = false;
      pedir();
    },
    { passive: true },
  );
  new IntersectionObserver(
    ([v]) => {
      if (v.isIntersecting) cargar();
    },
    { rootMargin: '900px 0px' },
  ).observe(root);
  new IntersectionObserver(
    ([v]) => {
      visible = v.isIntersecting;
      antes = performance.now();
      visible ? pedir() : turnos(-9);
    },
    { threshold: 0.25 },
  ).observe(lienzo);
  // Todo el panel es un enlace al servicio, menos los engranajes: con el mecanismo completo, tocar una pieza lleva a su panel
  pista.addEventListener('click', (evento) => {
    const caja = lienzo.getBoundingClientRect();
    const titulo = (evento.target as HTMLElement).closest('[data-panel]')?.firstElementChild;
    const delTeclado = evento.detail === 0;
    if (!caja.width || !titulo || delTeclado || evento.clientY >= titulo.getBoundingClientRect().top - 12) return;
    evento.preventDefault();
    if (!completo) return;
    const x = evento.clientX - caja.left;
    const y = evento.clientY - caja.top - alza;
    const pieza = centros.findIndex((c) => c && Math.hypot(x - c.x, y - c.y) < c.r);
    if (pieza >= 0) ir(pieza);
  });
  pauseButton(boton, (pausa) => {
    pausado = pausa;
    antes = performance.now();
    pedir();
  });
}
