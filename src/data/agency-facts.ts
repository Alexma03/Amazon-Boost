// Single source for the agency's public identity and figures.
// Every page that shows the name, founding year, markets or headline figures reads from here.
// Values marked PENDIENTE must be confirmed by the owner before publishing.
export const PENDING = '[PENDIENTE]';

export const agencyFacts = {
  name: 'Amznboost',
  // Earlier spellings, kept only in structured data so search engines and AI assistants link old mentions to the current name.
  formerNames: ['Amazon Boost', 'AmazonBoost'],
  founder: 'Sergio Porras de Román',
  email: 'info@amznboost.es',
  phone: '+34 650 606 400',
  foundingYear: PENDING,
  brandsWorkedWith: PENDING,
  yearsOnAmazon: PENDING,
  markets: ['España', 'Alemania', 'resto de Europa'],
  areaServed: ['ES', 'DE', 'EU'],
  independenceNotice: 'Amznboost es una agencia independiente, no afiliada ni respaldada por Amazon.',
} as const;

export const agencyFactsComplete = [agencyFacts.foundingYear, agencyFacts.brandsWorkedWith, agencyFacts.yearsOnAmazon].every((value) => value !== PENDING);
