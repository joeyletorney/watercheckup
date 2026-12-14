/**
 * EPA National Primary Drinking Water Regulations (NPDWR) — MCLs, MCLGs,
 * MRDLs, and action levels used for scoring.
 *
 * Source: https://www.epa.gov/ground-water-and-drinking-water/national-primary-drinking-water-regulations
 *
 * Individual TTHM/HAA5 parts have MCLGs but no individual MCLs — they are
 * scored only through the group totals (80 and 60 ppb). Chromium-6 and
 * lithium have no federal MCL and are never scored.
 */

export type NpdwrKind = 'mcl' | 'mrdl' | 'action-level' | 'tt' | 'pfas-2024' | 'none';

export type NpdwrSpec = {
  canonical: string;
  /** Enforceable MCL / MRDL / action level. Null when EPA has no federal limit. */
  mcl: number | null;
  mclUnit: string;
  /** Maximum Contaminant Level Goal. Null when EPA publishes no MCLG (e.g. TTHM/HAA5 groups). */
  mclg: number | null;
  mclgUnit: string;
  kind: NpdwrKind;
  /** Score only via the named group total, never as an individual MCL. */
  scoreViaGroup?: 'tthm' | 'haa5';
};

const PPB = 'ppb';
const PPM = 'ppm';
const PCI = 'pCi/L';
const PPT = 'ppt';

const SPECS: NpdwrSpec[] = [
  { canonical: 'antimony', mcl: 6, mclUnit: PPB, mclg: 6, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'arsenic', mcl: 10, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'barium', mcl: 2000, mclUnit: PPB, mclg: 2000, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'beryllium', mcl: 4, mclUnit: PPB, mclg: 4, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'cadmium', mcl: 5, mclUnit: PPB, mclg: 5, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'chromium', mcl: 100, mclUnit: PPB, mclg: 100, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'chromium-6', mcl: null, mclUnit: PPB, mclg: null, mclgUnit: PPB, kind: 'none' },
  { canonical: 'cyanide', mcl: 200, mclUnit: PPB, mclg: 200, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'fluoride', mcl: 4, mclUnit: PPM, mclg: 4, mclgUnit: PPM, kind: 'mcl' },
  { canonical: 'mercury', mcl: 2, mclUnit: PPB, mclg: 2, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'nitrate', mcl: 10, mclUnit: PPM, mclg: 10, mclgUnit: PPM, kind: 'mcl' },
  { canonical: 'nitrite', mcl: 1, mclUnit: PPM, mclg: 1, mclgUnit: PPM, kind: 'mcl' },
  { canonical: 'selenium', mcl: 50, mclUnit: PPB, mclg: 50, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'thallium', mcl: 2, mclUnit: PPB, mclg: 0.5, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'lead', mcl: 15, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'action-level' },
  { canonical: 'copper', mcl: 1300, mclUnit: PPB, mclg: 1300, mclgUnit: PPB, kind: 'action-level' },
  { canonical: 'tthm', mcl: 80, mclUnit: PPB, mclg: null, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'haa5', mcl: 60, mclUnit: PPB, mclg: null, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'haa9', mcl: null, mclUnit: PPB, mclg: null, mclgUnit: PPB, kind: 'none' },
  { canonical: 'chloroform', mcl: null, mclUnit: PPB, mclg: 70, mclgUnit: PPB, kind: 'none', scoreViaGroup: 'tthm' },
  { canonical: 'bromodichloromethane', mcl: null, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'none', scoreViaGroup: 'tthm' },
  { canonical: 'dibromochloromethane', mcl: null, mclUnit: PPB, mclg: 60, mclgUnit: PPB, kind: 'none', scoreViaGroup: 'tthm' },
  { canonical: 'bromoform', mcl: null, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'none', scoreViaGroup: 'tthm' },
  { canonical: 'dichloroacetic acid', mcl: null, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'none', scoreViaGroup: 'haa5' },
  { canonical: 'trichloroacetic acid', mcl: null, mclUnit: PPB, mclg: 20, mclgUnit: PPB, kind: 'none', scoreViaGroup: 'haa5' },
  { canonical: 'monochloroacetic acid', mcl: null, mclUnit: PPB, mclg: 70, mclgUnit: PPB, kind: 'none', scoreViaGroup: 'haa5' },
  { canonical: 'dibromoacetic acid', mcl: null, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'none', scoreViaGroup: 'haa5' },
  { canonical: 'monobromoacetic acid', mcl: null, mclUnit: PPB, mclg: null, mclgUnit: PPB, kind: 'none', scoreViaGroup: 'haa5' },
  { canonical: 'bromate', mcl: 10, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'chlorite', mcl: 1, mclUnit: PPM, mclg: 0.8, mclgUnit: PPM, kind: 'mcl' },
  { canonical: 'chlorine', mcl: 4, mclUnit: PPM, mclg: 4, mclgUnit: PPM, kind: 'mrdl' },
  { canonical: 'chloramine', mcl: 4, mclUnit: PPM, mclg: 4, mclgUnit: PPM, kind: 'mrdl' },
  { canonical: 'chlorine dioxide', mcl: 0.8, mclUnit: PPM, mclg: 0.8, mclgUnit: PPM, kind: 'mrdl' },
  { canonical: 'benzene', mcl: 5, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'carbon tetrachloride', mcl: 5, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'trichloroethylene', mcl: 5, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'tetrachloroethylene', mcl: 5, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'vinyl chloride', mcl: 2, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'cis 1 2 dichloroethylene', mcl: 70, mclUnit: PPB, mclg: 70, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'atrazine', mcl: 3, mclUnit: PPB, mclg: 3, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'uranium', mcl: 30, mclUnit: PPB, mclg: 0, mclgUnit: PPB, kind: 'mcl' },
  { canonical: 'radium', mcl: 5, mclUnit: PCI, mclg: 0, mclgUnit: PCI, kind: 'mcl' },
  { canonical: 'gross alpha', mcl: 15, mclUnit: PCI, mclg: 0, mclgUnit: PCI, kind: 'mcl' },
  { canonical: 'pfoa', mcl: 4, mclUnit: PPT, mclg: 0, mclgUnit: PPT, kind: 'pfas-2024' },
  { canonical: 'pfos', mcl: 4, mclUnit: PPT, mclg: 0, mclgUnit: PPT, kind: 'pfas-2024' },
  { canonical: 'pfhxs', mcl: 10, mclUnit: PPT, mclg: 10, mclgUnit: PPT, kind: 'pfas-2024' },
  { canonical: 'pfna', mcl: 10, mclUnit: PPT, mclg: 10, mclgUnit: PPT, kind: 'pfas-2024' },
  { canonical: 'hfpo-da', mcl: 10, mclUnit: PPT, mclg: 10, mclgUnit: PPT, kind: 'pfas-2024' },
  { canonical: 'lithium', mcl: null, mclUnit: PPB, mclg: null, mclgUnit: PPB, kind: 'none' },
];

const BY_CANONICAL = new Map(SPECS.map((s) => [s.canonical, s]));

export function npdwrSpec(canonical: string): NpdwrSpec | null {
  return BY_CANONICAL.get(canonical) ?? null;
}

export function npdwrHasFederalMcl(canonical: string): boolean {
  const spec = npdwrSpec(canonical);
  return !!(spec && spec.mcl != null && spec.kind !== 'none');
}

export function npdwrMclgZero(canonical: string): boolean {
  const spec = npdwrSpec(canonical);
  return spec != null && spec.mclg === 0;
}
