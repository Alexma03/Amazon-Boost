// Pone un elemento nuevo, sin lo que tuviera enganchado, en el sitio del que hay. Al estrechar la ventana, la versión del móvil
// ocupa el lugar de la de ordenador: estrena lienzo y botón, y la anterior se para al ver que el suyo ya no está en la página.
export function renew<T extends HTMLElement>(root: HTMLElement, query: string) {
  const old = root.querySelector<T>(query)!, next = old.cloneNode(true) as T;
  old.replaceWith(next);
  return next;
}

// El botón de pausa de las animaciones: cambia su icono y su nombre, y avisa.
export function pauseButton(button: HTMLButtonElement, onChange: (paused: boolean) => void) {
  labelPause(button, false);
  button.addEventListener('click', () => {
    const paused = button.getAttribute('aria-pressed') !== 'true';
    labelPause(button, paused);
    onChange(paused);
  });
}

export function labelPause(button: HTMLButtonElement, paused: boolean) {
  button.setAttribute('aria-pressed', String(paused));
  button.setAttribute('aria-label', paused ? 'Reanudar animación' : 'Pausar animación');
}
