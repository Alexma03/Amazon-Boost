// Cada palabra del título sube por su cuenta al llegar a su panel. Se parten aquí: en el HTML, el título es una frase entera.
// Lo que va unido por un espacio duro, como una cifra y su «€», sube junto.
export function splitTitles(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-panel] h3').forEach((title) => {
    const words = title.textContent!.trim().split(/[ \n]+/).map((word, index) => {
      const mask = document.createElement('span');
      const inner = document.createElement('span');
      mask.className = 'ab-stage-word';
      inner.style.setProperty('--n', String(index));
      inner.textContent = word;
      mask.append(inner);
      return mask;
    });
    title.replaceChildren(...words.flatMap((word, index) => (index ? [' ', word] : [word])));
  });
}
