import { lightBars } from '../../lib/code128';
import type { Pattern } from './patterns';

// Live version of the orange barcode band. It re-encodes behind a scan line, its bars rise under the
// pointer and can grow into a chart. Canvas, one frame loop, asleep whenever nothing moves.
const ORANGE = '#ff9900';
const GREY = '#3f3f3a';
const RED = '#ff6f61';
const SWEEP = 900;
const NARROW = window.matchMedia('(max-width: 700px)');
const STILL = window.matchMedia('(prefers-reduced-motion: reduce)');

interface Bar { x: number; w: number; fromX: number; fromW: number; toX: number; toW: number; rise: number; level: number; levelTo: number; grey: number; greyTo: number }
const ease = (t: number) => 1 - (1 - t) ** 3;
const bar = (x: number, w: number): Bar => ({ x, w, fromX: x, fromW: w, toX: x, toW: w, rise: 0, level: 0, levelTo: 0, grey: 0, greyTo: 0 });

export class Strip {
  private canvas = document.createElement('canvas');
  private context = this.canvas.getContext('2d')!;
  private bars: Bar[] = [];
  private width = 0;
  private height = 0;
  private band = 0;
  private ratio = 1;
  private sweepStart = -1;
  private sweepFrom = 0;
  private pointer = -1;
  private reach = 0;
  private frame = 0;
  private last = 0;
  private text = '';
  private written = 1;
  private folded = 0;
  private foldTo = 0;
  private limits = [1, 1];
  private limitsTo = [1, 1];
  /** Called on every frame of a sweep with the position of the scan line, 0 to 1. */
  onSweep?: (head: number) => void;

  constructor(private root: HTMLElement) {
    this.canvas.className = 'sc-strip-live';
    root.append(this.canvas);
    this.text = this.pick(root.dataset.code!, root.dataset.short!);
    this.bars = lightBars(this.text).map(({ x, w }) => bar(x, w));
    const start = root.closest<HTMLElement>('[data-written]')?.dataset.written;
    if (start !== undefined) this.written = Number(start);
    new ResizeObserver(() => this.measure()).observe(root);
    this.measure();
    root.classList.add('is-live');
  }

  private pick(code: string, short: string) { return NARROW.matches ? short : code; }

  private measure() {
    this.ratio = Math.min(window.devicePixelRatio || 1, 3);
    this.width = this.root.clientWidth;
    this.band = this.root.clientHeight;
    this.height = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.width * this.ratio);
    this.canvas.height = Math.round(this.height * this.ratio);
    this.draw(performance.now());
  }

  /** Writes a new code from left to right, behind the scan line. */
  encode(code: string, short: string, force = false) {
    const text = this.pick(code, short);
    if (text === this.text && !force) return;
    this.text = text;
    const next = lightBars(text);
    while (this.bars.length < next.length) this.bars.push(bar(1, 0));
    this.bars.forEach((item, index) => {
      item.fromX = item.x; item.fromW = item.w;
      item.toX = next[index]?.x ?? 1; item.toW = next[index]?.w ?? 0;
    });
    this.sweep();
  }

  /** Grows the bars between `from` and `to` (fractions of the width) into a chart; null folds them back. */
  shape(pattern: Pattern | null, from = 0, to = 1) {
    const inside = this.bars.slice(1, -1).filter((item) => item.toX + item.toW / 2 >= from && item.toX + item.toW / 2 <= to && item.toW > 0);
    this.bars.forEach((item) => { item.levelTo = 0; item.greyTo = 0; });
    if (pattern) inside.forEach((item, index) => {
      const [level, grey] = pattern((item.toX + item.toW / 2 - from) / (to - from), index, inside.length);
      item.levelTo = Math.max(0, level); item.greyTo = Math.max(0, grey);
    });
    this.sweep(this.foldTo ? 0 : from);
  }

  /** Folds the band away and draws the pattern alone: from the floor, to scale and inside the page margins. */
  scale(pattern: Pattern, margin: number, from = margin) {
    this.foldTo = 1;
    const quiet = this.bars[0].w, code = 1 - quiet * 2, room = 1 - margin * 2;
    this.bars.forEach((item, index) => {
      item.fromX = item.x; item.fromW = item.w;
      const edge = index === 0 || index === this.bars.length - 1;
      item.toX = edge ? (index ? 1 - margin : margin) : margin + ((item.x - quiet) / code) * room;
      item.toW = edge ? 0 : (item.w / code) * room;
    });
    this.shape(pattern, from, 1 - margin);
  }

  /** Splits the band by colour: orange up to the first limit, red up to the second, grey after it. */
  split([first, second = first]: number[], now = false) {
    this.limitsTo = [first, second];
    if (now || STILL.matches) { this.limits = [first, second]; this.draw(performance.now()); }
    this.wake();
  }

  /** How much of the code is already written, 0 to 1; the rest waits as a thin line. */
  write(amount: number) { this.written = amount; this.sweep(); }

  /** Starts the scan line; a chart in half of the band does not wait for the other half to be read. */
  private sweep(from = 0) {
    this.sweepFrom = Math.max(0, from - 0.06);
    if (STILL.matches) {
      this.bars.forEach((item) => { item.x = item.toX; item.w = item.toW; item.level = item.levelTo; item.grey = item.greyTo; });
      this.folded = this.foldTo;
      this.draw(performance.now());
      return;
    }
    this.sweepStart = performance.now();
    this.wake();
  }

  /** Pointer position in the band's own coordinates; strength falls with the distance to it. */
  point(x: number, strength: number) {
    if (!strength && !this.reach) return;
    this.pointer = x; this.reach = strength;
    if (!STILL.matches) this.wake();
  }

  private wake() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    const step = Math.min(3, (now - this.last) / 16.7);
    this.last = now;
    const sweeping = this.sweepStart >= 0;
    const head = sweeping ? this.head(now) : 2;
    const lift = Math.min(190, this.height - this.band);
    let moving = sweeping;
    this.folded += (this.foldTo - this.folded) * Math.min(1, 0.12 * step);
    if (Math.abs(this.foldTo - this.folded) > 0.002) moving = true; else this.folded = this.foldTo;
    this.limits = this.limits.map((limit, index) => {
      const next = limit + (this.limitsTo[index] - limit) * Math.min(1, 0.14 * step);
      if (Math.abs(this.limitsTo[index] - next) < 0.0015) return this.limitsTo[index];
      moving = true;
      return next;
    });
    for (const item of this.bars) {
      const centre = item.x + item.w / 2;
      if (sweeping) {
        const t = ease(Math.min(1, Math.max(0, (head - item.toX) / 0.07)));
        item.x = item.fromX + (item.toX - item.fromX) * t;
        item.w = item.fromW + (item.toW - item.fromW) * t;
      }
      if (head > centre) {
        item.level += (item.levelTo - item.level) * Math.min(1, 0.15 * step);
        item.grey += (item.greyTo - item.grey) * Math.min(1, 0.11 * step);
      }
      if (Math.abs(item.levelTo - item.level) > 0.002 || Math.abs(item.greyTo - item.grey) > 0.002) moving = true;
      else { item.level = item.levelTo; item.grey = item.greyTo; }
      let target = 0;
      if (sweeping) target = Math.max(target, 0.62 * Math.exp(-(((centre - head) / 0.05) ** 2)));
      if (this.reach > 0) target = Math.max(target, this.reach * Math.exp(-((((centre * this.width) - this.pointer) / 110) ** 2)));
      const pull = target * lift > item.rise ? 0.34 : 0.13;
      item.rise += (target * lift - item.rise) * Math.min(1, pull * step);
      if (item.rise > 0.3) moving = true; else item.rise = 0;
    }
    if (sweeping) this.onSweep?.(head);
    if (sweeping && head > 1.12) {
      this.sweepStart = -1;
      this.bars.forEach((item) => { item.x = item.toX; item.w = item.toW; });
    }
    this.draw(now);
    if (moving || this.reach > 0) this.frame = requestAnimationFrame(this.tick);
  };

  /** A bar crossed by a limit changes colour inside, so the split falls exactly where the number says. */
  private paint(left: number, right: number, top: number, scale: number) {
    const { context, canvas } = this;
    const [first, second] = this.limits.map((limit) => Math.round(limit * scale));
    const part = (from: number, to: number, colour: string) => {
      const start = Math.max(left, from), end = Math.min(right, to);
      if (end <= start) return;
      context.fillStyle = colour;
      context.fillRect(start, canvas.height - top, end - start, top);
    };
    part(-1, first, ORANGE);
    part(first, second, RED);
    part(Math.max(first, second), scale + 1, GREY);
  }

  private head(now: number) { return this.sweepFrom + ((now - this.sweepStart) / SWEEP) * 1.16 - 0.02; }

  private draw(now: number) {
    const { context, ratio, canvas } = this;
    const scale = this.width * ratio;
    const base = this.band * ratio * (1 - this.folded);
    const room = canvas.height - base;
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const item of this.bars) {
      const left = Math.round(item.x * scale);
      const right = Math.round((item.x + item.w) * scale);
      if (right <= left) continue;
      if (item.grey > 0) {
        const top = Math.round(base + item.grey * room);
        context.fillStyle = GREY;
        context.fillRect(left, canvas.height - top, right - left, top);
      }
      const written = item.x + item.w / 2 <= this.written;
      const top = Math.max(4 * ratio, Math.round((written ? base : 0) + Math.max(item.level * room, item.rise * ratio)));
      this.paint(left, right, top, scale);
    }
    const sweeping = this.sweepStart >= 0;
    const head = sweeping ? this.head(now) * this.width : this.reach > 0.04 ? this.pointer : -1;
    if (head < 0 || head > this.width) return;
    const alpha = sweeping ? 1 : Math.min(1, this.reach * 1.4);
    const x = head * ratio;
    const reach = Math.min(canvas.height, base + 190 * ratio);
    const glow = context.createLinearGradient(x - 46 * ratio, 0, x + 46 * ratio, 0);
    glow.addColorStop(0, 'rgba(255,255,255,0)');
    glow.addColorStop(0.5, `rgba(255,255,255,${0.7 * alpha})`);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    // Only the bars light up: the gaps stay black.
    context.globalCompositeOperation = 'source-atop';
    context.fillStyle = glow;
    context.fillRect(x - 46 * ratio, 0, 92 * ratio, canvas.height);
    context.globalCompositeOperation = 'source-over';
    context.fillStyle = `rgba(255,255,255,${alpha})`;
    context.fillRect(Math.round(x - ratio), canvas.height - reach, Math.max(2, Math.round(2 * ratio)), reach);
  }
}
