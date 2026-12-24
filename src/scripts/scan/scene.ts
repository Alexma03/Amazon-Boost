import { roll, spin } from './odometer';
import type { Strip } from './strip';

// Scroll scene: the hero figure shrinks to its place beside the list and reads each row as it passes.
// Without JavaScript or with reduced motion the figure simply stays in the hero and the list reads alone.
const WIDE = window.matchMedia('(min-width: 901px)');
const STILL = window.matchMedia('(prefers-reduced-motion: reduce)');

interface Row { element: HTMLElement; top: number; bottom: number }

export class Scene {
  private figure: HTMLElement;
  private odometer: HTMLElement;
  private label: HTMLElement | null;
  private dock: HTMLElement;
  private rows: Row[] = [];
  private pose = { x: 0, y: 0, scale: 1 };
  private span = 1;
  private origin = 0;
  private active = -1;
  private frame = 0;

  constructor(private root: HTMLElement, private strip: Strip) {
    this.figure = root.querySelector('[data-figure]')!;
    this.odometer = root.querySelector('[data-figure] [data-odo]')!;
    this.label = root.querySelector('[data-dock-label]');
    this.dock = root.querySelector('[data-dock]')!;
    if (STILL.matches || !this.dock || window.innerHeight < 560) return;
    root.classList.add('is-live');
    const measure = () => { this.measure(); this.update(); };
    new ResizeObserver(measure).observe(root);
    document.fonts?.ready.then(measure);
    window.addEventListener('scroll', () => { this.frame ||= requestAnimationFrame(() => { this.frame = 0; this.update(); }); }, { passive: true });
    root.addEventListener('scan:refresh', () => this.show(this.active, true));
    if (window.matchMedia('(hover: hover)').matches) this.follow();
    measure();
    if (window.scrollY < 40) this.greet();
  }

  /** First reading: the scan line crosses the whole screen and each digit turns as it passes. */
  private greet() {
    const beam = document.createElement('i');
    beam.className = 'sc-beam';
    this.root.querySelector('.sc-fixed')!.append(beam);
    const columns = [...this.odometer.children] as HTMLElement[];
    const marks = columns.map((column) => { const box = column.getBoundingClientRect(); return (box.left + box.width * 0.4) / window.innerWidth; });
    this.root.classList.add('is-greeting');
    window.setTimeout(() => this.root.classList.remove('is-greeting'), 1250);
    this.strip.onSweep = (head) => {
      beam.style.transform = `translate3d(${head * window.innerWidth}px,0,0)`;
      columns.forEach((column, index) => { if (head >= marks[index] && !column.dataset.read) { column.dataset.read = '1'; spin(column); } });
      if (head > 1.05) { beam.remove(); this.strip.onSweep = undefined; }
    };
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
      y: dock.top + dock.height - figure.bottom,
    };
    this.origin = this.root.getBoundingClientRect().top + window.scrollY;
    const hero = this.root.querySelector<HTMLElement>(".sc-hero")!;
    // On phones the figure travels with the page until it reaches the top, so it never runs over the hero text.
    this.span = WIDE.matches ? hero.offsetHeight * 0.72 : Math.max(1, -this.pose.y);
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
    this.root.style.setProperty('--p', p.toFixed(4));
    this.root.style.setProperty('--q', raw.toFixed(4));
    const line = y + 64 + (window.innerHeight - 64) * (WIDE.matches ? 0.5 : 0.56);
    let index = this.rows.findIndex((row) => line >= row.top && line < row.bottom);
    if (index < 0) index = this.rows.length && line >= this.rows[this.rows.length - 1].bottom ? this.rows.length - 1 : 0;
    this.show(index);
  }

  private show(index: number, force = false) {
    if (!this.rows.length || (index === this.active && !force)) return;
    const first = this.active < 0;
    this.active = index;
    this.rows.forEach((row, position) => row.element.classList.toggle('is-on', position === index));
    const data = this.rows[index].element.dataset;
    if (first && index === 0) return;
    roll(this.odometer, data.value ?? '');
    if (this.label && data.unit !== undefined) this.label.textContent = data.unit;
    this.strip.encode(data.code!, data.short!);
  }

  /** The scan line follows the pointer while it is near the band. */
  private follow() {
    const band = this.root.querySelector<HTMLElement>('[data-strip]')!;
    this.root.addEventListener('pointermove', (event) => {
      const box = band.getBoundingClientRect();
      const distance = Math.max(0, box.top - event.clientY);
      this.strip.point(event.clientX - box.left, Math.max(0, 1 - distance / 240) * 0.8);
    }, { passive: true });
    this.root.addEventListener('pointerleave', () => this.strip.point(0, 0));
  }
}
