const ROWS = 11;

/** Rolls a server-rendered odometer (Odometer.astro) to a new whole number; missing digits go blank. */
export function roll(odometer: HTMLElement, value: string) {
  const columns = [...odometer.children] as HTMLElement[];
  const cells = [...value.padStart(columns.length)];
  columns.forEach((column, index) => {
    settle(column);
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
