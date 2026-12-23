/**
 * Plain-language split of EPA SDWIS violation records: health-based vs
 * monitoring/reporting vs public-notice paperwork. Counts unique IDs only.
 * Never invents a category, year, or RTC date that is not on the row.
 */

import { isOpenViolationStatus } from '@/lib/grade-model';
import { isoToLongDate } from '@/lib/water-data-meta';

export type ViolationKind = 'health-based' | 'monitoring-reporting' | 'public-notice' | 'other';

export type ViolationSplit = {
  totalCount: number;
  healthBasedCount: number;
  openCount: number;
  openHealthBasedCount: number;
  openPaperworkCount: number;
  openPublicNoticeCount: number;
  openMonitoringCount: number;
  openUnknownCount: number;
  openPaperworkYears: number[];
};

export type HealthBasedStatus = 'Y' | 'N' | 'unknown';

export type ClassifiedViolation = {
  id: string;
  category: string;
  healthBased: boolean;
  /** False when EPA did not list Y/N and the category is not MCL/MRDL/TT. */
  healthBasedKnown: boolean;
  kind: ViolationKind;
  kindLabel: string;
  isOpen: boolean;
  beginIso: string | null;
  beginLabel: string | null;
  year: string | null;
  rtcIso: string | null;
  statusCode: string;
};

const KIND_LABEL: Record<ViolationKind, string> = {
  'health-based': 'Health-based',
  'monitoring-reporting': 'Monitoring/reporting',
  'public-notice': 'Public notice',
  other: 'Other (not health-based)',
};

function field(row: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (row[key] != null && row[key] !== '') return row[key];
    const lower = key.toLowerCase();
    for (const [k, v] of Object.entries(row)) {
      if (k.toLowerCase() === lower && v != null && v !== '') return v;
    }
  }
  return undefined;
}

function isoDay(value: unknown): string | null {
  const text = String(value ?? '').trim();
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(text);
  return match ? match[1] : null;
}

export function liveViolationStatusCode(row: Record<string, unknown>): string {
  return String(
    field(
      row,
      'violation_status_code',
      'compliance_status_code',
      'violation_status',
      'VIOLATION_STATUS',
    ) ?? '',
  ).trim();
}

/** EPA `is_health_based_ind`, else MCL/MRDL/TT category. Never infers N from a blank flag. */
export function liveHealthBasedStatus(row: Record<string, unknown>): HealthBasedStatus {
  const flag = String(field(row, 'is_health_based_ind', 'IS_HEALTH_BASED_IND') ?? '')
    .trim()
    .toUpperCase();
  if (flag === 'Y' || flag === 'YES') return 'Y';
  if (flag === 'N' || flag === 'NO') return 'N';
  const category = String(field(row, 'violation_category_code') ?? '').trim().toUpperCase();
  if (category === 'MCL' || category === 'MRDL' || category === 'TT') return 'Y';
  return 'unknown';
}

export function isHealthBasedLiveRow(row: Record<string, unknown>): boolean {
  return liveHealthBasedStatus(row) === 'Y';
}

export function liveViolationField(row: Record<string, unknown>, ...keys: string[]): unknown {
  return field(row, ...keys);
}

export function classifyViolationKind(input: {
  category?: string | null;
  ruleCode?: string | null;
  violationCode?: string | null;
  healthBased: boolean;
}): ViolationKind {
  if (input.healthBased) return 'health-based';
  const category = String(input.category || '').trim().toUpperCase();
  const rule = String(input.ruleCode || '').trim();
  const code = String(input.violationCode || '').trim();
  if (category === 'PN' || rule === '410' || code === '75') return 'public-notice';
  if (category === 'MR' || category === 'RPT') return 'monitoring-reporting';
  return 'other';
}

export function kindLabel(kind: ViolationKind): string {
  return KIND_LABEL[kind];
}

export function classifyLiveViolation(row: Record<string, unknown>): ClassifiedViolation {
  const id = String(field(row, 'violation_id', 'VIOLATION_ID') ?? '').trim();
  const category = String(field(row, 'violation_category_code') ?? '').trim();
  const healthStatus = liveHealthBasedStatus(row);
  const healthBased = healthStatus === 'Y';
  const healthBasedKnown = healthStatus !== 'unknown';
  const kind = classifyViolationKind({
    category,
    ruleCode: String(field(row, 'rule_code') ?? ''),
    violationCode: String(field(row, 'violation_code') ?? ''),
    healthBased,
  });
  const statusCode = liveViolationStatusCode(row);
  const isOpen = isOpenViolationStatus(statusCode);
  const beginIso = isoDay(field(row, 'compl_per_begin_date', 'compliance_period_begin_date'));
  const rtcIso = isoDay(field(row, 'rtc_date'));
  const year = beginIso ? beginIso.slice(0, 4) : null;
  return {
    id,
    category,
    healthBased,
    healthBasedKnown,
    kind,
    kindLabel: kindLabel(kind),
    isOpen,
    beginIso,
    beginLabel: beginIso ? isoToLongDate(beginIso) : null,
    year,
    rtcIso,
    statusCode,
  };
}

export function summarizeClassifiedViolations(rows: ClassifiedViolation[]): ViolationSplit {
  const seen = new Set<string>();
  const unique: ClassifiedViolation[] = [];
  for (const row of rows) {
    const key = row.id || `${row.category}:${row.beginIso}:${unique.length}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(row);
  }
  const open = unique.filter((row) => row.isOpen);
  const openPaperwork = open.filter((row) => row.healthBasedKnown && !row.healthBased);
  const years = Array.from(
    new Set(
      openPaperwork
        .map((row) => (row.year ? Number(row.year) : NaN))
        .filter((year) => Number.isFinite(year)),
    ),
  ).sort((a, b) => a - b);
  return {
    totalCount: unique.length,
    healthBasedCount: unique.filter((row) => row.healthBased).length,
    openCount: open.length,
    openHealthBasedCount: open.filter((row) => row.healthBased).length,
    openPaperworkCount: openPaperwork.length,
    openPublicNoticeCount: openPaperwork.filter((row) => row.kind === 'public-notice').length,
    openMonitoringCount: openPaperwork.filter((row) => row.kind === 'monitoring-reporting').length,
    openUnknownCount: open.filter((row) => !row.healthBasedKnown).length,
    openPaperworkYears: years,
  };
}

export function summarizeLiveViolations(rows: Array<Record<string, unknown>>): ViolationSplit {
  return summarizeClassifiedViolations(rows.map(classifyLiveViolation));
}

function formatYearList(years: number[]): string {
  if (years.length === 0) return '';
  if (years.length === 1) return String(years[0]);
  if (years.length === 2) return `${years[0]} and ${years[1]}`;
  return `${years.slice(0, -1).join(', ')}, and ${years[years.length - 1]}`;
}

function paperworkPhrase(split: ViolationSplit): string | null {
  const n = split.openPaperworkCount;
  if (n <= 0) return null;
  const rec = n === 1 ? 'record' : 'records';
  const years = formatYearList(split.openPaperworkYears);
  const yearBit = years ? ` from ${years}` : '';
  if (split.openPublicNoticeCount === n) {
    return `${n} open paperwork/public-notice ${rec}${yearBit}`;
  }
  if (split.openMonitoringCount === n) {
    return `${n} open monitoring/reporting ${rec}${yearBit}`;
  }
  return `${n} open paperwork ${rec}${yearBit}`;
}

/** One or two factual sentences. Omits years/kinds we do not have. */
export function formatViolationSplitLine(split: ViolationSplit | null | undefined): string {
  if (!split) return '';
  if ((split.openUnknownCount || 0) > 0) return '';
  const health =
    split.healthBasedCount === 0
      ? '0 health-based violations.'
      : split.openHealthBasedCount === 0
        ? `${split.healthBasedCount} health-based violation${split.healthBasedCount === 1 ? '' : 's'} on file, none open.`
        : `${split.openHealthBasedCount} open health-based violation${split.openHealthBasedCount === 1 ? '' : 's'}.`;
  const paper = paperworkPhrase(split);
  return paper ? `${health} ${paper}.` : health;
}

export function openViolationStatColor(split: ViolationSplit | null | undefined, openCount: number): string {
  if (!openCount) return '#22d3ee';
  if (!split || split.openHealthBasedCount > 0 || (split.openUnknownCount || 0) > 0) return '#ef4444';
  return '#f59e0b';
}

export function openViolationStatLabel(split: ViolationSplit | null | undefined, openCount: number): string {
  if (!split || (split.openUnknownCount || 0) > 0) {
    return 'Open EPA violations';
  }
  if (split.openHealthBasedCount > 0 && split.openHealthBasedCount === openCount) {
    return split.openHealthBasedCount === 1 ? 'Open health-based violation' : 'Open health-based violations';
  }
  if (openCount > 0 && split.openHealthBasedCount === 0) {
    return openCount === 1 ? 'Open EPA record (not health-based)' : 'Open EPA records (not health-based)';
  }
  return 'Open EPA violations';
}

export function openStatusDisplay(
  classified: Pick<ClassifiedViolation, 'isOpen' | 'healthBased' | 'healthBasedKnown' | 'rtcIso'>,
  fallbackLabel: string,
  fallbackColor: string,
): {
  label: string;
  color: string;
  openNote: string | null;
} {
  if (!classified.isOpen) return { label: fallbackLabel, color: fallbackColor, openNote: null };
  const knownPaperwork = classified.healthBasedKnown && !classified.healthBased;
  return {
    label: fallbackLabel,
    color: knownPaperwork ? '#f59e0b' : '#ef4444',
    openNote: classified.rtcIso ? null : 'No return-to-compliance date in EPA records',
  };
}
