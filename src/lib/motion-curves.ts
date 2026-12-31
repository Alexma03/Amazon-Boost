// Curvas de movimiento y azar repetible, para las escenas de la portada.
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
