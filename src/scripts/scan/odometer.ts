const ROWS = 11;

export const columnsOf = (odometer: HTMLElement) => [...odometer.querySelectorAll<HTMLElement>('.sc-odo-col')];

/** Rolls a server-rendered odometer (Odometer.astro) to a new number; missing digits go blank. */
export function roll(odometer: HTMLElement, value: string) {
  const columns = columnsOf(odometer);
  const cells = [...value.replace(/[^\d ]/g, '').padStart(columns.length)];
  columns.forEach((column, index) => {
    settle(column);
    column.classList.toggle('is-blank', cells[index] === ' ');
    column.style.setProperty('--d', cells[index] === ' ' ? '0' : String(Number(cells[index]) + 1));
  });
}

/** Spins one column a full turn and lands on the same digit, as the scan line crosses it. */
export function spin(column: HTMLElement) {
  if (column.classList.contains('is-spin')) return;
  const row = Number(column.style.getPropertyValue('--d'));
  column.classList.add('is-spin');
  column.style.setProperty('--d', String(row + ROWS));
  window.setTimeout(() => settle(column), 1300);
}

function settle(column: HTMLElement) {
  if (!column.classList.contains('is-spin')) return;
  const row = Number(column.style.getPropertyValue('--d'));
  column.classList.add('is-reset');
  column.classList.remove('is-spin');
  column.style.setProperty('--d', String(row >= ROWS ? row - ROWS : row));
  void column.offsetWidth;
  column.classList.remove('is-reset');
}
