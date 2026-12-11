/**
 * EPA Envirofacts VIOLATION /count overlay (REQUESTRECORDCOUNT).
 *
 * This is the same lifetime-row source used for Compliance scoring and
 * /worst-violations ranking. It is not the packaged ECHO enforcement-CSV
 * row count in data/utilities.json (getPackagedViolationCount).
 *
 * Counts were retrieved from
 * https://data.epa.gov/efservice/VIOLATION/PWSID/{id}/count
 * (see data/epa-data-as-of.json envirofactsViolationCounts.asOf).
 * A missing PWSID is unknown, not zero.
 */

import overlayRaw from '@/data/epa-violation-counts.json';

type OverlayFile = {
  generatedAt?: string;
  byPwsid: Record<string, { count: number }>;
};

const OVERLAY = overlayRaw as OverlayFile;

/** Envirofacts VIOLATION row count for a PWSID, or null if not in the overlay. */
export function getEnvirofactsViolationCount(pwsid: string): number | null {
  const id = pwsid.trim().toUpperCase();
  if (!id) return null;
  const row = OVERLAY.byPwsid[id];
  if (!row || !Number.isFinite(row.count) || row.count < 0) return null;
  return row.count;
}
