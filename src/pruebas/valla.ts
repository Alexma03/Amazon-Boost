// La valla: un panel de lamas de tres caras, como los que giran en la carretera. Cada lama lleva un trozo del vídeo y del verbo;
// solo juntas dicen algo. Al cambiar de servicio giran en ola y dejan ver la cara siguiente.
import { pauseButton } from '../lib/pause-button';
import { bucle, foto, limite, pantalla, pelicula, raton } from './gl';
import { mando } from './mando';

const SOMBRA = `
uniform float uLamas; uniform float uHora; uniform float uTurno[40]; uniform float uGuino[40]; uniform vec2 uCaja; uniform vec2 uRaton; uniform float uCerca;
uniform sampler2D uPeliA; uniform sampler2D uPeliB; uniform sampler2D uTextoA; uniform sampler2D uTextoB; uniform vec4 uCubreA; uniform vec4 uCubreB; uniform float uCara; uniform float uSentido;
const float PI = 3.14159265;
float azar(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
vec3 lin(vec3 c){ return pow(max(c, 0.), vec3(2.2)); }
// lo impreso: el vídeo, un poco apagado hacia abajo para que se lea el verbo, y el verbo encima
vec3 impreso(sampler2D peli, sampler2D texto, vec4 cubre, vec2 uv){
  vec3 v = lin(texture(peli, uv * cubre.xy + cubre.zw).rgb);
  float l = dot(v, vec3(.2126, .7152, .0722)); v = mix(vec3(l), v, .9);
  v *= mix(.20, 1., smoothstep(.0, .86, uv.y));
  float t = texture(texto, uv).r; return mix(v, vec3(.97, .965, .95), t);
}
void main(){
  // el panel, en unidades de su alto; la cámara, delante
  vec2 q = (vUv - .5) * uTamano; vec2 medio = uCaja * .5; float alto = uCaja.y; vec2 P = q / alto; float aspecto = uCaja.x / uCaja.y;
  float w = aspecto / uLamas, d = w / 3.4641016, D = 2.35; // d: del eje a cada cara
  float mejor = -9.; vec3 color = vec3(.004); vec3 n = vec3(0., 0., 1.); float cual = -1., u = 0., cara = 0.; float y = P.y; float idx0 = floor(P.x / w + uLamas * .5);
  for (int k = -1; k <= 1; k++) {
    float i = idx0 + float(k); if (i < 0. || i >= uLamas) continue;
    float cx = (i + .5 - uLamas * .5) * w, giro = uTurno[int(i)] + uGuino[int(i)];
    for (int j = 0; j < 3; j++) {
      float a = giro + float(j) * 2.0943951, s = sin(a), c = cos(a); if (c < .02) continue;
      // el rayo sale de la cámara: x = X (D - z) / D
      float z = (s * cx + d - s * P.x) / (c - s * P.x / D), x = P.x * (D - z) / D, e = (x - cx - s * d) * c - (z - c * d) * s;
      if (abs(e) > w * .5 || z <= mejor) continue;
      mejor = z; n = vec3(s, 0., c); cual = i; u = e / w + .5; cara = mod(float(j) + uCara, 3.); y = P.y * (D - z) / D;
    }
  }
  float aa = 1. / (alto * uDpr);
  if (cual >= 0.) {
    vec2 uv = vec2((cual + u) / uLamas, y + .5);
    // la cara que se va y la que llega; la tercera no se llega a ver de frente
    vec3 tinta = cara < .5 ? impreso(uPeliA, uTextoA, uCubreA, uv) : impreso(uPeliB, uTextoB, uCubreB, uv);
    // luz de noche: cinco focos en la cornisa que iluminan el panel de arriba abajo
    float bano = 0.; for (int k = 0; k < 5; k++) { vec2 f = vec2((float(k) - 2.) * aspecto * .215, .60); vec2 r = vec2(uv.x * aspecto - aspecto * .5, uv.y - .5) - f; bano += exp(-r.x * r.x * 7.) / (1. + 2.6 * r.y * r.y); }
    float frente = pow(max(n.z, 0.), 1.5), lado = max(dot(n, normalize(vec3(-.55, 0., .5))), 0.);
    vec3 luz = vec3(1., .972, .93) * (.60 + .52 * bano) * frente + vec3(.16, .15, .14) * lado;
    // la vinilla brilla: cuando la lama pasa de lado, un reflejo la recorre
    vec3 ojo = normalize(vec3(-P.x, -P.y, D)), h = normalize(ojo + normalize(vec3(uRaton.x * 1.3 * uCerca - P.x * .4, .55, .9)));
    float brillo = pow(max(dot(n, h), 0.), 90.) * .16 + pow(max(dot(n, normalize(ojo + vec3(-1.1, .2, .5))), 0.), 40.) * .22 * (1. - frente);
    color = tinta * luz + brillo * vec3(1., .96, .9);
    // el canto de cada lama y la junta entre dos
    float borde = min(u, 1. - u) * w, junta = smoothstep(0., max(w * .035, aa * 1.6), borde); color *= mix(.16, 1., junta); color += smoothstep(w * .07, w * .035, borde) * junta * .018;
    color *= mix(.55, 1., smoothstep(-.9 * w, .29 * w, mejor)); // hacia dentro, más oscuro
  }
  // las lamas entran en dos carriles, arriba y abajo: ahí les da menos luz
  float filo = medio.y - abs(q.y); color *= mix(.12, 1., smoothstep(0., 16., filo)); color += vec3(.05, .049, .047) * smoothstep(3., 1.5, filo);
  color = color / (1. + max(color - .8, 0.) * .7); color = pow(color, vec3(1. / 2.2)); color += (azar(gl_FragCoord.xy + fract(uHora) * 61.) - .5) * .012;
  salida = vec4(color, 1.);
}`;

export async function valla(root: HTMLElement, { wide, quiet }: { wide: boolean; quiet: boolean }) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, escena = lienzo.parentElement!, verbos: string[] = JSON.parse(root.dataset.verbos!), claves = verbos.map((v) => v.toLowerCase()), cola = wide ? '' : '-v';
  const p = pantalla(lienzo, SOMBRA), LAMAS = wide ? 26 : 12, r = raton(root, lienzo);
  const peli = [p.textura('uPeliA'), p.textura('uPeliB')], letra = [p.textura('uTextoA', { mip: true, rojo: false }), p.textura('uTextoB', { mip: true })];
  const vivas = new Map<number, ReturnType<typeof pelicula>>(), carteles = new Map<number, HTMLImageElement>();
  const trae = (k: number) => { if (!vivas.has(k) && !quiet) vivas.set(k, pelicula(`/pruebas/clips/${claves[k]}${cola}.mp4`, escena)); if (!carteles.has(k)) void foto(`/pruebas/clips/${claves[k]}${cola}.webp`).then((f) => { carteles.set(k, f); pedir(); }); };
  await document.fonts.load("600 200px 'Inter Display'").catch(() => {});

  let caja = [1, 1], turno = 0, dur = 0, de = 0, a = 0, sentido = 1, girando = false, pausado = false, hora = 0; const guino = new Float32Array(LAMAS), giros = new Float32Array(LAMAS), pintado = [-1, -1];
  // el verbo, a lo ancho del panel y apoyado abajo
  const rotulo = (k: number) => {
    const W = 2048, H = Math.round((W * caja[1]) / caja[0]), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff';
    const margen = wide ? 0.034 : 0.05; x.font = "600 400px 'Inter Display','Inter',sans-serif"; x.letterSpacing = '-20px'; const ancho = x.measureText(verbos[k]).width - 20, t = Math.min((400 * W * (1 - 2 * margen)) / ancho, H * (wide ? 0.52 : 0.30)); x.font = `600 ${t}px 'Inter Display','Inter',sans-serif`; x.letterSpacing = `${-t * 0.05}px`; x.textBaseline = 'alphabetic'; x.fillText(verbos[k], W * margen - t * 0.05, H - (wide ? 0.040 * W : 0.075 * W)); return c;
  };
  const cubre = (medidas: [number, number]) => { const v = medidas[0] / medidas[1], b = caja[0] / caja[1], sx = v > b ? b / v : 1, sy = v > b ? 1 : v / b; return [sx, sy, (1 - sx) / 2, (1 - sy) / 2]; };
  const mide = () => { p.mide(); if (!p.ancho) return; caja = [p.ancho, p.alto]; pintado.fill(-1); pedir(); };
  const pone = (cara: 0 | 1, k: number) => {
    if (pintado[cara] !== k) { letra[cara].sube(rotulo(k)); pintado[cara] = k; const c = carteles.get(k); if (c) peli[cara].sube(c); else pintado[cara] = -1; }
    const v = vivas.get(k); if (v?.lista) peli[cara].sube(v.v);
    p.u({ [cara ? 'uCubreB' : 'uCubreA']: cubre(peli[cara].medidas) });
  };
  const m = mando(root, { avisar(k, s, desde) { trae(k); if (girando) { de = turno > dur * 0.5 ? a : de; } else de = desde; a = k; sentido = s; turno = 0; girando = true; pintado[1] = -1; pedir(); } });
  const retardo = (i: number) => (sentido > 0 ? i : LAMAS - 1 - i) * (wide ? 0.026 : 0.045), GIRA = 0.95; dur = GIRA + (LAMAS - 1) * (wide ? 0.026 : 0.045);
  // la lama coge velocidad, se pasa un poco y encaja
  const encaja = (t: number) => { const x = limite(t); const s = x * x * x * (x * (6 * x - 15) + 10); return s + Math.sin(Math.PI * limite((x - 0.62) / 0.38)) * 0.022 * (1 - x) * 3; };

  const pedir = bucle(lienzo, (dt, { visible, ms }) => {
    p.ritmo(ms); if (!p.ancho) return false;
    if (visible && !pausado) { m.pasa(quiet ? 0 : dt); hora += dt; }
    if (girando) { turno += quiet ? 9 : dt; if (turno >= dur) { girando = false; de = a; turno = 0; pintado[0] = -1; } }
    const sigue = r.sigue(dt, 7); let mueve = false;
    for (let i = 0; i < LAMAS; i++) {
      giros[i] = girando ? -sentido * encaja((turno - retardo(i)) / GIRA) * 2.0943951 : 0;
      // las que quedan cerca del ratón se vuelven hacia él
      const x = ((i + 0.5) / LAMAS) * 2 - 1, d = (r.mx - x) * (LAMAS / 26) * 5.2, meta = wide && !girando ? -Math.sin(Math.max(-1.6, Math.min(1.6, d))) * Math.exp(-d * d * 0.35) * 0.30 * r.cerca : 0; guino[i] += (meta - guino[i]) * (1 - Math.exp(-dt * 9)); if (Math.abs(guino[i]) > 0.001) mueve = true;
    }
    for (const [k, v] of vivas) v.mover(visible && !pausado && (k === de || (girando && k === a)));
    pone(0, de); if (girando) pone(1, a);
    // la cara de la izquierda o la de la derecha es la que llega, según el sentido
    p.u({ uLamas: LAMAS, uHora: hora, uTurno: { v: 1, de: giros }, uGuino: { v: 1, de: guino }, uCaja: caja, uRaton: [r.x, r.y], uCerca: r.cerca, uCara: 0, uSentido: sentido }); p.dibuja();
    return !quiet ? (visible && !pausado) || girando || sigue || mueve : girando;
  });
  trae(0); trae(1); setTimeout(() => verbos.forEach((_, k) => trae(k)), 2500);
  new ResizeObserver(mide).observe(lienzo); mide();
  pauseButton(root.querySelector<HTMLButtonElement>('[data-pause]')!, (x) => { pausado = x; pedir(); });
  await foto(`/pruebas/clips/${claves[0]}${cola}.webp`);
}
