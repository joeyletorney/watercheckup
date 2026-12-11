/**
 * Health-weighted Water Safety Score.
 *
 * Peak vs average (applied consistently):
 * - PFAS (UCMR5): historical **peak** per compound in the 2023–2025 window.
 *   Not a running annual average and not an SDWA compliance determination.
 * - Lead / copper (LCR): **90th-percentile** tap sample (PB90 / CU90).
 * - Other analytes (CCR / EWG atlas / SDWIS samples): the packaged **reported
 *   value** — EWG atlas rows are utility averages; SDWIS sample rows use the
 *   maximum measured sample already computed by the lookup.
 *
 * Missing data is excluded (shown as "Not tested"). It is never treated as
 * clean and never treated as a failure.
 */

import {
  classifyAnalyte,
  displayAnalyteName,
  EPA_2024_PFAS_HBWC_PPT,
  EPA_2024_PFAS_LIMIT_PPT,
  FLUORIDE_HEALTH_THRESHOLD_PPM,
  healthBenchmark,
  isAestheticAnalyte,
  isDisinfectantResidual,
  isHaa5Component,
  isHealthAnalyte,
  isMclgZero,
  isPfasName,
  isTthmComponent,
  normalizeAnalyteName,
} from '@/lib/health-analyte';
import type { ContaminantRow } from '@/lib/water-contaminants';
import type { MonitoringSnapshot } from '@/lib/pfas-monitoring';
import { getLcrCopper, getLcrLead } from '@/lib/lcr-lead';
import { getPwsidCcrContaminants } from '@/lib/pwsid-ccr-contaminants';
import { LCR_PLAUSIBLE_MAX_PPB } from '@/lib/state-of-tap-water-2026';
import {
  EPA_COPPER_ACTION_LEVEL_UGL,
  EPA_LEAD_ACTION_LEVEL_UGL,
} from '@/lib/epa-data';

type CityPfasSnapshot = MonitoringSnapshot | null;

type ScoreWaterProfile = {
  hardness?: number;
  arsenicPpb?: number;
  radiumPciL?: number;
  nitrate?: number;
  fluoride?: number;
  treatment?: string;
};

const LCR_PLAUSIBLE_MAX_COPPER_PPB = 10_000;

/** Overall = 80% Health + 18% Compliance + 2% Cosmetic. Untested layers are dropped and the rest renormalized. */
export const GRADE_WEIGHTS = {
  health: 0.80,
  compliance: 0.18,
  cosmetic: 0.02,
} as const;

/**
 * Recency weight by sample calendar year (reference year 2026).
 * 2026=1.00, 2025=0.92, 2024=0.85, 2023=0.78, 2022=0.72, 2021=0.66,
 * 2020 (still inside the 5-year window)=0.50. Older than 5 years is ignored.
 */
export const RECENCY_REFERENCE_YEAR = 2026;
export const RECENCY_WINDOW_YEARS = 5;
export const REPEAT_SOURCE_MULTIPLIER = 1.25;

export const PFAS_2024_CAP_LABEL = "PFAS above one of EPA's 2024 limits";
export const PFAS_2024_CAP_SCORE = 66; // C (64–66)

export {
  PUBLIC_WATER_GRADE_CEILING,
  PUBLIC_WATER_GRADE_CEILING_LABEL,
  PUBLIC_WATER_SCORE_CEILING,
} from '@/lib/water-grade';

export type DetectionSource =
  | 'ucmr5-peak'
  | 'lcr-90th'
  | 'ccr-average'
  | 'sdwis-sample'
  | 'profile';

export type ScoredDetection = {
  name: string;
  canonical: string;
  value: number;
  unit: string;
  cls: 'health' | 'aesthetic';
  source: DetectionSource;
  year: number | null;
  ratio: number | null;
  mclgZero: boolean;
  penalty: number;
};

export type ViolationRecord = {
  year: number | null;
  category: string;
  isOfficial: true;
};

export type SubScore = {
  score: number | null;
  grade: string;
  label: string;
  status: 'scored' | 'not-tested';
};

export function recencyWeight(year: number | null): number {
  if (year == null || !Number.isFinite(year)) return 0.85; // UCMR5-window default
  const age = RECENCY_REFERENCE_YEAR - Math.floor(year);
  if (age < 0) return 1;
  if (age > RECENCY_WINDOW_YEARS) return 0;
  if (age === 0) return 1;
  if (age === 1) return 0.92;
  if (age === 2) return 0.85;
  if (age === 3) return 0.78;
  if (age === 4) return 0.72;
  return 0.50;
}

export function yearFromNote(note: string, source: string): number | null {
  const blob = `${note} ${source}`;
  const range = blob.match(/((?:19|20)\d{2})\s*[–-]\s*((?:19|20)\d{2})/);
  if (range) {
    const a = Number(range[1]);
    const b = Number(range[2]);
    if (a >= 2015 && b >= a && b <= RECENCY_REFERENCE_YEAR + 1) {
      return Math.round((a + b) / 2);
    }
  }
  const single = blob.match(/\b(20[1-2]\d)\b/);
  if (single) {
    const y = Number(single[1]);
    if (y >= 2016 && y <= RECENCY_REFERENCE_YEAR + 1) return y;
  }
  if (/ucmr/i.test(blob)) return 2024;
  return null;
}

function unitsCompatible(a: string, b: string): boolean {
  const x = a.toLowerCase().replace(/[^a-z/μµ]/g, '');
  const y = b.toLowerCase().replace(/[^a-z/μµ]/g, '');
  if (x === y) return true;
  const ppm = new Set(['ppm', 'mgl', 'mg/l']);
  const ppb = new Set(['ppb', 'ugl', 'ug/l', 'μg/l', 'µg/l']);
  const ppt = new Set(['ppt', 'ngl', 'ng/l']);
  if (ppm.has(x) && ppm.has(y)) return true;
  if (ppb.has(x) && ppb.has(y)) return true;
  if (ppt.has(x) && ppt.has(y)) return true;
  return false;
}

/**
 * Penalty for one health detection, before recency / repeat multipliers.
 * Calibrated so: A+ is unreachable (public-water ceiling is B+); a trace
 * nitrate detection alone stays at or above B; MCLG-zero and ≥50% of the
 * benchmark cost more; detections stack.
 */
export function healthPenaltyPoints(opts: {
  ratio: number | null;
  mclgZero: boolean;
}): number {
  const { ratio, mclgZero } = opts;
  if (ratio == null || !Number.isFinite(ratio) || ratio <= 0) {
    return 0;
  }
  if (mclgZero) {
    if (ratio < 0.02) return 2;
    if (ratio < 0.20) return 3;
    if (ratio < 0.50) return 5;
    if (ratio < 1) return 8;
    return 14;
  }
  if (ratio < 0.02) return 1;
  if (ratio < 0.10) return 2;
  if (ratio < 0.50) return 4;
  if (ratio < 1) return 7;
  return 12;
}

function sourceRank(source: DetectionSource): number {
  if (source === 'lcr-90th') return 4;
  if (source === 'ucmr5-peak') return 3;
  if (source === 'sdwis-sample') return 2;
  if (source === 'ccr-average') return 1;
  return 0;
}

function inferSource(row: ContaminantRow): DetectionSource {
  const blob = `${row.note} ${row.source}`;
  if (/90th percentile|\bpb90\b|\bcu90\b/i.test(blob)) return 'lcr-90th';
  if (/ucmr/i.test(blob)) return 'ucmr5-peak';
  if (/ewg/i.test(blob)) return 'ccr-average';
  if (/ccr|utility report|latest utility/i.test(blob)) return 'ccr-average';
  return 'sdwis-sample';
}

function detectionFromRow(row: ContaminantRow): ScoredDetection | null {
  if (row.level == null || !Number.isFinite(row.level) || row.level <= 0) return null;
  if (row.violationBased) return null;
  const cls = classifyAnalyte(row.name);
  if (cls === 'unknown') {
    if (row.limit != null && Number.isFinite(row.limit) && !isAestheticAnalyte(row.name)) {
      // Measured VOC/SOC with an EPA limit on the row — treat as health, don't invent the limit.
    } else {
      return null;
    }
  }
  const kind = cls === 'aesthetic' || isAestheticAnalyte(row.name) ? 'aesthetic' : 'health';
  const canonical = normalizeAnalyteName(row.name);
  if (canonical === 'fluoride' && kind === 'health') {
    const ppm = /ppb/i.test(row.unit) ? row.level / 1000 : row.level;
    if (ppm <= FLUORIDE_HEALTH_THRESHOLD_PPM) return null;
  }
  const bench = healthBenchmark(row.name);
  let ratio: number | null = null;
  if (kind === 'health' && bench && unitsCompatible(bench.unit, row.unit)) {
    ratio = bench.value > 0 ? row.level / bench.value : row.level > 0 ? 1 : 0;
  } else if (kind === 'health' && row.limit != null && row.limit > 0) {
    ratio = row.level / row.limit;
  }
  const mclgZero = isMclgZero(row.name);
  const source = inferSource(row);
  const year = yearFromNote(row.note, row.source);
  if (year != null && recencyWeight(year) === 0) return null;
  if (kind === 'health' && (ratio == null || !Number.isFinite(ratio) || ratio <= 0)) {
    // Scaled by value/benchmark only — no invented limit or penalty.
    return null;
  }
  const penalty = kind === 'health'
    ? healthPenaltyPoints({ ratio, mclgZero }) * recencyWeight(year)
    : cosmeticPenaltyPoints(canonical, row.level, row.unit, ratio);
  return {
    name: row.name,
    canonical,
    value: row.level,
    unit: row.unit,
    cls: kind,
    source,
    year,
    ratio,
    mclgZero,
    penalty,
  };
}

function cosmeticPenaltyPoints(
  canonical: string,
  value: number,
  unit: string,
  ratio: number | null,
): number {
  if (canonical === 'hardness') {
    const mg = /ppb/i.test(unit) ? value / 1000 : value;
    if (mg > 300) return 8;
    if (mg > 180) return 5;
    if (mg > 120) return 2;
    return 0;
  }
  if (isDisinfectantResidual(canonical)) {
    const ppm = /ppb/i.test(unit) ? value / 1000 : value;
    if (ppm > 4) return 8;
    if (ppm > 2) return 5;
    if (ppm > 0) return 3;
    return 0;
  }
  if (ratio != null && Number.isFinite(ratio)) {
    if (ratio > 1) return 8;
    if (ratio > 0.75) return 5;
    if (ratio > 0.5) return 3;
    return 1;
  }
  return 2;
}

function mergeDetections(list: ScoredDetection[]): ScoredDetection[] {
  const byKey = new Map<string, ScoredDetection[]>();
  for (const d of list) {
    const arr = byKey.get(d.canonical) ?? [];
    arr.push(d);
    byKey.set(d.canonical, arr);
  }
  const out: ScoredDetection[] = [];
  for (const [, group] of Array.from(byKey.entries())) {
    const preferred = group.slice().sort((a, b) => sourceRank(b.source) - sourceRank(a.source) || b.value - a.value)[0]!;
    const independent = new Set(group.map((g: ScoredDetection) => g.source));
    const repeats = independent.size > 1;
    out.push({
      ...preferred,
      penalty: preferred.penalty * (repeats ? REPEAT_SOURCE_MULTIPLIER : 1),
    });
  }
  return collapseDbpGroups(out);
}

function collapseDbpGroups(list: ScoredDetection[]): ScoredDetection[] {
  const hasTthm = list.some((d) => d.canonical === 'tthm');
  const hasHaa5 = list.some((d) => d.canonical === 'haa5');
  return list.filter((d) => {
    if (hasTthm && isTthmComponent(d.canonical)) return false;
    if (hasHaa5 && (isHaa5Component(d.canonical) || d.canonical === 'haa9')) return false;
    return true;
  });
}

function pfasDetections(pfas: CityPfasSnapshot): ScoredDetection[] {
  if (!pfas) return [];
  const out: ScoredDetection[] = [];
  for (const [name, ppt] of pfas.compounds) {
    if (!(ppt > 0) || !Number.isFinite(ppt)) continue;
    const canonical = normalizeAnalyteName(name);
    const bench = healthBenchmark(name) ?? (EPA_2024_PFAS_LIMIT_PPT[canonical]
      ? { value: EPA_2024_PFAS_LIMIT_PPT[canonical]!, unit: 'ppt', kind: 'pfas-2024' as const }
      : EPA_2024_PFAS_HBWC_PPT[canonical]
        ? { value: EPA_2024_PFAS_HBWC_PPT[canonical]!, unit: 'ppt', kind: 'hbwc' as const }
        : null);
    const ratio = bench ? ppt / bench.value : null;
    if (ratio == null) continue;
    const mclgZero = isMclgZero(name) || canonical === 'pfoa' || canonical === 'pfos';
    out.push({
      name,
      canonical,
      value: ppt,
      unit: 'ppt',
      cls: 'health',
      source: 'ucmr5-peak',
      year: 2024,
      ratio,
      mclgZero,
      penalty: healthPenaltyPoints({ ratio, mclgZero }) * recencyWeight(2024),
    });
  }
  return out;
}

function lcrDetections(pwsid: string): ScoredDetection[] {
  const out: ScoredDetection[] = [];
  const lead = getLcrLead(pwsid);
  if (lead && lead.leadPpb > 0 && lead.leadPpb <= LCR_PLAUSIBLE_MAX_PPB) {
    const ratio = lead.leadPpb / EPA_LEAD_ACTION_LEVEL_UGL;
    out.push({
      name: 'Lead',
      canonical: 'lead',
      value: lead.leadPpb,
      unit: 'ppb',
      cls: 'health',
      source: 'lcr-90th',
      year: yearFromNote(lead.source, lead.source),
      ratio,
      mclgZero: true,
      penalty: healthPenaltyPoints({ ratio, mclgZero: true }) * recencyWeight(yearFromNote(lead.source, lead.source)),
    });
  }
  const copper = getLcrCopper(pwsid);
  if (copper && copper.copperPpb > 0 && copper.copperPpb <= LCR_PLAUSIBLE_MAX_COPPER_PPB) {
    const ratio = copper.copperPpb / EPA_COPPER_ACTION_LEVEL_UGL;
    out.push({
      name: 'Copper',
      canonical: 'copper',
      value: copper.copperPpb,
      unit: 'ppb',
      cls: 'health',
      source: 'lcr-90th',
      year: yearFromNote(copper.source, copper.source),
      ratio,
      mclgZero: false,
      penalty: healthPenaltyPoints({ ratio, mclgZero: false }) * recencyWeight(yearFromNote(copper.source, copper.source)),
    });
  }
  return out;
}

function profileDetections(profile?: ScoreWaterProfile): ScoredDetection[] {
  if (!profile) return [];
  const out: ScoredDetection[] = [];
  if (profile.arsenicPpb != null && profile.arsenicPpb > 0) {
    const ratio = profile.arsenicPpb / 10;
    out.push({
      name: 'Arsenic',
      canonical: 'arsenic',
      value: profile.arsenicPpb,
      unit: 'ppb',
      cls: 'health',
      source: 'profile',
      year: 2024,
      ratio,
      mclgZero: true,
      penalty: healthPenaltyPoints({ ratio, mclgZero: true }) * recencyWeight(2024),
    });
  }
  if (profile.radiumPciL != null && profile.radiumPciL > 0) {
    const ratio = profile.radiumPciL / 5;
    out.push({
      name: 'Radium',
      canonical: 'radium',
      value: profile.radiumPciL,
      unit: 'pCi/L',
      cls: 'health',
      source: 'profile',
      year: 2024,
      ratio,
      mclgZero: true,
      penalty: healthPenaltyPoints({ ratio, mclgZero: true }) * recencyWeight(2024),
    });
  }
  const nitrate = (profile as { nitrate?: number }).nitrate;
  if (nitrate != null && nitrate > 0) {
    const ratio = nitrate / 10;
    out.push({
      name: 'Nitrate',
      canonical: 'nitrate',
      value: nitrate,
      unit: 'ppm',
      cls: 'health',
      source: 'profile',
      year: 2024,
      ratio,
      mclgZero: false,
      penalty: healthPenaltyPoints({ ratio, mclgZero: false }) * recencyWeight(2024),
    });
  }
  const fluoride = (profile as { fluoride?: number }).fluoride;
  if (fluoride != null && fluoride > FLUORIDE_HEALTH_THRESHOLD_PPM) {
    const ratio = fluoride / 4;
    out.push({
      name: 'Fluoride',
      canonical: 'fluoride',
      value: fluoride,
      unit: 'ppm',
      cls: 'health',
      source: 'profile',
      year: 2024,
      ratio,
      mclgZero: false,
      penalty: healthPenaltyPoints({ ratio, mclgZero: false }) * recencyWeight(2024),
    });
  }
  if (profile.hardness != null && profile.hardness > 0) {
    out.push({
      name: 'Water Hardness',
      canonical: 'hardness',
      value: profile.hardness,
      unit: 'mg/L',
      cls: 'aesthetic',
      source: 'profile',
      year: 2024,
      ratio: profile.hardness / 150,
      mclgZero: false,
      penalty: cosmeticPenaltyPoints('hardness', profile.hardness, 'mg/L', profile.hardness / 150),
    });
  }
  const treatment = (profile as { treatment?: string }).treatment;
  if (treatment && /chlorine|chloramine/i.test(treatment)) {
    // Documented residual disinfectant without a measured mg/L — cosmetic only, no invented concentration.
    const name = /chloramine/i.test(treatment) ? 'Chloramine' : 'Chlorine';
    out.push({
      name,
      canonical: normalizeAnalyteName(name),
      value: 0,
      unit: 'ppm',
      cls: 'aesthetic',
      source: 'profile',
      year: 2024,
      ratio: null,
      mclgZero: false,
      penalty: 3,
    });
  }
  return out;
}

export function collectDetections(opts: {
  pwsid?: string;
  contaminants?: ContaminantRow[];
  pfas?: CityPfasSnapshot;
  waterProfile?: ScoreWaterProfile;
  autoLoadPackaged?: boolean;
}): ScoredDetection[] {
  const rows: ScoredDetection[] = [];
  if (opts.contaminants) {
    for (const row of opts.contaminants) {
      const d = detectionFromRow(row);
      if (d) rows.push(d);
    }
  }
  if (opts.pwsid && opts.autoLoadPackaged !== false) {
    for (const row of getPwsidCcrContaminants(opts.pwsid)) {
      const d = detectionFromRow(row);
      if (d) rows.push(d);
    }
    rows.push(...lcrDetections(opts.pwsid));
  }
  if (opts.pfas) rows.push(...pfasDetections(opts.pfas));
  if (opts.waterProfile) rows.push(...profileDetections(opts.waterProfile));
  return mergeDetections(rows);
}

function pfasHazardIndex(detections: ScoredDetection[]): number {
  let hi = 0;
  for (const [canon, hbwc] of Object.entries(EPA_2024_PFAS_HBWC_PPT)) {
    const hit = detections.find((d) => d.canonical === canon && d.cls === 'health');
    if (hit && hbwc > 0) hi += hit.value / hbwc;
  }
  return hi;
}

export function findPfas2024Exceedances(detections: ScoredDetection[]): string[] {
  const names: string[] = [];
  for (const [canon, limit] of Object.entries(EPA_2024_PFAS_LIMIT_PPT)) {
    const hit = detections.find((d) => d.canonical === canon && d.value > limit);
    if (hit) names.push(displayAnalyteName(hit.name));
  }
  if (pfasHazardIndex(detections) > 1) names.push('PFAS hazard index');
  return names;
}

export function healthDriverLabel(detections: ScoredDetection[]): string | null {
  const health = detections.filter((d) => d.cls === 'health');
  if (!health.length) return null;
  const top = [...health].sort((a, b) => b.penalty - a.penalty || (b.ratio ?? 0) - (a.ratio ?? 0))[0]!;
  if (isPfasName(top.name) || top.canonical.startsWith('pf') || top.canonical === 'hfpo-da') {
    return 'PFAS detected';
  }
  const pretty = displayAnalyteName(top.name);
  if (top.ratio != null && top.ratio >= 0.5 && top.ratio < 1) {
    return `${pretty} near limit`;
  }
  return `${pretty} detected`;
}

export function computeHealthSubScore(
  detections: ScoredDetection[],
  coverage: { pfasTested: boolean; otherHealthTested: boolean },
): SubScore {
  const health = detections.filter((d) => d.cls === 'health');
  const tested = coverage.pfasTested || coverage.otherHealthTested || health.length > 0;
  if (!tested) {
    return { score: null, grade: '—', label: 'Not tested', status: 'not-tested' };
  }
  const sorted = health.slice().sort((a, b) => b.penalty - a.penalty);
  let penalty = 0;
  for (let i = 0; i < sorted.length; i++) {
    penalty += sorted[i]!.penalty * (i === 0 ? 1 : 0.4);
  }
  const score = Math.max(0, Math.min(88, 88 - penalty));
  const label = healthDriverLabel(health) ?? (health.length === 0 ? 'No health analytes detected' : 'Health analytes detected');
  return { score, grade: '', label, status: 'scored' };
}

export function computeComplianceSubScore(
  records: ViolationRecord[] | undefined,
  openCount?: number,
): SubScore {
  const dated = (records ?? []).filter((r) => r.isOfficial && r.year != null && recencyWeight(r.year) > 0);
  if (!dated.length && (openCount == null || !Number.isFinite(openCount))) {
    return { score: null, grade: '—', label: 'Not tested', status: 'not-tested' };
  }
  let penalty = 0;
  if (dated.length) {
    for (const r of dated) {
      const healthBased = /^(MCL|MRDL|TT)$/i.test(r.category);
      const base = healthBased ? 10 : 3;
      penalty += base * recencyWeight(r.year);
    }
  } else if (openCount != null && openCount > 0) {
    penalty += Math.min(6 * openCount, 18);
  }
  const score = Math.max(0, Math.min(88, 88 - penalty));
  const label = penalty > 0
    ? 'EPA violation records on file'
    : 'No EPA violations in the scored window';
  return { score, grade: '', label, status: 'scored' };
}

export function computeCosmeticSubScore(detections: ScoredDetection[]): SubScore {
  const aes = detections.filter((d) => d.cls === 'aesthetic');
  if (!aes.length) {
    return { score: null, grade: '—', label: 'Not tested', status: 'not-tested' };
  }
  let penalty = 0;
  for (const d of aes) penalty += d.penalty;
  penalty = Math.min(penalty, 24);
  const score = Math.max(0, Math.min(88, 88 - penalty));
  const top = [...aes].sort((a, b) => b.penalty - a.penalty)[0]!;
  const label = isDisinfectantResidual(top.canonical)
    ? 'Disinfectant residual'
    : `${displayAnalyteName(top.name)} (aesthetic)`;
  return { score, grade: '', label, status: 'scored' };
}

export function combineSubScores(
  health: SubScore,
  compliance: SubScore,
  cosmetic: SubScore,
): { score: number; parts: { health: number; compliance: number; cosmetic: number } } {
  const available: { key: keyof typeof GRADE_WEIGHTS; score: number }[] = [];
  if (health.status === 'scored' && health.score != null) available.push({ key: 'health', score: health.score });
  if (compliance.status === 'scored' && compliance.score != null) available.push({ key: 'compliance', score: compliance.score });
  if (cosmetic.status === 'scored' && cosmetic.score != null) available.push({ key: 'cosmetic', score: cosmetic.score });
  if (!available.length) return { score: 0, parts: { health: 0, compliance: 0, cosmetic: 0 } };
  const weightSum = available.reduce((s, p) => s + GRADE_WEIGHTS[p.key], 0);
  let total = 0;
  const parts = { health: 0, compliance: 0, cosmetic: 0 };
  for (const p of available) {
    const w = GRADE_WEIGHTS[p.key] / weightSum;
    total += p.score * w;
    parts[p.key] = w;
  }
  return { score: total, parts };
}

export function formatSourceLine(opts: {
  sources: string[];
  years: number[];
}): { sourceLine: string; sampleYearRange: string } {
  const years = Array.from(new Set(opts.years.filter((y) => Number.isFinite(y)))).sort((a, b) => a - b);
  const sampleYearRange = years.length === 0
    ? ''
    : years[0] === years[years.length - 1]
      ? String(years[0])
      : `${years[0]}–${years[years.length - 1]}`;
  const unique = Array.from(new Set(opts.sources));
  const src = unique.length ? unique.join(', ') : 'EPA public records';
  const sourceLine = sampleYearRange
    ? `${src}; samples ${sampleYearRange}`
    : src;
  return { sourceLine, sampleYearRange };
}

export function sourcesFromDetections(
  detections: ScoredDetection[],
  opts: { pfasTested: boolean; hadCcr: boolean; hadLcr: boolean; hadSdwis: boolean },
): { sources: string[]; years: number[] } {
  const sources: string[] = [];
  if (opts.hadSdwis) sources.push('EPA SDWIS');
  if (opts.pfasTested) sources.push('UCMR5');
  if (opts.hadCcr) sources.push('utility CCR');
  if (opts.hadLcr) sources.push('EPA LCR');
  if (!sources.length && detections.length) sources.push('EPA public records');
  const years = detections.map((d) => d.year).filter((y): y is number => y != null);
  if (opts.pfasTested) years.push(2023, 2025);
  return { sources, years };
}

export function isHealthAnalyteName(name: string): boolean {
  return isHealthAnalyte(name);
}
