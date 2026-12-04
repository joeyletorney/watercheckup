/** Maryland state-hub copy drawn from city profiles already in this repo. */
export const MARYLAND_H1 = 'Maryland Water Quality: PFAS, Lead & City Testing';

export const MARYLAND_CITY_LINKS = [
  { href: '/water/baltimore', label: 'Baltimore water testing' },
  { href: '/water/gaithersburg', label: 'Gaithersburg water quality & testing' },
  { href: '/water/rockville', label: 'Rockville tap water' },
  { href: '/water/silver-spring', label: 'Silver Spring (WSSC) water' },
  { href: '/water/bethesda', label: 'Bethesda (WSSC) water' },
] as const;

export const MARYLAND_GUIDE_LINKS = [
  { href: '/pfas', label: 'PFAS in tap water — EPA limits' },
  { href: '/lead', label: 'Lead in tap water — EPA limits' },
  { href: '/well', label: 'Private well testing guide' },
  { href: '/blog/how-to-test-your-tap-water-mail-in-labs-explained', label: 'Water testing near me' },
  { href: '/blog/water-testing-annapolis-anne-arundel-chestertown-md', label: 'Annapolis, Anne Arundel & Chestertown testing' },
  { href: '/rankings', label: 'Worst drinking water by city' },
] as const;

export const MARYLAND_STATEWIDE_SECTIONS = [
  {
    heading: 'Who supplies Maryland tap water',
    body: 'Maryland does not have one statewide tap. Baltimore City Department of Public Works treats reservoir water for Baltimore. Most Montgomery County and Prince George’s County suburbs — including Gaithersburg, Silver Spring, and Bethesda — are on WSSC Water from the Potomac and Patuxent rivers. Rockville operates its own community system (MD0150003), separate from WSSC. Confirm the supplier with a ZIP-code lookup rather than assuming a county-wide grade.',
  },
  {
    heading: 'Lead service lines in Baltimore',
    body: 'Baltimore’s city profile lists lead service lines, aging mains, and disinfection byproducts as the documented concerns. Homes built before 1986 can add lead from premise plumbing even when the treatment plant meets EPA rules. A Consumer Confidence Report cannot see your kitchen tap — a first-draw sample or the city’s service-line inventory answers the address-level question.',
  },
  {
    heading: 'PFAS monitoring and WSSC suburbs',
    body: 'Gaithersburg, Silver Spring, and Bethesda share WSSC Water. Those city profiles list disinfection byproducts, PFAS monitoring, and lead in older home plumbing. This site’s city reports use EPA UCMR5 historical snapshots where a PWSID matches — they are not current tap tests or official compliance findings. NSF/ANSI 58 reverse osmosis is the residential option with the broadest published PFAS claims.',
  },
  {
    heading: 'City water vs private wells',
    body: 'Municipal Maryland water is covered by EPA monitoring and annual CCRs. Private wells — more common on the rural edge of Montgomery County and elsewhere — are not. Well owners are responsible for testing; Maryland-certified laboratories are listed by the Maryland Department of the Environment. WaterCheckup is not a lab and does not sell tests.',
  },
  {
    heading: 'How to check Maryland water by ZIP code',
    body: 'Enter a Maryland ZIP on the homepage for a free public-supplier snapshot (historical EPA records, not a faucet result). Then open the matching city report: Baltimore for DPW, Gaithersburg/Silver Spring/Bethesda for WSSC, or Rockville if the City of Rockville bills the meter. Use a certified lab when you need lead, bacteria, or PFAS at your own tap.',
  },
] as const;

export const MARYLAND_FAQS: { question: string; answer: string }[] = [
  {
    question: 'How do I check Maryland water quality by ZIP code?',
    answer:
      'Enter your ZIP on WaterCheckup for a free supplier snapshot from available EPA records. Maryland ZIPs may map to Baltimore DPW, WSSC Water, the City of Rockville, or another community system. The ZIP report is not a laboratory test of your tap.',
  },
  {
    question: 'Is Baltimore tap water the same as WSSC water in Gaithersburg?',
    answer:
      'No. Baltimore City DPW and WSSC Water are different public water systems with different sources, CCRs, and monitoring. Rockville has a third, city-run system. Use the city pages or a ZIP lookup to see which supplier applies.',
  },
  {
    question: 'Where can I get water testing in Maryland?',
    answer:
      'Start with this site’s free ZIP snapshot. For an address-level result, use a laboratory certified by the Maryland Department of the Environment. Baltimore DPW’s Water Quality Report points residents to Ashburton Laboratory for arranging testing. Private-well owners should not rely on a city CCR. WaterCheckup is not a lab.',
  },
  {
    question: 'Does Maryland tap water have PFAS?',
    answer:
      'PFAS monitoring appears in EPA UCMR5 snapshots for systems that were tested, including WSSC-served suburbs in this dataset. Detections, peaks, and “in compliance” language are not the same thing. Open the city report for the PWSID that serves your address, and read EPA’s PFAS drinking-water rule for current MCLs.',
  },
  {
    question: 'Should I worry about lead in Maryland homes?',
    answer:
      'Lead at the tap usually comes from service lines and indoor plumbing, not the reservoir. Baltimore’s profile flags lead service lines as a high concern. Pre-1986 homes anywhere in the state can still have lead solder. Check the utility’s service-line inventory and consider a first-draw lab sample if children or pregnancy are in the house.',
  },
];
