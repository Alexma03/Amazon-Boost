// Los dos casos de la portada: textos y cifras son los publicados en home-showcase.ts.
import { euros, spanishNumber } from '../lib/spanish-number.ts';
import { caseChartSeries, homeShowcase, pharmaCase } from './home-showcase.ts';

const together = (copy: string) => copy.replaceAll(' €', '\u00a0€'); // la cifra y su símbolo no se separan al cambiar de línea
const { featuredCase } = homeShowcase;

export interface HomeCase {
  id: string;
  tab: string;
  title: string;
  figure: string; // la cifra del título que va en naranja: a lo que se llegó
  text: string;
  href: string;
  metrics: { value: string; until?: string; label: string }[]; // con «until», de una cifra a otra
  chart: { title: string; source: string; peak: string; labels: readonly string[]; values: readonly number[] };
  image?: { src: string; width: number; height: number; alt: string };
  changes?: readonly { title: string; text: string }[];
}

export const homeCases: HomeCase[] = [
  {
    id: 'caso-organico',
    tab: 'Crecimiento orgánico',
    title: together(featuredCase.title),
    figure: '6.000\u00a0€',
    text: together(featuredCase.description),
    href: featuredCase.href,
    metrics: featuredCase.metrics.map(({ value, label }) => ({ value: together(value), label })),
    chart: { title: 'Facturación mensual', source: 'Reconstrucción a partir de Seller Central, con valores aproximados', peak: 'Pico máximo', ...caseChartSeries.organic },
    // la misma foto de siempre, sin los nombres de marcas ajenas que se leían en los envases
    image: { src: '/images/caso-exito-canastilla.webp', width: 732, height: 634, alt: 'El producto del caso: una canastilla con productos para bebé' },
  },
  {
    id: 'caso-farmaceutico',
    tab: 'Marca farmacéutica',
    title: `De ${euros(pharmaCase.previousSales)} a ${euros(pharmaCase.currentSales)}`,
    figure: euros(pharmaCase.currentSales),
    text: pharmaCase.description,
    href: '/casos-de-exito/crecimiento-marca-farmaceutica-amazon/',
    metrics: [
      { value: pharmaCase.metrics[0].value, label: 'ventas frente al mismo periodo del año anterior' },
      { value: spanishNumber(pharmaCase.previousUnits), until: spanishNumber(pharmaCase.currentUnits), label: 'unidades en el periodo comparado' },
      { value: pharmaCase.metrics[2].value, label: pharmaCase.metrics[2].label },
    ],
    chart: { title: 'Facturación mensual', source: 'Datos de Seller Central. Identidad de la marca reservada por confidencialidad', peak: 'Julio 2026', ...caseChartSeries.pharma },
    changes: pharmaCase.decisions,
  },
];
