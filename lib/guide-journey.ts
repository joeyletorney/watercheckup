export const GUIDE_STARTING_POINTS: Record<string, { label: string; detail: string }[]> = {
  'best-water-filter-pitcher-2025': [
    { label: 'I want a lead-reduction starting point', detail: 'Check Brita Elite OB06 and a compatible pitcher.' },
    { label: 'I am comparing broad lab-test claims', detail: 'Separate Clearly Filtered’s certification sheet from its additional tests.' },
    { label: 'I want to reduce dissolved solids', detail: 'Compare ZeroWater and understand what the TDS meter measures.' },
  ],
  'best-water-filter-for-lead-removal': [
    { label: 'I want the under-sink RO / PFAS pick', detail: 'Start with Waterdrop G3P600 (IAPMO NSF/ANSI 53 for PFOA/PFOS; not a certified lead listing).' },
    { label: 'I want an affordable pitcher', detail: 'Compare Brita Elite OB06 or ZeroWater with a specific lead-reduction claim.' },
    { label: 'I am considering countertop RO', detail: 'Review AquaTru Classic evidence, feed-water limits and ongoing costs.' },
  ],
  'best-countertop-water-filter': [
    { label: 'I prefer a pitcher', detail: 'Start with the pitcher option and its specific reduction claim.' },
    { label: 'I want reverse osmosis', detail: 'Check outlet, counter space, tanks and replacement schedules.' },
    { label: 'I already own a K19-S', detail: 'Review discontinued-model support; this is not a new-unit recommendation.' },
  ],
  'best-water-filter-hard-water': [
    { label: 'I want hardness removal throughout my home', detail: 'Start with salt-based softening, sizing and installation.' },
    { label: 'I only want to treat drinking water', detail: 'Review point-of-use RO separately from whole-home softening.' },
    { label: 'I am comparing scale-management options', detail: 'Understand how a conditioner differs from hardness removal.' },
  ],
};

export function guideQuizHref(slug: string): string {
  const params = new URLSearchParams({ from: 'buying-guide' });
  if (Object.hasOwn(GUIDE_STARTING_POINTS, slug)) params.set('guide', slug);
  return `/quiz?${params.toString()}`;
}
