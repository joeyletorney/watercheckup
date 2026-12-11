/** B+ on the 0–88 scale (77–79). Public water never receives an A-range grade. */
export const PUBLIC_WATER_SCORE_CEILING = 79;
export const PUBLIC_WATER_GRADE_CEILING = 'B+';
export const PUBLIC_WATER_GRADE_CEILING_LABEL =
  'Treated public water always carries residual disinfectant';

function bandGrade(score: number, base: number): string {
  if (score >= base + 7) return '+';
  if (score >= base + 4) return '';
  return '-';
}

function isARange(grade: string): boolean {
  return grade === 'A+' || grade === 'A' || grade === 'A-';
}

/**
 * Public water systems never receive an A-range grade. Treated water always
 * carries residual disinfectant (chlorine or chloramine) and disinfection
 * byproducts. The ceiling is B+ (score 77–79 on the 0–88 scale).
 */
export function applyPublicWaterGradeCeiling(grade: string): string {
  return isARange(grade) ? PUBLIC_WATER_GRADE_CEILING : grade;
}

export function capPublicWaterScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  return Math.min(PUBLIC_WATER_SCORE_CEILING, Math.max(0, score));
}

/**
 * 0–100 grading with +/- bands. A-range is remapped to B+ for public water.
 * 77–79 B+, 70–73 B-, 74–76 B
 * 60–63 C-, 64–66 C, 67–69 C+
 * 50–53 D-, 54–56 D, 57–59 D+
 * <50 F
 */
export function scoreToLetterGrade(s: number): string {
  const score = Math.max(0, Math.min(100, Math.floor(s)));
  let grade: string;
  if (score >= 87) grade = 'A+';
  else if (score >= 80) grade = `A${bandGrade(score, 80)}`;
  else if (score >= 70) grade = `B${bandGrade(score, 70)}`;
  else if (score >= 60) grade = `C${bandGrade(score, 60)}`;
  else if (score >= 50) grade = `D${bandGrade(score, 50)}`;
  else grade = 'F';
  return applyPublicWaterGradeCeiling(grade);
}

/**
 * 0–88 grading with +/- bands. A-range is remapped to B+ for public water.
 * 77–79 B+ (ceiling)
 * 70–73 B-, 74–76 B
 * 60–63 C-, 64–66 C, 67–69 C+
 * 50–53 D-, 54–56 D, 57–59 D+
 * <50 F
 */
export function score88ToLetterGrade(s: number): string {
  const score = Math.max(0, Math.min(88, Math.floor(s)));
  let grade: string;
  if (score >= 87) grade = 'A+';
  else if (score >= 80) grade = `A${bandGrade(score, 80)}`;
  else if (score >= 70) grade = `B${bandGrade(score, 70)}`;
  else if (score >= 60) grade = `C${bandGrade(score, 60)}`;
  else if (score >= 50) grade = `D${bandGrade(score, 50)}`;
  else grade = 'F';
  return applyPublicWaterGradeCeiling(grade);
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
  if (g === PUBLIC_WATER_GRADE_CEILING && (!label || /excellent|^good$/i.test(label.trim()))) {
    return PUBLIC_WATER_GRADE_CEILING_LABEL;
  }
  return (label ?? '').trim();
}
