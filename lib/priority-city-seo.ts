import type { Metadata } from 'next';
import { buildCityPageMetadata } from './city-seo-metadata';
import { getCityPfasData } from './ucmr5-city-pfas';
import { resolveCityPwsid } from './city-pwsid';
import type { CityPfasSnapshot } from './city-water-score';

/** High-traffic city pages — custom titles & descriptions for SEO */
export const PRIORITY_CITY_SEO: Record<string, { title: string; description: string }> = {
  'new-york': {
    title: 'NYC Tap Water Quality 2026 — PFAS & Lead',
    description:
      'New York City tap water quality: PFOS in EPA monitoring, lead in pre-1986 buildings. Free 2026 NYC water report with grade and NSF filter picks.',
  },
  'san-antonio': {
    title: 'PFAS in San Antonio Water: Quality & Contamination',
    description:
      'San Antonio water quality and contamination: 3 PFAS compounds in SAWS UCMR5, ~272 mg/L hardness. Free ZIP-code snapshot — PFAS guide, not a tap test.',
  },
  gaithersburg: {
    title: 'Gaithersburg, MD Tap Water Quality Report (2026): WSSC Water, PFAS & Lead',
    description:
      'What is in Gaithersburg tap water? EPA data for WSSC Water: PFAS, lead and hardness, plus how to test city or well water. Free zip code report.',
  },
  raleigh: {
    title: 'Raleigh Tap Water Quality 2026 PFAS Report',
    description:
      "What is in Raleigh tap water? City of Raleigh UCMR5 lists PFOS 5.6 ppt — a monitoring result above one of EPA's 2024 PFAS limits. Not a tap test.",
  },
  'los-angeles': {
    title: 'Los Angeles Tap Water 2026 — Chromium-6, Hardness & Grade',
    description:
      'LADWP tap water: chromium-6 is the main documented concern in this profile. This UCMR5 snapshot lists no reportable PFAS for CA1910067. Free 2026 Los Angeles water quality report from EPA data.',
  },
  houston: {
    title: 'Houston Tap Water Quality 2026 PFAS & DBP Report',
    description:
      'Houston water has disinfection byproduct concerns and PFAS detections. Free EPA report — contaminant levels, violation history, and the right filter for your home.',
  },
  philadelphia: {
    title: 'Philadelphia Tap Water 2026: Lead, PFAS & Full Report',
    description:
      'D+ grade: Philly water has 16.1 ppt PFAS, lead service lines in 25% of homes, and Delaware River DBPs. See what\'s in your tap water and the one filter that removes all three.',
  },
  chicago: {
    title: 'Chicago Tap Water: B Grade — Lead Lines, PFAS & DBPs',
    description:
      '150,000+ lead service lines, PFAS in monitoring, chloramine byproducts. Free 2026 Chicago water report with letter grade and NSF filter picks.',
  },
  phoenix: {
    title: 'Phoenix Tap Water: C- Grade — PFAS, Chromium-6 & Hardness',
    description:
      '7.4 ppt PFAS, chromium-6 above CA health goals, very hard water. Free 2026 Phoenix EPA report with letter grade and NSF filter picks.',
  },
  boston: {
    title: 'Boston Tap Water 2026 — Lead Pipes in Older Homes',
    description:
      'MWRA source water is strong but lead service lines in pre-1980 homes are the main tap risk. UCMR5 PFAS snapshot. Free 2026 Boston report.',
  },
  milwaukee: {
    title: 'Milwaukee Tap Water 2026 — Lead Contamination Risk Report',
    description:
      'Milwaukee has thousands of lead service lines still in use. See current lead levels, which neighborhoods are most at risk, and what filter removes lead.',
  },
  cleveland: {
    title: "Cleveland Tap Water 2026 — What's Really in Your Water?",
    description:
      'Cleveland water has multiple contaminants above EPA health guidelines. See the full report, contamination levels, and certified filter recommendations.',
  },
  detroit: {
    title: 'Detroit Tap Water 2026 — Lead & PFAS Contamination Report',
    description:
      'Detroit has a serious lead pipe problem and PFAS contamination. See current levels, health risks, and the exact filter that removes both lead and PFAS.',
  },
  parkersburg: {
    title: 'Parkersburg WV Water 2026 — Historical PFAS Results EPA Limit',
    description:
      "Parkersburg Utility Board historical PFAS monitoring, supplier identification, and official source links. Nearby Lubeck PSD is a separate system.",
  },
  scottsdale: {
    title: 'Scottsdale Tap Water Quality 2026',
    description:
      'Scottsdale water comes from Colorado River and local groundwater. See current PFAS and contaminant levels, and get filter recommendations for your home.',
  },
  nashville: {
    title: 'Nashville Tap Water 2026 — PFAS & Chloramine',
    description:
      'Metro Nashville tap water: Cumberland River source, UCMR5 PFAS, chloramine DBPs. Free 2026 Nashville water report with NSF filter picks.',
  },
  charlotte: {
    title: 'Charlotte Tap Water 2026 — PFAS & Hardness',
    description:
      'Charlotte Water: Catawba River source, UCMR5 PFAS monitoring, regional hardness. Free 2026 Charlotte NC tap water report.',
  },
  'sugar-land': {
    title: 'Sugar Land TX Water 2026 — 672 ppt 6:2 FTS, PFOA at EPA Limit',
    description:
      'EPA UCMR5 found 672 ppt 6:2 FTS in Sugar Land water — the highest peak reading of any large Texas system. PFOA was detected at 4.1 ppt (at the EPA limit). See the full 2026 report and NSF 58 filter picks.',
  },
  miami: {
    title: 'Miami Tap Water 2026 — PFAS, Lead & Full Contamination Report',
    description:
      'Miami-Dade water has PFOS at 33 ppt (8× EPA limit), PFOA, PFHxS, and PFNA all above MCLs. See the full 2026 MDWASA water quality report and filter recommendations.',
  },
  'fort-worth': {
    title: 'Fort Worth TX Water 2026 — PFAS Monitoring & Safety Report',
    description:
      'Fort Worth tap water has PFAS at 102 ppt with PFHxS and PFOS above EPA limits. See the full 2026 contamination report, Trinity River source data, and filter picks for Fort Worth residents.',
  },
  columbus: {
    title: 'Columbus OH Water 2026 — PFAS Monitoring & Safety Report',
    description:
      'Columbus Public Water System has regulated PFAS above EPA limits in UCMR5 monitoring (18 ppt peak). Scioto River source water. See the full 2026 Columbus water quality report and filter recommendations.',
  },
  dallas: {
    title: 'Dallas Tap Water 2026 — PFAS Monitoring & Quality Report',
    description:
      'Dallas water has PFOA, PFOS, and PFHxS above EPA limits and elevated TTHMs from chloramine treatment. See the full 2026 Dallas Water Utilities report and filter picks.',
  },
  sacramento: {
    title: 'Sacramento Water 2026 — PFAS 41 ppt in UCMR5 Monitoring',
    description:
      'Sacramento UCMR5 lists PFAS at 41 ppt (3 results above 2024 limits). 2025 CCR lead 90th percentile is ND. Free 2026 report.',
  },
  pensacola: {
    title: 'Pensacola FL Water 2026 — PFAS at 220 ppt (Eglin AFB Legacy)',
    description:
      'Pensacola/ECUA: 220 ppt 6:2 FTS peak and 4 compounds above 2024 comparison limits, linked to Eglin AFB AFFF. See the 2026 report.',
  },
  fresno: {
    title: 'Fresno Tap Water 2026 — PFAS at 47 ppt & Water Grade',
    description:
      'F grade: Fresno tap water has PFAS at 47 ppt with PFOS, PFOA, and PFHxS above EPA limits. Free 2026 Fresno water quality report from EPA UCMR5 data.',
  },
  austin: {
    title: 'Austin Tap Water 2026 — PFAS at 8.4 ppt & Water Grade',
    description:
      'PFOS above EPA limit: Austin tap water has 8.4 ppt PFAS in UCMR5 monitoring. Free 2026 Austin water quality report with filter picks from EPA data.',
  },
  'fairfax-county': {
    title: 'Fairfax County Tap Water 2026 — PFAS at 21.9 ppt',
    description:
      'PFOA and PFOS above EPA MCLs: Fairfax County area water tested at 21.9 ppt PFAS. Free 2026 Northern Virginia water quality report from EPA data.',
  },
  seattle: {
    title: 'Seattle Tap Water 2026 — PFAS & Chloramine',
    description:
      'Seattle Public Utilities: UCMR5 PFAS snapshot, chloramine disinfection, and Pacific Northwest source water. Free 2026 report with grade and NSF filter picks.',
  },
  denver: {
    title: 'Denver Tap Water 2026 — PFAS, Hardness & Water Grade',
    description:
      'Denver Water: mountain source water with hardness and UCMR5 PFAS monitoring. Free 2026 Denver tap water report from EPA data.',
  },
  atlanta: {
    title: 'Atlanta Water Contamination: 2026 Tap Report',
    description:
      'Atlanta water contamination context: Chattahoochee source, UCMR5 PFAS, chloramine DBPs. Free 2026 report — not a current alert or tap test.',
  },
  minneapolis: {
    title: 'Minneapolis Tap Water 2026 — Lead Risk & PFAS',
    description:
      'Minneapolis tap water: Mississippi River source, lead service line risk in older homes, UCMR5 PFAS. Free 2026 report and filter picks.',
  },
  portland: {
    title: 'Portland OR Tap Water 2026 — PFAS & Bull Run Source',
    description:
      'Portland Bull Run tap water: low chlorine taste, UCMR5 PFAS monitoring, regional hardness. Free 2026 Portland water report.',
  },
  'las-vegas': {
    title: 'Las Vegas Tap Water 2026 — Hardness & PFAS',
    description:
      'Las Vegas Valley Water: Colorado River source, very hard water, UCMR5 PFAS snapshot. Free 2026 Las Vegas tap water report.',
  },
  baltimore: {
    title: 'Baltimore Water Testing: Free & Certified Options (2026)',
    description:
      'City water testing in Baltimore MD: certified lab or mail-in kit, Ashburton Lab, free ZIP snapshot. Not a lab; we do not sell tests.',
  },
  tampa: {
    title: 'Tampa Tap Water 2026 — PFAS & Chloramine',
    description:
      'Tampa Bay Water: Florida chloramine treatment, UCMR5 PFAS, hardness. Free 2026 Tampa tap water quality report.',
  },
  'st-louis': {
    title: 'St. Louis Tap Water 2026 — Lead Pipes & PFAS',
    description:
      'St. Louis tap water: Mississippi River source, lead service line concern, UCMR5 PFAS monitoring. Free 2026 report.',
  },
  'san-diego': {
    title: 'San Diego Tap Water 2026 — PFAS & Hardness',
    description:
      'San Diego imported Colorado River water: hardness, chloramine, UCMR5 PFAS. Free 2026 San Diego water quality report.',
  },
  orlando: {
    title: 'Orlando Tap Water Quality 2026',
    description:
      'Orlando Utilities Commission: Florida groundwater blend, chloramine, UCMR5 PFAS. Free 2026 Orlando tap water report.',
  },
  'new-orleans': {
    title: 'New Orleans Tap Water 2026 — Lead & DBP Report',
    description:
      'New Orleans Sewerage & Water Board: Mississippi River source, lead and disinfection byproduct concerns. Free 2026 report.',
  },
  pittsburgh: {
    title: 'Pittsburgh Tap Water 2026 — Lead & PFAS',
    description:
      'Pittsburgh Water: Allegheny River source, lead service lines, UCMR5 PFAS. Free 2026 Pittsburgh tap water report.',
  },
  'san-jose': {
    title: 'San Jose Tap Water 2026 — PFAS & Chromium-6',
    description:
      'San Jose tap water: South Bay blend, California health guideline concerns, UCMR5 PFAS. Free 2026 report.',
  },
};

/** H1 copy for priority city pages — matches city water-quality SERP intent */
export const PRIORITY_CITY_H1: Record<string, string> = {
  gaithersburg: 'Gaithersburg Water Quality & Testing: City vs Well',
  'san-antonio': 'PFAS in San Antonio Water: Contamination & Hardness',
  raleigh: 'What is in Raleigh Tap Water?',
  houston: 'What is in Houston Tap Water?',
  baltimore: 'Baltimore Water Testing: Free & Certified Options',
  chicago: 'What is in Chicago Tap Water?',
  phoenix: 'What is in Phoenix Tap Water?',
  'new-york': 'What is in New York City Tap Water?',
  'los-angeles': 'What is in Los Angeles Tap Water?',
  philadelphia: 'What is in Philadelphia Tap Water?',
  'san-diego': 'What is in San Diego Tap Water?',
  'sugar-land': 'What is in Sugar Land Tap Water?',
  miami: 'What is in Miami Tap Water?',
  'fort-worth': 'What is in Fort Worth Tap Water?',
  columbus: 'What is in Columbus Tap Water?',
  dallas: 'What is in Dallas Tap Water?',
  sacramento: 'What is in Sacramento Tap Water?',
  pensacola: 'What is in Pensacola Tap Water?',
  fresno: 'What is in Fresno Tap Water?',
  austin: 'What is in Austin Tap Water?',
  'fairfax-county': 'What is in Fairfax County Tap Water?',
  stamford: 'What is in Stamford Tap Water?',
  'jersey-city': 'Jersey City Tap Water Quality 2026',
  indianapolis: 'Indianapolis Tap Water Quality 2026',
  atlanta: 'Atlanta Water Contamination: 2026 Tap Report',
  nashville: 'What is in Nashville Tap Water?',
  'kansas-city': 'What is in Kansas City Tap Water?',
  richmond: 'What is in Richmond Tap Water?',
  parkersburg: 'What is in Parkersburg Tap Water?',
};

type PriorityCityRecord = {
  name: string;
  state: string;
  zip?: string;
  system?: string;
  issues: string[];
  urgency: 'high' | 'medium' | 'low';
  pwsid: string;
};

/** Grade + key-finding SERP titles for dedicated city routes */
export function metadataForPriorityCity(
  slug: string,
  city?: PriorityCityRecord,
  pfas?: CityPfasSnapshot
): Metadata | null {
  const seo = PRIORITY_CITY_SEO[slug];
  if (!seo) return null;

  if (city) {
    return buildCityPageMetadata(
      slug,
      city,
      pfas ?? getCityPfasData(resolveCityPwsid(slug, city.pwsid, city.zip)),
      seo,
    );
  }

  const canonical = `https://watercheckup.com/water/${slug}`;
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical },
    openGraph: {
      title: seo.title,
      description: seo.description,
    },
  };
}
