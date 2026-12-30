// Montaje de la portada en ordenador. HomeRedesign.astro lo pide desde 1024 px, cada vez que la ventana pasa a ese tamaño.
import { splitTitles } from './diagnostic-stage';
import { serviceMechanism } from './service-mechanism';
import { stageScroll } from './stage-scroll';

export function mountHomeDesktop() {
  const section = document.querySelector<HTMLElement>('#diagnostico.has-stage');
  if (section) {
    const stage = section.querySelector<HTMLElement>('[data-stage]')!;
    splitTitles(stage);
    const { position } = stageScroll(section.querySelector<HTMLElement>('[data-stage-rail]')!, stage);
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      import('./diagnostic-diorama')
        .then(({ diorama }) => diorama(stage, { position, frame: stage.querySelector<HTMLElement>('[data-frame]')! }))
        .catch(() => section.classList.remove('has-stage')); // sin 3D, el panel de siempre
    }, { rootMargin: '900px 0px' });
    near.observe(stage);
  }
  const gears = document.querySelector<HTMLElement>('.has-gears [data-gears]');
  if (gears) serviceMechanism(gears);
}
