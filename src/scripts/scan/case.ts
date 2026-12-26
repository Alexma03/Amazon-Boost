/** Counts from one amount to the other the first time it is on screen. */
export function mountCase(root: HTMLElement) {
  const figure = root.querySelector<HTMLElement>('[data-count]')!;
  const final = figure.textContent!;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    root.classList.add('is-in');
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
