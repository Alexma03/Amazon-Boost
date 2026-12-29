const quieto = matchMedia('(prefers-reduced-motion: reduce)');

// Pista horizontal con el desplazamiento propio del móvil: el dedo, la inercia y el tope los pone el navegador.
function carrusel(root: HTMLElement) {
  const pista = root.querySelector<HTMLElement>('[data-pista]')!;
  const paneles = [...pista.querySelectorAll<HTMLElement>('[data-panel]')];
  const botones = root.querySelectorAll<HTMLButtonElement>('[data-ir]');
  const cuenta = root.querySelector<HTMLElement>('[data-cuenta]');
  const verbos = root.querySelectorAll<SVGTextElement>('[data-verbo]');
  const vuelta = root.hasAttribute('data-vuelta');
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
    verbos.forEach((verbo, k) => verbo.classList.toggle('is-on', k === i));
    if (cuenta) cuenta.textContent = `${i + 1} / ${paneles.length}`;
    if (!vuelta) root.querySelectorAll<HTMLButtonElement>('[data-mover]').forEach((boton) => { boton.disabled = boton.dataset.mover === '1' ? i === paneles.length - 1 : i === 0; });
  };
  const ir = (i: number) => {
    const total = paneles.length, destino = vuelta ? (i + total) % total : Math.min(total - 1, Math.max(0, i));
    pista.scrollTo({ left: paneles[destino].offsetLeft - paneles[0].offsetLeft, behavior: quieto.matches ? 'instant' : 'smooth' });
  };

  pista.addEventListener('scroll', () => { pedido ||= requestAnimationFrame(marcar); }, { passive: true });
  botones.forEach((boton) => boton.addEventListener('click', () => ir(Number(boton.dataset.ir))));
  root.querySelectorAll<HTMLButtonElement>('[data-mover]').forEach((boton) => boton.addEventListener('click', () => ir(actual + Number(boton.dataset.mover))));
  if (vuelta) pista.addEventListener('click', (evento) => {
    const caja = pista.getBoundingClientRect(), x = (evento.clientX - caja.left) / caja.width;
    if (evento.clientY - caja.top < caja.width * .24 && (x < .36 || x > .64)) ir(actual + (x < .5 ? -1 : 1));
  });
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

export function montar() {
  document.querySelectorAll<HTMLElement>('[data-carrusel]').forEach(carrusel);
  document.querySelectorAll<HTMLElement>('[data-acordeon]').forEach(acordeon);
  // Los dibujos se animan la primera vez que se ven, no antes
  const visto = new IntersectionObserver((entradas) => entradas.forEach((entrada) => { if (entrada.isIntersecting) { entrada.target.classList.add('is-visto'); visto.unobserve(entrada.target); } }), { threshold: .3 });
  document.querySelectorAll('[data-carrusel]').forEach((root) => visto.observe(root));
}
