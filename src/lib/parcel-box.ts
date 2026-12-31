// La caja del diagnóstico, segunda versión: cartón limpio con solapas de verdad, el canto ondulado a la vista, cinta impresa con relieve
// y cuatro frentes distintos, para que una pila no sea la misma caja repetida.
import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  Color,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  TextureLoader,
  type WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { azar, limite } from './parcel-kit';

const ANCHO = 2048,
  ALTO = 1024;
type Hueco = [x: number, y: number, w: number, h: number]; // en píxeles del atlas, desde arriba
const FRENTE: Hueco = [0, 0, 512, 357], // los otros tres van a su derecha
  COSTADO: Hueco[] = [
    [0, 357, 512, 357],
    [512, 357, 512, 357],
  ],
  LISO: Hueco = [40, 740, 460, 180];

// Las dos primeras coordenadas de cada vértice pasan a su hueco; `frente` marca las caras que cambian de una caja a otra
function vestir(pieza: BufferGeometry, caras: (Hueco | [Hueco, number])[]) {
  const g = pieza.index ? pieza.toNonIndexed() : pieza,
    uv = g.attributes.uv,
    n = uv.count / caras.length,
    frente = new Float32Array(uv.count);
  caras.forEach((cara, c) => {
    const [x, y, w, h] = (Array.isArray(cara[0]) ? cara[0] : cara) as Hueco,
      cambia = Array.isArray(cara[0]) ? (cara as [Hueco, number])[1] : 0;
    for (let k = 0; k < n; k++) {
      const i = c * n + k;
      uv.setXY(i, (x + 1 + limite(uv.getX(i)) * (w - 2)) / ANCHO, 1 - (y + 1 + (1 - limite(uv.getY(i))) * (h - 2)) / ALTO);
      frente[i] = cambia;
    }
  });
  g.setAttribute('aFrente', new BufferAttribute(frente, 1));
  g.clearGroups();
  return g;
}

/** 1 × 0,72 × 0,86, como la de siempre: cuerpo, dos solapas que se juntan en medio y la cinta que las cierra */
export function cajaNueva(cuantas: number) {
  const SOLAPA = 0.024,
    cuerpo = vestir(new RoundedBoxGeometry(1, 0.72 - SOLAPA, 0.86, 2, 0.012).translate(0, -SOLAPA / 2, 0), [COSTADO[0], COSTADO[1], LISO, LISO, [FRENTE, 1], [FRENTE, 1]]);
  const solapas = [-1, 1].map((lado) => {
    const canto: Hueco = [lado > 0 ? 300 : 20, 941, 255, 22];
    return vestir(new RoundedBoxGeometry(0.4965, SOLAPA, 0.862, 1, 0.005).translate(lado * 0.2508, 0.36 - SOLAPA / 2, 0), [LISO, LISO, [lado > 0 ? 1280 : 1024, 357, 256, 440], LISO, canto, canto]);
  });
  // la cinta: una tira por arriba y dos caídas con el corte en sierra
  const MEDIA = 0.1,
    CAE = 0.225,
    arriba = vestir(new BoxGeometry(MEDIA * 2, 0.003, 0.868), Array(6).fill([1190, 826, 470, 96] as Hueco)).translate(0, 0.3612, 0),
    tira = (sentido: number) => {
      const s = new Shape(),
        dientes = 11;
      s.moveTo(-MEDIA, 0);
      for (let i = 0; i <= dientes; i++) {
        const x = -MEDIA + (2 * MEDIA * i) / dientes;
        s.lineTo(x, -CAE);
        if (i < dientes) s.lineTo(x + MEDIA / dientes, -CAE - 0.011);
      }
      s.lineTo(MEDIA, 0);
      const g = new ShapeGeometry(s),
        p = g.attributes.position,
        uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + MEDIA) / (2 * MEDIA), 1 + p.getY(i) / (CAE + 0.011));
      if (sentido < 0) g.rotateY(Math.PI);
      return vestir(g, [[1372, 824, 30, 5]]).translate(0, 0.3627, sentido * 0.4335);
    };
  // en la tapa el nombre va a lo largo de la cinta
  const uv = arriba.attributes.uv,
    p = arriba.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (1040 + (p.getZ(i) / 0.868 + 0.5) * 470) / ANCHO, 1 - (826 + (p.getX(i) / (2 * MEDIA) + 0.5) * 96) / ALTO);
  const caja = mergeGeometries([cuerpo, ...solapas, arriba, tira(1), tira(-1)])!;
  caja.setAttribute('aCara', new InstancedBufferAttribute(Float32Array.from({ length: cuantas }, (_, i) => REPARTO[i % REPARTO.length]), 1));
  return caja;
}
// el frente con la etiqueta de barras es el más frecuente; dos iguales seguidos, pocos
const REPARTO = [0, 1, 0, 2, 3, 0, 1, 2, 0, 3, 1, 0, 2, 0, 3, 1, 0, 2, 1, 0, 3, 0, 2, 1, 0, 3, 0, 1, 2, 0, 1, 3, 0, 2, 0, 1];

/** Lo que hay que añadir al sombreador del material para que cada caja enseñe su frente */
export const cadaUnaSuFrente = (vertexShader: string) =>
  vertexShader
    .replace('#include <common>', '#include <common>\nattribute float aFrente; attribute float aCara;')
    .replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\nfloat salto = aFrente * aCara * .25; vMapUv.x += salto; vRoughnessMapUv.x += salto; vBumpMapUv.x += salto;',
    );

export function cargarCajaNueva() {
  const cargar = new TextureLoader(),
    foto = async (ruta: string, color: boolean) => {
      const x = await cargar.loadAsync(ruta);
      if (color) x.colorSpace = SRGBColorSpace;
      x.anisotropy = 16;
      return x;
    };
  return Promise.all([foto('/images/diagnostico/caja.webp', true), foto('/images/diagnostico/caja-relieve.webp', false)]);
}

/** La cinta, más viva que el cartón, y un poco menos de luz cuanto más cerca del suelo: el foco está arriba */
export const luzPropia = (fragmentShader: string) =>
  fragmentShader
    .replace('uTono * (diffuseColor.r * 1.25)', 'mix(uTono, uTono * uTono, .42) * (diffuseColor.r * 1.12)')
    .replace('uTono * cinta * .07;', 'mix(uTono, uTono * uTono, .42) * cinta * diffuseColor.r * .24; outgoingLight *= mix(.74, 1.12, smoothstep(-.2, 5.2, abs(vAlto)));');

/** Cada caja, con su punto de color: muy poco, para que se note que son muchas y no parezcan manchadas */
export const matiz = (i: number) => {
  const b = 0.97 + azar(i, 5) * 0.07;
  return [b * (1 + azar(i, 6) * 0.02), b, b * (1 - azar(i, 7) * 0.03)] as const;
};

/** El estudio de estas cajas: a la ventana de arriba y a las tiras de los lados se suma una pantalla baja al frente, que es la que
 *  resbala por la cinta cuando la cámara se mueve. Cada pantalla se apaga hacia los bordes */
export function estudioDeCajas(renderer: WebGLRenderer) {
  const estudio = new Scene(),
    pantalla = (w: number, h: number, x: number, y: number, z: number, fuerza: number) => {
      const plano = new PlaneGeometry(w, h, 12, 12),
        p = plano.attributes.position,
        color = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const u = Math.abs((p.getX(i) * 2) / w),
          v = Math.abs((p.getY(i) * 2) / h);
        color.fill(fuerza * (1 - u ** 3) * (1 - v ** 3), i * 3, i * 3 + 3);
      }
      plano.setAttribute('color', new Float32BufferAttribute(color, 3));
      const m = new Mesh(plano, new MeshBasicMaterial({ color: new Color(1, 1, 1), vertexColors: true }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      estudio.add(m);
    };
  pantalla(10, 6, 0, 9, 4, 7);
  pantalla(3, 9, -9, 2, 2, 5);
  pantalla(3, 9, 9, 2, 0, 3.4);
  pantalla(7, 2.2, -2, -0.6, 11, 1.7);
  return new PMREMGenerator(renderer).fromScene(estudio, 0.02).texture;
}
