import { UTILITIES_DATA_LASTMOD } from './sitemap-dates';

/**
 * Update the label (and optionally env) when you replace `lib/ucmr5.json`.
 * Override in production: WATERCHECKUP_UCMR_SNAPSHOT_LABEL="June 2025"
 *
 * Current packaged file is EPA's final UCMR5 occurrence dataset (released
 * August 2026; sample collection dates through 17 June 2026).
 */
export const UCMR5_SNAPSHOT_LABEL_DEFAULT = 'August 2026';

/** Editorial date for this copy pass — not a dataset vintage. */
export const PAGE_UPDATED_LABEL = 'Page updated Dec 2026';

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

/** Long date from an ISO calendar day (`2026-05-16` → `May 16, 2026`). */
export function isoToLongDate(iso: string): string {
  const [year, month, day] = iso.split('-').map((part) => Number(part));
  if (!year || !month || month < 1 || month > 12 || !day || day < 1 || day > 31) return iso;
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

/**
 * Visible “data as of” date for utility / ZIP / contaminant results.
 * `UTILITIES_DATA_LASTMOD` is the packaged SDWIS catalog day and matches
 * `generatedAt` on `data/utilities.json`. Update both when the snapshot is replaced.
 */
export function getUtilityDataAsOfDate(): string {
  return isoToLongDate(UTILITIES_DATA_LASTMOD);
}

export function getUtilityDataAsOfLine(): string {
  return `Utility data as of ${getUtilityDataAsOfDate()}`;
}

export function getUcmrSnapshotLabel(): string {
  return process.env.WATERCHECKUP_UCMR_SNAPSHOT_LABEL?.trim() || UCMR5_SNAPSHOT_LABEL_DEFAULT;
}

/** SDWIS catalog baked into data/utilities.json (UTILITIES_DATA_LASTMOD). */
export function getSdwisCatalogMonthYear(): string {
  return isoToMonthYear(UTILITIES_DATA_LASTMOD);
}

/** Real packaged UCMR5 vintage — do not retitle this to a later month without replacing lib/ucmr5.json. */
export function getUcmrVintageLine(): string {
  return `EPA UCMR5 PFAS testing 2023–2025 (EPA final dataset, ${getUcmrSnapshotLabel()}; results through June 2026)`;
}

export function getPageUpdatedLine(): string {
  return PAGE_UPDATED_LABEL;
}

/** Homepage lookup line: packaged UCMR vintage + live ZIP lookup, not a catalog month. */
export function getEpaRecordsFreshnessLine(): string {
  return `EPA UCMR5 final dataset ${getUcmrSnapshotLabel()} · live SDWIS/ECHO records checked when you look up a ZIP`;
}

/** Rankings / best-cities first-screen dates: editorial pass, then real UCMR vintage. */
export function getDataUpdatedLine(): string {
  return `${getPageUpdatedLine()} · ${getUcmrVintageLine()}`;
}

export function getDataFreshness() {
  return {
    ucmr5SnapshotLabel: getUcmrSnapshotLabel(),
    sdwisLiveNote: SDWIS_LIVE_NOTE,
    sdwisCatalogMonthYear: getSdwisCatalogMonthYear(),
    links: OFFICIAL_LINKS,
  };
}
