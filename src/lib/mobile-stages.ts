// Decide qué ve cada móvil en los dos escenarios de paquetes: el 3D o, si no puede con él o pide menos movimiento, lo de siempre:
// en «Diagnóstico inicial», los dibujos animados; en «Casos de éxito», las barras dibujadas con CSS, que ya están en la página.
import { splitTitles } from './split-titles';

export function diagnosticStage(root: HTMLElement, position: () => number) {
  const drawings = (quiet = false) => { void import('./diagnostic-drawings').then(({ showDrawings }) => showDrawings(root, quiet)).catch(() => {}); };
  whenNear(root, position, () => import('./diagnostic-diorama').then(({ diorama }) => diorama(root, { position })), drawings);
}

export function caseStage(root: HTMLElement, position: () => number) {
  const frame = root.querySelector<HTMLElement>('[data-frame]')!;
  whenNear(root, position, () => import('./case-diorama').then(({ cases }) => cases(root, { position, frame, wide: false })));
}

// El 3D pesa, así que se pide al acercarse a la sección
function whenNear(root: HTMLElement, position: () => number, load: () => Promise<void>, instead: (quiet?: boolean) => void = () => {}) {
  splitTitles(root);
  const still = (quiet = false) => {
    instead(quiet);
    const lamp = () => root.style.setProperty('--view', position().toFixed(3)); // la luz de las pestañas, que con 3D lleva el motor
    root.querySelector('[data-track]')!.addEventListener('scroll', lamp, { passive: true });
    lamp();
  };
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (quiet || !('WebGL2RenderingContext' in window)) { still(quiet); return; }
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    load().catch(() => still());
  }, { rootMargin: '600px 0px' });
  near.observe(root);
}
