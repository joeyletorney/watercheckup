import type { GradeResult } from '@/lib/grade-model';
import {
  ACUTE_BACTERIA_WARNING,
  ACUTE_BOIL_WATER_WARNING,
  ACUTE_NITRATE_INFANT_WARNING,
  formatOverEpaLimitVerdict,
  LIFETIME_EXPOSURE_LINE,
  LIMITED_DATA_TAG,
  PUBLIC_WATER_CEILING_REASON,
  VERDICT_MEETS_EPA_LIMITS,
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
  acuteWarnings: string[];
  limitedData: boolean;
  limitedDataTag: string | null;
  filterRecommendation: UtilityFilterRecommendation;
};

const MCL_CAP_RE = /EPA MCL exceeded for (.+?)(?:\s*\(|$)/i;
const LEAD_CAP_RE = /lead 90th percentile/i;
const PFAS_CAP_RE = /PFAS at or above|PFOA or PFOS/i;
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

export function epaLimitNamesFromGrade(result: Pick<GradeResult, 'caps' | 'alerts' | 'label'>): string[] {
  const names: string[] = [];
  for (const cap of result.caps ?? []) {
    if (LEAD_CAP_RE.test(cap.reason) && /over the .* action level/i.test(cap.reason)) {
      uniquePush(names, 'lead');
    }
    if (PFAS_CAP_RE.test(cap.reason)) {
      if (/PFOA/i.test(cap.reason)) uniquePush(names, 'PFOA');
      if (/PFOS/i.test(cap.reason)) uniquePush(names, 'PFOS');
      if (!/PFOA|PFOS/i.test(cap.reason)) uniquePush(names, 'PFAS');
    }
    for (const n of capReasonNames(cap.reason)) uniquePush(names, n);
  }
  for (const alert of result.alerts ?? []) {
    if (/Lead action level exceeded/i.test(alert.text)) uniquePush(names, 'lead');
    const pfas = alert.text.match(/PFOA\s+[\d.]+|PFOS\s+[\d.]+/gi) ?? [];
    for (const hit of pfas) uniquePush(names, hit.split(/\s+/)[0]);
  }
  if (/above MCL/i.test(result.label ?? '')) {
    uniquePush(names, result.label.replace(/ above MCL/i, '').trim());
  }
  return names;
}

function nitrateWarning(result: GradeResult): string | null {
  const blob = `${result.label} ${result.notes?.join(' ') ?? ''} ${result.alerts?.map((a) => a.text).join(' ') ?? ''}`;
  if (!/nitrate/i.test(blob)) return null;
  if (/nitrate[^\d]{0,40}(1[1-9]|[2-9]\d)/i.test(blob) || /over 10/i.test(blob)) {
    return ACUTE_NITRATE_INFANT_WARNING;
  }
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

  if (limitNames.includes('lead') || result.caps?.some((c) => LEAD_CAP_RE.test(c.reason))) {
    uniquePush(reasons, 'Lead 90th percentile over the 15 ppb action level');
  }
  if (limitNames.some((n) => /pfoa|pfos|pfas/i.test(n))) {
    uniquePush(reasons, 'PFOA or PFOS over 4 ppt in testing');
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

function acuteWarnings(result: GradeResult): string[] {
  const out: string[] = [];
  const capBlob = (result.caps ?? []).map((c) => c.reason).join(' ');
  const alertBlob = (result.alerts ?? []).map((a) => a.text).join(' ');
  const blob = `${capBlob} ${alertBlob} ${result.notes?.join(' ') ?? ''}`;
  if (BOIL_RE.test(blob)) uniquePush(out, ACUTE_BOIL_WATER_WARNING);
  else if (BACTERIA_RE.test(blob)) uniquePush(out, ACUTE_BACTERIA_WARNING);
  const nitrate = nitrateWarning(result);
  if (nitrate) uniquePush(out, nitrate);
  return out;
}

export function explainGrade(
  result: GradeResult,
  opts?: { hardnessMgL?: number; contaminantNames?: string[] },
): GradeExplanation {
  const limitNames = epaLimitNamesFromGrade(result);
  const verdict = limitNames.length ? formatOverEpaLimitVerdict(limitNames) : VERDICT_MEETS_EPA_LIMITS;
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
  return {
    verdict,
    topReasons: buildTopReasons(result, limitNames),
    lifetimeLine: LIFETIME_EXPOSURE_LINE,
    acuteWarnings: acuteWarnings(result),
    limitedData,
    limitedDataTag: limitedData ? LIMITED_DATA_TAG : null,
    filterRecommendation,
  };
}
