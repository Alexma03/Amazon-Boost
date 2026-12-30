// Montaje de la portada en ordenador. HomeRedesign.astro lo pide desde 1024 px, cada vez que la ventana pasa a ese tamaño.
import { serviceMechanism } from './service-mechanism';
import { splitTitles } from './split-titles';
import { stageScroll } from './stage-scroll';

interface Control {
  position: () => number;
  frame: HTMLElement;
}

export function mountHomeDesktop() {
  mountStage('#diagnostico.has-stage', (stage, control) => import('./diagnostic-diorama').then(({ diorama }) => diorama(stage, control)));
  mountStage('#caso-real.has-stage', (stage, control) => import('./case-diorama').then(({ cases }) => cases(stage, { ...control, wide: true })));
  const gears = document.querySelector<HTMLElement>('.has-gears [data-gears]');
  if (gears) serviceMechanism(gears);
}

function mountStage(query: string, load: (stage: HTMLElement, control: Control) => Promise<void>) {
  const section = document.querySelector<HTMLElement>(query);
  if (!section) return;
  const stage = section.querySelector<HTMLElement>('[data-stage]')!;
  splitTitles(stage);
  const { position } = stageScroll(section.querySelector<HTMLElement>('[data-stage-rail]')!, stage);

  // Sin 3D vuelve lo que hay debajo, que es más bajo: quien ya esté más abajo sigue viendo lo mismo
  const drop = () => {
    near.disconnect();
    const next = section.nextElementSibling!;
    const before = next.getBoundingClientRect().top;
    section.classList.remove('has-stage');
    if (before < innerHeight) scrollBy({ top: next.getBoundingClientRect().top - before, behavior: 'instant' });
  };
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    if (able()) load(stage, { position, frame: stage.querySelector<HTMLElement>('[data-frame]')! }).catch(drop);
    else drop();
  }, { rootMargin: '1200px 0px' });

  // El primer escenario está justo debajo de la cabecera: para no competir con ella, se descarga con el primer movimiento de la página
  const watch = () => near.observe(stage);
  if (scrollY > 0) watch(); else addEventListener('scroll', watch, { once: true, passive: true });
  // Si el equipo puede con él se mira antes, en un rato libre; así, cuando no puede, el cambio no lo ve nadie
  const early = () => { if (!able()) drop(); };
  if ('requestIdleCallback' in window) requestIdleCallback(early, { timeout: 2000 }); else setTimeout(early, 300);
}

let graphics: boolean | undefined;
const able = () => (graphics ??= hasGraphics());

// Sin tarjeta gráfica, el navegador dibuja el 3D con el procesador y va a tirones
function hasGraphics() {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return false;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|software|basic render/i.test(name);
}
