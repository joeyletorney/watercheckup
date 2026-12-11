import { looksLikeFacilityOrMailingLabel } from './zip-report-place';
import { capPublicWaterScore, presentPublicWaterGrade } from './water-grade';

/** SERP copy for `/results/[zip]` — grade and stats upfront for CTR */

export type ZipReportSeoInput = {
  zip: string;
  city?: string;
  score?: number;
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
  const score = capPublicWaterScore(Math.round(Number(input.score) || 0));
  const grade = presentPublicWaterGrade(input.grade);
  if (grade && grade !== '—' && score > 0) {
    const base = `${city} Tap Water 2026 — Grade ${grade} (${score}/100)`;
    return base.length <= 62 ? base : `${city} Water Report — ${grade} · ${score}/100`;
  }
  return `${city} Water Report — Monitoring Coverage & Sources`;
}

export function buildZipResultsDescription(input: ZipReportSeoInput): string {
  const city = zipSeoPlace(input);
  const score = capPublicWaterScore(Math.round(Number(input.score) || 0));
  const grade = presentPublicWaterGrade(input.grade);
  const open = Number(input.openViolations) || 0;
  const pfas = Number(input.pfasCount) || 0;
  const pfasOver = Number(input.pfasAboveMcl) || 0;

  const parts: string[] = [];
  if (score > 0) parts.push(`${grade} · ${score}/100`);
  if (open > 0) parts.push(`${open} open EPA violation${open === 1 ? '' : 's'}`);
  else parts.push('no open violations on record');
  if (pfasOver > 0) parts.push('PFAS above EPA limits');
  else if (pfas > 0) parts.push('PFAS detected');
  else parts.push('PFAS snapshot included');

  const hook = parts.join(' · ');
  const desc = `${city} tap water: ${hook}. Free EPA report + NSF filter picks matched to your ZIP.`;
  return desc.length <= 165 ? desc : `${desc.slice(0, 162)}…`;
}
