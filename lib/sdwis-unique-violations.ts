/**
 * Unique SDWIS violation records (one row per violation_id).
 *
 * data/utilities.json.violationCount is unique ViolationIDs from EPA's
 * SDWA_VIOLATIONS_ENFORCEMENT.csv. That file can still list more IDs than the
 * Envirofacts VIOLATION table. Do not display the catalog count as the unique
 * total when Envirofacts unique records are available.
 */

import uniqueRaw from '@/data/sdwis-unique-violations.json';
import echoGradeRaw from '@/data/echo-grade-inputs.json';
import { EPA_DATA_AS_OF } from '@/lib/epa-data-as-of';
import { getEnvirofactsViolationCount } from '@/lib/epa-violation-counts';
import { getPackagedViolationCount } from '@/lib/utilities-data';
import type { GradeViolation } from '@/lib/grade-model';
import { isOpenViolationStatus } from '@/lib/grade-model';
import type { ViolationRecord } from '@/lib/health-weighted-grade';
import { labelSdwisViolationSubject } from '@/lib/sdwis-violation-labels';
import { CONTAM_CODE_NAMES } from '@/lib/water-contaminants';

export type UniqueViolationRow = GradeViolation & {
  contaminantCode?: string;
  contaminantName?: string;
  ruleCode?: string;
};

export type UniqueViolationSummary = {
  count: number;
  openCount: number;
  records: UniqueViolationRow[];
  source: 'envirofacts-unique' | 'echo-dfr' | 'envirofacts-count';
};

export type UniqueViolationDisplayCounts = {
  openCount: number | null;
  totalCount: number | null;
  asOf: string;
  source: UniqueViolationSummary['source'] | 'live-unique' | 'unavailable';
};

type UniqueFile = {
  byPwsid?: Record<string, {
    count?: number;
    openCount?: number;
    violations?: UniqueViolationRow[];
  }>;
};

type EchoFile = {
  byPwsid?: Record<string, {
    violations?: GradeViolation[];
  }>;
};

const UNIQUE = uniqueRaw as UniqueFile;
const ECHO = echoGradeRaw as EchoFile;

const CATEGORY_LABELS: Record<string, string> = {
  MCL: 'Maximum contaminant level',
  MRDL: 'Maximum residual disinfectant level',
  TT: 'Treatment technique',
  MR: 'Monitoring and reporting',
  RPT: 'Reporting requirement',
  PN: 'Public notification',
  Other: 'Other',
};

function isUsableRecord(row: GradeViolation | UniqueViolationRow): boolean {
  const id = (row.id || '').trim();
  if (!id || /^null/i.test(id)) return false;
  const category = (row.category || '').trim();
  return Boolean(category || row.healthBased || row.publicNotificationTier != null);
}

function fromUniqueFile(pwsid: string): UniqueViolationSummary | null {
  const packed = UNIQUE.byPwsid?.[pwsid];
  if (!packed?.violations) return null;
  const records = packed.violations.filter(isUsableRecord);
  const openCount = packed.openCount ?? records.filter((row) => isOpenViolationStatus(row.status)).length;
  return {
    count: packed.count ?? records.length,
    openCount,
    records,
    source: 'envirofacts-unique',
  };
}

function fromEchoDfr(pwsid: string): UniqueViolationSummary | null {
  const packed = ECHO.byPwsid?.[pwsid];
  if (!packed?.violations) return null;
  const records = packed.violations.filter(isUsableRecord);
  if (!records.length) return null;
  const openCount = records.filter((row) => isOpenViolationStatus(row.status)).length;
  return {
    count: records.length,
    openCount,
    records,
    source: 'echo-dfr',
  };
}

/** Unique EPA violation records for a PWSID, or null when we only have the enforcement-join catalog count. */
export function getUniqueViolationSummary(pwsid: string): UniqueViolationSummary | null {
  const id = pwsid.trim().toUpperCase();
  if (!id) return null;
  const unique = fromUniqueFile(id);
  if (unique) return unique;
  const echo = fromEchoDfr(id);
  if (echo) return echo;
  const count = getEnvirofactsViolationCount(id);
  if (count == null) return null;
  return {
    count,
    openCount: 0,
    records: count === 0 ? [] : [],
    source: 'envirofacts-count',
  };
}

export function uniqueViolationRecordsForGrade(pwsid: string): ViolationRecord[] | undefined {
  const summary = getUniqueViolationSummary(pwsid);
  if (!summary || (summary.source === 'envirofacts-count' && summary.records.length === 0 && summary.count > 0)) {
    return undefined;
  }
  return summary.records.map((row) => ({
    year: row.beginIso ? Number(row.beginIso.slice(0, 4)) : null,
    category: row.category,
    isOfficial: true as const,
    id: row.id,
    status: row.status,
    beginIso: row.beginIso ?? undefined,
    publicNotificationTier: row.publicNotificationTier,
  }));
}

export function uniqueViolationGradeRows(pwsid: string): GradeViolation[] | null {
  const summary = getUniqueViolationSummary(pwsid);
  if (!summary) return null;
  if (summary.source === 'envirofacts-count' && summary.count > 0 && summary.records.length === 0) {
    return null;
  }
  return summary.records.map((row) => ({
    id: row.id,
    category: row.category,
    beginIso: row.beginIso,
    status: row.status,
    publicNotificationTier: row.publicNotificationTier,
    healthBased: row.healthBased,
  }));
}

export function formatViolationCategory(category: string): string {
  const key = category.trim();
  return CATEGORY_LABELS[key] || key || 'Violation';
}

export function formatUniqueViolationSubject(row: UniqueViolationRow): string {
  const subject = labelSdwisViolationSubject({
    contaminantCode: row.contaminantCode,
    contaminantName: row.contaminantName,
    ruleCode: row.ruleCode,
    category: row.category,
  }, CONTAM_CODE_NAMES);
  return subject?.name || row.contaminantName || '';
}

/**
 * Packaged catalog unique-ViolationID count from utilities.json. For display
 * copy when unique Envirofacts records are unavailable, never in place of those.
 */
export function packagedEnforcementJoinCount(pwsid: string): number | null {
  return getPackagedViolationCount(pwsid);
}

function liveViolationId(row: Record<string, unknown>): string {
  return String(
    row.violation_id ?? row.VIOLATION_ID ?? row.ViolationID ?? '',
  ).trim();
}

function liveViolationStatus(row: Record<string, unknown>): string {
  return String(
    row.violation_status
      ?? row.VIOLATION_STATUS
      ?? row.violation_status_code
      ?? row.VIOLATION_STATUS_CODE
      ?? '',
  );
}

/** One Envirofacts VIOLATION row per VIOLATION_ID. */
export function uniqueLiveViolationRows<T extends Record<string, unknown>>(rows: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const row of rows) {
    const id = liveViolationId(row);
    if (id) {
      if (seen.has(id)) continue;
      seen.add(id);
    }
    out.push(row);
  }
  return out;
}

export function uniqueOpenLiveCount(rows: Array<Record<string, unknown>>): number {
  return uniqueLiveViolationRows(rows).filter((row) =>
    isOpenViolationStatus(liveViolationStatus(row)),
  ).length;
}

/**
 * Open count from unique live VIOLATION_IDs when a live pull exists.
 * Total from the unique-file / ECHO / Envirofacts overlay used on utility and city pages.
 */
export function uniqueViolationDisplayCounts(
  pwsid: string,
  liveRows?: Array<Record<string, unknown>> | null,
): UniqueViolationDisplayCounts {
  const asOf = EPA_DATA_AS_OF.envirofactsViolationCounts.asOf;
  const packed = getUniqueViolationSummary(pwsid);
  const overlay = getEnvirofactsViolationCount(pwsid) ?? 0;
  if (liveRows) {
    const uniqueLive = uniqueLiveViolationRows(liveRows);
    const packedCount = packed?.count ?? 0;
    return {
      openCount: uniqueOpenLiveCount(uniqueLive),
      // Packaged unique-ID totals can outrank a truncated live page; a complete
      // live unique set can outrank an incomplete ECHO DFR extract (NYC).
      // Overlay REQUESTRECORDCOUNT floors truncated echo/live pages (Denver 128).
      totalCount: Math.max(packedCount, uniqueLive.length, overlay),
      asOf,
      source: packed?.source ?? 'live-unique',
    };
  }
  if (!packed) {
    if (overlay <= 0) {
      return { openCount: null, totalCount: null, asOf, source: 'unavailable' };
    }
    return { openCount: null, totalCount: overlay, asOf, source: 'envirofacts-count' };
  }
  return {
    openCount: packed.openCount,
    totalCount: Math.max(packed.count, overlay),
    asOf,
    source: packed.source,
  };
}
