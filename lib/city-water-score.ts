import { applyEpaLimitGradeCap } from './epa-limit-grade-cap';
import type { ContaminantRow } from './water-contaminants';
import {
  applyPublicWaterGradeCeiling,
  capPublicWaterScore,
  gradeIsBetterThan,
  PUBLIC_WATER_GRADE_CEILING,
  PUBLIC_WATER_GRADE_CEILING_LABEL,
  PUBLIC_WATER_SCORE_CEILING,
  score88ToLetterGrade,
} from './water-grade';
import {
  collectDetections,
  combineSubScores,
  computeComplianceSubScore,
  computeCosmeticSubScore,
  computeHealthSubScore,
  findPfas2024Exceedances,
  formatSourceLine,
  PFAS_2024_CAP_LABEL,
  PFAS_2024_CAP_SCORE,
  sourcesFromDetections,
  type SubScore,
  type ViolationRecord,
} from './health-weighted-grade';
import { getLslInventory } from './lsl-inventory';
import { getEnvirofactsViolationCount } from './epa-violation-counts';

/** UCMR5-shaped PFAS snapshot used for city score + SEO */
export type CityPfasSnapshot = import('./pfas-monitoring').MonitoringSnapshot | null;

/** Optional CCR fields — scored when present; missing fields are Not tested, not clean. */
export type ScoreWaterProfile = {
  hardness?: number;
  arsenicPpb?: number;
  radiumPciL?: number;
  nitrate?: number;
  fluoride?: number;
  treatment?: string;
};

export type WaterScoreResult = {
  score: number;
  /** Pre-ceiling numeric score used as a ranking tiebreaker. */
  rankingScore: number;
  grade: string;
  gradeColor: string;
  label: string;
  scoreColor: string;
  health: SubScore;
  compliance: SubScore;
  cosmetic: SubScore;
  sourceLine: string;
  sampleYearRange: string;
  lslSummary: string;
  lslHighShare: boolean;
};

const EMPTY_SUB: SubScore = { score: null, grade: '—', label: 'Not tested', status: 'not-tested' };

function presentationFromGrade(grade: string): Pick<WaterScoreResult, 'gradeColor' | 'scoreColor'> {
  if (grade === '—' ) return { gradeColor: '#94a3b8', scoreColor: '#94a3b8' };
  if (grade.startsWith('B')) return { gradeColor: '#86efac', scoreColor: '#86efac' };
  if (grade.startsWith('C')) return { gradeColor: '#f59e0b', scoreColor: '#f59e0b' };
  if (grade.startsWith('D')) return { gradeColor: '#f97316', scoreColor: '#f97316' };
  return { gradeColor: '#ef4444', scoreColor: '#ef4444' };
}

function letterSub(sub: SubScore): SubScore {
  if (sub.status !== 'scored' || sub.score == null) return sub;
  const score = Math.max(0, Math.min(88, Math.round(sub.score)));
  const grade = applyPublicWaterGradeCeiling(score88ToLetterGrade(score));
  return { ...sub, score, grade };
}

function incompleteResult(label = 'Monitoring coverage incomplete'): WaterScoreResult {
  return {
    score: 0,
    rankingScore: 0,
    grade: '—',
    gradeColor: '#94a3b8',
    label,
    scoreColor: '#94a3b8',
    health: EMPTY_SUB,
    compliance: EMPTY_SUB,
    cosmetic: EMPTY_SUB,
    sourceLine: '',
    sampleYearRange: '',
    lslSummary: 'Not reported',
    lslHighShare: false,
  };
}

export function waterScoreResult(score: number, label?: string): WaterScoreResult {
  const raw = Math.max(0, Math.round(score));
  const clamped = capPublicWaterScore(raw);
  const grade = score88ToLetterGrade(clamped);
  const colors = presentationFromGrade(grade);
  const text = label
    ?? (grade === PUBLIC_WATER_GRADE_CEILING ? PUBLIC_WATER_GRADE_CEILING_LABEL : undefined)
    ?? (grade.startsWith('B') ? 'Fair' : grade.startsWith('C') ? 'Concerning' : grade.startsWith('D') ? 'Poor' : 'High Risk');
  return {
    score: clamped,
    rankingScore: raw,
    grade,
    ...colors,
    label: text,
    health: EMPTY_SUB,
    compliance: EMPTY_SUB,
    cosmetic: EMPTY_SUB,
    sourceLine: '',
    sampleYearRange: '',
    lslSummary: 'Not reported',
    lslHighShare: false,
  };
}

/** Concern badge aligned to numeric score (not editorial urgency field). */
export function concernLevelFromScore(score: number): 'high' | 'medium' | 'low' {
  if (score < 45) return 'high';
  if (score < 77) return 'medium';
  return 'low';
}

export type ComputeWaterScoreOptions = {
  /** Official open SDWIS records; historical PFAS peaks are a separate signal. */
  sdwaViolationCount?: number;
  violationRecords?: ViolationRecord[];
  waterProfile?: ScoreWaterProfile;
  /** Used to look up LCR 90th-percentile lead/copper and packaged CCR rows. */
  pwsid?: string;
  contaminants?: ContaminantRow[];
};

export type CityScoreInput = {
  urgency: 'high' | 'medium' | 'low';
  issues: string[];
  waterProfile?: ScoreWaterProfile;
  pwsid?: string;
};

/** Convenience wrapper when full city record is available */
export function computeCityWaterScore(
  city: CityScoreInput,
  pfasData: CityPfasSnapshot,
  opts?: Omit<ComputeWaterScoreOptions, 'waterProfile'>
): WaterScoreResult {
  const pwsid = opts?.pwsid ?? city.pwsid;
  const overlayCount = opts?.sdwaViolationCount == null && pwsid
    ? getEnvirofactsViolationCount(pwsid)
    : null;
  return computeWaterScore(city.urgency, city.issues, pfasData, {
    ...opts,
    waterProfile: city.waterProfile,
    pwsid,
    sdwaViolationCount: opts?.sdwaViolationCount ?? overlayCount ?? undefined,
  });
}

function applyPfas2024Cap(result: WaterScoreResult, names: string[]): WaterScoreResult {
  if (!names.length || result.grade === '—') return result;
  if (result.grade.startsWith('B') || result.score > PFAS_2024_CAP_SCORE) {
    return {
      ...result,
      score: PFAS_2024_CAP_SCORE,
      grade: 'C',
      gradeColor: '#f59e0b',
      label: PFAS_2024_CAP_LABEL,
      scoreColor: '#f59e0b',
    };
  }
  return { ...result, label: PFAS_2024_CAP_LABEL };
}

function applyCeilingLabel(result: WaterScoreResult): WaterScoreResult {
  if (result.grade === '—') return result;
  const score = capPublicWaterScore(result.score);
  const grade = applyPublicWaterGradeCeiling(score88ToLetterGrade(score));
  const atCeiling = grade === PUBLIC_WATER_GRADE_CEILING;
  const label = atCeiling && (!result.label || /excellent|good|fair|no health/i.test(result.label))
    ? PUBLIC_WATER_GRADE_CEILING_LABEL
    : result.label;
  return {
    ...result,
    score: Math.round(score),
    rankingScore: result.rankingScore ?? Math.round(result.score),
    grade,
    label,
    ...presentationFromGrade(grade),
  };
}

/** Overall letter/score may never outrank the Health sub-score. */
function capOverallToHealth(result: WaterScoreResult): WaterScoreResult {
  if (result.grade === '—' || result.health.status !== 'scored' || result.health.score == null) {
    return result;
  }
  const healthScore = Math.max(0, Math.round(result.health.score));
  const healthGrade = result.health.grade || score88ToLetterGrade(healthScore);
  const scoreBetter = result.score > healthScore;
  const letterBetter = gradeIsBetterThan(result.grade, healthGrade);
  if (!scoreBetter && !letterBetter) return result;
  const score = capPublicWaterScore(healthScore);
  const grade = applyPublicWaterGradeCeiling(healthGrade);
  return {
    ...result,
    score,
    rankingScore: Math.min(result.rankingScore ?? score, healthScore),
    grade,
    ...presentationFromGrade(grade),
  };
}

/**
 * Water Safety Score: 0 (worst) → 79 (best displayed — B+ ceiling).
 *
 * Weights: Health 80%, Compliance 18%, Cosmetic 2%. Untested layers are
 * excluded and remaining weights are renormalized. Aesthetic analytes never
 * lower the health layer. Missing PFAS/UCMR5 is "Not tested", not clean.
 */
export function computeWaterScore(
  _urgency: 'high' | 'medium' | 'low',
  _issues: string[],
  pfasData: CityPfasSnapshot,
  opts?: ComputeWaterScoreOptions
): WaterScoreResult {
  const pwsid = opts?.pwsid?.trim();
  const pfasTested = pfasData != null;
  const detections = collectDetections({
    pwsid,
    contaminants: opts?.contaminants,
    pfas: pfasData ?? undefined,
    waterProfile: opts?.waterProfile,
  });
  const healthDetections = detections.filter((d) => d.cls === 'health');
  const otherHealthTested = healthDetections.some((d) => d.source !== 'ucmr5-peak')
    || (opts?.contaminants?.some((c) => c.level != null && c.level > 0) ?? false);

  const healthRaw = computeHealthSubScore(detections, {
    pfasTested,
    otherHealthTested,
  });
  const complianceRaw = computeComplianceSubScore(
    opts?.violationRecords,
    opts?.sdwaViolationCount,
  );
  const cosmeticRaw = computeCosmeticSubScore(detections);
  const health = letterSub(healthRaw);
  const compliance = letterSub(complianceRaw);
  const cosmetic = letterSub(cosmeticRaw);

  const anyScored = [healthRaw, complianceRaw, cosmeticRaw].some((s) => s.status === 'scored');
  if (!pfasTested && !anyScored) {
    return incompleteResult();
  }

  const combined = combineSubScores(healthRaw, complianceRaw, cosmeticRaw);
  const { sources, years } = sourcesFromDetections(detections, {
    pfasTested,
    hadCcr: detections.some((d) => d.source === 'ccr-average' || d.source === 'profile'),
    hadLcr: detections.some((d) => d.source === 'lcr-90th'),
    hadSdwis: detections.some((d) => d.source === 'sdwis-sample') || (opts?.sdwaViolationCount != null),
  });
  const { sourceLine, sampleYearRange } = formatSourceLine({ sources, years });
  const lsl = getLslInventory(pwsid);
  const driver = health.status === 'scored' ? health.label : null;

  let result: WaterScoreResult = {
    ...waterScoreResult(combined.score, driver ?? undefined),
    health,
    compliance,
    cosmetic,
    sourceLine,
    sampleYearRange,
    lslSummary: lsl.summary,
    lslHighShare: lsl.highShare,
  };

  result = applyEpaLimitGradeCap(result, {
    pwsid,
    contaminants: opts?.contaminants,
  });
  result = applyPfas2024Cap(result, findPfas2024Exceedances(detections));
  result = capOverallToHealth(result);
  const rawRanking = Math.round(combined.score);
  const rankingScore = result.score < PUBLIC_WATER_SCORE_CEILING
    ? result.score
    : Math.max(rawRanking, result.rankingScore ?? result.score);
  result = {
    ...result,
    rankingScore,
    health,
    compliance,
    cosmetic,
    sourceLine,
    sampleYearRange,
    lslSummary: lsl.summary,
    lslHighShare: lsl.highShare,
  };
  result = applyCeilingLabel(result);
  result = {
    ...result,
    health,
    compliance,
    cosmetic,
    sourceLine,
    sampleYearRange,
    lslSummary: lsl.summary,
    lslHighShare: lsl.highShare,
  };
  return result;
}

/** Public water system pages: city score + live SDWIS violation count */
export function computeUtilityWaterScore(
  sdwaViolationCount: number,
  issues: string[],
  pfasData: CityPfasSnapshot,
  waterProfile?: ScoreWaterProfile,
  pwsid?: string,
): WaterScoreResult {
  return computeWaterScore('low', issues, pfasData, { sdwaViolationCount, waterProfile, pwsid });
}

/** Short SERP hook — teases the key finding without duplicating the full title */
export function getCityKeyFinding(
  urgency: 'high' | 'medium' | 'low',
  issues: string[],
  pfasData: CityPfasSnapshot
): string {
  if (pfasData?.violations && pfasData.violations > 0) return 'Historical PFAS Peak Above Benchmark';
  if (pfasData?.compounds?.length) {
    return 'PFAS Detected';
  }

  const top = issues[0] ?? '';
  if (/lead/i.test(top)) return 'Lead Pipe Risk';
  if (/chromium/i.test(top)) return 'Chromium-6 Flagged';
  if (/PFAS|pfas/i.test(top)) return 'PFAS Concern';
  if (/nitrate/i.test(top)) return 'Nitrates Flagged';
  if (/THM|byproduct|DBP/i.test(top)) return 'Disinfection Byproducts';
  if (/hard/i.test(top)) return 'Very Hard Water';
  if (urgency === 'high') return 'Multiple Contaminants Flagged';
  if (urgency === 'medium') return 'Contaminants Above Guidelines';
  return 'EPA Report Available';
}

/** Appends (grade · score) to priority titles when room allows — visible in SERPs on page 2–3. */
export function formatPrioritySeoTitle(title: string, grade: string, score?: number): string {
  if (grade === '—') return title;
  if (/grade\s*[A-F]/i.test(title) || /\d+\/88/.test(title)) return title;
  const suffix = score != null ? ` (${grade} · ${score}/88)` : ` (${grade})`;
  if (title.length + suffix.length <= 62) return title + suffix;
  const trimmed = title.slice(0, Math.max(20, 62 - suffix.length)).trim();
  return trimmed + suffix;
}

/** SERP description: grade + score upfront, free/no-signup CTA when missing */
export function formatPrioritySeoDescription(
  description: string,
  grade: string,
  score?: number
): string {
  if (grade === '—') return 'Historical monitoring coverage is incomplete. Confirm the supplier and current utility report; missing records do not establish nondetection.';
  const cleaned = description.replace(/^[A-F][+-]?\s+grade:\s*/i, '').trim();
  const scoreBit = score != null ? ` (${grade} · ${score}/88)` : ` (${grade})`;
  const freeBit = /no signup|free report|free ·/i.test(cleaned) ? '' : ' Free EPA report · no signup.';
  return `${cleaned}${scoreBit}${freeBit}`;
}
