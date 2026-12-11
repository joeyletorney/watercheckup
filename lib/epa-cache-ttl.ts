/**
 * Live EPA lookup cache windows.
 *
 * Packaged snapshots refresh on a weekly GitHub Action (PR for Joe to approve).
 * Live Envirofacts / ECHO pulls on ZIP lookup use these TTLs so EPA is not
 * hammered, while last-good outlives the hot cache if EPA is down.
 */

/** Next.js fetch revalidate + Vercel Runtime Cache for a successful ZIP report. */
export const LIVE_EPA_REVALIDATE_SEC = 7 * 24 * 3600;

/** CDN `s-maxage` for a successful live ZIP report (matches runtime cache). */
export const LIVE_EPA_S_MAXAGE_SEC = LIVE_EPA_REVALIDATE_SEC;

/** Stale-while-revalidate window on the CDN after s-maxage. */
export const LIVE_EPA_SWR_SEC = 24 * 3600;

/** Last fully successful EPA-backed ZIP report. Longer than the hot cache. */
export const LAST_GOOD_TTL_SEC = 21 * 24 * 3600;

export const LIVE_EPA_CACHE_DAYS = LIVE_EPA_REVALIDATE_SEC / 86400;

export function liveEpaCacheDaysLabel(): string {
  const days = LIVE_EPA_CACHE_DAYS;
  if (days === 1) return '1 day';
  if (Number.isInteger(days)) return `${days} days`;
  return `${days} days`;
}
