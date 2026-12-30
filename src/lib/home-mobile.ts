// Montaje de la portada en el móvil. HomeRedesign.astro lo pide por debajo de 760 px, cada vez que la ventana pasa a ese tamaño.
import { caseStage, diagnosticStage } from './mobile-stages';
import { serviceGears } from './service-gears';
import { swipeTrack } from './swipe-track';

let folded = false;

export function mountHomeMobile(narrow: MediaQueryList) {
  const stage = document.querySelector<HTMLElement>('#diagnostico [data-stage]');
  const cases = document.querySelector<HTMLElement>('#caso-real [data-stage]');
  const gears = document.querySelector<HTMLElement>('[data-gears]');
  if (stage) diagnosticStage(stage, swipeTrack(stage).position);
  if (cases) caseStage(cases, swipeTrack(cases).position);
  if (gears) serviceGears(gears, swipeTrack(gears).go);
  if (!folded) foldServicesAnswer(narrow);
  folded = true;
}

// La respuesta larga de «Servicios» cierra la sección en el móvil, plegada. En ordenador vuelve a su sitio, junto al título.
function foldServicesAnswer(narrow: MediaQueryList) {
  const answer = document.querySelector<HTMLElement>('[data-services-answer]');
  const end = document.querySelector<HTMLElement>('[data-services-end]');
  if (!answer || !end) return;
  const heading = answer.parentElement!;
  const title = answer.querySelector('h3')!;
  const text = answer.querySelector('p')!;
  const question = title.textContent!;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = question;
  text.id = 'services-answer';
  button.setAttribute('aria-controls', text.id);
  button.setAttribute('aria-expanded', 'false');

  const place = () => {
    (narrow.matches ? end : heading).append(answer);
    title.replaceChildren(narrow.matches ? button : question);
    text.hidden = narrow.matches && button.getAttribute('aria-expanded') === 'false';
  };
  button.addEventListener('click', () => {
    text.hidden = !text.hidden;
    button.setAttribute('aria-expanded', String(!text.hidden));
  });
  narrow.addEventListener('change', place);
  place();
}
