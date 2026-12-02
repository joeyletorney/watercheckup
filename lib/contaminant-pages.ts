/**
 * Small set of /contaminants/[slug] pages backed by packaged nationwide data.
 * PFAS rows come from lib/ucmr5.json (EPA final UCMR5 dataset, August 2026). Lead rows come from
 * lib/lcr-data.json (90th-percentile mg/L). Skip any chemical without that data.
 */

import { CITIES } from '@/app/water/[city]/cities-data';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import {
  EPA_LEAD_ACTION_LEVEL_UGL,
  EPA_LEAD_MCLG_UGL,
  EPA_LCRI_ACTION_LEVEL_UGL,
  EPA_REFERENCE_LINKS,
  EPA_REGULATED_PFAS_MCL_PPT,
} from '@/lib/epa-data';
import { decodePfasMonitoring } from '@/lib/pfas-monitoring';
import { UCMR5_SNAPSHOT_LABEL_DEFAULT } from '@/lib/water-data-meta';
import { CONTAMINANT_PAGE_LASTMOD } from '@/lib/sitemap-dates';
import { ZIP_SUPPLIER_OVERRIDES } from '@/lib/zip-supplier';
import { getLcrLead } from '@/lib/lcr-lead';
import ucmr5Raw from '@/lib/ucmr5.json';
import lcrDataRaw from '@/lib/lcr-data.json';
import zipLookupRaw from '@/lib/zip-lookup.json';

export { CONTAMINANT_PAGE_LASTMOD };

/** Drop LCR 90th-percentile rows above this — almost certainly a unit error. */
const LCR_PLAUSIBLE_MAX_PPB = 1000;
const TOP_N = 15;

const UCMR5 = ucmr5Raw as Record<string, unknown>;
const LCR = lcrDataRaw as Record<string, { lead?: number; copper?: number }>;
const ZIP_LOOKUP = zipLookupRaw as Record<string, { p: string; n: string; c?: string; s?: string; pop: number; src: string }>;

export type ContaminantPageSlug = 'pfoa' | 'pfos' | 'pfna' | 'pfhxs' | 'lead';

export type ContaminantOccurrenceRow = {
  rank: number;
  pwsid: string;
  name: string;
  state: string;
  value: number;
  unit: string;
  href: string;
  hrefKind: 'city' | 'zip' | 'sdwis';
};

export type ContaminantPageDef = {
  slug: ContaminantPageSlug;
  name: string;
  symbol: string;
  kind: 'pfas' | 'lead';
  title: string;
  description: string;
  snapshotLabel: string;
  snapshotNote: string;
  unit: string;
  legalLimitLabel: string;
  legalLimitDetail: string;
  epaSources: { href: string; label: string }[];
  related: { href: string; label: string }[];
  howToTest: string;
};

type ZipName = { name: string; zip: string; pop: number; state?: string };

function cityByPwsid(): Map<string, { slug: string; name: string; state: string }> {
  const map = new Map<string, { slug: string; name: string; state: string }>();
  for (const [slug, cd] of Object.entries(CITIES)) {
    map.set(resolveCityPwsid(slug, cd.pwsid, cd.zip), { slug, name: cd.name, state: cd.state });
  }
  return map;
}

function zipNameByPwsid(): Map<string, ZipName> {
  const map = new Map<string, ZipName>();
  function consider(pwsid: string, name: string, zip: string, pop: number, state?: string) {
    const id = pwsid.trim().toUpperCase();
    const cur = map.get(id);
    if (!cur || pop > cur.pop) map.set(id, { name, zip, pop, state });
  }
  for (const [zip, rec] of Object.entries(ZIP_LOOKUP)) {
    consider(rec.p, rec.n, zip, rec.pop ?? 0, rec.s);
  }
  for (const [zip, rec] of Object.entries(ZIP_SUPPLIER_OVERRIDES)) {
    consider(rec.p, rec.n, zip, rec.pop ?? 0, rec.s);
  }
  return map;
}

function isUspsStateCode(value: string | undefined): value is string {
  return typeof value === 'string' && /^[A-Za-z]{2}$/.test(value.trim());
}

function stateCodeForSystem(pwsid: string, zipState?: string): string {
  if (isUspsStateCode(zipState)) return zipState.trim().toUpperCase();
  return pwsid.slice(0, 2).toUpperCase();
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
): { name: string; href: string; hrefKind: 'city' | 'zip' | 'sdwis'; state: string } {
  const city = cities.get(pwsid);
  if (city) return { name: city.name, href: `/water/${city.slug}`, hrefKind: 'city', state: city.state };
  const zip = zips.get(pwsid);
  if (zip) {
    return {
      name: titleCaseSystemName(zip.name),
      href: `/results/${zip.zip}`,
      hrefKind: 'zip',
      state: stateCodeForSystem(pwsid, zip.state),
    };
  }
  return {
    name: pwsid,
    href: `/epa/sdwis/${encodeURIComponent(pwsid)}`,
    hrefKind: 'sdwis',
    state: stateCodeForSystem(pwsid),
  };
}

function lcrLeadPpb(pwsid: string): number | null {
  const rec = getLcrLead(pwsid);
  if (!rec) return null;
  if (rec.kind === 'packaged' && rec.leadPpb > LCR_PLAUSIBLE_MAX_PPB) return null;
  if (rec.leadPpb <= 0) return null;
  return rec.leadPpb;
}

const PFAS_PAGES: Record<Exclude<ContaminantPageSlug, 'lead'>, { analyte: string; mcl: number }> = {
  pfoa: { analyte: 'PFOA', mcl: EPA_REGULATED_PFAS_MCL_PPT.PFOA },
  pfos: { analyte: 'PFOS', mcl: EPA_REGULATED_PFAS_MCL_PPT.PFOS },
  pfna: { analyte: 'PFNA', mcl: EPA_REGULATED_PFAS_MCL_PPT.PFNA },
  pfhxs: { analyte: 'PFHxS', mcl: EPA_REGULATED_PFAS_MCL_PPT.PFHxS },
};

export const CONTAMINANT_PAGES: Record<ContaminantPageSlug, ContaminantPageDef> = {
  pfoa: pfasDef('pfoa'),
  pfos: pfasDef('pfos'),
  pfna: pfasDef('pfna'),
  pfhxs: pfasDef('pfhxs'),
  lead: {
    slug: 'lead',
    name: 'Lead',
    symbol: 'Pb',
    kind: 'lead',
    title: 'Lead in U.S. Tap Water: Highest LCR 90th Percentiles',
    description:
      'Systems with the highest packaged EPA Lead and Copper Rule 90th-percentile lead results, plus the action level and how to test your tap.',
    snapshotLabel: 'EPA LCR 90th-percentile snapshot, with city-guide overlays',
    snapshotNote:
      'The packaged file does not include a collection or publication date. Named city-guide PWSIDs use a verified overlay (utility CCR or EPA Envirofacts latest PB90) when we have one. Other values are 90th-percentile tap-sample results in mg/L, shown here as ppb (µg/L). Rows above 1,000 ppb are omitted as likely unit errors. A 90th percentile is not the result at your kitchen tap.',
    unit: 'ppb',
    legalLimitLabel: `${EPA_LEAD_ACTION_LEVEL_UGL} ppb action level (MCLG ${EPA_LEAD_MCLG_UGL})`,
    legalLimitDetail: `EPA’s Maximum Contaminant Level Goal for lead is ${EPA_LEAD_MCLG_UGL} µg/L — no safe exposure level. The Lead and Copper Rule uses a ${EPA_LEAD_ACTION_LEVEL_UGL} µg/L (ppb) action level on the 90th percentile of system-wide tap samples, not every household. The 2024 Lead and Copper Rule Improvements lowers that action level to ${EPA_LCRI_ACTION_LEVEL_UGL} µg/L.`,
    epaSources: [
      { href: EPA_REFERENCE_LINKS.leadInfo, label: 'EPA: basic information about lead in drinking water' },
      { href: EPA_REFERENCE_LINKS.lcri, label: 'EPA: Lead and Copper Rule Improvements' },
      { href: EPA_REFERENCE_LINKS.npdwr, label: 'EPA National Primary Drinking Water Regulations' },
    ],
    related: [
      { href: '/lead', label: 'Lead in tap water guide' },
      { href: '/pfas', label: 'PFAS in tap water' },
      { href: '/', label: 'ZIP lookup' },
    ],
    howToTest:
      'Lead at the tap usually comes from service lines or indoor plumbing, not the treatment plant. A first-draw sample after water sits overnight is the address-level test. Use a state-certified lab or a mail-in panel that includes lead. This site does not sell tests.',
  },
};

function pfasDef(slug: Exclude<ContaminantPageSlug, 'lead'>): ContaminantPageDef {
  const { analyte, mcl } = PFAS_PAGES[slug];
  return {
    slug,
    name: analyte,
    symbol: analyte,
    kind: 'pfas',
    title: `${analyte} in U.S. Tap Water: Highest UCMR5 Results`,
    description: `Public water systems with the highest packaged UCMR5 ${analyte} results (EPA final dataset, ${UCMR5_SNAPSHOT_LABEL_DEFAULT}), the EPA ${mcl} ppt MCL, and how to test.`,
    snapshotLabel: `EPA UCMR5 packaged snapshot (${UCMR5_SNAPSHOT_LABEL_DEFAULT})`,
    snapshotNote: `UCMR5 is a packaged monitoring snapshot labeled ${UCMR5_SNAPSHOT_LABEL_DEFAULT} on this site. Peaks are historical detections, not a current compliance finding at your tap.`,
    unit: 'ppt',
    legalLimitLabel: `${mcl} ppt MCL (April 2024 PFAS NPDWR)`,
    legalLimitDetail: `EPA’s April 2024 National Primary Drinking Water Regulation sets an enforceable Maximum Contaminant Level of ${mcl} ppt (ng/L) for ${analyte}. The Maximum Contaminant Level Goal for PFOA and PFOS is zero. UCMR5 monitoring is not the same as a finished-water compliance sample on the 2029 timeline.`,
    epaSources: [
      { href: EPA_REFERENCE_LINKS.pfasNpdwr, label: 'EPA PFAS National Primary Drinking Water Regulation' },
      { href: EPA_REFERENCE_LINKS.npdwr, label: 'EPA National Primary Drinking Water Regulations' },
      { href: EPA_REFERENCE_LINKS.ucmr, label: 'EPA Unregulated Contaminant Monitoring Rule' },
    ],
    related: [
      { href: '/pfas', label: 'PFAS in tap water guide' },
      { href: '/lead', label: 'Lead in tap water' },
      { href: '/', label: 'ZIP lookup' },
    ],
    howToTest:
      'A city or ZIP snapshot is not a sample from your faucet. For an address-level PFAS result, use a laboratory certified for EPA methods 533 or 537.1, or a mail-in panel that names those methods. This site does not sell tests.',
  };
}

export const CONTAMINANT_PAGE_SLUGS = Object.keys(CONTAMINANT_PAGES) as ContaminantPageSlug[];

export function isContaminantPageSlug(value: string): value is ContaminantPageSlug {
  return value in CONTAMINANT_PAGES;
}

export function getContaminantPage(slug: string): ContaminantPageDef | undefined {
  if (!isContaminantPageSlug(slug)) return undefined;
  return CONTAMINANT_PAGES[slug];
}

function topPfasRows(analyte: string): ContaminantOccurrenceRow[] {
  const cities = cityByPwsid();
  const zips = zipNameByPwsid();
  const scored: { pwsid: string; ppt: number }[] = [];
  for (const [pwsid, entry] of Object.entries(UCMR5)) {
    const decoded = decodePfasMonitoring(entry);
    const row = decoded?.compounds.find(([name]) => name === analyte);
    if (!row || !(row[1] > 0)) continue;
    scored.push({ pwsid, ppt: row[1] });
  }
  scored.sort((a, b) => b.ppt - a.ppt);
  return scored.slice(0, TOP_N).map((row, i) => {
    const loc = systemHref(row.pwsid, cities, zips);
    return {
      rank: i + 1,
      pwsid: row.pwsid,
      name: loc.name,
      state: loc.state,
      value: row.ppt,
      unit: 'ppt',
      href: loc.href,
      hrefKind: loc.hrefKind,
    };
  });
}

function topLeadRows(): ContaminantOccurrenceRow[] {
  const cities = cityByPwsid();
  const zips = zipNameByPwsid();
  const scored: { pwsid: string; ppb: number }[] = [];
  for (const pwsid of Object.keys(LCR)) {
    const ppb = lcrLeadPpb(pwsid);
    if (ppb == null) continue;
    scored.push({ pwsid, ppb });
  }
  scored.sort((a, b) => b.ppb - a.ppb);
  return scored.slice(0, TOP_N).map((row, i) => {
    const loc = systemHref(row.pwsid, cities, zips);
    return {
      rank: i + 1,
      pwsid: row.pwsid,
      name: loc.name,
      state: loc.state,
      value: row.ppb,
      unit: 'ppb',
      href: loc.href,
      hrefKind: loc.hrefKind,
    };
  });
}

const cache = new Map<ContaminantPageSlug, ContaminantOccurrenceRow[]>();

export function getContaminantOccurrences(slug: ContaminantPageSlug): ContaminantOccurrenceRow[] {
  const hit = cache.get(slug);
  if (hit) return hit;
  const rows =
    slug === 'lead'
      ? topLeadRows()
      : topPfasRows(PFAS_PAGES[slug].analyte);
  cache.set(slug, rows);
  return rows;
}

export function formatContaminantValue(n: number, unit: string): string {
  if (unit === 'ppt') {
    if (n >= 100) return n.toFixed(0);
    const rounded = Math.round(n * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  }
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export { CONTAMINANT_HUB_LINKS } from '@/lib/contaminant-hub-links';
