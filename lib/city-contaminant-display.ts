import type { WaterProfile } from '@/app/water/[city]/cities-data';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import type { CityPfasSnapshot } from '@/lib/city-water-score';
import { EPA_COPPER_ACTION_LEVEL_UGL, EPA_LEAD_ACTION_LEVEL_UGL } from '@/lib/epa-data';
import { isPfasName } from '@/lib/health-analyte';
import { getLcrCopper, getLcrLead } from '@/lib/lcr-lead';
import { getCityPfasData } from '@/lib/ucmr5-city-pfas';
import { enrichContaminantRows } from '@/lib/contaminant-benchmarks';
import { sortContaminants, type ContaminantRow } from '@/lib/water-contaminants';

const PFAS_MCL_PPT: Record<string, number> = {
  PFOA: 4,
  PFOS: 4,
  PFNA: 10,
  PFHxS: 10,
  'HFPO-DA': 10,
};

function pfasRows(pfas: CityPfasSnapshot): ContaminantRow[] {
  if (!pfas?.compounds?.length) return [];
  return pfas.compounds
    .filter(([, level]) => level > 0)
    .map(([analyte, level, , overEpa]) => {
      const mcl = PFAS_MCL_PPT[analyte] ?? null;
      const severity =
        overEpa > 0 ? 'high' as const : 'low' as const;
      return {
        name: analyte,
        level,
        limit: mcl,
        unit: 'ppt',
        severity,
        note: 'Historical peak (UCMR)',
        source: 'Historical peak (UCMR)',
        isPFAS: true,
        healthEffects:
          'For a documented PFAS concern, verify the exact filter model and cartridge’s certified PFAS reduction claims, capacity, and replacement interval. A standard number alone is not proof of every reduction claim.',
      };
    });
}

function lcrLeadRow(pwsid: string): ContaminantRow | null {
  const lead = getLcrLead(pwsid);
  if (!lead) return null;
  const val = lead.leadPpb;
  return {
    name: 'Lead',
    level: val,
    limit: EPA_LEAD_ACTION_LEVEL_UGL,
    unit: 'ppb',
    severity: val > EPA_LEAD_ACTION_LEVEL_UGL ? 'high' : val > 5 ? 'moderate' : 'low',
    note: `Lead 90th percentile — ${lead.source}`,
    source: lead.kind === 'packaged' ? 'EPA SDWA LCR' : lead.kind === 'ccr' ? 'Utility CCR' : 'EPA Envirofacts LCR',
  };
}

function lcrCopperRow(pwsid: string): ContaminantRow | null {
  const copper = getLcrCopper(pwsid);
  if (!copper) return null;
  const val = copper.copperPpb;
  return {
    name: 'Copper',
    level: val,
    limit: EPA_COPPER_ACTION_LEVEL_UGL,
    unit: 'ppb',
    severity: val > EPA_COPPER_ACTION_LEVEL_UGL ? 'high' : val > EPA_COPPER_ACTION_LEVEL_UGL / 2 ? 'moderate' : 'low',
    note: `EPA LCR 90th percentile — ${copper.source}`,
    source: 'EPA SDWA LCR',
  };
}

function profileSource(profile?: WaterProfile): string {
  return profile?.source ? `Utility CCR · ${profile.source}` : 'Utility CCR (city profile)';
}

function hardnessRow(profile?: WaterProfile): ContaminantRow | null {
  const h = profile?.hardness;
  if (h == null || !Number.isFinite(h)) return null;
  const severity = h > 250 ? 'moderate' as const : 'low' as const;
  const source = profileSource(profile);
  return {
    name: 'Water Hardness',
    level: h,
    limit: 150,
    unit: 'mg/L',
    severity,
    note: source,
    source,
  };
}

function profileChemistryRows(profile?: WaterProfile): ContaminantRow[] {
  if (!profile) return [];
  const source = profileSource(profile);
  const rows: ContaminantRow[] = [];
  if (profile.nitrate != null && Number.isFinite(profile.nitrate) && profile.nitrate > 0) {
    rows.push({
      name: 'Nitrate',
      level: profile.nitrate,
      limit: 10,
      unit: 'ppm',
      severity: profile.nitrate > 10 ? 'high' : profile.nitrate > 5 ? 'moderate' : 'low',
      note: source,
      source,
    });
  }
  if (profile.arsenicPpb != null && Number.isFinite(profile.arsenicPpb) && profile.arsenicPpb > 0) {
    rows.push({
      name: 'Arsenic',
      level: profile.arsenicPpb,
      limit: 10,
      unit: 'ppb',
      severity: profile.arsenicPpb > 10 ? 'high' : profile.arsenicPpb > 5 ? 'moderate' : 'low',
      note: source,
      source,
    });
  }
  if (profile.radiumPciL != null && Number.isFinite(profile.radiumPciL) && profile.radiumPciL > 0) {
    rows.push({
      name: 'Radium',
      level: profile.radiumPciL,
      limit: 5,
      unit: 'pCi/L',
      severity: profile.radiumPciL > 5 ? 'high' : 'low',
      note: source,
      source,
    });
  }
  if (profile.fluoride != null && Number.isFinite(profile.fluoride) && profile.fluoride > 0) {
    rows.push({
      name: 'Fluoride',
      level: profile.fluoride,
      limit: 4,
      unit: 'ppm',
      severity: profile.fluoride > 4 ? 'high' : 'low',
      note: source,
      source,
    });
  }
  return rows;
}

function isLcrNinetieth(row: ContaminantRow): boolean {
  return /90th percentile/i.test(row.note);
}

function mergeByName(rows: ContaminantRow[]): ContaminantRow[] {
  const byName = new Map<string, ContaminantRow>();
  for (const row of rows) {
    const prev = byName.get(row.name);
    if (!prev) {
      byName.set(row.name, row);
      continue;
    }
    // Keep a 90th-percentile LCR row over an average of the same analyte.
    if (isLcrNinetieth(row) && !isLcrNinetieth(prev)) {
      byName.set(row.name, row);
      continue;
    }
    if (isLcrNinetieth(prev) && !isLcrNinetieth(row)) continue;
    if ((row.level ?? 0) > (prev.level ?? 0)) byName.set(row.name, row);
  }
  return sortContaminants(Array.from(byName.values()));
}

/** City-page table cap. Filter-guide analysis must use the uncapped set. */
export const CITY_PAGE_CONTAMINANT_LIMIT = 18;

/** City-page contaminant table: UCMR5 PFAS + EPA LCR + city CCR profile chemistry. */
export function buildCityContaminantDisplay(
  slug: string,
  fallbackPwsid: string,
  waterProfile?: WaterProfile,
  limit = CITY_PAGE_CONTAMINANT_LIMIT,
  zip?: string,
  stateCode?: string,
): ContaminantRow[] {
  const pwsid = resolveCityPwsid(slug, fallbackPwsid, zip);
  const pfas = getCityPfasData(pwsid);
  const profileRows = profileChemistryRows(waterProfile).filter((row) =>
    pfas ? !isPfasName(row.name) : true,
  );
  const rows = mergeByName([
    ...pfasRows(pfas),
    ...(lcrLeadRow(pwsid) ? [lcrLeadRow(pwsid)!] : []),
    ...(lcrCopperRow(pwsid) ? [lcrCopperRow(pwsid)!] : []),
    ...profileRows,
    ...(hardnessRow(waterProfile) ? [hardnessRow(waterProfile)!] : []),
  ]);
  const enriched = enrichContaminantRows(rows, stateCode ?? '');
  if (!Number.isFinite(limit)) return enriched;
  return enriched.slice(0, Math.max(0, limit));
}
