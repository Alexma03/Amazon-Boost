// Avisa cuando el ratón se detiene sobre un elemento. Al pasar de largo, o mientras la página se está moviendo, no ocurre nada:
// así un scroll rápido no va cambiando cosas a medias.
export const HOVER_WAIT = 130;
const MOVING = .2; // px por milisegundo; por debajo, la página se da por parada

// Milisegundos que lleva parada la página
function pageRest() {
  let moved = -1e4, lastY = scrollY, lastTime = performance.now();
  addEventListener('scroll', () => {
    const now = performance.now(), y = scrollY;
    if (Math.abs(y - lastY) / Math.max(1, now - lastTime) > MOVING) moved = now;
    lastY = y; lastTime = now;
  }, { passive: true });
  return () => performance.now() - moved;
}

export function hoverIntent(list: HTMLElement, items: string, onRest: (item: HTMLElement) => void, wait = HOVER_WAIT) {
  let item: Element | null = null, timer = 0;
  const rest = pageRest();
  const arm = () => { timer = window.setTimeout(() => { if (rest() < wait) arm(); else onRest(item as HTMLElement); }, wait); };
  const enter = (next: Element | null) => {
    if (next === item) return;
    clearTimeout(timer);
    item = next;
    if (item) arm();
  };
  list.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'mouse') enter(event.target instanceof Element ? event.target.closest(items) : null);
  });
  list.addEventListener('pointerleave', () => enter(null));
}
