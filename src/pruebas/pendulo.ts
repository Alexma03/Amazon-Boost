// El péndulo: siete bolas de acero que cuelgan de las siete pestañas. Se levanta una y sale otra por el otro lado; con el primer servicio
// se mueve una bola y con el último, las siete a la vez. La escena se calcula rayo a rayo: reflejos, sombras y el suelo son de verdad,
// y en cada bola se ve, deformado, el vídeo del servicio que está delante.
import { pauseButton } from '../lib/pause-button';
import { bucle, frena, limite, muySuave, pantalla, pelicula, raton } from './gl';
import { mando } from './mando';

const SOMBRA = `
uniform vec3 uBola[7]; uniform vec3 uTono[7]; uniform float uRadio; uniform vec3 uOjo; uniform vec4 uVista; uniform float uHora; uniform float uMovil;
uniform sampler2D uVerboA; uniform sampler2D uVerboB; uniform float uPaso; uniform vec4 uPared; uniform sampler2D uPeli; uniform float uPeliLuz; uniform vec2 uRaton; uniform vec3 uPapel; uniform float uTecho; uniform float uHilo[7]; uniform vec2 uGiro[7]; uniform float uLod;
const float PI = 3.14159265;
float azar(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float corta(vec3 o, vec3 d, vec3 c, float r){ vec3 q = o - c; float b = dot(q, d), h = b * b - dot(q, q) + r * r; if (h < 0.) return -1.; h = sqrt(h); return -b - h; }
// cuánta luz tapa una bola a un punto con normal n
float tapa(vec3 p, vec3 n, vec3 c, float r){ vec3 d = c - p; float l = length(d), nl = dot(n, d / l), h = l / r, h2 = h * h, k2 = 1. - h2 * nl * nl; float res = max(0., nl) / h2; if (k2 > .001) res = pow(clamp(.5 * (nl * h + 1.) / h2, 0., 1.), 1.5); return clamp(res, 0., 1.); }
float ventana(vec2 p, vec2 m, float s){ vec2 q = smoothstep(m + s, m - s, abs(p)); return q.x * q.y; }
float verbo(vec2 p, float lod){ vec2 uv = (p - uPared.xy) / uPared.zw; if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return 0.; float a = textureLod(uVerboA, uv, lod).r, b = textureLod(uVerboB, uv, lod).r; float corte = smoothstep(-.06, .06, uPaso * 1.12 - .06 - uv.x); return mix(a, b, corte); }
// el suelo y la pared son un mismo papel que sube en curva; lo impreso está en la pared
vec3 papel(vec3 p, vec3 n){
  float t = 1., s = 1.;
  for (int i = 0; i < 7; i++) { t *= 1. - tapa(p, n, uBola[i], uRadio) * .92; vec3 l = normalize(vec3(-.42, 1., .34)), q = p - uBola[i]; float b = dot(q, l), h = uRadio * uRadio - (dot(q, q) - b * b), k = b > 0. ? 1. : smoothstep(-.55, .75, -h * .55 / max(.2, -b)); s *= k; }
  float cae = exp(-dot(p.xz - vec2(0., 1.), p.xz - vec2(0., 1.)) * .0035);
  return uPapel * (.40 + .60 * mix(.42, 1., s)) * mix(.34, 1., t) * mix(1., 1.03, cae);
}
vec3 estudio(vec3 o, vec3 d);
const float ZP = -5.2, RC = 3.2;
// corta el papel: suelo en y = 0, pared en z = ZP y el cuarto de cilindro que los une
vec2 fondo(vec3 o, vec3 d, out vec3 n){
  float t = 1e9; n = vec3(0., 1., 0.);
  if (d.y < -1e-4) { float k = -o.y / d.y; if (k > 0. && o.z + d.z * k > ZP + RC) { t = k; } }
  if (d.z < -1e-4) { float k = (ZP - o.z) / d.z; if (k > 0. && k < t && o.y + d.y * k > RC) { t = k; n = vec3(0., 0., 1.); } }
  vec2 oc = o.yz - vec2(RC, ZP + RC); float a = dot(d.yz, d.yz), b = dot(oc, d.yz), c = dot(oc, oc) - RC * RC, h = b * b - a * c;
  if (h > 0.) { float k = (-b + sqrt(h)) / a; vec2 q = oc + d.yz * k; if (k > 0. && k < t && q.x < 0. && q.y < 0.) { t = k; n = vec3(0., -q / RC); } }
  return vec2(t, 0.);
}
vec3 pinta(vec3 o, vec3 d, float lod){
  vec3 n; float t = fondo(o, d, n).x;
  if (t < 1e8) { vec3 p = o + d * t; vec3 c = papel(p, n); float v = p.y > RC * .55 ? verbo(p.xy, lod) : 0.; return mix(c, vec3(.0045) + .012 * c, v); }
  return estudio(o, d);
}
// lo que hay detrás de la cámara y arriba: ventanas de luz, dos paños negros y la pantalla con el vídeo
vec3 estudio(vec3 o, vec3 d){
  vec3 c = mix(vec3(.30, .30, .295), vec3(.74, .74, .73), smoothstep(-.25, .8, d.y));
  if (d.y > .02) { float k = (13. - o.y) / d.y; vec2 p = o.xz + d.xz * k; c += vec3(1., .985, .96) * 2.9 * ventana(p - vec2(-3., 5.), vec2(8.5, 4.6), .7); c = mix(c, vec3(.02), .85 * ventana(p - vec2(-3., 5.), vec2(.22, 5.4), .1)); c = mix(c, vec3(.02), .85 * ventana(p - vec2(-3., 5.), vec2(9.4, .22), .1)); }
  if (d.z > .02) {
    float k = (15. - o.z) / d.z; vec2 p = o.xy + d.xy * k; float X = p.x - uRaton.x * 5.;
    c = mix(c, vec3(.016), ventana(vec2(abs(X) - 15.5, p.y - 6.), vec2(3.4, 9.), .5) * .96);
    vec2 q = (vec2(X, p.y - 6.4)) / vec2(8.6, 4.84); if (max(abs(q.x), abs(q.y)) < 1.05) { vec2 uv = vec2(.5 - q.x * .5, q.y * .5 + .5); vec3 v = pow(texture(uPeli, uv).rgb, vec3(2.2)) * 2.3 + .012; c = mix(c, mix(vec3(.02), v, uPeliLuz * ventana(q, vec2(1.), .01)), ventana(q, vec2(1.04), .012)); }
  }
  if (d.y < 0.) { float k = -o.y / d.y; vec3 p = o + d * k; if (p.z > ZP + RC) c = papel(p, vec3(0., 1., 0.)); }
  return c;
}
float cerca(vec3 o, vec3 d, int no, out int cual){ float t = 1e9; cual = -1; for (int i = 0; i < 7; i++) { if (i == no) continue; float k = corta(o, d, uBola[i], uRadio); if (k > 0. && k < t) { t = k; cual = i; } } return t; }
// el hilo: un cilindro fino desde la pestaña hasta la bola
vec4 hilos(vec2 px){ return vec4(0.); }
vec3 mira(vec3 o, vec3 d, out float quien){
  vec3 luz = vec3(1.), suma = vec3(0.); int no = -1; quien = -1.;
  for (int r = 0; r < 4; r++) {
    int i; float t = cerca(o, d, no, i); vec3 n; float s = fondo(o, d, n).x;
    if (i < 0 || (s < t)) {
      if (r == 0 && s < 1e8) { // el papel, un poco satinado: las bolas se adivinan en él
        vec3 p = o + d * s, c = pinta(o, d, uLod); if (n.y > .9) { vec3 e = reflect(d, n); int j; float k = cerca(p, e, -1, j); if (j >= 0) { vec3 q = p + e * k, m = normalize(q - uBola[j]); vec3 v = estudio(q, reflect(e, m)); if (reflect(e, m).z < 0.) v = uPapel * .8; c = mix(c, v * uTono[j], .17 * exp(-k * .42) * (1. - max(0., -d.y) * .7)); } }
        return suma + luz * c;
      }
      return suma + luz * pinta(o, d, r == 0 ? uLod : 5.);
    }
    vec3 p = o + d * t, m = (p - uBola[i]) / uRadio; if (r == 0) quien = float(i);
    float f = pow(1. - max(0., dot(m, -d)), 5.); luz *= mix(uTono[i], vec3(1.), f * .8) * .965;
    d = reflect(d, m); o = p + m * .0005; no = i;
  }
  return suma + luz * .35;
}
void main(){
  vec3 total = vec3(0.); vec2 px = gl_FragCoord.xy / uDpr;
  float quien; vec2 q = (px - uVista.xy) / uVista.z; vec3 d = normalize(vec3(q, -uVista.w));
  float ang = -.105; d.yz = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * d.yz;
  total = mira(uOjo, d, quien);
  // bordes de las bolas: más muestras solo donde hacen falta
  float filo = 1e9; for (int i = 0; i < 7; i++) { vec3 oc = uOjo - uBola[i]; float b = dot(oc, d), l = sqrt(max(0., dot(oc, oc) - b * b)); filo = min(filo, abs(l - uRadio) * uVista.z * uVista.w / length(oc)); }
  if (filo < 1.3 || quien >= 0.) { float w = 1.; for (int k = 0; k < 3; k++) { vec2 j = vec2(k == 0 ? .33 : k == 1 ? -.33 : .02, k == 0 ? .12 : k == 1 ? .22 : -.36) / uDpr; vec3 e = normalize(vec3((px + j - uVista.xy) / uVista.z, -uVista.w)); e.yz = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * e.yz; float z; total += min(mira(uOjo, e, z), vec3(4.)); w++; } total /= w; }
  // los hilos, en pantalla: finos y con su brillo; el del servicio de delante, naranja
  for (int i = 0; i < 7; i++) { vec2 a = uGiro[i]; vec2 b = vec2(uHilo[i], uTecho); vec2 pa = px - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); float l = length(pa - ba * h), g = max(.5, .85); if (px.y > a.y) { float c = smoothstep(g + .55, g - .35, l); vec3 col = mix(vec3(.12), vec3(.75), smoothstep(-.6, .5, (pa.x - ba.x * h))); col = mix(col, vec3(1., .42, .01), smoothstep(.6, .3, uTono[i].b)); total = mix(total, col, c * .92); } }
  vec3 c = total; c = c / (1. + max(c - .92, 0.) * .8); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c += (azar(gl_FragCoord.xy) - .5) * .008; salida = vec4(c, 1.);
}`;

const L = 9.2, R = 1, SUELO = 1.32, PASO = 2.004;
export async function pendulo(root: HTMLElement, { wide, quiet }: { wide: boolean; quiet: boolean }) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, escena = lienzo.parentElement!, verbos: string[] = JSON.parse(root.dataset.verbos!), claves = verbos.map((v) => v.toLowerCase());
  const p = pantalla(lienzo, SOMBRA, { maximo: wide ? 3.0e6 : 1.3e6 }), r = raton(root, lienzo), letra = [p.textura('uVerboA', { mip: true }), p.textura('uVerboB', { mip: true })], peli = p.textura('uPeli');
  await document.fonts.load("600 200px 'Inter Display'").catch(() => {});
  const vivas = new Map<number, ReturnType<typeof pelicula>>(), trae = (k: number) => { if (!quiet && !vivas.has(k)) vivas.set(k, pelicula(`/pruebas/clips/${claves[k]}.mp4`, escena)); };
  const bolas = new Float32Array(21), tonos = new Float32Array(21), hilo = new Float32Array(7), giro = new Float32Array(14), angulos = new Float32Array(7);
  let vista = [0, 0, 1, 1], ojo = [0, 0, 0], techo = 0, pared = [0, 0, 1, 1], fase = 0, hora = 0, pausado = false, cambio = 9, de = 0, a = 0, cuantas = 1, siguiente = 1, amplitud = 0, peliLuz = 0, escrito = [-1, -1];
  const cromo = [0.955, 0.955, 0.965], naranja = [1, 0.36, 0.012];

  const rotulo = (k: number) => { const c = document.createElement('canvas'); c.width = 2048; c.height = 640; const x = c.getContext('2d')!; x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 640); x.fillStyle = '#fff'; x.font = "600 400px 'Inter Display','Inter',sans-serif"; x.letterSpacing = '-20px'; const t = Math.min((400 * 1990) / (x.measureText(verbos[k]).width - 20), 560); x.font = `600 ${t}px 'Inter Display','Inter',sans-serif`; x.letterSpacing = `${-t * 0.05}px`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(verbos[k], 1024 - t * 0.025, 470); return c; };
  const mide = () => {
    p.mide(); if (!p.ancho) return;
    // la cámara se coloca para que cada bola caiga justo debajo de su pestaña
    const W = p.ancho, H = p.alto, sep = wide ? Math.min((W * 0.70) / 7, H * 0.205) : (W * 0.80) / 7, D = 19, uni = sep / PASO; // píxeles por unidad a la distancia de las bolas
    const y0 = wide ? H * 0.335 : H * 0.30; // dónde queda el centro de las bolas, desde abajo
    ojo = [0, 3.35, D]; const f = D * uni; vista = [W / 2, 0, 1, f]; techo = H;
    // con la cámara un poco picada: qué altura de pantalla tiene el punto (0, SUELO, 0)
    const ang = -0.105, dy = SUELO - ojo[1], dz = -D, yy = Math.cos(ang) * dy + Math.sin(ang) * dz, zz = -Math.sin(ang) * dy + Math.cos(ang) * dz; vista[1] = y0 - (yy / -zz) * f;
    const anchoPared = ((W * (wide ? 0.86 : 0.94)) / uni) * ((D + 5.2) / D); pared = [-anchoPared / 2, wide ? 2.05 : 2.2, anchoPared, anchoPared * (640 / 2048)]; escrito = [-1, -1]; pedir();
  };
  const aPantalla = (x: number, y: number, z: number) => { const ang = -0.105, dy = y - ojo[1], dz = z - ojo[2], c = Math.cos(ang), s = Math.sin(ang), yy = c * dy + s * dz, zz = -s * dy + c * dz; return [vista[0] + ((x - ojo[0]) / -zz) * vista[3], vista[1] + (yy / -zz) * vista[3]]; };
  const m = mando(root, { cada: 7.5, avisar(k, _s, desde) { trae(k); if (cambio < 1) de = cambio > 0.5 ? a : de; else de = desde; a = k; siguiente = k + 1; cambio = 0; escrito = [-1, -1]; peliLuz = 0; pedir(); } });
  // al pulsar una bola se elige su servicio
  lienzo.parentElement!.addEventListener('click', (e) => { const c = lienzo.getBoundingClientRect(), x = e.clientX - c.left, y = c.bottom - e.clientY; let mejor = -1, d0 = 1e9; for (let i = 0; i < 7; i++) { const [sx, sy] = aPantalla(bolas[i * 3], bolas[i * 3 + 1], bolas[i * 3 + 2]), d = Math.hypot(sx - x, sy - y); if (d < d0) { d0 = d; mejor = i; } } if (d0 < (vista[3] / ojo[2]) * 1.25) m.poner(mejor, true); });

  const pedir = bucle(lienzo, (dt, { visible, ms }) => {
    p.ritmo(ms); if (!p.ancho) return false;
    const marcha = visible && !pausado;
    if (marcha) { m.pasa(quiet ? 0 : dt); hora += dt; if (!quiet) { const antes = Math.floor(fase / Math.PI + 0.5); fase += dt * 4.05; if (Math.floor(fase / Math.PI + 0.5) !== antes) cuantas = siguiente; /* el número de bolas cambia justo en el choque */ } }
    const meta = quiet ? 0 : 0.40; amplitud += (meta - amplitud) * (1 - Math.exp(-dt * 1.6)); if (cambio < 1) cambio = Math.min(1, cambio + dt / (quiet ? 0.01 : 1.05));
    const c = Math.cos(fase), izq = c > 0; // la mitad del tiempo arriba a la izquierda, la otra mitad a la derecha
    for (let i = 0; i < 7; i++) {
      const suyo = izq ? i < cuantas : i >= 7 - cuantas, ang = suyo ? (izq ? -1 : 1) * Math.abs(c) * amplitud : 0; angulos[i] = ang;
      const x0 = (i - 3) * PASO, x = x0 + Math.sin(ang) * L, y = SUELO + (1 - Math.cos(ang)) * L; bolas.set([x, y, 0], i * 3);
      const t = i === a ? muySuave(cambio * 1.6 - 0.2) : i === de ? 1 - muySuave(cambio * 1.6) : 0; for (let j = 0; j < 3; j++) tonos[i * 3 + j] = cromo[j] + (naranja[j] - cromo[j]) * t;
      const arriba = aPantalla(x0, SUELO + L, 0), abajo = aPantalla(x - Math.sin(ang) * R * 0.98, y + Math.cos(ang) * R * 0.98, 0), k = (techo - abajo[1]) / Math.max(1, arriba[1] - abajo[1]); hilo[i] = abajo[0] + (arriba[0] - abajo[0]) * k; giro.set(abajo, i * 2);
    }
    if (escrito[0] !== de) { letra[0].sube(rotulo(de)); escrito[0] = de; } if (escrito[1] !== a) { letra[1].sube(rotulo(a)); escrito[1] = a; }
    for (const [k, v] of vivas) v.mover(marcha && k === a); const v = vivas.get(a); if (v?.lista) { peli.sube(v.v); peliLuz = limite(peliLuz + dt * 1.6); }
    const sigue = r.sigue(dt, 3);
    p.u({ uBola: { v: 3, de: bolas }, uTono: { v: 3, de: tonos }, uRadio: R, uOjo: [ojo[0] + r.x * 0.5, ojo[1], ojo[2]], uVista: [vista[0] - 0, vista[1], 1, vista[3]], uHora: hora, uPaso: frena(cambio, 3), uPared: pared, uPeliLuz: peliLuz, uRaton: [r.x, r.y], uPapel: [0.9075, 0.9075, 0.8671], uTecho: techo, uLod: Math.max(0, Math.log2(2048 / (((pared[2] * vista[3]) / (ojo[2] + 5.2)) * (lienzo.width / p.ancho)))), uHilo: { v: 1, de: hilo }, uGiro: { v: 2, de: giro } }); p.dibuja();
    return !quiet ? marcha || sigue || cambio < 1 : cambio < 1;
  });
  trae(0); setTimeout(() => verbos.forEach((_, k) => trae(k)), 3000);
  new ResizeObserver(mide).observe(lienzo); mide();
  pauseButton(root.querySelector<HTMLButtonElement>('[data-pause]')!, (x) => { pausado = x; pedir(); });
}
