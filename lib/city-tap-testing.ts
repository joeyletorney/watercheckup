/**
 * Short (80–150 word) tap-testing sections for city and utility pages.
 * Official local programs are linked only where confirmed. No invented numbers.
 */

import {
  ANNAPOLIS_CCR_URL,
  MDE_CERTIFIED_LABS_PAGE_URL,
  MARYLAND_TESTING_GUIDE_PATH,
  MLGW_LEAD_TEST_KIT_URL,
  RALEIGH_FREE_LEAD_KIT_URL,
  SAWS_PROJECT_LEAD_URL,
  UMD_EXTENSION_WATER_TESTING_URL,
  WAKE_COUNTY_WELL_TESTING_URL,
  WSSC_REPORT_WATER_QUALITY_URL,
  WSSC_WATER_QUALITY_FAQ_URL,
} from '@/lib/city-water-testing';
import { EPA_CERTIFIED_LAB_CONTACTS_URL } from '@/lib/certified-labs';

export const TOP_CITY_TESTING_SLUGS = [
  'gaithersburg',
  'annapolis',
  'san-antonio',
  'raleigh',
  'memphis',
] as const;
export type TopCityTestingSlug = (typeof TOP_CITY_TESTING_SLUGS)[number];

export type CityTapTestingSource = { href: string; label: string; external?: boolean };

export type CityTapTestingGuide = {
  slug: TopCityTestingSlug;
  /** Affiliate tracking `page` value for the Tap Score click. */
  page: string;
  eyebrow: string;
  title: string;
  body: string;
  sources: CityTapTestingSource[];
};

export const CITY_TAP_TESTING: Record<TopCityTestingSlug, CityTapTestingGuide> = {
  gaithersburg: {
    slug: 'gaithersburg',
    page: 'water-gaithersburg-testing',
    eyebrow: 'HOW TO TEST YOUR TAP',
    title: 'How to test your tap water in Gaithersburg',
    body:
      'Most in-town Gaithersburg addresses are on WSSC Water. Test your own tap if you are on a private well — more common on the rural edge of Montgomery County — if the home is older and may have lead solder or unknown pipe material, or after a WSSC water-quality notice. This page’s snapshot flags disinfection byproducts, PFAS monitoring, and lead risk from older plumbing. A utility report cannot see what your pipes add. WSSC Water says it will send sample bottles for lead; request that through the Report a Water Quality Issue form. For a broader panel, use a Maryland-certified lab from the Maryland testing guide, or a Tap Score city-water mail-in kit. WaterCheckup does not sell tests.',
    sources: [
      { href: WSSC_WATER_QUALITY_FAQ_URL, label: 'WSSC: can I get my water tested for lead?', external: true },
      { href: WSSC_REPORT_WATER_QUALITY_URL, label: 'WSSC Report a Water Quality Issue', external: true },
      { href: MARYLAND_TESTING_GUIDE_PATH, label: 'Maryland testing guide' },
      { href: MDE_CERTIFIED_LABS_PAGE_URL, label: 'Maryland certified lab list (MDE)', external: true },
      { href: UMD_EXTENSION_WATER_TESTING_URL, label: 'University of Maryland Extension: water testing', external: true },
    ],
  },
  annapolis: {
    slug: 'annapolis',
    page: 'utilities-md-annapolis-testing',
    eyebrow: 'HOW TO TEST YOUR TAP',
    title: 'How to test your tap water in Annapolis',
    body:
      'Most Annapolis city addresses are on the City of Annapolis public water system. The 2025 Water Quality Report says that supply is drawn from eight wells in confined aquifers — that is still municipal water, not a backyard well. Test your own tap if you are on a private well, which is more common in parts of Anne Arundel County outside city service, if the home is older and pipe material is unknown, or after a city notice. A consumer confidence report cannot see what your plumbing adds. The city’s 2025 report points lead questions to the Water Plant Superintendent at 410-260-3433. For a broader panel, use a Maryland-certified lab from the Maryland testing guide, or a Tap Score city-water mail-in kit. WaterCheckup does not sell tests.',
    sources: [
      { href: ANNAPOLIS_CCR_URL, label: 'City of Annapolis 2025 Water Quality Report', external: true },
      { href: MARYLAND_TESTING_GUIDE_PATH, label: 'Maryland testing guide' },
      { href: MDE_CERTIFIED_LABS_PAGE_URL, label: 'Maryland certified lab list (MDE)', external: true },
      { href: UMD_EXTENSION_WATER_TESTING_URL, label: 'University of Maryland Extension: water testing', external: true },
    ],
  },
  'san-antonio': {
    slug: 'san-antonio',
    page: 'water-san-antonio-testing',
    eyebrow: 'HOW TO TEST YOUR TAP',
    title: 'How to test your tap water in San Antonio',
    body:
      'Test San Antonio tap water if the home was built before 1989 and the service-line material is unknown, if you are on a private well (this page is the SAWS municipal snapshot), or after a SAWS notice. This report shows very hard Edwards Aquifer water, disinfection byproducts, and PFAS monitoring that does not list results above one of EPA’s 2024 PFAS limits for the six regulated compounds. Lead at the kitchen tap is a plumbing question. SAWS Project Lead offers a free inspection of the customer-owned service line — that checks pipe material, not a full chemistry panel. For the water itself, use a certified lab or a Tap Score city-water mail-in kit. WaterCheckup does not sell tests.',
    sources: [
      { href: SAWS_PROJECT_LEAD_URL, label: 'SAWS Project Lead (service-line inspection)', external: true },
      { href: EPA_CERTIFIED_LAB_CONTACTS_URL, label: 'EPA state certified-lab contacts', external: true },
    ],
  },
  raleigh: {
    slug: 'raleigh',
    page: 'water-raleigh-testing',
    eyebrow: 'HOW TO TEST YOUR TAP',
    title: 'How to test your tap water in Raleigh',
    body:
      'Test Raleigh tap water if you are on a private well, if the home has older plumbing that may add lead, or after a Raleigh Water notice. This page’s UCMR5 snapshot lists PFOS at 5.6 ppt — a monitoring result above one of EPA’s 2024 PFAS limits — plus other PFAS compounds and disinfection byproducts. A city average is not your faucet. Raleigh Water customers can request a free lead test kit from the city. Private-well owners in Wake County can use the county’s well-water testing program. For a broader panel that includes PFAS, use a North Carolina–certified lab through EPA’s state contacts, or a Tap Score city-water mail-in kit. WaterCheckup does not sell tests.',
    sources: [
      { href: RALEIGH_FREE_LEAD_KIT_URL, label: 'Raleigh Water free lead test kit', external: true },
      { href: WAKE_COUNTY_WELL_TESTING_URL, label: 'Wake County well water testing', external: true },
      { href: EPA_CERTIFIED_LAB_CONTACTS_URL, label: 'EPA state certified-lab contacts', external: true },
    ],
  },
  memphis: {
    slug: 'memphis',
    page: 'water-memphis-testing',
    eyebrow: 'HOW TO TEST YOUR TAP',
    title: 'How to test your tap water in Memphis',
    body:
      'Test Memphis tap water if you are on a private well, if the home is older — MLGW notes customer-side lead lines were restricted after 1973 — or after an MLGW notice. This packaged UCMR5 snapshot lists no reportable PFAS detections for MLGW; missing coverage at your faucet is still a plumbing question. The city profile also lists 1,4-dioxane as a documented concern without a household reading. MLGW water customers can request a lead test kit from the utility laboratory. For a broader panel, use a certified drinking-water lab through EPA’s state contacts, or a Tap Score city-water mail-in kit. WaterCheckup does not sell tests.',
    sources: [
      { href: MLGW_LEAD_TEST_KIT_URL, label: 'MLGW lead test kit request', external: true },
      { href: EPA_CERTIFIED_LAB_CONTACTS_URL, label: 'EPA state certified-lab contacts', external: true },
    ],
  },
};

export function getCityTapTesting(slug: string): CityTapTestingGuide | undefined {
  return CITY_TAP_TESTING[slug as TopCityTestingSlug];
}

/** Word count of the visible body (used to keep each section in the 80–150 range). */
export function cityTapTestingWordCount(body: string): number {
  return body.trim().split(/\s+/).filter(Boolean).length;
}
