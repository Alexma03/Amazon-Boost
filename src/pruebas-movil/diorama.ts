// El diagnóstico en 3D: un escenario con 36 paquetes y 25 luces, siempre los mismos, que se recolocan al deslizar.
// Ventas (1+2+…+8), pedidos (5 pilas), catálogo (9 productos de 4 variantes) y stock (FBA y FBM, 18 y 18) suman 36.
import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, Color, DirectionalLight, Euler, Group, HemisphereLight, InstancedMesh,
  Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight,
  InstancedBufferAttribute, Quaternion, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const PAQUETES = 36, LUCES = 25, H = .735, TAU = Math.PI * 2;
const limite = (n: number) => Math.min(1, Math.max(0, n));
const suave = (n: number) => { const t = limite(n); return t * t * t * (t * (6 * t - 15) + 10); };
const frena = (n: number) => 1 - (1 - limite(n)) ** 3;
const rebota = (n: number) => { const t = limite(n), c = 1.70158 * 1.05; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
// el color pasa de un área a otra dando la vuelta por el círculo, así nunca se apaga a medio camino
const TONOS = [[36, 1, .5], [78, 1, .62], [219, 1, .735], [365, 1, .69]];
const mezclar = (c: Color, a: number) => { const k = Math.min(2, Math.floor(a)), t = suave((a - k - .15) / .7), [x, y] = [TONOS[k], TONOS[k + 1]], v = (j: number) => x[j] + (y[j] - x[j]) * t; return c.setHSL((v(0) % 360) / 360, v(1), v(2), SRGBColorSpace); };
const azar = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return v - Math.floor(v); };

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number };
const pose = (): Pose => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 });
const poner = (p: Pose, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) => { p.x = x; p.y = y; p.z = z; p.rx = rx; p.ry = ry; p.rz = rz; p.s = s; };

/* ---------- Las cuatro formaciones ---------- */
const barras: [number, number][] = []; for (let c = 0; c < 8; c++) for (let f = 0; f <= c; f++) barras.push([c, f]);
const FILAS = [1, 2, 3, 5, 7], pilas: [number, number, number][] = []; FILAS.forEach((n, p) => { for (let f = 0; f < n; f++) pilas.push([p, f, -1], [p, f, 1]); });

// Las barras crecen, se quedan arriba y vuelven a empezar, como en el dibujo de siempre
const ciclo = (t: number, retraso: number, minimo: number, dura = 7) => { const p = ((t % dura) + dura) % dura; return minimo + (1 - minimo) * (rebota((p - .25 - retraso) / 1.5) - suave((p - dura + .95 + retraso * .25) / .85)); };

const formar: ((i: number, t: number, p: Pose) => void)[] = [
  (i, t, p) => { // ventas: ocho barras
    const [c, f] = barras[i], g = ciclo(t, c * .09, .34);
    poner(p, (c - 3.5) * 1.12 + (azar(i) - .5) * .05, (f + .5) * H - (1 - g) * (c + 1) * H, (azar(i, 1) - .5) * .08, 0, (azar(i, 2) - .5) * .09);
  },
  (i, t, p) => { // pedidos: cinco pilas de dos en dos
    const [q, f, l] = pilas[i], s = .79, g = ciclo(t, q * .16, .25);
    poner(p, (q - 2) * 1.9 + l * .415 + (azar(i) - .5) * .03, ((f + .5) - (1 - g) * FILAS[q]) * H * s, (azar(i, 1) - .5) * .06, 0, (azar(i, 2) - .5) * .08, 0, s);
  },
  (i, t, p) => { // catálogo: nueve productos que se abren en sus cuatro variantes y giran
    const n = i >> 2, v = i & 3, col = n % 3, fila = Math.floor(n / 3), s = .76, fase = ((t - n * .34) % 7 + 7) % 7, abre = Math.sin(Math.PI * limite(fase / 2.6)), giro = TAU * suave(fase / 2.6);
    const lx = (v & 1 ? 1 : -1) * (.395 + abre * .17), ly = (v >> 1) * (H * s + abre * .16), c = Math.cos(giro), d = Math.sin(giro);
    poner(p, (col - 1) * 3.02 + lx * c, fila * 1.98 + .5 * H * s + ly + abre * .1 + .03, -lx * d, 0, giro, 0, s * (1 - abre * .06));
  },
  (i, t, p) => { // stock: dos zonas; por abajo sale y por arriba llega
    const zona = Math.floor(i / 18), r = i % 18, c = r % 3, f = Math.floor(r / 3), q = ((f - t * .36 - zona * 2.6) % 6 + 6) % 6, cae = q > 5 ? (q - 5) : 0, llega = Math.max(0, cae - .28 - c * .13) / .5;
    poner(p, (zona ? 2.42 : -2.42) + (c - 1) * 1.05 + (azar(i) - .5) * .03, (q - .5) * H + llega ** 2 * 5.2, (azar(i, 1) - .5) * .07, 0, (azar(i, 2) - .5) * .08 + llega * .5, llega * (azar(i, 3) - .5) * .7);
  },
];

// Las luces: la línea de inversión, cinco vistos buenos, tres baldas y dos niveles por zona de stock
type Luz = Pose & { largo: number };
const encender: ((i: number, t: number, l: Luz) => void)[] = [
  (i, _t, l) => { poner(l, (i - 12) * .385, 1.66, .66); l.largo = .24; },
  (i, t, l) => {
    const q = Math.floor(i / 5), k = i % 5, sale = rebota((((t % 7) + 7) % 7 - 1.15 - q * .16) / .55) * (1 - suave((((t % 7) + 7) % 7 - 6.0) / .5)), g = ciclo(t, q * .16, .25);
    const [ax, ay, bx, by, n, j] = k < 2 ? [-.44, .04, -.13, -.27, 2, k] : [-.13, -.27, .48, .4, 3, k - 2], m = (j + .5) / n, x = ax + (bx - ax) * m, y = ay + (by - ay) * m, giro = (1 - limite(sale)) * 2.4, s = Math.max(.001, sale);
    poner(l, (q - 2) * 1.9 + x * s * Math.cos(giro), FILAS[q] * H * .79 * g + .74 + y * s + Math.sin(t * 1.7 + q) * .035, .1 - x * s * Math.sin(giro), 0, giro, Math.atan2(by - ay, bx - ax), s);
    l.largo = Math.hypot(bx - ax, by - ay) / n * 1.16;
  },
  (i, _t, l) => { const f = Math.floor(i / 8), k = i % 8; poner(l, i > 23 ? 0 : (k - 3.5) * 1.16, i > 23 ? 1.98 : f * 1.98, .05, 0, 0, 0, i > 23 ? .001 : 1); l.largo = 1.1; },
  (i, _t, l) => { const z = i >= 12 ? 1 : 0, n = Math.floor((i % 12) / 6), k = i % 6; poner(l, i > 23 ? 0 : (z ? 2.42 : -2.42) + (k - 2.5) * .62, i > 23 ? 2 : n ? 3.72 : 1.32, .62, 0, 0, 0, i > 23 ? .001 : 1); l.largo = .36; },
];

/* ---------- El paquete: caja de cantos redondeados con cada cara en su hueco del atlas ---------- */
function caja() {
  const g = new RoundedBoxGeometry(1, .72, .86, 3, .028), uv = g.attributes.uv, n = uv.count / 6;
  const hueco = [[0, 0], [1, 0], [2, 1], [2, 0], [0, 1], [1, 1]]; // orden de caras: derecha, izquierda, tapa, base, frente, espalda
  for (let cara = 0; cara < 6; cara++) for (let k = 0; k < n; k++) {
    const q = cara * n + k, [cx, cy] = hueco[cara]; uv.setXY(q, (cx + .004 + Math.min(1, Math.max(0, uv.getX(q))) * .992) / 3, (cy + .004 + Math.min(1, Math.max(0, uv.getY(q))) * .992) / 2);
  }
  return g;
}

export async function diorama(root: HTMLElement) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-lienzo]')!, pista = root.querySelector<HTMLElement>('[data-pista]')!, paneles = [...pista.querySelectorAll<HTMLElement>('[data-panel]')];
  const siglas = [...root.querySelectorAll<HTMLElement>('[data-sigla]')], datos = [...root.querySelectorAll<HTMLElement>('[data-dato]')], zonas = root.querySelector<HTMLElement>('[data-zonas]')!, linea = root.querySelector<HTMLElement>('[data-linea]')!, boton = root.querySelector<HTMLButtonElement>('[data-pausa-3d]')!;
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.06; renderer.autoClear = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;

  const cargar = new TextureLoader(), foto = async (ruta: string, color: boolean) => { const x = await cargar.loadAsync(ruta); if (color) x.colorSpace = SRGBColorSpace; x.anisotropy = 8; return x; };
  const [piel, relieve] = await Promise.all([foto('/images/diagnostico/paquete.webp', true), foto('/images/diagnostico/paquete-relieve.webp', false)]);

  const escena = new Scene(), raiz = new Group(), camara = new PerspectiveCamera(24, 1, 1, 60); escena.add(raiz);
  // un estudio pequeño para los brillos: una ventana de luz arriba y dos tiras a los lados
  const estudio = new Scene(), tira = (w: number, h: number, x: number, y: number, z: number, f: number) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(f, f, f) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m); };
  tira(9, 5, 0, 9, 4, 5); tira(2, 8, -9, 2, 2, 4); tira(2, 8, 9, 2, 0, 2.4); tira(12, 2, 0, 1, 11, .5);
  escena.environment = new PMREMGenerator(renderer).fromScene(estudio, .03).texture; escena.environmentIntensity = .2;

  const tono = { value: new Color('#ff9900') }, reflejo = { value: 0 };
  const material = new MeshStandardMaterial({ map: piel, roughnessMap: relieve, roughness: 1, bumpMap: relieve, bumpScale: .7, metalness: 0 });
  material.onBeforeCompile = (s) => {
    s.uniforms.uTono = tono; s.uniforms.uReflejo = reflejo;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAlto;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 sitio = vec4(transformed, 1.); \n#ifdef USE_INSTANCING\nsitio = instanceMatrix * sitio;\n#endif\nvAlto = (modelMatrix * sitio).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAlto; uniform vec3 uTono; uniform float uReflejo;')
      .replace('#include <map_fragment>', 'if (uReflejo > .5 ? vAlto > 0. : vAlto < 0.) discard;\n#include <map_fragment>\nfloat cinta = texture2D(roughnessMap, vRoughnessMapUv).b; diffuseColor.rgb = mix(diffuseColor.rgb, uTono * (diffuseColor.r * 1.25), cinta);')
      .replace('#include <opaque_fragment>', 'float canto = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += uTono * canto * .42 + uTono * cinta * .07;\n#include <opaque_fragment>')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (uReflejo > .5) gl_FragColor *= .42 * exp(vAlto * .8);');
  };
  const paquetes = new InstancedMesh(caja(), material, PAQUETES); paquetes.castShadow = paquetes.receiveShadow = true; paquetes.frustumCulled = false; raiz.add(paquetes);
  for (let i = 0; i < PAQUETES; i++) { const b = .9 + azar(i, 5) * .16; paquetes.setColorAt(i, new Color(b * (1 + azar(i, 6) * .04), b, b * (1 - azar(i, 7) * .05))); }

  const nucleo = new InstancedMesh(new BoxGeometry(1, .062, .062), new MeshBasicMaterial({ toneMapped: false }), LUCES); nucleo.frustumCulled = false; raiz.add(nucleo);
  // el halo de cada luz es su propia forma desenfocada: dos luces que se tocan suman una sola, sin nudos
  const medidas = new InstancedBufferAttribute(new Float32Array(LUCES * 2), 2), halo = new PlaneGeometry(1, 1); halo.setAttribute('aMedida', medidas);
  const brillo = new ShaderMaterial({
    transparent: true, premultipliedAlpha: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTono: tono, uFuerza: { value: 1 } },
    vertexShader: 'attribute vec2 aMedida; varying vec2 vSitio; varying vec2 vMedida; void main(){ vMedida = aMedida; vSitio = position.xy * vec2(aMedida.x + 2.4, 2.4); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 uTono; uniform float uFuerza; varying vec2 vSitio; varying vec2 vMedida; float caja(float x, float l, float s){ return .5 * (tanh((l * .5 - x) / s) + tanh((l * .5 + x) / s)); } void main(){ vec2 q = vSitio; float cerca = caja(q.x, vMedida.x, .11) * exp(-q.y * q.y / .012), lejos = caja(q.x, vMedida.x, .34) * exp(-q.y * q.y / .13); float g = (cerca * .62 + lejos * .34) * vMedida.y * uFuerza; gl_FragColor = vec4(uTono * g, 0.); }',
  });
  const resplandor = new InstancedMesh(halo, brillo, LUCES); resplandor.frustumCulled = false; raiz.add(resplandor);

  // luz principal arriba a la izquierda, contraluces del color de cada área y un punto que acompaña a las luces
  const foco = new DirectionalLight('#ffeacb', 2.7); foco.position.set(-6.5, 10, 6.4); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.bias = -.0006; foco.shadow.normalBias = .02; foco.shadow.radius = 5;
  Object.assign(foco.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: 2, far: 32 }); foco.target.position.set(0, 2, 0);
  const contraA = new DirectionalLight('#fff', 2.6), contraB = new DirectionalLight('#fff', 2.0), punto = new PointLight('#fff', 3.2, 9, 1.6), cielo = new HemisphereLight('#dfe6ff', '#1a120a', .16);
  contraA.position.set(8, 5, -7); contraB.position.set(-8, 3, -6); raiz.add(foco, foco.target, contraA, contraB, punto, cielo);

  let ancho = 0, alto = 0, paso = 1, nivel = 0, media = 16, visible = false, pausado = false, tiempo = 0, entrada = 0, antes = 0, pedido = 0, avance = 0, giroY = 0, subida = 0, congelado = false;
  const medir = () => {
    const c = lienzo.getBoundingClientRect(); if (!c.width) return;
    ancho = c.width; alto = c.height; paso = paneles[1].offsetLeft - paneles[0].offsetLeft || 1;
    renderer.setPixelRatio(Math.min([2, 1.5, 1.1][nivel], devicePixelRatio || 1)); renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto; camara.updateProjectionMatrix(); pedir();
  };

  const A = pose(), B = pose(), LA: Luz = { ...pose(), largo: 1 }, LB: Luz = { ...pose(), largo: 1 }, m = new Matrix4(), pos = new Vector3(), q = new Quaternion(), e = new Euler(), esc = new Vector3(), c1 = new Color(), c2 = new Color(), blanco = new Color('#ffffff');
  const pintar = () => {
    const a = limite(avance / 3) * 3, k = Math.min(2, Math.floor(a)), u = a - k; let mx = 0, my = 0, mz = 0;
    for (let i = 0; i < PAQUETES; i++) {
      formar[k](i, tiempo, A); let p = A;
      if (u > .0005) {
        formar[k + 1](i, tiempo, B);
        const v = suave((u - azar(i, 9) * .4) / .6), arco = Math.sin(Math.PI * v), vx = Math.round(azar(i, 11) * 2 - 1) || 1, vy = Math.round(azar(i, 12) * 2 - 1);
        p = A; A.x += (B.x - A.x) * v; A.y += (B.y - A.y) * v + arco * (.5 + azar(i, 13) * 2.4); A.z += (B.z - A.z) * v + arco * (1.2 + azar(i, 14) * 6.2); A.s += (B.s - A.s) * v;
        A.rx += (B.rx - A.rx) * v + TAU * v * vx; A.ry += (B.ry - A.ry) * v + TAU * v * vy; A.rz += (B.rz - A.rz) * v + arco * (azar(i, 15) - .5) * 1.4;
        if (A.y < .3 && arco > .02) A.y += (.3 - A.y) * limite(arco * 6);
      }
      if (entrada < 1) { const r = limite((entrada * 2.3 - .2 - azar(i, 20) * .9) / .75); p.y += (1 - r * r) * 9; p.rx += (1 - frena(r)) * (azar(i, 21) - .5) * 5; p.rz += (1 - frena(r)) * (azar(i, 22) - .5) * 4; }
      m.compose(pos.set(p.x, p.y, p.z), q.setFromEuler(e.set(p.rx, p.ry, p.rz)), esc.setScalar(p.s)); paquetes.setMatrixAt(i, m);
    }
    paquetes.instanceMatrix.needsUpdate = true;
    mezclar(c1, a); tono.value.copy(c1); contraA.color.copy(c1); contraB.color.copy(c1); punto.color.copy(c1);
    (nucleo.material as MeshBasicMaterial).color.lerpColors(c1, blanco, .62);
    for (let i = 0; i < LUCES; i++) {
      encender[k](i, tiempo, LA);
      if (u > .0005) { encender[k + 1](i, tiempo, LB); const v = suave((u - azar(i, 30) * .3) / .7), arco = Math.sin(Math.PI * v); LA.x += (LB.x - LA.x) * v; LA.y += (LB.y - LA.y) * v + arco * (azar(i, 31) - .3) * 2.2; LA.z += (LB.z - LA.z) * v + arco * (1 + azar(i, 32) * 3); LA.rz += (LB.rz - LA.rz) * v + arco * (azar(i, 33) - .5) * 3; LA.ry += (LB.ry - LA.ry) * v; LA.s += (LB.s - LA.s) * v; LA.largo += (LB.largo - LA.largo) * v; }
      const s = LA.s * limite(entrada * 5 - 3.4 - i * .05); q.setFromEuler(e.set(0, LA.ry, LA.rz));
      m.compose(pos.set(LA.x, LA.y, LA.z), q, esc.set(LA.largo * s, s, s)); nucleo.setMatrixAt(i, m);
      m.compose(pos.set(LA.x, LA.y, LA.z + .05), q, esc.set((LA.largo + 2.4) * Math.max(.001, s), 2.4 * Math.max(.001, s), 1)); resplandor.setMatrixAt(i, m); medidas.setXY(i, LA.largo, limite(s)); mx += LA.x / LUCES; my += LA.y / LUCES; mz += LA.z / LUCES;
    }
    foco.position.set(-7 + a * 4.7, 10, 6.2); // el foco está en la pestaña activa: al deslizar, las sombras giran
    nucleo.instanceMatrix.needsUpdate = resplandor.instanceMatrix.needsUpdate = medidas.needsUpdate = true; punto.position.set(mx, my, mz + 1.6);

    // la cámara gira un poco con el dedo y baja al bajar la página
    const lejos = 26 * Math.max(1, .92 / camara.aspect) + Math.sin(Math.PI * u) * 1.6, az = (a - 1.5) * -.10 + Math.sin(tiempo * .23) * .035 + giroY, el = .13 + subida * .14;
    camara.position.set(Math.sin(az) * Math.cos(el) * lejos, 2.35 + Math.sin(el) * lejos, Math.cos(az) * Math.cos(el) * lejos); camara.lookAt(0, 2.12, 0);

    renderer.clear();
    const luz = (nucleo.material as MeshBasicMaterial).color; c2.copy(luz);
    raiz.scale.y = -1; reflejo.value = 1; luz.multiplyScalar(.22); brillo.uniforms.uFuerza.value = .2; renderer.render(escena, camara); renderer.clearDepth();
    raiz.scale.y = 1; reflejo.value = 0; luz.copy(c2); brillo.uniforms.uFuerza.value = 1; renderer.render(escena, camara);

    root.style.setProperty('--c', c1.getStyle());
    siglas.forEach((s, i) => { const d = i - a; s.style.opacity = String(limite(1 - Math.abs(d) * 2.1)); s.style.transform = `translate3d(${(d * 46).toFixed(2)}%,0,0)`; });
    datos.forEach((s, i) => { s.style.opacity = String(limite(1 - Math.abs(i - a) * 2.6)); }); zonas.style.opacity = String(limite(1 - (3 - a) * 3)); linea.style.opacity = String(limite(1 - a * 4) * limite(entrada * 5 - 4));
  };

  const cuadro = (ahora: number) => {
    pedido = 0; const entre = ahora - antes; antes = ahora; if (!ancho) return;
    const dt = Math.min(.05, entre / 1000 || 0), marcha = visible && !pausado;
    if (entre < 400 && entrada === 1 && !congelado) { media += (entre - media) * .05; if (media > [42, 60, 1e9][nivel]) { nivel++; media = 16; medir(); } }
    if (marcha && !congelado) tiempo += dt;
    if (visible) entrada = Math.min(1, entrada + dt / 2.1);
    avance = pista.scrollLeft / paso; const caja = lienzo.getBoundingClientRect(); subida += (Math.min(1, Math.max(-1, (caja.top + caja.height / 2 - innerHeight / 2) / innerHeight)) - subida) * .12;
    pintar(); if ((marcha || entrada < 1) && !congelado) pedir();
  };
  function pedir() { pedido ||= requestAnimationFrame(cuadro); }

  new ResizeObserver(medir).observe(lienzo); pista.addEventListener('scroll', pedir, { passive: true }); addEventListener('scroll', () => { if (visible) pedir(); }, { passive: true });
  new IntersectionObserver(([v]) => { visible = v.isIntersecting; antes = performance.now(); if (visible) pedir(); }, { threshold: .22 }).observe(lienzo);
  boton.addEventListener('click', () => { pausado = !pausado; boton.setAttribute('aria-pressed', String(pausado)); boton.setAttribute('aria-label', pausado ? 'Reanudar animación' : 'Pausar animación'); antes = performance.now(); pedir(); });
  root.addEventListener('congelar', (ev) => { const d = (ev as CustomEvent<{ t: number; entrada?: number }>).detail; congelado = true; tiempo = d.t; entrada = d.entrada ?? 1; visible = true; avance = pista.scrollLeft / paso; pintar(); }); // solo para las capturas de prueba
  medir(); root.classList.add('is-3d');
}
