import { Strip } from './strip';
import { followPointer, Scene } from './scene';
import { mountComposer } from './composer';
import { mountCase } from './case';
import { mountCalculator } from './calculator';
import { mountChecklist } from './checklist';

// The only barcode band closes the page: it starts when the visitor is about to reach it.
const near = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (!entry.isIntersecting) return;
  near.unobserve(entry.target);
  const element = entry.target as HTMLElement;
  const strip = new Strip(element);
  new IntersectionObserver(([view], observer) => {
    if (!view.isIntersecting) return;
    observer.disconnect();
    strip.encode(element.dataset.code!, element.dataset.short!, true);
  }, { threshold: 0.6 }).observe(element);
  followPointer(element.closest<HTMLElement>('section')!, element, strip);
}), { rootMargin: '400px 0px' });
document.querySelectorAll<HTMLElement>('[data-strip]').forEach((element) => near.observe(element));
document.querySelectorAll<HTMLElement>('[data-scene]').forEach((scene) => {
  new Scene(scene);
  if (scene.querySelector('[data-calc]')) mountCalculator(scene);
});
document.querySelectorAll<HTMLElement>('[data-case]').forEach(mountCase);

// Buttons that change the figure of their own row: program length, number of hours…
document.querySelectorAll<HTMLElement>('[data-options]').forEach((group) => {
  const buttons = [...group.querySelectorAll<HTMLButtonElement>('button')];
  buttons.forEach((button) => button.addEventListener('click', () => {
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    const row = group.closest<HTMLElement>('[data-row]')!;
    Object.assign(row.dataset, { value: button.dataset.value, unit: button.dataset.unit });
    row.dispatchEvent(new CustomEvent('scan:refresh', { bubbles: true }));
  }));
});

document.querySelectorAll<HTMLElement>('[data-compose]').forEach(mountComposer);
document.querySelectorAll<HTMLElement>('[data-check]').forEach(mountChecklist);

// Floating WhatsApp button: away while the page shows its own.
const hero = document.querySelector<HTMLElement>('.sc-hero');
const away = [hero, ...document.querySelectorAll<HTMLElement>('[data-float-away]')].filter((item): item is HTMLElement => Boolean(item));
const place = () => {
  const height = window.innerHeight;
  const covers = (element: HTMLElement | null, line: number) => { const box = element?.getBoundingClientRect(); return Boolean(box && box.top < line && box.bottom > line); };
  const state = away.some((element) => covers(element, height * 0.62)) ? 'away' : '';
  if (document.documentElement.dataset.float !== state) document.documentElement.dataset.float = state;
};
window.addEventListener('scroll', () => requestAnimationFrame(place), { passive: true });
window.addEventListener('resize', place);
place();
