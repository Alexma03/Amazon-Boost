import type { gsap as Gsap } from 'gsap';

// GSAP lleva el scroll de la portada: suaviza la rueda en toda la página y, mientras la cabecera se ve,
// cada gesto avanza la mitad. Con el dedo solo interviene en los gestos que empiezan en la cabecera.
export const HEADER_SPEED = .5;

// Reparte un gesto entre el tramo lento (0 a edge) y el normal, para que el cambio de velocidad caiga justo en el borde.
export function advance(from: number, delta: number, edge: number, speed = HEADER_SPEED) {
  if (delta > 0) {
    if (from >= edge) return from + delta;
    const inside = (edge - from) / speed;
    return delta <= inside ? from + delta * speed : edge + (delta - inside);
  }
  if (from <= edge) return from + delta * speed;
  const outside = edge - from;
  return delta >= outside ? from + delta : edge + (delta - outside) * speed;
}

export function controlScroll(header: HTMLElement, gsap: typeof Gsap) {
  const page = document.documentElement, state = { y: scrollY };
  let tween: gsap.core.Tween | null = null, goal = scrollY, written = scrollY;
  const locked = () => page.classList.contains('scroll-parado');
  const edge = () => header.getBoundingClientRect().bottom + scrollY;
  const clamp = (y: number) => Math.max(0, Math.min(page.scrollHeight - innerHeight, y));
  const stop = () => { tween?.kill(); tween = null; };
  const write = (y: number) => { scrollTo({ top: y, behavior: 'instant' }); written = scrollY; };
  const glide = (to: number, duration: number) => {
    if (!tween) state.y = scrollY;
    goal = clamp(to); tween?.kill();
    tween = gsap.to(state, {
      y: goal, duration, ease: 'power3.out',
      // Si otro mueve la página (un enlace, la barra lateral), se le deja el mando.
      onUpdate: () => { if (Math.abs(scrollY - written) > 3) stop(); else write(state.y); },
      onComplete: () => { tween = null; },
    });
    written = scrollY;
  };
  // Ventanas abiertas y zonas con su propio scroll se mueven como siempre.
  const own = (target: EventTarget | null) => {
    for (let node = target instanceof Element ? target : null; node && node !== document.body && node !== page; node = node.parentElement) {
      if (node instanceof HTMLDialogElement || node.matches('textarea, select')) return true;
      if (node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY)) return true;
    }
    return !!document.querySelector('dialog:modal');
  };

  addEventListener('wheel', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || own(event.target)) return;
    event.preventDefault();
    if (locked()) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? innerHeight : 1);
    glide(advance(tween ? goal : scrollY, delta, edge()), .8);
  }, { passive: false });

  addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || own(event.target)) return;
    if (event.target instanceof Element && event.target.closest('input, [contenteditable], [role="tablist"], [role="listbox"], [role="slider"]')) return;
    const space = event.key === ' ' && !(event.target instanceof Element && event.target.closest('button, a, summary, video'));
    const step = event.key === 'ArrowDown' ? 90 : event.key === 'ArrowUp' ? -90 : event.key === 'PageDown' || (space && !event.shiftKey) ? innerHeight * .88 : event.key === 'PageUp' || space ? -innerHeight * .88 : 0;
    if (!step) return;
    event.preventDefault();
    if (!locked()) glide(advance(tween ? goal : scrollY, step, edge()), .8);
  });

  let touch: { x: number; y: number; last: number; time: number; speed: number; mine: boolean } | null = null;
  addEventListener('touchstart', (event) => {
    stop();
    const point = event.touches[0];
    touch = event.touches.length === 1 && scrollY < edge() && !own(event.target) ? { x: point.clientX, y: point.clientY, last: point.clientY, time: event.timeStamp, speed: 0, mine: false } : null;
  }, { passive: true });
  addEventListener('touchmove', (event) => {
    if (!touch) return;
    if (event.touches.length > 1 || !event.cancelable) { touch = null; return; }
    const point = event.touches[0], delta = touch.last - point.clientY;
    if (!touch.mine) {
      const across = Math.abs(point.clientX - touch.x), down = touch.y - point.clientY;
      // De lado, o tirando hacia abajo desde arriba del todo para recargar: lo resuelve el navegador.
      if (across > Math.abs(down) || (down < 0 && scrollY <= 0)) { touch = null; return; }
      touch.mine = true; state.y = scrollY;
    }
    event.preventDefault();
    const elapsed = Math.max(1, event.timeStamp - touch.time);
    touch.speed = touch.speed * .6 + (delta / elapsed) * .4; touch.last = point.clientY; touch.time = event.timeStamp;
    if (!locked()) { state.y = clamp(advance(state.y, delta, edge())); write(state.y); }
  }, { passive: false });
  addEventListener('touchend', (event) => {
    if (touch?.mine && !locked() && event.timeStamp - touch.time < 80 && Math.abs(touch.speed) > .08) glide(advance(state.y, touch.speed * 340, edge()), 1.36);
    touch = null;
  }, { passive: true });
  addEventListener('touchcancel', () => { touch = null; }, { passive: true });
  addEventListener('mousedown', stop, { passive: true });
}
