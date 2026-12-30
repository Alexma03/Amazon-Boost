// Los dos casos de la portada. Sus barras se hacen con paquetes: `packs` dice cuántos y la nota, qué vale cada uno.
// Las cifras son las publicadas en home-showcase.ts; aquí solo se cuentan.
import { caseChartSeries, homeShowcase, pharmaCase } from './home-showcase.ts';

const euro = (amount: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always', minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 }).format(amount);
const together = (copy: string) => copy.replaceAll(' €', '\u00a0€'); // la cifra y su símbolo no se separan al cambiar de línea
const units = (amount: number) => `${amount.toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions)} unidades`;

export const EUROS_PER_PACK = 20;
const { featuredCase } = homeShowcase;

export interface HomeCase {
  id: string;
  tab: string;
  sign: string;
  prefix?: string;
  title: string;
  text: string;
  href: string;
  bars: { value: string; label: string; packs: number }[];
  note: string;
}

export const homeCases: HomeCase[] = [
  {
    id: 'caso-organico',
    tab: 'Crecimiento orgánico',
    sign: '10x', // «Casi 10x», como en la métrica publicada
    prefix: 'casi',
    title: together(featuredCase.title),
    text: together(featuredCase.description),
    href: featuredCase.href,
    bars: caseChartSeries.organic.labels.map((label, index) => {
      const amount = caseChartSeries.organic.values[index];
      return { value: euro(amount), label, packs: Math.round(amount / EUROS_PER_PACK) };
    }),
    note: `Cada paquete, ${EUROS_PER_PACK}\u00a0€ de facturación mensual. Reconstrucción a partir de Seller Central, con valores aproximados.`,
  },
  {
    id: 'caso-farmaceutico',
    tab: 'Marca farmacéutica',
    sign: '+994%',
    title: `De ${euro(pharmaCase.previousSales)} a ${euro(pharmaCase.currentSales)}`,
    text: `${pharmaCase.growthSummary} ${pharmaCase.description}`,
    href: '/casos-de-exito/crecimiento-marca-farmaceutica-amazon/',
    bars: [
      { value: units(pharmaCase.previousUnits), label: 'El año anterior', packs: pharmaCase.previousUnits },
      { value: units(pharmaCase.currentUnits), label: 'Con Amznboost', packs: pharmaCase.currentUnits },
    ],
    note: `Cada paquete, una unidad vendida. ${pharmaCase.period}, frente al mismo periodo del año anterior. Datos de Seller Central. Identidad de la marca reservada por confidencialidad.`,
  },
];
