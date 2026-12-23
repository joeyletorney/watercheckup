/**
 * Six-row "water basics" card for ZIP results.
 *
 * EPA does not collect hardness, pH, or iron for tap water. Nitrate is on the
 * federal file only when a utility has a nitrate violation. Lead and copper are
 * 90th-percentile LCR summaries (PB90 / CU90), not a reading at your tap.
 */

import { CITIES, type WaterProfile } from '@/app/water/[city]/cities-data';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import { epaCcrSearchUrl } from '@/lib/epa-ccr-url';
import { EPA_CCR_FINDER_URL, EPA_LEAD_ACTION_LEVEL_UGL, LEAD_ACTION_LEVEL_DROP_NOTE } from '@/lib/epa-data';
import type { LcrCopperResult, LcrLeadResult } from '@/lib/lcr-lead';
import {
  SDWIS_COPPER_SUMMARY_CODE,
  SDWIS_LEAD_SUMMARY_CODE,
  SDWIS_NITRATE_CODE,
  normalizeSdwisContaminantCode,
} from '@/lib/sdwis-contaminant-codes';
import { analyzeHardnessMgL } from '@/lib/water-hardness-shared';

export const WATER_BASICS_CAVEAT =
  'Tap water readings can differ from house to house. A home test is the only way to know yours.';

export const EPA_DOES_NOT_TRACK =
  "EPA doesn't track this. Your utility's yearly report usually lists it.";

export type WaterBasicsParam = 'lead' | 'copper' | 'nitrate' | 'hardness' | 'ph' | 'iron';

export type WaterBasicsBadge = 'EPA record' | "Your utility's report";

export type WaterBasicsRow = {
  id: WaterBasicsParam;
  name: string;
  valueLabel: string;
  sourceBadge: WaterBasicsBadge;
  dateLabel: string | null;
  stale: boolean;
  meaning: string;
  reportHref?: string;
  reportLabel?: string;
};

export type WaterBasicsCardData = {
  rows: WaterBasicsRow[];
  caveat: string;
  ccrHref: string;
  ccrLabel: string;
  ccrFinderHref?: string;
  ccrGoogleHref?: string;
  stateCode?: string;
  systemName?: string;
};

export type LiveLcrNinetieth = {
  ppb: number;
  endDate: string | null;
};

export type NitrateViolationRecord = {
  measure: number | null;
  unit: string;
  beginIso: string | null;
  endIso: string | null;
  open: boolean;
};

export type CityProfileBasics = {
  hardness?: number;
  pH?: number;
  iron?: number;
  source?: string;
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const STALE_AFTER_MS = 6 * 365.25 * 24 * 60 * 60 * 1000;

type FieldGetter = (row: Record<string, unknown>, key: string) => unknown;

export function parseEpaDate(value: unknown): string | null {
  const s = String(value ?? '').trim();
  if (!s) return null;
  const iso = /^(\d{4}-\d{2}-\d{2})/.exec(s);
  if (iso) return iso[1]!;
  const mdy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);
  if (!mdy) return null;
  return `${mdy[3]}-${mdy[1]!.padStart(2, '0')}-${mdy[2]!.padStart(2, '0')}`;
}

export function formatMonthYear(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const [year, month] = iso.split('-').map(Number);
  if (!year || !month || month < 1 || month > 12) return iso.slice(0, 7);
  return `${MONTHS[month - 1]} ${year}`;
}

function isStaleIso(iso: string | null, now = new Date()): boolean {
  if (!iso) return false;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return false;
  return now.getTime() - t > STALE_AFTER_MS;
}

function formatPpb(ppb: number): string {
  if (!Number.isFinite(ppb)) return '';
  if (Number.isInteger(ppb)) return String(ppb);
  const rounded = Math.round(ppb * 100) / 100;
  return String(rounded);
}

function formatMeasure(value: number, unit: string): string {
  const u = unit.trim() || 'mg/L';
  if (Number.isInteger(value)) return `${value} ${u}`;
  const digits = value >= 10 ? 1 : 2;
  return `${value.toFixed(digits)} ${u}`;
}

function yearFromSource(source?: string): string | null {
  const m = String(source || '').match(/\b(20\d{2})\b/);
  return m ? m[1]! : null;
}

export function getCityWaterProfileForPwsid(pwsid: string): { slug: string; name: string; profile: WaterProfile } | null {
  const id = pwsid.trim().toUpperCase();
  if (!id) return null;
  for (const [slug, city] of Object.entries(CITIES)) {
    if (resolveCityPwsid(slug, city.pwsid, city.zip).toUpperCase() !== id) continue;
    if (!city.waterProfile) continue;
    return { slug, name: city.name, profile: city.waterProfile };
  }
  return null;
}

function parseSarId(value: unknown): number {
  const n = Number(String(value ?? '').trim());
  return Number.isFinite(n) ? n : 0;
}

/** Prefer a later sampling date, then a higher numeric SAR id. Never string-sort SAR ids. */
function isNewerLcrSample(
  next: { endDate: string | null; sar: number },
  prev: { endDate: string | null; sar: number } | null,
): boolean {
  if (!prev) return true;
  const nextDate = next.endDate || '';
  const prevDate = prev.endDate || '';
  if (nextDate !== prevDate) return nextDate > prevDate;
  return next.sar >= prev.sar;
}

export function extractLiveLcrNinetieths(
  samples: unknown[],
  f: FieldGetter,
): { lead: LiveLcrNinetieth | null; copper: LiveLcrNinetieth | null } {
  let lead: LiveLcrNinetieth | null = null;
  let copper: LiveLcrNinetieth | null = null;
  let leadRank: { endDate: string | null; sar: number } | null = null;
  let copperRank: { endDate: string | null; sar: number } | null = null;

  for (const raw of samples) {
    if (!raw || typeof raw !== 'object') continue;
    const row = raw as Record<string, unknown>;
    const code = normalizeSdwisContaminantCode(String(f(row, 'contaminant_code') || ''));
    if (code !== SDWIS_LEAD_SUMMARY_CODE && code !== SDWIS_COPPER_SUMMARY_CODE) continue;
    const measure = Number(f(row, 'sample_measure'));
    if (!Number.isFinite(measure)) continue;
    const unit = String(f(row, 'unit_of_measure') || '').toLowerCase();
    const ppb = unit.includes('mg/l') || unit === 'mg/l' ? measure * 1000 : measure;
    if (!Number.isFinite(ppb) || Math.abs(ppb) > 50_000) continue;
    const endDate =
      parseEpaDate(f(row, 'sampling_end_date')) ||
      parseEpaDate(f(row, 'sampling_start_date'));
    const sar = parseSarId(f(row, 'sar_id'));
    const rank = { endDate, sar };
    const next: LiveLcrNinetieth = { ppb: ppb < 0 ? 0 : ppb, endDate };
    if (code === SDWIS_LEAD_SUMMARY_CODE && isNewerLcrSample(rank, leadRank)) {
      lead = next;
      leadRank = rank;
    }
    if (code === SDWIS_COPPER_SUMMARY_CODE && isNewerLcrSample(rank, copperRank)) {
      copper = next;
      copperRank = rank;
    }
  }
  return { lead, copper };
}

export function extractNitrateViolationRecords(
  violations: unknown[],
  f: FieldGetter,
  statusCode: (row: Record<string, unknown>) => string,
  isOpen: (status: string) => boolean,
  beginDate: (row: Record<string, unknown>) => string,
): NitrateViolationRecord[] {
  const out: NitrateViolationRecord[] = [];
  for (const raw of violations) {
    if (!raw || typeof raw !== 'object') continue;
    const row = raw as Record<string, unknown>;
    const code = normalizeSdwisContaminantCode(String(f(row, 'contaminant_code') || ''));
    if (code !== SDWIS_NITRATE_CODE) continue;
    const cat = String(f(row, 'violation_category_code') || '').toUpperCase();
    const healthFlag = String(f(row, 'is_health_based_ind') || '').toUpperCase();
    const healthBased = cat === 'MCL' || cat === 'MRDL' || cat === 'TT' || healthFlag === 'Y' || healthFlag === 'YES';
    if (!healthBased) continue;
    const measureRaw = f(row, 'viol_measure') ?? f(row, 'violation_measure');
    const measure = measureRaw == null || measureRaw === '' ? null : Number(measureRaw);
    const unit = String(f(row, 'unit_of_measure') || f(row, 'unit_meas_code') || 'mg/L').trim() || 'mg/L';
    const begin = parseEpaDate(beginDate(row) || f(row, 'compl_per_begin_date'));
    const end = parseEpaDate(f(row, 'compliance_period_end_date') || f(row, 'compl_per_end_date'));
    out.push({
      measure: measure != null && Number.isFinite(measure) ? measure : null,
      unit: /mg/i.test(unit) ? 'mg/L' : unit,
      beginIso: begin,
      endIso: end,
      open: isOpen(statusCode(row)),
    });
  }
  return out;
}

function pickNitrate(records: NitrateViolationRecord[]): NitrateViolationRecord | null {
  if (!records.length) return null;
  const ranked = [...records].sort((a, b) => {
    if (a.open !== b.open) return a.open ? -1 : 1;
    return String(b.beginIso || '').localeCompare(String(a.beginIso || ''));
  });
  return ranked[0] || null;
}

function lcrDateLabel(iso: string | null, stale: boolean): string | null {
  if (!iso) return 'sample date not in EPA\'s packaged file';
  const monthYear = formatMonthYear(iso);
  if (stale) return `last sampled ${iso.slice(0, 4)}`;
  return monthYear ? `period ended ${monthYear}` : iso;
}

function notTrackedRow(id: WaterBasicsParam, name: string, meaning: string, ccrHref: string): WaterBasicsRow {
  return {
    id,
    name,
    valueLabel: EPA_DOES_NOT_TRACK,
    sourceBadge: "Your utility's report",
    dateLabel: null,
    stale: false,
    meaning,
    reportHref: ccrHref,
    reportLabel: "Open your utility's report on EPA.gov",
  };
}

function profileDateLabel(source?: string): string | null {
  const year = yearFromSource(source);
  return year ? `Your utility's report, ${year}` : (source ? source : null);
}

export function buildWaterBasics(input: {
  lcrLead: LcrLeadResult | null;
  lcrCopper: LcrCopperResult | null;
  liveLcr: { lead: LiveLcrNinetieth | null; copper: LiveLcrNinetieth | null };
  nitrateViolations: NitrateViolationRecord[];
  cityProfile: CityProfileBasics | null;
  ccrHref?: string;
  ccrLabel?: string;
  ccrFinderHref?: string;
  ccrGoogleHref?: string;
  stateCode?: string;
  systemName?: string;
  now?: Date;
  violationCoverage?: 'available' | 'cached' | 'unavailable';
}): WaterBasicsCardData {
  const ccrHref = input.ccrHref || input.ccrFinderHref || epaCcrSearchUrl(input.stateCode, input.systemName) || EPA_CCR_FINDER_URL;
  const now = input.now ?? new Date();
  const profile = input.cityProfile;
  const ccrLabel = input.ccrLabel || "Open your utility's report on EPA.gov";
  const violationCoverage = input.violationCoverage ?? 'available';

  const canonicalLead = input.lcrLead;
  const leadDate = input.liveLcr.lead?.endDate ?? null;
  const leadFromCcr = canonicalLead?.kind === 'ccr';
  const leadNd = canonicalLead?.display === 'ND';
  const leadValue = canonicalLead?.leadPpb ?? input.liveLcr.lead?.ppb ?? null;
  const leadHasValue = canonicalLead != null || input.liveLcr.lead != null;
  const leadDateLabel = leadFromCcr
    ? profileDateLabel(canonicalLead?.source)
    : lcrDateLabel(leadDate, isStaleIso(leadDate, now));
  const leadStale = leadFromCcr ? false : isStaleIso(leadDate, now);
  const lead: WaterBasicsRow = !leadHasValue
    ? {
        id: 'lead',
        name: 'Lead',
        valueLabel: 'No EPA 90th-percentile lead result on file for this system.',
        sourceBadge: 'EPA record',
        dateLabel: null,
        stale: false,
        meaning: `EPA's action level is ${EPA_LEAD_ACTION_LEVEL_UGL} ppb. ${LEAD_ACTION_LEVEL_DROP_NOTE} There is no safe level for lead.`,
      }
    : {
        id: 'lead',
        name: 'Lead',
        valueLabel: leadNd
          ? 'ND (90th percentile)'
          : `${formatPpb(leadValue ?? 0)} ppb (90th percentile)`,
        sourceBadge: leadFromCcr ? "Your utility's report" : 'EPA record',
        dateLabel: leadDateLabel,
        stale: leadStale,
        meaning: `EPA's action level is ${EPA_LEAD_ACTION_LEVEL_UGL} ppb. ${LEAD_ACTION_LEVEL_DROP_NOTE} There is no safe level for lead. This is a utility-wide 90th percentile from sampled homes, not your tap.`,
      };

  const copperValue = input.lcrCopper?.copperPpb ?? input.liveLcr.copper?.ppb ?? null;
  const copperDate = input.liveLcr.copper?.endDate ?? null;
  const copperStale = isStaleIso(copperDate, now);
  const copper: WaterBasicsRow = copperValue == null
    ? {
        id: 'copper',
        name: 'Copper',
        valueLabel: 'No EPA 90th-percentile copper result on file for this system.',
        sourceBadge: 'EPA record',
        dateLabel: null,
        stale: false,
        meaning: "EPA's action level is 1.3 mg/L (1,300 ppb).",
      }
    : {
        id: 'copper',
        name: 'Copper',
        valueLabel: `${formatPpb(copperValue)} ppb (90th percentile)`,
        sourceBadge: 'EPA record',
        dateLabel: lcrDateLabel(copperDate, copperStale),
        stale: copperStale,
        meaning: "EPA's action level is 1.3 mg/L (1,300 ppb). This is a utility-wide 90th percentile from sampled homes, not your tap.",
      };

  const nitrateHit = pickNitrate(input.nitrateViolations);
  let nitrate: WaterBasicsRow;
  if (violationCoverage === 'unavailable') {
    nitrate = {
      id: 'nitrate',
      name: 'Nitrate',
      valueLabel: "EPA's nitrate record isn't available for this lookup.",
      sourceBadge: 'EPA record',
      dateLabel: null,
      stale: false,
      meaning:
        "We could not load EPA's current nitrate violations for this system. That is not the same as a clean nitrate record. Check again later, or open your utility's yearly report.",
      reportHref: ccrHref,
      reportLabel: ccrLabel,
    };
  } else if (!nitrateHit) {
    nitrate = {
      id: 'nitrate',
      name: 'Nitrate',
      valueLabel: "No nitrate violation on EPA's record.",
      sourceBadge: 'EPA record',
      dateLabel: null,
      stale: false,
      meaning:
        "No nitrate violation on EPA's record. Utilities do not report nitrate readings to EPA unless there is a violation, so check your utility's report for the actual number.",
      reportHref: ccrHref,
      reportLabel: ccrLabel,
    };
  } else {
    const period = formatMonthYear(nitrateHit.beginIso);
    const amount = nitrateHit.measure != null ? formatMeasure(nitrateHit.measure, nitrateHit.unit) : null;
    const status = nitrateHit.open ? 'Open' : 'Resolved';
    nitrate = {
      id: 'nitrate',
      name: 'Nitrate',
      valueLabel: amount
        ? `${amount} (${status.toLowerCase()} EPA violation)`
        : `${status} nitrate MCL violation on EPA's record`,
      sourceBadge: 'EPA record',
      dateLabel: period ? `period beginning ${period}` : null,
      stale: isStaleIso(nitrateHit.beginIso, now),
      meaning: "EPA's limit is 10 mg/L as nitrogen. Nitrate is mainly a concern for infants.",
    };
  }

  const hardnessMeaning =
    'Hardness is calcium and magnesium. Soft is up to 60 mg/L as calcium carbonate; very hard is above 180. That is a comfort and plumbing issue, not a health limit.';
  const phMeaning =
    "pH between 6.5 and 8.5 is EPA's secondary range. That is about taste and plumbing, not a health limit.";
  const ironMeaning =
    'Iron above 0.3 mg/L can stain fixtures and taste metallic. That is a comfort issue, not a health limit.';

  const hardness: WaterBasicsRow = profile?.hardness != null && Number.isFinite(profile.hardness)
    ? {
        id: 'hardness',
        name: 'Hardness',
        valueLabel: `${Math.round(profile.hardness * 10) / 10} mg/L as calcium carbonate (${analyzeHardnessMgL(profile.hardness).label.toLowerCase()})`,
        sourceBadge: "Your utility's report",
        dateLabel: profileDateLabel(profile.source),
        stale: false,
        meaning: hardnessMeaning,
        reportHref: ccrHref,
        reportLabel: ccrLabel,
      }
    : notTrackedRow('hardness', 'Hardness', hardnessMeaning, ccrHref);

  const ph: WaterBasicsRow = profile?.pH != null && Number.isFinite(profile.pH)
    ? {
        id: 'ph',
        name: 'pH',
        valueLabel: String(profile.pH),
        sourceBadge: "Your utility's report",
        dateLabel: profileDateLabel(profile.source),
        stale: false,
        meaning: phMeaning,
        reportHref: ccrHref,
        reportLabel: ccrLabel,
      }
    : notTrackedRow('ph', 'pH', phMeaning, ccrHref);

  const iron: WaterBasicsRow = profile?.iron != null && Number.isFinite(profile.iron)
    ? {
        id: 'iron',
        name: 'Iron',
        valueLabel: `${profile.iron} mg/L`,
        sourceBadge: "Your utility's report",
        dateLabel: profileDateLabel(profile.source),
        stale: false,
        meaning: ironMeaning,
        reportHref: ccrHref,
        reportLabel: ccrLabel,
      }
    : notTrackedRow('iron', 'Iron', ironMeaning, ccrHref);

  return {
    rows: [lead, copper, nitrate, hardness, ph, iron],
    caveat: WATER_BASICS_CAVEAT,
    ccrHref,
    ccrLabel,
    ccrFinderHref: input.ccrFinderHref,
    ccrGoogleHref: input.ccrGoogleHref,
    stateCode: input.stateCode,
    systemName: input.systemName,
  };
}
