// Cómo se pintan las piezas de «Servicios»: laca negra por delante, cantos naranjas y una sombra de luz grande sobre el papel de la página.
// Es WebGL2 sin librerías, para que en el móvil pese poco. Cada cuadro son cuatro pasadas: las sombras sueltas, su media, lo que tapan
// unas piezas a otras y la escena.
import { N, type Verbo } from './word-pieces';

export const D = 22; // del ojo al plano del verbo
export const OJO = 3.35; // del renglón al ojo
export const SUELO = -(OJO + 1.02);
export const CENTRO = -OJO + 1.15; // alrededor de esta altura gira la cámara
export const GROSOR = 0.024; // de cada pieza, en partes de la distancia al ojo

const LUZ = [-5.2, 11.5, 5.4];
const LAMPARA = 6; // radio: cuanto mayor, más blanda la sombra
const ZONA = [-13, -10, 26, 17]; // el trozo de suelo donde caben las sombras: x, z, ancho y fondo

/* ---------- Sombreadores ---------- */
const PRECISION = '#version 300 es\nprecision highp float;';
const VEC_LUZ = `vec3(${LUZ.map((n) => n.toFixed(2)).join(', ')})`;
const F_SUELO = SUELO.toFixed(2);

const COLOCAR = /* glsl */ `${PRECISION}
uniform vec4 uCentro[${N}]; // dónde tiene el centro cada pieza con el verbo montado, y a qué distancia va
uniform vec4 uSitio[${N}]; // dónde lo tiene ahora, y su tamaño
uniform vec4 uGiro[${N}];
uniform vec3 uLetra; // origen del renglón y cuerpo de la letra
uniform vec2 uHondo; // bisel y grosor, en partes de la distancia al ojo
vec3 girar(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
// cada punto va por el rayo que sale del ojo: por eso, desde allí, las piezas encajan aunque estén a distancias distintas
vec3 rayo(vec2 p) { return vec3(uLetra.xy + p * uLetra.z, -${D}.); }
vec3 colocar(vec2 p, float hondo, int i) {
  float t = hondo < .5 ? 0. : hondo < 1.5 ? uHondo.x : uHondo.y;
  vec3 e = vec3(0., 0., ${D}.) + uCentro[i].w * (1. + t) * rayo(p);
  return uSitio[i].xyz + uSitio[i].w * girar(uGiro[i], e - uCentro[i].xyz);
}
`;

const PIEZA_V = /* glsl */ `${COLOCAR}
layout(location = 0) in vec3 aPunto;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aInglete;
uniform mat4 uCamara;
uniform float uBisel;
out vec3 vSitio;
out vec3 vNormal;
flat out float vLaca;
void main() {
  int i = int(aInglete.z);
  vec2 p = aPunto.xy - aInglete.xy * uBisel;
  vSitio = colocar(p, aPunto.z, i);
  vLaca = abs(aNormal.z);
  vec3 r = rayo(p), canto = normalize(vec3(aNormal.xy * ${D}., dot(aNormal.xy, r.xy))), frente = vec3(0., 0., aNormal.z);
  vNormal = girar(uGiro[i], vLaca > .9 ? frente : canto * sqrt(1. - vLaca * vLaca) + frente);
  gl_Position = uCamara * vec4(vSitio, 1.);
}`;

const PIEZA_F = /* glsl */ `${PRECISION}
precision highp sampler2DShadow;
in vec3 vSitio;
in vec3 vNormal;
flat in float vLaca;
uniform vec3 uOjo;
uniform mat4 uFoco;
uniform sampler2DShadow uTapa;
out vec4 color;
float caja(vec2 p, vec2 centro, vec2 medio) { vec2 d = abs(p - centro) - medio; return smoothstep(.3, -.3, d.x) * smoothstep(.3, -.3, d.y); }
// el estudio que se refleja: una ventana arriba, una tira a cada lado, el papel del suelo y, de frente, una pantalla cortada en diagonal
float estudio(vec3 r) {
  float luz = .035 + .24 * smoothstep(.05, -.6, r.y);
  if (r.y > .02) luz += 2.7 * caja(r.xz / r.y, vec2(-.25, .35), vec2(1.1, .75)) * smoothstep(.02, .4, r.y);
  if (r.x < -.05) luz += 1.3 * caja(r.yz / -r.x, vec2(.35, .1), vec2(.7, .5));
  if (r.x > .05) luz += .6 * caja(r.yz / r.x, vec2(.3, .2), vec2(.8, .28));
  if (r.z > .1) {
    float d = r.x / r.z * .46 + (r.y / r.z + .1) * 1.35;
    luz += .5 * smoothstep(.023, .047, d) * smoothstep(.5, .02, d) + .06 * smoothstep(-.3, .1, d);
  }
  return luz;
}
// cuánta lámpara se ve desde aquí, por lo que tapan las demás piezas
float libre(vec3 n) {
  vec3 p = (uFoco * vec4(vSitio + n * .07, 1.)).xyz * .5 + .5;
  float s = 0.;
  for (float j = 0.; j < 12.; j++) s += texture(uTapa, vec3(p.xy + vec2(cos(j * 2.399963), sin(j * 2.399963)) * .0036 * sqrt(j + .5), p.z - .0015));
  return s / 12.;
}
void main() {
  vec3 n = normalize(vNormal), v = normalize(uOjo - vSitio), l = normalize(${VEC_LUZ} - vSitio);
  float espejo = .04 + .96 * pow(1. - max(0., dot(n, v)), 5.), brillo = estudio(reflect(-v, n)) * espejo;
  float sol = max(0., (dot(n, l) + .2) / 1.2) * libre(n);
  vec3 laca = .0016 + .004 * sol + brillo * vec3(1., .985, .955);
  // el papel devuelve luz por todas partes: ningún canto se apaga del todo y el naranja no se ensucia
  vec3 naranja = vec3(1., .3, 0.) * (.5 + .1 * smoothstep(.2, -.8, n.y) + .66 * sol) + vec3(.3, .225, .12) * brillo;
  color = vec4(pow(min(vec3(1.), vLaca < .5 ? naranja : laca), vec3(1. / 2.2)), 1.);
}`;

const TAPA_V = /* glsl */ `${COLOCAR}
layout(location = 0) in vec4 aPunto;
uniform mat4 uFoco;
void main() { gl_Position = uFoco * vec4(colocar(aPunto.xy, aPunto.z, int(aPunto.w)), 1.); }`;
const TAPA_F = `${PRECISION} void main() {}`;

// La sombra en el suelo se dibuja una vez por cada punto de la lámpara, cada una en su casilla; la media de todas es la de una luz grande
const PUNTO = /* glsl */ `
uniform vec2 uCeldas;
uniform float uCuantas;
vec2 casilla(float j) { return vec2(mod(j, uCeldas.x), floor(j / uCeldas.x)); }
`;
const SOMBRA_V = /* glsl */ `${COLOCAR}${PUNTO}
layout(location = 0) in vec4 aPunto;
out vec2 vEn;
void main() {
  float j = float(gl_InstanceID), r = ${LAMPARA}. * sqrt((j + .5) / uCuantas), a = j * 2.399963;
  vec3 l = ${VEC_LUZ} + vec3(cos(a), 0., sin(a)) * r, p = colocar(aPunto.xy, aPunto.z, int(aPunto.w));
  p.y = clamp(p.y, ${F_SUELO} + .01, l.y - 1.);
  vec2 cae = l.xz + (p.xz - l.xz) * (l.y - ${F_SUELO}) / (l.y - p.y);
  vEn = (cae - vec2(${ZONA[0]}., ${ZONA[1]}.)) / vec2(${ZONA[2]}., ${ZONA[3]}.);
  gl_Position = vec4((casilla(j) + vEn) / uCeldas * 2. - 1., 0., 1.);
}`;
const SOMBRA_F = /* glsl */ `${PRECISION}
in vec2 vEn;
out vec4 color;
void main() { if (min(vEn.x, vEn.y) < 0. || max(vEn.x, vEn.y) > 1.) discard; color = vec4(1.); }`;

const MEDIA_V = /* glsl */ `${PRECISION}
out vec2 vUv;
void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const MEDIA_F = /* glsl */ `${PRECISION}${PUNTO}
in vec2 vUv;
out vec4 color;
uniform sampler2D uSombras;
uniform vec2 uGrano;
void main() {
  float s = 0.;
  for (float j = 0.; j < uCuantas; j++) {
    vec2 q = clamp(vUv + vec2(cos(j * 2.399963 + 1.), sin(j * 2.399963 + 1.)) * uGrano, uGrano * .6, 1. - uGrano * .6);
    s += texture(uSombras, (casilla(j) + q) / uCeldas).r;
  }
  color = vec4(s / uCuantas);
}`;

const SUELO_V = /* glsl */ `${PRECISION}
uniform mat4 uCamara;
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = uCamara * vec4(${ZONA[0]}. + vUv.x * ${ZONA[2]}., ${F_SUELO}, ${ZONA[1]}. + vUv.y * ${ZONA[3]}., 1.);
}`;
const SUELO_F = /* glsl */ `${PRECISION}
in vec2 vUv;
out vec4 color;
uniform sampler2D uSombra;
// la media se amplía mucho: con este filtro, que son cuatro lecturas, no se notan ni los cuadros ni las sombras sueltas
float blanda(vec2 uv, int nivel) {
  vec2 t = vec2(textureSize(uSombra, nivel)), p = uv * t - .5, f = fract(p), i = p - f, r = 1. - f;
  vec2 a = r * r * r / 6., b = (4. - 6. * f * f + 3. * f * f * f) / 6., d = f * f * f / 6., c = 1. - a - b - d, g = a + b, h = c + d;
  vec4 q = vec4((i - .5 + b / g) / t, (i + 1.5 + d / h) / t);
  float n = float(nivel);
  return g.y * (g.x * textureLod(uSombra, q.xy, n).r + h.x * textureLod(uSombra, q.zy, n).r) + h.y * (g.x * textureLod(uSombra, q.xw, n).r + h.x * textureLod(uSombra, q.zw, n).r);
}
void main() {
  vec2 borde = smoothstep(vec2(0.), vec2(.08), vUv) * smoothstep(vec2(1.), vec2(.92), vUv);
  float a = blanda(vUv, 2) * borde.x * borde.y * .42;
  // el naranja de los cantos rebota en el papel y templa un poco la sombra
  color = vec4(mix(vec3(.12, .115, .1), vec3(.3, .2, .08), blanda(vUv, 4) * .5) * a, a);
}`;

/* ---------- La escena vista desde la lámpara, sin perspectiva: 22 de ancho, 14 de alto y 30 de fondo ---------- */
const FOCO = (() => {
  const mira = [LUZ[0], LUZ[1] - CENTRO, LUZ[2]], largo = Math.hypot(...mira), z = mira.map((n) => n / largo), plano = Math.hypot(z[2], z[0]);
  const x = [z[2] / plano, 0, -z[0] / plano], y = [z[1] * x[2], z[2] * x[0] - z[0] * x[2], -z[1] * x[0]];
  const m = new Float32Array(16);
  [x.map((n) => n / 11), y.map((n) => n / 7), z.map((n) => -n / 15)].forEach((fila, f) => {
    fila.forEach((n, c) => { m[c * 4 + f] = n; });
    m[12 + f] = -fila[1] * CENTRO;
  });
  m[15] = 1;
  return m;
})();

/** Un verbo tal como está en este cuadro: cuál es, y el sitio, el tamaño y el giro de cada pieza */
export interface Montaje {
  k: number;
  letra: number[];
  centros: Float32Array;
  sitios: Float32Array;
  giros: Float32Array;
}

export function pintor(lienzo: HTMLCanvasElement, verbos: Verbo[], movil: boolean) {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('sin WebGL2');

  const programa = (vertices: string, fragmentos: string) => {
    const p = gl.createProgram()!;
    const pieza = (tipo: number, fuente: string) => {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, fuente);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return s;
    };
    const partes = [pieza(gl.VERTEX_SHADER, vertices), pieza(gl.FRAGMENT_SHADER, fragmentos)];
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(partes.map((s) => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p));
    const sitios: Record<string, WebGLUniformLocation | null> = {};
    return { usar: () => gl.useProgram(p), u: (nombre: string) => (sitios[nombre] ??= gl.getUniformLocation(p, nombre)) };
  };
  type Programa = ReturnType<typeof programa>;
  const pieza = programa(PIEZA_V, PIEZA_F), tapa = programa(TAPA_V, TAPA_F), sombra = programa(SOMBRA_V, SOMBRA_F), media = programa(MEDIA_V, MEDIA_F), suelo = programa(SUELO_V, SUELO_F);

  const malla = (puntos: Float32Array, indices: Uint16Array, partes: number[]) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, puntos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    const paso = partes.reduce((a, b) => a + b) * 4;
    partes.reduce((desde, n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, paso, desde);
      return desde + n * 4;
    }, 0);
    gl.bindVertexArray(null);
    return { vao, n: indices.length };
  };
  const mallas = verbos.map((v) => ({ entera: malla(v.puntos, v.indices, [3, 3, 3]), simple: malla(v.sombraPuntos, v.sombraIndices, [4]) }));
  const vacio = gl.createVertexArray();

  const textura = (formato: number, w: number, h: number, niveles = 1) => {
    const t = gl.createTexture()!, f = gl.createFramebuffer()!, honda = formato === gl.DEPTH_COMPONENT24;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, niveles, formato, w, h);
    const ajuste = (que: number, como: number) => gl.texParameteri(gl.TEXTURE_2D, que, como);
    ajuste(gl.TEXTURE_MIN_FILTER, niveles > 1 ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR);
    ajuste(gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    ajuste(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    ajuste(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (honda) ajuste(gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, honda ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  };
  const [celdas, casilla, lado] = movil ? [[6, 4], [160, 104], 512] : [[8, 6], [256, 168], 1024], cuantas = celdas[0] * celdas[1];
  const sueltas = textura(gl.R8, casilla[0] * celdas[0], casilla[1] * celdas[1]);
  const junta = textura(gl.R8, movil ? 256 : 512, movil ? 168 : 336, 6);
  const tapadas = textura(gl.DEPTH_COMPONENT24, lado, lado);

  const en = (destino: { f: WebGLFramebuffer | null; w: number; h: number }, limpia: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, destino.f);
    gl.viewport(0, 0, destino.w, destino.h);
    if (limpia) gl.clear(limpia);
  };
  const leerDe = ({ t }: { t: WebGLTexture }) => gl.bindTexture(gl.TEXTURE_2D, t);

  /** Un cuadro. `bisel`, en cuerpos de letra */
  return (montajes: Montaje[], camara: Float32Array, ojo: number[], bisel: number) => {
    const piezas = (p: Programa, cual: 'entera' | 'simple', veces = 0) => montajes.forEach(({ k, letra, centros, sitios, giros }) => {
      gl.uniform4fv(p.u('uCentro'), centros);
      gl.uniform4fv(p.u('uSitio'), sitios);
      gl.uniform4fv(p.u('uGiro'), giros);
      gl.uniform3fv(p.u('uLetra'), letra);
      gl.uniform2f(p.u('uHondo'), (bisel * letra[2]) / D, GROSOR);
      const { vao, n } = mallas[k][cual];
      gl.bindVertexArray(vao);
      if (veces) gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0, veces);
      else gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
    });
    const rejilla = (p: Programa) => {
      p.usar();
      gl.uniform2fv(p.u('uCeldas'), celdas);
      gl.uniform1f(p.u('uCuantas'), cuantas);
    };

    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    en(sueltas, gl.COLOR_BUFFER_BIT);
    rejilla(sombra);
    piezas(sombra, 'simple', cuantas);

    en(junta, 0);
    leerDe(sueltas);
    rejilla(media);
    gl.uniform2f(media.u('uGrano'), 1 / casilla[0], 1 / casilla[1]);
    gl.bindVertexArray(vacio);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    leerDe(junta);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.enable(gl.DEPTH_TEST);
    en(tapadas, gl.DEPTH_BUFFER_BIT);
    tapa.usar();
    gl.uniformMatrix4fv(tapa.u('uFoco'), false, FOCO);
    piezas(tapa, 'simple');

    en({ f: null, w: lienzo.width, h: lienzo.height }, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    suelo.usar();
    gl.uniformMatrix4fv(suelo.u('uCamara'), false, camara);
    gl.bindVertexArray(vacio);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    leerDe(tapadas);
    pieza.usar();
    gl.uniformMatrix4fv(pieza.u('uCamara'), false, camara);
    gl.uniformMatrix4fv(pieza.u('uFoco'), false, FOCO);
    gl.uniform3fv(pieza.u('uOjo'), ojo);
    gl.uniform1f(pieza.u('uBisel'), bisel);
    piezas(pieza, 'entera');
  };
}
