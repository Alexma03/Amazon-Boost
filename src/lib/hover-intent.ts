// Marca una fila solo cuando el ratón se detiene encima. Al pasar de largo, o mientras la página se está moviendo,
// no ocurre nada: así un scroll rápido no va encendiendo filas a medias.
export const HOVER_WAIT = 130;
const MOVING = .2; // px por milisegundo; por debajo, la página se da por parada

// Milisegundos que lleva parada la página
export function pageRest() {
  let moved = -1e4, lastY = scrollY, lastTime = performance.now();
  addEventListener('scroll', () => {
    const now = performance.now(), y = scrollY;
    if (Math.abs(y - lastY) / Math.max(1, now - lastTime) > MOVING) moved = now;
    lastY = y; lastTime = now;
  }, { passive: true });
  return () => performance.now() - moved;
}

export function hoverIntent(list: HTMLElement, rows: string, on = 'is-on', wait = HOVER_WAIT) {
  let row: Element | null = null, timer = 0;
  const rest = pageRest();
  const leave = () => { clearTimeout(timer); row?.classList.remove(on); row = null; };
  const arm = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => { if (rest() < wait) arm(); else row?.classList.add(on); }, wait);
  };
  list.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return;
    const next = event.target instanceof Element ? event.target.closest(rows) : null;
    if (next === row) return;
    leave(); row = next; if (row) arm();
  });
  list.addEventListener('pointerleave', leave);
}
