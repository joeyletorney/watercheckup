/** B+ is the best public-water letter. Numeric scores still run 0–100. */
export const PUBLIC_WATER_SCORE_CEILING = 89;
export const PUBLIC_WATER_GRADE_CEILING = 'B+';
export const PUBLIC_WATER_GRADE_CEILING_LABEL =
  'Treated public water always carries residual disinfectant';
export const NOT_ENOUGH_EPA_DATA_LABEL = 'Not enough recent EPA data';

/** True when the model withheld a letter grade (missing core EPA factors). */
export function isUngraded(grade: string | null | undefined): boolean {
  const g = (grade ?? '').trim();
  return !g || g === '—' || g === '--';
}

/**
 * Numeric 0–100 score only when a letter grade exists.
 * Ungraded systems must not display or rank as 0 (that reads as worst water).
 */
export function numericSafetyScore(score: unknown, grade?: string | null): number | null {
  if (isUngraded(grade)) return null;
  if (typeof score !== 'number' || !Number.isFinite(score)) return null;
  return capPublicWaterScore(score);
}

function bandSuffix(score: number, base: number): string {
  const off = score - base;
  if (off >= 7) return '+';
  if (off >= 3) return '';
  return '-';
}

function isARange(grade: string): boolean {
  return grade === 'A+' || grade === 'A' || grade === 'A-';
}

/**
 * Public water systems never receive an A-range grade. Treated water always
 * carries residual disinfectant (chlorine or chloramine) and disinfection
 * byproducts. The ceiling is B+.
 */
export function applyPublicWaterGradeCeiling(grade: string): string {
  return isARange(grade) ? PUBLIC_WATER_GRADE_CEILING : grade;
}

export function capPublicWaterScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  return Math.min(100, Math.max(0, Math.round(score)));
}

export type LetterGradeOptions = {
  applyCeiling?: boolean;
};

/**
 * 0–100 grading with +/- bands.
 * A 90–100 (90–92 A-, 93–96 A, 97–100 A+)
 * B 80–89 (80–82 B-, 83–86 B, 87–89 B+)
 * C 70–79 · D 60–69 · F under 60
 * Within a band, 7–9 is plus and 0–2 is minus.
 */
export function scoreToLetterGrade(s: number, opts?: LetterGradeOptions): string {
  const score = Math.max(0, Math.min(100, Math.floor(s)));
  let grade: string;
  if (score >= 90) grade = `A${bandSuffix(score, 90)}`;
  else if (score >= 80) grade = `B${bandSuffix(score, 80)}`;
  else if (score >= 70) grade = `C${bandSuffix(score, 70)}`;
  else if (score >= 60) grade = `D${bandSuffix(score, 60)}`;
  else grade = 'F';
  return opts?.applyCeiling === false ? grade : applyPublicWaterGradeCeiling(grade);
}

/** @deprecated Use scoreToLetterGrade. Kept so older tests/import sites compile. */
export function score88ToLetterGrade(s: number, opts?: LetterGradeOptions): string {
  return scoreToLetterGrade(s, opts);
}

export function isARangeGrade(grade: string): boolean {
  return isARange(grade);
}

/** Higher is a better letter. Unknown / blank grades rank below F. */
const GRADE_RANK = ['F', 'D-', 'D', 'D+', 'C-', 'C', 'C+', 'B-', 'B', 'B+', 'A-', 'A', 'A+'] as const;

export function publicWaterGradeRank(grade: string): number {
  const i = GRADE_RANK.indexOf(grade as (typeof GRADE_RANK)[number]);
  return i < 0 ? -1 : i;
}

/** True when `overall` is a better letter than `health`. */
export function gradeIsBetterThan(overall: string, health: string): boolean {
  return publicWaterGradeRank(overall) > publicWaterGradeRank(health);
}

export function presentPublicWaterGrade(grade: string | undefined | null): string {
  const g = (grade ?? '').trim();
  if (!g || g === '—') return g || '—';
  return applyPublicWaterGradeCeiling(g);
}

export function presentPublicWaterLabel(grade: string | undefined | null, label?: string | null): string {
  const g = presentPublicWaterGrade(grade);
  if (isUngraded(g)) {
    const text = (label ?? '').trim();
    return text || NOT_ENOUGH_EPA_DATA_LABEL;
  }
  if (g === PUBLIC_WATER_GRADE_CEILING && (!label || /excellent|^good$/i.test(label.trim()))) {
    return PUBLIC_WATER_GRADE_CEILING_LABEL;
  }
  return (label ?? '').trim();
}
