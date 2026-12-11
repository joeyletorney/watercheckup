import { EPA_REFERENCE_LINKS } from '@/lib/epa-data';
import { siteUrl } from '@/lib/site-url';
import {
  formatCount,
  formatPct,
  getStateOfTapWater2026,
  type StateOfTapWater2026,
  type StatePfasRow,
} from '@/lib/state-of-tap-water-2026';
import { EPA_DATA_AS_OF } from '@/lib/epa-data-as-of';
import { isoToMonthYear, UCMR5_SNAPSHOT_LABEL_DEFAULT } from '@/lib/water-data-meta';

export const PFAS_CITE_PATH = '/pfas';
export const PFAS_CITE_H1 = 'PFAS in Tap Water: EPA Limits, Health Risks & How to Check by ZIP';
/** Editorial date this page became cite-ready (methodology note + state tables). */
export const PFAS_CITE_DATE_ISO = '2026-12-10';
export const PFAS_CITE_DATE_DISPLAY = '10 December 2026';

function ucmrCollectionThrough(): string {
  const end = EPA_DATA_AS_OF.ucmr5.collectionEnd;
  return end ? isoToMonthYear(end) : 'June 2026';
}

export function pfasPageCitation(study: StateOfTapWater2026 = getStateOfTapWater2026()): string {
  return `Joe Letorney. "${PFAS_CITE_H1}." WaterCheckup, ${PFAS_CITE_DATE_DISPLAY}, ${siteUrl(PFAS_CITE_PATH)}. EPA UCMR5 snapshot: ${study.ucmr5SnapshotLabel} (sample collection through ${ucmrCollectionThrough()}).`;
}

export function pfasCiteMethodology(study: StateOfTapWater2026 = getStateOfTapWater2026()) {
  return {
    sourceName: 'EPA Unregulated Contaminant Monitoring Rule 5 (UCMR5) occurrence data',
    sourceUrl: EPA_REFERENCE_LINKS.ucmr,
    asOfLabel: study.ucmr5SnapshotLabel,
    asOfNote: `EPA final dataset released ${study.ucmr5SnapshotLabel}; sample collection through ${ucmrCollectionThrough()}.`,
    sampledSystems: study.ucmr5.systemCount,
    anyDetection: study.ucmr5.anyPfasDetection,
    above2024Limit: study.ucmr5.anyRegulatedOverMcl,
    pfoaOrPfosOver4: study.ucmr5.pfoaOrPfosOver4,
    qualifyingStateCount: study.qualifyingStateCount,
    measured:
      'Counts are public water systems in the packaged UCMR5 file. “Sampled” means any result in that file, not only a detection. “Above a 2024 PFAS limit” means at least one monitoring result strictly above one of EPA’s 2024 PFAS limits (PFOA, PFOS, PFNA, PFHxS, or HFPO-DA). Those comparisons are not Safe Drinking Water Act compliance determinations and are not tests of household taps.',
  };
}

export function pfasStateTableRows(
  study: StateOfTapWater2026 = getStateOfTapWater2026(),
): StatePfasRow[] {
  return study.statePfasRows;
}

export { formatCount, formatPct, UCMR5_SNAPSHOT_LABEL_DEFAULT };
