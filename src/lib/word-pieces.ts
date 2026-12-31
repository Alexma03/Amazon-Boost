// De los contornos de src/data/service-words.json a piezas con cuerpo: su cara, un bisel y los cantos.
// Todo en cuerpos de letra y en plano; la profundidad la pone la tarjeta gráfica (service-pieces-gl.ts).
// @ts-expect-error: three no trae los tipos de este módulo suyo
import earcut from 'three/src/extras/lib/earcut.js';

export const N = 26; // piezas por verbo, en todos las mismas
export const CARA = 0;
export const BISEL = 1;
export const ESPALDA = 2;

type Punto = [number, number];

export interface Verbo {
  ancho: number;
  centros: Punto[];
  puntos: Float32Array; // por vértice: x, y, hondo · normal en plano y hacia el frente · inglete y número de pieza
  indices: Uint16Array;
  sombraPuntos: Float32Array; // x, y, hondo, número de pieza
  sombraIndices: Uint16Array;
}

// Los anillos vienen en cuartos de milésima, cada punto respecto al anterior; el primero es el de fuera y los demás, huecos
const leer = (anillo: number[]) => {
  const puntos: Punto[] = [];
  for (let j = 0, x = 0, y = 0; j < anillo.length; j += 2) puntos.push([(x += anillo[j]) / 4000, (y += anillo[j + 1]) / 4000]);
  return puntos;
};

const centroDe = (anillo: Punto[]): Punto => {
  let area = 0, x = 0, y = 0;
  anillo.forEach(([a, b], j) => {
    const [c, d] = anillo[(j + 1) % anillo.length], f = a * d - c * b;
    area += f;
    x += (a + c) * f;
    y += (b + d) * f;
  });
  return [x / (3 * area), y / (3 * area)];
};

const triangulos = (anillos: Punto[][]) => {
  const huecos: number[] = [];
  anillos.slice(0, -1).reduce((n, anillo) => { huecos.push(n + anillo.length); return n + anillo.length; }, 0);
  return earcut(anillos.flat(2), huecos) as number[];
};

// Hacia dónde mira cada lado en cada esquina. En las curvas es la media de los dos, para que el canto salga liso; el inglete es lo que
// hay que correr el punto para que los dos lados se metan lo mismo.
const esquinas = (anillo: Punto[]) => {
  const lados = anillo.map(([x, y], j) => {
    const [u, v] = anillo[(j + 1) % anillo.length], largo = Math.hypot(u - x, v - y) || 1;
    return [(v - y) / largo, (x - u) / largo];
  });
  return anillo.map((_, j) => {
    const antes = lados[(j + anillo.length - 1) % anillo.length], despues = lados[j];
    const x = antes[0] + despues[0], y = antes[1] + despues[1], largo2 = x * x + y * y || 1, largo = Math.sqrt(largo2);
    const curva = antes[0] * despues[0] + antes[1] * despues[1] > 0.86, media = [x / largo, y / largo], corre = Math.min(2 / largo2, 2.2);
    return { curva, antes: curva ? media : antes, despues: curva ? media : despues, inglete: [x * corre, y * corre] };
  });
};

export function construir({ w, p }: { w: number; p: number[][][] }): Verbo {
  const puntos: number[] = [], indices: number[] = [], sombraPuntos: number[] = [], sombraIndices: number[] = [], centros: Punto[] = [];
  const nada = [0, 0];

  p.map((anillos) => anillos.map(leer)).forEach((anillos, pieza) => {
    const rasgos = anillos.map(esquinas);
    centros.push(centroDe(anillos[0]));
    const vertice = ([x, y]: Punto, hondo: number, normal: number[], frente: number, inglete: number[]) =>
      puntos.push(x, y, hondo, normal[0], normal[1], frente, inglete[0], inglete[1], pieza) / 9 - 1;

    // la cara y el dorso, que es un pelo más estrecho: con el verbo montado, los cantos quedan escondidos detrás de la cara
    const tapa = triangulos(anillos), delante = puntos.length / 9;
    anillos.forEach((anillo, i) => anillo.forEach((punto, j) => vertice(punto, CARA, nada, 1, rasgos[i][j].inglete)));
    const detras = puntos.length / 9;
    anillos.forEach((anillo, i) => anillo.forEach((punto, j) => vertice(punto, ESPALDA, nada, -1, rasgos[i][j].inglete)));
    for (let j = 0; j < tapa.length; j += 3) {
      const [a, b, c] = tapa.slice(j, j + 3);
      indices.push(delante + a, delante + b, delante + c, detras + c, detras + b, detras + a);
    }

    // el bisel y el canto, lado a lado
    anillos.forEach((anillo, i) => anillo.forEach((punto, j) => {
      const k = (j + 1) % anillo.length, A = rasgos[i][j], B = rasgos[i][k];
      const tira = (de: number, hasta: number, frente: number) => {
        const [a, b, c, d] = [de, hasta].flatMap((hondo) => [
          vertice(punto, hondo, A.despues, frente, hondo === BISEL ? nada : A.inglete),
          vertice(anillo[k], hondo, B.antes, frente, hondo === BISEL ? nada : B.inglete),
        ]);
        indices.push(a, c, b, b, c, d);
      };
      tira(CARA, BISEL, Math.SQRT1_2);
      tira(BISEL, ESPALDA, 0);
    }));

    // para las sombras, que salen desenfocadas, la misma pieza con menos puntos: la cara y los cantos
    const simples = anillos.map((anillo, i) => {
      const pocos = anillo.filter((_, j) => !rasgos[i][j].curva || j % 3 === 0);
      return pocos.length > 2 ? pocos : anillo;
    });
    let desde = sombraPuntos.length / 4;
    triangulos(simples).forEach((j) => sombraIndices.push(desde + j * 2));
    simples.forEach((anillo) => {
      anillo.forEach(([x, y], j) => {
        const a = desde + j * 2, b = desde + ((j + 1) % anillo.length) * 2;
        sombraPuntos.push(x, y, CARA, pieza, x, y, ESPALDA, pieza);
        sombraIndices.push(a, a + 1, b, b, a + 1, b + 1);
      });
      desde += anillo.length * 2;
    });
  });

  return {
    ancho: w / 1000,
    centros,
    puntos: new Float32Array(puntos),
    indices: new Uint16Array(indices),
    sombraPuntos: new Float32Array(sombraPuntos),
    sombraIndices: new Uint16Array(sombraIndices),
  };
}
