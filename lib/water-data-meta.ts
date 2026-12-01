import { UTILITIES_DATA_LASTMOD } from './sitemap-dates';

/**
 * Update the label (and optionally env) when you replace `lib/ucmr5.json`.
 * Override in production: WATERCHECKUP_UCMR_SNAPSHOT_LABEL="June 2025"
 */
export const UCMR5_SNAPSHOT_LABEL_DEFAULT = 'April 2025';

export const SDWIS_LIVE_NOTE =
  'Violations and lead/copper samples are loaded live from EPA Envirofacts (refreshed on EPA’s publishing schedule).';

export const OFFICIAL_LINKS = {
  ccr: 'https://www.epa.gov/ccr',
  ucmrData: 'https://www.epa.gov/dwucmr/occurrence-data-unregulated-contaminant-monitoring-rule',
  sdwis: 'https://www.epa.gov/dwsdwa',
} as const;

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export function isoToMonthYear(iso: string): string {
  const [year, month] = iso.split('-').map((part) => Number(part));
  if (!year || !month || month < 1 || month > 12) return iso;
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

export function getUcmrSnapshotLabel(): string {
  return process.env.WATERCHECKUP_UCMR_SNAPSHOT_LABEL?.trim() || UCMR5_SNAPSHOT_LABEL_DEFAULT;
}

/** SDWIS catalog baked into data/utilities.json (UTILITIES_DATA_LASTMOD). */
export function getSdwisCatalogMonthYear(): string {
  return isoToMonthYear(UTILITIES_DATA_LASTMOD);
}

/** Visible homepage line: EPA records through <UCMR snapshot>, checked <SDWIS catalog month>. */
export function getEpaRecordsFreshnessLine(): string {
  return `EPA records through ${getUcmrSnapshotLabel()}, checked ${getSdwisCatalogMonthYear()}`;
}

export function getDataUpdatedLine(): string {
  return `Updated ${getUcmrSnapshotLabel()}`;
}

export function getDataFreshness() {
  return {
    ucmr5SnapshotLabel: getUcmrSnapshotLabel(),
    sdwisLiveNote: SDWIS_LIVE_NOTE,
    sdwisCatalogMonthYear: getSdwisCatalogMonthYear(),
    links: OFFICIAL_LINKS,
  };
}
