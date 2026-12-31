// El producto: siete escenas del mismo bote, con su lupa, su candado, sus monedas… El bote no se mueve de sitio: al cambiar de servicio se
// apagan las luces de una escena y se encienden las de la siguiente, una a una. Cada imagen viene con sus tres luces por separado, así que
// la luz se puede mover: sigue al ratón.
import { pauseButton } from '../lib/pause-button';
import { azar, bucle, foto, limite, muySuave, pantalla, raton, suave } from './gl';
import { mando } from './mando';

const SOMBRA = `
uniform sampler2D uAc; uniform sampler2D uAk; uniform sampler2D uAr; uniform sampler2D uAz; uniform sampler2D uBc; uniform sampler2D uBk; uniform sampler2D uBr; uniform sampler2D uBz;
uniform vec3 uTopeA; uniform vec3 uTopeB; uniform vec3 uLuzA; uniform vec3 uLuzB; uniform vec2 uCubre; uniform vec2 uRaton; uniform float uCerca; uniform float uHora; uniform float uZoom; uniform vec2 uFoco; uniform float uTapaA; uniform float uTapaB; uniform float uMovil; uniform float uVaiven; uniform vec4 uMotas[12];
float azar(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
vec3 lee(sampler2D t, vec2 uv, float tope){ return pow(texture(t, uv).rgb, vec3(2.4)) * tope; }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
vec2 hondo(sampler2D z, vec2 uv){ // un poco de profundidad: lo de delante se mueve más que lo de detrás
  vec2 m = uRaton * vec2(.0085, .0050) * uCerca + vec2(uVaiven * .0055, 0.); float d = texture(z, uv).r; d = texture(z, uv - (d - .36) * m).r; return uv - (d - .36) * m;
}
vec3 escena(sampler2D c, sampler2D k, sampler2D r, sampler2D z, vec3 tope, vec3 luz, vec2 uv, float tapa){
  uv = hondo(z, uv); vec2 q = (uv - (uFoco + vec2(uRaton.x * .22, uRaton.y * .30))) * vec2(1.7, 1.); float charco = mix(1., .62 + .78 * exp(-dot(q, q) * 3.2), uCerca * .85);
  vec3 s = lee(c, uv, tope.x) * luz.x * charco + lee(k, uv, tope.y) * luz.y + lee(r, uv, tope.z) * luz.z;
  return s * mix(1., smoothstep(-.02, .60, uv.x), tapa);
}
void main(){
  vec2 uv = (vUv - .5) * uCubre + vec2(uMovil > .5 ? .5 : 1. - uCubre.x * .5, .5); uv = (uv - uFoco) / uZoom + uFoco;
  vec3 c = vec3(0.);
  if (uLuzA.x + uLuzA.y + uLuzA.z > .001) c += escena(uAc, uAk, uAr, uAz, uTopeA, uLuzA, uv, uTapaA);
  if (uLuzB.x + uLuzB.y + uLuzB.z > .001) c += escena(uBc, uBk, uBr, uBz, uTopeB, uLuzB, uv, uTapaB);
  // polvo en el aire, solo donde da la luz
  vec2 p = vUv * vec2(uTamano.x / uTamano.y, 1.); for (int i = 0; i < 12; i++) { vec4 m = uMotas[i]; float d = length(p - m.xy); c += vec3(1., .62, .28) * m.w * smoothstep(m.z, m.z * .25, d); }
  c = pow(aces(c), vec3(1. / 2.2)); float v = length((vUv - vec2(.6, .5)) * vec2(1., .85)); c *= 1. - .20 * smoothstep(.45, .95, v);
  c += (azar(gl_FragCoord.xy + fract(uHora) * 91.) - .5) * .011; salida = vec4(c, 1.);
}`;

const TAPA: Record<string, number> = { escalar: 1, formar: 0.55, vender: 0 };
export async function producto(root: HTMLElement, { wide, quiet }: { wide: boolean; quiet: boolean }) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, claves = (JSON.parse(root.dataset.verbos!) as string[]).map((v) => v.toLowerCase()), v = wide ? 'e' : 'm', p = pantalla(lienzo, SOMBRA), r = raton(root, lienzo);
  const topes: Record<string, number[]> = await (await fetch('/pruebas/producto/luces.json')).json();
  const juego = (x: string) => ['c', 'k', 'r', 'z'].map((s) => p.textura(`u${x}${s}`)), caras = [juego('A'), juego('B')], puesta = [-1, -1];
  type Tira = HTMLImageElement[]; const tiras = new Map<number, Tira>(), pedidas = new Map<number, Promise<Tira>>();
  const trae = (k: number) => { if (!pedidas.has(k)) pedidas.set(k, Promise.all([...['c', 'k', 'r'].map((s) => foto(`/pruebas/producto/${claves[k]}-${v}-${s}.avif`)), foto(`/pruebas/producto/${claves[k]}-${v}-z.webp`)]).then((t) => { tiras.set(k, t); pedir(); return t; })); return pedidas.get(k)!; };
  let de = 0, a = 0, t = 0, primera = true, hora = 0, viva = 0, pausado = false, cubre = [1, 1]; const DURA = quiet ? 0.01 : 1.55, motas = new Float32Array(48);
  const mide = () => { p.mide(); if (!p.ancho) return; const img = wide ? 16 / 9 : 1 / 1.14, b = p.ancho / p.alto; cubre = b > img ? [1, img / b] : [b / img, 1]; pedir(); };
  const pone = (cara: 0 | 1, k: number) => { if (puesta[cara] === k) return true; const x = tiras.get(k); if (!x) return false; x.forEach((i, n) => caras[cara][n].sube(i)); puesta[cara] = k; p.u({ [cara ? 'uTopeB' : 'uTopeA']: topes[`${claves[k]}-${v}`], [cara ? 'uTapaB' : 'uTapaA']: wide ? (TAPA[claves[k]] ?? 0) : 0 }); return true; };
  const m = mando(root, { cada: 7, avisar(k, _s, desde) { if (t < 1 && !primera) de = t > 0.5 ? a : de; else de = desde; a = k; t = 0; primera = false; viva = 0; void trae(k); void trae((k + 1) % claves.length); pedir(); } });
  const pedir = bucle(lienzo, (dt, { visible, ms }) => {
    p.ritmo(ms); if (!p.ancho) return false; const marcha = visible && !pausado; if (marcha) { m.pasa(quiet ? 0 : dt); hora += dt; viva += dt; }
    const lista = pone(1, a), otra = primera || pone(0, de), sigue = r.sigue(dt, 4.5); if (lista && otra && t < 1 && visible) t = Math.min(1, t + dt / DURA);
    // se va primero la luz principal y lo último que queda es el contraluz; la siguiente entra al revés
    // sin ratón, la luz pasea sola
    const solo = quiet ? 0 : Math.sin(hora * 0.52) * (1 - r.cerca), x = r.x * r.cerca + solo * (wide ? 0.42 : 0.62), y = r.y * r.cerca, pulso = quiet ? 0 : Math.sin(hora * 0.7) * 0.04, base = [1.02 - x * 0.42 + pulso, 1 + x * 0.95 - pulso, 1 + y * 0.35], sale = (i: number, f: number) => 1 - suave((t - i) / f), entra = (i: number, f: number) => muySuave((t - i) / f);
    const A = primera ? [0, 0, 0] : [base[0] * sale(0, 0.34), base[1] * sale(0.16, 0.38), base[2] * sale(0.06, 0.34)], B = [base[0] * entra(0.46, 0.54), base[1] * entra(0.26, 0.40), base[2] * entra(0.40, 0.46)];
    for (let i = 0; i < 12; i++) { const f = azar(i, 1) * 6.28, u = (azar(i, 2) + hora * (0.004 + azar(i, 3) * 0.007)) % 1; motas.set([(p.ancho / p.alto) * (0.42 + 0.56 * azar(i, 4)) + Math.sin(hora * 0.23 + f) * 0.02, 1.02 - u * 1.05, (0.0016 + azar(i, 5) ** 3 * 0.0052) * (wide ? 1 : 1.6), quiet ? 0 : (0.10 + 0.16 * azar(i, 6)) * (0.55 + 0.45 * Math.sin(hora * 0.9 + f * 3)) * Math.sin(Math.PI * u) * limite(B[1])], i * 4); }
    p.u({ uLuzA: A, uLuzB: lista ? B : [0, 0, 0], uCubre: cubre, uRaton: [r.cerca > 0.02 ? r.x : 0, r.cerca > 0.02 ? r.y : 0], uCerca: r.cerca, uVaiven: solo * 0.7, uHora: hora, uZoom: quiet ? 1 : 1.004 + 0.030 * (1 - Math.exp(-viva * 0.16)), uFoco: wide ? [0.665, 0.42] : [0.5, 0.45], uMovil: wide ? 0 : 1, uMotas: { v: 4, de: motas } }); p.dibuja();
    return !quiet ? marcha || sigue || t < 1 : t < 1;
  }, 0.25);
  await trae(0); new ResizeObserver(mide).observe(lienzo); mide(); setTimeout(async () => { for (let k = 1; k < claves.length; k++) await trae(k).catch(() => {}); }, 1200);
  pauseButton(root.querySelector<HTMLButtonElement>('[data-pause]')!, (z) => { pausado = z; pedir(); });
}
