// Decide qué ve cada móvil en «Diagnóstico inicial»: el escenario en 3D o, si no puede con él o pide menos movimiento,
// los dibujos animados de siempre. El 3D pesa, así que se pide al acercarse a la sección.
export function diagnosticStage(root: HTMLElement, position: () => number) {
  splitTitles(root);
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const drawings = () => { void import('./diagnostic-drawings').then(({ showDrawings }) => showDrawings(root, quiet)).catch(() => {}); };
  if (quiet || !('WebGL2RenderingContext' in window)) { drawings(); return; }
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    import('./diagnostic-diorama').then(({ diorama }) => diorama(root, { position })).catch(drawings);
  }, { rootMargin: '600px 0px' });
  near.observe(root);
}

// Cada palabra del título sube por su cuenta al llegar a su panel. Se parten aquí: en el HTML, el título es una frase entera.
export function splitTitles(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-panel] h3').forEach((title) => {
    const words = title.textContent!.trim().split(/\s+/).map((word, index) => {
      const mask = document.createElement('span');
      const inner = document.createElement('span');
      mask.className = 'ab-stage-word';
      inner.style.setProperty('--n', String(index));
      inner.textContent = word;
      mask.append(inner);
      return mask;
    });
    title.replaceChildren(...words.flatMap((word, index) => (index ? [' ', word] : [word])));
  });
}
