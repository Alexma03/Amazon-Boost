import { Strip } from './strip';
import { Scene } from './scene';
import { mountComposer } from './composer';
import { mountCase } from './case';
import { mountCalculator } from './calculator';
import { mountChecklist } from './checklist';

document.querySelectorAll<HTMLElement>('[data-strip]').forEach((element) => {
  const strip = new Strip(element);
  const scene = element.closest<HTMLElement>('[data-scene]');
  const example = element.closest<HTMLElement>('[data-case]');
  if (example) return mountCase(example, strip);
  if (scene) new Scene(scene, strip);
  if (scene?.querySelector('[data-calc]')) mountCalculator(scene, strip);
  strip.encode(element.dataset.code!, element.dataset.short!, true);
});

// Buttons that change the figure of their own row: program length, number of hours…
document.querySelectorAll<HTMLElement>('[data-options]').forEach((group) => {
  const buttons = [...group.querySelectorAll<HTMLButtonElement>('button')];
  buttons.forEach((button) => button.addEventListener('click', () => {
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    const row = group.closest<HTMLElement>('[data-row]')!;
    Object.assign(row.dataset, { value: button.dataset.value, unit: button.dataset.unit, code: button.dataset.code, short: button.dataset.short });
    row.dispatchEvent(new CustomEvent('scan:refresh', { bubbles: true }));
  }));
});

document.querySelectorAll<HTMLElement>('[data-compose]').forEach(mountComposer);
document.querySelectorAll<HTMLElement>('[data-check]').forEach(mountChecklist);

// Floating WhatsApp button: away while the page shows its own, lifted while the band sits under it.
const hero = document.querySelector<HTMLElement>('.sc-hero');
const scene = document.querySelector<HTMLElement>('.sc-scene.is-live');
const away = [hero, ...document.querySelectorAll<HTMLElement>('[data-float-away]')].filter((item): item is HTMLElement => Boolean(item));
const place = () => {
  const height = window.innerHeight;
  const covers = (element: HTMLElement | null, line: number) => { const box = element?.getBoundingClientRect(); return Boolean(box && box.top < line && box.bottom > line); };
  const state = away.some((element) => covers(element, height * 0.62)) ? 'away' : covers(scene, height - 40) ? 'lifted' : '';
  if (document.documentElement.dataset.float !== state) document.documentElement.dataset.float = state;
};
window.addEventListener('scroll', () => requestAnimationFrame(place), { passive: true });
window.addEventListener('resize', place);
place();
