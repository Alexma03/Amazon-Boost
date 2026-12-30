// Montaje de la portada en ordenador. HomeRedesign.astro lo pide desde 1024 px, cada vez que la ventana pasa a ese tamaño.
import { splitTitles } from './diagnostic-stage';
import { serviceMechanism } from './service-mechanism';
import { stageScroll } from './stage-scroll';

export function mountHomeDesktop() {
  const section = document.querySelector<HTMLElement>('#diagnostico.has-stage');
  if (section) mountStage(section);
  const gears = document.querySelector<HTMLElement>('.has-gears [data-gears]');
  if (gears) serviceMechanism(gears);
}

function mountStage(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>('[data-stage]')!;
  splitTitles(stage);
  const { position } = stageScroll(section.querySelector<HTMLElement>('[data-stage-rail]')!, stage);

  // Sin 3D vuelve el panel de siempre, que es más bajo: quien ya esté más abajo sigue viendo lo mismo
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
    if (!able()) { drop(); return; }
    import('./diagnostic-diorama')
      .then(({ diorama }) => diorama(stage, { position, frame: stage.querySelector<HTMLElement>('[data-frame]')! }))
      .catch(drop);
  }, { rootMargin: '1200px 0px' });

  // El escenario está justo debajo de la cabecera: para no competir con ella, se descarga con el primer movimiento de la página
  const watch = () => near.observe(stage);
  if (scrollY > 0) watch(); else addEventListener('scroll', watch, { once: true, passive: true });
  // Si el equipo puede con él se mira antes, en un rato libre; así, cuando no puede, el cambio no lo ve nadie
  let graphics: boolean | undefined;
  const able = () => (graphics ??= hasGraphics());
  const early = () => { if (!able()) drop(); };
  if ('requestIdleCallback' in window) requestIdleCallback(early, { timeout: 2000 }); else setTimeout(early, 300);
}

// Sin tarjeta gráfica, el navegador dibuja el 3D con el procesador y va a tirones
function hasGraphics() {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return false;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|software|basic render/i.test(name);
}
