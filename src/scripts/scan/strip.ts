import { lightBars } from '../../lib/code128';

// Live version of the orange barcode band: re-encodes behind a scan line, and its bars rise
// under the pointer. Canvas, one frame loop, asleep whenever nothing moves.
const ORANGE = '#ff9900';
const SWEEP = 900;
const NARROW = window.matchMedia('(max-width: 700px)');
const STILL = window.matchMedia('(prefers-reduced-motion: reduce)');

interface Bar { x: number; w: number; fromX: number; fromW: number; toX: number; toW: number; rise: number }
const ease = (t: number) => 1 - (1 - t) ** 3;

export class Strip {
  private canvas = document.createElement('canvas');
  private context = this.canvas.getContext('2d')!;
  private bars: Bar[] = [];
  private width = 0;
  private height = 0;
  private band = 0;
  private ratio = 1;
  private sweepStart = -1;
  private pointer = -1;
  private reach = 0;
  private frame = 0;
  private last = 0;
  private text = '';
  /** Called on every frame of a sweep with the position of the scan line, 0 to 1. */
  onSweep?: (head: number) => void;

  constructor(private root: HTMLElement) {
    this.canvas.className = 'sc-strip-live';
    root.append(this.canvas);
    this.text = this.pick(root.dataset.code!, root.dataset.short!);
    this.bars = lightBars(this.text).map(({ x, w }) => ({ x, w, fromX: x, fromW: w, toX: x, toW: w, rise: 0 }));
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
    while (this.bars.length < next.length) this.bars.push({ x: 1, w: 0, fromX: 1, fromW: 0, toX: 1, toW: 0, rise: 0 });
    this.bars.forEach((bar, index) => {
      bar.fromX = bar.x; bar.fromW = bar.w;
      bar.toX = next[index]?.x ?? 1; bar.toW = next[index]?.w ?? 0;
    });
    if (STILL.matches) {
      this.bars.forEach((bar) => { bar.x = bar.toX; bar.w = bar.toW; });
      this.draw(performance.now());
      return;
    }
    this.sweepStart = performance.now();
    this.wake();
  }

  /** Pointer position in the band's own coordinates; strength falls with the distance to it. */
  point(x: number, strength: number) {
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
    const head = sweeping ? this.head(now) : -1;
    const lift = this.height - this.band;
    let moving = sweeping;
    for (const bar of this.bars) {
      const centre = bar.x + bar.w / 2;
      if (sweeping) {
        const t = ease(Math.min(1, Math.max(0, (head - bar.toX) / 0.07)));
        bar.x = bar.fromX + (bar.toX - bar.fromX) * t;
        bar.w = bar.fromW + (bar.toW - bar.fromW) * t;
      }
      let target = 0;
      if (sweeping) target = Math.max(target, 0.62 * Math.exp(-(((centre - head) / 0.05) ** 2)));
      if (this.reach > 0) target = Math.max(target, this.reach * Math.exp(-((((centre * this.width) - this.pointer) / 110) ** 2)));
      const pull = target * lift > bar.rise ? 0.34 : 0.13;
      bar.rise += (target * lift - bar.rise) * Math.min(1, pull * step);
      if (bar.rise > 0.3) moving = true; else bar.rise = 0;
    }
    if (sweeping) this.onSweep?.(head);
    if (sweeping && head > 1.12) {
      this.sweepStart = -1;
      this.bars.forEach((bar) => { bar.x = bar.toX; bar.w = bar.toW; });
    }
    this.draw(now);
    if (moving || this.reach > 0) this.frame = requestAnimationFrame(this.tick);
  };

  private head(now: number) { return ((now - this.sweepStart) / SWEEP) * 1.16 - 0.02; }

  private draw(now: number) {
    const { context, ratio, canvas } = this;
    const scale = this.width * ratio;
    const base = this.band * ratio;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = ORANGE;
    for (const bar of this.bars) {
      const left = Math.round(bar.x * scale);
      const right = Math.round((bar.x + bar.w) * scale);
      const top = Math.round(base + bar.rise * ratio);
      if (right > left) context.fillRect(left, canvas.height - top, right - left, top);
    }
    const head = this.sweepStart >= 0 ? this.head(now) * this.width : this.reach > 0.04 ? this.pointer : -1;
    if (head < 0 || head > this.width) return;
    const alpha = this.sweepStart >= 0 ? 1 : Math.min(1, this.reach * 1.4);
    const x = head * ratio;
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
    context.fillRect(Math.round(x - ratio), 0, Math.max(2, Math.round(2 * ratio)), canvas.height);
  }
}
