// En ordenador el escenario se queda fijo bajo la cabecera y, al bajar la página, pasa de un área a la siguiente.
// El desplazamiento es el de siempre: aquí solo se lee qué área toca, y el cambio lo hace cada escena entero, por su cuenta: aunque la página
// se quede entre dos, en pantalla siempre hay una. Las pestañas ([data-go]) llevan al punto de su área.
const HOLD = .3; // lo que descansan la primera y la última, en tramos

export function stageScroll(rail: HTMLElement, stage: HTMLElement) {
  const panels = [...stage.querySelectorAll<HTMLElement>('[data-panel]')];
  const tabs = stage.querySelectorAll<HTMLButtonElement>('[data-go]');
  const last = panels.length - 1;
  const legs = last + 2 * HOLD;
  let current = -1;
  let frame = 0;

  const start = () => (parseFloat(getComputedStyle(stage).top) || 0) - rail.getBoundingClientRect().top; // lo que se ha bajado desde que se fija
  const travel = () => rail.offsetHeight - stage.offsetHeight;
  const leg = () => Math.min(last, Math.max(0, (start() / (travel() || 1)) * legs - HOLD));

  const update = () => {
    frame = 0;
    if (travel() < 1) return; // el escenario no está fijo: la ventana es más estrecha
    const next = Math.round(leg());
    if (next === current) return;
    current = next;
    panels.forEach((panel, index) => panel.classList.toggle('is-current', index === next));
    tabs.forEach((tab, index) => tab.setAttribute('aria-pressed', String(index === next)));
  };
  const go = (index: number) => {
    if (travel() > 1) scrollTo({ top: scrollY - start() + travel() * ((index + HOLD) / legs), behavior: 'smooth' });
  };

  addEventListener('scroll', () => { frame ||= requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);
  tabs.forEach((tab) => tab.addEventListener('click', () => go(Number(tab.dataset.go))));
  update();

  // con la ventana más estrecha, el escenario no está fijo y la escena espera donde estaba
  return { go, position: () => Math.max(0, current) };
}
