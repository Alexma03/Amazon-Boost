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
  foundingYear: '2022',
  brandsWorkedWith: '+20',
  // Annual Amazon Ads spend managed across client accounts, stated by the owner on 3 December 2026.
  adSpendManaged: '+200.000 €',
  yearsOnAmazon: '+4',
  markets: ['España', 'Alemania', 'Reino Unido', 'resto de Europa'],
  areaServed: ['ES', 'DE', 'EU'],
  // Commercial reference supplied by the owner on 29 November 2026.
  managementFromPrice: 400,
  managementPriceSummary: 'Desde 400 € + IVA al mes.',
  managementPriceNote: 'Es el precio de partida: según el tamaño de la cuenta, la cuota se concreta en la propuesta. La inversión en Amazon Ads va aparte.',
  independenceNotice: 'Amznboost es una agencia independiente, no afiliada ni respaldada por Amazon.',
  // Contract policy stated by the owner (contracts since October 2026): no minimum term, 15 days' notice.
  // Hourly consulting stated by the owner on 1 December 2026.
  consultingHourlyPrice: 45,
  consultingPriceSummary: 'Consultoría por horas: 45 € + IVA la hora, con los temas ordenados y preparados antes de la sesión.',
  noticeDays: 15,
  commitmentSummary: 'Sin permanencia: la gestión se puede dejar con un preaviso de 15 días.',
  // Free first review as the owner runs it: external, without account access or paid tools.
  freeAuditSummary: 'La auditoría inicial es gratuita y sin compromiso: una revisión externa de las fichas, la oferta y la competencia, sin acceso a la cuenta.',
  // Unlocking method stated by the owner on 22 October 2026; on 1 December 2026 he replaced the 30-day follow-up with work until the account is unlocked. No public price.
  unlockingProcess: [
    { title: 'Recepción del caso', text: 'Nos envías la notificación de Amazon, la cronología y las respuestas ya enviadas, y acordamos el acceso que haga falta.' },
    { title: 'Auditoría de la documentación', text: 'Revisamos los avisos, los documentos y la coherencia con los datos de la cuenta. Suele llevar entre 10 y 15 días.' },
    { title: 'Informe y plan de acción', text: 'Te explicamos qué ha fallado y redactamos el plan de acción (POA) o la respuesta que corresponde al motivo.' },
    { title: 'Seguimiento hasta el desbloqueo', text: 'Desde la primera apelación seguimos el caso a diario, preparamos las aclaraciones que pida Amazon y seguimos trabajando hasta desbloquear la cuenta.' },
    { title: 'Informe final', text: 'Cerramos con el estado del caso y las medidas para que no se repita.' },
  ],
} as const;

export const agencyFactsComplete = [agencyFacts.foundingYear, agencyFacts.brandsWorkedWith, agencyFacts.yearsOnAmazon].every((value) => value !== PENDING);
