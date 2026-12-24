import { compare } from './patterns';
import type { Strip } from './strip';

/** Draws the two amounts of a case to scale the first time it is on screen. */
export function mountCase(root: HTMLElement, strip: Strip) {
  const figure = root.querySelector<HTMLElement>('[data-count]')!;
  const final = figure.textContent!;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    const margin = parseFloat(getComputedStyle(root.querySelector('.sc-case-after')!).right) / root.clientWidth;
    const half = root.classList.contains('sc-case-narrow') && window.matchMedia('(min-width: 901px)').matches;
    strip.scale(compare(Number(root.dataset.ratio)), margin, half ? 0.505 : margin);
    if (still) return;
    const euros = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as Intl.NumberFormatOptions);
    const print = (value: number) => figure.dataset.format === 'percent' ? `${Math.round(value)} %` : `${euros.format(value)} €`;
    const from = Number(figure.dataset.from), to = Number(figure.dataset.count);
    const start = performance.now() + 420;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1300));
      figure.textContent = t < 1 ? print(from + (to - from) * (1 - (1 - t) ** 4)) : final;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.45 }).observe(root.querySelector('.sc-case-chart')!);
}
