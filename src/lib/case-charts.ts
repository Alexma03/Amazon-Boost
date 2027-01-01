// Los dos casos de éxito: las pestañas cambian de caso (en el móvil, también el dedo) y cada gráfica se dibuja al llegar a ella.
// Al pasar por la gráfica, el punto va al mes más cercano y se lee su cifra; al salir, vuelve al mejor mes.
import { euros } from './spanish-number';

export function caseCharts(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-track]')!;
  const cases = [...root.querySelectorAll<HTMLElement>('[data-case]')];
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-go]')];
  const narrow = matchMedia('(max-width: 760px)');
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const charts = cases.map((item) => chart(item.querySelector<HTMLElement>('[data-chart]')!, quiet));
  let current = -1;
  let seen = false;
  let frame = 0;

  const show = (index: number) => {
    if (index === current) return;
    current = index;
    root.style.setProperty('--view', String(index));
    cases.forEach((item, at) => item.classList.toggle('is-current', at === index));
    tabs.forEach((tab, at) => tab.setAttribute('aria-pressed', String(at === index)));
    if (seen) charts[index].play();
  };
  const go = (index: number) => {
    if (narrow.matches) track.scrollTo({ left: cases[index].offsetLeft - cases[0].offsetLeft, behavior: quiet.matches ? 'instant' : 'smooth' });
    else show(index);
  };
  tabs.forEach((tab, index) => tab.addEventListener('click', () => go(index)));
  track.addEventListener('scroll', () => {
    frame ||= requestAnimationFrame(() => { frame = 0; if (narrow.matches) show(Math.round(track.scrollLeft / track.clientWidth)); });
  }, { passive: true });
  narrow.addEventListener('change', () => { if (narrow.matches) track.scrollLeft = cases[current].offsetLeft - cases[0].offsetLeft; });
  show(0);

  const near = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    near.disconnect();
    seen = true;
    charts[current].play();
  }, { threshold: .35 });
  charts.forEach(({ plot, arm }) => { arm(); near.observe(plot); });
}

function chart(figure: HTMLElement, quiet: MediaQueryList) {
  const find = <T extends Element>(name: string) => figure.querySelector<T>(`[data-${name}]`)!;
  const plot = find<HTMLElement>('plot'), curve = find<SVGPathElement>('curve'), dot = find<HTMLElement>('dot'), beam = find<HTMLElement>('beam');
  const reading = find<HTMLElement>('reading'), name = find<HTMLElement>('reading-label');
  const months = [...plot.querySelectorAll<HTMLElement>('.ab-case-months span')];
  const values: number[] = JSON.parse(figure.dataset.values!), labels: string[] = JSON.parse(figure.dataset.labels!);
  const top = Number(figure.dataset.top), peak = Number(figure.dataset.peak), last = values.length - 1;
  let frame = 0;

  const place = (x: number, y: number) => { for (const mark of [dot, beam]) { mark.style.left = `${x}%`; mark.style.top = `${y}%`; } };
  const read = (month: number) => {
    place((100 * month) / last, 100 * (1 - values[month] / top));
    reading.textContent = euros(values[month]);
    name.textContent = month === peak ? figure.dataset.peakLabel! : labels[month];
    months.forEach((label, index) => label.classList.toggle('is-on', index === month));
  };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; plot.classList.remove('is-drawing', 'is-waiting'); plot.style.removeProperty('--drawn'); };

  // El trazo avanza con el punto delante; la cifra es siempre la del último mes al que ha llegado
  const play = () => {
    stop();
    if (quiet.matches) { read(peak); return; }
    plot.classList.add('is-drawing');
    const total = curve.getTotalLength(), start = performance.now(), length = 1700;
    const step = (now: number) => {
      const time = Math.min(1, (now - start) / length), drawn = time < .5 ? 4 * time ** 3 : 1 - (-2 * time + 2) ** 3 / 2;
      const { x, y } = curve.getPointAtLength(total * drawn);
      plot.style.setProperty('--drawn', drawn.toFixed(4));
      place(x / 10, y / 4);
      const month = Math.min(last, Math.floor((x / 1000) * last + .02));
      reading.textContent = euros(values[month]); name.textContent = labels[month];
      months.forEach((label, index) => label.classList.toggle('is-on', index === month));
      if (time < 1) frame = requestAnimationFrame(step); else { stop(); read(peak); }
    };
    frame = requestAnimationFrame(step);
  };
  const arm = () => { if (!quiet.matches) { plot.classList.add('is-waiting'); plot.style.setProperty('--drawn', '0'); } };

  const follow = (event: PointerEvent) => {
    if (frame) return;
    const box = plot.getBoundingClientRect();
    read(Math.min(last, Math.max(0, Math.round(((event.clientX - box.left) / box.width) * last))));
  };
  plot.addEventListener('pointermove', follow);
  plot.addEventListener('pointerdown', follow);
  plot.addEventListener('pointerleave', () => { if (!frame) read(peak); });
  return { plot, play, arm };
}
