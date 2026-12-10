/**
 * Hand-tuned title + meta description for URLs with high impressions / low CTR (GSC).
 * City pages default to `lib/serp-copy.ts`; an entry here wins when present.
 * When set, these replace default blog / rankings / utility / city SEO for SERP snippets.
 *
 * Keep `/blog/best-water-filter-pitcher-2025`. A 2026 slug redirect would
 * abandon a URL that already ranks. Title, H1, and description target real
 * pitcher queries (no Anker wording).
 */
export type CtrSerpCopy = {
  title: string;
  description: string;
};

export const CTR_SERP_OVERRIDES: Record<string, CtrSerpCopy> = {
  '/blog/san-antonio-water-quality': {
    title: 'San Antonio Water Quality: SAWS Hardness & PFAS',
    description:
      'San Antonio water quality from SAWS and EPA data: hardness, radium, and PFAS monitoring. Not a tap test — see the city report and PFAS guide.',
  },
  '/blog/pfas-in-san-antonio-water': {
    title: 'PFAS in San Antonio Water: 2026 EPA UCMR5 Data',
    description:
      'PFAS in San Antonio water: UCMR5 compounds for SAWS (TX0150018), how they compare with EPA limits, and NSF 58 filter options.',
  },
  '/blog/best-water-filter-for-lead-removal': {
    title: 'Best Water Filters for Lead (NSF/ANSI 53): 2026 Comparison',
    description:
      'Top-rated NSF 53 lead and PFAS water filters — affordable 2026 picks, certified comparison, and buy links. G3P600 is the under-sink top pick.',
  },
  '/blog/best-water-filter-hard-water': {
    title: 'Hard Water Filter vs Softener (2026 Guide)',
    description:
      'A hard water filter, water filter for hard water, and hardness water filter are not the same as a softener. Compare filters, softeners, and conditioners.',
  },
  '/blog/best-countertop-water-filter': {
    title: 'Best Countertop Water Filter 2026 (PFAS)',
    description:
      'Best countertop water filter for 2026 — PFAS-free drinking water and taste. Pitcher vs countertop RO, with NSF evidence and replacement-cost assumptions.',
  },
  '/blog/best-shower-filter-2026': {
    title: 'Best Shower Filter 2026: Chlorine vs Chloramine',
    description:
      'Do shower filters work? Compare 2026 picks for chlorine, chloramine, and hard water. NSF 177, ZIP report, and honest limits.',
  },
  '/blog/best-water-filter-pitcher-2025': {
    title: 'Best Water Filter Pitchers 2026: Lead & PFAS Claims Compared',
    description:
      'Compare the best water filter pitchers of 2026 by certified lead and PFAS claims, cartridge life, and what they actually remove — not a lab test.',
  },
  '/blog/waterdrop-g3p600-vs-aquasana-smartflow': {
    title: 'Aquasana vs Waterdrop: 2026 Comparison & Verdict',
    description:
      'Aquasana vs Waterdrop in 2026: G3P600 is the current buy. SmartFlow listings were unavailable. Compare flow, NSF/ANSI 58 claims, and who each filter fits.',
  },
  '/blog/reverse-osmosis-vs-distilled-water': {
    title: 'Distilled vs RO Water: Which Should You Drink? (2026)',
    description:
      'Distilled vs reverse osmosis: RO for daily drinking; distillers for small-batch low TDS. NSF/ANSI 58 is a reduction standard — confirm listed claims.',
  },
  '/blog/hard-water-explained-scale-softeners-and-your-taps': {
    title: 'What Is Hard Water? Scale, Softeners & Your Taps',
    description:
      'Hard water is calcium and magnesium — not a health hazard. How to read hardness, when a softener helps, and when drinking-water RO is separate.',
  },
  '/blog/water-testing-annapolis-anne-arundel-chestertown-md': {
    title: 'Water Testing in Annapolis, Anne Arundel & Chestertown',
    description:
      'How to get water tested in Annapolis, Anne Arundel County, and Chestertown, MD: city vs well, MDE labs, and mail-in kits. We do not sell tests.',
  },
  '/water/gaithersburg': {
    title: 'Gaithersburg, MD Tap Water Quality Report (2026): WSSC Water, PFAS & Lead',
    description:
      'Is Gaithersburg tap water safe? EPA data for WSSC Water: PFAS, lead and hardness, plus how to test city or well water. Free zip code report.',
  },
  '/water/san-antonio': {
    title: 'PFAS in San Antonio Water: Quality & Contamination',
    description:
      'San Antonio water quality and contamination: 3 PFAS compounds in SAWS UCMR5, ~272 mg/L hardness. Free ZIP-code snapshot — PFAS guide, not a tap test.',
  },
  '/water/raleigh': {
    title: 'Is Raleigh Tap Water Safe? 2026 PFAS Report',
    description:
      "Is Raleigh tap water safe? City of Raleigh UCMR5 lists PFOS 5.6 ppt — a monitoring result above one of EPA's 2024 PFAS limits. Not a tap test.",
  },
  '/water/baltimore': {
    title: 'Baltimore Water Testing: Free & Certified Options (2026)',
    description:
      'City water testing in Baltimore MD: certified lab or mail-in kit, Ashburton Lab, free ZIP snapshot. Not a lab; we do not sell tests.',
  },
  '/water/jersey-city': {
    title: 'Is Jersey City Tap Water Safe to Drink? 2026',
    description:
      'Is Jersey City tap water safe to drink? EPA snapshot, lead from older plumbing, and NSF filter picks. A CCR is not a test of your faucet.',
  },
  '/water/indianapolis': {
    title: 'Is Indianapolis Tap Water Safe to Drink? 2026',
    description:
      'Is Indianapolis water safe to drink? Citizens Water EPA snapshot, nitrates, DBPs, lead lines, and NSF filter picks — not a household tap test.',
  },
  '/water/atlanta': {
    title: 'Atlanta Water Contamination: 2026 Tap Report',
    description:
      'Atlanta water contamination context: Chattahoochee source, UCMR5 PFAS, chloramine DBPs. Free 2026 report — not a current alert or tap test.',
  },
  '/utilities/md/annapolis': {
    title: 'Annapolis Well Water Testing: Certified Labs',
    description:
      'Annapolis well water testing: certified lab or mail-in kit, city wells vs private well, Maryland labs. WaterCheckup is not a lab.',
  },
  '/utilities/md/maryland-city-anne-arundel-co': {
    title: 'City Water Testing Anne Arundel County (2026)',
    description:
      'City water testing in Anne Arundel County: Maryland City PWS vs county water vs wells, MDE certified labs, and a free ZIP report.',
  },
  '/utilities/md/town-of-chestertown': {
    title: 'Chestertown MD Water Testing (2026)',
    description:
      'Chestertown MD water testing: not a testing company. Town CCR, 410-778-0500 for lead questions, Maryland certified labs, and a ZIP report.',
  },
  '/worst-lead': {
    title: 'Worst Lead in Tap Water by City (2026)',
    description:
      'Lead in tap water by city in 2026 — ranked by lead-pipe risk and WaterCheckup score, not measured ppb at every tap. See your city’s pipes and filters.',
  },
  '/rankings': {
    title: 'Worst Tap Water in the US by State & City (2026 EPA Data)',
    description:
      'See which states and cities have the worst tap water in 2026, based on EPA records. The list starts with the worst. Then check your ZIP for your utility.',
  },
  '/water/stamford': {
    title: 'Is Stamford Tap Water Safe? 2026 Report',
    description:
      'Is Stamford tap water safe? 2026 Aquarion report: PFAS context, lead in older plumbing, and NSF filter picks. Free ZIP snapshot — not a tap test.',
  },
  '/pfas': {
    title: 'PFAS in Tap Water: EPA Limits & ZIP Check (2026)',
    description:
      'What PFAS are, EPA 2024 limits (4 ppt PFOA/PFOS), health effects, and certified filters. Check PFAS in your tap water by ZIP code — free lookup.',
  },
  '/does-reverse-osmosis-remove-pfas': {
    title: 'Does Reverse Osmosis Remove PFAS? Yes, If Listed',
    description:
      'Yes. RO with a listed PFOA/PFOS claim under NSF/ANSI 53 or 58 reduces PFAS. NSF/ANSI 58 alone is not a PFAS listing. Check maintenance and the listing.',
  },
  '/watercheckup-vs-ewg': {
    title: 'Legal Limits vs EWG Health Guidelines (2026)',
    description:
      'EWG flags tap water against its own health guidelines. WaterCheckup reports EPA legal limits and monitoring records. Same water, different benchmarks.',
  },
  '/lead': {
    title: 'Lead in Tap Water: EPA Limits, Pipes & ZIP Check',
    description:
      'Lead has no safe level (EPA MCLG of 0). See how pipes add lead, EPA action levels, NSF 53/58 filters, and check your water by ZIP code — free.',
  },
  '/water/state/maryland': {
    title: 'Maryland Water Quality: PFAS, Lead & City Testing (2026)',
    description:
      'Maryland tap water by city: Baltimore lead lines, WSSC PFAS monitoring, and Gaithersburg well vs city testing. Check your ZIP code — free EPA snapshot.',
  },
  '/blog/what-water-filter-removes-pfas': {
    title: 'What Water Filter Removes PFAS? RO vs Pitchers',
    description:
      'RO certified for PFOA/PFOS (NSF/ANSI 53 or 58) reduces PFAS. Many basic pitchers aren’t certified for PFAS — check the listing. Free ZIP report.',
  },
  '/blog/best-ro-system-for-pfas-removal': {
    title: 'Does Reverse Osmosis Remove PFAS? Yes — If Listed',
    description:
      'Yes. RO certified for PFOA/PFOS (NSF/ANSI 53 or 58) reduces PFAS. Many basic pitchers aren’t certified for PFAS — check the listing. Free ZIP report.',
  },
  '/blog/is-new-york-city-tap-water-safe-2026': {
    title: 'Is NYC Tap Water Safe in 2026? Lead, PFAS & What to Know',
    description:
      'Great source water — older buildings can still add lead at the tap. PFAS monitoring, DEP context, and filter picks for NYC renters & owners.',
  },
  '/blog/best-water-filter-gaithersburg-md': {
    title: 'Best Water Filter for Gaithersburg MD: WSSC PFAS Picks',
    description:
      'Gaithersburg WSSC water has PFAS detections, DBPs and older-home lead risk. Compare NSF 58 RO, renter and under-sink picks for 2026.',
  },
  '/pfoa-at-epa-limit': {
    title: 'Cities Where PFOA Hit the EPA 4 ppt Limit (2026)',
    description:
      'Historical UCMR5 peaks compared with compound benchmarks. Supplier identity and sampling context matter; peaks are not official compliance findings.',
  },
  '/utilities/nc/greensboro-townsend': {
    title: 'Is Greensboro Townsend Water Safe? 2026 EPA Report',
    description:
      'Greensboro area public water system: violations snapshot, UCMR5 PFAS testing, population served & certified filter recommendations. Free report.',
  },
  '/well': {
    title: 'How to Test Well Water: Certified Lab or Mail-In Kit',
    description:
      'Find an EPA-listed certified lab or a Tap Score mail-in kit. Filter-company free tests are often sales visits. We do not sell tests.',
  },
  '/blog/how-to-test-your-tap-water-mail-in-labs-explained': {
    title: 'Water Testing Near Me: Certified Lab or Mail-In Kit',
    description:
      'Water testing near you: EPA/state certified labs or a Tap Score mail-in kit. Filter-company free tests are often sales visits. We do not sell tests.',
  },
};

/** Owner-approved SERP titles that may exceed SERP_TITLE_MAX. */
export const CTR_SERP_TITLE_MAX_EXCEPTIONS = new Set([
  '/water/gaithersburg',
]);

export function getCtrSerpOverride(path: string): CtrSerpCopy | undefined {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return CTR_SERP_OVERRIDES[normalized];
}
