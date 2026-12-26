import { roll } from './odometer';

export function mountChecklist(root: HTMLElement) {
  const items = [...root.querySelectorAll<HTMLButtonElement>('[data-item]')];
  const odometer = root.querySelector<HTMLElement>('[data-odo]')!;
  const copy = root.querySelector<HTMLButtonElement>('[data-copy]')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const label = copy.textContent!;
  items.forEach((item) => item.addEventListener('click', () => {
    item.setAttribute('aria-pressed', String(item.getAttribute('aria-pressed') !== 'true'));
    roll(odometer, String(items.filter((entry) => entry.getAttribute('aria-pressed') === 'true').length));
  }));
  copy.addEventListener('click', async () => {
    const text = `${root.dataset.copyTitle}\n${items.map((item) => `- ${item.textContent!.trim()}`).join('\n')}`;
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Lista copiada'; } catch { copy.textContent = 'No se ha podido copiar'; }
    status.textContent = copy.textContent;
    window.setTimeout(() => { copy.textContent = label; status.textContent = ''; }, 2200);
  });
}
