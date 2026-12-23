/**
 * Public ZIP-report violation rows: kind chips, open/paperwork badges, RTC note.
 */

import { labelSdwisViolationSubject } from '@/lib/sdwis-violation-labels';
import { uniqueLiveViolationRows } from '@/lib/sdwis-unique-violations';
import { CONTAM_CODE_NAMES } from '@/lib/water-contaminants';
import {
  classifyLiveViolation,
  liveViolationField,
  openStatusDisplay,
  type ClassifiedViolation,
} from '@/lib/violation-summary';

export const VIOL_CATEGORY_LABELS: Record<string, string> = {
  MCL: 'Max Contaminant Level Exceeded',
  MRDL: 'Max Residual Disinfectant Level',
  TT: 'Treatment Technique',
  MR: 'Monitoring & Reporting',
  RPT: 'Reporting Requirement',
  PN: 'Public Notification',
};

export const VIOL_STATUS_META: Record<string, { label: string; color: string }> = {
  O: { label: 'Open', color: '#ef4444' },
  U: { label: 'Unaddressed', color: '#ef4444' },
  R: { label: 'Resolved', color: '#22d3ee' },
  A: { label: 'Addressed', color: '#f59e0b' },
};

export type DisplayViolation = {
  id?: string;
  rule: string;
  contaminant: string;
  year: string;
  beginIso?: string;
  beginLabel?: string;
  status: string;
  statusColor: string;
  openNote: string | null;
  publicNotificationTier: number | null;
  healthBased: boolean;
  healthBasedKnown: boolean;
  kind: ClassifiedViolation['kind'];
  kindLabel: string;
  isOpen: boolean;
  rtcDate: string | null;
};

export function formatDisplayViolation(row: Record<string, unknown>): DisplayViolation {
  const classified = classifyLiveViolation(row);
  const cat = String(liveViolationField(row, 'violation_category_code') || '');
  const sc = classified.statusCode;
  const cc = String(liveViolationField(row, 'contaminant_code') || '');
  const subject = labelSdwisViolationSubject({
    contaminantCode: cc,
    contaminantName: String(liveViolationField(row, 'contaminant_name') || ''),
    ruleCode: String(liveViolationField(row, 'rule_code') || ''),
    category: cat,
  }, CONTAM_CODE_NAMES);
  const openLook = openStatusDisplay(
    classified,
    VIOL_STATUS_META[sc]?.label || sc || '—',
    VIOL_STATUS_META[sc]?.color || '#94a3b8',
  );
  const tierRaw = liveViolationField(row, 'public_notification_tier');
  const tier = tierRaw === '' || tierRaw == null ? null : Number(tierRaw);
  const begin = classified.beginIso || String(
    liveViolationField(row, 'compl_per_begin_date', 'compliance_period_begin_date') || '',
  ).slice(0, 10);
  return {
    id: classified.id || undefined,
    rule: VIOL_CATEGORY_LABELS[cat] || cat || 'Violation',
    contaminant: subject?.name || '',
    year: classified.year || begin.slice(0, 4) || '—',
    beginIso: classified.beginIso || begin || undefined,
    beginLabel: classified.beginLabel || undefined,
    status: openLook.label,
    statusColor: openLook.color,
    openNote: openLook.openNote,
    publicNotificationTier: Number.isFinite(tier) ? tier : null,
    healthBased: classified.healthBased,
    healthBasedKnown: classified.healthBasedKnown,
    kind: classified.kind,
    kindLabel: classified.kindLabel,
    isOpen: classified.isOpen,
    rtcDate: classified.rtcIso,
  };
}

export function formatDisplayViolations(rows: Array<Record<string, unknown>>): DisplayViolation[] {
  const unique = uniqueLiveViolationRows(rows);
  return [...unique]
    .sort((a, b) => {
      const aIso = classifyLiveViolation(a).beginIso || '';
      const bIso = classifyLiveViolation(b).beginIso || '';
      return bIso.localeCompare(aIso);
    })
    .slice(0, 10)
    .map(formatDisplayViolation);
}
