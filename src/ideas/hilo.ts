// Idea «El hilo»: las ventas de cada mes, dibujadas con luz. Decenas de hilos sueltos que se van juntando hasta ser uno solo, muy brillante,
// a medida que la cuenta crece. La curva pasa exactamente por la cifra de cada mes; el punto de luz sigue al ratón o al dedo.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, FloatType, Group, LinearFilter, Mesh, NearestFilter, PerspectiveCamera, RedFormat, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer } from 'three';
import { pauseButton } from '../lib/pause-button';
import { euros } from '../lib/spanish-number';
import { azar, bucle, frena, limite, mezcla, muySuave, suave } from './comun';
import type { Mando } from './ideas';

const N = 512, ANCHO = 10, ALTO = 3.7, HILOS = 72, TRAMOS = 220;

/** Curva suave que pasa por todos los puntos sin inventarse subidas ni bajadas (cúbica monótona) */
function curva(v: number[]) {
  const n = v.length, d = v.slice(1).map((x, i) => x - v[i]), m = v.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (u: number) => { const p = limite(u) * (n - 1), i = Math.min(n - 2, Math.floor(p)), t = p - i, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * v[i] + (t3 - 2 * t2 + t) * m[i] + (3 * t2 - 2 * t3) * v[i + 1] + (t3 - t2) * m[i + 1]; };
}

const FORMA = /* glsl */ `
uniform sampler2D uCurva; uniform float uCaso, uT, uP, uSuelto; uniform vec2 uPx;
float altura(float u){ return mix(texture2D(uCurva, vec2(u, .25)).r, texture2D(uCurva, vec2(u, .75)).r, uCaso) * ${ALTO.toFixed(2)}; }
vec3 hilo(float u, float j, float r){
  float s = pow(1. - smoothstep(0., .9, u), 1.25) * uSuelto + .012, ola = sin(u*6.283*(.5+r*1.1)+r*40.+uT*(.10+r*.22)), rizo = sin(u*6.283*(1.5+r*1.9)+r*91.-uT*(.16+r*.12));
  float y = altura(u) + (ola*.62+rizo*.38)*.62*s + j*.030*(1.-.5*u); y = .5*(y + sqrt(y*y + .012));
  return vec3((u-.5)*${ANCHO.toFixed(1)}, y, (rizo*.6+ola*.4)*1.5*s + j*.05);
}`;

export async function hilo(root: HTMLElement, { position, wide, quiet }: Mando) {
  const lienzo = root.querySelector<HTMLCanvasElement>('[data-canvas]')!, escena = lienzo.parentElement!;
  const paneles = [...root.querySelectorAll<HTMLElement>('[data-panel]')].map((panel) => { const pasos = [...panel.querySelectorAll<HTMLElement>('[data-importe]')], v = pasos.map((p) => Number(p.dataset.importe)); return { pasos, v, meses: pasos.map((p) => p.querySelector('dt')!.textContent!), f: curva(v), meta: v.indexOf(Math.max(...v)), lista: panel.querySelector<HTMLElement>('.idea-pasos')! }; });
  const tope = Math.max(...paneles.flatMap((p) => p.v)), datos = new Float32Array(N * 2);
  paneles.forEach((p, k) => { for (let i = 0; i < N; i++) datos[k * N + i] = p.f(i / (N - 1)) / tope; });
  const tex = new DataTexture(datos, N, 2, RedFormat, FloatType); tex.needsUpdate = true;
  const gl = new WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' }); gl.setClearColor(0, 0);
  tex.minFilter = tex.magFilter = gl.extensions.has('OES_texture_float_linear') ? LinearFilter : NearestFilter;
  const mundo = new Scene(), camara = new PerspectiveCamera(26, 1, 0.1, 60), grupo = new Group(); mundo.add(grupo);
  const u = { uCurva: { value: tex }, uCaso: { value: position() }, uT: { value: 0 }, uP: { value: 0 }, uSuelto: { value: 1 }, uPx: { value: new Vector2(1, 1) }, uFondo: { value: 1 }, uBola: { value: 0 }, uHondo: { value: 0 }, uA: { value: new Color('#ff7a00') }, uB: { value: new Color('#ffb23e') }, uC: { value: new Color('#fff1da') } };

  // los hilos: tiras muy finas, de grosor fijo en pantalla
  const tiras = new BufferGeometry(), nv = HILOS * (TRAMOS + 1) * 2, au = new Float32Array(nv), aj = new Float32Array(nv), ar = new Float32Array(nv), as = new Float32Array(nv), idx: number[] = [];
  let q = 0; for (let j = 0; j < HILOS; j++) for (let i = 0; i <= TRAMOS; i++) for (const s of [-1, 1]) { au[q] = i / TRAMOS; aj[q] = (j / (HILOS - 1)) * 2 - 1; ar[q] = azar(j, 7); as[q] = s; if (i < TRAMOS && s < 0) idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); q++; }
  tiras.setAttribute('position', new BufferAttribute(new Float32Array(nv * 3), 3)); for (const [n, a] of [['aU', au], ['aJ', aj], ['aR', ar], ['aS', as]] as const) tiras.setAttribute(n, new BufferAttribute(a, 1)); tiras.setIndex(idx);
  const comun = { uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending, side: DoubleSide };
  const mHilos = new ShaderMaterial({ ...comun, vertexShader: `attribute float aU,aJ,aR,aS; varying float vU,vS,vR,vY; ${FORMA}
void main(){ float d=.004; vec3 a=hilo(aU-d,aJ,aR), b=hilo(aU+d,aJ,aR), p=hilo(aU,aJ,aR); vec4 ca=projectionMatrix*modelViewMatrix*vec4(a,1.), cb=projectionMatrix*modelViewMatrix*vec4(b,1.), c=projectionMatrix*modelViewMatrix*vec4(p,1.);
 vec2 t=normalize((cb.xy/cb.w-ca.xy/ca.w)*uPx+1e-6), n=vec2(-t.y,t.x); float g=mix(.85,1.5,smoothstep(.2,.95,aU))*(.7+aR*.6); c.xy+=n*aS*g*1.35/uPx*c.w; gl_Position=c; vU=aU; vS=aS; vR=aR; vY=p.y; }`,
    fragmentShader: `uniform float uT,uP,uFondo,uBola,uHondo; uniform vec3 uA,uB,uC; varying float vU,vS,vR,vY;
void main(){ if(vU>uP) discard; float calor=smoothstep(.12,.95,vU), borde=1.-vS*vS, pulso=pow(fract(vU*1.15-uT*(.10+vR*.09)+vR*7.),26.), cabeza=exp(-pow((vU-uP)*16.,2.))*step(uP,.999), punto=exp(-pow((vU-uBola)*20.,2.));
 vec3 c=mix(uA,uB,calor); c=mix(c,uC,clamp(pulso*.75+cabeza+calor*.16+punto*.55,0.,1.)); float a=(mix(.20,.40,calor)*(.35+vR*.85)+pulso*.8+cabeza*.9+punto*.25)*borde*smoothstep(0.,.05,vU)*smoothstep(1.,.985,vU)*uFondo*mix(1.,exp(-vY*2.1),uHondo); gl_FragColor=vec4(c*a,a); }` });
  grupo.add(new Mesh(tiras, mHilos));

  // el resplandor alrededor y la cortina de luz hasta el suelo
  const banda = (alto: string, frag: string, extra = '') => { const g = new BufferGeometry(), n = (TRAMOS + 1) * 2, U = new Float32Array(n), S = new Float32Array(n), ix: number[] = []; for (let i = 0; i <= TRAMOS; i++) { U[i * 2] = U[i * 2 + 1] = i / TRAMOS; S[i * 2] = 0; S[i * 2 + 1] = 1; if (i < TRAMOS) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aU', new BufferAttribute(U, 1)); g.setAttribute('aS', new BufferAttribute(S, 1)); g.setIndex(ix);
    return new Mesh(g, new ShaderMaterial({ ...comun, vertexShader: `attribute float aU,aS; varying float vU,vS,vH; ${FORMA} void main(){ float h=altura(aU); vec3 p=vec3((aU-.5)*${ANCHO.toFixed(1)},0.,0.); ${alto} vU=aU; vS=aS; vH=h; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: `uniform float uT,uP,uFondo,uBola,uHondo; uniform vec3 uA,uB,uC; varying float vU,vS,vH; ${extra} void main(){ if(vU>uP) discard; ${frag} gl_FragColor*=mix(1.,exp(-vH*vS*2.1),uHondo); }` })); };
  const cortina = banda('p.y=h*aS;', `float rayo=.55+.45*r(floor(vU*260.)+.5), ancho=.6+.4*r(floor(vU*34.)+9.), a=pow(vS,1.7)*.62*rayo*ancho*smoothstep(.10,.95,vU)*smoothstep(1.,.96,vU)*uFondo; a+=exp(-pow((vU-uBola)*300.,2.))*pow(vS,.55)*.75*uFondo; gl_FragColor=vec4(mix(uA,uB,vS)*a,a);`, 'float r(float n){return fract(sin(n*12.9898)*43758.5453);}');
  const aura = banda('float g=mix(.55,1.05,smoothstep(.1,1.,aU)); p.y=h+(aS-.5)*2.*g;', 'float d=(vS-.5)*2., a=exp(-d*d*7.)*mix(.05,.34,smoothstep(.1,.95,vU))*uFondo; a*=1.+exp(-pow((vU-uBola)*9.,2.))*.7; gl_FragColor=vec4(uA*a,a);');
  aura.renderOrder = -2; cortina.renderOrder = -1; grupo.add(aura, cortina);
  mundo.traverse((o) => { if (o instanceof Mesh) o.frustumCulled = false; });
  // el punto de luz y su cifra van en la página, encima
  const punto = document.createElement('div'); punto.className = 'hilo-punto'; punto.innerHTML = '<i></i><strong></strong><span></span>'; escena.append(punto);
  const [, cifra, nombre] = [...punto.children] as HTMLElement[];

  let ancho = 0, alto = 0, caso = position(), pasa = caso, dibuja = quiet ? 1 : 0, hora = 0, pausado = false, espera = 0.35, mes = -1, bola = quiet ? 1 : 0, dicho = '', px = 0, qx = 0, sobre = -1, alza = 0;
  const v3 = new Vector3(), aPantalla = (x: number, y: number) => { v3.set((x - 0.5) * ANCHO, y, 0).applyMatrix4(grupo.matrixWorld).project(camara); return [(v3.x * 0.5 + 0.5) * ancho, (0.5 - v3.y * 0.5) * alto]; };
  const altura = (x: number) => mezcla(paneles[0].f(x), paneles[1].f(x), pasa) / tope * ALTO;

  const medir = () => {
    const c = lienzo.getBoundingClientRect(); if (!c.width) return;
    ancho = c.width; alto = c.height; gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.setSize(ancho, alto, false); u.uPx.value.set(ancho / 2, alto / 2);
    camara.aspect = ancho / alto; const s = getComputedStyle(root), orilla = (parseFloat(s.getPropertyValue('--orilla')) || 24) + (wide ? 0 : 6);
    // la curva va de margen a margen y su suelo queda en --base
    const vis = (ANCHO * ancho) / (ancho - orilla * 2), dist = vis / camara.aspect / 2 / Math.tan((camara.fov * Math.PI) / 360), base = parseFloat(s.getPropertyValue('--base')) || 0.8, hv = vis / camara.aspect;
    camara.position.set(0, hv * (base - 0.5), dist); camara.lookAt(0, hv * (base - 0.5), 0); camara.updateProjectionMatrix(); camara.updateMatrixWorld(); grupo.scale.y = Math.min(wide ? 1.12 : 1.25, (hv * (base - (wide ? 128 : 96) / alto)) / ALTO); // arriba queda sitio para la cifra
    grupo.updateMatrixWorld(true);
    paneles.forEach((p) => p.pasos.forEach((paso, i) => { paso.style.left = `${aPantalla(i / (p.v.length - 1), 0)[0].toFixed(1)}px`; }));
    pedir();
  };
  const pintar = () => {
    grupo.updateMatrixWorld(true); gl.autoClear = true; u.uFondo.value = 1; u.uHondo.value = 0; gl.render(mundo, camara);
    // el suelo lo refleja
    gl.autoClear = false; const e = grupo.scale.y; grupo.scale.y = -e * 0.55; u.uFondo.value = 0.34; u.uHondo.value = 1; gl.render(mundo, camara); grupo.scale.y = e; grupo.updateMatrixWorld(true);
    const [x, y] = aPantalla(bola, altura(bola)), dcha = x < (wide ? 330 : 190);
    // si la curva viene de más arriba, la cifra se pone por encima de ella
    let tapa = y; for (let i = 1; i <= 8; i++) { const [cx, cy] = aPantalla(Math.max(0, bola - (i / 8) * ((wide ? 300 : 150) / ancho)), altura(Math.max(0, bola - (i / 8) * ((wide ? 300 : 150) / ancho)))); if (cx > x - (wide ? 300 : 150)) tapa = Math.min(tapa, cy); }
    alza += ((dcha ? 0 : Math.max(0, y - tapa)) - alza) * 0.2; punto.style.setProperty('--alza', `${alza.toFixed(1)}px`);
    punto.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; punto.classList.toggle('is-dcha', dcha); punto.style.opacity = dibuja > 0.02 ? '1' : '0';
  };
  const pedir = bucle(lienzo, (dt, { visible }) => {
    const marcha = visible && !pausado; if (marcha) { hora += dt; u.uT.value = hora; }
    const toca = Math.round(position());
    if (toca !== caso) { caso = toca; mes = -1; if (!quiet) dibuja = Math.max(dibuja, 1); }
    pasa += (caso - pasa) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(caso - pasa) < 0.002) pasa = caso; if (quiet) pasa = caso; u.uCaso.value = muySuave(pasa);
    if (visible && espera > 0) espera -= dt; else if (visible && dibuja < 1) dibuja = Math.min(1, dibuja + dt / 2.7);
    const p = paneles[caso], fin = p.meta / (p.v.length - 1), d = suave(dibuja) * 0.25 + frena(dibuja, 2) * 0.75; u.uP.value = d >= 1 ? 1.001 : d;
    const meta = dibuja < 1 ? d : (mes >= 0 ? mes : p.meta) / (p.v.length - 1);
    bola = dibuja < 1 ? d : bola + (meta - bola) * (1 - Math.exp(-dt * 7)); if (quiet) bola = meta; void fin; u.uBola.value = bola;
    // la cifra es siempre la de un mes de verdad: mientras se dibuja, la del último al que ha llegado
    const i = Math.min(p.v.length - 1, dibuja < 1 ? Math.floor(bola * (p.v.length - 1) + 0.04) : Math.round(bola * (p.v.length - 1))), texto = `${euros(p.v[i])}|${p.meses[i]}`;
    if (texto !== dicho && Math.abs(pasa - caso) <= 0.04) { dicho = texto; cifra.textContent = euros(p.v[i]); nombre.textContent = p.meses[i]; p.pasos.forEach((el, n) => el.classList.toggle('is-on', n === i)); }
    punto.classList.toggle('is-cambio', Math.abs(pasa - caso) > 0.04);
    qx += (px - qx) * (1 - Math.exp(-dt * 3)); grupo.rotation.y = qx * 0.035;
    if (ancho) pintar();
    return marcha || dibuja < 1 || pasa !== caso || Math.abs(meta - bola) > 0.0008;
  }, 0.35);
  const mirar = (clientX: number) => { const c = lienzo.getBoundingClientRect(), n = paneles[caso].v.length - 1, a = aPantalla(0, 0)[0], b = aPantalla(1, 0)[0]; const i = Math.round(limite((clientX - c.left - a) / (b - a)) * n); if (i !== sobre) { sobre = i; mes = i; pedir(); } };
  if (wide) { root.addEventListener('pointermove', (ev) => { const c = lienzo.getBoundingClientRect(); px = limite((ev.clientX - c.left) / c.width) * 2 - 1; if (dibuja < 1 || (ev.target as HTMLElement).closest('.ab-stage-tabs,h3,p,.ab-button')) return; mirar(ev.clientX); }); root.addEventListener('pointerleave', () => { mes = sobre = -1; pedir(); }); }
  else root.querySelector('[data-track]')!.addEventListener('click', (ev) => { const m = ev as MouseEvent, c = lienzo.getBoundingClientRect(); if (m.clientY < c.bottom && dibuja === 1) mirar(m.clientX); });
  new ResizeObserver(medir).observe(lienzo);
  pauseButton(root.querySelector('[data-pause]')!, (si) => { pausado = si; pedir(); });
  medir(); root.classList.add('is-live');
}
