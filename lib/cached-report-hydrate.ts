/**
 * Upgrade a cached ZIP payload so older Runtime Cache / last-good bodies
 * render the current violation split, badges, and pre-filtered CCR finder
 * without waiting for the 7-day cache key to expire.
 */

import { ccrGoogleSearchUrl, epaCcrSearchUrl, isGenericEpaCcrFinderUrl } from '@/lib/epa-ccr-url';
import { formatDisplayViolations } from '@/lib/violation-display';
import {
  summarizeClassifiedViolations,
  summarizeLiveViolations,
  type ClassifiedViolation,
  type ViolationSplit,
} from '@/lib/violation-summary';
import type { WaterBasicsCardData, WaterBasicsRow } from '@/lib/water-basics';

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function rawViolationRows(body: Record<string, unknown>): Array<Record<string, unknown>> | null {
  const raw = body.rawViolations;
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const rows = raw.filter((row): row is Record<string, unknown> => !!row && typeof row === 'object');
  return rows.length ? rows : null;
}

function splitFromFormattedViolations(value: unknown): ViolationSplit | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const classified: ClassifiedViolation[] = [];
  for (const item of value) {
    const row = asRecord(item);
    if (!row) continue;
    if (typeof row.healthBased !== 'boolean') return null;
    const known = typeof row.healthBasedKnown === 'boolean' ? row.healthBasedKnown : true;
    const isOpen = row.isOpen === true || /^open$/i.test(String(row.status || ''));
    classified.push({
      id: String(row.id || ''),
      category: String(row.rule || row.category || ''),
      healthBased: row.healthBased,
      healthBasedKnown: known,
      kind: (row.kind as ClassifiedViolation['kind']) || (row.healthBased ? 'health-based' : 'other'),
      kindLabel: String(row.kindLabel || ''),
      isOpen,
      beginIso: typeof row.beginIso === 'string' ? row.beginIso : null,
      beginLabel: typeof row.beginLabel === 'string' ? row.beginLabel : null,
      year: row.year != null ? String(row.year) : null,
      rtcIso: typeof row.rtcDate === 'string' ? row.rtcDate : null,
      statusCode: '',
    });
  }
  if (!classified.length) return null;
  return summarizeClassifiedViolations(classified);
}

function rewriteGenericCcrHref(href: string | undefined, apex: string): string | undefined {
  if (!href) return href;
  return isGenericEpaCcrFinderUrl(href) ? apex : href;
}

function hydrateCcrFinder(body: Record<string, unknown>): Record<string, unknown> {
  const state = String(body.stateCode || '');
  const name = String(body.systemName || '');
  const apex = epaCcrSearchUrl(state, name);
  const google = ccrGoogleSearchUrl(name, state);
  if (isGenericEpaCcrFinderUrl(apex)) return body;

  const waterBasics = asRecord(body.waterBasics) as WaterBasicsCardData | null;
  const nextBasics = waterBasics
    ? {
        ...waterBasics,
        stateCode: waterBasics.stateCode || state,
        systemName: waterBasics.systemName || name,
        ccrFinderHref: isGenericEpaCcrFinderUrl(waterBasics.ccrFinderHref) ? apex : waterBasics.ccrFinderHref || apex,
        ccrGoogleHref: waterBasics.ccrGoogleHref || google || undefined,
        ccrHref: rewriteGenericCcrHref(waterBasics.ccrHref, apex) || waterBasics.ccrHref,
        rows: Array.isArray(waterBasics.rows)
          ? waterBasics.rows.map((row: WaterBasicsRow) => ({
              ...row,
              reportHref: rewriteGenericCcrHref(row.reportHref, apex) || row.reportHref,
            }))
          : waterBasics.rows,
      }
    : waterBasics;

  return {
    ...body,
    ccrFinderHref: isGenericEpaCcrFinderUrl(body.ccrFinderHref as string | undefined) ? apex : body.ccrFinderHref || apex,
    ccrGoogleHref: body.ccrGoogleHref || google || undefined,
    ...(nextBasics ? { waterBasics: nextBasics } : {}),
  };
}

function hydrateViolationPresentation(body: Record<string, unknown>): Record<string, unknown> {
  if (body.violationCoverage === 'unavailable') {
    return { ...body, violationSplit: null };
  }

  const raw = rawViolationRows(body);
  if (raw) {
    return {
      ...body,
      violationSplit: summarizeLiveViolations(raw),
      violations: formatDisplayViolations(raw),
    };
  }

  const existing = asRecord(body.violationSplit) as ViolationSplit | null;
  if (existing && typeof existing.openHealthBasedCount === 'number') {
    return {
      ...body,
      violationSplit: {
        ...existing,
        openUnknownCount: Number(existing.openUnknownCount) || 0,
      },
    };
  }

  const fromFormatted = splitFromFormattedViolations(body.violations);
  return {
    ...body,
    violationSplit: fromFormatted,
  };
}

/** Idempotent. Safe on fresh and pre-#123 cached bodies. */
export function hydrateCachedZipReport(body: Record<string, unknown>): Record<string, unknown> {
  return hydrateCcrFinder(hydrateViolationPresentation(body));
}
