/**
 * State-reported PFAS results, layered on top of packaged UCMR5.
 * Reusable by PWSID so other states can be added to the JSON file later.
 * These rows are notices / groundwater-standard exceedances, not EPA SDWA violations.
 */

import statePfasRaw from '@/data/state-pfas-results.json';
import { EPA_REGULATED_PFAS_MCL_PPT } from '@/lib/epa-data';
import { isoToLongDate } from '@/lib/water-data-meta';

export type StatePfasUnit = 'ppt';

export type StatePfasResult = {
  analyte: string;
  value: number;
  unit: StatePfasUnit;
  standard: number;
  standardLabel: string;
  sourceAgency: string;
  noticeDate: string;
  sourceUrl: string;
  sampleDate?: string | null;
};

type FileShape = {
  generatedAt?: string;
  note?: string;
  byPwsid: Record<string, { results: StatePfasResult[] }>;
};

const FILE = statePfasRaw as FileShape;

function isFiniteNumber(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n);
}

function sanitizeResult(row: StatePfasResult): StatePfasResult | null {
  if (!row || typeof row.analyte !== 'string' || !row.analyte.trim()) return null;
  if (!isFiniteNumber(row.value) || row.value < 0) return null;
  if (row.unit !== 'ppt') return null;
  if (!isFiniteNumber(row.standard) || row.standard < 0) return null;
  if (!row.standardLabel?.trim() || !row.sourceAgency?.trim()) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(row.noticeDate || '')) return null;
  if (!row.sourceUrl?.startsWith('https://')) return null;
  const sampleDate = row.sampleDate && /^\d{4}-\d{2}-\d{2}$/.test(row.sampleDate) ? row.sampleDate : null;
  return {
    analyte: row.analyte.trim(),
    value: row.value,
    unit: 'ppt',
    standard: row.standard,
    standardLabel: row.standardLabel.trim(),
    sourceAgency: row.sourceAgency.trim(),
    noticeDate: row.noticeDate,
    sourceUrl: row.sourceUrl.trim(),
    sampleDate,
  };
}

export function getStatePfasResults(pwsid: string): StatePfasResult[] {
  const id = pwsid.trim().toUpperCase();
  if (!id) return [];
  const rows = FILE.byPwsid[id]?.results ?? [];
  return rows.map(sanitizeResult).filter((row): row is StatePfasResult => row != null);
}

export function statePfasExceedsListedStandard(row: StatePfasResult): boolean {
  return row.value > row.standard;
}

/** Compare a state-reported ppt value with EPA's April 2024 PFAS limits when one exists. */
export function statePfasExceedsEpa2024Limit(row: StatePfasResult): boolean {
  const limit = EPA_REGULATED_PFAS_MCL_PPT[row.analyte];
  if (limit == null || row.unit !== 'ppt') return false;
  return row.value > limit;
}

export function statePfasAboveAnyLimit(row: StatePfasResult): boolean {
  return statePfasExceedsListedStandard(row) || statePfasExceedsEpa2024Limit(row);
}

function formatPfasNumber(n: number): string {
  const text = String(n);
  return text.includes('.') ? text : n.toFixed(1);
}

export function formatStatePfasSentence(row: StatePfasResult): string {
  const notice = isoToLongDate(row.noticeDate);
  const sample = row.sampleDate ? ` Sample date ${isoToLongDate(row.sampleDate)}.` : '';
  return `${row.sourceAgency} reported ${row.analyte} at ${formatPfasNumber(row.value)} ${row.unit} (${row.standardLabel} ${formatPfasNumber(row.standard)} ${row.unit}), notice dated ${notice}.${sample}`;
}

export function formatStatePfasDisclaimer(): string {
  return 'This is a state groundwater-standard exceedance reported in a Right-to-Know notice. It is not an EPA-recorded Safe Drinking Water Act violation. The federal PFOS maximum contaminant level is also 4.0 ppt, with compliance due in 2029.';
}

export function statePfasContaminantRows(pwsid: string): Array<{
  name: string;
  level: number;
  limit: number;
  unit: string;
  isPFAS: true;
  severity: 'high' | 'moderate' | 'low';
  note: string;
  source: string;
}> {
  return getStatePfasResults(pwsid).map((row) => {
    const epaLimit = EPA_REGULATED_PFAS_MCL_PPT[row.analyte];
    const limit = epaLimit ?? row.standard;
    const above = statePfasAboveAnyLimit(row);
    return {
      name: row.analyte,
      level: row.value,
      limit,
      unit: row.unit,
      isPFAS: true as const,
      severity: above ? 'high' as const : 'low' as const,
      note: formatStatePfasSentence(row),
      source: `${row.sourceAgency} PFAS notice`,
    };
  });
}
