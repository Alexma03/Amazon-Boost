// «Diagnóstico inicial» en 3D: un escenario con 36 paquetes y 25 luces, siempre los mismos, que se recolocan al deslizar.
// Ventas (1+2+…+8), pedidos (5 pilas), catálogo (9 productos de 4 variantes) y stock (FBA y FBM, 18 y 18) suman 36.
// En el móvil la formación ocupa todo el lienzo y los paquetes siguen al dedo; en ordenador el lienzo es la pantalla entera, la formación
// va en `frame` y cada cambio de área es un vuelo entero, que no se puede quedar a medias (stage-flight.ts).
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  Color,
  DirectionalLight,
  Euler,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  BufferAttribute,
  BufferGeometry,
  InstancedBufferAttribute,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { azar, cargarCarton, estudioDeLuz, forrar, frena, limite, rebota, suave, TAU } from './parcel-kit';
import { cadaUnaSuFrente, cajaNueva, cargarCajaNueva, estudioDeCajas, luzPropia, matiz } from './parcel-box';
import { pauseButton, renew } from './pause-button';
import { type Pose, pose, stageFlight } from './stage-flight';

const PAQUETES = 36,
  LUCES = 25,
  H = 0.735,
  MIRA = 2.12, // altura a la que mira
  LADO = 10.2; // unidades que ocupa la formación de lado a lado, con su aire
// el color pasa de un área a otra dando la vuelta por el círculo, así nunca se apaga a medio camino
const TONOS = [
  [36, 1, 0.5],
  [78, 1, 0.62],
  [219, 1, 0.735],
  [365, 1, 0.69],
];
const mezclar = (c: Color, a: number) => {
  const k = Math.min(2, Math.floor(a)),
    t = suave((a - k - 0.15) / 0.7),
    [x, y] = [TONOS[k], TONOS[k + 1]],
    v = (j: number) => x[j] + (y[j] - x[j]) * t;
  return c.setHSL((v(0) % 360) / 360, v(1), v(2), SRGBColorSpace);
};
const poner = (p: Pose, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) => {
  p.x = x;
  p.y = y;
  p.z = z;
  p.rx = rx;
  p.ry = ry;
  p.rz = rz;
  p.s = s;
};

/* ---------- Las cuatro formaciones ---------- */
const barras: [number, number][] = [];
for (let c = 0; c < 8; c++) for (let f = 0; f <= c; f++) barras.push([c, f]);
const FILAS = [1, 2, 3, 5, 7],
  pilas: [number, number, number][] = [];
FILAS.forEach((n, p) => {
  for (let f = 0; f < n; f++) pilas.push([p, f, -1], [p, f, 1]);
});

// Las barras crecen, se quedan arriba y vuelven a empezar, como en el dibujo de siempre
const ciclo = (t: number, retraso: number, minimo: number, dura = 7) => {
  const p = ((t % dura) + dura) % dura;
  return minimo + (1 - minimo) * (rebota((p - 0.25 - retraso) / 1.5) - suave((p - dura + 0.95 + retraso * 0.25) / 0.85));
};

const formar: ((i: number, t: number, p: Pose) => void)[] = [
  (i, t, p) => {
    // ventas: ocho barras
    const [c, f] = barras[i],
      g = ciclo(t, c * 0.09, 0.34);
    poner(
      p,
      (c - 3.5) * 1.12 + (azar(i) - 0.5) * 0.05,
      (f + 0.5) * H - (1 - g) * (c + 1) * H,
      (azar(i, 1) - 0.5) * 0.08,
      0,
      (azar(i, 2) - 0.5) * 0.09,
    );
  },
  (i, t, p) => {
    // pedidos: cinco pilas de dos en dos
    const [q, f, l] = pilas[i],
      s = 0.79,
      g = ciclo(t, q * 0.16, 0.25);
    poner(
      p,
      (q - 2) * 1.9 + l * 0.415 + (azar(i) - 0.5) * 0.03,
      (f + 0.5 - (1 - g) * FILAS[q]) * H * s,
      (azar(i, 1) - 0.5) * 0.06,
      0,
      (azar(i, 2) - 0.5) * 0.08,
      0,
      s,
    );
  },
  (i, t, p) => {
    // catálogo: nueve productos que se abren en sus cuatro variantes y giran
    const n = i >> 2,
      v = i & 3,
      col = n % 3,
      fila = Math.floor(n / 3),
      s = 0.76,
      fase = (((t - n * 0.34) % 7) + 7) % 7,
      abre = Math.sin(Math.PI * limite(fase / 2.6)),
      giro = TAU * suave(fase / 2.6);
    const lx = (v & 1 ? 1 : -1) * (0.395 + abre * 0.17),
      ly = (v >> 1) * (H * s + abre * 0.16),
      c = Math.cos(giro),
      d = Math.sin(giro);
    poner(p, (col - 1) * 3.02 + lx * c, fila * 1.98 + 0.5 * H * s + ly + abre * 0.1 + 0.03, -lx * d, 0, giro, 0, s * (1 - abre * 0.06));
  },
  (i, t, p) => {
    // stock: los pedidos salen por los lados y, antes de tocar el mínimo, llega la reposición
    const zona = Math.floor(i / 18),
      dir = zona ? 1 : -1,
      r = i % 18,
      c = r % 3,
      f = Math.floor(r / 3),
      desde = t + 1.1 - zona * 4,
      g = desde % 8;
    poner(p, dir * 2.42 + (c - 1) * 1.05 + (azar(i) - 0.5) * 0.03, (f + 0.5) * H, (azar(i, 1) - 0.5) * 0.07, 0, (azar(i, 2) - 0.5) * 0.08);
    if (f < 3 || desde < 0) return; // hasta que le toca, la zona está llena
    const va = g - 0.3 - ((5 - f) * 3 + (zona ? 2 - c : c)) * 0.34,
      sale = limite(va / 0.85),
      sube = limite((va - 0.85) / 0.1),
      vuelve = limite((va - 0.95) / 0.1);
    const cae = g - 4.45 - ((f - 3) * 3 + c) * 0.13,
      llega = limite(cae / 0.6),
      bota = limite((cae - 0.6) / 0.32);
    p.x += dir * 5.4 * sale * sale * (1 - vuelve);
    p.y += suave(sale * 3.4) * 0.14 * (1 - llega) + 9 * sube * (1 - llega * llega) + Math.sin(Math.PI * bota) * 0.11 * (1 - bota);
    p.ry += dir * sale * 0.55 * (1 - vuelve);
    p.rz += -dir * sale * 0.16 * (1 - vuelve) + sube * (1 - llega) * (azar(i, 3) - 0.5) * 0.9;
  },
];

// Las luces: la línea de inversión, cinco vistos buenos, tres baldas y dos niveles por zona de stock
type Luz = Pose & { largo: number };
const encender: ((i: number, t: number, l: Luz) => void)[] = [
  (i, _t, l) => {
    poner(l, (i - 12) * 0.385, 1.66, 0.66);
    l.largo = 0.24;
  },
  (i, t, l) => {
    const q = Math.floor(i / 5),
      k = i % 5,
      sale = rebota(((((t % 7) + 7) % 7) - 1.15 - q * 0.16) / 0.55) * (1 - suave(((((t % 7) + 7) % 7) - 6.0) / 0.5)),
      g = ciclo(t, q * 0.16, 0.25);
    const [ax, ay, bx, by, n, j] = k < 2 ? [-0.44, 0.04, -0.13, -0.27, 2, k] : [-0.13, -0.27, 0.48, 0.4, 3, k - 2],
      m = (j + 0.5) / n,
      x = ax + (bx - ax) * m,
      y = ay + (by - ay) * m,
      giro = (1 - limite(sale)) * 2.4,
      s = Math.max(0.001, sale);
    poner(
      l,
      (q - 2) * 1.9 + x * s * Math.cos(giro),
      FILAS[q] * H * 0.79 * g + 0.74 + y * s + Math.sin(t * 1.7 + q) * 0.035,
      0.1 - x * s * Math.sin(giro),
      0,
      giro,
      Math.atan2(by - ay, bx - ax),
      s,
    );
    l.largo = (Math.hypot(bx - ax, by - ay) / n) * 1.16;
  },
  (i, _t, l) => {
    const f = Math.floor(i / 8),
      k = i % 8;
    poner(l, i > 23 ? 0 : (k - 3.5) * 1.16, i > 23 ? 1.98 : f * 1.98, 0.05, 0, 0, 0, i > 23 ? 0.001 : 1);
    l.largo = 1.1;
  },
  (i, _t, l) => {
    const z = i >= 12 ? 1 : 0,
      n = Math.floor((i % 12) / 6),
      k = i % 6;
    poner(l, i > 23 ? 0 : (z ? 2.42 : -2.42) + (k - 2.5) * 0.575, i > 23 ? 2 : n ? 6 * H + 0.06 : 3 * H, 0.62, 0, 0, 0, i > 23 ? 0.001 : 1);
    l.largo = 0.36;
  },
];

// el paquete: una caja de cantos redondeados
const caja = () => forrar(new RoundedBoxGeometry(1, 0.72, 0.86, 3, 0.028));

export interface Mando {
  position: () => number; // área que toca, de 0 a 3; en el móvil, con decimales mientras se desliza
  frame?: HTMLElement; // solo en ordenador: la caja de la formación; su base es el suelo
}

export async function diorama(root: HTMLElement, { position, frame }: Mando) {
  const lienzo = renew<HTMLCanvasElement>(root, '[data-canvas]');
  const siglas = [...root.querySelectorAll<HTMLElement>('[data-metric]')],
    datos = [...root.querySelectorAll<HTMLElement>('[data-detail]')],
    zonas = root.querySelector<HTMLElement>('[data-zones]')!,
    linea = root.querySelector<HTMLElement>('[data-mark="investment"]')!,
    minimo = root.querySelector<HTMLElement>('[data-mark="minimum"]')!,
    boton = renew<HTMLButtonElement>(root, ':scope > [data-pause]');
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const escena = new Scene(),
    raiz = new Group(),
    camara = new PerspectiveCamera(24, 1, 1, 60);
  escena.add(raiz);

  const tono = { value: new Color('#ff9900') },
    reflejo = { value: 0 },
    borde = { value: frame ? 4.7 : 1e3 }; // en ordenador, lo que sale por los lados se pierde en la oscuridad
  // Rama de pruebas: las cajas de siempre («actuales») y las nuevas, sobre el mismo escenario
  const vestido = async (nuevas: boolean) => {
    const [piel, relieve] = await (nuevas ? cargarCajaNueva() : cargarCarton()),
      material = new MeshStandardMaterial({ map: piel, roughnessMap: relieve, roughness: 1, bumpMap: relieve, bumpScale: nuevas ? 0.35 : 0.7, metalness: 0 });
    material.onBeforeCompile = (s) => {
      sombrear(s);
      if (nuevas) Object.assign(s, { vertexShader: cadaUnaSuFrente(s.vertexShader), fragmentShader: luzPropia(s.fragmentShader) });
    };
    material.customProgramCacheKey = () => (nuevas ? 'nuevas' : 'actuales');
    return { material, geometria: nuevas ? cajaNueva(PAQUETES) : caja() };
  };
  type Sombreador = Parameters<MeshStandardMaterial['onBeforeCompile']>[0];
  const sombrear = (s: Sombreador) => {
    s.uniforms.uTono = tono;
    s.uniforms.uReflejo = reflejo;
    s.uniforms.uBorde = borde;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vAlto; varying float vLado;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvec4 sitio = vec4(transformed, 1.); \n#ifdef USE_INSTANCING\nsitio = instanceMatrix * sitio;\n#endif\nvAlto = (modelMatrix * sitio).y; vLado = abs(sitio.x);',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying float vAlto; varying float vLado; uniform vec3 uTono; uniform float uReflejo; uniform float uBorde;',
      )
      .replace(
        '#include <map_fragment>',
        'if (uReflejo > .5 ? vAlto > 0. : vAlto < 0.) discard;\n#include <map_fragment>\nfloat cinta = texture2D(roughnessMap, vRoughnessMapUv).b; diffuseColor.rgb = mix(diffuseColor.rgb, uTono * (diffuseColor.r * 1.25), cinta);',
      )
      .replace(
        '#include <opaque_fragment>',
        'float canto = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += uTono * canto * .42 + uTono * cinta * .07;\n#include <opaque_fragment>',
      )
      .replace(
        '#include <dithering_fragment>',
        '#include <dithering_fragment>\nif (uReflejo > .5) gl_FragColor *= .42 * exp(vAlto * .8);\ngl_FragColor *= smoothstep(uBorde + 1.5, uBorde, vLado);',
      );
  };
  const cuales = () => root.dataset.cajas !== 'actuales';
  const primero = await vestido(cuales()),
    paquetes = new InstancedMesh(primero.geometria, primero.material, PAQUETES);
  paquetes.castShadow = paquetes.receiveShadow = true;
  paquetes.frustumCulled = false;
  raiz.add(paquetes);
  const colorear = () => {
    escena.environment = cuales() ? estudioDeCajas(renderer) : estudioDeLuz(renderer);
    escena.environmentIntensity = cuales() ? 0.3 : 0.2;
    for (let i = 0; i < PAQUETES; i++) {
      const b = 0.9 + azar(i, 5) * 0.16;
      paquetes.setColorAt(i, cuales() ? new Color(...matiz(i)) : new Color(b * (1 + azar(i, 6) * 0.04), b, b * (1 - azar(i, 7) * 0.05)));
    }
    paquetes.instanceColor!.needsUpdate = true;
  };
  colorear();
  root.addEventListener('cajas', async () => {
    const { material, geometria } = await vestido(cuales());
    Object.assign(paquetes, { material, geometry: geometria });
    colorear();
    await renderer.compileAsync(escena, camara);
    pedir();
  });

  const nucleo = new InstancedMesh(new BoxGeometry(1, 0.062, 0.062), new MeshBasicMaterial({ toneMapped: false }), LUCES);
  nucleo.frustumCulled = false;
  raiz.add(nucleo);
  // el halo de cada luz es su propia forma desenfocada: dos luces que se tocan suman una sola, sin nudos.
  // Lleva su propia opacidad: con opacidad cero, las pantallas de color ampliado (Mac, iPhone) no lo pintan fuera de los paquetes
  const medidas = new InstancedBufferAttribute(new Float32Array(LUCES * 2), 2),
    halo = new PlaneGeometry(1, 1);
  halo.setAttribute('aMedida', medidas);
  const brillo = new ShaderMaterial({
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTono: tono, uFuerza: { value: 1 }, uReflejo: reflejo },
    vertexShader:
      'attribute vec2 aMedida; varying vec2 vSitio; varying vec2 vMedida; varying float vAlto; void main(){ vAlto = (modelMatrix * instanceMatrix * vec4(position, 1.)).y; vMedida = aMedida; vSitio = position.xy * vec2(aMedida.x + 2.4, 2.4); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader:
      'uniform vec3 uTono; uniform float uFuerza; uniform float uReflejo; varying vec2 vSitio; varying vec2 vMedida; varying float vAlto; float caja(float x, float l, float s){ return .5 * (tanh((l * .5 - x) / s) + tanh((l * .5 + x) / s)); } void main(){ vec2 q = vSitio; float cerca = caja(q.x, vMedida.x, .11) * exp(-q.y * q.y / .012), lejos = caja(q.x, vMedida.x, .34) * exp(-q.y * q.y / .13); float g = mix(cerca * .62 + lejos * .34, lejos * .42 * exp(min(0., vAlto) * .34), uReflejo) * vMedida.y * uFuerza; gl_FragColor = vec4(uTono * g, min(1., g)); }',
  });
  const resplandor = new InstancedMesh(halo, brillo, LUCES);
  resplandor.frustumCulled = false;
  raiz.add(resplandor);

  const MOTAS = frame ? 220 : 70,
    [izquierda, derecha] = frame ? [-13, 6] : [-5.5, 5.5],
    motas = new BufferGeometry(),
    sitios = new Float32Array(MOTAS * 3),
    rasgos = new Float32Array(MOTAS * 2);
  for (let i = 0; i < MOTAS; i++) {
    sitios.set([izquierda + azar(i, 50) * (derecha - izquierda), azar(i, 51) * 7.6 + 0.1, azar(i, 52) * 6 - 2.4], i * 3);
    rasgos.set([1.1 + azar(i, 53) ** 3 * 2.6, azar(i, 54)], i * 2);
  }
  motas.setAttribute('position', new BufferAttribute(sitios, 3));
  motas.setAttribute('aRasgo', new BufferAttribute(rasgos, 2));
  const aire = new ShaderMaterial({
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTono: tono,
      uHora: { value: 0 },
      uFoco: { value: new Vector2(0, 8.6) }, // dónde está la lámpara
      uHacia: { value: new Vector2(0, -1) }, // hacia dónde mira
      uCono: { value: frame ? new Vector2(0.34, 0.05) : new Vector2(0.62, 0.1) },
      uPunto: { value: 1 },
      uSale: { value: 0 },
    },
    vertexShader:
      'attribute vec2 aRasgo; uniform float uHora; uniform vec2 uFoco; uniform vec2 uHacia; uniform vec2 uCono; uniform float uPunto; varying float vLuz; void main(){ vec3 p = position; float f = aRasgo.y * 6.283; p.x += sin(uHora * .21 + f) * .5 + sin(uHora * .5 + f * 3.) * .12; p.y = mod(p.y - uHora * (.05 + aRasgo.y * .09), 7.7) + .05; p.z += cos(uHora * .17 + f) * .4; vec2 d = p.xy - uFoco; float angulo = atan(abs(d.x * uHacia.y - d.y * uHacia.x), dot(d, uHacia)); vLuz = smoothstep(uCono.x, uCono.y, angulo) * smoothstep(0., 1.4, p.y) * (.55 + .45 * sin(uHora * 1.3 + f * 5.)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); gl_PointSize = aRasgo.x * uPunto * (26. / gl_Position.w); }',
    fragmentShader:
      'uniform vec3 uTono; uniform float uSale; varying float vLuz; void main(){ float d = length(gl_PointCoord - .5) * 2.; float g = smoothstep(1., .1, d) * vLuz * uSale * .85; gl_FragColor = vec4(mix(uTono, vec3(1.), .45) * g, g); }',
  });
  const polvo = new Points(motas, aire);
  polvo.frustumCulled = false;
  raiz.add(polvo);

  // luz principal arriba a la izquierda, contraluces del color de cada área y un punto que acompaña a las luces
  const foco = new DirectionalLight('#ffeacb', 2.7);
  foco.position.set(-6.5, 10, 6.4);
  foco.castShadow = true;
  foco.shadow.mapSize.setScalar(frame ? 2048 : 1024);
  foco.shadow.bias = -0.0006;
  foco.shadow.normalBias = 0.02;
  foco.shadow.radius = 5;
  Object.assign(foco.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: 2, far: 32 });
  foco.target.position.set(0, 2, 0);
  const contraA = new DirectionalLight('#fff', 2.6),
    contraB = new DirectionalLight('#fff', 2.0),
    punto = new PointLight('#fff', 3.2, 9, 1.6),
    cielo = new HemisphereLight('#dfe6ff', '#1a120a', 0.16);
  contraA.position.set(8, 5, -7);
  contraB.position.set(-8, 3, -6);
  raiz.add(foco, foco.target, contraA, contraB, punto, cielo);

  let ancho = 0,
    alto = 0,
    unidad = 1, // píxeles por unidad, a la altura de la formación
    centro = 0, // dónde cae la formación en el lienzo
    suelo = 0,
    lejania = 26,
    nivel = 0,
    media = 16,
    visible = false, // se ve lo bastante para que caigan los paquetes
    asoma = false, // se ve algo: lo que está a medias se termina
    pausado = false,
    tiempo = 2.4,
    entrada = 0,
    antes = 0,
    pedido = 0,
    avance = 0,
    giroY = 0,
    picado = 0,
    subida = 0,
    toqueX = 0,
    toque = 9;
  const lampara = { x: 0, y: 0, paso: 0 }, // solo en ordenador: la primera pestaña y lo que hay hasta la siguiente
    raton = { x: 0, y: 0, cerca: 0 }, // en el lienzo, de -1 a 1
    roce = { x: 0, y: 0, fuerza: 0 }; // en la escena
  const medir = () => {
    const c = lienzo.getBoundingClientRect();
    if (!c.width) return;
    ancho = c.width;
    alto = c.height;
    camara.aspect = ancho / alto;
    if (frame) {
      const f = frame.getBoundingClientRect(),
        [uno, dos] = [...root.querySelectorAll('[data-go]')].map((b) => b.getBoundingClientRect());
      unidad = f.width / LADO;
      centro = f.left - c.left + f.width / 2;
      suelo = f.bottom - c.top;
      lejania = 23;
      camara.fov = (Math.atan(alto / unidad / 2 / lejania) * 360) / Math.PI; // siempre a la misma distancia: cambia el objetivo, no la perspectiva
      Object.assign(lampara, { x: uno.left - c.left + uno.width / 2, y: uno.bottom - c.top, paso: dos.left - uno.left });
      // la cámara mira de frente a la formación aunque esté a un lado: se mueve el encuadre, no la cámara
      camara.setViewOffset(ancho, alto, ancho / 2 - centro, alto / 2 + MIRA * unidad - suelo, ancho, alto);
    } else {
      unidad = ancho / 10.4;
      centro = ancho / 2;
      lejania = 26 * Math.max(1, 0.92 / camara.aspect);
      camara.updateProjectionMatrix();
    }
    const nitidez = frame ? Math.min(2, Math.sqrt(3.2e6 / (ancho * alto))) * [1, 0.75, 0.55][nivel] : [2, 1.5, 1.1][nivel];
    renderer.setPixelRatio(Math.min(nitidez, devicePixelRatio || 1));
    renderer.setSize(ancho, alto, false);
    aire.uniforms.uPunto.value = (renderer.getPixelRatio() * unidad) / 37.5;
    pedir();
  };

  const vuelo = frame && stageFlight(formar, PAQUETES, TONOS, position()); // solo en ordenador
  const A = pose(),
    B = pose(),
    LA: Luz = { ...pose(), largo: 1 },
    LB: Luz = { ...pose(), largo: 1 },
    m = new Matrix4(),
    pos = new Vector3(),
    q = new Quaternion(),
    e = new Euler(),
    esc = new Vector3(),
    c1 = new Color(),
    blanco = new Color('#ffffff');
  const pintar = () => {
    const a = vuelo ? vuelo.now.way : limite(avance / 3) * 3,
      k = Math.min(2, Math.floor(a)),
      u = a - k,
      luz = vuelo ? vuelo.now.glow : 1;
    let mx = 0,
      my = 0,
      mz = 0;
    for (let i = 0; i < PAQUETES; i++) {
      if (vuelo) vuelo.place(i, A);
      else formar[k](i, tiempo, A);
      const p = A;
      if (!vuelo && u > 0.0005) {
        formar[k + 1](i, tiempo, B);
        const v = suave((u - azar(i, 9) * 0.4) / 0.6),
          arco = Math.sin(Math.PI * v),
          vx = Math.round(azar(i, 11) * 2 - 1) || 1,
          vy = Math.round(azar(i, 12) * 2 - 1);
        A.x += (B.x - A.x) * v;
        A.y += (B.y - A.y) * v + arco * (0.5 + azar(i, 13) * 2.4);
        A.z += (B.z - A.z) * v + arco * (1.2 + azar(i, 14) * 6.2);
        A.s += (B.s - A.s) * v;
        A.rx += (B.rx - A.rx) * v + TAU * v * vx;
        A.ry += (B.ry - A.ry) * v + TAU * v * vy;
        A.rz += (B.rz - A.rz) * v + arco * (azar(i, 15) - 0.5) * 1.4;
        if (A.y < 0.3 && arco > 0.02) A.y += (0.3 - A.y) * limite(arco * 6);
      }
      if (entrada < 1) {
        const r = limite((entrada * 2.3 - 0.02 - azar(i, 20) * 0.9) / 0.75);
        p.y += (1 - r * r) * 9;
        p.rx += (1 - frena(r)) * (azar(i, 21) - 0.5) * 5;
        p.rz += (1 - frena(r)) * (azar(i, 22) - 0.5) * 4;
      }
      if (toque < 1.4) {
        const d = Math.abs(p.x - toqueX),
          n = limite((toque - d * 0.045 - p.y * 0.02) / 0.62),
          sube = 4 * n * (1 - n) * Math.max(0, 1.15 - d * 0.13);
        p.y += sube * (0.25 + p.y * 0.16);
        p.rz += sube * (azar(i, 40) - 0.5) * 0.5;
      }
      if (roce.fuerza > 0.004) {
        const dx = p.x - roce.x,
          dy = p.y - roce.y,
          n = roce.fuerza * Math.exp(-(dx * dx + dy * dy) / 1.3);
        p.z += n * 0.85;
        p.ry += dx * n * 0.42;
        p.rx -= dy * n * 0.36;
      }
      m.compose(pos.set(p.x, p.y, p.z), q.setFromEuler(e.set(p.rx, p.ry, p.rz)), esc.setScalar(p.s));
      paquetes.setMatrixAt(i, m);
    }
    paquetes.instanceMatrix.needsUpdate = true;
    if (vuelo) {
      const [h, s, l] = vuelo.now.tone;
      c1.setHSL((((h % 360) + 360) % 360) / 360, s, l, SRGBColorSpace);
    } else mezclar(c1, a);
    tono.value.copy(c1);
    contraA.color.copy(c1);
    contraB.color.copy(c1);
    punto.color.copy(c1);
    contraA.intensity = 2.6 * (0.3 + 0.7 * luz);
    contraB.intensity = 2 * (0.3 + 0.7 * luz);
    punto.intensity = 3.2 * luz;
    foco.intensity = 2.7 * (0.55 + 0.45 * luz);
    (nucleo.material as MeshBasicMaterial).color.lerpColors(c1, blanco, 0.62);
    for (let i = 0; i < LUCES; i++) {
      if (vuelo) encender[vuelo.now.lightArea](i, vuelo.clock[vuelo.now.lightArea], LA);
      else encender[k](i, tiempo, LA);
      if (!vuelo && u > 0.0005) {
        encender[k + 1](i, tiempo, LB);
        const v = suave((u - azar(i, 30) * 0.3) / 0.7),
          arco = Math.sin(Math.PI * v);
        LA.x += (LB.x - LA.x) * v;
        LA.y += (LB.y - LA.y) * v + arco * (azar(i, 31) - 0.3) * 2.2;
        LA.z += (LB.z - LA.z) * v + arco * (1 + azar(i, 32) * 3);
        LA.rz += (LB.rz - LA.rz) * v + arco * (azar(i, 33) - 0.5) * 3;
        LA.ry += (LB.ry - LA.ry) * v;
        LA.s += (LB.s - LA.s) * v;
        LA.largo += (LB.largo - LA.largo) * v;
      }
      const s = LA.s * limite(entrada * 5 - 3.4 - i * 0.05) * (vuelo ? suave(vuelo.now.light * 1.5 - i * 0.02) : 1);
      q.setFromEuler(e.set(0, LA.ry, LA.rz));
      m.compose(pos.set(LA.x, LA.y, LA.z), q, esc.set(LA.largo * s, s, s));
      nucleo.setMatrixAt(i, m);
      m.compose(pos.set(LA.x, LA.y, LA.z + 0.05), q, esc.set((LA.largo + 2.4) * Math.max(0.001, s), 2.4 * Math.max(0.001, s), 1));
      resplandor.setMatrixAt(i, m);
      medidas.setXY(i, LA.largo, limite(s));
      mx += LA.x / LUCES;
      my += LA.y / LUCES;
      mz += LA.z / LUCES;
    }
    aire.uniforms.uHora.value = tiempo;
    aire.uniforms.uSale.value = suave(entrada * 1.4 - 0.4) * luz;
    // el foco está en la pestaña activa: al pasar de una a otra, las sombras giran
    if (frame) {
      const x = lampara.x + lampara.paso * a,
        dx = centro - x,
        dy = suelo - MIRA * unidad - lampara.y,
        d = Math.hypot(dx, dy);
      aire.uniforms.uFoco.value.set(-dx / unidad, (suelo - lampara.y) / unidad);
      aire.uniforms.uHacia.value.set(dx / d, -dy / d);
      foco.position.set((-dx / unidad) * 0.72, 10, 6.2);
      root.style.setProperty('--lamp', `${x.toFixed(1)}px`);
      root.style.setProperty('--tilt', `${(-Math.atan2(dx, dy)).toFixed(4)}rad`);
    } else {
      aire.uniforms.uFoco.value.x = (a - 1.5) * 2.44;
      foco.position.set(-7 + a * 4.7, 10, 6.2);
    }
    nucleo.instanceMatrix.needsUpdate = resplandor.instanceMatrix.needsUpdate = medidas.needsUpdate = true;
    punto.position.set(mx, my, mz + 1.6);

    // la cámara gira un poco con el dedo y baja al bajar la página
    const lejos = lejania + (vuelo ? 0 : Math.sin(Math.PI * u) * 1.6),
      az = (a - 1.5) * -0.1 + Math.sin(tiempo * 0.23) * 0.035 + giroY,
      el = 0.13 + subida * 0.14 + picado;
    camara.position.set(Math.sin(az) * Math.cos(el) * lejos, 2.35 + Math.sin(el) * lejos, Math.cos(az) * Math.cos(el) * lejos);
    camara.lookAt(0, MIRA, 0);

    renderer.clear();
    raiz.scale.y = -1;
    reflejo.value = 1;
    nucleo.visible = polvo.visible = false;
    renderer.render(escena, camara);
    renderer.clearDepth();
    raiz.scale.y = 1;
    reflejo.value = 0;
    nucleo.visible = polvo.visible = true;
    renderer.render(escena, camara);

    root.style.setProperty('--c', c1.getStyle());
    root.style.setProperty('--view', a.toFixed(4));
    // cuánto se ve de cada área: en el móvil depende del dedo; en ordenador, del vuelo
    const ve = (i: number, filo: number) => (vuelo ? vuelo.now.presence[i] : limite(1 - Math.abs(i - a) * filo));
    siglas.forEach((s, i) => {
      const sale = vuelo ? (1 - ve(i, 0)) * (i === vuelo.target ? vuelo.direction : -vuelo.direction) * 8 : (i - a) * 46;
      s.style.opacity = String(ve(i, 2.1));
      s.style.transform = `translate3d(${sale.toFixed(2)}%,0,0)`;
    });
    const clavar = (el: HTMLElement, x: number, y: number, z: number, ve: number) => {
      el.style.opacity = String(ve);
      if (ve) {
        pos.set(x, y, z).project(camara);
        el.style.transform = `translate3d(${(((pos.x + 1) / 2) * ancho).toFixed(1)}px,${(((1 - pos.y) / 2) * alto).toFixed(1)}px,0)`;
      }
    };
    clavar(linea, -4.72, 1.66, 0.66, ve(0, 4) * limite(entrada * 5 - 4));
    clavar(minimo, 0, 3 * H, 0.62, ve(3, 3) * limite(entrada * 5 - 4));
    datos.forEach((s, i) => {
      s.style.opacity = String(ve(i, 2.6));
    });
    zonas.style.opacity = String(ve(3, 3));
    if (frame) {
      root.style.setProperty('--on', luz.toFixed(3));
      [...zonas.children].forEach((zona, i) => clavar(zona as HTMLElement, i ? 2.42 : -2.42, -0.62, 0.45, 1));
    }
  };

  const cuadro = (ahora: number) => {
    pedido = 0;
    if (!lienzo.isConnected) return renderer.dispose(); // otra versión ha ocupado el sitio
    const entre = ahora - antes;
    antes = ahora;
    if (!ancho) return;
    const dt = Math.min(0.05, Math.max(0, entre / 1000 || 0)),
      marcha = visible && !pausado;
    if (entre < 400 && entrada === 1) {
      media += (entre - media) * 0.05;
      if (media > (frame ? [27, 40, 1e9] : [42, 60, 1e9])[nivel]) {
        nivel++;
        media = 16;
        medir();
      }
    }
    if (marcha) tiempo += dt;
    if (visible || (asoma && entrada > 0)) entrada = Math.min(1, entrada + dt / 2.1);
    // en ordenador, cada cambio es un vuelo entero; en el móvil, los paquetes pesan y siguen al dedo con inercia
    const meta = position(),
      falta = meta - avance,
      tope = dt * (1.25 + Math.abs(falta) * 0.95),
      mueve = falta * (1 - Math.exp(-dt * 7.5));
    if (vuelo) {
      vuelo.go(meta);
      vuelo.step(dt, marcha);
    } else avance = Math.abs(falta) < 0.0015 ? meta : avance + Math.min(tope, Math.max(-tope, mueve));
    const cambia = vuelo ? vuelo.flying : avance !== meta;
    toque += dt;
    const caja = lienzo.getBoundingClientRect();
    subida += (Math.min(1, Math.max(-1, (caja.top + caja.height / 2 - innerHeight / 2) / innerHeight)) - subida) * 0.12;
    if (frame) {
      giroY += (raton.x * -0.07 - giroY) * (1 - Math.exp(-dt * 3));
      picado += (raton.y * -0.045 - picado) * (1 - Math.exp(-dt * 3));
      // el rayo del ratón, donde corta el frente de los paquetes
      pos.set(raton.x, raton.y, 0.5).unproject(camara).sub(camara.position);
      const t = (0.4 - camara.position.z) / pos.z,
        k = 1 - Math.exp(-dt * 11);
      roce.x += (camara.position.x + pos.x * t - roce.x) * k;
      roce.y += (camara.position.y + pos.y * t - roce.y) * k;
      roce.fuerza += (raton.cerca - roce.fuerza) * (1 - Math.exp(-dt * 5));
    }
    pintar();
    if (marcha || (asoma && ((entrada > 0 && entrada < 1) || toque < 1.4 || cambia))) pedir();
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
  const umbral = frame ? 0.6 : 0.22; // en ordenador los paquetes están abajo: caen cuando ya se ve su sitio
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
  // tocar los paquetes los hace saltar, en onda desde el dedo
  root.addEventListener('click', (ev) => {
    const c = lienzo.getBoundingClientRect(),
      y = (ev.clientY - c.top) / c.height,
      x = (ev.clientX - c.left - centro) / unidad;
    if ((ev.target as HTMLElement).closest('a, button') || y < 0 || y > (frame ? 1 : 0.8) || Math.abs(x) > 5.6) return;
    toqueX = x;
    toque = 0;
    pedir();
  });
  // con ratón, la cámara lo acompaña y los paquetes que tiene cerca se asoman
  if (frame) {
    root.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      const c = lienzo.getBoundingClientRect();
      raton.x = ((ev.clientX - c.left) / ancho) * 2 - 1;
      raton.y = 1 - ((ev.clientY - c.top) / alto) * 2;
      raton.cerca = 1;
    });
    root.addEventListener('pointerleave', () => {
      raton.x = raton.y = raton.cerca = 0;
    });
  }
  pauseButton(boton, (pausa) => {
    pausado = pausa;
    antes = performance.now();
    pedir();
  });
  await renderer.compileAsync(escena, camara); // los programas se preparan antes del primer cuadro, sin tirón al bajar la página
  medir();
  root.classList.add('is-live');
}
