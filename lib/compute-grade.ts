/**
 * Single entry: computeGrade(pwsid) loads packaged EPA files and runs the model.
 * Live ZIP lookups pass extra violation rows, contaminants, and lead periods.
 */

import type { ContaminantRow } from '@/lib/water-contaminants';
import lcrHistoryRaw from '@/data/lcr-sample-history.json';
import ucmrAvgRaw from '@/data/ucmr5-point-averages.json';
import echoGradeRaw from '@/data/echo-grade-inputs.json';
import {
  computeGradeFromInputs,
  type ContaminantForGrade,
  type GradeInputs,
  type GradeResult,
  type GradeViolation,
  type LeadPeriod,
  type PfasPointAverages,
} from '@/lib/grade-model';
import { GRADE_MODEL_VERSION } from '@/lib/grade-model-version';
import { CITIES } from '@/app/water/[city]/cities-data';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import { getPwsidCcrContaminants } from '@/lib/pwsid-ccr-contaminants';
import { getLcrLead } from '@/lib/lcr-lead';
import { getCityPfasData } from '@/lib/ucmr5-city-pfas';
import { decodePfasMonitoring } from '@/lib/pfas-monitoring';
import { PFAS_GRADE_CONFIG } from '@/lib/pfas-grade-config';
import { getEnvirofactsViolationCount } from '@/lib/epa-violation-counts';
import { uniqueViolationGradeRows } from '@/lib/sdwis-unique-violations';
import { getStatePfasResults } from '@/lib/state-pfas';
import { getWaterNotices } from '@/lib/water-notices';
import { isInactivePwsid, resolveActivePwsid } from '@/lib/pws-active';
import { yearFromNote } from '@/lib/sample-year';
import { normalizeAnalyteName } from '@/lib/health-analyte';
import { EPA_DATA_AS_OF } from '@/lib/epa-data-as-of';
import type { ViolationRecord } from '@/lib/health-weighted-grade';

export { GRADE_MODEL_VERSION };

type LcrHistoryFile = {
  byPwsid?: Record<string, { periods: LeadPeriod[] }>;
};

type UcmrAvgFile = {
  byPwsid?: Record<string, {
    pfoa: number; pfos: number; pfhxs: number; pfna: number;
    hfpoDa: number; pfbs: number; hazardIndex: number; singleSamplePoints?: boolean;
  }>;
};

type EchoFile = {
  generatedAt?: string;
  byPwsid?: Record<string, {
    seriousViolator?: boolean;
    enforcementPriority?: boolean;
    violations?: GradeViolation[];
  }>;
};

const LCR_HISTORY = lcrHistoryRaw as LcrHistoryFile;
const UCMR_AVG = ucmrAvgRaw as UcmrAvgFile;
const ECHO_CACHE = echoGradeRaw as EchoFile;
function echoFile(): EchoFile | null {
  return ECHO_CACHE;
}

function contaminantRowsToGrade(rows: ContaminantRow[]): ContaminantForGrade[] {
  const out: ContaminantForGrade[] = [];
  for (const row of rows) {
    if (row.level == null || !Number.isFinite(row.level) || row.level <= 0) continue;
    if (row.violationBased) continue;
    const blob = `${row.note} ${row.source}`;
    const complianceType = /lraa|running annual average|compliance value|sdwis compliance/i.test(blob);
    out.push({
      name: row.name,
      value: row.level,
      unit: row.unit,
      year: yearFromNote(row.note, row.source),
      complianceType,
      source: row.source,
    });
  }
  return out;
}

export function leadPeriodsForPwsid(pwsid: string): LeadPeriod[] | null {
  const id = pwsid.trim().toUpperCase();
  const hist = LCR_HISTORY?.byPwsid?.[id]?.periods;
  if (hist?.length) return hist;
  const overlay = getLcrLead(id);
  if (!overlay) return null;
  const year = yearFromNote(overlay.source, overlay.source);
  if (!year) return null;
  return [{ endIso: `${year}-12-31`, ppb: overlay.leadPpb, trusted: overlay.kind !== 'packaged' }];
}

function applyStatePfasToAverages(id: string, base: PfasPointAverages | null): PfasPointAverages | null {
  const state = getStatePfasResults(id);
  if (!state.length) return base;
  const next: PfasPointAverages = base ?? {
    method: 'peak-fallback',
    pfoa: 0,
    pfos: 0,
    pfhxs: 0,
    pfna: 0,
    hfpoDa: 0,
    pfbs: 0,
    hazardIndex: 0,
  };
  let { pfoa, pfos, pfhxs, pfna, hfpoDa, pfbs } = next;
  let pfoaSource = next.pfoaSource ?? (pfoa > 0 ? 'ucmr5' as const : undefined);
  let pfosSource = next.pfosSource ?? (pfos > 0 ? 'ucmr5' as const : undefined);
  for (const row of state) {
    if (row.unit !== 'ppt' || !(row.value > 0)) continue;
    const key = row.analyte.trim().toUpperCase();
    if (key === 'PFOA' && row.value > pfoa) {
      pfoaSource = pfoa > 0 ? 'both' : 'state';
      pfoa = row.value;
    } else if (key === 'PFOS' && row.value > pfos) {
      pfosSource = pfos > 0 ? 'both' : 'state';
      pfos = row.value;
    } else if (key === 'PFHXS' && row.value > pfhxs) {
      pfhxs = row.value;
    } else if (key === 'PFNA' && row.value > pfna) {
      pfna = row.value;
    } else if ((key === 'HFPO-DA' || key === 'GENX') && row.value > hfpoDa) {
      hfpoDa = row.value;
    } else if (key === 'PFBS' && row.value > pfbs) {
      pfbs = row.value;
    }
  }
  const hb = PFAS_GRADE_CONFIG.hbwcPpt;
  const hazardIndex = pfhxs / hb.pfhxs + pfna / hb.pfna + hfpoDa / hb['hfpo-da'] + pfbs / hb.pfbs;
  return {
    ...next,
    pfoa,
    pfos,
    pfhxs,
    pfna,
    hfpoDa,
    pfbs,
    hazardIndex: Math.round(hazardIndex * 1000) / 1000,
    pfoaSource,
    pfosSource,
  };
}

export function pfasForPwsid(pwsid: string): PfasPointAverages | null {
  const id = pwsid.trim().toUpperCase();
  const avg = UCMR_AVG?.byPwsid?.[id];
  let base: PfasPointAverages | null = null;
  if (avg) {
    base = {
      method: 'sample-point-average',
      pfoa: avg.pfoa,
      pfos: avg.pfos,
      pfhxs: avg.pfhxs,
      pfna: avg.pfna,
      hfpoDa: avg.hfpoDa,
      pfbs: avg.pfbs,
      hazardIndex: avg.hazardIndex,
      singleSamplePoints: avg.singleSamplePoints,
    };
  } else {
    const snap = getCityPfasData(id);
    if (snap) {
      const byName = (n: string) => snap.compounds.find(([name]) => name.toUpperCase() === n)?.[1] ?? 0;
      const pfoa = byName('PFOA');
      const pfos = byName('PFOS');
      const pfhxs = byName('PFHXS');
      const pfna = byName('PFNA');
      const hfpoDa = byName('HFPO-DA');
      const pfbs = byName('PFBS');
      const hb = PFAS_GRADE_CONFIG.hbwcPpt;
      const hazardIndex = pfhxs / hb.pfhxs + pfna / hb.pfna + hfpoDa / hb['hfpo-da'] + pfbs / hb.pfbs;
      base = {
        method: 'peak-fallback',
        pfoa, pfos, pfhxs, pfna, hfpoDa, pfbs,
        hazardIndex: Math.round(hazardIndex * 1000) / 1000,
      };
    }
  }
  return applyStatePfasToAverages(id, base);
}

function packagedViolations(pwsid: string): { records: GradeViolation[] | null; knownEmpty: boolean } {
  const id = pwsid.trim().toUpperCase();
  const unique = uniqueViolationGradeRows(id);
  if (unique) {
    return { records: unique, knownEmpty: unique.length === 0 };
  }
  const packed = echoFile()?.byPwsid?.[id];
  if (packed?.violations) {
    return { records: packed.violations, knownEmpty: packed.violations.length === 0 };
  }
  const count = getEnvirofactsViolationCount(id);
  if (count === 0) return { records: [], knownEmpty: true };
  return { records: null, knownEmpty: false };
}

function ucmrLithiumContaminants(pwsid: string): ContaminantRow[] {
  const snap = getCityPfasData(pwsid);
  if (snap?.lithiumUgL == null || !(snap.lithiumUgL > 0)) return [];
  return [{
    name: 'Lithium',
    level: snap.lithiumUgL,
    limit: 10,
    unit: 'μg/L',
    severity: snap.lithiumUgL > 10 ? 'moderate' : 'low',
    note: 'EPA UCMR5 2023-2025',
    source: 'EPA UCMR5',
  }];
}

export function violationRecordsToGrade(records: ViolationRecord[] | undefined): GradeViolation[] | undefined {
  if (!records?.length) return undefined;
  return records.map((r, i) => {
    const beginIso = r.beginIso
      || (r.year != null ? `${r.year}-01-01` : null);
    const id = (r.id || '').trim() || `cached:${r.category}:${r.year}:${i}`;
    return {
      id,
      category: r.category,
      beginIso,
      status: (r.status || '').trim(),
      publicNotificationTier: r.publicNotificationTier ?? null,
      healthBased: /^(MCL|MRDL|TT)$/i.test(r.category),
    };
  });
}

export function liveRowsToGradeViolations(rows: Array<Record<string, unknown>>): GradeViolation[] {
  const out: GradeViolation[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const id = String(row.violation_id ?? row.VIOLATION_ID ?? row.ViolationID ?? '').trim();
    const category = String(row.violation_category_code ?? row.VIOLATION_CATEGORY_CODE ?? '').trim();
    const begin = String(
      row.compl_per_begin_date ?? row.COMPL_PER_BEGIN_DATE ?? row.compliance_period_begin_date ?? '',
    ).slice(0, 10);
    const status = String(
      row.violation_status ?? row.VIOLATION_STATUS ?? row.violation_status_code ?? row.Status ?? '',
    );
    const key = id || `${category}:${begin}:${out.length}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const tierRaw = row.public_notification_tier ?? row.PUBLIC_NOTIFICATION_TIER;
    const hb = String(row.is_health_based_ind ?? row.IS_HEALTH_BASED_IND ?? '').toUpperCase();
    out.push({
      id: key,
      category,
      beginIso: /^\d{4}-\d{2}-\d{2}$/.test(begin) ? begin : (begin.slice(0, 4).length === 4 ? `${begin.slice(0, 4)}-01-01` : null),
      status,
      publicNotificationTier: tierRaw == null || tierRaw === '' ? null : Number(tierRaw),
      healthBased: hb === 'Y' || hb === 'YES' || /^(MCL|MRDL|TT)$/i.test(category),
    });
  }
  return out;
}

export type ComputeGradeOptions = {
  contaminants?: ContaminantRow[];
  violationRecords?: ViolationRecord[];
  liveViolations?: Array<Record<string, unknown>>;
  leadPeriods?: LeadPeriod[];
  pfas?: PfasPointAverages | null;
  skipPackagedContaminants?: boolean;
  referenceIso?: string;
  /** When 0 and no live rows, treat violations as a known-empty 5-year window. */
  sdwaViolationCount?: number;
};

function waterProfileContaminants(pwsid: string): ContaminantRow[] {
  const id = pwsid.trim().toUpperCase();
  for (const [slug, cd] of Object.entries(CITIES)) {
    const resolved = resolveCityPwsid(slug, cd.pwsid, cd.zip).toUpperCase();
    if (resolved !== id && cd.pwsid.toUpperCase() !== id) continue;
    const wp = cd.waterProfile;
    if (!wp) continue;
    const source = wp.source || 'Utility CCR (city profile)';
    const rows: ContaminantRow[] = [];
    if (wp.nitrate != null && wp.nitrate > 0) {
      rows.push({
        name: 'Nitrate',
        level: wp.nitrate,
        limit: 10,
        unit: 'ppm',
        severity: 'low',
        note: source,
        source,
      });
    }
    if (wp.arsenicPpb != null && wp.arsenicPpb > 0) {
      rows.push({
        name: 'Arsenic',
        level: wp.arsenicPpb,
        limit: 10,
        unit: 'ppb',
        severity: 'low',
        note: source,
        source,
      });
    }
    if (wp.radiumPciL != null && wp.radiumPciL > 0) {
      rows.push({
        name: 'Radium',
        level: wp.radiumPciL,
        limit: 5,
        unit: 'pCi/L',
        severity: 'low',
        note: source,
        source,
      });
    }
    return rows;
  }
  return [];
}

export function computeGrade(pwsid: string, opts?: ComputeGradeOptions): GradeResult {
  const active = resolveActivePwsid(pwsid);
  const ccr = opts?.skipPackagedContaminants ? [] : getPwsidCcrContaminants(active);
  const profileFill = ccr.length ? [] : waterProfileContaminants(active);
  const extra = opts?.contaminants ?? [];
  const lithiumFill = opts?.skipPackagedContaminants ? [] : ucmrLithiumContaminants(active);
  const merged = [...ccr, ...profileFill, ...lithiumFill];
  const names = new Set(merged.map((r) => normalizeAnalyteName(r.name)));
  for (const row of extra) {
    const key = normalizeAnalyteName(row.name);
    if (names.has(key)) continue;
    merged.push(row);
    names.add(key);
  }
  const contaminants = merged.length ? contaminantRowsToGrade(merged) : (opts?.contaminants ? contaminantRowsToGrade(opts.contaminants) : null);
  const hasContaminants = contaminants != null && contaminants.length > 0;

  const packed = packagedViolations(active);
  const live = opts?.liveViolations?.length
    ? liveRowsToGradeViolations(opts.liveViolations)
    : opts?.violationRecords
      ? violationRecordsToGrade(opts.violationRecords)
      : undefined;

  let violations = live ?? packed.records;
  let knownEmpty = live ? live.length === 0 : packed.knownEmpty;
  if (violations == null && opts?.sdwaViolationCount === 0) {
    violations = [];
    knownEmpty = true;
  }

  const echo = echoFile()?.byPwsid?.[active];
  const inputs: GradeInputs = {
    pwsid: active,
    referenceIso: opts?.referenceIso,
    contaminants: hasContaminants ? contaminants : (opts?.contaminants ? contaminantRowsToGrade(opts.contaminants) : (ccr.length ? contaminantRowsToGrade(ccr) : null)),
    leadPeriods: opts?.leadPeriods ?? leadPeriodsForPwsid(active),
    pfas: opts?.pfas === undefined ? pfasForPwsid(active) : applyStatePfasToAverages(active, opts.pfas),
    violations,
    violationsKnownEmpty: knownEmpty,
    seriousViolator: echo?.seriousViolator,
    enforcementPriority: echo?.enforcementPriority,
    notices: getWaterNotices(active),
    pwsActive: !isInactivePwsid(pwsid),
    echoAsOfIso: echoFile()?.generatedAt ?? EPA_DATA_AS_OF.envirofactsViolationCounts.asOf,
  };
  if (!inputs.contaminants?.length && !opts?.contaminants) {
    inputs.contaminants = ccr.length ? contaminantRowsToGrade(ccr) : null;
  }
  return computeGradeFromInputs(inputs);
}

export function computeGradeFromRows(opts: {
  pwsid: string;
  contaminants?: ContaminantRow[];
  pfasSnapshot?: ReturnType<typeof decodePfasMonitoring>;
  violationRecords?: ViolationRecord[];
  liveViolations?: Array<Record<string, unknown>>;
  sdwaViolationCount?: number;
  autoLoadPackaged?: boolean;
}): GradeResult {
  const active = resolveActivePwsid(opts.pwsid);
  if (opts.autoLoadPackaged === false) {
    const contaminants = opts.contaminants?.length ? contaminantRowsToGrade(opts.contaminants) : null;
    let pfas: PfasPointAverages | null = null;
    if (opts.pfasSnapshot) {
      pfas = pfasFromSnapshot(opts.pfasSnapshot);
    }
    let violations: GradeViolation[] | null = null;
    let knownEmpty = false;
    if (opts.liveViolations) {
      violations = liveRowsToGradeViolations(opts.liveViolations);
    } else if (opts.violationRecords) {
      violations = violationRecordsToGrade(opts.violationRecords) ?? [];
    } else if (opts.sdwaViolationCount === 0) {
      violations = [];
      knownEmpty = true;
    }
    return computeGradeFromInputs({
      pwsid: active,
      contaminants,
      leadPeriods: opts.contaminants ? leadFromContaminantRows(opts.contaminants) : null,
      pfas,
      violations,
      violationsKnownEmpty: knownEmpty || (violations != null && violations.length === 0 && opts.sdwaViolationCount === 0),
      notices: [],
      pwsActive: true,
      applyCoreCoverageCaps: false,
    });
  }
  return computeGrade(active, {
    contaminants: opts.contaminants,
    violationRecords: opts.violationRecords,
    liveViolations: opts.liveViolations,
    pfas: opts.pfasSnapshot ? pfasFromSnapshot(opts.pfasSnapshot) : undefined,
  });
}

function pfasFromSnapshot(snap: NonNullable<ReturnType<typeof decodePfasMonitoring>>): PfasPointAverages {
  const byName = (n: string) => snap.compounds.find(([name]) => name.toUpperCase() === n)?.[1] ?? 0;
  const pfoa = byName('PFOA');
  const pfos = byName('PFOS');
  const pfhxs = byName('PFHXS');
  const pfna = byName('PFNA');
  const hfpoDa = byName('HFPO-DA');
  const pfbs = byName('PFBS');
  const hb = PFAS_GRADE_CONFIG.hbwcPpt;
  return {
    method: 'peak-fallback',
    pfoa, pfos, pfhxs, pfna, hfpoDa, pfbs,
    hazardIndex: Math.round((pfhxs / hb.pfhxs + pfna / hb.pfna + hfpoDa / hb['hfpo-da'] + pfbs / hb.pfbs) * 1000) / 1000,
  };
}

function leadFromContaminantRows(rows: ContaminantRow[]): LeadPeriod[] | null {
  const lead = rows.find((r) => normalizeAnalyteName(r.name) === 'lead' && r.level != null && r.level > 0);
  if (!lead || lead.level == null) return null;
  const year = yearFromNote(lead.note, lead.source);
  return [{ endIso: year ? `${year}-06-30` : '2024-06-30', ppb: lead.level }];
}
