import { EXTRA_HEALTH_CONTEXT, type ContaminantRow } from '@/lib/water-contaminants';
import { getContaminantFilterTech } from '@/lib/contaminant-filter-tech';

/** Attach health blurbs and filter tech. National/state averages came from the removed EWG atlas. */
export function enrichContaminantRows(rows: ContaminantRow[], _stateCode: string): ContaminantRow[] {
  return rows.map(row => {
    const health = EXTRA_HEALTH_CONTEXT[row.name];
    const tech = getContaminantFilterTech(row.name);

    return {
      ...row,
      ewgGuideline: null,
      ewgGuidelineLabel: null,
      ewgTimesOver: null,
      nationalAvg: null,
      stateAvg: null,
      healthEffects: row.healthEffects ?? health?.effects,
      filterCarbon: tech.carbon,
      filterRo: tech.ro,
      filterIonExchange: tech.ionExchange,
    };
  });
}
