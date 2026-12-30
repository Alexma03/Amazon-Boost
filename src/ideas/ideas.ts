// Rama de pruebas: enseña una idea de cada sección y monta su escena la primera vez que se ve.
import { stageScroll } from '../lib/stage-scroll';
import { splitTitles } from '../lib/split-titles';
import { swipeTrack } from '../lib/swipe-track';

export interface Mando { position: () => number; wide: boolean; quiet: boolean }
type Motor = (root: HTMLElement, mando: Mando) => unknown;
const MOTORES: Record<string, () => Promise<Motor>> = {
  'casos-puerta': () => import('./puerta').then((m) => m.puerta),
  'casos-cifra': () => import('./cifra').then((m) => m.cifra),
  'casos-hilo': () => import('./hilo').then((m) => m.hilo),
  'servicios-caja': () => import('./caja').then((m) => m.caja),
  'servicios-cinta': () => import('./cinta').then((m) => m.cinta),
  'servicios-dentro': () => import('./dentro').then((m) => m.dentro),
};
const montadas = new Set<string>();

function montar(seccion: HTMLElement) {
  const clave = seccion.dataset.idea!;
  if (montadas.has(clave)) return;
  montadas.add(clave);
  const wide = matchMedia('(min-width: 1024px)').matches, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = seccion.querySelector<HTMLElement>('[data-stage]')!;
  const rail = seccion.querySelector<HTMLElement>('[data-stage-rail]');
  let position = () => 0;
  if (rail) {
    splitTitles(root);
    seccion.classList.toggle('has-stage', wide);
    position = wide ? stageScroll(rail, root).position : swipeTrack(root).position;
    const foco = () => root.style.setProperty('--view', String(Math.round(position())));
    (wide ? window : root.querySelector('[data-track]')!).addEventListener('scroll', () => requestAnimationFrame(foco), { passive: true }); foco();
  }
  const cerca = new IntersectionObserver(([v]) => {
    if (!v.isIntersecting) return;
    cerca.disconnect();
    MOTORES[clave]().then((motor) => motor(root, { position, wide, quiet })).catch((error) => console.error(clave, error));
  }, { rootMargin: '900px 0px' });
  cerca.observe(root);
}

export function arrancar() {
  const selector = document.querySelector<HTMLElement>('[data-selector]')!;
  const secciones = [...document.querySelectorAll<HTMLElement>('[data-idea]')];
  const pedido = new URLSearchParams(location.search);
  const elegir = (clave: string, ir: boolean) => {
    const [grupo, id] = clave.split('-');
    secciones.filter((s) => s.dataset.idea!.startsWith(`${grupo}-`)).forEach((s) => { s.hidden = s.dataset.idea !== clave; });
    selector.querySelectorAll<HTMLElement>(`[data-elige^="${grupo}-"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.elige === clave)));
    const seccion = secciones.find((s) => s.dataset.idea === clave)!;
    montar(seccion);
    if (!ir) return;
    pedido.set(grupo, id);
    history.replaceState(null, '', `?${pedido}`);
    dispatchEvent(new Event('resize'));
    const rail = seccion.querySelector<HTMLElement>('[data-stage-rail]'), stage = seccion.querySelector<HTMLElement>('[data-stage]')!, fijo = seccion.classList.contains('has-stage');
    const top = (fijo ? rail! : stage).getBoundingClientRect().top + scrollY - (fijo ? 64 - (rail!.offsetHeight - stage.offsetHeight) * 0.18 : 64);
    scrollTo({ top, behavior: 'instant' });
  };
  for (const [grupo, primera] of [['casos', 'puerta'], ['servicios', 'caja']]) {
    const clave = `${grupo}-${pedido.get(grupo) ?? primera}`;
    elegir(clave in MOTORES ? clave : `${grupo}-${primera}`, false);
  }
  selector.addEventListener('click', (e) => {
    const boton = (e.target as HTMLElement).closest<HTMLElement>('[data-elige]');
    if (boton) elegir(boton.dataset.elige!, true);
  });
  const cierra = selector.querySelector<HTMLElement>('[data-cierra]')!;
  cierra.addEventListener('click', () => { const plegado = selector.classList.toggle('is-plegado'); cierra.setAttribute('aria-expanded', String(!plegado)); cierra.setAttribute('aria-label', plegado ? 'Ver las ideas' : 'Plegar el selector'); });
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' });
}
