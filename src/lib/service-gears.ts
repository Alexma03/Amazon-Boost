// «Servicios» en el móvil: seis engranajes que encajan en una rueda central y, al final, la cámara se aleja.
// La pista ([data-track]) es la misma lista de servicios del ordenador; `ir` la lleva a un servicio.
import { DIENTE, encaje, frena, gearKit, limite, MARCO_PIEZA, MARCO_RUEDA, mezcla, PIEZAS, RP, RS, SEPARACION, suave } from './gear-kit';
import { pauseButton, renew } from './pause-button';

export function serviceGears(root: HTMLElement, ir: (servicio: number) => void) {
  const kit = gearKit(root, () => pedir()),
    { lienzo, ctx } = kit;
  const pista = root.querySelector<HTMLElement>('[data-track]')!,
    paneles = [...pista.querySelectorAll<HTMLElement>('[data-panel]')];
  const boton = renew<HTMLButtonElement>(root, '[data-pause]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const centros: { x: number; y: number; r: number }[] = []; // dónde está cada pieza, para poder tocarla al final
  let ancho = 0,
    alto = 0,
    alza = 0,
    paso = 1,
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
    alza = parseFloat(getComputedStyle(root).getPropertyValue('--rise')) || 0;
    paso = paneles[1].offsetLeft - paneles[0].offsetLeft || 1;
    kit.medir(ancho, alto, Math.min([2, 1.5, 1.1][nivel], devicePixelRatio || 1), alza, nivel < 2);
    turno = true; // al cambiar de tamaño el lienzo se borra: el siguiente cuadro no se salta
    pedir();
  };

  // Solo se reproducen los que se ven; el siguiente se va cargando
  const turnos = (a: number) => {
    const marcha = visible && !pausado && !quieto.matches,
      final = a > 5.3;
    kit.reproducir((k) => marcha && (final || Math.abs(a - k) < 0.98));
    if (marcha && !final) kit.video(Math.min(6, Math.round(a) + 1));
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
    kit.limpiar();
    kit.rueda(cx, cy, MARCO_RUEDA * escala, central, 1);
    if (lejos) {
      ctx.globalCompositeOperation = 'lighter';
      kit.rueda(cx, cy, MARCO_RUEDA * escala, central, 0.85 * lejos);
      ctx.globalCompositeOperation = 'source-over';
    } // de lejos, el acero necesita más luz
    const luz = suave((a - 5.3) / 0.55);
    if (luz > 0) {
      const r = RS * escala * 0.7;
      kit.ventana(6, cx, cy, r, luz);
      kit.anillo(cx, cy, r, luz, luz, 3); // con la última, el anillo se cierra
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
      kit.apoyo(x, y + 9 * e, medio * 1.1, limite(llega * 2));
      kit.ventana(k, x, y, RP * escala * 0.835, limite(llega * 2));
      kit.pieza(x, y, medio, encaje(beta, central), limite(llega * 2));
      centros[k] = { x, y, r: medio };
      if (!lejos) kit.anillo(x, y, RP * escala * 0.815, (k + 1) / 7, Math.min(llega, 1 - Math.abs(a - k) * 2.4), 3.5 * e);
    }
    ctx.globalAlpha = 1;
    turnos(a);
  };

  const cuadro = (ahora: number) => {
    pedido = 0;
    const entre = ahora - pasada;
    pasada = ahora;
    if (kit.listo() && entre < 400 && entrada === 1) {
      media += (entre - media) * 0.05;
      if (media > [42, 60, 1e9][nivel]) {
        nivel++;
        media = 16;
        medir();
      }
    }
    const marcha = visible && !pausado && !quieto.matches;
    turno = !turno;
    if (kit.listo() && marcha && turno && entrada === 1 && ahora - movido > 250 && ritmo < 0.5) return pedir();
    const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000 || 0));
    antes = ahora;
    if (!kit.listo() || !ancho) return;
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
      if (v.isIntersecting) kit.cargar();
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
