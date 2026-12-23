import { LIVE_EPA_CACHE_DAYS, liveEpaCacheDaysLabel } from './epa-cache-ttl';
import {
  EPA_DATA_AS_OF,
  UCMR5_SNAPSHOT_LABEL_DEFAULT,
  UTILITIES_DATA_LASTMOD,
} from './epa-data-as-of';

export { UCMR5_SNAPSHOT_LABEL_DEFAULT, UTILITIES_DATA_LASTMOD };

/**
 * Override in production: WATERCHECKUP_UCMR_SNAPSHOT_LABEL="June 2025"
 *
 * The packaged file vintage lives in data/epa-data-as-of.json and is rewritten
 * when `npm run refresh-epa-data` replaces lib/ucmr5.json.
 */

/** Editorial date for this copy pass — not a dataset vintage. */
export const PAGE_UPDATED_LABEL = 'Page updated Dec 2026';

export const SDWIS_LIVE_NOTE =
  `Violations and lead/copper samples are loaded live from EPA Envirofacts (cached up to ${liveEpaCacheDaysLabel()}).`;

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

function ucmrCollectionEndMonthYear(): string {
  const end = EPA_DATA_AS_OF.ucmr5.collectionEnd;
  return end ? isoToMonthYear(end) : 'June 2026';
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
  return `EPA UCMR5 PFAS testing 2023–2025 (EPA final dataset, ${getUcmrSnapshotLabel()}; results through ${ucmrCollectionEndMonthYear()})`;
}

/**
 * ZIP/report-card note: a UCMR 5 sample year is the scheduled testing round,
 * not a stale website date. Uses the year's range already on the card; does
 * not invent a year.
 */
export function getUcmrSampleYearClarification(sampleYearRange?: string | null): string {
  const sample = String(sampleYearRange || '').trim();
  const suchAs = /^(2023|2024|2025)$/.test(sample) ? ` (such as ${sample})` : '';
  return `UCMR 5 sample years${suchAs} show when EPA ran this utility's scheduled nationwide testing round (2023 to 2025). That is not a website update date.`;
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

export function getLiveSdwisCacheLine(): string {
  return `Successful live SDWIS lookups are cached for up to ${liveEpaCacheDaysLabel()}`;
}

export function getDataFreshness() {
  return {
    ucmr5SnapshotLabel: getUcmrSnapshotLabel(),
    sdwisLiveNote: SDWIS_LIVE_NOTE,
    sdwisCatalogMonthYear: getSdwisCatalogMonthYear(),
    liveCacheDays: LIVE_EPA_CACHE_DAYS,
    datasets: {
      utilities: EPA_DATA_AS_OF.utilities.asOf,
      ucmr5: EPA_DATA_AS_OF.ucmr5.asOf,
      lcr: EPA_DATA_AS_OF.lcr.asOf,
      envirofactsViolationCounts: EPA_DATA_AS_OF.envirofactsViolationCounts.asOf,
      lcrLeadOverlays: EPA_DATA_AS_OF.lcrLeadOverlays.asOf,
    },
    links: OFFICIAL_LINKS,
  };
}
