// Rama de pruebas: un lienzo entero dibujado por un solo sombreador, con su bucle, su tamaño y su nitidez, que baja sola si el equipo no puede.
export const limite = (n: number) => Math.min(1, Math.max(0, n));
export const suave = (n: number) => { const t = limite(n); return t * t * (3 - 2 * t); };
export const muySuave = (n: number) => { const t = limite(n); return t * t * t * (t * (6 * t - 15) + 10); };
export const frena = (n: number, p = 3) => 1 - (1 - limite(n)) ** p;
export const azar = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return v - Math.floor(v); };

type Valor = number | readonly number[] | Float32Array | { v: 1 | 2 | 3 | 4; de: Float32Array };
export type Fuente = TexImageSource | { ancho: number; alto: number; datos: Uint8Array | null };

export function pantalla(lienzo: HTMLCanvasElement, fragmento: string, { maximo = 3.4e6, alfa = false } = {}) {
  const gl = lienzo.getContext('webgl2', { alpha: alfa, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('sin WebGL2');
  const pieza = (tipo: number, fuente: string) => { const s = gl.createShader(tipo)!; gl.shaderSource(s, fuente); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'sombreador'); return s; };
  const programa = gl.createProgram()!;
  gl.attachShader(programa, pieza(gl.VERTEX_SHADER, '#version 300 es\nout vec2 vUv; void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }'));
  gl.attachShader(programa, pieza(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; precision highp sampler2D;\nin vec2 vUv; out vec4 salida; uniform vec2 uTamano; uniform float uDpr;\n${fragmento}`));
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programa) ?? 'programa');
  gl.useProgram(programa);
  const sitios = new Map<string, WebGLUniformLocation | null>();
  const sitio = (n: string) => { if (!sitios.has(n)) sitios.set(n, gl.getUniformLocation(programa, n)); return sitios.get(n)!; };
  const u = (valores: Record<string, Valor>) => {
    for (const [n, x] of Object.entries(valores)) {
      const l = sitio(n); if (l === null) continue;
      if (typeof x === 'number') gl.uniform1f(l, x);
      else if ('de' in x) (x.v === 1 ? gl.uniform1fv(l, x.de) : x.v === 2 ? gl.uniform2fv(l, x.de) : x.v === 3 ? gl.uniform3fv(l, x.de) : gl.uniform4fv(l, x.de));
      else if (x.length === 2) gl.uniform2fv(l, x as number[]); else if (x.length === 3) gl.uniform3fv(l, x as number[]); else if (x.length === 4) gl.uniform4fv(l, x as number[]); else gl.uniform1fv(l, x as number[]);
    }
  };
  let unidades = 0;
  /** Una textura con su nombre en el sombreador. `sube` cambia su contenido */
  const textura = (n: string, { mip = false, repite = false, cerca = false, rojo = false } = {}) => {
    const t = gl.createTexture()!, unidad = unidades++; let w = 0, h = 0;
    gl.uniform1i(sitio(n), unidad); gl.activeTexture(gl.TEXTURE0 + unidad); gl.bindTexture(gl.TEXTURE_2D, t);
    const modo = repite ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, modo); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, modo);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, cerca ? gl.NEAREST : mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, cerca ? gl.NEAREST : gl.LINEAR);
    const [dentro, fuera] = rojo ? [gl.R8, gl.RED] : [gl.RGBA8, gl.RGBA];
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, dentro, 1, 1, 0, fuera, gl.UNSIGNED_BYTE, new Uint8Array(rojo ? 1 : 4));
    return {
      get medidas(): [number, number] { return [w || 1, h || 1]; },
      sube(f: Fuente) {
        gl.activeTexture(gl.TEXTURE0 + unidad); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 'datos' in f ? 0 : 1);
        if ('datos' in f) { [w, h] = [f.ancho, f.alto]; gl.texImage2D(gl.TEXTURE_2D, 0, dentro, w, h, 0, fuera, gl.UNSIGNED_BYTE, f.datos); }
        else { w = (f as HTMLVideoElement).videoWidth || (f as HTMLImageElement).naturalWidth || (f as HTMLCanvasElement).width; h = (f as HTMLVideoElement).videoHeight || (f as HTMLImageElement).naturalHeight || (f as HTMLCanvasElement).height; gl.texImage2D(gl.TEXTURE_2D, 0, dentro, fuera, gl.UNSIGNED_BYTE, f); }
        if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      },
    };
  };
  let ancho = 0, alto = 0, nivel = 0, media = 12, cambio = true;
  const mide = () => { const c = lienzo.getBoundingClientRect(); if (!c.width) return; ancho = c.width; alto = c.height; const d = Math.min(devicePixelRatio || 1, Math.sqrt(maximo / (ancho * alto))) * [1, 0.75, 0.55][nivel]; lienzo.width = Math.round(ancho * d); lienzo.height = Math.round(alto * d); cambio = true; };
  const dibuja = () => { gl.viewport(0, 0, lienzo.width, lienzo.height); u({ uTamano: [ancho, alto], uDpr: lienzo.width / Math.max(1, ancho) }); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return { gl, u, textura, mide, dibuja, get ancho() { return ancho; }, get alto() { return alto; }, get cambio() { const c = cambio; cambio = false; return c; }, /** Con el tiempo entre cuadros decide si hay que bajar la nitidez */ ritmo(ms: number) { if (ms > 250) return; media += (ms - media) * 0.05; if (media > [26, 38, 1e9][nivel]) { nivel++; media = 12; mide(); } } };
}
export type Pantalla = ReturnType<typeof pantalla>;

/** El bucle de cada escena: solo corre mientras se ve. `cuadro` devuelve si hace falta seguir */
export function bucle(lienzo: HTMLElement, cuadro: (dt: number, ve: { visible: boolean; ms: number }) => boolean, umbral = 0.35) {
  let pedido = 0, antes = 0, visible = false, asoma = false;
  const paso = (ahora: number) => { pedido = 0; const ms = ahora - antes; antes = ahora; if (cuadro(Math.min(0.05, Math.max(0, ms / 1000 || 0)), { visible, ms }) && asoma) pedir(); };
  const pedir = () => { pedido ||= requestAnimationFrame(paso); };
  new IntersectionObserver((v) => { const e = v.at(-1)!; asoma = e.isIntersecting; visible = e.intersectionRatio >= umbral; antes = performance.now(); if (asoma) pedir(); }, { threshold: [0, umbral] }).observe(lienzo);
  return pedir;
}

export function foto(ruta: string) {
  return new Promise<HTMLImageElement>((bien, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => i.decode().catch(() => {}).then(() => bien(i)); i.onerror = () => mal(new Error(ruta)); i.src = ruta; });
}
/** Un vídeo mudo y en bucle que no se ve en la página: lo pinta el lienzo */
export function pelicula(ruta: string, en: HTMLElement) {
  const v = document.createElement('video');
  Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: ruta });
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
  v.style.cssText = 'position:absolute;left:50%;top:50%;width:2px;height:2px;opacity:.01;pointer-events:none';
  en.append(v);
  return { v, get lista() { return v.readyState >= 2; }, mover(si: boolean) { if (si && v.paused) v.play().catch(() => {}); if (!si && !v.paused) v.pause(); } };
}
/** El ratón sobre la escena, de -1 a 1 y con inercia; en reposo vuelve al centro */
export function raton(root: HTMLElement, lienzo: HTMLElement) {
  const r = { x: 0, y: 0, cerca: 0, mx: 0, my: 0, en: 0 };
  root.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const c = lienzo.getBoundingClientRect(); r.mx = ((e.clientX - c.left) / c.width) * 2 - 1; r.my = 1 - ((e.clientY - c.top) / c.height) * 2; r.en = 1; });
  root.addEventListener('pointerleave', () => { r.en = 0; });
  return Object.assign(r, { sigue(dt: number, prisa = 6) { const k = 1 - Math.exp(-dt * prisa); r.x += (r.mx * r.en - r.x) * k; r.y += (r.my * r.en - r.y) * k; r.cerca += (r.en - r.cerca) * k; return Math.abs(r.mx * r.en - r.x) + Math.abs(r.my * r.en - r.y) + Math.abs(r.en - r.cerca) > 0.002; } });
}
