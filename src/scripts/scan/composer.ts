const MAX = 12;
const list = new Intl.ListFormat('es', { type: 'conjunction' });

export function mountComposer(root: HTMLElement) {
  const count = root.querySelector<HTMLElement>('[data-count]')!;
  const noun = root.querySelector<HTMLElement>('[data-noun]')!;
  const less = root.querySelector<HTMLButtonElement>('[data-less]')!;
  const more = root.querySelector<HTMLButtonElement>('[data-more]')!;
  const result = root.querySelector<HTMLElement>('[data-result]')!;
  const ask = root.querySelector<HTMLAnchorElement>('[data-ask]')!;
  const markets = [...root.querySelectorAll<HTMLButtonElement>('[data-market]')];
  let products = 1;

  const render = () => {
    const chosen = markets.filter((market) => market.getAttribute('aria-pressed') === 'true');
    const many = products === MAX ? `${MAX} o más` : String(products);
    count.textContent = products === MAX ? `${MAX}+` : String(products);
    noun.textContent = products === 1 ? 'producto' : 'productos';
    less.disabled = products === 1;
    more.disabled = products === MAX;
    markets.forEach((market) => {
      const row = root.querySelector<HTMLElement>(`[data-labels="${market.dataset.market}"]`)!;
      row.classList.toggle('is-on', chosen.includes(market));
      row.querySelectorAll('.sc-label').forEach((label, index) => label.classList.toggle('is-on', index < products));
    });
    const single = products === 1 && chosen.length === 1 && chosen[0].dataset.market !== 'EU';
    result.textContent = single ? 'Desde 400 € + IVA al mes' : 'Precio cerrado, por escrito';
    const names = list.format(chosen.map((market) => market.dataset.market === 'EU' ? 'el resto de Europa' : market.dataset.name!));
    ask.href = `https://wa.me/34650606400?text=${encodeURIComponent(`Hola Sergio, vendo ${many} ${noun.textContent} en ${names} y quiero saber el precio de la gestión mensual.`)}`;
  };

  less.addEventListener('click', () => { products = Math.max(1, products - 1); render(); });
  more.addEventListener('click', () => { products = Math.min(MAX, products + 1); render(); });
  markets.forEach((market) => market.addEventListener('click', () => {
    const on = market.getAttribute('aria-pressed') === 'true';
    if (on && markets.filter((item) => item.getAttribute('aria-pressed') === 'true').length === 1) return;
    market.setAttribute('aria-pressed', String(!on));
    render();
  }));
}
