/**
 * Last-good guards for live EPA ZIP reports.
 * Empty or garbage EPA responses must not replace a previously good report.
 */

export type LiveWaterPayload = Record<string, unknown>;

const PWSID_RE = /^[A-Z]{2}[A-Z0-9]{5,}$/i;

export function isSaneLastGoodPayload(body: unknown): body is LiveWaterPayload {
  if (!body || typeof body !== 'object') return false;
  const row = body as LiveWaterPayload;
  if (row.violationCoverage !== 'available') return false;
  if (typeof row.pwsid !== 'string' || !PWSID_RE.test(row.pwsid.trim())) return false;
  if (typeof row.systemName !== 'string' || row.systemName.trim().length < 2) return false;
  if (!Array.isArray(row.contaminants)) return false;
  if (typeof row.score !== 'number' || !Number.isFinite(row.score) || row.score < 0 || row.score > 100) {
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
