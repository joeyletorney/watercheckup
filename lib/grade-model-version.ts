/** Published grading model. Bump when factor math or cap rules change. */
export const GRADE_MODEL_VERSION = '2026.12.14c';

/** Calendar day used for recency, open-notice, and lead-action-level drop. Tests may override. */
export const DEFAULT_GRADE_REFERENCE_ISO = '2026-12-11';

/** Lead and Copper Rule Improvements action level (ppb) takes effect this day. */
export const LEAD_ACTION_LEVEL_DROP_ISO = '2027-11-01';
export const LEAD_ACTION_LEVEL_PPB_CURRENT = 15;
export const LEAD_ACTION_LEVEL_PPB_LCRI = 10;

export function parseIsoDay(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

export function leadActionLevelPpb(reference: Date): number {
  return reference.getTime() >= parseIsoDay(LEAD_ACTION_LEVEL_DROP_ISO).getTime()
    ? LEAD_ACTION_LEVEL_PPB_LCRI
    : LEAD_ACTION_LEVEL_PPB_CURRENT;
}
