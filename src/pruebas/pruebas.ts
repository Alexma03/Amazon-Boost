// Rama de pruebas: enseña una idea de servicios, monta su escena la primera vez que se ve y deja cambiar de idea y de cajas.
type Montar = (root: HTMLElement, como: { wide: boolean; quiet: boolean }) => unknown;
const MOTORES: Record<string, () => Promise<Montar>> = {
  producto: () => import('./producto').then((m) => m.producto),
  valla: () => import('./valla').then((m) => m.valla),
  pendulo: () => import('./pendulo').then((m) => m.pendulo),
  piezas: () => import('./piezas').then((m) => m.piezas),
  muro: () => import('./muro').then((m) => m.muro),
};
const montadas = new Set<string>();

export function arrancar() {
  const selector = document.querySelector<HTMLElement>('[data-selector]')!, ideas = [...document.querySelectorAll<HTMLElement>('[data-idea]')], pedido = new URLSearchParams(location.search);
  const escenario = document.querySelector<HTMLElement>('#diagnostico [data-stage]')!;
  const marca = (grupo: string, id: string) => selector.querySelectorAll<HTMLElement>(`[data-elige^="${grupo}-"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.elige === `${grupo}-${id}`)));
  const montar = (root: HTMLElement) => {
    const id = root.dataset.idea!; if (montadas.has(id)) return; montadas.add(id);
    const cerca = new IntersectionObserver(([v]) => {
      if (!v.isIntersecting) return; cerca.disconnect();
      MOTORES[id]().then((m) => m(root, { wide: matchMedia('(min-width: 1024px)').matches, quiet: matchMedia('(prefers-reduced-motion: reduce)').matches })).then(() => root.classList.add('is-live')).catch((e) => console.error(id, e));
    }, { rootMargin: '900px 0px' });
    cerca.observe(root);
  };
  const servicio = (id: string, ir: boolean) => {
    ideas.forEach((s) => { s.hidden = s.dataset.idea !== id; }); marca('servicios', id);
    const root = ideas.find((s) => s.dataset.idea === id)!; montar(root);
    if (!ir) return;
    dispatchEvent(new Event('resize')); scrollTo({ top: root.getBoundingClientRect().top + scrollY - 64, behavior: 'instant' });
  };
  const cajas = (id: string, ir: boolean) => {
    if (escenario.dataset.cajas !== id) { escenario.dataset.cajas = id; escenario.dispatchEvent(new Event('cajas')); } marca('cajas', id);
    if (ir) { const c = escenario.getBoundingClientRect(); if (c.bottom < 200 || c.top > innerHeight - 200) scrollTo({ top: (document.querySelector('#diagnostico [data-stage-rail]') ?? escenario).getBoundingClientRect().top + scrollY - 40, behavior: 'instant' }); }
  };
  const elegir = (clave: string, ir: boolean) => { const [grupo, id] = clave.split('-'); (grupo === 'cajas' ? cajas : servicio)(id, ir); if (ir) { pedido.set(grupo, id); history.replaceState(null, '', `?${pedido}${location.hash}`); } };
  const de = (grupo: string, primero: string) => { const id = pedido.get(grupo) ?? primero; return selector.querySelector(`[data-elige="${grupo}-${id}"]`) ? id : primero; };
  elegir(`cajas-${de('cajas', 'nuevas')}`, false); elegir(`servicios-${de('servicios', 'producto')}`, false);
  selector.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-elige]'); if (b) elegir(b.dataset.elige!, true); });
  const cierra = selector.querySelector<HTMLElement>('[data-cierra]')!;
  cierra.addEventListener('click', () => { const p = selector.classList.toggle('is-plegado'); cierra.setAttribute('aria-expanded', String(!p)); cierra.setAttribute('aria-label', p ? 'Ver las pruebas' : 'Plegar el selector'); });
}
