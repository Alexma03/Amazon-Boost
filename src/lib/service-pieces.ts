// «Servicios»: el verbo de cada servicio, cortado en 26 piezas que flotan cada una a su distancia. Desde un punto exacto encajan y el verbo
// se lee como si estuviera impreso; en cuanto la cámara se aparta, se ve que estaban sueltas. Al cambiar de servicio, las piezas giran y
// montan el verbo siguiente. Los cortes salen de scripts/cut-service-words.py; cómo se pintan, en service-pieces-gl.ts.
import WORDS from '../data/service-words.json';
import { azar, limite, suave, TAU } from './motion-curves';
import { pauseButton } from './pause-button';
import { servicePicker } from './service-picker';
import { CENTRO, D, GROSOR, type Montaje, OJO, pintor, SUELO } from './service-pieces-gl';
import { construir, N } from './word-pieces';

type Vec3 = [number, number, number];
type Quat = [number, number, number, number];

const LARGO = 14; // lo que mide el verbo de lado a lado; de aquí sale la escala de todo
const REPARTO = 0.095; // cuánto se separan las piezas en profundidad, a cada lado, en partes de la distancia al ojo
const VUELTA = 1.25; // lo que giran de un verbo a otro, en radianes
const VUELO = 1.75; // segundos
const CADA = 8; // segundos por servicio, si nadie toca nada
const BASE = 0.1362; // del pie de la caja de la letra a su renglón, en cuerpos

const girarY = ([x, y, z]: Vec3, a: number): Vec3 => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)];
const deEje = ([x, y, z]: Vec3, a: number): Quat => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const por = ([a, b, c, d]: Quat, [x, y, z, w]: Quat): Quat => [d * x + a * w + b * z - c * y, d * y - a * z + b * w + c * x, d * z + a * y - b * x + c * w, d * w - a * x - b * y - c * z];
const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
const parte = (n: number) => n - Math.floor(n);

// Lo que hace distinta a cada pieza, igual en todas las visitas. Con la proporción áurea, las vecinas quedan siempre a distancias bien distintas
const PIEZAS = Array.from({ length: N }, (_, i) => {
  const alto = azar(i, 3) * 2 - 1, vuelta = azar(i, 4) * TAU, r = Math.sqrt(1 - alto * alto);
  return {
    lejos: 1 + REPARTO * (2 * parte(i * 0.618034 + 0.31) - 1),
    eje: [r * Math.cos(vuelta), alto, r * Math.sin(vuelta)] as Vec3,
    suelta: [((i + 0.5) / N - 0.5) * 12.4 + (azar(i, 5) - 0.5) * 0.8, SUELO + 1.2 + parte(i * 0.618034 + 0.12) * 3.6, (parte(i * 0.754878 + 0.4) - 0.55) * 5.6] as Vec3,
    ladeo: (0.7 + azar(i, 8) * 1.5) * (i % 2 ? 1 : -1),
    desvio: [(azar(i, 9) - 0.5) * 1.6, (azar(i, 10) - 0.35) * 3.4, (azar(i, 11) - 0.5) * 4] as Vec3,
    fase: azar(i, 12) * TAU,
    turno: azar(i, 13),
  };
});

export async function servicePieces(root: HTMLElement) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const letreros = [...root.querySelectorAll<HTMLElement>('[data-word]')];
  const datos = letreros.map((letrero) => WORDS[letrero.textContent!.trim() as keyof typeof WORDS]);
  const verbos = datos.map(construir);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pintar = pintor(lienzo, verbos, matchMedia('(max-width: 1023px)').matches);

  /* ---------- Medidas: la página coloca cada verbo como texto y la escena se ajusta a él ---------- */
  let ancho = 0, alto = 0, unidad = 1, ojoY = 0, techo = 1, bisel = 0.004, nivel = 0, ritmo = 12;
  const letras = verbos.map(() => [0, -OJO, 1]); // origen del renglón y cuerpo de cada verbo, en la escena
  const centros = verbos.map(() => new Float32Array(N * 4));
  const medir = () => {
    const caja = lienzo.getBoundingClientRect();
    if (!caja.width) return;
    ancho = caja.width;
    alto = caja.height;
    const cuerpos = letreros.map((letrero) => parseFloat(getComputedStyle(letrero).fontSize));
    const sitios = letreros.map((letrero) => letrero.getBoundingClientRect());
    unidad = Math.max(...cuerpos.map((cuerpo, k) => cuerpo * verbos[k].ancho)) / LARGO;
    ojoY = sitios[0].bottom - caja.top - cuerpos[0] * BASE - OJO * unidad;
    techo = ojoY / unidad - 1.45;
    bisel = Math.min(0.009, 1.7 / Math.min(...cuerpos));
    verbos.forEach((verbo, k) => {
      const cuerpo = cuerpos[k] / unidad, x = (sitios[k].left - caja.left - ancho / 2) / unidad + (datos[k].b / 1000) * cuerpo;
      letras[k] = [x, -OJO, cuerpo];
      verbo.centros.forEach(([u, v], i) => {
        const { lejos } = PIEZAS[i], s = lejos * (1 + GROSOR / 2);
        centros[k].set([s * (x + u * cuerpo), s * (v * cuerpo - OJO), D * (1 - s), lejos], i * 4);
      });
    });
    const nitidez = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(3.8e6 / (ancho * alto))) * [1, 0.75, 0.55][nivel];
    lienzo.width = Math.round(ancho * nitidez);
    lienzo.height = Math.round(alto * nitidez);
    componer(); // al cambiar de medida, el lienzo se borra
  };

  /* ---------- El movimiento ---------- */
  let de = -1, a = 0, t = quieto ? 1 : 0, sentido = 1; // de qué verbo a cuál, por dónde va y hacia qué lado; con «de» en -1, están sueltas
  let espera: [number, number] | null = null, empezado = quieto, hora = 0, calma = 0, pausado = false, visible = false, asoma = false, antes = 0, pedido = 0, cambio = true;
  const mando = servicePicker(root, {
    every: CADA,
    onChange(k, hacia) {
      cambio = true;
      calma = 0;
      if (quieto || !empezado) a = k; // si aún están sueltas, se montan directamente en el que se ha pedido
      else if (t < 1) espera = [k, hacia]; // el vuelo empezado se termina, más deprisa
      else [de, a, sentido, t] = [a, k, hacia, 0];
      pedir();
    },
  });

  const giros = new Float32Array(N * 4), sitiosA = new Float32Array(N * 4), sitiosB = new Float32Array(N * 4);
  const colocar = () => {
    const sueltas = de < 0, avance = suave(t), giraA = -sentido * VUELTA * avance, giraB = sentido * (sueltas ? 0.7 : VUELTA) * (1 - avance);
    PIEZAS.forEach((p, i) => {
      // la onda entra por el lado hacia el que se va
      const orden = i / (N - 1), turno = (sentido > 0 ? orden : 1 - orden) * 0.2 + p.turno * 0.08;
      const w = suave((t - 0.03 - turno) / 0.66), arco = Math.sin(Math.PI * w), falta = 1 - w;
      const sitio = (k: number, angulo: number) => girarY([centros[k][i * 4], centros[k][i * 4 + 1], centros[k][i * 4 + 2]], angulo);
      const B = sitio(a, giraB);
      let A: Vec3, tumbo: number;
      if (sueltas) {
        const [x, y, z] = p.suelta;
        A = [x + Math.sin(hora * 0.4 + p.fase) * 0.13, y + Math.sin(hora * 0.7 + p.fase * 2) * 0.13, z];
        tumbo = (p.ladeo + Math.sin(hora * 0.33 + p.fase) * 0.22) * falta;
      } else {
        A = sitio(de, giraA);
        tumbo = TAU * w * (i % 2 ? 1 : -1);
      }
      const junto = sueltas ? 1 : 1 - 0.3 * arco; // a medio camino se recogen, y así ninguna se sale de la pantalla
      const x = mezcla(A[0], B[0], w) * junto + p.desvio[0] * arco, z = mezcla(A[2], B[2], w) * junto + p.desvio[2] * arco;
      let y = Math.max(mezcla(A[1], B[1], w) + p.desvio[1] * arco, SUELO + 0.75);
      // en el aire, tampoco se salen por arriba, donde están las pestañas
      const tope = (techo * (D - z)) / D, aire = limite(Math.max(arco, sueltas ? falta : 0) * 20);
      if (y > tope) y -= (y - tope - 0.7 * (1 - Math.exp((tope - y) / 0.7))) * aire;

      // cada pieza se convierte en la suya del otro verbo mientras da la vuelta
      const muda = sueltas ? 1 : suave((w - 0.36) / 0.28), angulo = (muda * Math.PI) / 2;
      sitiosA.set([x, y, z, Math.cos(angulo)], i * 4);
      sitiosB.set([x, y, z, Math.sin(angulo)], i * 4);
      giros.set(por(deEje(p.eje, tumbo), deEje([0, 1, 0], sueltas ? giraB * w : mezcla(giraA, giraB, w))), i * 4);
    });
  };

  /* ---------- La cámara: gira alrededor del verbo sin dejar de mirar de frente, como un objetivo descentrable ---------- */
  let az = 0, el = 0, ratonX = 0, ratonY = 0, encima = 0, cerca = 0, empuje = 0, bajada = scrollY;
  const camara = new Float32Array(16), ojo = [0, 0, D];
  const mirar = () => {
    const [ca, sa, ce, se] = [Math.cos(az), Math.sin(az), Math.cos(el), Math.sin(el)];
    const R = [[ca, 0, -sa], [-se * sa, ce, -se * ca], [ce * sa, se, ce * ca]]; // del mundo a la cámara
    [0, 1, 2].forEach((c) => { ojo[c] = (c === 1 ? CENTRO : 0) - R[1][c] * CENTRO + R[2][c] * D; });
    const corre = R.map((fila, f) => (f === 1 ? CENTRO : 0) - fila[1] * CENTRO - (f === 2 ? D : 0));
    // al girar se aleja un poco, para que los extremos no se salgan
    const aleja = 1 / (1 + Math.abs(az) * 0.42 + Math.sin(Math.PI * t) * (de < 0 ? 0.07 : 0.1));
    const foco = unidad * D * aleja, medio = ojoY - CENTRO * unidad, eje = medio + (ojoY - medio) * aleja, cercano = 4, lejano = 60;
    const col = [...[0, 1, 2].map((c) => [R[0][c], R[1][c], R[2][c], 0]), [...corre, 1]];
    col.forEach(([x, y, z, w], c) => camara.set([
      ((2 * foco) / ancho) * x,
      ((2 * foco) / alto) * y - (1 - (2 * eje) / alto) * z,
      (-(lejano + cercano) * z - 2 * lejano * cercano * w) / (lejano - cercano),
      -z,
    ], c * 4));
  };

  const componer = () => {
    colocar();
    mirar();
    const montaje = (k: number, sitios: Float32Array): Montaje => ({ k, letra: letras[k], centros: centros[k], sitios, giros });
    const quedan = (sitios: Float32Array) => sitios.some((n, i) => i % 4 === 3 && n > 0.01);
    pintar([...(de >= 0 && quedan(sitiosA) ? [montaje(de, sitiosA)] : []), ...(quedan(sitiosB) ? [montaje(a, sitiosB)] : [])], camara, ojo, bisel);
    cambio = false;
  };

  const cuadro = (ahora: number) => {
    pedido = 0;
    const entre = ahora - antes, dt = limite(entre / 1000 / 0.05) * 0.05, viva = !pausado && !quieto, hacia = (prisa: number) => 1 - Math.exp(-dt * prisa);
    antes = ahora;
    if (!ancho) return;
    if (entre < 250) {
      ritmo += (entre - ritmo) * 0.05;
      if (ritmo > [27, 40, 1e9][nivel]) { nivel++; ritmo = 12; medir(); } // si el equipo no puede, menos nitidez
    }

    if (visible) empezado = true;
    if (viva) hora += dt;
    if (viva && visible && t === 1) { mando.tick(dt); calma += dt; }
    if (empezado && t < 1) {
      t = Math.min(1, t + (dt / VUELO) * (espera ? 2.2 : 1));
      if (t === 1) {
        de = a;
        calma = 0;
        if (espera && espera[0] !== a) [a, sentido, t] = [...espera, 0];
        espera = null;
      }
    }

    // montado, el verbo está entero casi siempre; cada tanto la cámara se aparta un poco y se ve de qué está hecho
    cerca += (encima - cerca) * hacia(3);
    const respiro = (calma % 7.2) - 2.2, respira = viva && t === 1 && respiro > 0 && respiro < 3.6 ? Math.sin((Math.PI * respiro) / 3.6) ** 2 * (Math.floor(calma / 7.2) % 2 ? -1 : 1) : 0;
    // al mover la página se entreabre y, al parar, vuelve a encajar
    const salto = scrollY - bajada;
    bajada = scrollY;
    empuje += (Math.max(-1, Math.min(1, salto / Math.max(1, entre) / 2.4)) - empuje) * hacia(9);
    // con el ratón hacia el centro, entero; hacia los lados, se rodea
    const hueco = (n: number) => Math.sign(n) * Math.max(0, Math.abs(n) - 0.16) * 1.19;
    const metaAz = quieto ? 0 : hueco(ratonX) * 0.2 * encima - mando.drag * 0.9 + respira * 0.062 * (1 - cerca);
    const metaEl = quieto ? 0 : hueco(ratonY) * 0.075 * encima - empuje * 0.13;
    const pasoAz = (metaAz - az) * hacia(mando.drag ? 14 : 4.2), pasoEl = (metaEl - el) * hacia(6);
    az += pasoAz;
    el += pasoEl;

    if (cambio || t < 1 || Math.abs(pasoAz) + Math.abs(pasoEl) > 0.00004) componer(); // quieto no hay nada que volver a pintar
    const sigue = Math.abs(metaAz - az) + Math.abs(metaEl - el) + Math.abs(empuje) + Math.abs(encima - cerca) > 0.0015;
    if (asoma && (viva || (empezado && t < 1) || sigue)) pedir();
  };
  function pedir() { pedido ||= requestAnimationFrame(cuadro); }

  root.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse') {
      const caja = lienzo.getBoundingClientRect(), entre = (n: number) => limite(n) * 2 - 1;
      ratonX = entre((event.clientX - caja.left) / caja.width);
      ratonY = -entre((event.clientY - caja.top) / caja.height);
      encima = 1;
    }
    pedir();
  });
  root.addEventListener('pointerleave', () => { encima = 0; pedir(); });
  addEventListener('scroll', () => { if (asoma) pedir(); }, { passive: true });
  pauseButton(root.querySelector<HTMLButtonElement>(':scope > [data-pause]')!, (paused) => { pausado = paused; pedir(); });
  lienzo.addEventListener('webglcontextlost', () => root.classList.remove('is-live')); // vuelve el verbo de texto

  new ResizeObserver(medir).observe(root);
  new IntersectionObserver((vistas) => {
    const vista = vistas.at(-1)!;
    asoma = vista.isIntersecting;
    visible = vista.intersectionRatio >= 0.6; // se montan cuando ya se ve dónde
    antes = performance.now();
    bajada = scrollY;
    if (asoma) pedir();
  }, { threshold: [0, 0.6] }).observe(lienzo);
  medir();
  root.classList.add('is-live');
}
