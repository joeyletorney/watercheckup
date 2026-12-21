/**
 * EPA SDWIS / drinking-water reference helpers (URLs and regulated limits used across reports).
 * Live violation chemistry still comes from your APIs and bundled UCMR data — this module is link + constant glue.
 */

/** Regulated PFAS MCLs under EPA rules (ppt), for display next to UCMR-style numbers. */
export const EPA_REGULATED_PFAS_MCL_PPT: Record<string, number> = {
  PFOA: 4,
  PFOS: 4,
  PFNA: 10,
  PFHxS: 10,
  'HFPO-DA': 10,
};

export const EPA_REFERENCE_LINKS = {
  sdwisAbout: 'https://www.epa.gov/sdwa',
  ucmr: 'https://www.epa.gov/dwucmr',
  consumerConfidence: 'https://www.epa.gov/ccr',
  pfasNpdwr: 'https://www.epa.gov/sdwa/and-polyfluoroalkyl-substances-pfas',
  leadInfo: 'https://www.epa.gov/ground-water-and-drinking-water/basic-information-about-lead-drinking-water',
  lcri: 'https://www.epa.gov/ground-water-and-drinking-water/lead-and-copper-rule-improvements',
  npdwr: 'https://www.epa.gov/ground-water-and-drinking-water/national-primary-drinking-water-regulations',
} as const;

/** EPA health goal (MCLG) for lead in drinking water — no safe exposure level. */
export const EPA_LEAD_MCLG_UGL = 0;
/** Lead and Copper Rule 90th-percentile action level (µg/L / ppb). */
export const EPA_LEAD_ACTION_LEVEL_UGL = 15;
/** Lead and Copper Rule Improvements (Oct 2024) action level (µg/L / ppb). */
export const EPA_LCRI_ACTION_LEVEL_UGL = 10;
/** One-sentence note used wherever copy explains the current 15 ppb lead action level. */
export const LEAD_ACTION_LEVEL_DROP_NOTE =
  `That action level drops to ${EPA_LCRI_ACTION_LEVEL_UGL} ppb on November 1, 2027.`;
/** Lead and Copper Rule 90th-percentile copper action level (µg/L / ppb). */
export const EPA_COPPER_ACTION_LEVEL_UGL = 1300;

/** EPA Find Your Local CCR tool (cannot be iframed; EPA sends X-Frame-Options: DENY). */
export const EPA_CCR_FINDER_URL = 'https://sdwis.epa.gov/fylccr';

/** Federal SDWIS public PWS search → report for a given PWSID (same pattern as `app/epa/sdwis/[pwsid]`). */
export function sdwisPublicReportUrl(pwsid: string): string {
  const id = encodeURIComponent(pwsid.trim());
  return `https://sdwis.epa.gov/ords/sfdw_pub/f?p=SDWIS_FED_REPORTS_PUBLIC:PWS_SEARCH::::::PWSID:${id}`;
}

/** EPA ECHO Detailed Facility Report for a public water system ID. */
export function echoFacilityUrl(pwsid: string): string {
  return `https://echo.epa.gov/detailed-facility-report?fid=${encodeURIComponent(pwsid.trim())}&sys=SDWIS`;
}

/** Internal shortcut page that sends readers to EPA.gov (EPA blocks iframes). */
export function internalSdwisPath(pwsid: string): string {
  return `/epa/sdwis/${encodeURIComponent(pwsid.trim())}`;
}

/**
 * EPA Envirofacts `/rows/{start}:{end}` is 0-indexed and inclusive on both ends.
 * `rows/1:50` skips the first record. `rows/1:1` returns nothing when a table
 * has only one row (for example a single WATER_SYSTEM match).
 */
export function envirofactsRowRange(firstIndexZeroBased: number, lastIndexZeroBased: number): string {
  const start = Math.max(0, Math.floor(firstIndexZeroBased));
  const end = Math.max(start, Math.floor(lastIndexZeroBased));
  return `rows/${start}:${end}`;
}

/** Envirofacts default page size for live VIOLATION pulls. 50 truncated Denver (128), Mesa (100), Chandler (178). */
export const ENVIROFACTS_DEFAULT_PAGE_SIZE = 500;
export const ENVIROFACTS_MAX_ROWS = 10_000;

/**
 * Walk Envirofacts `/rows/{start}:{end}` pages until a short page or maxRows.
 * A null page is an outage: return null so callers keep last-good data instead
 * of treating a truncated pull as complete.
 */
export async function collectEnvirofactsPages<T>(
  fetchRange: (firstInclusive: number, lastInclusive: number) => Promise<T[] | null>,
  pageSize = ENVIROFACTS_DEFAULT_PAGE_SIZE,
  maxRows = ENVIROFACTS_MAX_ROWS,
): Promise<T[] | null> {
  const size = Math.max(1, Math.floor(pageSize));
  const cap = Math.max(size, Math.floor(maxRows));
  const all: T[] = [];
  for (let start = 0; start < cap; start += size) {
    const last = Math.min(start + size - 1, cap - 1);
    const page = await fetchRange(start, last);
    if (!Array.isArray(page)) return null;
    all.push(...page);
    if (page.length < size) break;
  }
  return all;
}
