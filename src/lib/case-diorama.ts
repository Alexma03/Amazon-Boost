// «Casos de éxito» en 3D: las ventas de cada caso, contadas en paquetes, con su resultado encendido detrás.
// Los paquetes de un caso vuelan y forman el siguiente. Todo sale del HTML: cada [data-panel] trae su rótulo (data-sign)
// y sus barras (data-packs). Para añadir un caso basta con añadir su panel y su pestaña.
// Son miles, así que los mueve la tarjeta gráfica: el sitio de cada paquete en cada caso está en una textura.
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DataTexture,
  DirectionalLight,
  FloatType,
  Group,
  HalfFloatType,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  MeshDepthMaterial,
  MeshStandardMaterial,
  NoBlending,
  OrthographicCamera,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RedFormat,
  RGBADepthPacking,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  UnsignedByteType,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { azar, cargarCarton, estudioDeLuz, forrar, limite, suave } from './parcel-kit';
import { pauseButton, renew } from './pause-button';
import { spanishNumber } from './spanish-number';

const LADO = 0.4, // ancho de un paquete
  ALTO = LADO * 0.72 * 1.004,
  FONDO = LADO * 0.86 * 1.02,
  CAIDA = 0.5, // segundos
  DETRAS = -3.4, // dónde está el rótulo
  MIRA = 2.12,
  LEJANIA = 23,
  NEGRO = '#08090b',
  TONOS = ['#ff9900', '#fff1dc']; // naranja y blanco, alternos

// En ordenador las barras van de lado a lado y el rótulo, a la derecha del texto; en el móvil todo es más alto y más estrecho
const PLANOS = {
  ancho: { mide: 14.4, sube: 6.15, reparto: 13.2, capas: 15, rotulo: { x: 3.55, tope: 6.1, ancho: 8, alto: 4.6 }, radio: 1 },
  movil: { mide: 9.4, sube: 8.6, reparto: 9.15, capas: 19, rotulo: { x: 0.25, tope: 9, ancho: 8.6, alto: 3.9 }, radio: 0.62 },
};

interface Grupo {
  n: number;
  x: number;
  ancho: number;
  alto: number;
  frente: number;
  turno: [number, number]; // cuándo empieza a caer y cuánto tarda
  fila: HTMLElement;
  cifra: HTMLElement;
  valor: number;
  decimales: number;
}

/* ---------- Dónde está cada paquete, en la tarjeta gráfica ---------- */
const COLOCAR = /* glsl */ `
attribute vec4 aSuerte;
uniform highp sampler2D uSitios; // por caso, dos filas: sitio y grupo; turno al llegar, retraso en el vuelo y si está
uniform int uTramo; uniform float uPaso; uniform float uReloj; uniform float uLado; uniform float uRadio;
uniform vec3 uRoce; uniform vec2 uOnda;
const float VUELTA = 6.2831853;
float quinta(float n){ float t = clamp(n, 0., 1.); return t * t * t * (t * (6. * t - 15.) + 10.); }
mat3 girar(vec3 g){ vec3 c = cos(g), s = sin(g); return mat3(c.y * c.z, c.x * s.z + s.x * s.y * c.z, s.x * s.z - c.x * s.y * c.z, -c.y * s.z, c.x * c.z - s.x * s.y * s.z, s.x * c.z + c.x * s.y * s.z, s.y, -s.x * c.y, c.x * c.y); }
float grupo;
vec3 colocar(vec3 p, out mat3 vuelta){
  vec4 a = texelFetch(uSitios, ivec2(gl_InstanceID, uTramo * 2), 0), da = texelFetch(uSitios, ivec2(gl_InstanceID, uTramo * 2 + 1), 0);
  vec4 b = texelFetch(uSitios, ivec2(gl_InstanceID, uTramo * 2 + 2), 0), db = texelFetch(uSitios, ivec2(gl_InstanceID, uTramo * 2 + 3), 0);
  // al llegar, cada paquete cae en su turno
  float cae = clamp((uReloj - da.x) / ${CAIDA}, 0., 1.), bota = clamp((uReloj - da.x - ${CAIDA}) / .2, 0., 1.);
  a.y += (1. - cae * cae) * 8.5 + sin(3.1416 * bota) * .05 * (1. - bota);
  // de un caso a otro: salen en torbellino y se colocan de abajo arriba
  float v = quinta((uPaso - db.y * .42) / .58), arco = sin(3.1416 * v), quieto = 1. - arco;
  vec3 s = mix(a.xyz, b.xyz, v);
  float f = aSuerte.x * VUELTA + v * (2.2 + aSuerte.y * 2.2);
  vec3 giro = vec3(cos(f) * (2.6 + aSuerte.z * 4.6) * uRadio, 2.5 + (aSuerte.w - .4) * 5., sin(f) * (1.4 + aSuerte.z * 3.) + .4);
  s = mix(s, giro, arco * arco * .8); s.y = mix(s.y, max(s.y, .24), min(1., arco * 6.));
  vec3 g = VUELTA * v * floor(aSuerte.yzw * 3. - .5) + arco * (aSuerte.zxy - .5) * 1.6;
  g += (aSuerte.xwz - .5) * vec3(0., .075, .012) + (1. - cae) * (aSuerte.yzx - .5) * vec3(3., 2., 3.);
  g.y += step(.58, aSuerte.x) * 3.1415927; // unos enseñan la etiqueta y otros, el sello
  // el ratón los asoma y un toque los hace saltar
  vec2 d = s.xy - uRoce.xy; float n = uRoce.z * exp(-dot(d, d) / .16) * quieto;
  s.z += n * .42; g.y += d.x * n * 1.3; g.x -= d.y * n * 1.1;
  float lejos = abs(s.x - uOnda.x), o = clamp((uOnda.y - lejos * .05 - s.y * .03) / .55, 0., 1.), sube = 4. * o * (1. - o) * max(0., 1.1 - lejos * .16) * quieto;
  s.y += sube * (.1 + s.y * .12); g.z += sube * (aSuerte.y - .5) * .5;
  vuelta = girar(g); grupo = uPaso < .5 ? a.w : b.w;
  float esta = mix(da.z * smoothstep(0., .12, cae), db.z, smoothstep(0., .15, v));
  return vuelta * (p * uLado * esta) + s;
}
`;
const LLENO = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const RUIDO = 'float ruido(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }';

/* ---------- El rótulo: letras de luz, dibujadas con la letra de la web ---------- */
function letrero(texto: string, antes: string, detalle: number) {
  const S = 900 * detalle,
    aire = 330 * detalle,
    apretado = -0.055 * S;
  const trazar = (escala: number, sombra: number) => {
    const l = document.createElement('canvas'),
      x = l.getContext('2d')!,
      letra = (n: number) => (x.font = `600 ${n * escala}px "Inter Display", Inter, sans-serif`);
    letra(S);
    const pasos = [...texto].map((c) => x.measureText(c).width / escala + apretado),
      ancho = pasos.reduce((a, b) => a + b, 0) - apretado,
      alto = x.measureText('0').actualBoundingBoxAscent / escala,
      corre = antes ? 0.02 * S : 0; // la palabra de antes cabe bajo la bandera del 1
    l.width = Math.round((ancho + corre + aire * 2) * escala);
    l.height = Math.round((alto + aire * 2) * escala);
    x.fillStyle = '#000';
    x.fillRect(0, 0, l.width, l.height);
    x.fillStyle = x.shadowColor = '#fff';
    x.textBaseline = 'alphabetic';
    for (let vez = 0; vez < (sombra ? 2 : 1); vez++) {
      x.shadowBlur = sombra * escala;
      letra(S);
      let sitio = aire + corre;
      [...texto].forEach((c, i) => {
        x.fillText(c, sitio * escala, (aire + alto) * escala);
        sitio += pasos[i];
      });
      if (antes) {
        letra(S * 0.16);
        x.textAlign = 'right';
        x.fillText(antes, (aire + corre + pasos[0] * 0.44) * escala, (aire + alto) * escala);
        x.textAlign = 'left';
      }
    }
    const t = new CanvasTexture(l);
    t.format = RedFormat;
    t.minFilter = LinearMipmapLinearFilter;
    t.anisotropy = 4;
    return { t, ancho, alto, lienzo: [ancho + corre + aire * 2, alto + aire * 2] };
  };
  const nitido = trazar(1, 0);
  return { ...nitido, halo: trazar(0.16, aire * 0.62).t };
}

export interface Mando {
  position: () => number; // caso que toca, con decimales a mitad de camino
  frame: HTMLElement; // la caja de las barras; su base es el suelo
  wide: boolean; // ordenador o móvil
}

export async function cases(root: HTMLElement, { position, frame, wide }: Mando) {
  const plano = wide ? PLANOS.ancho : PLANOS.movil,
    paneles = [...root.querySelectorAll<HTMLElement>('[data-panel]')],
    ultimo = paneles.length - 1,
    boton = renew<HTMLButtonElement>(root, ':scope > [data-pause]'),
    lienzo = renew<HTMLCanvasElement>(root, '[data-canvas]');
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // las sombras solo se rehacen cuando algo se mueve
  const [[piel, relieve]] = await Promise.all([cargarCarton(), document.fonts.load('600 90px "Inter Display"', '0123456789+%x')]);

  const escena = new Scene(),
    raiz = new Group(),
    camara = new PerspectiveCamera(24, 1, 1, 80);
  escena.add(raiz);
  escena.environment = estudioDeLuz(renderer);
  escena.environmentIntensity = 0.2;

  /* ---------- Las barras: cuántos paquetes, en qué sitio y en qué orden ---------- */
  const casos = paneles.map((panel) => {
    const filas = [...panel.querySelectorAll<HTMLElement>('[data-packs]')],
      paso = plano.reparto / filas.length,
      mayor = Math.max(...filas.map((f) => Number(f.dataset.packs))),
      w = Math.max(2, Math.floor((paso * 0.76) / LADO)),
      d = Math.max(2, Math.round(mayor / (w * plano.capas)));
    let hora = 0.1;
    const grupos = filas.map((fila, k): Grupo => {
      const n = Number(fila.dataset.packs),
        cifra = fila.querySelector('dd')!,
        [, numero, decimal = ''] = cifra.textContent!.match(/^([\d.]+)(,\d+)?/)!,
        dura = 0.16 + 0.95 * (n / mayor),
        turno: [number, number] = [hora, dura];
      hora += dura * 0.62 + 0.16;
      return {
        n,
        x: (k - (filas.length - 1) / 2) * paso,
        ancho: w * LADO,
        alto: Math.ceil(n / (w * d)) * ALTO,
        frente: (d * FONDO) / 2,
        turno,
        fila,
        cifra,
        valor: Number((numero.replaceAll('.', '') + decimal).replace(',', '.')),
        decimales: Math.max(0, decimal.length - 1),
      };
    });
    return { panel, w, d, mayor, grupos, total: grupos.reduce((s, g) => s + g.n, 0), signo: panel.dataset.sign!, antes: panel.dataset.prefix ?? '' };
  });
  const TOTAL = Math.max(...casos.map((c) => c.total)),
    sitios = new Float32Array(TOTAL * casos.length * 8);
  casos.forEach(({ w, d, grupos }, caso) => {
    const lugares: { cerca: number; sitio: number[]; orden: number[] }[] = [];
    grupos.forEach((g, k) => {
      const capas = Math.ceil(g.n / (w * d));
      for (let j = 0; j < g.n; j++) {
        const i = lugares.length,
          capa = Math.floor(j / (w * d)),
          q = j % (w * d),
          col = capa % 2 ? w - 1 - (q % w) : q % w, // la capa de arriba, a medias, se llena desde el fondo
          z = (Math.floor(q / w) - (d - 1) / 2) * FONDO + (azar(i, 2) - 0.5) * 0.05,
          cuando = caso ? -99 : g.turno[0] + (g.turno[1] * j) / g.n + azar(i, 3) * 0.05;
        lugares.push({
          cerca: z + (azar(i, 7 + caso) - 0.5) * FONDO * 1.4,
          sitio: [g.x + (col - (w - 1) / 2) * LADO * 1.01 + (azar(i, 1) - 0.5) * 0.02, (capa + 0.5) * ALTO, z, k],
          orden: [cuando, limite((capa / capas) * 0.62 + azar(i, 4) * 0.38), 1, 0],
        });
      }
    });
    // primero los de delante, que tapan a los demás y ahorran pintarlos; el azar hace que no viajen en bloque
    lugares.sort((a, b) => b.cerca - a.cerca);
    // los que sobran en este caso esperan arriba, fuera de la vista
    for (let i = lugares.length; i < TOTAL; i++)
      lugares.push({
        cerca: 0,
        sitio: [(azar(i, 5) - 0.5) * 12 * plano.radio, 12 + azar(i, 6) * 5, (azar(i, 8) - 0.5) * 5, -1],
        orden: [-99, azar(i, 9), 0, 0],
      });
    lugares.forEach(({ sitio, orden }, i) => {
      sitios.set(sitio, (caso * 2 * TOTAL + i) * 4);
      sitios.set(orden, ((caso * 2 + 1) * TOTAL + i) * 4);
    });
  });
  const mapa = new DataTexture(sitios, TOTAL, casos.length * 2, RGBAFormat, FloatType);
  mapa.needsUpdate = true;

  const suerte = new Float32Array(TOTAL * 4);
  for (let i = 0; i < TOTAL; i++) suerte.set([azar(i, 10), azar(i, 11), azar(i, 12), azar(i, 13)], i * 4);
  const forma = new InstancedBufferGeometry(),
    { index, attributes } = forrar(new BoxGeometry(1, 0.72, 0.86));
  forma.index = index;
  for (const parte of ['position', 'normal', 'uv']) forma.setAttribute(parte, attributes[parte]);
  forma.setAttribute('aSuerte', new InstancedBufferAttribute(suerte, 4));
  forma.instanceCount = TOTAL;

  const u = {
    uSitios: { value: mapa },
    uTramo: { value: 0 },
    uPaso: { value: 0 },
    uReloj: { value: 0 },
    uLado: { value: LADO * 0.982 },
    uRadio: { value: plano.radio },
    uRoce: { value: new Vector3() }, // dónde está el ratón y con qué fuerza
    uOnda: { value: new Vector2(0, 9) }, // dónde se ha tocado y hace cuánto
    uElegido: { value: 0 },
    uAtencion: { value: 0 },
    uVuelo: { value: 0 },
    uTono: { value: new Color(TONOS[0]) },
    uLuz: { value: 0 },
    uReflejo: { value: 0 },
  };
  const material = new MeshStandardMaterial({ map: piel, roughnessMap: relieve, roughness: 1, metalness: 0 });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\n${COLOCAR}uniform float uElegido; uniform float uAtencion; uniform float uVuelo; varying float vAlto; varying vec3 vTinte;`,
      )
      .replace('#include <beginnormal_vertex>', 'mat3 vuelta; vec3 sitio = colocar(position, vuelta); vec3 objectNormal = vuelta * normal;')
      .replace(
        '#include <begin_vertex>',
        // cada caja con su cartón; lejos de la luz, más oscuras, y al elegir una barra se apagan las demás
        `vec3 transformed = sitio; vAlto = (modelMatrix * vec4(sitio, 1.)).y;
        float claro = .74 + aSuerte.y * .38; vTinte = claro * vec3(1. + aSuerte.z * .05, 1., 1. - aSuerte.w * .07);
        vTinte *= mix(1., mix(.26, 1., smoothstep(-5.6, 1.6, sitio.x)), .4 + .6 * uVuelo) * mix(1., .42, uAtencion * step(.5, abs(grupo - uElegido)));`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying float vAlto; varying vec3 vTinte; uniform vec3 uTono; uniform float uReflejo; uniform float uLuz;',
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec2 celda = fract(vMapUv * vec2(3., 2.)), filo = smoothstep(vec2(0.), vec2(.045, .06), min(celda, 1. - celda));
        diffuseColor.rgb *= mix(.34, 1., filo.x * filo.y);
        float cinta = texture2D(roughnessMap, vRoughnessMapUv).b; diffuseColor.rgb = mix(diffuseColor.rgb, uTono * (diffuseColor.r * 1.25), cinta);`,
      )
      .replace(
        '#include <opaque_fragment>',
        'float canto = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight = (outgoingLight + uTono * (canto * .55 * uLuz + cinta * .05)) * vTinte;\n#include <opaque_fragment>',
      )
      .replace(
        '#include <dithering_fragment>',
        '#include <dithering_fragment>\nif (uReflejo > .5) gl_FragColor.rgb = mix(vec3(.0314, .0353, .0431), gl_FragColor.rgb, .5 * exp(vAlto * 1.15));',
      );
  };
  const paquetes = new Mesh(forma, material);
  paquetes.castShadow = paquetes.receiveShadow = true;
  paquetes.frustumCulled = false;
  const sombra = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  sombra.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${COLOCAR}`)
      .replace('#include <begin_vertex>', 'mat3 vuelta; vec3 transformed = colocar(position, vuelta);');
  };
  paquetes.customDepthMaterial = sombra;
  raiz.add(paquetes);

  /* ---------- Los rótulos y su luz, que se cuela entre los paquetes ---------- */
  const escenaLuz = new Scene();
  const rotulos = casos.map(({ signo, antes }, caso) => {
    const l = letrero(signo, antes, wide ? 1 : 0.6),
      r = plano.rotulo,
      escala = Math.min(r.alto / l.alto, r.ancho / l.ancho),
      hoja = new PlaneGeometry(l.lienzo[0] * escala, l.lienzo[1] * escala),
      sitio = new Vector3(r.x, r.tope - (l.alto * escala) / 2, DETRAS),
      enciende = { value: 0 },
      luz = (fragmentShader: string) => {
        const m = new Mesh(
          hoja,
          new ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: AdditiveBlending,
            uniforms: {
              uMapa: { value: l.t },
              uHalo: { value: l.halo },
              uColor: { value: new Color().setStyle(TONOS[caso % 2], LinearSRGBColorSpace) }, // se suma tal cual, sin pasar por la cámara
              uEnciende: enciende,
              uReflejo: u.uReflejo,
            },
            vertexShader:
              'varying vec2 vUv; varying float vAlto; void main(){ vUv = uv; vec4 p = modelMatrix * vec4(position, 1.); vAlto = p.y; gl_Position = projectionMatrix * viewMatrix * p; }',
            fragmentShader: `uniform sampler2D uMapa; uniform sampler2D uHalo; uniform vec3 uColor; uniform float uEnciende; uniform float uReflejo; varying vec2 vUv; varying float vAlto; void main(){ ${fragmentShader} }`,
          }),
        );
        m.position.copy(sitio);
        m.frustumCulled = false;
        return m;
      };
    const letras = luz(
      `if (uReflejo > .5 ? vAlto > 0. : vAlto < 0.) discard;
      float l = uReflejo > .5 ? texture2D(uMapa, vUv, 3.5).r : texture2D(uMapa, vUv).r, h = texture2D(uHalo, vUv).r;
      vec3 luz = mix(uColor, vec3(1.), .1 * vUv.y) * l * (.6 + .4 * smoothstep(.25, .72, vUv.y)) * mix(.05, 1., min(1., uEnciende)) + uColor * h * (1. - l) * .3 * uEnciende;
      gl_FragColor = vec4(uReflejo > .5 ? luz * .34 * exp(vAlto * .32) : luz, 1.);`,
    );
    const foco = luz('gl_FragColor = vec4(uColor * texture2D(uMapa, vUv).r * uEnciende, 1.);');
    raiz.add(letras);
    escenaLuz.add(foco);
    return { letras, foco, enciende, sitio };
  });
  const tapa = new Mesh(
    forma,
    new ShaderMaterial({
      uniforms: u,
      vertexShader: `${COLOCAR}void main(){ mat3 vuelta; gl_Position = projectionMatrix * modelViewMatrix * vec4(colocar(position, vuelta), 1.); }`,
      fragmentShader: 'void main(){ gl_FragColor = vec4(0., 0., 0., 1.); }',
    }),
  );
  tapa.frustumCulled = false;
  tapa.renderOrder = -1;
  escenaLuz.add(tapa);
  // en coma flotante los degradados de la luz salen sin escalones
  const type = ['EXT_color_buffer_float', 'EXT_color_buffer_half_float'].some((e) => renderer.extensions.has(e)) ? HalfFloatType : UnsignedByteType,
    [bulto, tramos, rayos] = [true, false, false].map(
      (depthBuffer) => new WebGLRenderTarget(8, 8, { depthBuffer, type, minFilter: LinearFilter, magFilter: LinearFilter }),
    );
  const llena = (fragmentShader: string, uniforms: ShaderMaterial['uniforms'], suma = false) => {
    const s = new Scene(),
      m = new Mesh(
        new PlaneGeometry(2, 2),
        new ShaderMaterial({
          depthTest: false,
          depthWrite: false,
          transparent: suma,
          blending: suma ? AdditiveBlending : NoBlending,
          uniforms,
          vertexShader: LLENO,
          fragmentShader,
        }),
      );
    m.frustumCulled = false;
    s.add(m);
    return s;
  };
  const desde = { value: new Vector2(0.5, 0.5) },
    recta = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // la luz se estira desde el rótulo en dos veces, a saltos y luego entre salto y salto: 24 lecturas valen por 144
  const estirar = (de: WebGLRenderTarget, encoge: number, baja: number) =>
    llena(
      `uniform sampler2D uDe; uniform vec2 uDesde; varying vec2 vUv; void main(){ vec2 d = vUv - uDesde; vec3 s = vec3(0.); float peso = 1., total = 0.; for (int i = 0; i < 12; i++){ s += texture2D(uDe, uDesde + d).rgb * peso; total += peso; d *= ${encoge}; peso *= ${(encoge * baja).toFixed(6)}; } gl_FragColor = vec4(s / total, 1.); }`,
      { uDe: { value: de.texture }, uDesde: desde },
    );
  const escenasRayos = [estirar(bulto, 0.81, 0.876), estirar(tramos, 0.982594, 0.989)];
  const escenaAire = llena(
    `uniform sampler2D uRayos; uniform sampler2D uBulto; varying vec2 vUv; ${RUIDO} void main(){ vec3 q = texture2D(uBulto, vUv).rgb; vec3 r = texture2D(uRayos, vUv).rgb * .8 * (1. - .8 * min(1., max(q.r, q.g))) * smoothstep(1., .9, vUv.y) * smoothstep(0., .12, vUv.y); gl_FragColor = vec4(r + (ruido(gl_FragCoord.xy) - .5) / 255. * step(.002, r.r), 1.); }`,
    { uRayos: { value: rayos.texture }, uBulto: { value: bulto.texture } },
    true,
  );

  /* ---------- El polvo, que solo se ve donde le da la luz ---------- */
  const MOTAS = wide ? 260 : 90,
    motas = new BufferGeometry(),
    donde = new Float32Array(MOTAS * 3),
    rasgos = new Float32Array(MOTAS * 2);
  for (let i = 0; i < MOTAS; i++) {
    donde.set([(azar(i, 50) - 0.5) * plano.mide * 1.25, azar(i, 51) * 8.4, azar(i, 52) * 6 - 2.6], i * 3);
    rasgos.set([1.1 + azar(i, 53) ** 3 * 2.6, azar(i, 54)], i * 2);
  }
  motas.setAttribute('position', new BufferAttribute(donde, 3));
  motas.setAttribute('aRasgo', new BufferAttribute(rasgos, 2));
  const aire = { uRayos: { value: rayos.texture }, uHora: { value: 0 }, uPunto: { value: 1 } };
  const polvo = new Points(
    motas,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: aire,
      vertexShader:
        'attribute vec2 aRasgo; uniform sampler2D uRayos; uniform float uHora; uniform float uPunto; varying vec3 vLuz; void main(){ vec3 p = position; float f = aRasgo.y * 6.283; p.x += sin(uHora * .21 + f) * .5 + sin(uHora * .5 + f * 3.) * .12; p.y = mod(p.y - uHora * (.05 + aRasgo.y * .09), 8.4); p.z += cos(uHora * .17 + f) * .4; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); vLuz = texture2D(uRayos, gl_Position.xy / gl_Position.w * .5 + .5).rgb * (1.5 + sin(uHora * 1.3 + f * 5.)) * 1.7; gl_PointSize = aRasgo.x * uPunto * (26. / gl_Position.w); }',
      fragmentShader:
        'varying vec3 vLuz; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(vLuz, vec3(max(vLuz.r, vLuz.g)), .35) * smoothstep(1., .1, d), 1.); }',
    }),
  );
  polvo.frustumCulled = false;
  raiz.add(polvo);

  /* ---------- Las luces: una de frente, que hace las sombras, y las que vienen del rótulo ---------- */
  // la de frente está dos veces, una para la escena y otra para su reflejo: así cada una guarda sus sombras mientras nada se mueve
  const frentes = [wide ? 2048 : 1024, 1024].map((lado) => {
      const l = new DirectionalLight('#ffeacb', 2.5);
      l.position.set(-8, 10, 5.4);
      l.target.position.set(0, 2, 0);
      l.castShadow = true;
      l.shadow.mapSize.setScalar(lado);
      Object.assign(l.shadow, { bias: -0.0004, normalBias: 0.012, radius: 4 });
      Object.assign(l.shadow.camera, { left: -8, right: 8, top: 8, bottom: -5, near: 2, far: 34 });
      raiz.add(l, l.target);
      return l;
    }),
    [contraA, contraB] = [new DirectionalLight(), new DirectionalLight()];
  contraA.position.set(5, 4.5, -7);
  contraB.position.set(-6, 3.5, -7);
  raiz.add(contraA, contraB, new HemisphereLight('#dfe6ff', '#1a120a', 0.16));
  const mirar = (reflejo: boolean) => {
    raiz.scale.y = reflejo ? -1 : 1;
    u.uReflejo.value = Number(reflejo);
    polvo.visible = !reflejo;
    frentes.forEach((l, i) => (l.visible = reflejo === Boolean(i)));
    renderer.shadowMap.needsUpdate = sombras;
    renderer.render(escena, camara);
  };

  /* ---------- El estado y las medidas ---------- */
  let ancho = 0,
    alto = 0,
    unidad = 1, // píxeles por unidad, a la altura de las barras
    centro = 0,
    suelo = 0,
    nivel = 0,
    media = 16,
    visible = false, // se ve lo bastante para contar su historia
    asoma = false, // se ve algo: lo que está a medias se termina
    pausado = false,
    tiempo = 0,
    reloj = 0, // desde que se llega
    antes = 0,
    pedido = 0,
    avance = position(),
    giroY = 0,
    picado = 0,
    subida = 0,
    sombras = true,
    cuadros = 0,
    actual = -1;
  const FIN = Math.max(...casos[0].grupos.map((g) => g.turno[0] + g.turno[1])) + CAIDA + 0.3, // segundos que tarda en llegar todo
    CUMBRE = (() => {
      const g = casos[0].grupos.find((x) => x.n === casos[0].mayor)!;
      return g.turno[0] + g.turno[1] + CAIDA; // la barra más alta, terminada
    })(),
    raton = { x: 0, y: 0, cerca: 0 },
    arrastre = { x: 0, de: 0, giro: 0, activo: false, movido: false },
    base = wide ? -0.17 : -0.2,
    v = new Vector3(),
    tono = new Color(),
    otro = new Color();

  const encuadrar = (azim: number, elev: number) => {
    camara.position.set(Math.sin(azim) * Math.cos(elev) * LEJANIA, 2.2 + Math.sin(elev) * LEJANIA, Math.cos(azim) * Math.cos(elev) * LEJANIA);
    camara.lookAt(0, MIRA, 0);
    camara.updateMatrixWorld();
  };
  const enPantalla = (x: number, y: number, z: number) => {
    v.set(x, y, z).project(camara);
    return [((v.x + 1) / 2) * ancho, ((1 - v.y) / 2) * alto];
  };
  const medir = () => {
    const c = lienzo.getBoundingClientRect(),
      f = frame.getBoundingClientRect();
    if (!c.width || !f.width) return;
    ancho = c.width;
    alto = c.height;
    unidad = Math.min(f.width / plano.mide, f.height / plano.sube);
    centro = wide ? f.right - c.left - (plano.mide / 2) * unidad : f.left - c.left + f.width / 2;
    suelo = f.bottom - c.top;
    camara.aspect = ancho / alto;
    camara.fov = (Math.atan(alto / unidad / 2 / LEJANIA) * 360) / Math.PI; // siempre a la misma distancia: cambia el objetivo, no la perspectiva
    camara.setViewOffset(ancho, alto, ancho / 2 - centro, alto / 2 + MIRA * unidad - suelo, ancho, alto);
    const nitidez = wide ? Math.min(2, Math.sqrt(3.2e6 / (ancho * alto))) * [1, 0.75, 0.55][nivel] : [2, 1.5, 1.1][nivel];
    renderer.setPixelRatio(Math.min(nitidez, devicePixelRatio || 1));
    renderer.setSize(ancho, alto, false);
    for (const r of [bulto, tramos, rayos]) r.setSize(Math.round(ancho / 3), Math.round(alto / 3));
    aire.uPunto.value = (renderer.getPixelRatio() * unidad) / (wide ? 82 : 46);
    // los nombres de las barras, todos a la misma altura: justo debajo de la que tiene el pie más bajo
    encuadrar(base, 0.13);
    casos.forEach(({ grupos }) => {
      const pie = Math.max(...grupos.map((g) => enPantalla(g.x, 0, g.frente)[1])) + c.top - grupos[0].fila.parentElement!.getBoundingClientRect().top;
      grupos.forEach((g) => g.fila.style.setProperty('--y', `${pie.toFixed(1)}px`));
    });
    sombras = true;
    pedir();
  };

  // Cuánto ha llegado de cada barra: al entrar, según el reloj; en los demás casos, según el vuelo
  const llegado = (caso: number, g: Grupo, de: number, paso: number) => {
    if (caso === de) return de ? 1 : limite((reloj - g.turno[0] - CAIDA) / g.turno[1]);
    return limite((paso - 0.56) / 0.42);
  };
  const escribir = (g: Grupo, parte: number) => {
    if (parte === 1) {
      delete g.cifra.dataset.figure;
      return;
    }
    g.cifra.dataset.figure = spanishNumber(g.valor * parte, g.decimales); // el símbolo o la unidad los pone la hoja de estilos
  };

  const pintar = () => {
    const a = Math.min(ultimo, Math.max(0, avance)),
      de = Math.min(ultimo - 1, Math.floor(a)),
      paso = a - de,
      vuelo = Math.sin(Math.PI * paso),
      cruce = suave((paso - 0.34) / 0.32),
      crece = limite(Math.max(...casos[0].grupos.map((g) => llegado(0, g, 0, 0) * (g.n / casos[0].mayor)))),
      destello = reloj > CUMBRE ? Math.exp((CUMBRE - reloj) * 2.6) : 0; // al completarse, la luz da un golpe
    u.uTramo.value = de;
    u.uPaso.value = paso;
    u.uReloj.value = reloj;
    u.uVuelo.value = vuelo;
    let luz = 0;
    desde.value.set(0, 0);
    rotulos.forEach((r, i) => {
      const suyo = i === de ? 1 - cruce : i === de + 1 ? cruce : 0,
        n = suyo * (i ? 1 : crece * crece * (1 + destello * 0.55));
      r.enciende.value = n;
      r.letras.visible = suyo > 0;
      r.foco.visible = n > 0.001;
      luz += n;
      if (suyo) {
        v.copy(r.sitio).project(camara);
        desde.value.x += ((v.x + 1) / 2) * suyo;
        desde.value.y += ((v.y + 1) / 2) * suyo;
      }
    });
    tono.set(TONOS[de % 2]).lerp(otro.set(TONOS[(de + 1) % 2]), suave((paso - 0.2) / 0.6));
    u.uTono.value.copy(tono);
    contraA.color.copy(tono);
    contraB.color.copy(tono);
    u.uLuz.value = 0.35 + luz * 0.65;
    contraA.intensity = 0.6 + luz * 2.2;
    contraB.intensity = 0.4 + luz * 1.5;
    aire.uHora.value = tiempo;

    // 1: el rótulo con los paquetes delante, en pequeño; 2: esa luz, estirada. Si nada se mueve, un cuadro sí y otro no
    if (sombras || ++cuadros % 2) {
      renderer.setClearColor(0, 1);
      renderer.setRenderTarget(bulto);
      renderer.clear();
      renderer.render(escenaLuz, camara);
      [tramos, rayos].forEach((destino, i) => {
        renderer.setRenderTarget(destino);
        renderer.render(escenasRayos[i], recta);
      });
    }
    // 3: el suelo, que es la escena del revés; 4: la escena; 5: la luz del aire
    renderer.setRenderTarget(null);
    renderer.setClearColor(NEGRO, 1);
    renderer.clear();
    mirar(true);
    renderer.clearDepth();
    mirar(false);
    renderer.render(escenaAire, recta);

    root.style.setProperty('--c', tono.getStyle());
    root.style.setProperty('--view', a.toFixed(4));
    casos.forEach(({ grupos }, caso) => {
      const ve = caso === de ? limite(1 - paso * 4) : caso === de + 1 ? limite((paso - 0.55) * 5) : 0;
      grupos.forEach((g) => {
        const parte = llegado(caso, g, de, paso);
        g.fila.style.setProperty('--ve', (ve * limite(parte * 6)).toFixed(3));
        if (!ve) return;
        escribir(g, parte);
        g.fila.style.setProperty('--x', `${enPantalla(g.x, 0, g.frente)[0].toFixed(1)}px`);
      });
    });
  };

  // Con ratón: la barra que se señala se queda con la luz
  const elegir = (dt: number) => {
    const quieto = Math.abs(avance - Math.round(avance)) < 0.01 && reloj > FIN,
      { grupos } = casos[Math.round(avance)],
      x = u.uRoce.value.x,
      y = u.uRoce.value.y,
      k =
        quieto && raton.cerca && !arrastre.activo
          ? grupos.findIndex((g) => Math.abs(x - g.x) < g.ancho / 2 + 0.12 && y > -0.9 && y < g.alto + 0.25)
          : -1;
    if (k !== actual) {
      grupos.forEach((g, i) => g.fila.classList.toggle('is-on', i === k));
      if (k >= 0) u.uElegido.value = k;
      actual = k;
    }
    u.uAtencion.value += ((k < 0 ? 0 : 1) - u.uAtencion.value) * (1 - Math.exp(-dt * 7));
  };

  const cuadro = (ahora: number) => {
    pedido = 0;
    if (!lienzo.isConnected) return renderer.dispose(); // otra versión ha ocupado el sitio
    const entre = ahora - antes;
    antes = ahora;
    if (!ancho) return;
    const dt = Math.min(0.05, Math.max(0, entre / 1000 || 0)),
      marcha = visible && !pausado,
      cuenta = visible || (asoma && reloj > 0);
    if (entre < 400 && reloj > FIN) {
      media += (entre - media) * 0.05;
      if (media > (wide ? [27, 40, 1e9] : [42, 60, 1e9])[nivel]) {
        nivel++;
        media = 16;
        medir();
      }
    }
    if (marcha) tiempo += dt;
    if (cuenta) reloj += dt;
    // los paquetes pesan: siguen al dedo o a la rueda con inercia, y al cambiar de pestaña da tiempo a ver el vuelo
    const meta = position(),
      falta = meta - avance,
      tope = dt * (0.55 + Math.abs(falta) * 0.75);
    avance = Math.abs(falta) < 0.001 ? meta : avance + Math.min(tope, Math.max(-tope, falta * (1 - Math.exp(-dt * 7))));
    u.uOnda.value.y += dt;
    const caja = lienzo.getBoundingClientRect(),
      tira = 1 - Math.exp(-dt * 3);
    subida += (Math.min(1, Math.max(-1, (caja.top + caja.height / 2 - innerHeight / 2) / innerHeight)) - subida) * 0.12;
    if (!arrastre.activo) arrastre.giro -= arrastre.giro * (1 - Math.exp(-dt * 2.2));
    giroY += (raton.x * -0.06 + arrastre.giro - giroY) * (arrastre.activo ? 1 - Math.exp(-dt * 14) : tira);
    picado += (raton.y * -0.04 - picado) * tira;
    encuadrar(base + Math.sin(tiempo * 0.23) * 0.03 + giroY, 0.13 + subida * 0.12 + picado);
    if (wide) {
      // el rayo del ratón, donde corta el frente de las barras
      const cara = casos[Math.round(avance)].grupos[0].frente;
      v.set(raton.x, raton.y, 0.5).unproject(camara).sub(camara.position);
      const t = (cara - camara.position.z) / v.z,
        k = 1 - Math.exp(-dt * 12),
        r = u.uRoce.value;
      r.x += (camara.position.x + v.x * t - r.x) * k;
      r.y += (camara.position.y + v.y * t - r.y) * k;
      r.z += ((arrastre.activo ? 0 : raton.cerca) - r.z) * (1 - Math.exp(-dt * 5));
      elegir(dt);
    }
    const mueve = (cuenta && reloj < FIN) || avance !== meta || u.uOnda.value.y < 1.6 || u.uRoce.value.z > 0.004;
    sombras ||= mueve;
    pintar();
    sombras = mueve;
    if (marcha || (asoma && mueve)) pedir();
  };
  function pedir() {
    pedido ||= requestAnimationFrame(cuadro);
  }

  new ResizeObserver(medir).observe(lienzo);
  root.addEventListener('scroll', pedir, { passive: true, capture: true }); // la pista del móvil, que está dentro
  addEventListener(
    'scroll',
    () => {
      if (visible) pedir();
    },
    { passive: true },
  );
  const umbral = wide ? 0.6 : 0.3;
  new IntersectionObserver(
    (vistas) => {
      const vista = vistas.at(-1)!;
      asoma = vista.isIntersecting;
      visible = vista.intersectionRatio >= umbral;
      antes = performance.now();
      if (asoma) pedir();
    },
    { threshold: [0, umbral] },
  ).observe(lienzo);

  /* ---------- Tocar los hace saltar en onda; con ratón, además, se asoman y la escena se gira arrastrando ---------- */
  const libre = (ev: Event) => !(ev.target as HTMLElement).closest('a, button, h2, h3, p');
  root.addEventListener('click', (ev) => {
    const c = lienzo.getBoundingClientRect(),
      x = (ev.clientX - c.left - centro) / unidad,
      y = ev.clientY - c.top;
    if (!libre(ev) || arrastre.movido || y < 0 || y > c.height || Math.abs(x) > plano.mide / 2) return;
    u.uOnda.value.set(x, 0);
    pedir();
  });
  if (wide) {
    root.addEventListener('pointerdown', (ev) => {
      arrastre.movido = false;
      if (ev.pointerType !== 'mouse' || ev.button || !libre(ev)) return;
      Object.assign(arrastre, { activo: true, x: ev.clientX, de: arrastre.giro });
    });
    root.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      const c = lienzo.getBoundingClientRect();
      raton.x = ((ev.clientX - c.left) / ancho) * 2 - 1;
      raton.y = 1 - ((ev.clientY - c.top) / alto) * 2;
      raton.cerca = 1;
      if (!arrastre.activo) return;
      const dx = ev.clientX - arrastre.x;
      if (!arrastre.movido && Math.abs(dx) > 5) {
        arrastre.movido = true;
        root.classList.add('is-turning');
        root.setPointerCapture(ev.pointerId);
      }
      if (arrastre.movido) arrastre.giro = Math.min(0.62, Math.max(-0.5, arrastre.de - dx * 0.0022));
      pedir();
    });
    const suelta = () => {
      arrastre.activo = false;
      root.classList.remove('is-turning');
    };
    root.addEventListener('pointerup', suelta);
    root.addEventListener('pointercancel', suelta);
    root.addEventListener('pointerleave', () => {
      raton.x = raton.y = raton.cerca = 0;
    });
  }
  pauseButton(boton, (pausa) => {
    pausado = pausa;
    antes = performance.now();
    pedir();
  });
  medir();
  // los programas se preparan antes del primer cuadro, sin tirón al bajar la página
  await Promise.all([
    renderer.compileAsync(escena, camara),
    renderer.compileAsync(escenaLuz, camara),
    ...escenasRayos.map((e) => renderer.compileAsync(e, recta)),
    renderer.compileAsync(escenaAire, recta),
  ]);
  root.classList.add('is-live');
  pedir();
}
