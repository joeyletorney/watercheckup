/**
 * Shared user-facing grade copy. Joe's voice: plain, conversational,
 * no em dashes, no marketing phrasing.
 */

export const AUTHOR_WATER_EXPERT = 'Joe Letorney, Global Water Expert';

export const GRADE_EDUCATIONAL_DISCLAIMER =
  "Grades on watercheckup.com are for educational purposes only. They're based on public EPA records and my judgment as a water treatment professional, not a lab test of your tap. Water can change between the plant and your faucet, especially in older homes with old pipes. A grade isn't a guarantee or medical advice. If you're worried about your health, talk to your doctor and get your own water tested. Whatever your grade, I recommend a home filtration system matched to what you want to fix.";

export const LIFETIME_EXPOSURE_LINE =
  'Most EPA limits are built around drinking the water for a lifetime. One glass is not the issue. Years of the same water can add up.';

export const PUBLIC_WATER_CAP_LINE =
  'Public water tops out at 89 (B+). Even water that meets every EPA limit can carry small amounts of things like lead or PFAS. A good home filter takes it the rest of the way.';

export const PFOA_PFOS_LIMIT_EFFECTIVE_LINE =
  "EPA's 4 ppt limit for PFOA and PFOS takes effect April 26, 2029. EPA has proposed letting some utilities have until 2031.";

export const PUBLIC_WATER_CAP_WHY_PARAGRAPHS = [
  'I measure grades against EPA health goals, called MCLGs, not just the legal limits. The legal limit is the number a utility has to meet. The health goal is the level EPA treats as the most protective based on the science. Those two numbers are not always the same.',
  'For lead, PFOA, and PFOS, the health goal is zero. Water that sits just under the legal limit still loses points, because just under the limit is not zero.',
  LIFETIME_EXPOSURE_LINE,
  'Water that meets EPA limits is OK to drink. If you want those contaminants as close to zero as possible, especially with a baby in the house, someone elderly, or anyone immunocompromised, a good home filter is how you get there. That is the only way into A territory. Public water stops at 89, which is a B+.',
] as const;

export const OVER_AND_NEAR_LIMIT_PARAGRAPHS = [
  'If lead or PFOA or PFOS is over the EPA limit, the grade starts at a C and the points keep working down from there. Sitting right at the limit is not the same as going over it.',
  'Anything health-related that sits at half its EPA limit or more tops out at C+. That includes lead at 7.5 ppb or more, PFOA or PFOS at 2 ppt or more, and contaminants like nitrate, arsenic, TTHM, or HAA5 at half their MCL. Close to a limit still costs real points. It is not a B. If EPA has a lead 90th percentile but no sample date, that number still caps the grade. The lead score stays Not tested.',
  'A do-not-drink notice is an F. A boil-water notice stays a D. Follow the notice either way.',
] as const;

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

/** True when grade-explanation copy names a PFOA/PFOS 4 ppt limit. */
export function mentionsPfoaPfosLimit(...texts: Array<string | null | undefined>): boolean {
  const blob = texts.filter(Boolean).join(' ');
  if (!/pfoa|pfos/i.test(blob)) return false;
  return /4 ppt|over the epa limit/i.test(blob);
}
