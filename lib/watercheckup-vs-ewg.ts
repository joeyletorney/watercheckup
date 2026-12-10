import { EPA_CONTAMINANT_SPECS, EXTRA_EWG_GUIDELINES } from '@/lib/water-contaminants';
import { EPA_REFERENCE_LINKS, EPA_REGULATED_PFAS_MCL_PPT } from '@/lib/epa-data';

export const WATERCHECKUP_VS_EWG_PATH = '/watercheckup-vs-ewg';

export const WATERCHECKUP_VS_EWG_TITLE = 'Legal Limits vs EWG Health Guidelines (2026)';

export const WATERCHECKUP_VS_EWG_DESCRIPTION =
  'EWG flags tap water against its own health guidelines. WaterCheckup reports EPA legal limits and monitoring records. Same water, different benchmarks.';

export const WATERCHECKUP_VS_EWG_H1 =
  'WaterCheckup vs EWG: legal limits vs health guidelines';

export const EWG_TAP_WATER_DATABASE_URL = 'https://www.ewg.org/tapwater/';

const arsenicSpec = EPA_CONTAMINANT_SPECS.find((row) => row.name === 'Arsenic');
const tthmSpec = EPA_CONTAMINANT_SPECS.find((row) => row.name === 'Total Trihalomethanes (TTHMs)');

if (!arsenicSpec || !tthmSpec) {
  throw new Error('EPA_CONTAMINANT_SPECS is missing Arsenic or TTHMs');
}

/** EPA arsenic MCL from the site contaminant catalog (ppb). */
export const EPA_ARSENIC_MCL_PPB = arsenicSpec.limit;
/** EWG arsenic health guideline already packaged on this site (ppb). */
export const EWG_ARSENIC_GUIDELINE_PPB = EXTRA_EWG_GUIDELINES.Arsenic.limit;
/** EPA TTHM MCL from the site contaminant catalog (ppb). */
export const EPA_TTHM_MCL_PPB = tthmSpec.limit;
/** EWG TTHM health guideline already packaged on this site (ppb). */
export const EWG_TTHM_GUIDELINE_PPB = EXTRA_EWG_GUIDELINES['Total Trihalomethanes (TTHMs)'].limit;

export const EPA_PFOA_MCL_PPT = EPA_REGULATED_PFAS_MCL_PPT.PFOA;
export const EPA_PFOS_MCL_PPT = EPA_REGULATED_PFAS_MCL_PPT.PFOS;

export const WATERCHECKUP_VS_EWG_FAQS = [
  {
    question: 'Why does EWG flag contaminants that WaterCheckup shows as within EPA limits?',
    answer:
      "EWG's Tap Water Database compares utility-reported averages to EWG's own health guidelines. WaterCheckup reports EPA legal limits (Maximum Contaminant Levels) and federal monitoring records. A result can exceed an EWG guideline while remaining at or below the EPA legal limit.",
  },
  {
    question: 'Does WaterCheckup disagree with EWG?',
    answer:
      'No. The two sites answer different questions. EWG asks whether a utility average is above a health-based guideline EWG publishes. WaterCheckup asks what EPA recorded for the public water system — legal limits, UCMR5 PFAS monitoring, and SDWIS records. Both can be true at once.',
  },
  {
    question: 'Does WaterCheckup use EWG numbers at all?',
    answer:
      "WaterCheckup's primary published figures are EPA legal limits and monitoring records. Some reports also show EWG health guidelines as a clearly labeled secondary comparison — not as a substitute for the EPA legal limit. See the methodology page.",
  },
  {
    question: 'Is either site a test of my kitchen tap?',
    answer:
      'No. EWG and WaterCheckup summarize public-supplier records. Building plumbing can add lead or other metals after water leaves the plant. For an address-level result, use a certified laboratory. Enter your zip code on WaterCheckup for the matching public-system snapshot.',
  },
] as const;

export { EPA_REFERENCE_LINKS };
