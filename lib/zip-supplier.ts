import zipLookupRaw from './zip-lookup.json';

type ZipRecord = { p: string; n: string; c?: string; s?: string; pop: number; src: string };

const ZIP_LOOKUP = zipLookupRaw as Record<string, ZipRecord>;

/**
 * Local community systems that the packaged ZIP map assigned to a nearby
 * megacity (largest-population wins). Prefer the city that actually matches
 * the ZIP.
 *
 * `lib/zip-lookup.json` itself is a generated nearest-system map (no in-repo
 * builder). Do not edit that artifact for one-off remaps — put them here.
 * Towns with no municipal CWS — e.g. 02330 Carver — are flagged in
 * `lib/zip-private-well.ts` rather than rewritten here, so the ZIP report can
 * say the mapped system is a neighbor, not the user’s.
 *
 * SE Massachusetts review (2026-12-04, `data/utilities.json` ECHO 2026-05-16):
 * - 02346 Middleborough was mapped to Taunton (MA4293000); the town CWS is
 *   MIDDLEBOROUGH WATER SUPPLY (MA4182000).
 * - 02766 Norton was mapped to Taunton; the town CWS is NORTON WATER
 *   DEPARTMENT (MA4218000).
 * Left alone (already correct, mixed service, or more than one local CWS):
 *   02324 Bridgewater MA4042000, 02333 East Bridgewater MA4083000,
 *   02338 Halifax MA4118000, 02341 Hanson MA4123000, 02364 Kingston
 *   MA4145000, 02379 West Bridgewater MA4322000, 02571/02538/02576 Wareham
 *   Fire District MA4310000, 02738 Marion MA4169000, 02702 Freetown Water
 *   Commission MA4102035, 02780/02718 Taunton MA4293000.
 *   02347 Lakeville → Taunton (no Lakeville municipal CWS; parts of town
 *   are on Taunton). 02717 East Freetown → New Bedford (Freetown CWS is at
 *   02702; mixed). 02767 Raynham → Taunton (Raynham Center MA4245000 and
 *   North Raynham MA4245002 both exist). 02367 Plympton / 02770 Rochester /
 *   02779 Berkley have no municipal CWS (well-only list).
 */
export const ZIP_SUPPLIER_OVERRIDES: Record<string, ZipRecord> = {
  '02346': {
    p: 'MA4182000',
    n: 'MIDDLEBOROUGH WATER SUPPLY',
    c: 'MIDDLEBOROUGH',
    s: 'MA',
    pop: 15350,
    src: 'GW',
  },
  '02766': {
    p: 'MA4218000',
    n: 'NORTON WATER DEPARTMENT',
    c: 'NORTON',
    s: 'MA',
    pop: 19161,
    src: 'GW',
  },
  '90210': {
    p: 'CA1910156',
    n: 'BEVERLY HILLS-CITY, WATER DEPT.',
    c: 'BEVERLY HILLS',
    s: 'CA',
    pop: 40121,
    src: 'SW',
  },
  '02101': {
    p: 'MA3035000',
    n: 'BOSTON WATER AND SEWER COMMISSION (MWRA)',
    c: 'BOSTON',
    s: 'MA',
    pop: 675647,
    src: 'SWP',
  },
  '01601': {
    p: 'MA2348000',
    n: 'WORCESTER DPWP, WATER SUPPLY DIVISION',
    c: 'WORCESTER',
    s: 'MA',
    pop: 206518,
    src: 'SW',
  },
  '01608': {
    p: 'MA2348000',
    n: 'WORCESTER DPWP, WATER SUPPLY DIVISION',
    c: 'WORCESTER',
    s: 'MA',
    pop: 206518,
    src: 'SW',
  },
  '14601': {
    p: 'NY2704518',
    n: 'ROCHESTER CITY',
    c: 'ROCHESTER',
    s: 'NY',
    pop: 210000,
    src: 'SW',
  },
  '14604': {
    p: 'NY2704518',
    n: 'ROCHESTER CITY',
    c: 'ROCHESTER',
    s: 'NY',
    pop: 210000,
    src: 'SW',
  },
  '48502': {
    p: 'MI0002310',
    n: 'FLINT, CITY OF',
    c: 'FLINT',
    s: 'MI',
    pop: 81252,
    src: 'SW',
  },
  '45401': {
    p: 'OH5703512',
    n: 'CITY OF DAYTON',
    c: 'DAYTON',
    s: 'OH',
    pop: 141527,
    src: 'GW',
  },
  /**
   * Coffee County, GA (FIPS 069) — missing from the packaged ZIP map.
   * Municipal CWS rows from `data/utilities.json` (ECHO SDWA 2026-12-15):
   *   GA0690000 AMBROSE, GA0690001 BROXTON, GA0690002 DOUGLAS, GA0690003 NICHOLLS.
   * West Green (31567) has no municipal CWS (only NTNCWS GA0690006 West Green
   * Elementary School), so it uses the county seat’s system, same nearest-CWS
   * rule as the packaged map. Do not use Douglas County / Douglasville
   * (GA097xxxx) — that is metro Atlanta, not Coffee County.
   */
  '31535': {
    p: 'GA0690002',
    n: 'DOUGLAS',
    c: 'DOUGLAS',
    s: 'GA',
    pop: 13684,
    src: 'GW',
  },
  '31519': {
    p: 'GA0690001',
    n: 'BROXTON',
    c: 'BROXTON',
    s: 'GA',
    pop: 1353,
    src: 'GW',
  },
  '31554': {
    p: 'GA0690003',
    n: 'NICHOLLS',
    c: 'NICHOLLS',
    s: 'GA',
    pop: 3514,
    src: 'GW',
  },
  '31567': {
    p: 'GA0690002',
    n: 'DOUGLAS',
    c: 'DOUGLAS',
    s: 'GA',
    pop: 13684,
    src: 'GW',
  },
  '31512': {
    p: 'GA0690000',
    n: 'AMBROSE',
    c: 'AMBROSE',
    s: 'GA',
    pop: 332,
    src: 'GW',
  },
};

const INVALID_ZIPS = new Set(['00000', '99999']);

export function isLookupableZip(zip: string): boolean {
  if (!/^\d{5}$/.test(zip)) return false;
  if (INVALID_ZIPS.has(zip)) return false;
  return true;
}

export function getZipSupplier(zip: string): ZipRecord | undefined {
  if (!isLookupableZip(zip)) return undefined;
  return ZIP_SUPPLIER_OVERRIDES[zip] ?? ZIP_LOOKUP[zip];
}

export function packagedZipSupplier(zip: string): ZipRecord | undefined {
  if (!isLookupableZip(zip)) return undefined;
  return ZIP_LOOKUP[zip];
}

/** Skip a cached ZIP report whose PWSID is not this override’s system. */
export function cachedBodyMatchesSupplierOverride(
  zip: string,
  body: { pwsid?: unknown } | null | undefined,
): boolean {
  const override = ZIP_SUPPLIER_OVERRIDES[zip];
  if (!override) return true;
  return String(body?.pwsid || '') === override.p;
}

const NON_COMMUNITY_NAME =
  /\b(school|church|gas station|gasoline|trailer|mobile home|\bmhp\b|campground|golf|cafe|restaurant|mart\b|store\b|hotel|motel|daycare|day care|elementary|ko[a]\b)\b/i;

export function looksLikeNonCommunitySystem(name: string, population = 0, typeCode = ''): boolean {
  const type = typeCode.toUpperCase();
  if (type === 'TNCWS' || type === 'NTNCWS') return true;
  if (population > 0 && population < 500 && NON_COMMUNITY_NAME.test(name)) return true;
  return NON_COMMUNITY_NAME.test(name) && population < 3300;
}

type EpaSystem = Record<string, unknown>;

function field(row: EpaSystem, key: string): unknown {
  return row[key] ?? row[key.toLowerCase()] ?? row[key.toUpperCase()] ?? null;
}

/**
 * When EPA returns several systems for a ZIP, keep the local community system
 * rather than the nearest city with the largest population.
 */
export function pickLocalCommunitySystem(systems: EpaSystem[], zip: string): EpaSystem | null {
  const scored = systems
    .map((sys) => {
      const pwsid = String(field(sys, 'pwsid') || field(sys, 'PWSID') || '');
      const name = String(field(sys, 'pws_name') || field(sys, 'PWS_NAME') || '');
      const type = String(field(sys, 'pws_type_code') || field(sys, 'PWS_TYPE_CODE') || 'CWS');
      const pop = parseInt(String(field(sys, 'population_served_count') || field(sys, 'POPULATION_SERVED_COUNT') || '0'), 10) || 0;
      const city = String(field(sys, 'city_name') || field(sys, 'CITY_NAME') || '');
      return { sys, pwsid, name, type, pop, city };
    })
    .filter((row) => row.pwsid && row.type.toUpperCase() !== 'TNCWS' && row.type.toUpperCase() !== 'NTNCWS')
    .filter((row) => !looksLikeNonCommunitySystem(row.name, row.pop, row.type));

  if (!scored.length) return null;

  const override = ZIP_SUPPLIER_OVERRIDES[zip];
  if (override) {
    const hit = scored.find((row) => row.pwsid.toUpperCase() === override.p.toUpperCase());
    if (hit) return hit.sys;
  }

  scored.sort((a, b) => {
    const aCws = a.type.toUpperCase() === 'CWS' ? 1 : 0;
    const bCws = b.type.toUpperCase() === 'CWS' ? 1 : 0;
    if (aCws !== bCws) return bCws - aCws;
    const aLocal = a.pop > 0 && a.pop < 2_000_000 ? 1 : 0;
    const bLocal = b.pop > 0 && b.pop < 2_000_000 ? 1 : 0;
    if (aLocal !== bLocal) return bLocal - aLocal;
    return b.pop - a.pop;
  });

  return scored[0]?.sys ?? null;
}
