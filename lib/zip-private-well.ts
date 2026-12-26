/**
 * Zip codes whose packaged map points at a neighboring (or non-community)
 * public water system because the zip code’s own town has no municipal CWS
 * in EPA SDWIS.
 *
 * How `lib/zip-lookup.json` was built
 * -----------------------------------
 * The 21k-ZIP file was committed in dff2f7e (“Add 21k ZIP lookup for
 * national coverage”) as a generated artifact. There is no remaining
 * build script in this repo. Runtime comments document the rule that
 * produced it:
 *
 * - `lib/city-pwsid.ts`: the ZIP map “prefers the largest nearby supplier”
 *   (Boston/Worcester inherited Raynham Center; Rochester inherited a
 *   North Salem school).
 * - `lib/zip-supplier.ts` / live lookup: when the local map misses, EPA
 *   Envirofacts is queried by `WATER_SYSTEM/ZIP_CODE`, then
 *   `GEOGRAPHIC_AREA/ZIP_CODE_SERVED` (a geographic / nearest-system
 *   cascade — not a county-largest fallback). Plymouth County’s largest
 *   CWS is Brockton, but ZIP 02330 (Carver) was assigned Middleborough,
 *   which is the adjacent town, not the county max.
 *
 * The map stores the *utility’s* admin city (`c`), not the zip code’s
 * USPS town. City mismatch is therefore common for regional systems
 * that genuinely serve the town (WSSC, MWRA, NYC, Taunton-in-Lakeville,
 * New Bedford-in-Acushnet). Auto-flagging those would mislabel households
 * that are on town water.
 *
 * This file is the conservative alternative: an explicit, hand-reviewed
 * override list. A ZIP is listed only when:
 * 1. `data/utilities.json` has no municipal-scale CWS named for that
 *    town (no WATER DEPARTMENT / WATER SUPPLY / WATER DIVISION /
 *    FIRE DISTRICT serving the town; school, store, HOA, and restaurant
 *    NTNCWS/TNCWS rows do not count), and
 * 2. `zip-lookup.json` assigned a neighboring town’s municipal system
 *    (or a non-community row such as a restaurant) instead.
 *
 * Not flagged here (neighbor remap of a town that *has* a CWS belongs in
 * `ZIP_SUPPLIER_OVERRIDES`, not this well-only list):
 * - 02346 Middleborough → Taunton: remapped to MA4182000 in zip-supplier.
 * - 02766 Norton → Taunton: remapped to MA4218000 in zip-supplier.
 * - 02767 Raynham → Taunton (Raynham Center MA4245000 and North Raynham
 *   MA4245002 both exist — not a single clear remap).
 * - 02347 Lakeville → Taunton (no Lakeville municipal CWS, but parts of
 *   Lakeville are served by Taunton — not reliable as “wells only”).
 * - 02717 East Freetown → New Bedford (Freetown has a water commission
 *   at 02702; mixed service).
 *
 * Reviewed 2026-12-04 against `data/utilities.json` (ECHO SDWA snapshot
 * 2026-05-16) and `lib/zip-lookup.json`.
 */

export type PrivateWellNearestSystem = {
  pwsid: string;
  name: string;
  city: string;
  href: string;
  pop: number;
  src: string;
};

export type PrivateWellZipRecord = {
  town: string;
  state: string;
  nearest: PrivateWellNearestSystem;
};

const MIDDLEBOROUGH: PrivateWellNearestSystem = {
  pwsid: 'MA4182000',
  name: 'MIDDLEBOROUGH WATER SUPPLY',
  city: 'MIDDLEBOROUGH',
  href: '/utilities/ma/middleborough-water-supply',
  pop: 15350,
  src: 'GW',
};

const TAUNTON: PrivateWellNearestSystem = {
  pwsid: 'MA4293000',
  name: 'TAUNTON WATER DIVISION',
  city: 'TAUNTON',
  href: '/utilities/ma/taunton-water-division',
  pop: 62165,
  src: 'SW',
};

const DOUGLAS_GA: PrivateWellNearestSystem = {
  pwsid: 'GA0690002',
  name: 'DOUGLAS',
  city: 'DOUGLAS',
  href: '/utilities/ga/douglas',
  pop: 13684,
  src: 'GW',
};

/**
 * Hand-reviewed zip codes with no municipal public water system in EPA
 * records. Start with 02330 Carver; the rest are the same nearest-system
 * fallback in neighboring Plymouth/Bristol towns.
 *
 * 31567 West Green, GA was absent from the packaged ZIP map (live lookup
 * 404'd). Coffee County SDWIS has no municipal CWS for West Green (only
 * NTNCWS GA0690006 West Green Elementary School), so this is a well-area
 * ZIP with City of Douglas as the nearest neighbor — not West Green’s own
 * supply.
 */
export const PRIVATE_WELL_ZIP_OVERRIDES: Record<string, PrivateWellZipRecord> = {
  '02330': { town: 'Carver', state: 'MA', nearest: MIDDLEBOROUGH },
  '02366': { town: 'South Carver', state: 'MA', nearest: MIDDLEBOROUGH },
  '02367': { town: 'Plympton', state: 'MA', nearest: MIDDLEBOROUGH },
  '02770': { town: 'Rochester', state: 'MA', nearest: MIDDLEBOROUGH },
  '02779': { town: 'Berkley', state: 'MA', nearest: TAUNTON },
  '31567': { town: 'West Green', state: 'GA', nearest: DOUGLAS_GA },
};

export const PRIVATE_WELL_SDWA_NOTE =
  "Private wells aren't covered by EPA's Safe Drinking Water Act testing.";

export const PRIVATE_WELL_GUIDE_HREF = '/well';
export const PRIVATE_WELL_BLOG_HREF = '/blog/private-well-water-testing-101';

export function privateWellHeadline(town: string): string {
  return `We didn't find a public water system for ${town} in EPA records — most homes here likely use a private well.`;
}

export function privateWellNearestSentence(systemDisplayName: string): string {
  return `If you're on town water, the nearest system on record is ${systemDisplayName}.`;
}

export type PrivateWellAreaPayload = {
  town: string;
  state: string;
  headline: string;
  sdwaNote: string;
  nearestSystemName: string;
  nearestSystemDisplayName: string;
  nearestPwsid: string;
  nearestHref: string;
};

function displaySystemName(name: string): string {
  return name
    .toLowerCase()
    .split(/\s+/)
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(' ');
}

export function getPrivateWellZip(zip: string): PrivateWellZipRecord | undefined {
  if (!/^\d{5}$/.test(zip)) return undefined;
  return PRIVATE_WELL_ZIP_OVERRIDES[zip];
}

export function getPrivateWellAreaPayload(zip: string): PrivateWellAreaPayload | undefined {
  const row = getPrivateWellZip(zip);
  if (!row) return undefined;
  const nearestSystemDisplayName = displaySystemName(row.nearest.name);
  return {
    town: row.town,
    state: row.state,
    headline: privateWellHeadline(row.town),
    sdwaNote: PRIVATE_WELL_SDWA_NOTE,
    nearestSystemName: row.nearest.name,
    nearestSystemDisplayName,
    nearestPwsid: row.nearest.pwsid,
    nearestHref: row.nearest.href,
  };
}

/**
 * Cached ZIP reports predate the well override. Serving them with the new
 * notice would label Crane Brook (02366) as Middleborough Water Supply.
 * Only reuse a cache hit when the stored PWSID is the documented neighbor.
 */
export function cachedBodyMatchesPrivateWellOverride(
  zip: string,
  body: { pwsid?: unknown } | null | undefined,
): boolean {
  const well = getPrivateWellZip(zip);
  if (!well) return true;
  return String(body?.pwsid || '') === well.nearest.pwsid;
}

export function flaggedPrivateWellZips(): string[] {
  return Object.keys(PRIVATE_WELL_ZIP_OVERRIDES).sort();
}
