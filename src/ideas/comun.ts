// Rama de pruebas: lo que comparten las escenas dibujadas en un lienzo normal (sin WebGL).
export const limite = (n: number) => Math.min(1, Math.max(0, n));
export const suave = (n: number) => { const t = limite(n); return t * t * (3 - 2 * t); };
export const muySuave = (n: number) => { const t = limite(n); return t * t * t * (t * (6 * t - 15) + 10); };
export const frena = (n: number, p = 3) => 1 - (1 - limite(n)) ** p;
export const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
export const azar = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return v - Math.floor(v); };

export function foto(ruta: string) {
  return new Promise<HTMLImageElement>((bien, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => i.decode().catch(() => {}).then(() => bien(i)); i.onerror = mal; i.src = ruta; });
}
/** Un vídeo mudo y en bucle, dentro de la página pero sin verse: el lienzo lo pinta */
export function pelicula(ruta: string, cartel: string, en: HTMLElement) {
  const v = document.createElement('video');
  Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: ruta });
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
  v.style.cssText = 'position:absolute;left:50%;top:50%;width:2px;height:2px;opacity:.01;pointer-events:none';
  en.append(v);
  const quieta = new Image(); quieta.src = cartel;
  return {
    v,
    get imagen(): CanvasImageSource | undefined { return v.readyState >= 2 ? v : quieta.complete && quieta.naturalWidth ? quieta : undefined; },
    get medidas(): [number, number] { return v.readyState >= 2 ? [v.videoWidth, v.videoHeight] : [quieta.naturalWidth || 1, quieta.naturalHeight || 1]; },
    desdeElPrincipio() { try { v.currentTime = 0.5; } catch { /* aún no ha cargado */ } }, // justo después del fundido con el que se cierra el bucle
    mover(si: boolean) { if (si && v.paused) v.play().catch(() => {}); if (!si && !v.paused) v.pause(); },
  };
}
export type Pelicula = ReturnType<typeof pelicula>;

/** Pinta una película o una foto llenando el rectángulo, con el centro de interés en (fx, fy) */
export function llenar(ctx: CanvasRenderingContext2D, p: Pelicula, x: number, y: number, w: number, h: number, zoom = 1, fx = 0.5, fy = 0.5) {
  const img = p.imagen; if (!img) return;
  const [vw, vh] = p.medidas, e = Math.max(w / vw, h / vh) * zoom, sw = w / e, sh = h / e;
  ctx.drawImage(img, (vw - sw) * fx, (vh - sh) * fy, sw, sh, x, y, w, h);
}

/** El bucle de cada escena: solo corre mientras se ve; `quieto` termina lo empezado y se para */
export function bucle(lienzo: HTMLElement, cuadro: (dt: number, ve: { visible: boolean; asoma: boolean }) => boolean, umbral = 0.45) {
  let pedido = 0, antes = 0, visible = false, asoma = false;
  const paso = (ahora: number) => {
    pedido = 0;
    const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000 || 0)); antes = ahora;
    if (cuadro(dt, { visible, asoma }) && asoma) pedir();
  };
  const pedir = () => { pedido ||= requestAnimationFrame(paso); };
  new IntersectionObserver((v) => { const u = v.at(-1)!; asoma = u.isIntersecting; visible = u.intersectionRatio >= umbral; antes = performance.now(); pedir(); }, { threshold: [0, umbral] }).observe(lienzo);
  return pedir;
}
