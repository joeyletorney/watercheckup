import { EPA_DATA_AS_OF } from './epa-data-as-of';

/** Public coverage figures — used sitewide for consistent copy. */

/** ZIP codes in lib/zip-lookup.json — mapped to EPA SDWIS for live lookups. */
export const SITE_ZIP_LOOKUP_COUNT = '21,000+';

/** Curated city water guides (app/water/[city]/cities-data.ts). */
export const SITE_CITY_GUIDE_COUNT = '140+';

/** EPA community water systems (CWS) — ~150K nationally; aligns with SDWIS public reporting. */
export const SITE_PUBLIC_WATER_SYSTEM_COUNT = '50K+';

export const SITE_PUBLIC_WATER_SYSTEM_LABEL = 'Community Water Systems';

/** UCMR5 systems with any result in lib/ucmr5.json (EPA final dataset; 2023–2025 round). */
export const SITE_UCMR5_PFAS_SYSTEM_COUNT = EPA_DATA_AS_OF.ucmr5.recordCount.toLocaleString('en-US');

export const SITE_DATA_FRESHNESS_LABEL = 'historical snapshots; dates vary by source';

export const SITE_CONTAMINANT_COVERAGE_LABEL = '170+';

export const SITE_HERO_EXAMPLE_ZIPS = [
  { zip: '78205', label: 'San Antonio' },
  { zip: '10001', label: 'New York' },
  { zip: '20878', label: 'Gaithersburg' },
] as const;

export const SITE_COVERAGE_STATS = [
  { stat: SITE_ZIP_LOOKUP_COUNT, label: 'ZIP Codes Mapped' },
  { stat: SITE_PUBLIC_WATER_SYSTEM_COUNT, label: SITE_PUBLIC_WATER_SYSTEM_LABEL },
  { stat: SITE_UCMR5_PFAS_SYSTEM_COUNT, label: 'PFAS Systems (UCMR5)' },
  { stat: SITE_CONTAMINANT_COVERAGE_LABEL, label: 'Contaminants Tracked' },
] as const;

export const SITE_WATER_SYSTEMS_LABEL = 'All 50 states, all for free';

export const VIEW_ALL_WATER_SYSTEMS_LINK = 'Browse all 50 states — all free →';

export const SITE_HERO_POSITIONING = [
  `${SITE_ZIP_LOOKUP_COUNT} ZIP codes`,
  `${SITE_PUBLIC_WATER_SYSTEM_COUNT} community water systems (EPA SDWIS)`,
  `${SITE_UCMR5_PFAS_SYSTEM_COUNT} PFAS systems (UCMR5)`,
  `Source coverage: ${SITE_DATA_FRESHNESS_LABEL}`,
  'Built by a 30-year water treatment expert',
].join(' · ');

export const SITE_HERO_TAGLINE =
  'Free tap water report in seconds. WaterCheckup score (0–89), PFAS, lead, hardness, and NSF filter picks for your ZIP.';

export const SITE_HOME_META_DESCRIPTION =
  "Free water quality report by ZIP code. See your utility's EPA records for lead, PFAS, and violations. No signup. From a 30-year water treatment expert.";

export const SITE_FOOTER_TAGLINE =
  'WaterCheckup — Free tap water reports by ZIP. Built by a real water expert, not a tech company.';

/** Short sitewide disclaimers — full detail on /methodology; score context on report pages. */
export const SITE_FOOTER_DISCLAIMER =
  'For informational purposes only — not legal, medical, or utility compliance advice. Violation and monitoring figures come from EPA public databases (SDWIS, UCMR5, etc.) and may lag real events by months.';

export const SITE_FOOTER_SCORE_DISCLAIMER =
  'Letter grades and the 0–89 WaterCheckup score are our independent index (EPA limits, health goals, lead, PFAS, and recorded violations), not your water system’s official rating or an EPA grade for your town.';

/** Sitewide FTC/Amazon affiliate disclosure. Amazon sentence must stay verbatim. */
export const AFFILIATE_DISCLOSURE_TEXT =
  "WaterCheckup is free to use. Some of the filter links on this page are affiliate links, so if you buy through one I may earn a small commission at no extra cost to you. That money helps keep the site free and the EPA data up to date. As an Amazon Associate I earn from qualifying purchases. I only recommend products I'd put in my own home, and before you buy, check that the exact model is certified to reduce the contaminants in your water.";

export const SITE_FOOTER_AFFILIATE = AFFILIATE_DISCLOSURE_TEXT;

export const SITE_HERO_TRUST_BANNER = [
  `${SITE_ZIP_LOOKUP_COUNT} ZIP codes`,
  `${SITE_PUBLIC_WATER_SYSTEM_COUNT} EPA community water systems`,
  `${SITE_UCMR5_PFAS_SYSTEM_COUNT} PFAS systems (UCMR5)`,
  'Free · No signup',
] as const;

export const WHY_WATERCHECKUP_CARDS = [
  {
    icon: '📍',
    title: 'Free tap water reports by ZIP',
    body: `All 50 states. Look up your ZIP for a WaterCheckup score (0–89), PFAS and violation signals, and NSF-certified filter options matched to your report, no signup. We map ${SITE_ZIP_LOOKUP_COUNT} ZIP codes to EPA records (${SITE_PUBLIC_WATER_SYSTEM_COUNT} community water systems nationally; ${SITE_UCMR5_PFAS_SYSTEM_COUNT} in UCMR5 PFAS monitoring).`,
  },
  {
    icon: '👨‍🔬',
    title: 'Real expert behind every recommendation',
    body: 'WaterCheckup was built by a 30-year water treatment veteran and published industry author.',
  },
] as const;

export type ComparisonCell = { type: 'yes'; text: string } | { type: 'no'; text: string } | { type: 'warn'; text: string };

export const SITE_COMPARISON_ROWS: {
  feature: string;
  watercheckup: ComparisonCell;
  others: ComparisonCell;
}[] = [
  { feature: 'Built by a real water expert', watercheckup: { type: 'yes', text: '30+ years' }, others: { type: 'no', text: 'Tech companies' } },
  { feature: 'Coverage', watercheckup: { type: 'yes', text: 'All 50 states, free' }, others: { type: 'no', text: 'Limited' } },
  { feature: 'Search by ZIP code', watercheckup: { type: 'yes', text: '' }, others: { type: 'warn', text: 'Some' } },
  { feature: 'Search by public water system', watercheckup: { type: 'yes', text: 'Nationwide' }, others: { type: 'warn', text: 'Limited' } },
  { feature: 'All 50 states', watercheckup: { type: 'yes', text: '' }, others: { type: 'warn', text: 'Most' } },
  { feature: 'Expert filter recommendations', watercheckup: { type: 'yes', text: 'Contaminant-matched' }, others: { type: 'no', text: 'Generic' } },
  { feature: 'WQA credentials', watercheckup: { type: 'yes', text: 'Level VI (former)' }, others: { type: 'no', text: '' } },
  { feature: '100% Free', watercheckup: { type: 'yes', text: '' }, others: { type: 'yes', text: 'Most' } },
  { feature: 'EPA-sourced public records', watercheckup: { type: 'yes', text: 'UCMR5 + SDWIS' }, others: { type: 'warn', text: 'Partial / mixed sources' } },
];

export const AUTHOR_REVIEW_BYLINE =
  'Reviewed by Joe Letorney, Global Water Expert, 30-year water treatment expert';

/** Matches /about — certification is historical, not current. */
export const AUTHOR_FORMER_WQA_CREDENTIAL =
  'Former WQA Certified Water Treatment Specialist (CWS), Level VI';

export const CITY_EXPERT_TRUST_BADGE = AUTHOR_REVIEW_BYLINE;

export const AUTHOR_PAGE_PATH = '/about/joe-letorney';
export const AUTHOR_PAGE_URL = `https://watercheckup.com${AUTHOR_PAGE_PATH}`;
export const AUTHOR_TIKTOK_URL = 'https://www.tiktok.com/@joethewaterpro';
/** Tagged homepage URL for the TikTok profile bio so visits are not counted as Direct. */
export const TIKTOK_BIO_UTM_URL =
  'https://watercheckup.com/?utm_source=tiktok&utm_medium=social&utm_campaign=bio';

export const BLOG_AUTHOR_BYLINE = {
  name: 'Joe Letorney',
  credentials: `Global Water Expert · 30-year water treatment expert · ${AUTHOR_FORMER_WQA_CREDENTIAL}`,
  href: AUTHOR_PAGE_PATH,
} as const;
