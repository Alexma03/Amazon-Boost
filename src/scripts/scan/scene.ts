import { columnsOf, roll, spin } from './odometer';
import type { Strip } from './strip';

// Scroll scene: the hero figure moves to its place beside the list and reads each row as it passes.
// Without JavaScript or with reduced motion the figure simply stays in the hero and the list reads alone.
const WIDE = window.matchMedia('(min-width: 901px)');
const STILL = window.matchMedia('(prefers-reduced-motion: reduce)');

interface Row { element: HTMLElement; top: number; bottom: number }

export class Scene {
  private figure: HTMLElement;
  private odometer: HTMLElement;
  private label: HTMLElement;
  private dock: HTMLElement;
  private hero: HTMLElement;
  private rows: Row[] = [];
  private pose = { x: 0, y: 0, scale: 1 };
  private span = 1;
  private origin = 0;
  private active = -2;
  private progress = -1;
  private unit = '';
  private frame = 0;

  constructor(private root: HTMLElement) {
    this.figure = root.querySelector('[data-figure]')!;
    this.odometer = this.figure.querySelector('[data-odo]')!;
    this.label = root.querySelector('[data-dock-label]')!;
    this.dock = root.querySelector('[data-dock]')!;
    this.hero = root.querySelector('.sc-hero')!;
    this.unit = this.label.textContent ?? '';
    // A long hero is taller than the screen: the figure then rests at its end, after the text.
    const settle = () => root.style.setProperty('--extra', `${Math.max(0, this.hero.offsetHeight - root.querySelector<HTMLElement>('.sc-ruler')!.offsetHeight)}px`);
    new ResizeObserver(settle).observe(this.hero);
    settle();
    if (STILL.matches || window.innerHeight < 560) return;
    root.classList.add('is-live');
    const measure = () => { this.measure(); this.update(); };
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(this.figure);
    document.fonts?.ready.then(measure);
    window.addEventListener('scroll', () => { this.frame ||= requestAnimationFrame(() => { this.frame = 0; this.update(); }); }, { passive: true });
    root.addEventListener('scan:refresh', () => { const index = this.active; this.active = -2; this.show(index); });
    measure();
    if (window.scrollY < 40) this.greet();
  }

  /** First reading: each digit turns, one after the other. */
  private greet() {
    this.root.classList.add('is-greeting');
    window.setTimeout(() => this.root.classList.remove('is-greeting'), 700);
    columnsOf(this.odometer).forEach((column, index) => window.setTimeout(() => spin(column), 120 + index * 110));
  }

  private measure() {
    const transform = this.figure.style.transform;
    this.figure.style.transform = 'none';
    const figure = this.figure.getBoundingClientRect();
    const dock = this.dock.getBoundingClientRect();
    this.figure.style.transform = transform;
    const scale = Math.min(dock.width / figure.width, dock.height / figure.height);
    this.pose = {
      scale,
      x: WIDE.matches ? dock.right - figure.width * scale - figure.left : dock.left - figure.left,
      y: dock.bottom - figure.bottom,
    };
    this.origin = this.root.getBoundingClientRect().top + window.scrollY;
    // On phones the figure travels with the page until it reaches the top, so it never runs over the hero text.
    this.span = WIDE.matches ? this.hero.offsetHeight * 0.72 : Math.max(1, -this.pose.y);
    this.rows = [...this.root.querySelectorAll<HTMLElement>('[data-row]')].map((element) => {
      const box = element.getBoundingClientRect();
      return { element, top: box.top + window.scrollY, bottom: box.bottom + window.scrollY };
    });
  }

  private update() {
    const y = window.scrollY;
    const raw = Math.min(1, Math.max(0, (y - this.origin + 64) / this.span));
    const p = !WIDE.matches ? raw : raw < 0.5 ? 4 * raw ** 3 : 1 - (-2 * raw + 2) ** 3 / 2;
    const { x, y: down, scale } = this.pose;
    this.figure.style.transform = `translate3d(${x * p}px,${down * p}px,0) scale(${1 + (scale - 1) * p})`;
    if (raw !== this.progress) {
      this.progress = raw;
      this.root.style.setProperty('--p', p.toFixed(4));
      this.root.style.setProperty('--q', raw.toFixed(4));
    }
    if (!this.rows.length) return;
    const line = y + 64 + (window.innerHeight - 64) * (WIDE.matches ? 0.5 : 0.56);
    if (raw < 0.6) return this.show(-1);
    let index = this.rows.findIndex((row) => line < row.bottom);
    if (index < 0) index = this.rows.length - 1;
    this.show(index);
  }

  private show(index: number) {
    if (index === this.active) return;
    const first = this.active === -2 && index === -1;
    this.active = index;
    this.rows.forEach((row, position) => row.element.classList.toggle('is-on', position === index));
    if (first) return;
    const row: DOMStringMap = index < 0 ? {} : this.rows[index].element.dataset;
    const value = row.value ?? this.root.dataset.value;
    if (value !== undefined) roll(this.odometer, value);
    this.label.textContent = row.unit ?? this.unit;
  }
}

/** The scan line follows the pointer while it is near the band. */
export function followPointer(root: HTMLElement, band: HTMLElement, strip: Strip) {
  if (!window.matchMedia('(hover: hover)').matches) return;
  root.addEventListener('pointermove', (event) => {
    const box = band.getBoundingClientRect();
    const distance = Math.max(0, box.top - event.clientY);
    strip.point(event.clientX - box.left, Math.max(0, 1 - distance / 240) * 0.8);
  }, { passive: true });
  root.addEventListener('pointerleave', () => strip.point(0, 0));
}
