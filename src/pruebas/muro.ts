// El muro: miles de discos de metal, negros por detrás y naranjas por delante. Cada uno gira por su cuenta y, sueltos, no son nada;
// juntos enseñan el vídeo del servicio y su verbo. Al pasar el ratón se levanta una ola.
import { pauseButton } from '../lib/pause-button';
import { azar, bucle, foto, limite, pantalla, pelicula, raton } from './gl';
import { mando } from './mando';

const SOMBRA = `
uniform sampler2D uEstado; uniform vec2 uRejilla; uniform vec2 uRaton; uniform float uCerca; uniform float uHora;
float azar(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
// reflejos de un taller con tres tubos de luz en el techo y una ventana al lado
float taller(vec3 d){ float a = 0.; a += exp(-pow((d.y - .62) * 7., 2.)) * 1.1; a += exp(-pow((d.y - .28) * 9., 2.)) * .55; a += exp(-pow((d.x + .72) * 5., 2.)) * exp(-pow(d.y * 1.6, 2.)) * .8; return a + .10 + .16 * smoothstep(-.4, 1., d.y); }
void main(){
  float paso = uTamano.x / uRejilla.x; vec2 px = vec2(vUv.x * uTamano.x, vUv.y * uTamano.y), g = px / paso; g.y -= (uTamano.y / paso - uRejilla.y) * .5;
  vec2 id = floor(g), q = fract(g) - .5; vec3 c = vec3(.006, .0062, .007);
  float aa = 1. / (paso * uDpr);
  if (id.x >= 0. && id.y >= 0. && id.x < uRejilla.x && id.y < uRejilla.y) {
    vec4 e = texture(uEstado, (id + .5) / uRejilla); float az = azar(id + 3.7), giro = e.r * 3.14159265, blanco = e.g; // 0: se ve la cara de color; 1: la negra
    // luz de la sala: un foco que barre el muro y otro donde está el ratón
    vec2 uv = vUv * vec2(uTamano.x / uTamano.y, 1.); float foco = .55 + .62 * exp(-dot(uv - vec2(uTamano.x / uTamano.y * .5, .72), uv - vec2(uTamano.x / uTamano.y * .5, .72)) * .9); foco += uCerca * .35 * exp(-dot(uv - uRaton, uv - uRaton) * 9.);
    // el hueco: una cazoleta oscura con su borde
    float r0 = length(q); c = mix(vec3(.010, .010, .011), vec3(.0035), smoothstep(.47, .30, r0)) * (1. + .5 * foco); c += vec3(.012) * smoothstep(.02 + aa, .0, abs(r0 - .478)) * foco;
    // el disco gira sobre su diagonal; de frente es un círculo, a medio giro, una elipse
    vec2 eje = vec2(.70710678, .70710678), tr = vec2(-eje.y, eje.x); float cg = cos(giro), sg = sin(giro), u = dot(q, eje), v = dot(q, tr), R = .438, k = max(abs(cg), .055);
    // sombra del disco en la cazoleta
    vec2 qs = q - vec2(.035, -.075) * (.4 + abs(sg)); float su = dot(qs, eje), sv = dot(qs, tr) / max(abs(cg), .12); c *= 1. - .78 * smoothstep(R + .10, R - .10, length(vec2(su, sv)));
    float d = length(vec2(u, v / k)); float ancho = fwidth(d) + 1e-4, dentro = smoothstep(R + ancho * .6, R - ancho * .6, d);
    if (dentro > 0.) {
      vec3 n = vec3(tr * sg * sign(cg), abs(cg)); n = normalize(n + vec3((az - .5) * .05, (fract(az * 7.) - .5) * .05, 0.)); bool color = cg > 0.;
      vec3 ojo = normalize(vec3((.5 - vUv.x) * .9, (.5 - vUv.y) * .5, 1.6)), h = reflect(-ojo, n); float env = taller(h);
      float bisel = smoothstep(R * .84, R, d); vec3 nb = normalize(n + vec3((eje * u + tr * v) / R * 1.2 * bisel, 0.)); float dif = max(dot(nb, normalize(vec3(-.42, .78, .72))), 0.);
      vec3 base = color ? mix(vec3(1., .325, .006), vec3(.93, .92, .88), blanco) : vec3(.0052, .0052, .0058);
      vec3 l = base * (.16 + 1.02 * dif) * (color ? 1. : 1.5) + (color ? mix(vec3(1., .72, .42), vec3(1.), blanco) * .10 : vec3(.034)) * env * (color ? 1. : .7);
      l += pow(max(dot(nb, normalize(vec3(-.35, .75, 1.5))), 0.), 46.) * (color ? .34 : .13); // el filo coge luz
      l *= foco * (.93 + az * .12); c = mix(c, l, dentro);
    }
    // el eje, dos puntitos en la diagonal
    float pin = min(length(q - eje * .47), length(q + eje * .47)); c = mix(c, vec3(.05) * foco, smoothstep(.045 + aa, .03, pin) * .8);
  }
  c = c / (1. + max(c - .85, 0.) * .6); c = pow(max(c, 0.), vec3(1. / 2.2)); c += (azar(gl_FragCoord.xy + fract(uHora) * 31.) - .5) * .010; salida = vec4(c, 1.);
}`;

export async function muro(root: HTMLElement, { wide, quiet }: { wide: boolean; quiet: boolean }) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, escena = lienzo.parentElement!, verbos: string[] = JSON.parse(root.dataset.verbos!), claves = verbos.map((v) => v.toLowerCase()), cola = wide ? '' : '-v';
  const p = pantalla(lienzo, SOMBRA), estado = p.textura('uEstado', { cerca: true }), r = raton(root, lienzo);
  const vivas = new Map<number, ReturnType<typeof pelicula>>(), carteles = new Map<number, HTMLImageElement>(), trae = (k: number) => { if (!quiet && !vivas.has(k)) vivas.set(k, pelicula(`/pruebas/clips/${claves[k]}${cola}.mp4`, escena)); if (!carteles.has(k)) void foto(`/pruebas/clips/${claves[k]}${cola}.webp`).then((f) => { carteles.set(k, f); pedir(); }); };
  await document.fonts.load("600 80px 'Inter Display'").catch(() => {});
  const COLS = wide ? 208 : 84; let filas = 90, n = 0, luz = new Float32Array(0), giro = new Float32Array(0), vel = new Float32Array(0), blanco = new Float32Array(0), datos = new Uint8Array(0), ola = new Float32Array(0);
  const chico = document.createElement('canvas'), x = chico.getContext('2d', { willReadFrequently: true })!, letra = document.createElement('canvas'), y = letra.getContext('2d', { willReadFrequently: true })!; let mascaras: Uint8Array[] = [];
  let bajo = 0.05, alta = 0.8, a = 0, desde = 0, cambio = 9, origen = [0, 0], hora = 0, pausado = false, reparto = 0;
  const mide = () => {
    p.mide(); if (!p.ancho) return; const f = Math.ceil((p.alto / p.ancho) * COLS); if (f === filas && n) { pedir(); return; } filas = f; n = COLS * filas; luz = new Float32Array(n); giro = new Float32Array(n).fill(1); vel = new Float32Array(n); blanco = new Float32Array(n); ola = new Float32Array(n); datos = new Uint8Array(n * 4); chico.width = COLS; chico.height = filas; const E = 6; letra.width = COLS * E; letra.height = filas * E;
    mascaras = verbos.map((v) => { y.setTransform(1, 0, 0, 1, 0, 0); y.fillStyle = '#000'; y.fillRect(0, 0, COLS * E, filas * E); y.setTransform(E, 0, 0, E, 0, 0); y.fillStyle = '#fff'; y.font = "700 100px 'Inter Display','Inter',sans-serif"; y.letterSpacing = '-3px'; const t = Math.min((100 * COLS * 0.93) / (y.measureText(v).width - 3), filas * (wide ? 0.62 : 0.34)); y.font = `700 ${t}px 'Inter Display','Inter',sans-serif`; y.letterSpacing = `${-t * 0.03}px`; y.textBaseline = 'alphabetic'; y.fillText(v, COLS * 0.035 - t * 0.05, wide ? filas * 0.70 : filas * 0.62); 
      // de cada casilla, cuánto tapa la letra; se quitan los puntos que quedan solos en lo alto de una curva
      const g = y.getImageData(0, 0, COLS * E, filas * E).data, o = new Uint8Array(n), q = new Uint8Array(n);
      for (let j = 0; j < filas; j++) for (let c = 0; c < COLS; c++) { let t2 = 0; for (let b = 0; b < E; b++) for (let d = 0; d < E; d++) t2 += g[((j * E + b) * COLS * E + c * E + d) * 4]; o[j * COLS + c] = t2 / (E * E) > 122 ? 1 : 0; }
      for (let i = 0; i < n; i++) { const c = i % COLS, v2 = (c > 0 ? o[i - 1] : 0) + (c < COLS - 1 ? o[i + 1] : 0); q[i] = o[i] && v2 ? 1 : 0; }
      // alrededor de las letras, una fila de discos por detrás: así se leen también sobre lo claro
      const w = new Uint8Array(n); for (let j = 0; j < filas; j++) for (let c = 0; c < COLS; c++) { const i = j * COLS + c; if (q[i]) { w[i] = 1; continue; } for (let b = -1; b <= 1 && !w[i]; b++) for (let d = -1; d <= 1; d++) if (q[(j + b) * COLS + c + d] && c + d >= 0 && c + d < COLS) { w[i] = 2; break; } }
      return w; }); pedir();
  };
  const m = mando(root, { cada: 7, avisar(k, _s, d) { trae(k); desde = d; a = k; cambio = 0; const b = root.querySelectorAll<HTMLElement>('[data-go]')[k].getBoundingClientRect(), c = lienzo.getBoundingClientRect(); origen = wide ? [((b.left + b.width / 2 - c.left) / c.width) * COLS, 0] : [COLS * (_s > 0 ? 1 : 0), filas * 0.4]; pedir(); } });
  // el vídeo, en gris y a la resolución del muro
  const mira = (k: number) => {
    const v = vivas.get(k), img: CanvasImageSource | undefined = v?.lista ? v.v : carteles.get(k); if (!img) return undefined; const w = v?.lista ? v.v.videoWidth : (img as HTMLImageElement).naturalWidth, h = v?.lista ? v.v.videoHeight : (img as HTMLImageElement).naturalHeight, e = Math.max(COLS / w, filas / h);
    x.drawImage(img, (w - COLS / e) / 2, (h - filas / e) / 2, COLS / e, filas / e, 0, 0, COLS, filas); return x.getImageData(0, 0, COLS, filas).data;
  };
  const pedir = bucle(lienzo, (dt, { visible, ms }) => {
    p.ritmo(ms); if (!p.ancho || !n) return false; const marcha = visible && !pausado; if (marcha) { m.pasa(quiet ? 0 : dt); hora += dt; } if (cambio < 9) cambio += quiet ? 9 : dt; const sigue = r.sigue(dt, 9); reparto += dt;
    for (const [k, v] of vivas) v.mover(marcha && k === a); const ahora = mira(a), letraA = mascaras[a], letraB = mascaras[desde]; let quieto = true;
    if (ahora) { const h = new Uint32Array(64); for (let i = 0; i < n; i += 3) h[((ahora[i * 4] * 0.3 + ahora[i * 4 + 1] * 0.59 + ahora[i * 4 + 2] * 0.11) / 4) | 0]++; const tot = n / 3; let s1 = 0, b1 = 0, b2 = 63; for (let i = 0; i < 64; i++) { s1 += h[i]; if (s1 < tot * 0.22) b1 = i; if (s1 < tot * 0.965) b2 = i; } bajo += (b1 / 64 - bajo) * 0.12; alta += (Math.max(b2 / 64, b1 / 64 + 0.18) - alta) * 0.12; }
    const mx = ((r.mx + 1) / 2) * COLS, my = ((1 - r.my) / 2) * filas, H = Math.max(0.001, dt);
    for (let j = 0, i = 0; j < filas; j++) for (let c = 0; c < COLS; c++, i++) {
      // la orden sale de la pestaña y recorre el muro: cada disco cambia cuando le llega
      const d = Math.hypot(c - origen[0], (j - origen[1]) * 1.15), llega = cambio * (wide ? 105 : 62) - d - azar(i, 1) * 7, nuevo = llega > 0, L = nuevo ? letraA : letraB, marca = L[i], texto = marca === 1;
      if (nuevo && ahora) { const o = i * 4; luz[i] += ((ahora[o] * 0.3 + ahora[o + 1] * 0.59 + ahora[o + 2] * 0.11) / 255 - luz[i]) * 0.5; }
      // lo claro, de frente; lo medio, de canto, que tapa menos; lo oscuro, por detrás. El verbo, siempre de frente y en blanco
      const v = Math.min(1, Math.max(0, (luz[i] - bajo) / (alta - bajo))); let meta = texto ? 0 : marca === 2 || v < 0.16 ? 0.97 : Math.acos(Math.min(1, 0.16 + v * 0.86)) / Math.PI; if (llega > 0 && llega < 26) meta = llega < 13 ? 0.02 : meta; // el frente de la ola enseña la cara naranja
      const dx = c - mx, dy = j - my, cerca = r.cerca * Math.exp(-(dx * dx + dy * dy) / (wide ? 170 : 40)); if (cerca > 0.02) meta += (0.5 + 0.5 * Math.sin(Math.hypot(dx, dy) * 0.62 - hora * 8) - meta) * Math.min(1, cerca * 1.3);
      // cada disco pesa: arranca, se pasa y se asienta
      const f = (meta - giro[i]) * 150 - vel[i] * 17; vel[i] += f * H; giro[i] += vel[i] * H; if (Math.abs(vel[i]) > 0.02) quieto = false; blanco[i] += ((texto && (llega > 18 || !nuevo) ? 1 : 0) - blanco[i]) * Math.min(1, H * 14);
      const o = ((filas - 1 - j) * COLS + c) * 4; datos[o] = Math.min(255, Math.max(0, giro[i] * 255)); datos[o + 1] = blanco[i] * 255; datos[o + 3] = 255;
    }
    estado.sube({ ancho: COLS, alto: filas, datos });
    p.u({ uRejilla: [COLS, filas], uRaton: [((r.x + 1) / 2) * (p.ancho / p.alto), (r.y + 1) / 2], uCerca: r.cerca, uHora: hora }); p.dibuja();
    return !quiet ? marcha || sigue || !quieto : !quieto;
  });
  trae(0); setTimeout(() => verbos.forEach((_, k) => trae(k)), 2500); new ResizeObserver(mide).observe(lienzo); mide();
  pauseButton(root.querySelector<HTMLButtonElement>('[data-pause]')!, (z) => { pausado = z; pedir(); }); await foto(`/pruebas/clips/${claves[0]}${cola}.webp`); void limite;
}
