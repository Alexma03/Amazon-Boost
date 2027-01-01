// Pista horizontal con el desplazamiento propio del móvil: el dedo, la inercia y el tope los pone el navegador.
// Aquí solo se sabe qué panel está delante, para las pestañas ([data-go]).
export function swipeTrack(root: HTMLElement) {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const track = root.querySelector<HTMLElement>('[data-track]')!;
  const panels = [...track.querySelectorAll<HTMLElement>('[data-panel]')];
  const tabs = root.querySelectorAll<HTMLButtonElement>('[data-go]');
  const last = panels.length - 1;
  let current = -1;
  let frame = 0;

  const update = () => {
    frame = 0;
    const width = panels[1].offsetLeft - panels[0].offsetLeft;
    if (width <= 0) return; // en ordenador no hay pista
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    const next = atEnd ? last : Math.min(last, Math.max(0, Math.round(track.scrollLeft / width)));
    if (next === current) return;
    current = next;
    panels.forEach((panel, index) => panel.classList.toggle('is-current', index === next));
    tabs.forEach((tab, index) => tab.setAttribute('aria-pressed', String(index === next)));
  };
  const go = (index: number) => {
    const target = panels[Math.min(last, Math.max(0, index))];
    track.scrollTo({ left: target.offsetLeft - panels[0].offsetLeft, behavior: quiet.matches ? 'instant' : 'smooth' });
  };

  track.addEventListener('scroll', () => { frame ||= requestAnimationFrame(update); }, { passive: true });
  tabs.forEach((tab) => tab.addEventListener('click', () => go(Number(tab.dataset.go))));
  new ResizeObserver(update).observe(track);
  root.classList.add('is-track'); // sin esto se leen todos los paneles, por si el script no llega
  const position = () => track.scrollLeft / (panels[1].offsetLeft - panels[0].offsetLeft || 1);
  return { go, position };
}
