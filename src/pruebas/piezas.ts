// Las piezas: cada verbo está partido en veintitantos trozos repartidos en profundidad. Desde un punto exacto encajan y se leen como si
// estuvieran impresos; en cuanto la cámara se mueve, se ve que eran piezas sueltas. Al cambiar de servicio vuelan y forman el siguiente.
import { BufferGeometry, Color, DirectionalLight, Euler, Float32BufferAttribute, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Scene, ShadowMaterial, ShapeUtils, SRGBColorSpace, Vector2, Vector3, VSMShadowMap, WebGLRenderer } from 'three';
import { pauseButton } from '../lib/pause-button';
import { azar, bucle, limite, muySuave, raton, suave } from './gl';
import { mando } from './mando';
import DATOS from './piezas.json';

const D = 12, OJO = 2.35, FONDO = 0.05; // distancia y altura del punto exacto; grosor de las piezas, como parte de la distancia
type Pieza = { malla: Mesh; centro: Vector3; giro: Euler; medio: Vector3 };

export async function piezas(root: HTMLElement, { wide, quiet }: { wide: boolean; quiet: boolean }) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 0.92; renderer.shadowMap.enabled = true; renderer.shadowMap.type = VSMShadowMap;
  const escena = new Scene(), camara = new PerspectiveCamera(40, 1, 1, 60), r = raton(root, lienzo);
  // un estudio claro para los brillos de la laca y de los cantos
  const estudio = new Scene(); estudio.background = new Color(0.62, 0.62, 0.6); for (const [w, h, x, y, z, f] of [[9, 5, -3, 9, 5, 9], [3, 9, -9, 3, 4, 5], [2, 8, 9, 3, 2, 3]]) { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(f, f, f) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m); }
  escena.environment = new PMREMGenerator(renderer).fromScene(estudio, 0.03).texture; escena.environmentIntensity = 0.55;
  const cara = new MeshStandardMaterial({ color: '#050505', roughness: 0.42, envMapIntensity: 0.42 }), canto = new MeshStandardMaterial({ color: '#ff9400', roughness: 0.62, emissive: '#ff9000', emissiveIntensity: 0.06, envMapIntensity: 0.28 });
  const sol = new DirectionalLight('#fff6e8', 2.05); sol.position.set(-5.5, 13, 7); sol.castShadow = true; sol.shadow.mapSize.setScalar(wide ? 2048 : 1024); sol.shadow.radius = 13; sol.shadow.blurSamples = 20; sol.shadow.bias = -0.0004; Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 12, bottom: -9, near: 2, far: 34 });
  const contra = new DirectionalLight('#ffffff', 1.2); contra.position.set(8, 3, 6); escena.add(sol, contra, new HemisphereLight('#ffffff', '#e9e2cf', 0.75));
  const suelo = new Mesh(new PlaneGeometry(44, 17).rotateX(-Math.PI / 2).translate(0, 0, 1.5), new ShadowMaterial({ color: '#1a1508', opacity: 0.24 })); suelo.receiveShadow = true; escena.add(suelo);

  let ancho = 0, alto = 0, nivel = 0, media = 12, em = 1, base = 0; const verbos: (Pieza[] | undefined)[] = [], grupos = DATOS.map(() => { const g = new Group(); g.visible = false; escena.add(g); return g; });
  const ojo = new Vector3(0, OJO, D);
  // cada trozo se estira a lo largo de los rayos que salen del ojo: desde ahí solo se ve su cara de delante
  const construye = (k: number) => {
    const dato = DATOS[k], g = grupos[k]; g.children.forEach((m) => (m as Mesh).geometry.dispose()); g.clear();
    const e = Math.min(em, (anchoVista * (wide ? 0.84 : 0.92)) / (dato.w / 1000)), pone = (x: number, y: number, s: number) => new Vector3((x / 1000) * e, base + (y / 1000) * e, 0).sub(ojo).multiplyScalar(s).add(ojo);
    verbos[k] = dato.p.map((anillos, i) => {
      const s = 0.74 + azar(i * 3 + k * 11, 3) * 0.52, A = anillos.map((a) => { const o: Vector2[] = []; for (let j = 0; j < a.length; j += 2) o.push(new Vector2(a[j], a[j + 1])); return o; });
      if (ShapeUtils.isClockWise(A[0])) A[0].reverse(); A.slice(1).forEach((h) => { if (!ShapeUtils.isClockWise(h)) h.reverse(); });
      const T = ShapeUtils.triangulateShape(A[0], A.slice(1)), P = A.flat(), pos: number[] = [], nor: number[] = [], tri = (a: Vector3, b: Vector3, c: Vector3) => { const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); for (const q of [a, b, c]) { pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); } };
      const F = P.map((q) => pone(q.x, q.y, s)), B = P.map((q) => pone(q.x, q.y, s * (1 + FONDO)));
      for (const [a, b, c] of T) tri(F[a], F[b], F[c]); const caras = pos.length / 3; for (const [a, b, c] of T) tri(B[c], B[b], B[a]);
      let desde = 0; for (const a of A) { for (let j = 0; j < a.length; j++) { const x = desde + j, y = desde + ((j + 1) % a.length); tri(F[x], B[x], B[y]); tri(F[x], B[y], F[y]); } desde += a.length; }
      const geo = new BufferGeometry(), centro = new Vector3(); for (let j = 0; j < caras; j++) centro.add(new Vector3(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2])); centro.divideScalar(caras);
      for (let j = 0; j < pos.length; j += 3) { pos[j] -= centro.x; pos[j + 1] -= centro.y; pos[j + 2] -= centro.z; }
      geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new Float32BufferAttribute(nor, 3)); geo.addGroup(0, caras, 0); geo.addGroup(caras, pos.length / 3 - caras, 1);
      const malla = new Mesh(geo, [cara, canto]); malla.castShadow = malla.receiveShadow = true; malla.position.copy(centro); g.add(malla);
      const v = (q: number) => azar(i, 20 + q) * 2 - 1; return { malla, centro, giro: new Euler(v(1) * 3.4, v(2) * 3.4, v(3) * 2.4), medio: new Vector3(centro.x * 0.55 + v(4) * 2.6, OJO - 0.1 + v(5) * 1.9, v(6) * 2.1 - 0.4) };
    });
  };
  let anchoVista = 16;
  const mide = () => {
    const c = lienzo.getBoundingClientRect(); if (!c.width) return; ancho = c.width; alto = c.height;
    const altoVista = wide ? 8.7 : 11.2; anchoVista = (altoVista * ancho) / alto; camara.fov = (2 * Math.atan(altoVista / 2 / D) * 180) / Math.PI; camara.aspect = ancho / alto;
    // el horizonte queda alto y el objetivo se descentra, para no torcer las verticales
    camara.setViewOffset(ancho, alto, 0, ((OJO - (wide ? 1.72 : 2.2)) / altoVista) * alto, ancho, alto);
    em = wide ? 4.1 : 4.6; base = wide ? 0.95 : 1.3; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, wide ? 2 : 2.5) * [1, 0.75, 0.55][nivel]); renderer.setSize(ancho, alto, false); DATOS.forEach((_, k) => { if (verbos[k] || k === de || k === a) construye(k); }); pedir();
  };
  let de = 0, a = 0, t = 1, sentido = 1, hora = 0, calma = 0, pausado = false; const DURA = 1.75;
  const m = mando(root, { cada: 8, avisar(k, s, desde) { if (t < 1 && t < 0.5) { /* sigue desde la que se estaba yendo */ } else de = desde; if (de === k) de = desde; a = k; sentido = s; t = 0; calma = 0; if (!verbos[k]) construye(k); pedir(); } });
  const q = new Quaternion(), q0 = new Quaternion(), e = new Euler(), p = new Vector3();
  const coloca = (k: number, u: number, sale: boolean) => {
    // u: 0 en su sitio, 1 en pleno vuelo
    const lista = verbos[k]!, n = lista.length; grupos[k].visible = u < 0.999;
    lista.forEach((x, i) => { const v = limite((u - azar(i, 40) * 0.24) / 0.76), w = sale ? v * v * (2.2 - 1.2 * v) : suave(v), medio = lista[i % n].medio; p.copy(x.centro).lerp(medio, w); p.y += Math.sin(Math.PI * w) * 0.35; x.malla.position.copy(p); e.set(x.giro.x * w * (sale ? 1 : -1), x.giro.y * w * (sale ? 1 : -1), x.giro.z * w); q.setFromEuler(e); x.malla.quaternion.slerpQuaternions(q0, q, 1); x.malla.scale.setScalar(Math.max(0.0001, w < 0.86 ? 1 - 0.42 * suave((w - 0.25) / 0.61) : 0.58 * (1 - suave((w - 0.86) / 0.14)))); });
  };
  const pedir = bucle(lienzo, (dt, { visible, ms }) => {
    if (!ancho) return false; if (ms < 250) { media += (ms - media) * 0.05; if (media > [27, 40, 1e9][nivel]) { nivel++; media = 12; mide(); } }
    const marcha = visible && !pausado; if (marcha) { m.pasa(quiet ? 0 : dt); hora += dt; calma += dt; }
    if (t < 1) { t = Math.min(1, t + dt / (quiet ? 0.01 : DURA)); if (t === 1) { grupos[de].visible = de === a; de = a; } }
    const sigue = r.sigue(dt, 3.2), vuela = t < 1; if (vuela) { coloca(de, limite(t / 0.60), true); coloca(a, 1 - limite((t - 0.34) / 0.66), false); } else coloca(a, 0, false);
    // la cámara da la vuelta: sale por un lado con el verbo viejo y llega por el otro con el nuevo
    const orbita = vuela ? sentido * (t < 0.47 ? muySuave(t / 0.47 / 2) * 2 : -(1 - muySuave(((t - 0.47) / 0.53) / 2 + 0.5)) * 2) * 0.80 : 0;
    // casi todo el rato el verbo está entero; cada tanto la cámara se aparta, se ve que eran piezas, y vuelve
    const c = (calma % 8) - 2.4, respira = quiet || c < 0 || c > 3.4 ? 0 : Math.sin((Math.PI * c) / 3.4) ** 2 * (wide ? 0.125 : 0.075) * (Math.floor(calma / 8) % 2 ? -1 : 1) * (1 - r.cerca), hueco = (v: number) => Math.sign(v) * Math.max(0, Math.abs(v) - 0.14) * 1.16;
    const az = orbita + (wide ? hueco(r.x) * 0.26 : 0) * (vuela ? 0.3 : 1) + respira, el = wide ? hueco(r.y) * 0.10 : 0, foco = new Vector3(0, OJO, 0);
    camara.position.set(Math.sin(az) * Math.cos(el) * D, OJO + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D); camara.lookAt(foco); suelo.position.y = wide ? -0.62 : -0.7;
    renderer.render(escena, camara);
    return !quiet ? marcha || sigue || vuela : vuela;
  });
  new ResizeObserver(mide).observe(lienzo); mide(); construye(0); grupos[0].visible = true;
  await renderer.compileAsync(escena, camara); setTimeout(() => { let k = 1; const una = () => { if (k < DATOS.length) { if (!verbos[k]) construye(k); k++; setTimeout(una, 60); } }; una(); }, 600);
  pauseButton(root.querySelector<HTMLButtonElement>('[data-pause]')!, (x) => { pausado = x; pedir(); }); pedir();
}
