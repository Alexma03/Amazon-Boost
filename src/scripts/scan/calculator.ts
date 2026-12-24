import { roll } from './odometer';
import type { Strip } from './strip';

type Inputs = Record<string, number>;
interface Result { figure: number; shares: number[]; loss?: boolean }

// Every calculation is the visitor's own arithmetic; the page only provides a labelled example.
const formulas: Record<string, (inputs: Inputs) => Result> = {
  // What is left before ads, over the price: above that ACOS each sale through an ad loses money.
  acos: ({ price, margin }) => { const share = Math.min(0.99, margin / price); return { figure: Math.round(share * 100), shares: [share] }; },
  // Out of 100 € sold: margin before ads minus what the ads take.
  beneficio: ({ margin, ads }) => {
    const left = margin - ads;
    return { figure: Math.abs(left), loss: left < 0, shares: left >= 0 ? [left / 100, margin / 100] : [0, ads / 100] };
  },
};

export function mountCalculator(scene: HTMLElement, strip: Strip) {
  const root = scene.querySelector<HTMLElement>('[data-calc]')!;
  const odometer = scene.querySelector<HTMLElement>('[data-figure] [data-odo]')!;
  const figure = scene.querySelector<HTMLElement>('[data-figure]')!;
  const words = scene.querySelector<HTMLElement>('.sc-from');
  const live = root.querySelector<HTMLElement>('[data-live]');
  const sliders = [...root.querySelectorAll<HTMLInputElement>('input[type=range]')];
  const render = (quick: boolean) => {
    const values: Inputs = Object.fromEntries(sliders.map((slider) => [slider.name, Number(slider.value)]));
    if (root.dataset.calc === 'acos') {
      const margin = sliders.find((slider) => slider.name === 'margin')!;
      margin.max = String(Math.max(1, values.price - 1));
      values.margin = Number(margin.value);
    }
    sliders.forEach((slider) => {
      slider.style.setProperty('--at', String((Number(slider.value) - Number(slider.min)) / (Number(slider.max) - Number(slider.min))));
      root.querySelector(`[data-out="${slider.name}"]`)!.textContent = `${slider.value}\u00a0${slider.dataset.unit}`;
    });
    const result = formulas[root.dataset.calc!](values);
    scene.dataset.value = String(result.figure);
    scene.dataset.share = result.shares.join(' ');
    figure.classList.toggle('is-quick', quick);
    figure.classList.toggle('is-loss', Boolean(result.loss));
    if (words && root.dataset.gain) words.textContent = result.loss ? root.dataset.loss! : root.dataset.gain;
    roll(odometer, String(result.figure));
    strip.split(result.shares);
    if (live) live.textContent = `${root.dataset.gain ? `${result.loss ? root.dataset.loss : root.dataset.gain} ` : ''}${result.figure}\u00a0${live.dataset.unit}`;
  };
  sliders.forEach((slider) => {
    slider.addEventListener('input', () => render(true));
    slider.addEventListener('change', () => figure.classList.remove('is-quick'));
  });
  render(false);
}
