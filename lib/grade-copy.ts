/**
 * Shared user-facing grade copy. Joe's voice: plain, conversational,
 * no em dashes, no marketing phrasing.
 */

export const AUTHOR_WATER_EXPERT = 'Joe Letorney, Water Expert';

export const GRADE_EDUCATIONAL_DISCLAIMER =
  "Grades on watercheckup.com are for educational purposes only. They're based on public EPA records and my judgment as a water treatment professional, not a lab test of your tap. Water can change between the plant and your faucet, especially in older homes with old pipes. A grade isn't a guarantee or medical advice. If you're worried about your health, talk to your doctor and get your own water tested. Whatever your grade, I recommend a home filtration system matched to what you want to fix.";

export const LIFETIME_EXPOSURE_LINE =
  'Most EPA limits are built around drinking the water for a lifetime. One glass is not the issue. Years of the same water can add up.';

export const PUBLIC_WATER_CEILING_REASON =
  'Every public system tops out at B+ because of disinfectant and pipe sediment';

export const LIMITED_DATA_TAG = 'Limited data';

export const VERDICT_MEETS_EPA_LIMITS = 'Meets all EPA limits';

export const VERDICT_OPEN_HEALTH_VIOLATION =
  'EPA records an open health-based violation';

export const ACUTE_BOIL_WATER_WARNING =
  'There is a boil-water or do-not-drink notice on this system. Follow that notice. Bacteria and E. coli are acute issues, not a long-term grade.';

export const ACUTE_BACTERIA_WARNING =
  'EPA records show bacteria or E. coli. Follow any boil-water notice from your utility. That is an acute issue, not a long-term grade.';

export const ACUTE_NITRATE_INFANT_WARNING =
  'Nitrate is over 10 mg/L. That is an acute issue for infants on formula.';

export const FILTER_AUDIENCE_LINE =
  'I especially recommend a filter if anyone in the house is immunocompromised, elderly, or you have a baby and you want near-zero levels.';

export const RO_WASTE_LINE =
  'A reverse osmosis system sends about 1 to 3 gallons down the drain for every gallon of drinking water.';

export const MISSING_DATA_NOT_CLEAN = 'Not tested';

export function joinContaminantNames(names: string[]): string {
  const clean = names.map((n) => n.trim()).filter(Boolean);
  if (clean.length === 0) return '';
  if (clean.length === 1) return clean[0]!;
  if (clean.length === 2) return `${clean[0]} and ${clean[1]}`;
  return `${clean.slice(0, -1).join(', ')}, and ${clean[clean.length - 1]}`;
}

export function formatOverEpaLimitVerdict(names: string[]): string {
  const joined = joinContaminantNames(names);
  if (!joined) return VERDICT_MEETS_EPA_LIMITS;
  return `Over the EPA limit for ${joined}`;
}

export function formatPublicScoreLine(score: number, ceiling: number): string {
  return `Score ${score} on a 0–${ceiling} scale (public systems cap at B+)`;
}
