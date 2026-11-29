/**
 * SimpleLab (Tap Score) — Awin affiliate URLs.
 *
 * **Option A (recommended):** Paste full URLs from Awin → Toolbox → Link Builder
 * (or Advertiser → SimpleLab → Promote), one per destination.
 *   NEXT_PUBLIC_SIMPLELAB_AWIN_URL
 *   NEXT_PUBLIC_SIMPLELAB_AWIN_WELL_URL
 *   NEXT_PUBLIC_SIMPLELAB_AWIN_CITY_URL
 *
 * **Option B:** Set your publisher ID + SimpleLab’s advertiser ID on Awin (`awinmid`).
 * We build: https://www.awin1.com/cread.php?awinmid=…&awinaffid=…&ued=…
 *   NEXT_PUBLIC_AWIN_PUBLISHER_ID   — number next to your name (e.g. 2847509)
 *   NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID — on SimpleLab’s programme page in Awin (Advertiser / programme ID)
 *
 * Find `awinmid`: Awin → Advertisers → open SimpleLab / Tap Score → programme details or URL often shows the merchant ID.
 *
 * If nothing is set, home/well/city fall back to Awin deep links with advertiser 92253
 * and publisher 2847509 (override with env if needed).
 */

/** Awin advertiser ID for SimpleLab / Tap Score. */
export const AWIN_SIMPLELAB_MERCHANT_ID_DEFAULT = '92253';
/** WaterCheckup Awin publisher ID. */
export const AWIN_PUBLISHER_ID_DEFAULT = '2847509';

const DEST_HOME = 'https://mytapscore.com/';
const DEST_WELL = 'https://mytapscore.com/collections/well-water-tests';
const DEST_CITY_TESTS = 'https://mytapscore.com/collections/city-water-tests';

function awinCreadUrl(destination: string, mid: string, aff: string): string {
  const ued = encodeURIComponent(destination);
  return `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${aff}&ued=${ued}`;
}

function awinId(envValue: string | undefined, fallback: string): string {
  const value = envValue?.trim();
  if (value && /^\d+$/.test(value)) return value;
  return fallback;
}

/** Build an Awin deep link. Uses env IDs when set, otherwise 92253 / 2847509. */
export function buildAwinDeepLink(destination: string): string {
  const aff = awinId(process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID, AWIN_PUBLISHER_ID_DEFAULT);
  const mid = awinId(process.env.NEXT_PUBLIC_AWIN_SIMPLELAB_MERCHANT_ID, AWIN_SIMPLELAB_MERCHANT_ID_DEFAULT);
  return awinCreadUrl(destination, mid, aff);
}

const FALLBACK_HOME = awinCreadUrl(
  DEST_HOME,
  AWIN_SIMPLELAB_MERCHANT_ID_DEFAULT,
  AWIN_PUBLISHER_ID_DEFAULT,
);
const FALLBACK_WELL = awinCreadUrl(
  DEST_WELL,
  AWIN_SIMPLELAB_MERCHANT_ID_DEFAULT,
  AWIN_PUBLISHER_ID_DEFAULT,
);
/** Default Awin click URL → Tap Score city-water-tests collection (WaterCheckup publisher). */
const FALLBACK_CITY_TESTS = awinCreadUrl(
  DEST_CITY_TESTS,
  AWIN_SIMPLELAB_MERCHANT_ID_DEFAULT,
  AWIN_PUBLISHER_ID_DEFAULT,
);

function resolveUrl(
  explicit: string | undefined,
  destination: string,
  fallback: string,
): string {
  const full = explicit?.trim();
  if (full) return full;
  return buildAwinDeepLink(destination) || fallback;
}

function hostnameOf(href: string): string | null {
  try {
    return new URL(href).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

function tapScoreDestination(href: string): string | null {
  const dest = href.trim();
  if (!dest) return null;
  const host = hostnameOf(dest);
  if (!host) return null;
  if (host === 'mytapscore.com') return dest;
  if (host === 'awin1.com') {
    try {
      const ued = new URL(dest).searchParams.get('ued')?.trim();
      if (ued && hostnameOf(ued) === 'mytapscore.com') return ued;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Wrap any mytapscore.com URL in the Awin deep link. Leaves non-Tap Score URLs
 * unchanged (including Amazon). Already-wrapped Awin deep links are rebuilt with
 * the current publisher / advertiser IDs so they are not double-wrapped.
 */
export function tapScoreUrl(destination: string): string {
  const target = tapScoreDestination(destination);
  if (!target) return destination;
  return buildAwinDeepLink(target);
}

export const SIMPLELAB_HOME_URL = resolveUrl(
  process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_URL,
  DEST_HOME,
  FALLBACK_HOME,
);

export const SIMPLELAB_WELL_TESTS_URL = resolveUrl(
  process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_WELL_URL,
  DEST_WELL,
  FALLBACK_WELL,
);

/** Municipal / city water mail-in panels (Tap Score). Override with NEXT_PUBLIC_SIMPLELAB_AWIN_CITY_URL if needed. */
export const SIMPLELAB_CITY_TESTS_URL = resolveUrl(
  process.env.NEXT_PUBLIC_SIMPLELAB_AWIN_CITY_URL,
  DEST_CITY_TESTS,
  FALLBACK_CITY_TESTS,
);
