import { looksLikeFacilityOrMailingLabel } from './zip-report-place';
import {
  formatPublicScore,
  isUngraded,
  NOT_ENOUGH_EPA_DATA_LABEL,
  numericSafetyScore,
  presentPublicWaterGrade,
} from './water-grade';

/** SERP copy for `/results/[zip]` — grade and stats upfront for CTR */

export type ZipReportSeoInput = {
  zip: string;
  city?: string;
  score?: number | null;
  grade?: string;
  openViolations?: number;
  pfasCount?: number;
  pfasAboveMcl?: number;
};

function zipSeoPlace(input: ZipReportSeoInput): string {
  const city = input.city?.split(',')[0]?.trim() || '';
  if (!city || looksLikeFacilityOrMailingLabel(city)) return `ZIP ${input.zip}`;
  return city;
}

export function buildZipResultsTitle(input: ZipReportSeoInput): string {
  const city = zipSeoPlace(input);
  const grade = presentPublicWaterGrade(input.grade);
  const score = numericSafetyScore(input.score, input.grade);
  if (!input.grade?.trim()) {
    return `${city} Water Report — Monitoring Coverage & Sources`;
  }
  if (isUngraded(grade) || score == null) {
    const base = `${city} Tap Water 2026 — ${NOT_ENOUGH_EPA_DATA_LABEL}`;
    return base.length <= 62 ? base : `${city} Water Report — ${NOT_ENOUGH_EPA_DATA_LABEL}`;
  }
  const shown = formatPublicScore(score, grade) ?? `${score}`;
  const base = `${city} Tap Water 2026 — Grade ${grade} (${shown})`;
  return base.length <= 62 ? base : `${city} Water Report — ${grade} · ${shown}`;
}

export function buildZipResultsDescription(input: ZipReportSeoInput): string {
  const city = zipSeoPlace(input);
  const grade = presentPublicWaterGrade(input.grade);
  const score = numericSafetyScore(input.score, grade);
  const open = Number(input.openViolations) || 0;
  const pfas = Number(input.pfasCount) || 0;
  const pfasOver = Number(input.pfasAboveMcl) || 0;

  const parts: string[] = [];
  if (!input.grade?.trim()) {
    // No grade supplied for this SERP snippet.
  } else if (isUngraded(grade) || score == null) {
    parts.push(NOT_ENOUGH_EPA_DATA_LABEL);
  } else {
    const shown = formatPublicScore(score, grade);
    parts.push(shown ? `${grade} · ${shown}` : grade);
  }
  if (open > 0) parts.push(`${open} open EPA violation${open === 1 ? '' : 's'}`);
  else parts.push('no open violations on record');
  if (pfasOver > 0) parts.push('PFAS above EPA limits');
  else if (pfas > 0) parts.push('PFAS detected');
  else parts.push('PFAS snapshot included');

  const hook = parts.join(' · ');
  const desc = `${city} tap water: ${hook}. Free EPA report + NSF filter picks matched to your ZIP.`;
  return desc.length <= 165 ? desc : `${desc.slice(0, 162)}…`;
}
