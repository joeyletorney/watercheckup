/**
 * Build-time "State of U.S. Tap Water 2026" totals — computed from packaged
 * EPA UCMR5, LCR, ZIP, and city-guide files. Do not hardcode headline numbers
 * on the page; read them from getStateOfTapWater2026() so they stay in sync
 * with the data files.
 */

import { CITIES } from '@/app/water/[city]/cities-data';
import {
  EPA_LEAD_ACTION_LEVEL_UGL,
  EPA_LCRI_ACTION_LEVEL_UGL,
  EPA_REGULATED_PFAS_MCL_PPT,
  EPA_REFERENCE_LINKS,
} from '@/lib/epa-data';
import { decodePfasMonitoring } from '@/lib/pfas-monitoring';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import { getCityPfasData } from '@/lib/ucmr5-city-pfas';
import {
  buildCitiesWithPfasMclViolations,
  buildHardestCities,
} from '@/lib/city-rankings';
import { stateAbbrToUrlSlug } from '@/lib/water-rankings';
import { USPS_STATE_NAMES } from '@/lib/us-state-names';
import { EPA_DATA_AS_OF } from '@/lib/epa-data-as-of';
import { isoToMonthYear, UCMR5_SNAPSHOT_LABEL_DEFAULT } from '@/lib/water-data-meta';
import { UTILITIES_DATA_LASTMOD } from '@/lib/sitemap-dates';
import { SITE_LOGO_URL, SITE_ORIGIN, siteUrl } from '@/lib/site-url';
import { AUTHOR_PAGE_URL } from '@/lib/site-stats';
import { getZipSupplier, ZIP_SUPPLIER_OVERRIDES } from '@/lib/zip-supplier';
import { getLcrLead, lcrLeadPpb } from '@/lib/lcr-lead';
import ucmr5Raw from '@/lib/ucmr5.json';
import zipLookupRaw from '@/lib/zip-lookup.json';

export const STATE_OF_TAP_WATER_2026_PATH = '/state-of-tap-water-2026';
export const STATE_OF_TAP_WATER_2026_TITLE = 'State of U.S. Tap Water 2026';
export const STATE_OF_TAP_WATER_2026_DESCRIPTION =
  'How many U.S. systems exceed EPA 4 ppt PFAS MCLs, plus lead 90th percentiles and hardest tap water, from EPA UCMR5 and LCR snapshots. Cite this study.';

export const STATE_OF_TAP_WATER_2026_PUBLISHED = '2026-11-30';
export const STATE_OF_TAP_WATER_2026_AUTHOR = 'Joe Letorney';
export const STATE_OF_TAP_WATER_2026_CONTACT_EMAIL = 'joe@letorney.com';

/** Community-system floor aligned with UCMR5 small-system sampling (3,300+ served). */
export const LCR_CWS_MIN_POPULATION = 3300;
/** Drop LCR 90th-percentile rows above this — almost certainly a unit error in the snapshot. */
export const LCR_PLAUSIBLE_MAX_PPB = 1000;

function ucmrResultsThrough(): string {
  const end = EPA_DATA_AS_OF.ucmr5.collectionEnd;
  return end ? isoToMonthYear(end) : 'June 2026';
}

export const NEW_ENGLAND_STATES = ['MA', 'NH', 'ME', 'VT', 'CT', 'RI'] as const;

const PFOA_PFOS_MCL_PPT = EPA_REGULATED_PFAS_MCL_PPT.PFOA;

const UCMR5 = ucmr5Raw as Record<string, unknown>;
const ZIP_LOOKUP = zipLookupRaw as Record<string, { p: string; n: string; c?: string; s?: string; pop: number; src: string }>;

export type PfasSystemRow = {
  rank: number;
  pwsid: string;
  name: string;
  state: string;
  stateName: string;
  worstCompound: string;
  worstPpt: number;
  timesOverMcl: number;
  regulatedOverMcl: number;
  href: string;
  hrefKind: 'city' | 'zip' | 'sdwis';
};

export type CityPfasRow = {
  rank: number;
  slug: string;
  name: string;
  state: string;
  worstCompound: string;
  worstPpt: number;
  regulatedOverMcl: number;
  href: string;
};

export type CityLeadRow = {
  rank: number;
  slug: string;
  name: string;
  state: string;
  leadPpb: number;
  display: string;
  source: string;
  href: string;
};

export type CityHardnessRow = {
  rank: number;
  slug: string;
  name: string;
  state: string;
  hardnessMgL: number;
  tierLabel: string;
  source: string;
  href: string;
};

export type StatePfasRow = {
  state: string;
  stateName: string;
  stateSlug: string;
  systemsSampled: number;
  systemsOverMcl: number;
  pctOverMcl: number;
  hasCityGuides: boolean;
  href: string | null;
};

export type SouthShoreTown = {
  name: string;
  zip: string;
};

export type SouthShoreSystem = {
  pwsid: string;
  name: string;
  towns: SouthShoreTown[];
  population: number;
  source: string;
  pfoaPpt: number | null;
  pfosPpt: number | null;
  pfhxsPpt: number | null;
  maxPpt: number | null;
  maxCompound: string | null;
  regulatedOverMcl: number;
  hasUcmr5: boolean;
  leadPpb: number | null;
  href: string;
};

export type MaCityGuide = {
  slug: string;
  name: string;
  zip: string;
  pwsid: string;
  hasUcmr5: boolean;
  pfoaPpt: number | null;
  pfosPpt: number | null;
  regulatedOverMcl: number;
  leadPpb: number | null;
  href: string;
};

export type HeadlineStat = {
  id: string;
  value: string;
  label: string;
  detail: string;
  source: string;
};

export type StateOfTapWater2026 = {
  path: string;
  url: string;
  title: string;
  description: string;
  datePublished: string;
  ucmr5SnapshotLabel: string;
  sdwisCatalogDate: string;
  citation: string;
  ucmr5: {
    systemCount: number;
    anyPfasDetection: number;
    pfoaOver4: number;
    pfosOver4: number;
    pfoaOrPfosOver4: number;
    anyRegulatedOverMcl: number;
  };
  cities: {
    guideCount: number;
    withUcmr5: number;
    pfoaOrPfosOver4: number;
    withLcr: number;
    leadOver15: number;
  };
  lcr: {
    zipMappedCwsCount: number;
    zipMappedCwsOver15: number;
    excludedImplausible: number;
    minPopulation: number;
    plausibleMaxPpb: number;
    actionLevelPpb: number;
    lcriActionLevelPpb: number;
  };
  massachusetts: {
    ucmr5Sampled: number;
    ucmr5OverMcl: number;
    southShore: SouthShoreSystem[];
    cityGuides: MaCityGuide[];
  };
  newEngland: {
    ucmr5Sampled: number;
    ucmr5OverMcl: number;
    states: StatePfasRow[];
  };
  headlines: HeadlineStat[];
  topPfasSystems: PfasSystemRow[];
  topPfasCities: CityPfasRow[];
  topLeadCities: CityLeadRow[];
  topHardnessCities: CityHardnessRow[];
  topStatesByPfasShare: StatePfasRow[];
  /** Qualifying states/territories (≥20 sampled UCMR5 systems), ranked by share above a 2024 PFAS limit. */
  statePfasRows: StatePfasRow[];
  /** States/territories in USPS_STATE_NAMES with at least 20 sampled UCMR5 systems. */
  qualifyingStateCount: number;
};

type ZipName = { name: string; zip: string; pop: number };

function cityByPwsid(): Map<string, { slug: string; name: string; state: string }> {
  const map = new Map<string, { slug: string; name: string; state: string }>();
  for (const [slug, cd] of Object.entries(CITIES)) {
    map.set(resolveCityPwsid(slug, cd.pwsid, cd.zip), { slug, name: cd.name, state: cd.state });
  }
  return map;
}

function zipNameByPwsid(): Map<string, ZipName> {
  const map = new Map<string, ZipName>();
  function consider(pwsid: string, name: string, zip: string, pop: number) {
    const id = pwsid.trim().toUpperCase();
    const cur = map.get(id);
    if (!cur || pop > cur.pop) map.set(id, { name, zip, pop });
  }
  for (const [zip, rec] of Object.entries(ZIP_LOOKUP)) {
    consider(rec.p, rec.n, zip, rec.pop ?? 0);
  }
  for (const [zip, rec] of Object.entries(ZIP_SUPPLIER_OVERRIDES)) {
    consider(rec.p, rec.n, zip, rec.pop ?? 0);
  }
  return map;
}

function statesWithCityGuides(): Set<string> {
  const set = new Set<string>();
  for (const cd of Object.values(CITIES)) set.add(cd.state);
  return set;
}

function titleCaseSystemName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b([a-z])/g, (ch) => ch.toUpperCase())
    .replace(/\b(Pws|Pwsid|Psd|Cwd|Dpwp|Mwra|Wtr)\b/g, (m) => m.toUpperCase());
}

function systemHref(
  pwsid: string,
  cities: Map<string, { slug: string; name: string; state: string }>,
  zips: Map<string, ZipName>,
): { name: string; href: string; hrefKind: 'city' | 'zip' | 'sdwis' } {
  const city = cities.get(pwsid);
  if (city) return { name: city.name, href: `/water/${city.slug}`, hrefKind: 'city' };
  const zip = zips.get(pwsid);
  if (zip) {
    return {
      name: titleCaseSystemName(zip.name),
      href: `/results/${zip.zip}`,
      hrefKind: 'zip',
    };
  }
  return { name: pwsid, href: `/epa/sdwis/${encodeURIComponent(pwsid)}`, hrefKind: 'sdwis' };
}

function ppt(compounds: [string, number, number, number][] | undefined, name: string): number | null {
  const row = compounds?.find(([n]) => n === name);
  return row ? row[1] : null;
}

export function formatCount(n: number): string {
  return n.toLocaleString('en-US');
}

export function formatPct(part: number, whole: number, digits = 1): string {
  if (whole <= 0) return '—';
  return `${((100 * part) / whole).toFixed(digits)}%`;
}

export function formatPpt(n: number): string {
  if (n >= 100) return n.toFixed(0);
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function regulatedOver(compounds: [string, number, number, number][]): [string, number, number, number][] {
  return compounds.filter(([name, , has, above]) => has === 1 && above === 1 && EPA_REGULATED_PFAS_MCL_PPT[name] != null);
}

function buildStateRows(
  sampled: Record<string, number>,
  over: Record<string, number>,
  cityStates: Set<string>,
): StatePfasRow[] {
  const abbrs = Array.from(new Set([...Object.keys(sampled), ...Object.keys(over)]));
  const rows: StatePfasRow[] = [];
  for (const state of abbrs) {
    const systemsSampled = sampled[state] ?? 0;
    const systemsOverMcl = over[state] ?? 0;
    const hasCityGuides = cityStates.has(state);
    const stateSlug = state === 'DC' ? 'washington-dc' : stateAbbrToUrlSlug(state);
    rows.push({
      state,
      stateName: USPS_STATE_NAMES[state] ?? state,
      stateSlug,
      systemsSampled,
      systemsOverMcl,
      pctOverMcl: systemsSampled > 0 ? Math.round((1000 * systemsOverMcl) / systemsSampled) / 10 : 0,
      hasCityGuides,
      href: hasCityGuides ? `/water/state/${stateSlug}` : null,
    });
  }
  return rows.sort((a, b) => b.pctOverMcl - a.pctOverMcl || b.systemsOverMcl - a.systemsOverMcl || a.stateName.localeCompare(b.stateName));
}

const SOUTH_SHORE: { name: string; zip: string }[] = [
  { name: 'Marshfield', zip: '02050' },
  { name: 'Duxbury', zip: '02332' },
  { name: 'Hanover', zip: '02339' },
  { name: 'Abington', zip: '02351' },
  { name: 'Rockland', zip: '02370' },
];

function buildSouthShore(cities: Map<string, { slug: string; name: string; state: string }>, zips: Map<string, ZipName>): SouthShoreSystem[] {
  const byPwsid = new Map<string, SouthShoreSystem>();
  for (const town of SOUTH_SHORE) {
    const supplier = getZipSupplier(town.zip);
    if (!supplier) continue;
    const pwsid = supplier.p.trim().toUpperCase();
    const existing = byPwsid.get(pwsid);
    if (existing) {
      existing.towns.push({ name: town.name, zip: town.zip });
      continue;
    }
    const pfas = decodePfasMonitoring(UCMR5[pwsid]);
    const over = pfas ? regulatedOver(pfas.compounds) : [];
    const peak = pfas ? [...pfas.compounds].sort((a, b) => b[1] - a[1])[0] : undefined;
    const loc = systemHref(pwsid, cities, zips);
    byPwsid.set(pwsid, {
      pwsid,
      name: titleCaseSystemName(supplier.n),
      towns: [{ name: town.name, zip: town.zip }],
      population: supplier.pop,
      source: supplier.src,
      pfoaPpt: pfas ? ppt(pfas.compounds, 'PFOA') : null,
      pfosPpt: pfas ? ppt(pfas.compounds, 'PFOS') : null,
      pfhxsPpt: pfas ? ppt(pfas.compounds, 'PFHxS') : null,
      maxPpt: peak ? peak[1] : null,
      maxCompound: peak ? peak[0] : null,
      regulatedOverMcl: over.length,
      hasUcmr5: pfas != null,
      leadPpb: lcrLeadPpb(pwsid),
      href: loc.hrefKind === 'city' ? loc.href : `/results/${town.zip}`,
    });
  }
  const order = ['MA4171000', 'MA4082000', 'MA4122000', 'MA4001000'];
  return Array.from(byPwsid.values()).sort((a, b) => {
    const ia = order.indexOf(a.pwsid);
    const ib = order.indexOf(b.pwsid);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

function buildMaCityGuides(): MaCityGuide[] {
  return Object.entries(CITIES)
    .filter(([, cd]) => cd.state === 'MA')
    .map(([slug, cd]) => {
      const pwsid = resolveCityPwsid(slug, cd.pwsid, cd.zip);
      const pfas = getCityPfasData(pwsid);
      const over = pfas ? regulatedOver(pfas.compounds) : [];
      return {
        slug,
        name: cd.name,
        zip: cd.zip,
        pwsid,
        hasUcmr5: pfas != null,
        pfoaPpt: pfas ? ppt(pfas.compounds, 'PFOA') : null,
        pfosPpt: pfas ? ppt(pfas.compounds, 'PFOS') : null,
        regulatedOverMcl: over.length,
        leadPpb: lcrLeadPpb(pwsid),
        href: `/water/${slug}`,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

function buildStudy(): StateOfTapWater2026 {
  const cities = cityByPwsid();
  const zips = zipNameByPwsid();
  const cityStates = statesWithCityGuides();

  let anyPfasDetection = 0;
  let pfoaOver4 = 0;
  let pfosOver4 = 0;
  let pfoaOrPfosOver4 = 0;
  let anyRegulatedOverMcl = 0;
  const sampledByState: Record<string, number> = {};
  const overByState: Record<string, number> = {};
  const systemRows: Omit<PfasSystemRow, 'rank'>[] = [];

  for (const [pwsid, entry] of Object.entries(UCMR5)) {
    const state = pwsid.slice(0, 2);
    sampledByState[state] = (sampledByState[state] ?? 0) + 1;
    const decoded = decodePfasMonitoring(entry);
    if (!decoded) continue;
    if (decoded.compounds.length > 0) anyPfasDetection += 1;
    const pfoa = ppt(decoded.compounds, 'PFOA');
    const pfos = ppt(decoded.compounds, 'PFOS');
    const pfoaHi = pfoa != null && pfoa > PFOA_PFOS_MCL_PPT;
    const pfosHi = pfos != null && pfos > PFOA_PFOS_MCL_PPT;
    if (pfoaHi) pfoaOver4 += 1;
    if (pfosHi) pfosOver4 += 1;
    if (pfoaHi || pfosHi) pfoaOrPfosOver4 += 1;
    const over = regulatedOver(decoded.compounds);
    if (over.length === 0) continue;
    anyRegulatedOverMcl += 1;
    overByState[state] = (overByState[state] ?? 0) + 1;
    const worst = [...over].sort((a, b) => b[1] - a[1])[0];
    const mcl = EPA_REGULATED_PFAS_MCL_PPT[worst[0]] ?? PFOA_PFOS_MCL_PPT;
    const loc = systemHref(pwsid, cities, zips);
    systemRows.push({
      pwsid,
      name: loc.name,
      state,
      stateName: USPS_STATE_NAMES[state] ?? state,
      worstCompound: worst[0],
      worstPpt: worst[1],
      timesOverMcl: Math.round((worst[1] / mcl) * 10) / 10,
      regulatedOverMcl: over.length,
      href: loc.href,
      hrefKind: loc.hrefKind,
    });
  }

  const topPfasSystems = [...systemRows]
    .sort((a, b) => b.worstPpt - a.worstPpt || a.pwsid.localeCompare(b.pwsid))
    .slice(0, 10)
    .map((row, i) => ({ ...row, rank: i + 1 }));

  let citiesWithUcmr5 = 0;
  let citiesPfoaOrPfosOver4 = 0;
  let citiesWithLcr = 0;
  let citiesLeadOver15 = 0;
  const leadRows: Omit<CityLeadRow, 'rank'>[] = [];

  for (const [slug, cd] of Object.entries(CITIES)) {
    const pwsid = resolveCityPwsid(slug, cd.pwsid, cd.zip);
    const pfas = getCityPfasData(pwsid);
    if (pfas) {
      citiesWithUcmr5 += 1;
      const pfoa = ppt(pfas.compounds, 'PFOA');
      const pfos = ppt(pfas.compounds, 'PFOS');
      if ((pfoa != null && pfoa > PFOA_PFOS_MCL_PPT) || (pfos != null && pfos > PFOA_PFOS_MCL_PPT)) {
        citiesPfoaOrPfosOver4 += 1;
      }
    }
    const lead = getLcrLead(pwsid);
    if (lead != null) {
      citiesWithLcr += 1;
      if (lead.leadPpb > EPA_LEAD_ACTION_LEVEL_UGL) citiesLeadOver15 += 1;
      leadRows.push({
        slug,
        name: cd.name,
        state: cd.state,
        leadPpb: lead.leadPpb,
        display: lead.display,
        source: lead.source,
        href: `/water/${slug}`,
      });
    }
  }

  const topLeadCities = [...leadRows]
    .sort((a, b) => b.leadPpb - a.leadPpb || a.name.localeCompare(b.name))
    .slice(0, 10)
    .map((row, i) => ({ ...row, rank: i + 1 }));

  const topPfasCities = buildCitiesWithPfasMclViolations(10).map((row, i) => ({
    rank: i + 1,
    slug: row.slug,
    name: row.name,
    state: row.state,
    worstCompound: row.worstCompound,
    worstPpt: row.worstPpt,
    regulatedOverMcl: row.violations,
    href: `/water/${row.slug}`,
  }));

  const topHardnessCities = buildHardestCities(10).map((row, i) => ({
    rank: i + 1,
    slug: row.slug,
    name: row.name,
    state: row.state,
    hardnessMgL: row.hardnessMgL,
    tierLabel: row.tierLabel,
    source: row.source,
    href: `/water/${row.slug}`,
  }));

  let zipMappedCwsCount = 0;
  let zipMappedCwsOver15 = 0;
  let excludedImplausible = 0;
  for (const [pwsid, rec] of Array.from(zips.entries())) {
    if (rec.pop < LCR_CWS_MIN_POPULATION) continue;
    const leadPpb = lcrLeadPpb(pwsid);
    if (leadPpb == null) continue;
    if (leadPpb > LCR_PLAUSIBLE_MAX_PPB) {
      excludedImplausible += 1;
      continue;
    }
    zipMappedCwsCount += 1;
    if (leadPpb > EPA_LEAD_ACTION_LEVEL_UGL) zipMappedCwsOver15 += 1;
  }

  const allStateRows = buildStateRows(sampledByState, overByState, cityStates);
  const qualifyingStateRows = allStateRows.filter(
    (row) => row.systemsSampled >= 20 && USPS_STATE_NAMES[row.state] != null,
  );
  const topStatesByPfasShare = qualifyingStateRows.slice(0, 12);
  const newEnglandStates = NEW_ENGLAND_STATES.map((abbr) => allStateRows.find((row) => row.state === abbr)).filter(
    (row): row is StatePfasRow => row != null,
  );
  const ma = allStateRows.find((row) => row.state === 'MA');
  const neSampled = newEnglandStates.reduce((sum, row) => sum + row.systemsSampled, 0);
  const neOver = newEnglandStates.reduce((sum, row) => sum + row.systemsOverMcl, 0);

  const ucmr5 = {
    systemCount: Object.keys(UCMR5).length,
    anyPfasDetection,
    pfoaOver4,
    pfosOver4,
    pfoaOrPfosOver4,
    anyRegulatedOverMcl,
  };
  const cityStats = {
    guideCount: Object.keys(CITIES).length,
    withUcmr5: citiesWithUcmr5,
    pfoaOrPfosOver4: citiesPfoaOrPfosOver4,
    withLcr: citiesWithLcr,
    leadOver15: citiesLeadOver15,
  };
  const lcr = {
    zipMappedCwsCount,
    zipMappedCwsOver15,
    excludedImplausible,
    minPopulation: LCR_CWS_MIN_POPULATION,
    plausibleMaxPpb: LCR_PLAUSIBLE_MAX_PPB,
    actionLevelPpb: EPA_LEAD_ACTION_LEVEL_UGL,
    lcriActionLevelPpb: EPA_LCRI_ACTION_LEVEL_UGL,
  };

  const headlines: HeadlineStat[] = [
    {
      id: 'pfas-4ppt',
      value: `${formatCount(ucmr5.pfoaOrPfosOver4)} / ${formatCount(ucmr5.systemCount)}`,
      label: 'UCMR5 systems with PFOA or PFOS above 4 ppt',
      detail: `${formatPct(ucmr5.pfoaOrPfosOver4, ucmr5.systemCount)} of sampled UCMR5 systems (any result in EPA's final dataset). PFOA > 4 ppt: ${formatCount(ucmr5.pfoaOver4)}; PFOS > 4 ppt: ${formatCount(ucmr5.pfosOver4)}. Values exactly at 4 ppt are not counted as above the MCL.`,
      source: `EPA UCMR5 final dataset (${UCMR5_SNAPSHOT_LABEL_DEFAULT}; sample results through ${ucmrResultsThrough()}); comparison to April 2024 PFOA/PFOS MCL of ${PFOA_PFOS_MCL_PPT} ppt.`,
    },
    {
      id: 'pfas-any-mcl',
      value: `${formatCount(ucmr5.anyRegulatedOverMcl)} / ${formatCount(ucmr5.systemCount)}`,
      label: "Systems above at least one of EPA's 2024 PFAS limits",
      detail: `${formatPct(ucmr5.anyRegulatedOverMcl, ucmr5.systemCount)} had at least one of EPA's 2024 PFAS limits (PFOA, PFOS, PFNA, PFHxS, or HFPO-DA). PFOA and PFOS limits of ${PFOA_PFOS_MCL_PPT} ppt stand. EPA has proposed — not finalized as of 1 December 2026 — rescinding the 10 ppt limits for PFHxS, PFNA, and HFPO-DA. ${formatCount(ucmr5.anyPfasDetection)} systems (${formatPct(ucmr5.anyPfasDetection, ucmr5.systemCount)}) had any reportable PFAS detection.`,
      source: `EPA UCMR5 final dataset (${UCMR5_SNAPSHOT_LABEL_DEFAULT}; sample results through ${ucmrResultsThrough()}); comparisons to EPA's 2024 PFAS limits. Three of those five limits are proposed for rescission.`,
    },
    {
      id: 'pfas-cities',
      value: `${formatCount(cityStats.pfoaOrPfosOver4)} / ${formatCount(cityStats.withUcmr5)}`,
      label: 'Tracked city guides with PFOA or PFOS above 4 ppt',
      detail: `Among ${formatCount(cityStats.guideCount)} WaterCheckup city guides, ${formatCount(cityStats.withUcmr5)} have a matching UCMR5 record. This is not a census of every U.S. city.`,
      source: 'WaterCheckup city guides matched to packaged UCMR5 by PWSID.',
    },
    {
      id: 'lead-cities',
      value: `${formatCount(cityStats.leadOver15)} / ${formatCount(cityStats.withLcr)}`,
      label: `Tracked city guides with LCR 90th-percentile lead above ${EPA_LEAD_ACTION_LEVEL_UGL} ppb`,
      detail: `City-guide PWSIDs use a verified overlay (utility CCR or EPA Envirofacts latest PB90) when we have one. Remaining packaged-file rows are still 0.01 mg/L (10 ppb) resolution and are not a precise household tap result.`,
      source: 'Verified overlays (utility CCR or EPA Envirofacts latest PB90); otherwise EPA LCR snapshot, matched to city-guide PWSIDs.',
    },
    {
      id: 'lead-cws',
      value: `${formatCount(lcr.zipMappedCwsOver15)} / ${formatCount(lcr.zipMappedCwsCount)}`,
      label: `ZIP-mapped community systems (pop ≥ ${formatCount(LCR_CWS_MIN_POPULATION)}) above the ${EPA_LEAD_ACTION_LEVEL_UGL} ppb lead action level`,
      detail: `${formatPct(lcr.zipMappedCwsOver15, lcr.zipMappedCwsCount)} of named systems in the ZIP map with a plausible LCR 90th percentile (≤ ${formatCount(LCR_PLAUSIBLE_MAX_PPB)} ppb). ${formatCount(lcr.excludedImplausible)} rows above ${formatCount(LCR_PLAUSIBLE_MAX_PPB)} ppb were excluded as likely unit errors. Overlaid city-guide PWSIDs use the verified 90th percentile; other ZIP-map rows still use the packaged snapshot.`,
      source: 'Verified city-guide overlays where present; otherwise packaged LCR snapshot plus ZIP-to-supplier map; community-system floor 3,300 served.',
    },
    {
      id: 'ma-pfas',
      value: `${formatCount(ma?.systemsOverMcl ?? 0)} / ${formatCount(ma?.systemsSampled ?? 0)}`,
      label: "Massachusetts UCMR5 systems above at least one of EPA's 2024 PFAS limits",
      detail: `${formatPct(ma?.systemsOverMcl ?? 0, ma?.systemsSampled ?? 0)} of Massachusetts systems sampled in UCMR5. New England overall: ${formatCount(neOver)} / ${formatCount(neSampled)} (${formatPct(neOver, neSampled)}).`,
      source: `EPA UCMR5 final dataset (${UCMR5_SNAPSHOT_LABEL_DEFAULT}; sample results through ${ucmrResultsThrough()}), PWSID prefix MA / New England.`,
    },
  ];

  const url = siteUrl(STATE_OF_TAP_WATER_2026_PATH);
  const citation = `${STATE_OF_TAP_WATER_2026_AUTHOR}. "${STATE_OF_TAP_WATER_2026_TITLE}." WaterCheckup, 30 November 2026, ${url}.`;

  return {
    path: STATE_OF_TAP_WATER_2026_PATH,
    url,
    title: STATE_OF_TAP_WATER_2026_TITLE,
    description: STATE_OF_TAP_WATER_2026_DESCRIPTION,
    datePublished: STATE_OF_TAP_WATER_2026_PUBLISHED,
    ucmr5SnapshotLabel: UCMR5_SNAPSHOT_LABEL_DEFAULT,
    sdwisCatalogDate: UTILITIES_DATA_LASTMOD,
    citation,
    ucmr5,
    cities: cityStats,
    lcr,
    massachusetts: {
      ucmr5Sampled: ma?.systemsSampled ?? 0,
      ucmr5OverMcl: ma?.systemsOverMcl ?? 0,
      southShore: buildSouthShore(cities, zips),
      cityGuides: buildMaCityGuides(),
    },
    newEngland: {
      ucmr5Sampled: neSampled,
      ucmr5OverMcl: neOver,
      states: newEnglandStates,
    },
    headlines,
    topPfasSystems,
    topPfasCities,
    topLeadCities,
    topHardnessCities,
    topStatesByPfasShare,
    statePfasRows: qualifyingStateRows,
    qualifyingStateCount: qualifyingStateRows.length,
  };
}

let cached: StateOfTapWater2026 | null = null;

export function getStateOfTapWater2026(): StateOfTapWater2026 {
  if (!cached) cached = buildStudy();
  return cached;
}

export function stateOfTapWaterCitation(study = getStateOfTapWater2026()): string {
  return study.citation;
}

const EPA_DATASET_CREATOR = {
  '@type': 'Organization' as const,
  name: 'U.S. Environmental Protection Agency',
  url: 'https://www.epa.gov',
};

/** Compiled WaterCheckup study: site Terms of Use (no separate data license in the repo). */
export const WATERCHECKUP_DATASET_LICENSE = `${SITE_ORIGIN}/terms`;

/**
 * Nested EPA source Datasets are U.S. government works, not WaterCheckup terms
 * and not a CC license (the repo never claims CC BY for this data).
 * https://www.usa.gov/government-works is the federal public-domain statement
 * data.gov uses for EPA datasets.
 */
export const EPA_DATASET_LICENSE = 'https://www.usa.gov/government-works';

/** Nested source citations Google also validates as Dataset — name, description, creator, license. */
function epaSourceDataset(name: string, url: string, description: string) {
  return {
    '@type': 'Dataset' as const,
    name,
    url,
    description,
    creator: EPA_DATASET_CREATOR,
    license: EPA_DATASET_LICENSE,
  };
}

export function stateOfTapWaterJsonLd(study = getStateOfTapWater2026()) {
  const url = study.url;
  const sampled = formatCount(study.ucmr5.systemCount);
  const overLimit = formatCount(study.ucmr5.anyRegulatedOverMcl);
  const overPct = formatPct(study.ucmr5.anyRegulatedOverMcl, study.ucmr5.systemCount);
  const maSampled = formatCount(study.massachusetts.ucmr5Sampled);
  const maOver = formatCount(study.massachusetts.ucmr5OverMcl);
  const maPct = formatPct(study.massachusetts.ucmr5OverMcl, study.massachusetts.ucmr5Sampled);
  // JSON-LD only — not the page/OG meta description.
  const datasetDescription =
    `EPA Unregulated Contaminant Monitoring Rule 5 (UCMR5) PFAS monitoring results summarized by public water system and state. ` +
    `Sampled means every system with any result in EPA's final occurrence dataset (${sampled} nationally; released ${study.ucmr5SnapshotLabel}; sample collection through ${ucmrResultsThrough()}), not only systems with a detection. ` +
    `${overLimit} of ${sampled} sampled systems (${overPct}) had at least one monitoring result strictly above one of EPA's 2024 PFAS limits. ` +
    `Massachusetts: ${maOver} of ${maSampled} sampled systems (${maPct}). ` +
    `Also includes EPA Lead and Copper Rule 90th-percentile lead and city-guide hardness. ` +
    `Past monitoring results, not Safe Drinking Water Act compliance determinations or household-tap readings.`;

  const article = {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: study.title,
    description: study.description,
    datePublished: study.datePublished,
    dateModified: study.datePublished,
    url,
    mainEntityOfPage: url,
    inLanguage: 'en-US',
    author: {
      '@type': 'Person',
      name: STATE_OF_TAP_WATER_2026_AUTHOR,
      url: AUTHOR_PAGE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'WaterCheckup',
      url: SITE_ORIGIN,
      logo: SITE_LOGO_URL,
    },
    about: ['Drinking water', 'PFAS', 'Lead', 'EPA UCMR5', 'EPA SDWIS'],
    citation: study.citation,
    isBasedOn: [
      epaSourceDataset(
        'EPA UCMR5',
        EPA_REFERENCE_LINKS.ucmr,
        `EPA Unregulated Contaminant Monitoring Rule 5 occurrence data: PFAS monitoring results for U.S. public water systems (final dataset released ${UCMR5_SNAPSHOT_LABEL_DEFAULT}; sample collection through ${ucmrResultsThrough()}). Cited as a source for this WaterCheckup study.`,
      ),
      epaSourceDataset(
        'EPA Lead and Copper Rule sampling',
        EPA_REFERENCE_LINKS.leadInfo,
        'EPA Lead and Copper Rule 90th-percentile lead sampling results for U.S. public water systems. Sampling is at a limited set of high-risk homes, not every household tap. Cited as a source for this WaterCheckup study.',
      ),
    ],
  };

  const dataset = {
    '@type': 'Dataset',
    '@id': `${url}#dataset`,
    name: study.title,
    description: datasetDescription,
    url,
    datePublished: study.datePublished,
    temporalCoverage: '2023-01/2026-06',
    spatialCoverage: 'United States',
    creator: {
      '@type': 'Organization',
      name: 'WaterCheckup',
      url: SITE_ORIGIN,
      founder: {
        '@type': 'Person',
        name: STATE_OF_TAP_WATER_2026_AUTHOR,
        url: AUTHOR_PAGE_URL,
      },
    },
    publisher: {
      '@type': 'Organization',
      name: 'WaterCheckup',
      url: SITE_ORIGIN,
    },
    license: WATERCHECKUP_DATASET_LICENSE,
    isBasedOn: [
      epaSourceDataset(
        'EPA Unregulated Contaminant Monitoring Rule 5',
        EPA_REFERENCE_LINKS.ucmr,
        `EPA Unregulated Contaminant Monitoring Rule 5 occurrence data: PFAS monitoring results for U.S. public water systems (final dataset released ${UCMR5_SNAPSHOT_LABEL_DEFAULT}; sample collection through ${ucmrResultsThrough()}). This compiled study is based on that federal occurrence file.`,
      ),
      epaSourceDataset(
        'EPA Lead and Copper Rule 90th-percentile results',
        EPA_REFERENCE_LINKS.leadInfo,
        'EPA Lead and Copper Rule 90th-percentile lead sampling results for U.S. public water systems. WaterCheckup packages a snapshot (mg/L stored at 0.01 mg/L resolution) and, for city-guide PWSIDs, verified utility CCR or EPA Envirofacts overlays where available.',
      ),
      epaSourceDataset(
        'EPA SDWIS / ECHO public water system catalog',
        EPA_REFERENCE_LINKS.sdwisAbout,
        `EPA Safe Drinking Water Information System (SDWIS) / ECHO catalog of U.S. public water systems. The packaged catalog date used on this study is ${study.sdwisCatalogDate}.`,
      ),
    ],
    variableMeasured: [
      'PFOA (ppt)',
      'PFOS (ppt)',
      'PFNA (ppt)',
      'PFHxS (ppt)',
      'HFPO-DA (ppt)',
      'Lead 90th percentile (ppb)',
      'Hardness as CaCO3 (mg/L)',
    ],
    measurementTechnique: [
      `EPA UCMR5 final dataset (${study.ucmr5SnapshotLabel}; sample results through ${ucmrResultsThrough()})`,
      'EPA LCR 90th-percentile snapshot (mg/L stored at 0.01 mg/L resolution), with city-guide CCR/Envirofacts overlays where verified',
      'Separately sourced utility CCR hardness on WaterCheckup city guides',
    ],
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [article, dataset],
  };
}

export { EPA_REFERENCE_LINKS };
