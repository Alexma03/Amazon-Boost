// La curva de una gráfica de ventas, en un lienzo de 1000 × 400: pasa por todos los puntos y, entre uno y otro, no se inventa subidas ni bajadas.
export const CURVE = { width: 1000, height: 400 };

export function salesCurve(values: readonly number[], top: number) {
  const last = values.length - 1;
  const points = values.map((value, index) => ({ x: (index / last) * CURVE.width, y: CURVE.height * (1 - value / top) }));
  const step = CURVE.width / last;
  const slope = points.slice(1).map((point, index) => (point.y - points[index].y) / step);
  const tangent = points.map((_, index) => {
    if (index === 0) return slope[0];
    if (index === last) return slope[last - 1];
    const [before, after] = [slope[index - 1], slope[index]];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  const number = (value: number) => Number(value.toFixed(2));
  const line = points.slice(1).reduce((path, point, index) => {
    const from = points[index];
    return `${path}C${number(from.x + step / 3)} ${number(from.y + (tangent[index] * step) / 3)} ${number(point.x - step / 3)} ${number(point.y - (tangent[index + 1] * step) / 3)} ${number(point.x)} ${number(point.y)}`;
  }, `M0 ${number(points[0].y)}`);
  return { line, area: `${line}V${CURVE.height}H0Z`, points };
}
