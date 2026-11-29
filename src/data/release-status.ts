import { agencyFactsComplete } from './agency-facts.ts';

// /sobre-nosotros/ stays out of the index until the agency figures marked [PENDIENTE] are filled in.
export const releasePendingPages: readonly { path: string; label: string; reason: string }[] = agencyFactsComplete ? [] : [
  {
    path: '/sobre-nosotros/',
    label: 'Sobre nosotros',
    reason: 'Faltan el año de inicio, el número de marcas y los años en Amazon (src/data/agency-facts.ts).',
  },
];

export const releaseApprovals = [
  {
    id: 'legal',
    ready: false,
    label: 'Textos legales y datos del titular',
    detail: 'Faltan titular o razón social, NIF/CIF, dirección profesional, privacidad, conservación de formularios y validación del asesor.',
  },
  {
    id: 'proof',
    ready: true,
    label: 'Cifras y testimonios',
    detail: 'El titular ha confirmado las tres cifras públicas y el permiso para publicar los testimonios mostrados en la web.',
  },
  {
    id: 'production-services',
    ready: false,
    label: 'Servicios de producción',
    detail: 'Firebase y la recepción en la aplicación están verificados. La IA queda desactivada para el lanzamiento. Falta confirmar el entorno final de Cloudflare y el acceso administrativo.',
  },
  {
    id: 'visual-signoff',
    ready: true,
    label: 'Aprobación visual final',
    detail: 'Amznboost ha solicitado expresamente publicar todos los cambios preparados.',
  },
] as const;
