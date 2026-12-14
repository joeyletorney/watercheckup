import { CITIES } from '@/app/water/[city]/cities-data';
import { buildStateRankingRows } from './water-rankings';
import { resolveCityPwsid } from './city-pwsid';
import { getCityPfasData } from './ucmr5-city-pfas';
import { computeCityWaterScore } from './city-water-score';
import { isUngraded } from './water-grade';

export type WorstStateRow = {
  stateAbbr: string;
  stateName: string;
  stateSlug: string;
  grade: string;
  gradeColor: string;
  pctAtRisk: number;
  citiesAtRisk: number;
  citiesSafe: number;
  totalCities: number;
  worstContaminant: string;
  worstSlug: string;
  worstCityName: string;
  topIssues: string[];
};

/** States ranked worst-first — same % at-risk methodology as `/rankings`. */
export function buildWorstStatesRankings(): WorstStateRow[] {
  const { rows } = buildStateRankingRows();
  const withData = rows.filter((r) => r.totalCities > 0);

  return [...withData]
    .sort((a, b) => b.pctAtRisk - a.pctAtRisk || a.stateName.localeCompare(b.stateName))
    .flatMap((row) => {
      const cityEntries = Object.entries(CITIES).filter(([slug, cd]) =>
        cd.state === row.stateAbbr && !!getCityPfasData(resolveCityPwsid(slug, cd.pwsid, cd.zip)));
      // Tracked city pages without UCMR5 still appear on /rankings; they cannot supply a graded "worst city".
      if (!cityEntries.length) return [];

      let worstSlug = '';
      let worstCityName = '';
      let worstScore = Number.POSITIVE_INFINITY;

      for (const [slug, cd] of cityEntries) {
        const pfas = getCityPfasData(resolveCityPwsid(slug, cd.pwsid, cd.zip));
        const ws = computeCityWaterScore(cd, pfas);
        if (isUngraded(ws.grade) || ws.score == null) continue;
        if (ws.score < worstScore) {
          worstScore = ws.score;
          worstSlug = slug;
          worstCityName = cd.name;
        }
      }

      if (!worstSlug || !CITIES[worstSlug]) return [];

      const topIssues = Array.from(new Set(cityEntries.flatMap(([, cd]) => cd.issues))).slice(0, 3);

      return [{
        stateAbbr: row.stateAbbr,
        stateName: row.stateName,
        stateSlug: row.stateSlug,
        grade: row.grade,
        gradeColor: row.gradeColor,
        pctAtRisk: row.pctAtRisk,
        citiesAtRisk: row.citiesAtRisk,
        citiesSafe: row.citiesSafe,
        totalCities: row.totalCities,
        worstContaminant: row.worstContaminant,
        worstSlug,
        worstCityName,
        topIssues,
      }];
    });
}
