/**
 * Per-dataset “data as of” dates for packaged EPA files.
 * Refresh scripts rewrite `data/epa-data-as-of.json`; UI helpers read it.
 * Never invent numbers — dates here must match a file that is actually in the repo.
 */

import metaRaw from '@/data/epa-data-as-of.json';

export type EpaDatasetId =
  | 'utilities'
  | 'ucmr5'
  | 'lcr'
  | 'zipLookup'
  | 'envirofactsViolationCounts'
  | 'lcrLeadOverlays';

export type EpaDatasetAsOf = {
  id: EpaDatasetId;
  asOf: string;
  generatedAt?: string;
  snapshotLabel?: string;
  collectionStart?: string;
  collectionEnd?: string;
  recordCount: number;
  source: string;
  sourceUrl?: string;
  note?: string;
};

export type EpaDataAsOfFile = {
  utilities: EpaDatasetAsOf;
  ucmr5: EpaDatasetAsOf;
  lcr: EpaDatasetAsOf;
  zipLookup: EpaDatasetAsOf;
  envirofactsViolationCounts: EpaDatasetAsOf;
  lcrLeadOverlays: EpaDatasetAsOf;
};

export const EPA_DATA_AS_OF = metaRaw as EpaDataAsOfFile;

/** Packaged SDWIS/ECHO catalog day — sitemap lastmod and “Utility data as of”. */
export const UTILITIES_DATA_LASTMOD = EPA_DATA_AS_OF.utilities.asOf;

/** EPA UCMR5 occurrence-file publication month shown in the UI. */
export const UCMR5_SNAPSHOT_LABEL_DEFAULT =
  EPA_DATA_AS_OF.ucmr5.snapshotLabel || 'August 2026';

export function getEpaDatasetAsOf(id: EpaDatasetId): EpaDatasetAsOf {
  return EPA_DATA_AS_OF[id];
}

export function isoDay(value: string | undefined): string | null {
  if (!value) return null;
  const day = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null;
}
