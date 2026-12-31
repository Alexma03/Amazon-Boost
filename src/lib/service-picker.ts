// Qué servicio está delante. Lo deciden las pestañas (al pulsarlas o al parar el ratón encima), el dedo, las flechas y, si nadie toca nada,
// el tiempo. Los textos cambian aquí; la escena se entera por `onChange`.
import { hoverIntent } from './hover-intent.ts';

const SWIPE = 42; // px de lado para pasar al siguiente

export interface Picker {
  readonly index: number;
  readonly drag: number; // cuánto lleva el dedo de lado, en partes del ancho; 0 cuando no hay dedo
  tick: (seconds: number) => void;
}

export function servicePicker(root: HTMLElement, { every, onChange }: { every: number; onChange: (index: number, direction: number) => void }): Picker {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-go]')];
  const services = [...root.querySelectorAll<HTMLElement>('[data-service]')];
  const list = root.querySelector<HTMLElement>('[data-tabs]')!;
  const count = root.querySelector<HTMLElement>('[data-count]')!;
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const total = services.length;
  let index = 0, clock = 0, chosen = false, drag = 0;

  const show = () => {
    root.style.setProperty('--view', String(index));
    services.forEach((service, at) => service.classList.toggle('is-current', at === index));
    tabs.forEach((tab, at) => tab.setAttribute('aria-pressed', String(at === index)));
    count.textContent = `${index + 1} / ${total}`;
    // en el móvil, la fila de pestañas se desplaza sola para dejar a la vista la que toca
    if (list.scrollWidth > list.clientWidth + 4) list.scrollTo({ left: tabs[index].offsetLeft - (list.clientWidth - tabs[index].offsetWidth) / 2, behavior: quiet.matches ? 'instant' : 'smooth' });
  };
  const go = (next: number, byHand = false) => {
    if (byHand) chosen = true;
    clock = 0;
    const step = next - index;
    next = (next + total) % total;
    if (next === index) return;
    index = next;
    show();
    onChange(index, Math.sign(step));
  };
  show();

  tabs.forEach((tab, at) => tab.addEventListener('click', () => go(at, true)));
  root.querySelectorAll<HTMLElement>('[data-step]').forEach((button) => button.addEventListener('click', () => go(index + Number(button.dataset.step), true)));
  list.addEventListener('keydown', (event) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    go(index + step, true);
    tabs[index].focus({ preventScroll: true });
  });

  // con el ratón, solo si se detiene: pasar de largo no va cambiando de servicio
  hoverIntent(list, '[data-go]', (tab) => go(tabs.indexOf(tab as HTMLButtonElement), true));
  // al irse el ratón, los servicios vuelven a pasar solos, pero no de inmediato
  root.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') { chosen = false; clock = -3; } });

  // con el dedo, de lado; hacia arriba y hacia abajo se mueve la página, como siempre
  let finger = -1, x = 0;
  root.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' || !event.isPrimary || list.contains(event.target as Node)) return;
    finger = event.pointerId;
    x = event.clientX;
  });
  root.addEventListener('pointermove', (event) => { if (event.pointerId === finger) drag = (event.clientX - x) / root.clientWidth; });
  const release = (event: PointerEvent, counts: boolean) => {
    if (event.pointerId !== finger) return;
    finger = -1;
    drag = 0;
    const moved = event.clientX - x;
    if (counts && Math.abs(moved) > SWIPE) go(index - Math.sign(moved), true);
  };
  root.addEventListener('pointerup', (event) => release(event, true));
  root.addEventListener('pointercancel', (event) => release(event, false));

  return {
    get index() { return index; },
    get drag() { return drag; },
    tick(seconds) {
      if (chosen || finger >= 0) return;
      clock += seconds;
      if (clock > every) go(index + 1);
    },
  };
}
