/**
 * EPA Consumer Confidence Report finder URLs.
 *
 * The generic FYLCCR map (`sdwis.epa.gov/fylccr`) opens blank. Oracle APEX
 * page 103 accepts a pre-filtered state + system name.
 */

import { EPA_CCR_FINDER_URL } from '@/lib/epa-data';

/** APEX application 136, page 103 (Find Your Local CCR results). */
export const EPA_CCR_APEX_PAGE =
  'https://ordspub.epa.gov/ords/safewater/f?p=136:103::::RP,103:P103_STATE,P103_WATER_SYSTEM_NAME:';

export const EPA_CCR_FINDER_HELP =
  "EPA's finder opens a filtered list for this utility. Open the matching system, then use the CCR Website column if a link is listed. EPA does not host a PDF for every utility.";

/**
 * APEX `p` values are colon-delimited, and item values are comma-delimited
 * after URL decoding. Escape backslashes and commas so names such as
 * "BEVERLY HILLS-CITY, WATER DEPT." stay one filter value. Colons become
 * spaces because they split the `p` string itself.
 */
export function encodeEpaApexValue(value: string): string {
  const cleaned = String(value || '')
    .replace(/[:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,');
  return encodeURIComponent(cleaned);
}

export function isGenericEpaCcrFinderUrl(href?: string | null): boolean {
  const url = String(href || '').trim();
  if (!url) return true;
  return url === EPA_CCR_FINDER_URL || /sdwis\.epa\.gov\/fylccr/i.test(url);
}

export function epaCcrSearchUrl(
  stateCode: string | null | undefined,
  systemName: string | null | undefined,
): string {
  const state = String(stateCode || '')
    .trim()
    .toUpperCase();
  const name = String(systemName || '')
    .replace(/[:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!/^[A-Z]{2}$/.test(state) || name.length < 2) return EPA_CCR_FINDER_URL;
  return `${EPA_CCR_APEX_PAGE}${state},${encodeEpaApexValue(name)}`;
}

/** One-click Google search when EPA leaves the CCR Website column blank. */
export function ccrGoogleSearchUrl(
  systemName: string | null | undefined,
  stateCode: string | null | undefined,
): string | null {
  const name = String(systemName || '').replace(/\s+/g, ' ').trim();
  const state = String(stateCode || '').trim().toUpperCase();
  if (name.length < 2) return null;
  const q = state
    ? `"${name} ${state} Consumer Confidence Report"`
    : `"${name} Consumer Confidence Report"`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}
