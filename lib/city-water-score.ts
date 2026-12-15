import type { ContaminantRow } from './water-contaminants';
import {
  applyPublicWaterGradeCeiling,
  capPublicWaterScore,
  formatPublicScore,
  NOT_ENOUGH_EPA_DATA_LABEL,
  PUBLIC_WATER_GRADE_CEILING,
  PUBLIC_WATER_GRADE_CEILING_LABEL,
  score88ToLetterGrade,
} from './water-grade';
import {
  PFAS_2024_CAP_LABEL,
  type SubScore,
  type ViolationRecord,
} from './health-weighted-grade';
import { getLslInventory } from './lsl-inventory';
import { getUniqueViolationSummary } from './sdwis-unique-violations';
import {
  computeGrade,
  computeGradeFromRows,
} from './compute-grade';
import type { GradeResult } from './grade-model';
import { rateTasteAndHardness, type TasteHardnessRating } from './taste-hardness';
import { GRADE_MODEL_VERSION } from './grade-model-version';
import { applyEpaLimitGradeCap } from './epa-limit-grade-cap';
import { explainGrade, type GradeExplanation } from './grade-explanation';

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
  /** Null when the system has no letter grade (not enough recent EPA data). */
  score: number | null;
  /** Pre-ceiling numeric score used as a ranking tiebreaker. Null when ungraded. */
  rankingScore: number | null;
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
  confidence?: GradeResult['confidence'];
  alerts?: GradeResult['alerts'];
  notes?: string[];
  caps?: GradeResult['caps'];
  factors?: GradeResult['factors'];
  modelVersion?: string;
  unclampedGrade?: string;
  tasteHardness?: TasteHardnessRating;
  verdict?: string;
  topReasons?: string[];
  lifetimeLine?: string;
  pfoaPfosLimitNote?: string | null;
  acuteWarnings?: string[];
  limitedData?: boolean;
  limitedDataTag?: string | null;
  filterRecommendation?: GradeExplanation['filterRecommendation'];
};

const EMPTY_SUB: SubScore = { score: null, grade: '—', label: 'Not tested', status: 'not-tested' };

function presentationFromGrade(grade: string): Pick<WaterScoreResult, 'gradeColor' | 'scoreColor'> {
  if (grade === '—' ) return { gradeColor: '#94a3b8', scoreColor: '#94a3b8' };
  if (grade.startsWith('B')) return { gradeColor: '#86efac', scoreColor: '#86efac' };
  if (grade.startsWith('C')) return { gradeColor: '#f59e0b', scoreColor: '#f59e0b' };
  if (grade.startsWith('D')) return { gradeColor: '#f97316', scoreColor: '#f97316' };
  return { gradeColor: '#ef4444', scoreColor: '#ef4444' };
}

function incompleteResult(label = NOT_ENOUGH_EPA_DATA_LABEL): WaterScoreResult {
  return {
    score: null,
    rankingScore: null,
    grade: '—',
    gradeColor: '#94a3b8',
    label,
    scoreColor: '#94a3b8',
    health: EMPTY_SUB,
    compliance: EMPTY_SUB,
    cosmetic: { score: null, grade: '—', label: 'Rated separately', status: 'not-tested' },
    sourceLine: '',
    sampleYearRange: '',
    lslSummary: 'Not reported',
    lslHighShare: false,
    confidence: 'Low',
    modelVersion: GRADE_MODEL_VERSION,
  };
}

function subFrom(layer: GradeResult['health']): SubScore {
  return {
    score: layer.score,
    grade: layer.grade,
    label: layer.label,
    status: layer.status,
  };
}

function fromGrade(
  g: GradeResult,
  pwsid?: string,
  profile?: ScoreWaterProfile,
  contaminants?: ContaminantRow[],
): WaterScoreResult {
  const lsl = getLslInventory(pwsid);
  const tasteHardness = rateTasteAndHardness({ hardnessMgL: profile?.hardness });
  const explanation = explainGrade(g, {
    hardnessMgL: profile?.hardness,
    contaminantNames: contaminants?.map((row) => row.name),
    contaminants,
  });
  const base: WaterScoreResult = {
    score: g.score,
    rankingScore: g.rankingScore,
    grade: g.grade,
    gradeColor: g.gradeColor,
    label: g.label,
    scoreColor: g.scoreColor,
    health: subFrom(g.health),
    compliance: subFrom(g.compliance),
    cosmetic: {
      score: null,
      grade: '—',
      label: tasteHardness.label === 'Not rated' ? 'Rated separately' : tasteHardness.label,
      status: 'not-tested',
    },
    sourceLine: g.sourceLine,
    sampleYearRange: g.sampleYearRange,
    lslSummary: lsl.summary,
    lslHighShare: lsl.highShare,
    confidence: g.confidence,
    alerts: g.alerts,
    notes: g.notes,
    caps: g.caps,
    factors: g.factors,
    modelVersion: g.modelVersion,
    unclampedGrade: g.unclampedGrade,
    tasteHardness,
    verdict: explanation.verdict,
    topReasons: explanation.topReasons,
    lifetimeLine: explanation.lifetimeLine,
    pfoaPfosLimitNote: explanation.pfoaPfosLimitNote,
    acuteWarnings: explanation.acuteWarnings,
    limitedData: explanation.limitedData,
    limitedDataTag: explanation.limitedDataTag,
    filterRecommendation: explanation.filterRecommendation,
  };
  return applyEpaLimitGradeCap(base, { pwsid, contaminants });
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
    cosmetic: { score: null, grade: '—', label: 'Rated separately', status: 'not-tested' },
    sourceLine: '',
    sampleYearRange: '',
    lslSummary: 'Not reported',
    lslHighShare: false,
    modelVersion: GRADE_MODEL_VERSION,
  };
}

/** Concern badge aligned to numeric score (not editorial urgency field). */
export function concernLevelFromScore(score: number | null | undefined): 'high' | 'medium' | 'low' {
  if (score == null || !Number.isFinite(score)) return 'medium';
  if (score < 60) return 'high';
  if (score < 80) return 'medium';
  return 'low';
}

export type ComputeWaterScoreOptions = {
  /** Official open SDWIS records; historical PFAS peaks are a separate signal. */
  sdwaViolationCount?: number;
  violationRecords?: ViolationRecord[];
  liveViolations?: Array<Record<string, unknown>>;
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
  const uniqueCount = opts?.sdwaViolationCount == null && pwsid
    ? getUniqueViolationSummary(pwsid)?.count
    : null;
  return computeWaterScore(city.urgency, city.issues, pfasData, {
    ...opts,
    waterProfile: city.waterProfile,
    pwsid,
    sdwaViolationCount: opts?.sdwaViolationCount ?? uniqueCount ?? undefined,
  });
}

/**
 * The only public scoring entry. Every page that shows a grade must call this
 * (or computeCityWaterScore / computeUtilityWaterScore / computeZipWaterScore).
 *
 * Displayed scores start at 89 (B+) and never go higher. 70% what's in the
 * water (EPA health goals and legal limits, lead, PFAS) and 30% EPA-recorded
 * violations over 5 years. Taste and hardness are rated separately.
 */
export function computeWaterScore(
  _urgency: 'high' | 'medium' | 'low',
  _issues: string[],
  pfasData: CityPfasSnapshot,
  opts?: ComputeWaterScoreOptions
): WaterScoreResult {
  const pwsid = opts?.pwsid?.trim();
  if (pwsid) {
    return fromGrade(
      computeGrade(pwsid, {
        contaminants: opts?.contaminants,
        violationRecords: opts?.violationRecords,
        liveViolations: opts?.liveViolations,
        sdwaViolationCount: opts?.sdwaViolationCount,
      }),
      pwsid,
      opts?.waterProfile,
      opts?.contaminants,
    );
  }

  if (pfasData == null && !opts?.contaminants?.length && opts?.sdwaViolationCount == null && !opts?.violationRecords) {
    return incompleteResult();
  }

  const g = computeGradeFromRows({
    pwsid: 'UNIT',
    contaminants: opts?.contaminants,
    pfasSnapshot: pfasData ?? undefined,
    violationRecords: opts?.violationRecords,
    liveViolations: opts?.liveViolations,
    sdwaViolationCount: opts?.sdwaViolationCount,
    autoLoadPackaged: false,
  });
  return fromGrade(g, undefined, opts?.waterProfile, opts?.contaminants);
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

  // Editorial issue tags are not EPA UCMR5 detections. Skip PFAS wording here
  // when the snapshot lists no reportable PFAS (Colorado Springs and similar).
  const top = issues.find((issue) => !/pfas/i.test(issue)) ?? '';
  if (/lead/i.test(top)) return 'Lead Pipe Risk';
  if (/chromium/i.test(top)) return 'Chromium-6 Flagged';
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
  if (/grade\s*[A-F]/i.test(title) || /\d+\/(88|89|100)/.test(title)) return title;
  const shown = formatPublicScore(score, grade);
  const suffix = shown ? ` (${grade} · ${shown})` : ` (${grade})`;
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
  if (grade === '—') return `${NOT_ENOUGH_EPA_DATA_LABEL}. Confirm the supplier and current utility report; missing records do not establish nondetection.`;
  const cleaned = description.replace(/^[A-F][+-]?\s+grade:\s*/i, '').trim();
  const shown = formatPublicScore(score, grade);
  const scoreBit = shown ? ` (${grade} · ${shown})` : ` (${grade})`;
  const freeBit = /no signup|free report|free ·/i.test(cleaned) ? '' : ' Free EPA report · no signup.';
  return `${cleaned}${scoreBit}${freeBit}`;
}

export { applyPublicWaterGradeCeiling, PFAS_2024_CAP_LABEL };
