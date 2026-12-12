/**
 * Last-good guards for live EPA ZIP reports.
 * Empty or garbage EPA responses must not replace a previously good report.
 */

import { isUngraded } from './water-grade';

export type LiveWaterPayload = Record<string, unknown>;

/**
 * SDWIS PWSID is usually 2-letter state + 7 chars (NY7003493). Some rows are
 * 9-digit numeric (101600009) or longer primacy prefixes (UTAH18026).
 */
export function isPlausiblePwsid(value: string): boolean {
  const id = value.trim();
  if (id.length < 5 || id.length > 15) return false;
  return /^[A-Z0-9]+$/i.test(id);
}

export function isSaneLastGoodPayload(body: unknown): body is LiveWaterPayload {
  if (!body || typeof body !== 'object') return false;
  const row = body as LiveWaterPayload;
  if (row.violationCoverage !== 'available') return false;
  if (typeof row.pwsid !== 'string' || !isPlausiblePwsid(row.pwsid)) return false;
  if (typeof row.systemName !== 'string' || row.systemName.trim().length < 2) return false;
  if (!Array.isArray(row.contaminants)) return false;
  const ungraded = typeof row.grade === 'string' && isUngraded(row.grade);
  if (ungraded) {
    if (row.score != null) return false;
  } else if (typeof row.score !== 'number' || !Number.isFinite(row.score) || row.score < 0 || row.score > 100) {
    return false;
  }
  if (row.rawViolations !== undefined && !Array.isArray(row.rawViolations)) return false;
  return true;
}

/**
 * True when the live violation pull should not replace last-good:
 * non-array, unusable rows, or a blank list that would wipe known records.
 */
export function liveViolationsLookEmptyOrGarbage(live: unknown, lastGoodRaw: unknown): boolean {
  if (!Array.isArray(live)) return true;
  if (live.length === 0 && Array.isArray(lastGoodRaw) && lastGoodRaw.length > 0) return true;
  if (live.length > 0 && !live.some((row) => row && typeof row === 'object')) return true;
  return false;
}
