/**
 * Cap the Water Score when a reported value can be compared to an EPA
 * MCL or Lead/Copper Rule action level.
 *
 * Lead and copper action levels apply only to 90th-percentile LCR tap samples
 * (PB90 / CU90). Packaged LCR rows above LCR_PLAUSIBLE_MAX are treated as unit
 * errors, not exceedances. UCMR5 PFAS peaks are not annual-average MCL
 * comparisons and do not trigger this cap. Never labels a result a "violation".
 */

import {
  EPA_COPPER_ACTION_LEVEL_UGL,
  EPA_LEAD_ACTION_LEVEL_UGL,
} from '@/lib/epa-data';
import { getLcrCopper, getLcrLead } from '@/lib/lcr-lead';
import { LCR_PLAUSIBLE_MAX_PPB } from '@/lib/state-of-tap-water-2026';
import {
  EPA_CONTAMINANT_SPECS,
  type ContaminantRow,
} from '@/lib/water-contaminants';
import type { WaterScoreResult } from '@/lib/city-water-score';
import { formatOverEpaLimitVerdict } from '@/lib/grade-copy';
import { EPA_LIMIT_GRADE_CAP_SCORE as SHARED_C_CAP } from '@/lib/water-grade';

/** Packaged copper CU90 above this (ppb) is almost certainly a unit error. */
export const LCR_PLAUSIBLE_MAX_COPPER_PPB = 10_000;

/** C on the displayed 0–89 scale. No better than C when a valid EPA limit is exceeded. */
export const EPA_LIMIT_GRADE_CAP_SCORE = SHARED_C_CAP;

export type EpaLimitKind = 'action-level' | 'mcl';

export type EpaLimitExceedance = {
  name: string;
  kind: EpaLimitKind;
  value: number;
  limit: number;
  unit: string;
};

function normalizeAnalyte(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function isNinetiethPercentileRow(row: ContaminantRow): boolean {
  const blob = `${row.note} ${row.source}`;
  return /90th percentile|\bpb90\b|\bcu90\b|epa sdwis lcr|epa envirofacts lcr|utility ccr/i.test(blob);
}

function plausibleLeadPpb(ppb: number): boolean {
  return Number.isFinite(ppb) && ppb > 0 && ppb <= LCR_PLAUSIBLE_MAX_PPB;
}

function plausibleCopperPpb(ppb: number): boolean {
  return Number.isFinite(ppb) && ppb > 0 && ppb <= LCR_PLAUSIBLE_MAX_COPPER_PPB;
}

function pushUnique(list: EpaLimitExceedance[], item: EpaLimitExceedance): void {
  if (list.some((row) => normalizeAnalyte(row.name) === normalizeAnalyte(item.name))) return;
  list.push(item);
}

function leadExceedanceFromPwsid(pwsid: string): EpaLimitExceedance | null {
  const lead = getLcrLead(pwsid);
  if (!lead || !plausibleLeadPpb(lead.leadPpb)) return null;
  if (lead.leadPpb <= EPA_LEAD_ACTION_LEVEL_UGL) return null;
  return {
    name: 'lead',
    kind: 'action-level',
    value: lead.leadPpb,
    limit: EPA_LEAD_ACTION_LEVEL_UGL,
    unit: 'ppb',
  };
}

function copperExceedanceFromPwsid(pwsid: string): EpaLimitExceedance | null {
  const copper = getLcrCopper(pwsid);
  if (!copper || !plausibleCopperPpb(copper.copperPpb)) return null;
  if (copper.copperPpb <= EPA_COPPER_ACTION_LEVEL_UGL) return null;
  return {
    name: 'copper',
    kind: 'action-level',
    value: copper.copperPpb,
    limit: EPA_COPPER_ACTION_LEVEL_UGL,
    unit: 'ppb',
  };
}

function exceedanceFromContaminantRow(row: ContaminantRow): EpaLimitExceedance | null {
  if (row.level == null || !Number.isFinite(row.level) || row.level <= 0) return null;
  if (row.violationBased) return null;

  const name = normalizeAnalyte(row.name);
  if (!name || /hardness/.test(name)) return null;

  const spec = EPA_CONTAMINANT_SPECS.find((s) => normalizeAnalyte(s.name) === name);
  if (!spec || spec.secondary) return null;
  const unitOk =
    spec.unit === row.unit ||
    (spec.unit === 'ppm' && row.unit === 'mg/L') ||
    (spec.unit === 'mg/L' && row.unit === 'ppm');
  if (!unitOk) return null;

  const isLead = name === 'lead';
  const isCopper = name === 'copper';
  if (isLead || isCopper) {
    if (!isNinetiethPercentileRow(row)) return null;
    const limit = isLead ? EPA_LEAD_ACTION_LEVEL_UGL : EPA_COPPER_ACTION_LEVEL_UGL;
    const plausible = isLead ? plausibleLeadPpb(row.level) : plausibleCopperPpb(row.level);
    if (!plausible || row.level <= limit) return null;
    return {
      name: isLead ? 'lead' : 'copper',
      kind: 'action-level',
      value: row.level,
      limit,
      unit: 'ppb',
    };
  }

  if (row.level <= spec.limit) return null;
  return {
    name: spec.name,
    kind: 'mcl',
    value: row.level,
    limit: spec.limit,
    unit: spec.unit,
  };
}

export function findEpaLimitExceedances(opts: {
  pwsid?: string;
  contaminants?: ContaminantRow[];
}): EpaLimitExceedance[] {
  const found: EpaLimitExceedance[] = [];
  const pwsid = opts.pwsid?.trim();
  if (pwsid) {
    const lead = leadExceedanceFromPwsid(pwsid);
    if (lead) pushUnique(found, lead);
    const copper = copperExceedanceFromPwsid(pwsid);
    if (copper) pushUnique(found, copper);
  }
  for (const row of opts.contaminants ?? []) {
    const hit = exceedanceFromContaminantRow(row);
    if (hit) pushUnique(found, hit);
  }
  return found;
}

export function formatEpaLimitCapLabel(exceedances: EpaLimitExceedance[]): string {
  const action = exceedances.filter((e) => e.kind === 'action-level').map((e) => e.name);
  const mcl = exceedances.filter((e) => e.kind === 'mcl').map((e) => e.name);
  const parts: string[] = [];
  if (action.length) {
    parts.push(`Action level exceeded for ${joinNames(action)}`);
  }
  if (mcl.length) {
    parts.push(`EPA MCL exceeded for ${joinNames(mcl)}`);
  }
  return parts.join('; ') || 'EPA limit exceeded';
}

function joinNames(names: string[]): string {
  if (names.length === 1) return names[0]!;
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

function gradeIsAOrB(grade: string): boolean {
  return grade.startsWith('A') || grade.startsWith('B');
}

/**
 * If a valid EPA MCL / action-level comparison is exceeded, the letter grade
 * may not be A-range (or B). Score is capped at C. Label describes the
 * exceedance and never says "violation".
 */
export function capGradeForEpaLimits(
  result: WaterScoreResult,
  exceedances: EpaLimitExceedance[],
): WaterScoreResult {
  if (!exceedances.length || result.grade === '—') return result;
  const label = formatEpaLimitCapLabel(exceedances);
  const verdict = formatOverEpaLimitVerdict(exceedances.map((e) => e.name));
  if (gradeIsAOrB(result.grade) || (result.score != null && result.score > EPA_LIMIT_GRADE_CAP_SCORE)) {
    return {
      ...result,
      score: EPA_LIMIT_GRADE_CAP_SCORE,
      grade: 'C',
      gradeColor: '#f59e0b',
      label,
      scoreColor: '#f59e0b',
      verdict,
    };
  }
  return { ...result, label, verdict: result.verdict ?? verdict };
}

export function applyEpaLimitGradeCap(
  result: WaterScoreResult,
  opts: { pwsid?: string; contaminants?: ContaminantRow[] },
): WaterScoreResult {
  return capGradeForEpaLimits(result, findEpaLimitExceedances(opts));
}
