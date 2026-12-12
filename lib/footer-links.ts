/** Sitewide footer link columns — only real, live routes. */

export type FooterLink = {
  href: string;
  label: string;
};

export type FooterColumn = {
  title: string;
  links: FooterLink[];
  viewAll?: FooterLink;
};

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Check your water',
    links: [
      { href: '/', label: 'Search by ZIP' },
      { href: '/quiz', label: 'Filter quiz' },
      { href: '/utilities', label: 'Water utilities' },
      { href: '/epa/ccr-finder', label: 'Find your CCR' },
      { href: '/water-hardness', label: 'Hardness by ZIP' },
      { href: '/sample-report', label: 'Sample report' },
      { href: '/water/houston', label: 'Houston, TX' },
      { href: '/water/san-antonio', label: 'San Antonio, TX' },
      { href: '/water/phoenix', label: 'Phoenix, AZ' },
      { href: '/water/honolulu', label: 'Honolulu, HI' },
      { href: '/water/gaithersburg', label: 'Gaithersburg, MD' },
      { href: '/utilities/md/annapolis', label: 'Annapolis, MD' },
      { href: '/water/parkersburg', label: 'Parkersburg, WV' },
      { href: '/water/new-york', label: 'New York, NY' },
      { href: '/water/chicago', label: 'Chicago, IL' },
      { href: '/water/los-angeles', label: 'Los Angeles, CA' },
      { href: '/water/state/maryland', label: 'Maryland' },
    ],
    viewAll: { href: '/water', label: 'All city reports' },
  },
  {
    title: 'Rankings & issues',
    links: [
      { href: '/state-of-tap-water-2026', label: 'State of U.S. Tap Water 2026' },
      { href: '/worst', label: 'Rankings hub' },
      { href: '/worst-cities', label: 'Worst cities (safety score)' },
      { href: '/best-cities', label: 'Best cities' },
      { href: '/rankings', label: 'Best tap water by city' },
      { href: '/pfas', label: 'PFAS guide' },
      { href: '/blog/best-ro-system-for-pfas-removal', label: 'Does RO remove PFAS?' },
      { href: '/watercheckup-vs-ewg', label: 'WaterCheckup vs EWG' },
      { href: '/lead', label: 'Lead in tap water' },
      { href: '/worst-pfas-cities', label: 'PFAS MCL cities' },
      { href: '/pfoa-at-epa-limit', label: 'PFOA at EPA limit' },
      { href: '/worst-lead', label: 'Lead pipe risk cities' },
      { href: '/worst-hardness', label: 'Hardest water cities' },
    ],
  },
  {
    title: 'Filters & guides',
    links: [
      { href: '/quiz', label: 'Pick a filter (quiz)' },
      { href: '/best-water-filter', label: 'Best filter by city' },
      { href: '/pfas', label: 'Filters for PFAS' },
      { href: '/blog/best-ro-system-for-pfas-removal', label: 'Does reverse osmosis remove PFAS?' },
      { href: '/lead', label: 'Filters for lead' },
      { href: '/well', label: 'Well water filters' },
      { href: '/blog/best-water-filter-pitcher-2025', label: 'Best water filter pitchers' },
      { href: '/blog/best-countertop-water-filter', label: 'Best countertop filters' },
      { href: '/blog/best-whole-house-water-filter', label: 'Best whole-house filters' },
      { href: '/blog/best-shower-filter-2026', label: 'Best shower filters' },
      { href: '/blog/drinking-water-alerts-november-2026', label: 'Drinking water alerts' },
      { href: '/blog/best-water-filter-for-lead-removal', label: 'Best for lead removal' },
    ],
    viewAll: { href: '/blog', label: 'Blog & guides' },
  },
  {
    title: 'About WaterCheckup',
    links: [
      { href: '/faq', label: 'FAQ' },
      { href: '/how-we-grade', label: 'How we grade' },
      { href: '/methodology', label: 'Data & scoring' },
      { href: '/watercheckup-vs-ewg', label: 'WaterCheckup vs EWG' },
      { href: '/contaminants', label: 'Contaminants guide' },
      { href: '/about', label: 'About us' },
      { href: '/about/joe-letorney', label: 'Meet Joe Letorney' },
      { href: '/press', label: 'Press' },
      { href: '/contact', label: 'Contact' },
      { href: '/corrections', label: 'Corrections' },
      { href: 'https://www.tiktok.com/@joethewaterpro', label: 'Follow on TikTok' },
      { href: '/utilities/claim', label: 'For public water systems' },
    ],
  },
];

export const FOOTER_LEGAL_LINKS: FooterLink[] = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
  { href: '/how-we-grade', label: 'How we grade' },
  { href: '/methodology', label: 'Methodology' },
  { href: '/corrections', label: 'Corrections' },
  { href: '/faq', label: 'FAQ' },
];
