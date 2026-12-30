// Lo común a los dos escenarios de paquetes de la portada, «Diagnóstico inicial» y «Casos de éxito»: curvas de movimiento,
// el cartón de los paquetes y el estudio de luz que da sus brillos.
import {
  type BufferGeometry,
  Color,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  type WebGLRenderer,
} from 'three';

export const TAU = Math.PI * 2;
export const limite = (n: number) => Math.min(1, Math.max(0, n));
export const suave = (n: number) => {
  const t = limite(n);
  return t * t * t * (t * (6 * t - 15) + 10);
};
export const frena = (n: number) => 1 - (1 - limite(n)) ** 3;
export const rebota = (n: number) => {
  const t = limite(n),
    c = 1.70158 * 1.05;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};
// siempre el mismo número para el mismo paquete: la escena sale igual en todas las visitas
export const azar = (i: number, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453;
  return v - Math.floor(v);
};

// Cada cara de la caja, en su hueco del atlas: derecha, izquierda, tapa, base, frente y espalda
const HUECOS = [
  [0, 0],
  [1, 0],
  [2, 1],
  [2, 0],
  [0, 1],
  [1, 1],
];
export function forrar<T extends BufferGeometry>(caja: T) {
  const uv = caja.attributes.uv,
    n = uv.count / 6;
  for (let cara = 0; cara < 6; cara++)
    for (let k = 0; k < n; k++) {
      const q = cara * n + k,
        [cx, cy] = HUECOS[cara];
      uv.setXY(q, (cx + 0.004 + limite(uv.getX(q)) * 0.992) / 3, (cy + 0.004 + limite(uv.getY(q)) * 0.992) / 2);
    }
  return caja;
}

export function cargarCarton() {
  const cargar = new TextureLoader(),
    foto = async (ruta: string, color: boolean) => {
      const x = await cargar.loadAsync(ruta);
      if (color) x.colorSpace = SRGBColorSpace;
      x.anisotropy = 8;
      return x;
    };
  return Promise.all([foto('/images/diagnostico/paquete.webp', true), foto('/images/diagnostico/paquete-relieve.webp', false)]);
}

// Un estudio pequeño para los brillos: una ventana de luz arriba y dos tiras a los lados
export function estudioDeLuz(renderer: WebGLRenderer) {
  const estudio = new Scene(),
    tira = (w: number, h: number, x: number, y: number, z: number, f: number) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(f, f, f) }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      estudio.add(m);
    };
  tira(9, 5, 0, 9, 4, 5);
  tira(2, 8, -9, 2, 2, 4);
  tira(2, 8, 9, 2, 0, 2.4);
  tira(12, 2, 0, 1, 11, 0.5);
  return new PMREMGenerator(renderer).fromScene(estudio, 0.03).texture;
}
