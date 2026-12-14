import type { GradeResult } from '@/lib/grade-model';
import {
  ACUTE_BACTERIA_WARNING,
  ACUTE_BOIL_WATER_WARNING,
  ACUTE_NITRATE_INFANT_WARNING,
  formatOverEpaLimitVerdict,
  joinContaminantNames,
  LIFETIME_EXPOSURE_LINE,
  LIMITED_DATA_TAG,
  mentionsPfoaPfosLimit,
  PFOA_PFOS_LIMIT_EFFECTIVE_LINE,
  PUBLIC_WATER_CEILING_REASON,
  VERDICT_MEETS_EPA_LIMITS,
  VERDICT_OPEN_HEALTH_VIOLATION,
} from '@/lib/grade-copy';
import {
  filterSignalsFromText,
  recommendHomeFilter,
  type UtilityFilterRecommendation,
} from '@/lib/utility-filter-recommendation';
import { displayAnalyteName } from '@/lib/health-analyte';

export type GradeExplanation = {
  verdict: string;
  topReasons: string[];
  lifetimeLine: string;
  pfoaPfosLimitNote: string | null;
  acuteWarnings: string[];
  limitedData: boolean;
  limitedDataTag: string | null;
  filterRecommendation: UtilityFilterRecommendation;
};

const MCL_CAP_RE = /EPA MCL exceeded for (.+?)(?:\s*\(|$)/i;
const LEAD_CAP_RE = /lead 90th percentile/i;
const PFAS_CAP_RE = /PFAS over a 2024|PFOA or PFOS average at or above/i;
const NEAR_LIMIT_CAP_RE = /is close to the/i;
const OPEN_HEALTH_RE = /Open health-based violation/i;
const SERIOUS_RE = /Serious Violator/i;
const BOIL_RE = /boil-water|do-not-drink/i;
const BACTERIA_RE = /coliform|e\.?\s*coli|bacteri/i;
const DBP_RE = /tthm|haa5|byproduct|trihalomethane|haloacetic/i;
const CHLORINE_RE = /chlorine|chloramine|disinfectant/i;
const NEAR_LIMIT_RE = /near limit|vs MCL|above MCL/i;

function capReasonNames(reason: string): string[] {
  const m = reason.match(MCL_CAP_RE);
  if (!m?.[1]) return [];
  return m[1]
    .split(/, | and /i)
    .map((part) => displayAnalyteName(part.replace(/\(.*$/, '').trim()))
    .filter(Boolean);
}

function countFromLabel(label: string, word: string): number | null {
  const m = label.match(new RegExp(`(\\d+)\\s+${word}`, 'i'));
  if (m) return Number(m[1]);
  if (new RegExp(word, 'i').test(label) && !/no epa/i.test(label)) return 1;
  return null;
}

function uniquePush(list: string[], item: string | null | undefined): void {
  const text = (item ?? '').trim();
  if (!text) return;
  if (list.some((row) => row.toLowerCase() === text.toLowerCase())) return;
  list.push(text);
}

export function isLimitedDataGrade(result: Pick<GradeResult, 'confidence' | 'missingCore' | 'grade'>): boolean {
  if (result.grade === '—') return true;
  if ((result.missingCore ?? []).length > 0) return true;
  return result.confidence === 'Low';
}

function pfasNamesFromAlerts(result: Pick<GradeResult, 'alerts'>): string[] {
  const names: string[] = [];
  for (const alert of result.alerts ?? []) {
    if (/\bPFOA\s+[\d.]+/i.test(alert.text)) uniquePush(names, 'PFOA');
    if (/\bPFOS\s+[\d.]+/i.test(alert.text)) uniquePush(names, 'PFOS');
  }
  return names;
}

export function epaLimitNamesFromGrade(result: Pick<GradeResult, 'caps' | 'alerts' | 'label'>): string[] {
  const names: string[] = [];
  for (const cap of result.caps ?? []) {
    if (LEAD_CAP_RE.test(cap.reason) && /over the .* action level/i.test(cap.reason)) {
      uniquePush(names, 'lead');
    }
    for (const n of capReasonNames(cap.reason)) uniquePush(names, n);
  }
  for (const n of pfasNamesFromAlerts(result)) uniquePush(names, n);
  if (!names.some((n) => /pfoa|pfos|pfas/i.test(n))) {
    const capBlob = (result.caps ?? []).map((c) => c.reason).join(' ');
    if (PFAS_CAP_RE.test(capBlob)) uniquePush(names, 'PFAS');
  }
  for (const alert of result.alerts ?? []) {
    if (/Lead action level exceeded/i.test(alert.text)) uniquePush(names, 'lead');
  }
  if (/above MCL/i.test(result.label ?? '')) {
    uniquePush(names, result.label.replace(/ above MCL/i, '').trim());
  }
  return names;
}

function hasOpenHealthBasedRecord(result: Pick<GradeResult, 'caps' | 'alerts'>): boolean {
  const blob = `${(result.caps ?? []).map((c) => c.reason).join(' ')} ${(result.alerts ?? []).map((a) => a.text).join(' ')}`;
  return OPEN_HEALTH_RE.test(blob) || /unresolved health-based violation/i.test(blob);
}

function pickVerdict(result: Pick<GradeResult, 'caps' | 'alerts' | 'label'>, limitNames: string[]): string {
  if (limitNames.length) return formatOverEpaLimitVerdict(limitNames);
  if (hasOpenHealthBasedRecord(result)) return VERDICT_OPEN_HEALTH_VIOLATION;
  return VERDICT_MEETS_EPA_LIMITS;
}

export type NitrateWarningInput = {
  name: string;
  value?: number | null;
  level?: number | null;
  unit?: string | null;
};

function nitrateAmount(row: NitrateWarningInput): number | null {
  const n = row.value ?? row.level;
  if (n == null || !Number.isFinite(n)) return null;
  const unit = (row.unit ?? '').toLowerCase();
  if (unit === 'ppb' || unit === 'ug/l' || unit === 'µg/l') return n / 1000;
  return n;
}

function nitrateWarning(
  result: GradeResult,
  contaminants?: NitrateWarningInput[],
): string | null {
  for (const row of contaminants ?? []) {
    if (!/nitrate/i.test(row.name)) continue;
    const amount = nitrateAmount(row);
    if (amount != null && amount > 10) return ACUTE_NITRATE_INFANT_WARNING;
  }
  const blob = [
    result.label,
    result.factors?.A?.label,
    result.notes?.join(' ') ?? '',
    (result.alerts ?? []).map((a) => a.text).join(' '),
    (result.caps ?? []).map((c) => c.reason).join(' '),
  ].join(' ');
  if (!/nitrate/i.test(blob)) return null;
  if (/above mcl|mcl exceeded|over the epa limit|over 10/i.test(blob)) {
    return ACUTE_NITRATE_INFANT_WARNING;
  }
  const m = blob.match(/nitrate[^\d]{0,40}(\d+(?:\.\d+)?)/i);
  if (m && Number(m[1]) > 10) return ACUTE_NITRATE_INFANT_WARNING;
  return null;
}

function buildTopReasons(result: GradeResult, limitNames: string[]): string[] {
  const reasons: string[] = [];
  const healthLabel = result.compliance?.label ?? result.factors.E.label;
  const healthCount = countFromLabel(healthLabel, 'health-based violation');
  if (healthCount && healthCount > 0) {
    uniquePush(
      reasons,
      healthCount === 1
        ? 'One health-based violation in the last 5 years'
        : `${healthCount} health-based violations in the last 5 years`,
    );
  } else if (OPEN_HEALTH_RE.test(result.caps?.map((c) => c.reason).join(' ') ?? '')) {
    uniquePush(reasons, 'An unresolved health-based violation is on the EPA record');
  }

  const leadOver = result.caps?.some((c) => LEAD_CAP_RE.test(c.reason) && /over the .* action level/i.test(c.reason));
  const leadNear = result.caps?.some((c) => LEAD_CAP_RE.test(c.reason) && NEAR_LIMIT_CAP_RE.test(c.reason));
  if (limitNames.includes('lead') || leadOver) {
    uniquePush(reasons, 'Lead 90th percentile over the 15 ppb action level');
  } else if (leadNear) {
    uniquePush(reasons, 'Lead 90th percentile close to the 15 ppb action level');
  }
  const pfasHits = limitNames.filter((n) => /pfoa|pfos|pfas/i.test(n));
  if (pfasHits.length === 1 && /^pfas$/i.test(pfasHits[0]!)) {
    uniquePush(reasons, 'PFOA or PFOS over 4 ppt in testing');
  } else if (pfasHits.length === 1) {
    uniquePush(reasons, `${pfasHits[0]} over 4 ppt in testing`);
  } else if (pfasHits.length > 1) {
    uniquePush(reasons, `${joinContaminantNames(pfasHits)} over 4 ppt in testing`);
  } else {
    const pfasNear = (result.caps ?? []).filter((c) => /PFOA|PFOS/i.test(c.reason) && NEAR_LIMIT_CAP_RE.test(c.reason));
    if (pfasNear.length === 1) {
      uniquePush(reasons, pfasNear[0]!.reason);
    } else if (pfasNear.length > 1) {
      uniquePush(reasons, 'PFOA or PFOS close to the 4 ppt EPA limit');
    }
  }

  const aLabel = result.factors.A.label || '';
  if (DBP_RE.test(aLabel) && NEAR_LIMIT_RE.test(aLabel)) {
    uniquePush(reasons, 'Chlorine disinfection byproducts near the EPA limit');
  } else if (DBP_RE.test(aLabel)) {
    uniquePush(reasons, 'Chlorine disinfection byproducts in the treated water');
  } else if (/above MCL/i.test(aLabel)) {
    uniquePush(reasons, `${aLabel.replace(/above MCL/i, 'over the EPA limit').trim()}`);
  } else if (aLabel && !/no scored|not tested/i.test(aLabel) && result.factors.A.points) {
    uniquePush(reasons, `${aLabel} compared with the EPA health goal`);
  }
  const aNear = (result.caps ?? []).find((c) =>
    NEAR_LIMIT_CAP_RE.test(c.reason) && !/PFOA|PFOS|Lead 90th/i.test(c.reason)
  );
  if (aNear) uniquePush(reasons, aNear.reason);

  if (result.factors.B.points && /health-goal/i.test(result.factors.B.label)) {
    uniquePush(reasons, 'Contaminants detected above EPA health goals (MCLGs), even when they are under the legal limit');
  }

  const otherLabel = result.factors.F.label || '';
  if (/monitoring\/reporting violation/i.test(otherLabel) && !/no epa/i.test(otherLabel)) {
    uniquePush(reasons, 'Monitoring or reporting violations on the EPA record (these count less than health-based ones)');
  }

  if (SERIOUS_RE.test(result.caps?.map((c) => c.reason).join(' ') ?? '')) {
    uniquePush(reasons, 'EPA lists this system as a Serious Violator');
  }

  if (isLimitedDataGrade(result)) {
    uniquePush(reasons, 'Coverage is thin, so missing results are marked Not tested, not clean');
  }

  if (CHLORINE_RE.test(`${result.label} ${result.notes?.join(' ') ?? ''}`)) {
    uniquePush(reasons, 'Treated public water keeps a chlorine or chloramine residual on purpose');
  }

  uniquePush(reasons, PUBLIC_WATER_CEILING_REASON);
  uniquePush(reasons, 'Water can pick up sediment or rust in pipes between the plant and your tap');

  return reasons.slice(0, 4);
}

function acuteWarnings(result: GradeResult, contaminants?: NitrateWarningInput[]): string[] {
  const out: string[] = [];
  const capBlob = (result.caps ?? []).map((c) => c.reason).join(' ');
  const alertBlob = (result.alerts ?? []).map((a) => a.text).join(' ');
  const blob = `${capBlob} ${alertBlob} ${result.notes?.join(' ') ?? ''}`;
  if (BOIL_RE.test(blob)) uniquePush(out, ACUTE_BOIL_WATER_WARNING);
  else if (BACTERIA_RE.test(blob)) uniquePush(out, ACUTE_BACTERIA_WARNING);
  const nitrate = nitrateWarning(result, contaminants);
  if (nitrate) uniquePush(out, nitrate);
  return out;
}

export function explainGrade(
  result: GradeResult,
  opts?: { hardnessMgL?: number; contaminantNames?: string[]; contaminants?: NitrateWarningInput[] },
): GradeExplanation {
  const limitNames = epaLimitNamesFromGrade(result);
  const verdict = pickVerdict(result, limitNames);
  const topReasons = buildTopReasons(result, limitNames);
  const limitedData = isLimitedDataGrade(result);
  const labels = [
    result.label,
    result.factors.A.label,
    result.factors.B.label,
    result.factors.C.label,
    result.factors.D.label,
    result.factors.E.label,
    result.factors.F.label,
    ...(result.caps ?? []).map((c) => c.reason),
    ...(result.alerts ?? []).map((a) => a.text),
  ];
  const filterRecommendation = recommendHomeFilter(
    filterSignalsFromText({
      labels,
      contaminantNames: opts?.contaminantNames,
      hardnessMgL: opts?.hardnessMgL,
    }),
  );
  const pfoaTexts = [
    verdict,
    ...topReasons,
    ...(result.alerts ?? []).map((a) => a.text),
    ...(result.caps ?? []).map((c) => c.reason),
  ];
  return {
    verdict,
    topReasons,
    lifetimeLine: LIFETIME_EXPOSURE_LINE,
    pfoaPfosLimitNote: mentionsPfoaPfosLimit(...pfoaTexts) ? PFOA_PFOS_LIMIT_EFFECTIVE_LINE : null,
    acuteWarnings: acuteWarnings(result, opts?.contaminants),
    limitedData,
    limitedDataTag: limitedData ? LIMITED_DATA_TAG : null,
    filterRecommendation,
  };
}
