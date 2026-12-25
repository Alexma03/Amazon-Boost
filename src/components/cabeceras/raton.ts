// Sigue el ratón con suavidad y lo deja en --mx y --my, de -1 a 1. Se duerme cuando nada se mueve.
export function seguirRaton(target: HTMLElement, onMove?: (x: number, y: number) => void) {
  if (!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
  let x = 0, y = 0, toX = 0, toY = 0, frame = 0;
  const tick = () => {
    x += (toX - x) * .075; y += (toY - y) * .075;
    target.style.setProperty('--mx', x.toFixed(4)); target.style.setProperty('--my', y.toFixed(4));
    onMove?.(x, y);
    frame = Math.abs(toX - x) + Math.abs(toY - y) > .0015 ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('pointermove', (event) => {
    if (scrollY > innerHeight) return;
    toX = event.clientX / innerWidth * 2 - 1; toY = event.clientY / innerHeight * 2 - 1;
    if (!frame) frame = requestAnimationFrame(tick);
  }, { passive: true });
}
