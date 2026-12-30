// 5904.74 → «5.904,74». A mano, porque según la versión de Node o del navegador los miles de cuatro cifras salen con punto o sin él,
// y la web los escribe siempre con punto.
export const spanishNumber = (amount: number, decimals = Number.isInteger(amount) ? 0 : 2) => {
  const [whole, rest] = amount.toFixed(decimals).split('.');
  return whole.replace(/\B(?=(\d{3})+$)/g, '.') + (rest ? `,${rest}` : '');
};
export const euros = (amount: number, decimals?: number) => `${spanishNumber(amount, decimals)}\u00a0€`;
