// «Servicios» en ordenador: el mecanismo completo, a la derecha de la lista de verbos.
// Al llegar a la sección, las seis piezas bajan y encajan una a una en la rueda central, y con cada una se enciende su verbo.
// Al pararse en un verbo o en una pieza, la cámara se acerca a ella y la fila se abre. En reposo, la de la rueda central.
import { DIENTE, encaje, frena, gearKit, limite, MARCO_PIEZA, MARCO_RUEDA, PIEZAS, RP, RS, SEPARACION, suave, TAU } from './gear-kit';
import { HOVER_WAIT, pageRest } from './hover-intent';
import { pauseButton, renew } from './pause-button';

const RUEDA = PIEZAS, // el último servicio es la rueda
  SITIOS = [0, 1, 5, 2, 4, 3].map((turno) => turno * SEPARACION), // de arriba abajo, en el orden de la lista
  RADIO = RS + 2 * RP + DIENTE, // del centro a la punta del último diente
  CERCA = 0.13, // cuánto se acerca la cámara
  BAJADA = 1.1; // segundos que tarda en posarse cada pieza

export function serviceMechanism(root: HTMLElement) {
  const kit = gearKit(root, () => pedir()),
    { lienzo, ctx } = kit;
  const seccion = root.closest('section')!,
    marco = root.querySelector<HTMLElement>('[data-frame]')!,
    filas = [...root.querySelectorAll<HTMLAnchorElement>('[data-panel]')],
    boton = renew<HTMLButtonElement>(root, ':scope > [data-pause]'),
    quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const centros = filas.map(() => ({ x: 0, y: 0, r: 0 })), // dónde se ve cada pieza, en el lienzo
    pesos = filas.map((_, k) => Number(k === RUEDA)), // cuánto protagonismo tiene cada una
    llegadas = filas.map(() => Number(quieto)), // 0 fuera, 1 encajada
    puestas = filas.map(() => false);
  let ancho = 0,
    alto = 0,
    cx = 0,
    cy = 0,
    unidad = 1,
    giro = 0,
    ritmo = 0,
    activa = RUEDA,
    visible = false,
    pausado = false,
    antes = 0,
    pasada = 0,
    pedido = 0,
    nivel = 0,
    media = 16,
    turno = false;

  const medir = () => {
    const caja = lienzo.getBoundingClientRect(),
      m = marco.getBoundingClientRect();
    if (!caja.width) return;
    ancho = caja.width;
    alto = caja.height;
    unidad = Math.min(m.width / (2 * ((RS + RP) * Math.sin(SEPARACION) + RP + DIENTE)), m.height / (2 * RADIO));
    cx = m.left - caja.left + m.width / 2;
    cy = m.top - caja.top + m.height / 2;
    const nitidez = Math.min(2, Math.sqrt(3.6e6 / (ancho * alto))) * [1, 0.75, 0.55][nivel];
    kit.medir(ancho, alto, Math.min(nitidez, devicePixelRatio || 1), 0, nivel < 2);
    turno = true; // al cambiar de tamaño el lienzo se borra: el siguiente cuadro no se salta
    pedir();
  };

  const lado = (k: number) => (k === RUEDA ? [0, 0] : [Math.sin(SITIOS[k]) * (RS + RP), -Math.cos(SITIOS[k]) * (RS + RP)]);

  const pintar = () => {
    const cerca = pesos.reduce((suma, peso, k) => suma + (k === RUEDA ? 0 : peso), 0),
      zoom = 1 + CERCA * cerca,
      escala = unidad * zoom;
    // la cámara se acerca sin mover del sitio la pieza elegida
    let x0 = 0,
      y0 = 0;
    pesos.forEach((peso, k) => {
      const [x, y] = lado(k);
      x0 -= x * unidad * CERCA * peso;
      y0 -= y * unidad * CERCA * peso;
    });
    const mx = cx + x0,
      my = cy + y0,
      luz = suave(llegadas[RUEDA]);
    kit.limpiar();
    kit.rueda(mx, my, MARCO_RUEDA * escala, giro, 1);
    ctx.globalCompositeOperation = 'lighter'; // sobre el negro, el acero necesita más luz
    kit.rueda(mx, my, MARCO_RUEDA * escala, giro, 0.85);
    ctx.globalCompositeOperation = 'source-over';
    if (luz) kit.ventana(RUEDA, mx, my, RS * escala * 0.7, luz);
    kit.velar(mx, my, MARCO_RUEDA * escala, 0.55 * cerca);
    if (luz) kit.anillo(mx, my, RS * escala * 0.7, luz * pesos[RUEDA], pesos[RUEDA], 0.032 * escala);
    centros[RUEDA] = { x: mx, y: my, r: RS * escala };
    // la elegida se pinta la última, por encima de las demás
    [...Array(PIEZAS).keys()]
      .sort((a, b) => pesos[a] - pesos[b] || a - b)
      .forEach((k) => {
        const llega = frena(llegadas[k]),
          altura = 1 - llega,
          aire = k ? 1 : 0.3, // la de arriba asoma sobre el papel: baja casi en su sitio, para no pasar por encima del texto
          e = escala * (1 + altura * 0.42 * aire), // baja hacia la rueda
          beta = SITIOS[k] + altura * 0.3,
          distancia = (RS + RP) * escala + altura * unidad * 0.62 * aire,
          x = mx + Math.sin(beta) * distancia,
          y = my - Math.cos(beta) * distancia,
          alfa = limite(llega * 3.2);
        centros[k] = { x, y, r: llega > 0.95 ? RP * e : 0 };
        if (alfa <= 0) return;
        kit.apoyo(x + altura * unidad * 0.3, y + (0.08 + altura * 0.75) * unidad, MARCO_PIEZA * e * 1.1, alfa * (1 - altura * 0.5));
        kit.ventana(k, x, y, RP * e * 0.835, alfa);
        kit.pieza(x, y, MARCO_PIEZA * e, encaje(beta, giro) + altura * 1.1, alfa);
        kit.velar(x, y, MARCO_PIEZA * e, 0.58 * cerca * (1 - pesos[k]));
        kit.anillo(x, y, RP * e * 0.815, pesos[k], pesos[k], 0.032 * e);
      });
    ctx.globalAlpha = 1;
    kit.reproducir((k) => visible && !pausado && !quieto && llegadas[k] > 0.02);
  };

  const cuadro = (ahora: number) => {
    pedido = 0;
    const entre = ahora - pasada;
    pasada = ahora;
    if (!kit.listo() || !ancho) return;
    // si el equipo va justo, baja la resolución
    if (entre < 400 && llegadas[RUEDA] === 1) {
      media += (entre - media) * 0.05;
      if (media > [27, 40, 1e9][nivel]) {
        nivel++;
        media = 16;
        medir();
      }
    }
    const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000 || 0)),
      marcha = visible && !pausado && !quieto,
      arriba = lienzo.getBoundingClientRect().top + cy,
      // cada pieza espera a que se vea su sitio y a que la anterior esté bajando; la rueda se abre cuando están todas
      toca = llegadas.map(
        (_, k) => quieto || ((!k || llegadas[k - 1] > (k === RUEDA ? 0.8 : 0.24)) && arriba + (lado(k)[1] + RP * 0.3) * unidad < innerHeight),
      ),
      cambia = toca.some((si, k) => llegadas[k] !== Number(si)) || pesos.some((peso, k) => peso !== Number(k === activa));
    turno = !turno;
    if (marcha && turno && !cambia && ritmo < 0.4) return pedir(); // en reposo basta con 30 por segundo
    antes = ahora;
    filas.forEach((fila, k) => {
      llegadas[k] = limite(llegadas[k] + (toca[k] ? dt / BAJADA : -dt / 0.5));
      const puesta = llegadas[k] > (k === RUEDA ? 0.1 : 0.45);
      if (puesta === puestas[k]) return;
      puestas[k] = puesta;
      fila.classList.toggle('is-in', puesta);
      if (puesta) ritmo = Math.max(ritmo, k === RUEDA ? 1.5 : 0.7); // cada pieza que encaja da un empujón a la rueda
    });
    pesos.forEach((peso, k) => {
      const hasta = Number(k === activa),
        falta = hasta - peso;
      pesos[k] = quieto || Math.abs(falta) < 0.002 ? hasta : peso + falta * (1 - Math.exp(-dt * 7));
    });
    ritmo += (0.05 + 0.11 * llegadas[RUEDA] - ritmo) * Math.min(1, dt * 1.4);
    if (marcha) giro += dt * ritmo;
    pintar();
    if (marcha || (visible && cambia)) pedir();
  };
  function pedir() {
    pedido ||= requestAnimationFrame(cuadro);
  }

  /* ---------- Elegir un servicio ---------- */
  const elegir = (k: number | null) => {
    const nueva = k ?? RUEDA;
    root.classList.toggle('is-picking', k !== null);
    if (nueva === activa) return;
    activa = nueva;
    filas.forEach((fila, i) => fila.classList.toggle('is-open', i === activa));
    if (k !== null) ritmo = Math.max(ritmo, 0.45);
    antes = performance.now();
    pedir();
  };
  const pieza = (ev: MouseEvent) => {
    const c = lienzo.getBoundingClientRect(),
      x = ev.clientX - c.left,
      y = ev.clientY - c.top;
    return centros.findIndex((p) => p.r && Math.hypot(x - p.x, y - p.y) < p.r);
  };
  const fila = (destino: EventTarget | null) => filas.indexOf((destino as Element).closest?.('[data-panel]') as HTMLAnchorElement);

  // Como en el resto de la web, nada se enciende al pasar de largo ni con la página en movimiento
  const reposo = pageRest();
  let candidata: number | null = null,
    espera = 0,
    dedo = false;
  const armar = () => {
    clearTimeout(espera);
    espera = window.setTimeout(() => (reposo() < HOVER_WAIT ? armar() : elegir(candidata)), candidata === null ? 2.5 * HOVER_WAIT : HOVER_WAIT);
  };
  const proponer = (k: number | null) => {
    if (k === candidata) return;
    candidata = k;
    armar();
  };
  seccion.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse' || !kit.listo()) return;
    const enFila = fila(ev.target),
      enPieza = enFila < 0 && !(ev.target as Element).closest('a, button, p, h2, h3') ? pieza(ev) : -1;
    seccion.classList.toggle('is-on-gear', enPieza >= 0);
    proponer(enFila >= 0 ? enFila : enPieza >= 0 ? enPieza : null);
  });
  seccion.addEventListener('pointerleave', () => {
    seccion.classList.remove('is-on-gear');
    proponer(null);
  });
  root.addEventListener('focusin', (ev) => {
    const k = fila(ev.target);
    if (k < 0 || !(ev.target as Element).matches(':focus-visible')) return;
    clearTimeout(espera);
    elegir((candidata = k));
  });
  root.addEventListener('focusout', () => proponer(null));

  // Con el dedo, el primer toque abre la fila y el segundo lleva al servicio. Las piezas llevan al mismo sitio que su fila.
  addEventListener('pointerdown', (ev) => (dedo = ev.pointerType === 'touch'), { passive: true });
  seccion.addEventListener('click', (ev) => {
    if (!ev.isTrusted || !kit.listo()) return;
    const enFila = fila(ev.target),
      k = enFila >= 0 ? enFila : (ev.target as Element).closest('a, button, p, h2, h3') ? -1 : pieza(ev);
    if (k < 0) return;
    if (dedo && k !== activa) {
      ev.preventDefault();
      elegir((candidata = k));
    } else if (enFila < 0) {
      const { ctrlKey, metaKey, shiftKey } = ev;
      filas[k].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey, metaKey, shiftKey }));
    }
  });

  new ResizeObserver(medir).observe(lienzo);
  addEventListener(
    'scroll',
    () => {
      if (visible) pedir();
    },
    { passive: true },
  );
  new IntersectionObserver(
    ([v]) => {
      if (v.isIntersecting) kit.cargar();
    },
    { rootMargin: '900px 0px' },
  ).observe(root);
  new IntersectionObserver(([v]) => {
    visible = v.isIntersecting;
    antes = performance.now();
    visible ? pedir() : kit.reproducir(() => false);
  }).observe(lienzo);
  pauseButton(boton, (pausa) => {
    pausado = pausa;
    antes = performance.now();
    pedir();
  });
  filas.forEach((f, k) => f.classList.toggle('is-open', k === RUEDA));
}
