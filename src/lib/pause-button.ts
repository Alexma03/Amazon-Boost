// El botón de pausa de los dibujos animados: cambia su icono y su nombre, y avisa.
export function pauseButton(button: HTMLButtonElement, onChange: (paused: boolean) => void) {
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
