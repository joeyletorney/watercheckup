/** Public Corrections & Update Log. Seed only with verified Dec 2026 fixes. */

export const CORRECTIONS_CONTACT_EMAIL = 'joe@letorney.com';

export type CorrectionEntry = {
  date: string;
  dateDisplay: string;
  title: string;
  body: string;
};

export const CORRECTIONS_ENTRIES: CorrectionEntry[] = [
  {
    date: '2026-12-04',
    dateDisplay: 'December 2026',
    title: 'Homepage: removed AquaTru Classic dollar price',
    body: 'The homepage shop listed “$129.83/year annualized filter allowance” for AquaTru Classic. Site rule is no product dollar prices. That figure was replaced with non-dollar wording that points readers to the live listing for replacement-filter cost.',
  },
  {
    date: '2026-12-04',
    dateDisplay: 'December 2026',
    title: 'Austin city report: wrong nickname',
    body: 'Templated copy on /water/austin called Austin “Music City.” That nickname belongs to Nashville. The sentence now refers to Austin’s growth and tech transplants.',
  },
];
