/**
 * Unified WaterCheckup grade: public display starts at 89 (B+) and never goes higher.
 *
 * 70% what's in the water (A contaminants, B MCLG, C lead, D PFAS)
 * 30% the utility's track record (E health-based violations, F other)
 * Taste and hardness are rated separately and never move the grade.
 */

import { npdwrSpec } from '@/lib/epa-npdwr';
import { PFAS_GRADE_CONFIG, type PfasGradeConfig } from '@/lib/pfas-grade-config';
import {
  DEFAULT_GRADE_REFERENCE_ISO,
  GRADE_MODEL_VERSION,
  leadActionLevelPpb,
  parseIsoDay,
} from '@/lib/grade-model-version';
import {
  displayAnalyteName,
  FLUORIDE_HEALTH_THRESHOLD_PPM,
  isHaa5Component,
  isTthmComponent,
  normalizeAnalyteName,
} from '@/lib/health-analyte';
import {
  alignDisplayedScore,
  applyPublicWaterGradeCeiling,
  gradeIsBetterThan,
  isUngraded,
  NOT_ENOUGH_EPA_DATA_LABEL,
  PUBLIC_WATER_GRADE_CEILING,
  PUBLIC_WATER_GRADE_CEILING_LABEL,
  publicWaterGradeRank,
  scoreToLetterGrade,
} from '@/lib/water-grade';

/** Extra contaminant hits count less than the first: 100%, then 70%, then 50%. */
export const DIMINISHING_HIT_WEIGHTS = [1, 0.7, 0.5] as const;

export function diminishingHitWeight(index: number): number {
  if (index <= 0) return DIMINISHING_HIT_WEIGHTS[0];
  if (index === 1) return DIMINISHING_HIT_WEIGHTS[1];
  return DIMINISHING_HIT_WEIGHTS[2];
}

export const GRADE_WEIGHTS = {
  health: 0.70,
  compliance: 0.30,
  cosmetic: 0,
} as const;

export const FACTOR_MAX = {
  A: 30,
  B: 15,
  C: 15,
  D: 10,
  E: 25,
  F: 5,
} as const;

const SKIP_A = new Set([
  'lead', 'copper', 'pfoa', 'pfos', 'pfhxs', 'pfna', 'hfpo-da', 'pfbs',
  'chromium-6', 'lithium',
]);

export type ConfidenceLabel = 'High' | 'Medium' | 'Low';

export type GradeCap = {
  grade: string;
  reason: string;
};

export type GradeAlert = {
  text: string;
  cap?: string;
};

export type FactorScore = {
  points: number | null;
  max: number;
  label: string;
};

export type ContaminantForGrade = {
  name: string;
  value: number;
  unit: string;
  /** Sample / report year. Null if unknown. */
  year: number | null;
  /** True only for EPA compliance-type values (LRAA, SDWIS compliance). CCR averages are false. */
  complianceType: boolean;
  source: string;
};

export type LeadPeriod = {
  endIso: string;
  ppb: number;
  held?: boolean;
  /** Overlay with a real sample date — keep even if the ppb is a 10-step integer. */
  trusted?: boolean;
};

export type PfasValueSource = 'ucmr5' | 'state' | 'both';

export type PfasPointAverages = {
  method: 'sample-point-average' | 'peak-fallback';
  pfoa: number;
  pfos: number;
  pfhxs: number;
  pfna: number;
  hfpoDa: number;
  pfbs: number;
  hazardIndex: number;
  singleSamplePoints?: boolean;
  /** Set when a state notice supplied PFOA or PFOS used in Factor D. */
  pfoaSource?: PfasValueSource;
  pfosSource?: PfasValueSource;
};

export type GradeViolation = {
  id: string;
  category: string;
  beginIso: string | null;
  status: string;
  /** 40 CFR 141.202 public-notification tier when EPA records it. */
  publicNotificationTier: number | null;
  healthBased: boolean;
};

export type WaterNotice = {
  pwsid: string;
  kind: 'boil-water' | 'do-not-drink';
  startIso: string;
  endIso: string | null;
  source: string;
};

export type GradeInputs = {
  pwsid: string;
  referenceIso?: string;
  contaminants: ContaminantForGrade[] | null;
  leadPeriods: LeadPeriod[] | null;
  pfas: PfasPointAverages | null;
  violations: GradeViolation[] | null;
  /** Known-zero violations (Envirofacts count 0) — Factor E/F score as 0, not missing. */
  violationsKnownEmpty?: boolean;
  seriousViolator?: boolean;
  enforcementPriority?: boolean;
  notices?: WaterNotice[];
  pwsActive?: boolean;
  pwsDisputed?: boolean;
  echoAsOfIso?: string | null;
  pfasConfig?: PfasGradeConfig;
  /** Production reports apply missing-core caps. Unit tests of a single factor may turn this off. */
  applyCoreCoverageCaps?: boolean;
};

export type GradeResult = {
  modelVersion: string;
  pwsid: string;
  /** Null when the system has no letter grade (not enough recent EPA data). */
  score: number | null;
  rankingScore: number | null;
  grade: string;
  unclampedGrade: string;
  label: string;
  gradeColor: string;
  scoreColor: string;
  factors: { A: FactorScore; B: FactorScore; C: FactorScore; D: FactorScore; E: FactorScore; F: FactorScore };
  health: { score: number | null; grade: string; label: string; status: 'scored' | 'not-tested' };
  compliance: { score: number | null; grade: string; label: string; status: 'scored' | 'not-tested' };
  cosmetic: { score: number | null; grade: string; label: string; status: 'scored' | 'not-tested' };
  alerts: GradeAlert[];
  notes: string[];
  caps: GradeCap[];
  confidence: ConfidenceLabel;
  missingCore: string[];
  sourceLine: string;
  sampleYearRange: string;
  asOf: { contaminants?: string; lead?: string; pfas?: string; violations?: string };
};

function daysBetween(a: Date, b: Date): number {
  return (b.getTime() - a.getTime()) / 86_400_000;
}

export function yearsBetween(earlier: Date, later: Date): number {
  return daysBetween(earlier, later) / 365.25;
}

export function violationRecencyMultiplier(begin: Date, reference: Date, open: boolean): number {
  if (open) return 1;
  const age = yearsBetween(begin, reference);
  if (age <= 1) return 1;
  if (age <= 2) return 0.75;
  if (age <= 3) return 0.5;
  if (age <= 5) return 0.25;
  return 0;
}

export function isOpenViolationStatus(status: string): boolean {
  const s = status.trim().toLowerCase();
  if (!s) return false;
  if (/^r\b|resolved|archived|closed/.test(s)) return false;
  if (/unaddr|^u$|^o$|open|^a$|addressed/.test(s)) return true;
  return s === 'unaddressed' || s === 'addressed';
}

export function bandA(ratio: number): number {
  if (!(ratio > 0) || !Number.isFinite(ratio)) return 0;
  if (ratio < 0.1) return 0;
  if (ratio < 0.5) return 2;
  if (ratio < 0.8) return 5;
  if (ratio <= 1) return 10;
  return 10;
}

function letterFromScore100(score: number, applyCeiling: boolean): string {
  const raw = scoreToLetterGrade(score, { applyCeiling: false });
  return applyCeiling ? applyPublicWaterGradeCeiling(raw) : raw;
}

function presentationFromGrade(grade: string): { gradeColor: string; scoreColor: string } {
  if (grade === '—') return { gradeColor: '#94a3b8', scoreColor: '#94a3b8' };
  if (grade.startsWith('B')) return { gradeColor: '#86efac', scoreColor: '#86efac' };
  if (grade.startsWith('C')) return { gradeColor: '#f59e0b', scoreColor: '#f59e0b' };
  if (grade.startsWith('D')) return { gradeColor: '#f97316', scoreColor: '#f97316' };
  return { gradeColor: '#ef4444', scoreColor: '#ef4444' };
}

function lowestCap(grade: string, caps: GradeCap[]): string {
  let g = grade;
  for (const cap of caps) {
    if (publicWaterGradeRank(g) > publicWaterGradeRank(cap.grade)) g = cap.grade;
  }
  return g;
}

export function formatGradeMeasure(value: number): string {
  if (!Number.isFinite(value)) return String(value);
  const rounded = Math.round(value * 1000) / 1000;
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded);
}

export function displayLimitUnit(unit: string): string {
  if (unit.toLowerCase() === 'ppm') return 'mg/L';
  return unit;
}

export function nearLimitCapReason(opts: {
  name: string;
  value: number;
  valueUnit: string;
  limit: number;
  limitUnit: string;
  kind: 'action-level' | 'epa-limit';
  dateUnknown?: boolean;
}): string {
  const dateNote = opts.dateUnknown ? ' (date not reported)' : '';
  const valueText = `${formatGradeMeasure(opts.value)} ${displayLimitUnit(opts.valueUnit)}${dateNote}`;
  const limitText = `${formatGradeMeasure(opts.limit)} ${displayLimitUnit(opts.limitUnit)}`;
  if (opts.kind === 'action-level') {
    return `${opts.name} 90th percentile ${valueText} is close to the ${limitText} action level`;
  }
  return `${opts.name} ${valueText} is close to the ${limitText} EPA limit`;
}

function convertToUnit(value: number, from: string, to: string): number | null {
  const a = from.toLowerCase().replace(/[^a-z/μµ]/g, '');
  const b = to.toLowerCase().replace(/[^a-z/μµ]/g, '');
  const ppm = new Set(['ppm', 'mgl', 'mg/l']);
  const ppb = new Set(['ppb', 'ugl', 'ug/l', 'μg/l', 'µg/l']);
  const ppt = new Set(['ppt', 'ngl', 'ng/l']);
  if (a === b) return value;
  if (ppm.has(a) && ppm.has(b)) return value;
  if (ppb.has(a) && ppb.has(b)) return value;
  if (ppt.has(a) && ppt.has(b)) return value;
  if (ppm.has(a) && ppb.has(b)) return value * 1000;
  if (ppb.has(a) && ppm.has(b)) return value / 1000;
  if (ppb.has(a) && ppt.has(b)) return value * 1000;
  if (ppt.has(a) && ppb.has(b)) return value / 1000;
  if (ppm.has(a) && ppt.has(b)) return value * 1_000_000;
  if (ppt.has(a) && ppm.has(b)) return value / 1_000_000;
  return null;
}

function inScoringWindow(year: number | null, referenceYear: number): boolean {
  if (year == null) return true;
  return referenceYear - year <= 5;
}

function scaleToAvailable(
  factors: { points: number | null; max: number }[],
): { score: number; deducted: number; available: number } {
  const avail = factors.filter((f) => f.points != null);
  if (!avail.length) return { score: 0, deducted: 0, available: 0 };
  const deducted = avail.reduce((s, f) => s + (f.points ?? 0), 0);
  const available = avail.reduce((s, f) => s + f.max, 0);
  const score = Math.round(100 * (available - deducted) / available);
  return { score: Math.max(0, Math.min(100, score)), deducted, available };
}

function scoringWindowRows(
  contaminants: ContaminantForGrade[] | null,
  referenceYear: number,
): { recent: ContaminantForGrade[] } | { missing: true; label: string } {
  if (!contaminants) return { missing: true, label: 'Not tested' };
  const recent = contaminants.filter((c) => inScoringWindow(c.year, referenceYear));
  if (!recent.length && contaminants.length) {
    return { missing: true, label: 'No results in the last 5 years' };
  }
  return { recent };
}

function factorA(inputs: GradeInputs, referenceYear: number, notes: string[], caps: GradeCap[]): FactorScore {
  const window = scoringWindowRows(inputs.contaminants, referenceYear);
  if ('missing' in window) return { points: null, max: FACTOR_MAX.A, label: window.label };
  const recent = window.recent;
  const byName = new Map<string, {
    points: number;
    name: string;
    ratio: number;
    overMcl: boolean;
    compliance: boolean;
    value: number;
    mcl: number;
    mclUnit: string;
    kind: string;
  }>();
  for (const c of recent) {
    const canonical = normalizeAnalyteName(c.name);
    if (SKIP_A.has(canonical) || canonical === 'haa9') continue;
    // TTHM / HAA5 parts are scored only through the group totals (80 / 60 ppb).
    if (isTthmComponent(canonical) || isHaa5Component(canonical)) continue;
    const spec = npdwrSpec(canonical);
    if (!spec || spec.mcl == null || spec.kind === 'none' || spec.scoreViaGroup) continue;
    if (spec.kind === 'pfas-2024' || spec.kind === 'action-level') continue;
    const value = convertToUnit(c.value, c.unit, spec.mclUnit);
    if (value == null || !(value > 0)) continue;
    if (canonical === 'fluoride' && value < FLUORIDE_HEALTH_THRESHOLD_PPM) continue;
    const ratio = value / spec.mcl;
    const over = ratio > 1;
    const points = over && (c.complianceType) ? 30 : bandA(ratio);
    if (over && !c.complianceType) {
      notes.push(
        `${c.name.replace(/\*$/, '').trim()} utility average ${c.value} ${c.unit} is above the MCL (${c.source || 'utility average'}, not an EPA compliance value; no cap from this row)`,
      );
    }
    const prev = byName.get(canonical);
    if (!prev || points > prev.points || (points === prev.points && ratio > prev.ratio)) {
      byName.set(canonical, {
        points,
        name: canonical,
        ratio,
        overMcl: over,
        compliance: c.complianceType,
        value,
        mcl: spec.mcl,
        mclUnit: spec.mclUnit,
        kind: spec.kind,
      });
    }
  }
  const rows = Array.from(byName.values());
  if (!rows.length) {
    return { points: 0, max: FACTOR_MAX.A, label: 'No scored contaminants' };
  }
  rows.sort((a, b) => b.points - a.points || b.ratio - a.ratio);
  let total = 0;
  for (let i = 0; i < rows.length; i++) {
    total += rows[i]!.points * diminishingHitWeight(i);
  }
  const overMcl = rows.filter((r) => r.overMcl);
  if (overMcl.length) {
    const names = overMcl.map((r) => displayAnalyteName(r.name));
    const joined = names.length === 1
      ? names[0]
      : names.length === 2
        ? `${names[0]} and ${names[1]}`
        : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
    caps.push({ grade: 'C', reason: `EPA MCL exceeded for ${joined}` });
  }
  const nearMcl = rows
    .filter((r) => r.kind === 'mcl' && !r.overMcl && r.ratio >= 0.5 && r.ratio <= 1)
    .sort((a, b) => b.ratio - a.ratio);
  for (const row of nearMcl) {
    caps.push({
      grade: 'C+',
      reason: nearLimitCapReason({
        name: displayAnalyteName(row.name),
        value: row.value,
        valueUnit: row.mclUnit,
        limit: row.mcl,
        limitUnit: row.mclUnit,
        kind: 'epa-limit',
      }),
    });
  }
  const points = Math.min(FACTOR_MAX.A, total);
  const top = rows[0]!;
  return {
    points,
    max: FACTOR_MAX.A,
    label: top.overMcl ? `${displayAnalyteName(top.name)} above MCL` : `${displayAnalyteName(top.name)} vs MCL`,
  };
}

function factorB(inputs: GradeInputs, referenceYear: number, notes: string[]): FactorScore {
  const window = scoringWindowRows(inputs.contaminants, referenceYear);
  if ('missing' in window) return { points: null, max: FACTOR_MAX.B, label: window.label };
  const recent = window.recent;
  let points = 0;
  const zeroHits: string[] = [];
  const aboveGoal: string[] = [];
  const seen = new Set<string>();
  const cfg = inputs.pfasConfig ?? PFAS_GRADE_CONFIG;
  for (const c of recent) {
    const canonical = normalizeAnalyteName(c.name);
    if (seen.has(canonical)) continue;
    if (canonical === 'lead' || canonical === 'pfoa' || canonical === 'pfos') continue;
    if (!cfg.scoreMixtureInFactorD && (canonical === 'pfhxs' || canonical === 'pfna' || canonical === 'hfpo-da')) {
      if (c.value > 0) {
        points += 2;
        zeroHits.push(canonical);
        seen.add(canonical);
      }
      continue;
    }
    if (canonical === 'tthm' || canonical === 'haa5' || canonical === 'haa9') continue;
    if (isTthmComponent(canonical) || isHaa5Component(canonical)) continue;
    if (canonical === 'chromium-6' || canonical === 'lithium') continue;
    const spec = npdwrSpec(canonical);
    if (!spec || spec.mclg == null || spec.scoreViaGroup) continue;
    const value = convertToUnit(c.value, c.unit, spec.mclgUnit);
    if (value == null) {
      // Detection still counts for a zero MCLG when units cannot be converted
      // (e.g. uranium reported in pCi/L vs the µg/L MCLG). Do not invent a ratio.
      if (spec.mclg === 0 && c.value > 0) {
        seen.add(canonical);
        points += 2;
        zeroHits.push(canonical);
      }
      continue;
    }
    if (!(value > 0)) continue;
    seen.add(canonical);
    if (spec.mclg === 0) {
      const mcl = spec.mcl;
      const mclValue = mcl && mcl > 0 ? convertToUnit(c.value, c.unit, spec.mclUnit) : null;
      const ratio = mcl && mcl > 0 && mclValue != null ? mclValue / mcl : null;
      points += ratio != null && ratio >= 0.5 ? 5 : 2;
      zeroHits.push(canonical);
    } else if (value > spec.mclg) {
      points += 3;
      aboveGoal.push(canonical);
    }
  }
  if (zeroHits.length) notes.push(`Zero-health-goal contaminants detected: ${zeroHits.join(', ')}`);
  if (aboveGoal.length) notes.push(`Above EPA health goal (MCLG): ${aboveGoal.join(', ')}`);
  return {
    points: Math.min(FACTOR_MAX.B, points),
    max: FACTOR_MAX.B,
    label: zeroHits.length || aboveGoal.length ? 'Health-goal detections' : 'No MCLG exceedances',
  };
}

/** Packaged LCR snapshots round to 10 ppb. Those placeholders are not scored. */
export function isRoundedTenPpbStep(ppb: number): boolean {
  if (!(ppb >= 10) || !Number.isFinite(ppb)) return false;
  return Math.abs(ppb % 10) < 1e-6;
}

export function selectLatestLead(periods: LeadPeriod[], reference: Date): {
  latest: LeadPeriod | null;
  held: boolean;
  aleInPastYear: LeadPeriod | null;
} {
  const ok = (p: LeadPeriod) => {
    if (p.held) return false;
    if (!(p.ppb >= 0) || !Number.isFinite(p.ppb)) return false;
    if (p.ppb > 1000) return false;
    if (!p.trusted && isRoundedTenPpbStep(p.ppb)) return false;
    return true;
  };
  const dated = periods
    .filter((p) => p.endIso)
    .map((p) => ({ ...p, end: parseIsoDay(p.endIso) }))
    .filter((p) => !Number.isNaN(p.end.getTime()))
    .sort((a, b) => a.end.getTime() - b.end.getTime());

  const byDay = new Map<string, number[]>();
  for (const p of dated) {
    const key = p.endIso.slice(0, 10);
    const arr = byDay.get(key) ?? [];
    arr.push(p.ppb);
    byDay.set(key, arr);
  }
  const heldDays = new Set<string>();
  for (const [day, vals] of Array.from(byDay.entries())) {
    const uniq = Array.from(new Set(vals.map((v) => Math.round(v * 100) / 100)));
    if (uniq.length > 1 && Math.max(...uniq) > 10 * Math.max(Math.min(...uniq), 1)) {
      heldDays.add(day);
    }
    if (vals.some((v) => v > 1000)) heldDays.add(day);
  }

  let latest: LeadPeriod | null = null;
  for (let i = dated.length - 1; i >= 0; i--) {
    const p = dated[i]!;
    if (heldDays.has(p.endIso.slice(0, 10))) continue;
    if (!ok(p)) continue;
    if (yearsBetween(p.end, reference) > 5) continue;
    latest = p;
    break;
  }
  let aleInPastYear: LeadPeriod | null = null;
  for (const p of dated) {
    if (heldDays.has(p.endIso.slice(0, 10)) || !ok(p)) continue;
    if (p.ppb > 15 && daysBetween(p.end, reference) <= 365) aleInPastYear = p;
  }
  return { latest, held: heldDays.size > 0, aleInPastYear };
}

export function leadBand(ppb: number): number {
  if (ppb < 1) return 0;
  if (ppb <= 5) return 4;
  if (ppb <= 10) return 9;
  if (ppb <= 15) return 13;
  return 15;
}

function leadPeriodUsable(p: LeadPeriod): boolean {
  if (p.held) return false;
  if (!(p.ppb >= 0) || !Number.isFinite(p.ppb)) return false;
  if (p.ppb > 1000) return false;
  if (!p.trusted && isRoundedTenPpbStep(p.ppb)) return false;
  return true;
}

function leadPeriodHasSampleDate(p: LeadPeriod): boolean {
  const iso = (p.endIso ?? '').trim();
  if (!iso) return false;
  const d = parseIsoDay(iso);
  return !Number.isNaN(d.getTime());
}

/** Latest undated 90th percentile, used for C+/C caps only. Does not score Factor C. */
export function undatedLeadForCap(periods: LeadPeriod[]): LeadPeriod | null {
  const undated = periods.filter((p) => !leadPeriodHasSampleDate(p) && leadPeriodUsable(p));
  return undated.length ? undated[undated.length - 1]! : null;
}

function applyUndatedLeadCaps(
  ppb: number,
  al: number,
  reference: Date,
  caps: GradeCap[],
  alerts: GradeAlert[],
  notes: string[],
): void {
  if (ppb > al) {
    caps.push({
      grade: 'C',
      reason: `Lead 90th percentile ${formatGradeMeasure(ppb)} ppb (date not reported) is over the ${al} ppb action level`,
    });
    alerts.push({ text: 'Lead action level exceeded', cap: 'C' });
  } else if (ppb >= 7.5 && ppb <= al) {
    caps.push({
      grade: 'C+',
      reason: nearLimitCapReason({
        name: 'Lead',
        value: ppb,
        valueUnit: 'ppb',
        limit: al,
        limitUnit: 'ppb',
        kind: 'action-level',
        dateUnknown: true,
      }),
    });
    if (ppb > 10 && reference.getTime() < parseIsoDay('2027-11-01').getTime()) {
      notes.push('Above the 10 ppb lead action level that takes effect Nov 1, 2027');
    }
  }
}

function factorC(
  inputs: GradeInputs,
  reference: Date,
  notes: string[],
  caps: GradeCap[],
  alerts: GradeAlert[],
): FactorScore {
  if (!inputs.leadPeriods) return { points: null, max: FACTOR_MAX.C, label: 'Not tested' };
  const { latest, held, aleInPastYear } = selectLatestLead(inputs.leadPeriods, reference);
  if (held) notes.push('Conflicting lead results in the same period were held out of the score');
  if (!latest) {
    const undated = undatedLeadForCap(inputs.leadPeriods);
    if (undated) {
      applyUndatedLeadCaps(undated.ppb, leadActionLevelPpb(reference), reference, caps, alerts, notes);
    }
    return {
      points: null,
      max: FACTOR_MAX.C,
      label: undated ? 'Not tested' : 'No EPA 90th-percentile result in the last 5 years',
    };
  }
  const age = yearsBetween(parseIsoDay(latest.endIso), reference);
  if (age > 3) notes.push('Lead result is 3–5 years old');
  let points = leadBand(latest.ppb);
  const al = leadActionLevelPpb(reference);
  if (latest.ppb > al) {
    caps.push({ grade: 'C', reason: `Latest lead 90th percentile ${latest.ppb} ppb is over the ${al} ppb action level` });
    alerts.push({ text: 'Lead action level exceeded', cap: 'C' });
    points = 15;
  } else if (latest.ppb >= 7.5 && latest.ppb <= al) {
    caps.push({
      grade: 'C+',
      reason: nearLimitCapReason({
        name: 'Lead',
        value: latest.ppb,
        valueUnit: 'ppb',
        limit: al,
        limitUnit: 'ppb',
        kind: 'action-level',
      }),
    });
    if (latest.ppb > 10 && reference.getTime() < parseIsoDay('2027-11-01').getTime()) {
      notes.push('Above the 10 ppb lead action level that takes effect Nov 1, 2027');
    }
  } else if (latest.ppb > 10 && reference.getTime() < parseIsoDay('2027-11-01').getTime()) {
    notes.push('Above the 10 ppb lead action level that takes effect Nov 1, 2027');
  }
  if (aleInPastYear && latest.ppb <= 15) {
    caps.push({ grade: 'B-', reason: 'Lead action level exceeded within the past 12 months' });
    alerts.push({
      text: `Lead action level exceeded in period ending ${aleInPastYear.endIso.slice(0, 7)} (${aleInPastYear.ppb} ppb)`,
      cap: 'B-',
    });
    points = Math.max(points, 7);
  }
  return {
    points: Math.min(FACTOR_MAX.C, points),
    max: FACTOR_MAX.C,
    label: `${latest.ppb} ppb (${latest.endIso.slice(0, 7)})`,
  };
}

function factorD(
  inputs: GradeInputs,
  notes: string[],
  caps: GradeCap[],
  alerts: GradeAlert[],
): FactorScore {
  if (!inputs.pfas) return { points: null, max: FACTOR_MAX.D, label: 'Not tested' };
  const cfg = inputs.pfasConfig ?? PFAS_GRADE_CONFIG;
  const u = inputs.pfas;
  if (u.singleSamplePoints) notes.push('Some UCMR 5 sample points have only one result');
  if (u.method === 'peak-fallback') {
    notes.push('PFAS uses the packaged UCMR 5 peak until sample-point averages are available');
  }
  const pfoa = u.pfoa;
  const pfos = u.pfos;
  const hi = cfg.scoreMixtureInFactorD ? u.hazardIndex : 0;
  const otherRegulated = cfg.scoreMixtureInFactorD
    && (u.pfhxs > 0 || u.pfna > 0 || u.hfpoDa > 0 || u.pfbs > 0);
  const limit = cfg.pfoaPfosLimitPpt;
  const pfoaOver = pfoa > limit;
  const pfosOver = pfos > limit;
  const pfoaAtLimit = pfoa >= limit && !pfoaOver;
  const pfosAtLimit = pfos >= limit && !pfosOver;
  const pfoaNear = pfoa >= 2 && pfoa <= limit;
  const pfosNear = pfos >= 2 && pfos <= limit;
  const hiOver = hi >= 1;
  const atOrAbovePfoaPfos = pfoa >= limit || pfos >= limit;
  let points = 0;
  let label = 'No regulated PFAS detected';
  if (atOrAbovePfoaPfos || hiOver) {
    points = 10;
    if (pfoaOver || pfosOver || hiOver) {
      const parts: string[] = [];
      if (pfoaOver) parts.push(`PFOA ${pfoa} ppt`);
      if (pfosOver) parts.push(`PFOS ${pfos} ppt`);
      if (hiOver) parts.push(`Hazard Index ${hi}`);
      const stateOnly =
        (pfoaOver ? u.pfoaSource === 'state' : true)
        && (pfosOver ? u.pfosSource === 'state' : true)
        && !hiOver
        && (u.pfoaSource === 'state' || u.pfosSource === 'state');
      caps.push({
        grade: 'C',
        reason: stateOnly
          ? 'State-reported PFAS over a 2024 EPA limit (not an EPA-recorded violation; federal PFOA/PFOS compliance due 2029)'
          : 'PFAS over a 2024 EPA limit (UCMR 5 testing)',
      });
      if (Math.max(pfoa, pfos) >= cfg.pfoaPfosCMinusPpt) {
        caps.push({ grade: 'C-', reason: 'PFOA or PFOS average at or above 12 ppt (3× the limit)' });
      }
      alerts.push({
        text: stateOnly
          ? `State-reported PFAS above the 4 ppt EPA 2024 limit: ${parts.join(', ')}. This is not an EPA-recorded violation.`
          : `PFAS above EPA limit in UCMR 5 testing: ${parts.join(', ')} (highest sample-point average)`,
        cap: Math.max(pfoa, pfos) >= cfg.pfoaPfosCMinusPpt ? 'C-' : 'C',
      });
      label = 'PFAS over a 2024 EPA limit';
    } else {
      label = pfoaAtLimit || pfosAtLimit
        ? 'PFOA or PFOS at the 4 ppt EPA limit'
        : 'PFOA or PFOS detected below 4 ppt';
    }
  } else if (cfg.scoreMixtureInFactorD && hi >= 0.5) {
    points = 5;
    label = 'PFAS Hazard Index 0.5–1';
  } else if (pfoa > 0 || pfos > 0) {
    points = 3;
    label = 'PFOA or PFOS detected below 4 ppt';
  } else if (otherRegulated) {
    points = 2;
    label = 'Other regulated PFAS detected';
  }
  if (pfoaNear) {
    caps.push({
      grade: 'C+',
      reason: nearLimitCapReason({
        name: 'PFOA',
        value: pfoa,
        valueUnit: 'ppt',
        limit,
        limitUnit: 'ppt',
        kind: 'epa-limit',
      }),
    });
  }
  if (pfosNear) {
    caps.push({
      grade: 'C+',
      reason: nearLimitCapReason({
        name: 'PFOS',
        value: pfos,
        valueUnit: 'ppt',
        limit,
        limitUnit: 'ppt',
        kind: 'epa-limit',
      }),
    });
  }
  return { points, max: FACTOR_MAX.D, label };
}

function isHealthBasedCategory(category: string): boolean {
  return /^(MCL|MRDL|TT)$/i.test(category.trim());
}

function factorEF(
  inputs: GradeInputs,
  reference: Date,
  notes: string[],
  caps: GradeCap[],
  alerts: GradeAlert[],
): { E: FactorScore; F: FactorScore } {
  if (!inputs.violations && !inputs.violationsKnownEmpty) {
    return {
      E: { points: null, max: FACTOR_MAX.E, label: 'Not tested' },
      F: { points: null, max: FACTOR_MAX.F, label: 'Not tested' },
    };
  }
  const records = inputs.violations ?? [];
  const seen = new Set<string>();
  let E = 0;
  let F = 0;
  let healthCount = 0;
  let otherCount = 0;
  let openHealth = 0;
  let mcl12Resolved = 0;
  for (const v of records) {
    const category = (v.category || '').trim();
    if (!category && !v.healthBased && v.publicNotificationTier == null) continue;
    const id = (v.id || '').trim();
    if (!id || /^null/i.test(id)) {
      if (!category) continue;
    }
    const key = id || `${category}:${v.beginIso}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const begin = v.beginIso ? parseIsoDay(v.beginIso) : null;
    const open = isOpenViolationStatus(v.status);
    const w = begin && !Number.isNaN(begin.getTime())
      ? violationRecencyMultiplier(begin, reference, open)
      : open ? 1 : 0;
    if (w === 0 && !open) continue;
    const tier1 = v.publicNotificationTier === 1;
    const health = v.healthBased || isHealthBasedCategory(category);
    if (health) {
      const cat = category.toUpperCase();
      const base = tier1 ? 10 : cat === 'TT' ? 5 : 6;
      E += base * w + (open ? 3 : 0);
      healthCount += 1;
      if (open) openHealth += 1;
      if ((cat === 'MCL' || cat === 'MRDL') && begin && daysBetween(begin, reference) <= 365 && !open) {
        mcl12Resolved += 1;
      }
      if (tier1 && begin && daysBetween(begin, reference) <= 365) {
        caps.push({ grade: 'D', reason: 'Tier 1 (acute) public-notice violation in the past 12 months' });
        alerts.push({ text: 'Tier 1 acute notice in past 12 months', cap: 'D' });
      } else if (tier1 && begin && yearsBetween(begin, reference) <= 5) {
        notes.push(`Tier 1 (acute) violation ${v.beginIso?.slice(0, 7)}, resolved`);
      }
    } else {
      F += 1 * w;
      otherCount += 1;
    }
  }
  if (openHealth) {
    caps.push({ grade: 'C', reason: 'Open health-based violation (EPA)' });
    alerts.push({ text: 'Unresolved health-based violation on EPA record', cap: 'C' });
  }
  if (mcl12Resolved) {
    caps.push({ grade: 'B-', reason: 'MCL violation in the past 12 months, now resolved' });
  }
  const ePoints = Math.min(FACTOR_MAX.E, Math.round(E * 100) / 100);
  const fPoints = Math.min(FACTOR_MAX.F, Math.round(F * 100) / 100);
  const eLabel = healthCount
    ? 'health-based violation'
    : 'No EPA violations in the past 5 years';
  const fLabel = otherCount
    ? 'monitoring/reporting violation'
    : 'No EPA violations in the past 5 years';
  return {
    E: { points: ePoints, max: FACTOR_MAX.E, label: eLabel },
    F: { points: fPoints, max: FACTOR_MAX.F, label: fLabel },
  };
}

function noticeIsActive(n: WaterNotice, pwsid: string, reference: Date): boolean {
  if (n.pwsid.trim().toUpperCase() !== pwsid.trim().toUpperCase()) return false;
  const start = parseIsoDay(n.startIso);
  const end = n.endIso ? parseIsoDay(n.endIso) : null;
  if (reference.getTime() < start.getTime()) return false;
  if (end && reference.getTime() > end.getTime()) return false;
  return true;
}

/** Active notices, do-not-drink before boil-water so the F cap is never skipped. */
function activeNotices(notices: WaterNotice[] | undefined, pwsid: string, reference: Date): WaterNotice[] {
  const chosen: Partial<Record<WaterNotice['kind'], WaterNotice>> = {};
  for (const n of notices ?? []) {
    if (!noticeIsActive(n, pwsid, reference)) continue;
    if (!chosen[n.kind]) chosen[n.kind] = n;
  }
  return (['do-not-drink', 'boil-water'] as const)
    .map((kind) => chosen[kind])
    .filter((n): n is WaterNotice => n != null);
}

function confidenceLabel(opts: {
  missingCore: string[];
  leadAgeYears: number | null;
  contaminantsAgeYears: number | null;
  pfasPresent: boolean;
  echoAgeDays: number | null;
  held: boolean;
  inactive: boolean;
  disputed: boolean;
}): ConfidenceLabel {
  const flags: string[] = [];
  if (opts.missingCore.includes('A') || (opts.contaminantsAgeYears != null && opts.contaminantsAgeYears > 3)) {
    flags.push('contaminants');
  }
  if (opts.missingCore.includes('C') || (opts.leadAgeYears != null && opts.leadAgeYears > 3)) {
    flags.push('lead');
  }
  if (!opts.pfasPresent) flags.push('pfas');
  if (opts.echoAgeDays == null || opts.echoAgeDays > 100) flags.push('echo');
  if (opts.held || opts.inactive || opts.disputed) {
    return 'Low';
  }
  if (flags.length >= 2) return 'Low';
  if (flags.length === 1) return 'Medium';
  return 'High';
}

export function computeGradeFromInputs(inputs: GradeInputs): GradeResult {
  const referenceIso = inputs.referenceIso ?? DEFAULT_GRADE_REFERENCE_ISO;
  const reference = parseIsoDay(referenceIso);
  const referenceYear = reference.getUTCFullYear();
  const notes: string[] = [];
  const caps: GradeCap[] = [];
  const alerts: GradeAlert[] = [];

  const A = factorA(inputs, referenceYear, notes, caps);
  const B = factorB(inputs, referenceYear, notes);
  const C = factorC(inputs, reference, notes, caps, alerts);
  const D = factorD(inputs, notes, caps, alerts);
  const { E, F } = factorEF(inputs, reference, notes, caps, alerts);

  const missingCore: string[] = [];
  if (A.points == null) missingCore.push('A');
  if (C.points == null) missingCore.push('C');
  if (E.points == null) missingCore.push('E');

  const applyCore = inputs.applyCoreCoverageCaps !== false;
  if (applyCore && missingCore.length === 1) {
    caps.push({ grade: 'B', reason: `Core data missing: ${missingCore.join(',')}` });
  }

  if (inputs.seriousViolator || inputs.enforcementPriority) {
    caps.push({ grade: 'D', reason: 'EPA Serious Violator / enforcement priority' });
    alerts.push({ text: 'EPA lists this system as a Serious Violator', cap: 'D' });
  }
  for (const notice of activeNotices(inputs.notices, inputs.pwsid, reference)) {
    const dnd = notice.kind === 'do-not-drink';
    caps.push({
      grade: dnd ? 'F' : 'D',
      reason: dnd ? 'Active do-not-drink notice' : 'Active boil-water notice',
    });
    alerts.push({
      text: dnd ? 'Active do-not-drink notice' : 'Active boil-water notice',
      cap: dnd ? 'F' : 'D',
    });
  }

  const healthFactors = [A, B, C, D];
  const complianceFactors = [E, F];
  const combined = scaleToAvailable([...healthFactors, ...complianceFactors]);
  const healthCombined = scaleToAvailable(healthFactors);
  const complianceCombined = scaleToAvailable(complianceFactors);

  let rankingScore: number | null = combined.score;
  let unclampedGrade = letterFromScore100(rankingScore, false);
  let grade = letterFromScore100(rankingScore, true);
  grade = lowestCap(grade, caps);
  const twoCoresMissing = applyCore && missingCore.length >= 2;
  let score: number | null = rankingScore == null ? null : alignDisplayedScore(rankingScore, grade);

  const healthScore = healthCombined.available ? healthCombined.score : null;
  // Health is scaled over A–D only (70 pts → 100). A clean 30% track record
  // can read higher on the overall 100-point scale. Overall may not exceed
  // the What's in the water letter.
  const healthGrade = healthScore == null ? '—' : letterFromScore100(healthScore, true);
  const complianceScore = complianceCombined.available ? complianceCombined.score : null;
  const complianceGrade = complianceScore == null ? '—' : letterFromScore100(complianceScore, true);

  const leadSel = inputs.leadPeriods ? selectLatestLead(inputs.leadPeriods, reference) : { latest: null, held: false, aleInPastYear: null };
  const contYears = (inputs.contaminants ?? []).map((c) => c.year).filter((y): y is number => y != null);
  const contAge = contYears.length ? referenceYear - Math.max(...contYears) : null;
  const leadAge = leadSel.latest
    ? yearsBetween(parseIsoDay(leadSel.latest.endIso), reference)
    : null;
  const echoAgeDays = inputs.echoAsOfIso
    ? daysBetween(parseIsoDay(inputs.echoAsOfIso), reference)
    : null;
  if (contAge != null && contAge > 3) {
    notes.push('Contaminant levels are more than 3 years old');
  }

  const confidence = confidenceLabel({
    missingCore,
    leadAgeYears: leadAge,
    contaminantsAgeYears: contAge,
    pfasPresent: inputs.pfas != null,
    echoAgeDays,
    held: leadSel.held,
    inactive: inputs.pwsActive === false,
    disputed: inputs.pwsDisputed === true,
  });

  const pfasHeadline = D.points && /pfas/i.test(D.label) ? D.label : null;
  let label = grade === PUBLIC_WATER_GRADE_CEILING
    ? PUBLIC_WATER_GRADE_CEILING_LABEL
    : (pfasHeadline || A.label || C.label || D.label || E.label || 'EPA public records');
  if (twoCoresMissing) {
    grade = '—';
    unclampedGrade = '—';
    rankingScore = null;
    label = NOT_ENOUGH_EPA_DATA_LABEL;
    caps.push({ grade: '—', reason: `Core data missing: ${missingCore.join(',')}` });
  } else if (
    healthScore != null
    && !isUngraded(healthGrade)
    && !isUngraded(grade)
    && gradeIsBetterThan(grade, healthGrade)
  ) {
    caps.push({ grade: healthGrade, reason: "Overall cannot exceed What's in the water grade" });
    grade = healthGrade;
    if (rankingScore != null) score = alignDisplayedScore(rankingScore, grade);
  }

  const years = [
    ...contYears,
    leadSel.latest ? parseIsoDay(leadSel.latest.endIso).getUTCFullYear() : null,
    inputs.pfas ? 2024 : null,
  ].filter((y): y is number => y != null);
  const sampleYearRange = years.length
    ? (Math.min(...years) === Math.max(...years) ? String(Math.min(...years)) : `${Math.min(...years)}–${Math.max(...years)}`)
    : '';

  const colors = presentationFromGrade(grade);
  const healthStatus = healthScore == null ? 'not-tested' : 'scored';
  const complianceStatus = complianceScore == null ? 'not-tested' : 'scored';

  return {
    modelVersion: GRADE_MODEL_VERSION,
    pwsid: inputs.pwsid,
    score: twoCoresMissing ? null : score,
    rankingScore,
    grade,
    unclampedGrade,
    label,
    ...colors,
    factors: { A, B, C, D, E, F },
    health: {
      score: healthScore,
      grade: healthStatus === 'scored' ? healthGrade : '—',
      label: healthStatus === 'scored' ? (A.label || D.label || 'What\'s in the water') : 'Not tested',
      status: healthStatus,
    },
    compliance: {
      score: complianceScore,
      grade: complianceStatus === 'scored' ? complianceGrade : '—',
      label: E.points || F.points
        ? (E.points ? E.label : F.label)
        : (complianceStatus === 'scored' ? 'No EPA violations in the past 5 years' : 'Not tested'),
      status: complianceStatus,
    },
    cosmetic: { score: null, grade: '—', label: 'Rated separately', status: 'not-tested' },
    alerts,
    notes,
    caps,
    confidence,
    missingCore,
    sourceLine: sourceLineFor(inputs, sampleYearRange),
    sampleYearRange,
    asOf: {
      contaminants: inputs.contaminants ? sampleYearRange : undefined,
      lead: leadSel.latest?.endIso,
      pfas: inputs.pfas ? 'UCMR5 2023–2025' : undefined,
      violations: inputs.echoAsOfIso ?? undefined,
    },
  };
}

function sourceLineFor(inputs: GradeInputs, sampleYearRange: string): string {
  const sources: string[] = [];
  if (inputs.violations || inputs.violationsKnownEmpty) sources.push('EPA SDWIS');
  if (inputs.pfas) sources.push('UCMR 5 testing');
  if (inputs.contaminants?.some((c) => /ccr|ewg|utility/i.test(c.source))) sources.push('utility CCR');
  if (inputs.leadPeriods) sources.push('EPA LCR');
  if (!sources.length) sources.push('EPA public records');
  return sampleYearRange ? `${sources.join(', ')}; samples ${sampleYearRange}` : sources.join(', ');
}

export function gradeResultToLetterSub(sub: GradeResult['health']): GradeResult['health'] {
  return sub;
}
