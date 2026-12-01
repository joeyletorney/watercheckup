import type { WaterProfile } from '@/app/water/[city]/cities-data';
import {
  EPA_LEAD_ACTION_LEVEL_UGL,
  EPA_REGULATED_PFAS_MCL_PPT,
  echoFacilityUrl,
  sdwisPublicReportUrl,
} from '@/lib/epa-data';
import type { CityPfasSnapshot } from '@/lib/city-water-score';
import { getPwsidCcrContaminants } from '@/lib/pwsid-ccr-contaminants';
import { getZipSupplier } from '@/lib/zip-supplier';
import { getUcmrSnapshotLabel, OFFICIAL_LINKS } from '@/lib/water-data-meta';
import type { ContaminantRow } from '@/lib/water-contaminants';
import lcrDataRaw from '@/lib/lcr-data.json';

const LCR = lcrDataRaw as Record<string, { lead?: number; copper?: number }>;

/** Packaged LCR file stores lead in mg/L at 0.01 mg/L (10 ppb) resolution. */
export const LCR_LEAD_RESOLUTION_PPB = 10;

const SOURCE_TYPE_LABEL: Record<string, string> = {
  SW: 'surface water',
  SWP: 'purchased surface water',
  GW: 'groundwater',
  GWP: 'purchased groundwater',
  GU: 'groundwater under the influence of surface water',
  GUP: 'purchased groundwater under the influence of surface water',
};

const PFAS_NAME_ALIASES: Record<string, string> = {
  pfoa: 'PFOA',
  'perfluorooctanoic acid': 'PFOA',
  'perfluorooctanoic acid (pfoa)': 'PFOA',
  pfos: 'PFOS',
  'perfluorooctane sulfonate': 'PFOS',
  'perfluorooctane sulfonate (pfos)': 'PFOS',
  pfhxs: 'PFHxS',
  pfhxS: 'PFHxS',
  'perfluorohexane sulfonate': 'PFHxS',
  'perfluorohexane sulfonate (pfhxs)': 'PFHxS',
  pfna: 'PFNA',
  'hfpo-da': 'HFPO-DA',
  genx: 'HFPO-DA',
};

export const CITY_TAP_CAVEAT =
  'Home plumbing can differ from the treatment plant. This page is not a test of your tap — test your tap if you need an address-level answer.';

export type CityDirectAnswerModel = {
  cityName: string;
  system: string;
  pwsid: string;
  sourceType: string | null;
  leadPpb: number | null;
  ucmrSnapshotLabel: string;
  ucmrPfas: { name: string; ppt: number; overBenchmark: boolean }[];
  ucmrOverBenchmarkCount: number;
  ccrPfas: { name: string; ppt: number; note: string }[];
  paragraph: string;
  caveat: string;
  sdwisUrl: string;
  echoUrl: string;
  ccrFinderUrl: string;
};

function formatPpt(n: number): string {
  if (n >= 100) return n.toFixed(0);
  return (Math.round(n * 10) / 10).toFixed(1);
}

function formatPpb(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

export function lcrLeadPpb(pwsid: string): number | null {
  const leadMg = LCR[pwsid]?.lead;
  if (leadMg == null || !Number.isFinite(leadMg) || leadMg < 0) return null;
  return Math.round(leadMg * 1000 * 100) / 100;
}

/**
 * ZIP lookup prefers the largest nearby system and can attach a school or
 * county utility to a city page. Only use the ZIP source code when that row
 * is the same PWSID the city page is reporting.
 */
export function sourceTypeFromZip(zip: string, pwsid?: string): string | null {
  const row = getZipSupplier(zip);
  if (!row?.src) return null;
  if (pwsid && row.p?.trim().toUpperCase() !== pwsid.trim().toUpperCase()) return null;
  return SOURCE_TYPE_LABEL[row.src.trim().toUpperCase()] ?? null;
}

function canonicalPfasName(raw: string): string {
  const key = raw.trim().toLowerCase();
  return PFAS_NAME_ALIASES[key] ?? raw.trim();
}

function ccrPfasRows(pwsid: string): { name: string; ppt: number; note: string }[] {
  const rows = getPwsidCcrContaminants(pwsid);
  const out: { name: string; ppt: number; note: string }[] = [];
  for (const row of rows) {
    if (!isPfasContaminant(row) || row.level == null || row.level <= 0) continue;
    const unit = (row.unit || '').toLowerCase();
    if (unit && unit !== 'ppt' && unit !== 'ng/l') continue;
    out.push({
      name: canonicalPfasName(row.name),
      ppt: row.level,
      note: row.note || row.source || 'Utility report average',
    });
  }
  return out.sort((a, b) => b.ppt - a.ppt);
}

function isPfasContaminant(row: ContaminantRow): boolean {
  if (row.isPFAS) return true;
  return /pfoa|pfos|pfas|pfhx|pfna|hfpo|genx|perfluoro/i.test(row.name);
}

function joinFigures(items: { name: string; ppt: number }[], limit = 3): string {
  const slice = items.slice(0, limit);
  if (!slice.length) return '';
  const bits = slice.map((item) => `${item.name} ${formatPpt(item.ppt)} ppt`);
  if (bits.length === 1) return bits[0]!;
  if (bits.length === 2) return `${bits[0]} and ${bits[1]}`;
  return `${bits.slice(0, -1).join(', ')}, and ${bits[bits.length - 1]}`;
}

export function buildCityDirectAnswer(input: {
  cityName: string;
  system: string;
  pwsid: string;
  zip: string;
  pfas: CityPfasSnapshot;
  waterProfile?: WaterProfile;
}): CityDirectAnswerModel {
  const ucmrSnapshotLabel = getUcmrSnapshotLabel();
  const sourceType = sourceTypeFromZip(input.zip, input.pwsid);
  const leadPpb = lcrLeadPpb(input.pwsid);
  const ucmrPfas = (input.pfas?.compounds ?? [])
    .filter(([, ppt]) => ppt > 0)
    .map(([name, ppt, , over]) => ({
      name,
      ppt,
      overBenchmark: over > 0,
    }))
    .sort((a, b) => b.ppt - a.ppt);
  const ucmrOverBenchmarkCount = input.pfas?.violations ?? ucmrPfas.filter((row) => row.overBenchmark).length;
  const ccrPfas = ccrPfasRows(input.pwsid);

  const parts: string[] = [];
  const sourceClause = sourceType
    ? `${input.cityName} tap water is supplied by ${input.system}. EPA records list the source type as ${sourceType}.`
    : `${input.cityName} tap water is supplied by ${input.system}.`;
  parts.push(sourceClause);

  if (leadPpb != null) {
    const vsAction =
      leadPpb > EPA_LEAD_ACTION_LEVEL_UGL
        ? `above the ${EPA_LEAD_ACTION_LEVEL_UGL} ppb action level`
        : `below the ${EPA_LEAD_ACTION_LEVEL_UGL} ppb action level`;
    parts.push(
      `Lead (EPA LCR 90th percentile in this snapshot): ${formatPpb(leadPpb)} ppb, ${vsAction}. This file stores lead at ${LCR_LEAD_RESOLUTION_PPB} ppb resolution, so it is not a precise household tap result.`,
    );
  }

  if (ucmrPfas.length) {
    const highlighted = ucmrPfas.filter((row) => EPA_REGULATED_PFAS_MCL_PPT[row.name] != null).slice(0, 3);
    const list = highlighted.length ? highlighted : ucmrPfas.slice(0, 3);
    parts.push(
      `PFAS historical peak (UCMR, ${ucmrSnapshotLabel}): ${joinFigures(list)}.`,
    );
  } else if (!input.pfas) {
    parts.push(
      `This packaged UCMR snapshot (${ucmrSnapshotLabel}) has no matching PFAS record for PWSID ${input.pwsid}. Missing coverage does not establish detection or nondetection.`,
    );
  } else {
    parts.push(
      `This UCMR snapshot (${ucmrSnapshotLabel}) lists no reportable PFAS detections for PWSID ${input.pwsid}. That does not prove every compound is absent at your tap.`,
    );
  }

  if (ccrPfas.length) {
    const yearNote = ccrPfas[0]?.note?.match(/(\d{4}–\d{4}|\d{4})/)?.[1];
    const avgLabel = yearNote
      ? `Utility report average (${yearNote})`
      : 'Utility report average';
    const highlighted = ccrPfas.filter((row) => /^(PFOA|PFOS|PFHxS|PFNA|HFPO-DA)$/i.test(row.name)).slice(0, 3);
    const list = highlighted.length ? highlighted : ccrPfas.slice(0, 3);
    parts.push(`${avgLabel}: ${joinFigures(list)}.`);
  }

  if (ucmrOverBenchmarkCount > 0) {
    parts.push(
      `This packaged snapshot lists ${ucmrOverBenchmarkCount} UCMR compound peak${ucmrOverBenchmarkCount === 1 ? '' : 's'} above EPA April 2024 comparison benchmarks. That is not an official current health-based violation finding.`,
    );
  } else {
    parts.push(
      'This packaged snapshot does not list a UCMR compound peak above EPA April 2024 comparison benchmarks. Current health-based compliance is not verified on this page — use the EPA SDWIS record linked below.',
    );
  }

  return {
    cityName: input.cityName,
    system: input.system,
    pwsid: input.pwsid,
    sourceType,
    leadPpb,
    ucmrSnapshotLabel,
    ucmrPfas,
    ucmrOverBenchmarkCount,
    ccrPfas,
    paragraph: parts.join(' '),
    caveat: CITY_TAP_CAVEAT,
    sdwisUrl: sdwisPublicReportUrl(input.pwsid),
    echoUrl: echoFacilityUrl(input.pwsid),
    ccrFinderUrl: OFFICIAL_LINKS.ccr,
  };
}

export function buildTapWaterSafeFaqAnswer(input: {
  cityName: string;
  system: string;
  pwsid: string;
  zip: string;
  pfas: CityPfasSnapshot;
  waterProfile?: WaterProfile;
}): string {
  const model = buildCityDirectAnswer(input);
  return `${model.paragraph} ${model.caveat}`;
}

export function isTapWaterSafetyQuestion(question: string): boolean {
  return /safe to drink/i.test(question);
}
