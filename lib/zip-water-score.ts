import { CITIES } from '@/app/water/[city]/cities-data';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import {
  computeCityWaterScore,
  computeWaterScore,
  type CityPfasSnapshot,
  type WaterScoreResult,
} from '@/lib/city-water-score';
import type { ViolationRecord } from '@/lib/health-weighted-grade';
import { combinedPfasSignals } from '@/lib/combined-pfas';
import { getCityPfasData } from '@/lib/ucmr5-city-pfas';
import type { ContaminantRow } from '@/lib/water-contaminants';
import { hydrateCachedZipReport } from '@/lib/cached-report-hydrate';
import { replaceLeadWithLcrNinetieth } from '@/lib/lcr-lead';

export function findCityByResolvedPwsid(pwsid: string): { slug: string; cd: (typeof CITIES)[string] } | null {
  const key = pwsid.trim().toUpperCase();
  for (const [slug, cd] of Object.entries(CITIES)) {
    if (resolveCityPwsid(slug, cd.pwsid, cd.zip) === key) return { slug, cd };
  }
  return null;
}

function ucmrSnapshot(pwsid: string): CityPfasSnapshot {
  return getCityPfasData(pwsid);
}

/** Build issue tags from measured contaminants when no city profile exists */
export function issuesFromZipSignals(
  contaminants: ContaminantRow[],
  opts: { hardnessMgL?: number; openViolations: number; pfas: CityPfasSnapshot; pwsid?: string },
): string[] {
  const issues: string[] = [];
  const names = contaminants.map((c) => c.name.toLowerCase()).join(' ');
  const combined = opts.pwsid ? combinedPfasSignals(opts.pwsid) : null;

  const hardness =
    opts.hardnessMgL ??
    contaminants.find((c) => /hardness/i.test(c.name))?.level ??
    undefined;
  if (typeof hardness === 'number' && hardness > 120) {
    issues.push('Hard water / high mineral content');
  }

  if ((combined?.pfasCount ?? 0) > 0 || opts.pfas?.compounds?.length) issues.push('PFAS detected');
  if (/thm|trihalomethane|haloacetic|byproduct|dbp/i.test(names)) {
    issues.push('Disinfection byproducts');
  }
  if (/arsenic/i.test(names)) issues.push('Arsenic detected');
  if (/radium/i.test(names)) issues.push('Radium from aquifer geology');
  if (/lead|service line/i.test(names)) issues.push('Lead pipe risk');
  if (/chromium/i.test(names)) issues.push('Chromium-6 flagged');
  if (/nitrate/i.test(names)) issues.push('Nitrates flagged');
  if (opts.openViolations > 0) issues.push('Open EPA violations');

  return issues.length ? issues : ['EPA report available'];
}

/** Single WaterCheckup score (0–89 displayed) for ZIP and city pages */
export function computeZipWaterScore(params: {
  pwsid: string;
  zip: string;
  contaminants: ContaminantRow[];
  openViolations?: number | null;
  hardnessMgL?: number;
  violationRecords?: ViolationRecord[];
  liveViolations?: Array<Record<string, unknown>>;
}): WaterScoreResult {
  const { pwsid, zip, contaminants, openViolations, hardnessMgL, violationRecords, liveViolations } = params;
  const pfas = ucmrSnapshot(pwsid);
  const matched = findCityByResolvedPwsid(pwsid);

  if (matched) {
    // Same PWSID as a city page must use the same inputs: overlay EPA
    // violation count + city profile, not live ZIP sample extras.
    return computeCityWaterScore(matched.cd, pfas, { pwsid });
  }

  const issues = issuesFromZipSignals(contaminants, {
    hardnessMgL,
    openViolations: openViolations ?? 0,
    pfas,
    pwsid,
  });
  const arsenic = contaminants.find((c) => c.name === 'Arsenic')?.level;
  const radium = contaminants.find((c) => /radium/i.test(c.name))?.level;
  const profile = {
    ...(typeof hardnessMgL === 'number' ? { hardness: hardnessMgL } : {}),
    ...(typeof arsenic === 'number' ? { arsenicPpb: arsenic } : {}),
    ...(typeof radium === 'number' ? { radiumPciL: radium } : {}),
  };

  return computeWaterScore('medium', issues, pfas, {
    sdwaViolationCount: openViolations ?? undefined,
    waterProfile: profile,
    pwsid,
    contaminants,
    violationRecords,
    liveViolations,
  });
}

function cachedField(row: Record<string, unknown>, key: string): unknown {
  return row[key] ?? row[key.toLowerCase()] ?? row[key.toUpperCase()];
}

function yearFromCachedValue(value: unknown): number | null {
  const year = Number(String(value ?? '').slice(0, 4));
  return Number.isFinite(year) && year >= 1990 ? year : null;
}

const FORMATTED_RULE_TO_CATEGORY: Record<string, string> = {
  'Max Contaminant Level Exceeded': 'MCL',
  'Max Residual Disinfectant Level': 'MRDL',
  'Treatment Technique': 'TT',
  'Monitoring & Reporting': 'MR',
  'Reporting Requirement': 'RPT',
  'Public Notification': 'PN',
};

/** Dated EPA records from a cached ZIP payload (raw Envirofacts rows, else the public violations list). */
export function violationRecordsFromCachedReport(body: Record<string, unknown>): ViolationRecord[] | undefined {
  const raw = body.rawViolations;
  if (Array.isArray(raw) && raw.length) {
    const fromRaw: ViolationRecord[] = [];
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const row = item as Record<string, unknown>;
      const year = yearFromCachedValue(
        cachedField(row, 'compliance_period_begin_date') ?? cachedField(row, 'compl_per_begin_date'),
      );
      if (year == null) continue;
      fromRaw.push({
        year,
        category: String(cachedField(row, 'violation_category_code') || ''),
        isOfficial: true,
        id: String(cachedField(row, 'violation_id') || ''),
        status: String(cachedField(row, 'violation_status') || ''),
        beginIso: String(
          cachedField(row, 'compliance_period_begin_date') ?? cachedField(row, 'compl_per_begin_date') ?? '',
        ).slice(0, 10) || undefined,
        publicNotificationTier: (() => {
          const t = cachedField(row, 'public_notification_tier');
          const n = t == null || t === '' ? null : Number(t);
          return Number.isFinite(n) ? n : null;
        })(),
      });
    }
    if (fromRaw.length) return fromRaw;
  }

  const formatted = body.violations;
  if (Array.isArray(formatted) && formatted.length) {
    const fromFormatted: ViolationRecord[] = [];
    for (const item of formatted) {
      if (!item || typeof item !== 'object') continue;
      const row = item as Record<string, unknown>;
      const year = yearFromCachedValue(row.year);
      if (year == null) continue;
      const rule = String(row.rule || row.category || '').trim();
      const category = FORMATTED_RULE_TO_CATEGORY[rule] || rule;
      const tierRaw = row.publicNotificationTier ?? row.public_notification_tier;
      const tier = tierRaw == null || tierRaw === '' ? null : Number(tierRaw);
      fromFormatted.push({
        year,
        category,
        isOfficial: true,
        id: String(row.id || row.violation_id || '').trim() || undefined,
        status: String(row.status || ''),
        beginIso: typeof row.beginIso === 'string' && row.beginIso.length >= 8
          ? row.beginIso.slice(0, 10)
          : `${year}-01-01`,
        publicNotificationTier: Number.isFinite(tier) ? tier : null,
      });
    }
    if (fromFormatted.length) return fromFormatted;
  }
  return undefined;
}

/** Recompute grade/sub-scores with current scoring so stale cached A-range bodies cannot render. */
export function refreshZipReportScore(
  body: Record<string, unknown>,
  zip: string,
): Record<string, unknown> {
  const hydrated = hydrateCachedZipReport(body);
  const pwsid = typeof hydrated.pwsid === 'string' ? hydrated.pwsid : '';
  if (!pwsid) {
    const next = { ...hydrated };
    delete next.rawViolations;
    return next;
  }
  const contaminants = replaceLeadWithLcrNinetieth(
    Array.isArray(hydrated.contaminants) ? (hydrated.contaminants as ContaminantRow[]) : [],
    pwsid,
  );
  const coverage = hydrated.violationCoverage;
  const openViolations =
    coverage === 'unavailable'
      ? null
      : typeof hydrated.openViolations === 'number'
        ? hydrated.openViolations
        : 0;
  const violationRecords = coverage === 'unavailable' ? undefined : violationRecordsFromCachedReport(body);
  const safety = computeZipWaterScore({
    pwsid,
    zip,
    contaminants,
    openViolations,
    violationRecords,
  });
  const priorLabel = typeof hydrated.scoreLabel === 'string' ? hydrated.scoreLabel : '';
  const cachedNote = coverage === 'cached' && !/\(using last successful EPA records\)/.test(priorLabel);
  const next: Record<string, unknown> = {
    ...hydrated,
    contaminants,
    score: safety.score,
    grade: safety.grade,
    scoreColor: safety.scoreColor,
    scoreLabel: cachedNote ? `${safety.label} (using last successful EPA records)` : safety.label,
    health: safety.health,
    compliance: safety.compliance,
    cosmetic: safety.cosmetic,
    sourceLine: safety.sourceLine,
    sampleYearRange: safety.sampleYearRange,
    lslSummary: safety.lslSummary,
    lslHighShare: safety.lslHighShare,
    confidence: safety.confidence,
    alerts: safety.alerts,
    notes: safety.notes,
    modelVersion: safety.modelVersion,
  };
  delete next.rawViolations;
  return next;
}

/** No empirical comparison population is available; do not invent a percentile. */
export function nationalPercentileFromSafetyScore(_score: number): null { return null; }
