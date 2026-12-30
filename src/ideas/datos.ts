// Rama de pruebas: los mismos dos casos publicados, contados de otra manera en cada idea.
import { homeCases } from '../data/home-cases';
import { caseChartSeries, pharmaCase } from '../data/home-showcase';

const [organico, pharma] = homeCases;
export const casos = [
  {
    ...organico,
    pasos: caseChartSeries.organic.labels.map((nombre, i) => ({ nombre, importe: caseChartSeries.organic.values[i] as number })),
    meses: caseChartSeries.organic.labels.map((nombre, i) => ({ nombre, importe: caseChartSeries.organic.values[i] as number })),
    meta: 4,
    antes: 'al mes',
    nota: 'Facturación mensual. Reconstrucción a partir de Seller Central, con valores aproximados.',
    notaMeses: 'Facturación mensual. Reconstrucción a partir de Seller Central, con valores aproximados.',
  },
  {
    ...pharma,
    pasos: [
      { nombre: 'Un año antes', importe: pharmaCase.previousSales as number },
      { nombre: 'Con Amznboost', importe: pharmaCase.currentSales as number },
    ],
    meses: caseChartSeries.pharma.labels.map((nombre, i) => ({ nombre, importe: caseChartSeries.pharma.values[i] as number })),
    meta: 1,
    antes: 'en nueve meses',
    nota: `${pharmaCase.period}, frente al mismo periodo del año anterior. Datos de Seller Central. Identidad de la marca reservada por confidencialidad.`,
    notaMeses: `La curva: ventas mensuales, de septiembre de 2025 a julio de 2026. El +994,63% compara ${pharmaCase.period.charAt(0).toLowerCase()}${pharmaCase.period.slice(1)} con el mismo periodo del año anterior. Datos de Seller Central.`,
  },
];
export type Caso = (typeof casos)[number];

export const IDEAS = {
  casos: [
    { id: 'puerta', nombre: 'La puerta' },
    { id: 'cifra', nombre: 'La cifra' },
    { id: 'hilo', nombre: 'El hilo' },
  ],
  servicios: [
    { id: 'caja', nombre: 'La caja' },
    { id: 'cinta', nombre: 'La cinta' },
    { id: 'dentro', nombre: 'Desde dentro' },
  ],
} as const;
