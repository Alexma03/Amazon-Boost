// Los dibujos animados de siempre, uno por panel, para los móviles sin 3D o que piden menos movimiento.
// Se copian de DiagnosticExperience: en el móvil no se ve, pero está en la página.
import { diagnosticSignals } from '../data/home-signals.ts';
import { labelPause, pauseButton } from './pause-button';

export function showDrawings(root: HTMLElement, still: boolean) {
  const artwork = document.querySelector<HTMLElement>('[data-diagnostic] .diagnostic-artwork')!;
  const slots = root.querySelectorAll<HTMLElement>('[data-slot]');
  const drawings = Object.entries(diagnosticSignals).map(([area, signal], index) => {
    const drawing = document.createElement('div');
    drawing.className = 'ab-drawing';
    drawing.dataset.motion = still ? 'still' : 'paused';
    drawing.innerHTML = `
      <div class="ab-drawing-inner" aria-hidden="true">
        <div class="ab-drawing-head"><strong>${signal.metric}</strong><span>${signal.detail}</span></div>
        <div class="ab-drawing-keys">${signal.checks.map((check) => `<span>${check.label}</span>`).join('')}</div>
      </div>
      <button class="ab-motion" type="button" aria-label="Pausar animación" aria-pressed="false"><span aria-hidden="true"></span></button>`;
    const scene = artwork.querySelector<HTMLElement>(`[data-diagnostic-scene="${area}"]`)!.cloneNode(true) as HTMLElement;
    scene.hidden = false;
    const art = artwork.cloneNode(false) as HTMLElement;
    art.append(scene);
    drawing.querySelector('.ab-drawing-head')!.after(art);
    slots[index].append(drawing);
    return drawing;
  });
  root.classList.remove('is-live');
  root.classList.add('has-drawings');
  if (still) return;

  // Cada dibujo se mueve solo cuando se ve y empieza de nuevo al entrar. En pausa, el que aparece sale completo, no vacío.
  const visible = new Set<HTMLElement>();
  const buttons = drawings.map((drawing) => drawing.querySelector<HTMLButtonElement>('.ab-motion')!);
  let paused = false;
  const sync = (drawing: HTMLElement) => {
    const frozen = visible.has(drawing) && drawing.dataset.motion === 'paused';
    drawing.dataset.motion = !paused ? (visible.has(drawing) ? 'running' : 'paused') : frozen ? 'paused' : 'still';
  };
  const seen = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    const drawing = target as HTMLElement;
    if (isIntersecting && !visible.has(drawing)) {
      drawing.getAnimations({ subtree: true }).forEach((animation) => { animation.currentTime = 0; });
      visible.add(drawing);
    } else if (!isIntersecting) visible.delete(drawing);
    sync(drawing);
  }), { threshold: .04 });
  drawings.forEach((drawing) => seen.observe(drawing));
  buttons.forEach((button) => pauseButton(button, (next) => {
    paused = next;
    buttons.forEach((other) => labelPause(other, paused));
    drawings.forEach((drawing) => { drawing.dataset.motion = visible.has(drawing) ? (paused ? 'paused' : 'running') : paused ? 'still' : 'paused'; });
  }));
}
