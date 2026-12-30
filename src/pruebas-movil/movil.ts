import { mecanismo } from './mecanismo';

const quieto = matchMedia('(prefers-reduced-motion: reduce)');

// Pista horizontal con el desplazamiento propio del móvil: el dedo, la inercia y el tope los pone el navegador.
function carrusel(root: HTMLElement) {
  const pista = root.querySelector<HTMLElement>('[data-pista]')!;
  const paneles = [...pista.querySelectorAll<HTMLElement>('[data-panel]')];
  const botones = root.querySelectorAll<HTMLButtonElement>('[data-ir]');
  const cuenta = root.querySelector<HTMLElement>('[data-cuenta]');
  let actual = -1, pedido = 0;

  const marcar = () => {
    pedido = 0;
    const paso = paneles[1].offsetLeft - paneles[0].offsetLeft;
    if (!paso) return;
    const avance = pista.scrollLeft / paso;
    root.style.setProperty('--avance', avance.toFixed(4));
    const fin = pista.scrollLeft >= pista.scrollWidth - pista.clientWidth - 2;
    const i = fin ? paneles.length - 1 : Math.min(paneles.length - 1, Math.max(0, Math.round(avance)));
    if (i === actual) return;
    actual = i;
    paneles.forEach((panel, k) => panel.classList.toggle('is-on', k === i));
    botones.forEach((boton, k) => boton.setAttribute('aria-pressed', String(k === i)));
    if (cuenta) cuenta.textContent = `${i + 1} / ${paneles.length}`;
    root.querySelectorAll<HTMLButtonElement>('[data-mover]').forEach((boton) => { boton.disabled = boton.dataset.mover === '1' ? i === paneles.length - 1 : i === 0; });
  };
  const ir = (i: number) => {
    const destino = Math.min(paneles.length - 1, Math.max(0, i));
    pista.scrollTo({ left: paneles[destino].offsetLeft - paneles[0].offsetLeft, behavior: quieto.matches ? 'instant' : 'smooth' });
  };

  pista.addEventListener('scroll', () => { pedido ||= requestAnimationFrame(marcar); }, { passive: true });
  botones.forEach((boton) => boton.addEventListener('click', () => ir(Number(boton.dataset.ir))));
  root.querySelectorAll<HTMLButtonElement>('[data-mover]').forEach((boton) => boton.addEventListener('click', () => ir(actual + Number(boton.dataset.mover))));
  root.addEventListener('ir', (evento) => ir((evento as CustomEvent<number>).detail));
  new ResizeObserver(marcar).observe(pista);
}

// Filas que se abren de una en una. Al cerrar la anterior se corrige el desplazamiento, así la fila tocada no se mueve del sitio.
function acordeon(root: HTMLElement) {
  const filas = [...root.querySelectorAll<HTMLElement>('[data-fila]')];
  const abrir = (fila: HTMLElement, abierta: boolean) => {
    fila.classList.toggle('is-open', abierta);
    fila.querySelector('button')!.setAttribute('aria-expanded', String(abierta));
    fila.querySelector<HTMLElement>('.pm-cuerpo')!.inert = !abierta;
  };
  filas.forEach((fila) => {
    abrir(fila, false);
    fila.querySelector('button')!.addEventListener('click', () => {
      const antes = fila.getBoundingClientRect().top, abierta = fila.classList.contains('is-open');
      root.classList.add('sin-paso');
      filas.forEach((otra) => { if (otra !== fila && otra.classList.contains('is-open')) abrir(otra, false); });
      const salto = fila.getBoundingClientRect().top - antes;
      if (salto) scrollBy({ top: salto, behavior: 'instant' });
      root.classList.remove('sin-paso');
      abrir(fila, !abierta);
    });
  });
}

// Los dibujos solo se mueven cuando se ven. Al entrar en pantalla empiezan de nuevo; la pausa vale para todos.
function ilustraciones(root: HTMLElement) {
  const paneles = [...root.querySelectorAll<HTMLElement>('[data-ilus]')], botones = root.querySelectorAll<HTMLButtonElement>('[data-pausa]');
  const visibles = new Set<HTMLElement>(), seguir = !root.hasAttribute('data-carrusel');
  let pausado = false;
  // En pausa, el dibujo que ya se veía se congela; el que aparece después sale completo, no vacío.
  const poner = (panel: HTMLElement) => { panel.dataset.motion = quieto.matches ? 'still' : !pausado ? (visibles.has(panel) ? 'running' : 'paused') : visibles.has(panel) && panel.dataset.motion === 'paused' ? 'paused' : 'still'; };
  const vista = new IntersectionObserver((entradas) => entradas.forEach(({ target, isIntersecting }) => {
    const panel = target as HTMLElement;
    if (isIntersecting) {
      if (!visibles.has(panel) && !seguir) panel.getAnimations({ subtree: true }).forEach((animacion) => { animacion.currentTime = 0; });
      visibles.add(panel);
    } else visibles.delete(panel);
    poner(panel);
  }), { threshold: .04 });
  paneles.forEach((panel) => vista.observe(panel));
  botones.forEach((boton) => boton.addEventListener('click', () => {
    pausado = !pausado;
    paneles.forEach((panel) => { panel.dataset.motion = pausado ? (visibles.has(panel) ? 'paused' : 'still') : visibles.has(panel) ? 'running' : 'paused'; });
    botones.forEach((otro) => { otro.setAttribute('aria-pressed', String(pausado)); otro.setAttribute('aria-label', pausado ? 'Reanudar animación' : 'Pausar animación'); });
  }));
}

// La cabecera de cada fila mide lo que mida su texto: el dibujo abierto se coloca justo debajo.
function medirCabezas(root: HTMLElement) {
  const medir = new ResizeObserver((entradas) => entradas.forEach(({ target }) => target.parentElement!.style.setProperty('--cabeza', `${(target as HTMLElement).offsetHeight}px`)));
  root.querySelectorAll<HTMLElement>('[data-cabeza]').forEach((cabeza) => medir.observe(cabeza));
}

export function montar() {
  document.querySelectorAll<HTMLElement>('[data-carrusel]').forEach(carrusel);
  document.querySelectorAll<HTMLElement>('[data-acordeon]').forEach((root) => { acordeon(root); medirCabezas(root); });
  document.querySelectorAll<HTMLElement>('[data-ilustraciones]').forEach(ilustraciones);
  document.querySelectorAll<HTMLElement>('[data-mecanismo]').forEach(mecanismo);
  // El 3D se pide al acercarse a la sección, y solo si el móvil puede; si no, se queda el dibujo de siempre
  document.querySelectorAll<HTMLElement>('[data-diorama]').forEach((root) => {
    if (quieto.matches || !document.createElement('canvas').getContext('webgl2')) return;
    const vista = new IntersectionObserver(([v]) => { if (!v.isIntersecting) return; vista.disconnect(); import('./diorama').then((m) => m.diorama(root)).catch(() => root.classList.remove('is-3d')); }, { rootMargin: '900px 0px' });
    vista.observe(root);
  });
}
