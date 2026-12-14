import React from 'react';
import type { Post } from './post-types';
import { commercialPost } from './commercial-guide-data';
import { blogPostDateFields } from '@/lib/blog-post-dates';
import { amazonDpUrl } from '@/lib/amazon-affiliate';
import { tapScoreUrl } from '@/lib/simplelab-links';
import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';

const WATERDROP = 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb';
const AMAZON_TAG = 'watercheckup-20';
// Shared top-3 pick sets used across blog posts
const TOP_3_RO = [

  { product: 'Waterdrop G3P600 RO', brand: 'Waterdrop', price: 'Check current price', reason: 'Tankless design with smart LED faucet. IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976), 600 GPD. Best value under-sink RO.', link: `https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb`, amazon: '', badge: 'BEST VALUE' },
  { product: "Epic Smart Shield", brand: "Epic Water Filters", price: "Check current price", reason: "Carbon-block under-sink filter connecting to the existing cold-water line. No RO drain or dedicated faucet. Not reverse osmosis or a softener; check the exact model’s performance data for your concern.", link: "https://www.epicwaterfilters.com/products/epic-smart-shield-under-sink-water-filter-system", amazon: "https://www.amazon.com/dp/B076S1W5QY?tag=watercheckup-20", badge: "DIRECT-CONNECT CARBON" },
];
const TOP_3_LEAD = [
  { product: 'Clearly Filtered 10-Cup Pitcher', brand: 'Clearly Filtered', price: 'Check current price', reason: 'NSF/ANSI 42 and 372 certified. Broader PFAS, lead, and 53/401/P473 figures are published lab tests, not NSF listings.', link: amazonDpUrl('B0DFC22BHT'), amazon: `https://www.amazon.com/dp/B0DFC22BHT?tag=${AMAZON_TAG}`, badge: 'BEST FOR LEAD + PFAS' },

  { product: 'ZeroWater 10-Cup Pitcher', brand: 'ZeroWater', price: 'Check current price', reason: 'NSF 42/53 certified. Reduces lead and chromium to zero. Includes TDS meter. Budget-friendly renter option.', link: 'https://zerowater.com/collections/water-filter-pitchers-dispensers', amazon: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON_TAG}`, badge: 'BEST VALUE' },
];
const TOP_3_PITCHER = [
  { product: 'Clearly Filtered 10-Cup Pitcher', brand: 'Clearly Filtered', price: 'Check current price', reason: 'NSF/ANSI 42 and 372 certified. Broader PFAS, lead, and 53/401/P473 figures are published lab tests, not NSF listings.', link: amazonDpUrl('B0DFC22BHT'), amazon: `https://www.amazon.com/dp/B0DFC22BHT?tag=${AMAZON_TAG}`, badge: 'EDITORS PICK' },
  { product: 'Waterdrop PT-07B Pitcher', brand: 'Waterdrop', price: 'Check current price', reason: 'Certified NSF/ANSI 42 and 372 only. Chlorine/taste; PFOA/PFOS reduction is third-party lab testing, not NSF 53 or certified lead reduction. No installation needed.', link: 'https://www.waterdropfilter.com/products/water-pitcher-with-filter?ref=anbyjkqb', amazon: '', badge: 'BEST VALUE' },
  { product: 'ZeroWater 10-Cup Pitcher', brand: 'ZeroWater', price: 'Check current price', reason: 'Reduces TDS to zero. NSF 42/53. Removes lead, chromium, and arsenic. Comes with a TDS testing meter.', link: 'https://zerowater.com/collections/water-filter-pitchers-dispensers', amazon: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON_TAG}`, badge: 'REMOVES TDS' },
];
const TOP_3_PFAS = [
  {
    product: 'Clearly Filtered Water Pitcher',
    brand: 'Clearly Filtered',
    price: 'Check current price',
    reason:
      'NSF/ANSI 42 and 372 certified. Broader PFAS figures are published lab tests, not NSF listings. Most basic pitcher filters don\'t publish PFAS data — this one does.',
    link: amazonDpUrl('B0DFC22BHT'),
    amazon: `https://www.amazon.com/dp/B0DFC22BHT?tag=${AMAZON_TAG}`,
    badge: 'PITCHER',
  },
  {
    product: "AquaTru Classic Countertop RO",
    brand: "AquaTru",
    price: "Check current price",
    reason:
      "Countertop reverse osmosis without plumbing changes. Requires an outlet, manual tank refills and cleaning. Check the exact Classic model’s performance data and replacement costs.",
    link: "https://aquatru.com/products/countertop-reverse-osmosis-water-purifier",
    amazon: "https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20",
    badge: "COUNTERTOP RO",
  },
  {
    product: 'Waterdrop G3P600',
    brand: 'Waterdrop',
    price: 'Check current price',
    reason:
      'Tankless RO, 600 GPD. IAPMO R&T lists WD-G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976).',
    link: WATERDROP,
    amazon: '',
    badge: 'UNDER-COUNTER',
  },
];
const PFAS_FILTER_FAQ = [
  {
    q: 'What water filters remove PFAS?',
    a: 'Reverse osmosis systems and activated carbon filters certified for PFAS removal are the most effective. The Waterdrop G3P600 and AquaTru Classic countertop RO are the current RO options; Waterdrop K19-S is discontinued. The Clearly Filtered pitcher is the best no-install option with published PFAS lab tests (NSF 42/372 certified). Check current prices.',
  },
  {
    q: 'Do Brita or PUR filters remove PFAS?',
    a: 'Many basic Brita and PUR pitcher filters aren’t certified for PFAS, so check the listing for the exact cartridge. Some pitcher cartridges carry NSF/ANSI 53 PFOA/PFOS certification. Reverse osmosis with a listed PFOA/PFOS claim is the broader option.',
  },
  {
    q: 'What are PFAS and why are they dangerous?',
    a: 'PFAS, or per- and polyfluoroalkyl substances, are a group of man-made chemicals used in industrial and consumer products since the 1940s. They are called forever chemicals because they do not break down in the environment or the human body. Exposure has been linked to cancer, thyroid disease, immune system disruption, and developmental issues in children.',
  },
  {
    q: 'How do I know if my tap water has PFAS?',
    a: 'You can check your city\'s PFAS levels for free at WaterCheckup.com, which pulls data from EPA databases including the UCMR5 PFAS testing program. You can also order a certified mail-in lab test for the most accurate results.',
  },
  {
    q: 'Is reverse osmosis the best way to remove PFAS?',
    a: 'RO systems certified for PFOA/PFOS reduction (under NSF/ANSI 58 or 53) are the most consistent option. NSF/ANSI 58 alone does not certify PFAS reduction. Some carbon pitchers carry NSF/ANSI 53 PFOA/PFOS — check the listing.',
  },
] as const;


const h2Style: React.CSSProperties = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '56px 0 18px', lineHeight: 1.3 };
const h3Style: React.CSSProperties = { fontSize: 18, fontWeight: 700, color: '#e2e8f0', margin: '40px 0 14px' };
const pStyle: React.CSSProperties = { margin: '0 0 20px', color: '#cbd5e1', lineHeight: 1.85 };
const strongStyle: React.CSSProperties = { color: '#e2e8f0', fontWeight: 700 };
const calloutStyle: React.CSSProperties = { margin: '40px 0', padding: '18px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 10, fontSize: 15, color: '#cbd5e1', lineHeight: 1.75 };
const warnStyle: React.CSSProperties = { margin: '40px 0', padding: '18px 22px', background: '#ef444410', border: '1px solid #ef444430', borderRadius: 10, fontSize: 15, color: '#cbd5e1', lineHeight: 1.75 };
const linkStyle: React.CSSProperties = { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' };

export const EXTRA_POSTS_3: Record<string, Post> = {
  'is-tap-water-safe-to-drink': {
    title: 'Is Tap Water Safe to Drink? The Honest Answer by City and Water Source',
    excerpt: 'Most US tap water meets federal standards — but "meets standards" and "safe" are not the same thing. Here is what the data actually shows.',
    seo: {
      title: 'Is Tap Water Safe to Drink? The Honest Answer (2026)',
      description: 'Most US tap water meets EPA standards — but 200 million Americans have PFAS in their water and 9 million homes still have lead pipes. Here\'s what "safe" actually means for your city.',
      canonical: 'https://watercheckup.com/blog/is-tap-water-safe-to-drink',
      openGraph: {
        title: 'Is Tap Water Safe to Drink? The Honest Answer (2026)',
        description: 'Most US tap water meets EPA standards — but 200 million Americans have PFAS in their water and 9 million homes still have lead pipes. Here\'s what "safe" actually means for your city.',
      },
    },
    ...blogPostDateFields('is-tap-water-safe-to-drink', '2026-04-15'),
    readTime: '9 min read',
    badge: 'Safety',
    badgeColor: '#ef4444',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'The short answer: for most Americans on public water systems, tap water is ',
        React.createElement('strong', { style: strongStyle }, 'probably safe in the short term'),
        '. But "probably safe" and "safe" are not the same thing — and the long-term picture is more complicated than regulators typically acknowledge.'
      ),
      React.createElement('p', { style: pStyle },
        'This guide breaks down what "safe" actually means under federal law, where the gaps are, and how to find out what is specifically in your water.'
      ),

      React.createElement('h2', { style: h2Style }, 'What "Safe" Means Under US Law'),
      React.createElement('p', { style: pStyle },
        'The EPA regulates tap water through the Safe Drinking Water Act (SDWA). It sets Maximum Contaminant Levels (MCLs) for about 90 contaminants. If your public water system\'s water meets all MCLs, it is legally considered safe.'
      ),
      React.createElement('p', { style: pStyle },
        'The problem: there are ',
        React.createElement('strong', { style: strongStyle }, 'over 90,000 chemicals'),
        ' registered for use in the US. The EPA has set limits for 90 of them. Many contaminants — including PFAS until 2024 — had no legal limit at all for decades despite known health risks. "Meets federal standards" means your water is tested against a specific list, not that it contains nothing harmful.'
      ),
      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#ef4444' } }, '⚠ The regulation gap: '),
        'PFAS compounds contaminate the tap water of over 200 million Americans. The EPA set its first-ever PFAS limits in 2024 — 80 years after these chemicals entered widespread use — and public water systems have until 2029 to comply. Many other contaminants are in a similar position. Separately, the Lead and Copper Rule Improvements require lead service line replacement within 10 years.'
      ),

      React.createElement('h2', { style: h2Style }, 'Who Has the Biggest Risk'),
      React.createElement('h3', { style: h3Style }, 'Well water users'),
      React.createElement('p', { style: pStyle },
        'If you use a private well, the EPA\'s tap water standards do not apply to you. Your water is not tested or regulated at the federal level. Contaminants including bacteria, nitrates, arsenic, radon, and PFAS can be present at any level with no enforcement mechanism. If you are on a well and have never tested your water, you should.'
      ),
      React.createElement('h3', { style: h3Style }, 'Older homes with lead pipes'),
      React.createElement('p', { style: pStyle },
        'Lead does not come from the water source — it comes from aging pipes and fixtures. The EPA estimates ',
        React.createElement('strong', { style: strongStyle }, '9 to 12 million homes'),
        ' still have lead service lines connecting them to the water main. Even if your public water system reports lead-free water at the treatment plant, it can pick up lead between there and your tap.'
      ),
      React.createElement('h3', { style: h3Style }, 'Communities near industrial sites or military bases'),
      React.createElement('p', { style: pStyle },
        'PFAS contamination is highly concentrated near military bases that used AFFF firefighting foam, industrial manufacturing plants, and landfills. If you live within 10 miles of any of these, your risk of PFAS in tap water is significantly elevated.'
      ),

      React.createElement('h2', { style: h2Style }, 'How to Check Your Specific Tap Water'),
      React.createElement('p', { style: pStyle },
        'Enter your ZIP code on WaterCheckup to pull live EPA data for your exact water system. You\'ll see detected contaminants, violation history, and how your levels compare to both federal limits and more protective health thresholds.'
      ),
      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'What to look for in your report: '),
        'Any violation in the past 3 years, any PFAS detection above 4 ppt, lead above 5 ppb, nitrates above 5 mg/L (especially if you have infants), and any health-based violation (not just paperwork violations).'
      ),

      React.createElement('h2', { style: h2Style }, 'What Actually Removes Tap Water Contaminants'),
      React.createElement('p', { style: pStyle },
        'If your water report shows concerns, here is what works:'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Reverse osmosis (NSF 58 certified)'),
        ' removes the widest range of contaminants: PFAS, lead, arsenic, nitrates, chromium-6, fluoride, and microplastics. It is the most comprehensive option for drinking water.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Solid carbon block filters (NSF 53 certified)'),
        ' remove lead, PFAS, chlorine, and VOCs without wasting water. More practical for renters or those who want a simpler solution.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Standard pitcher filters'),
        ' (basic Brita, PUR standard) reduce chlorine taste but do not remove lead, PFAS, nitrates, or arsenic. Do not rely on them for health protection without checking the specific certifications of the cartridge.'
      ),
    ),
  },

  'why-does-tap-water-taste-bad': {
    title: "Why Does My Tap Water Taste Bad? The 7 Most Common Causes",
    excerpt: "Chlorine, sulfur, metal, earthy — bad water taste usually has a specific cause. Here is how to diagnose it and what actually fixes each one.",
    ...blogPostDateFields('why-does-tap-water-taste-bad', '2026-04-16'),
    readTime: '7 min read',
    badge: 'Guides',
    badgeColor: '#22c55e',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'Bad-tasting tap water is one of the most common reasons people switch to bottled water — spending thousands of dollars a year on something that can almost always be fixed at the tap for a fraction of the cost. The key is diagnosing the specific cause, because different tastes have different solutions. Chlorine vs chloramine still matters in 2026: check your CCR, then pick NSF 42 carbon for free chlorine or catalytic carbon / vitamin C for chloramine. Current pitcher options: Waterdrop PT-07B (NSF 42/372 only); ZeroWater 10-cup (NSF 42/53). Check current prices.'
      ),

      React.createElement('h2', { style: h2Style }, '1. Chlorine or Bleach Taste'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'What it is:'),
        ' Water public water systems add chlorine to kill bacteria. The taste varies — some people find it mild, others find it overwhelming, especially right after a public water system flushes its lines.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Fix:'),
        ' Any NSF 42-certified carbon filter will remove chlorine taste effectively. Pitcher filters, faucet filters, and under-sink filters all work. Letting water sit uncovered in the fridge for 30 minutes also allows chlorine to off-gas.'
      ),

      React.createElement('h2', { style: h2Style }, '2. Chloramine (Swimming Pool Smell)'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'What it is:'),
        ' Many public water systems switched from chlorine to chloramine (chlorine + ammonia) because it lasts longer in the distribution system. Chloramine has a distinct "swimming pool" or chemical smell that is harder to remove than chlorine.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Fix:'),
        ' Chloramine requires a catalytic carbon filter — standard carbon filters do not remove it efficiently. Look for filters specifically rated for chloramine, or use an under-sink RO system which removes it completely.'
      ),

      React.createElement('h2', { style: h2Style }, '3. Metallic or Bitter Taste'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'What it is:'),
        ' A metallic taste almost always indicates dissolved metals — usually copper from aging pipes, zinc from galvanized fittings, or in worse cases, lead. It can also come from high total dissolved solids (TDS) or iron in well water.'
      ),
      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#ef4444' } }, '⚠ If you taste metal: '),
        'Run your cold water for 30 seconds before using it (especially first thing in the morning) to flush water that sat in pipes overnight. Then test for lead — metallic taste alone is not a reliable indicator, but it warrants investigation.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Fix:'),
        ' NSF 53-certified carbon block or RO system. Both remove copper, zinc, and lead. A ZeroWater pitcher also removes TDS to near zero, eliminating mineral-related metallic taste.'
      ),

      React.createElement('h2', { style: h2Style }, '4. Rotten Egg or Sulfur Smell'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'What it is:'),
        ' Hydrogen sulfide gas, produced by sulfur bacteria in groundwater or in water heaters with magnesium anode rods. Most common in well water. Usually harmless at low levels but unpleasant.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Fix:'),
        ' Oxidation filter or activated carbon. If it\'s only in hot water, the issue is your water heater anode rod — replacing a magnesium rod with an aluminum one usually solves it.'
      ),

      React.createElement('h2', { style: h2Style }, '5. Earthy, Musty, or Fishy Taste'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'What it is:'),
        ' Geosmin and 2-methylisoborneol (MIB) — compounds produced by algae and cyanobacteria in reservoirs. Completely harmless but intensely unpleasant. Most common in late summer when algae blooms peak in source water.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Fix:'),
        ' Activated carbon filters remove geosmin and MIB effectively. The taste is usually seasonal — if it appears in summer and fades in fall, this is almost certainly the cause.'
      ),

      React.createElement('h2', { style: h2Style }, '6. Salty or Brackish Taste'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'What it is:'),
        ' High TDS (total dissolved solids), road salt contamination in shallow wells, or water softeners adding sodium. In coastal areas, saltwater intrusion into aquifers is an increasing problem as sea levels rise.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Fix:'),
        ' Reverse osmosis is the most effective solution — it removes dissolved salts and minerals completely. Standard carbon filters do not remove TDS or sodium.'
      ),

      React.createElement('h2', { style: h2Style }, '7. Flat or Stale Taste'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'What it is:'),
        ' Water that has sat in pipes for a long time, or water that has been filtered by RO (which removes minerals that give water its "fresh" taste). High CO2 from certain source waters can also make water taste flat.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Fix:'),
        ' Run your tap for 30 seconds before using water that has sat overnight. If you use an RO system, add a remineralization filter to add calcium and magnesium back in — this dramatically improves taste.'
      ),

      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'Quick diagnosis: '),
        'Chemical/bleach → chlorine or chloramine. Metallic/bitter → dissolved metals or high TDS. Rotten egg → hydrogen sulfide. Earthy/musty → algae compounds. Salty → high TDS or sodium. The fix depends on correctly identifying the cause.'
      ),
      React.createElement('p', { style: pStyle },
        'Want a next step? ',
        React.createElement('a', { href: '/', style: linkStyle }, 'Check your ZIP'),
        ' for a free tap-water snapshot, or ',
        React.createElement('a', { href: '/quiz', style: linkStyle }, 'take the filter quiz'),
        '.',
      ),
    ),
  },

  'fluoride-in-tap-water-safe-or-not': {
    title: "Fluoride in Tap Water: Is It Safe? What the Latest Research Shows",
    excerpt: "Fluoride has been added to US tap water since 1945. New research has reopened the safety debate. Here is what the science actually says.",
    seo: {
      title: 'Is Fluoride in Tap Water Safe? The Real Answer (2026)',
      description:
        'Fluoride in tap water is controversial but the science is clear. A 30-year water treatment expert breaks down the real risks, benefits, and whether you should filter it out.',
      canonical: 'https://watercheckup.com/blog/fluoride-in-tap-water-safe-or-not',
      openGraph: {
        title: 'Is Fluoride in Tap Water Safe? The Real Answer (2026)',
        description:
          'Fluoride in tap water is controversial but the science is clear. A 30-year water treatment expert breaks down the real risks, benefits, and whether you should filter it out.',
      },
    },
    ...blogPostDateFields('fluoride-in-tap-water-safe-or-not', '2026-04-17'),
    readTime: '8 min read',
    badge: 'Health',
    badgeColor: '#f59e0b',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'Fluoride in drinking water is one of the longest-running debates in public health. On one side: decades of research showing reduced tooth decay. On the other: a growing body of research raising questions about neurological effects at certain exposure levels. This guide gives you the facts from both sides.'
      ),

      React.createElement('h2', { style: h2Style }, 'Why Fluoride Is Added to Water'),
      React.createElement('p', { style: pStyle },
        'Community water fluoridation began in Grand Rapids, Michigan in 1945. The goal was to use an inexpensive, scalable method to reduce dental cavities — a major public health problem at the time, particularly in low-income communities without access to dental care.'
      ),
      React.createElement('p', { style: pStyle },
        'The CDC lists community water fluoridation as one of the 10 great public health achievements of the 20th century. Peer-reviewed studies consistently show a ',
        React.createElement('strong', { style: strongStyle }, '25% reduction in tooth decay'),
        ' in fluoridated communities. About 73% of the US population served by public water systems receives fluoridated water.'
      ),

      React.createElement('h2', { style: h2Style }, 'The Current Recommended Level'),
      React.createElement('p', { style: pStyle },
        'The US Public Health Service recommends ',
        React.createElement('strong', { style: strongStyle }, '0.7 mg/L'),
        ' as the optimal fluoride level — reduced from the previous range of 0.7–1.2 mg/L in 2015 based on newer research. The EPA\'s enforceable maximum is 4.0 mg/L, with a secondary non-enforceable limit of 2.0 mg/L for cosmetic effects (dental fluorosis). Those numbers are unchanged in 2026; they are separate from the 2024 PFAS MCLs. Pitcher filters certified only to NSF 42 (Waterdrop PT-07B) do not remove fluoride — NSF 58 RO does (Waterdrop G3P600, AquaTru Classic). Check current prices.'
      ),

      React.createElement('h2', { style: h2Style }, 'The Emerging Concerns'),
      React.createElement('p', { style: pStyle },
        'In 2020, a meta-analysis published in ',
        React.createElement('em', null, 'Environmental Health Perspectives'),
        ' reviewed 55 studies and found an association between fluoride exposure above 1.5 mg/L and lower IQ scores in children. In 2023, the National Toxicology Program (NTP) conducted a systematic review and found ',
        React.createElement('strong', { style: strongStyle }, 'moderate confidence'),
        ' that fluoride exposure above 1.5 mg/L is associated with lower IQ in children.'
      ),
      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#ef4444' } }, 'Important context: '),
        'Most studies finding neurological associations used fluoride levels of 1.5–10 mg/L — significantly higher than the US recommended level of 0.7 mg/L. Whether the association holds at lower levels is still actively debated. The NTP review acknowledged this uncertainty.'
      ),
      React.createElement('p', { style: pStyle },
        'In 2024, a federal court ruled that the EPA must take regulatory action on fluoride\'s neurodevelopmental risks — the first time a US court has ordered the EPA to act on fluoride. This does not mean fluoride is immediately being removed from water, but it signals the debate is scientifically serious enough to warrant regulatory review.'
      ),

      React.createElement('h2', { style: h2Style }, 'Natural Fluoride vs. Added Fluoride'),
      React.createElement('p', { style: pStyle },
        'Fluoride occurs naturally in many water sources — often at levels higher than what is added. Some well water in the southwestern US has natural fluoride levels above 2 mg/L. The debate focuses on both natural and added fluoride, since the body doesn\'t distinguish between them.'
      ),

      React.createElement('h2', { style: h2Style }, 'Dental Fluorosis: The Known Cosmetic Effect'),
      React.createElement('p', { style: pStyle },
        'Dental fluorosis — white spots or streaking on teeth — occurs when children are exposed to too much fluoride during tooth development (ages 0–8). It is the most well-established side effect of excess fluoride. Mild fluorosis is cosmetic only; severe fluorosis (pitting) is rare at US water levels but does occur in areas with naturally high fluoride.'
      ),

      React.createElement('h2', { style: h2Style }, 'How to Remove Fluoride If You Want To'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Reverse osmosis'),
        ' removes fluoride to near-undetectable levels and is the most reliable method. NSF 58 certified systems are verified for fluoride reduction.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Activated alumina filters'),
        ' are specifically designed for fluoride removal and are highly effective, though less common for home use.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Standard carbon filters'),
        ' (Brita, PUR standard) do NOT remove fluoride. Neither does boiling. The Clearly Filtered pitcher is one of the few certified to reduce fluoride significantly.'
      ),

      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'Bottom line: '),
        'The evidence for dental benefits is strong. The neurological risk evidence is emerging but contested, and primarily at levels above 1.5 mg/L. If you have young children and want to minimize fluoride exposure as a precaution, an RO system is the most effective option. Check your public water system report to see your actual fluoride level.'
      ),
    ),
  },

  'reverse-osmosis-pros-and-cons': {
    title: "Reverse Osmosis: Pros, Cons & Whether It's Worth It (2026)",
    excerpt: 'RO removes nearly everything — including things you might want to keep. Here\'s an honest breakdown before you buy.',
    seo: {
      title: 'Reverse Osmosis Pros and Cons (2026) — Worth It for PFAS?',
      description:
        'Reverse osmosis pros and cons for tap water: PFAS, lead, minerals, cost. Honest 2026 guide + link to free ZIP water quality check.',
      canonical: 'https://watercheckup.com/blog/reverse-osmosis-pros-and-cons',
      openGraph: {
        title: 'Reverse Osmosis Pros and Cons (2026) — Worth It for PFAS?',
        description:
          'Reverse osmosis pros and cons for tap water: PFAS, lead, minerals, cost. Honest 2026 guide + link to free ZIP water quality check.',
      },
    },
    ...blogPostDateFields('reverse-osmosis-pros-and-cons', '2026-04-18'),
    readTime: '9 min read',
    badge: 'Filters',
    badgeColor: '#06b6d4',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'Reverse osmosis is the most comprehensive home water filtration technology available. It removes PFAS, lead, arsenic, nitrates, chromium-6, fluoride, microplastics, and hundreds of other contaminants. But it also wastes water, removes beneficial minerals, and costs more than simpler filters. Here is an honest breakdown.'
      ),

      React.createElement('h2', { style: h2Style }, 'How Reverse Osmosis Works'),
      React.createElement('p', { style: pStyle },
        'RO pushes water through a semi-permeable membrane with pores small enough to block dissolved contaminants. The clean water passes through; the contaminants are flushed down the drain with a portion of the water. Most systems add pre-filters (sediment, carbon) before the membrane and a post-filter after the storage tank.'
      ),

      React.createElement('h2', { style: h2Style }, 'The Pros'),
      React.createElement('h3', { style: h3Style }, 'Removes the widest range of contaminants'),
      React.createElement('p', { style: pStyle },
        'No other home filter technology matches RO for breadth. An NSF 58-certified RO system removes: PFAS (99%+), lead (99%+), arsenic (95%+), nitrates (85-92%), chromium-6 (95%+), fluoride (90%+), microplastics, bacteria, viruses, and TDS. If you have multiple concerns, RO handles them all in one system.'
      ),
      React.createElement('h3', { style: h3Style }, 'NSF 58 certification is rigorous'),
      React.createElement('p', { style: pStyle },
        'NSF/ANSI Standard 58 for RO systems is one of the most demanding water filter certifications. It tests contaminant reduction claims under controlled conditions and verifies that the system performs as advertised. Look for this certification on any RO system you consider.'
      ),
      React.createElement('h3', { style: h3Style }, 'Long-term cost savings vs. bottled water'),
      React.createElement('p', { style: pStyle },
        'An under-sink RO system like the Waterdrop G3P600 needs scheduled replacement filters; see the live listing for current cost. AquaTru Classic is the current countertop RO we list. Check current unit prices. Bottled water at typical household use is far more expensive over a year. An RO system typically pays for itself in well under a year versus bottled water. The 2024 PFAS MCLs (2029 compliance) are why NSF 58 still matters more than taste-only carbon.'
      ),

      React.createElement('h2', { style: h2Style }, 'The Cons'),
      React.createElement('h3', { style: h3Style }, 'Water waste'),
      React.createElement('p', { style: pStyle },
        'Traditional RO systems produce 1 gallon of filtered water for every 3-4 gallons that go down the drain. That\'s a real concern in drought-affected regions and adds to your water bill. ',
        React.createElement('strong', { style: strongStyle }, 'Newer tankless systems with permeate pumps'),
        ' achieve 1.5:1 or better — dramatically more efficient. If water conservation matters to you, look for systems with a low drain ratio.'
      ),
      React.createElement('h3', { style: h3Style }, 'Removes beneficial minerals'),
      React.createElement('p', { style: pStyle },
        'RO removes calcium, magnesium, and potassium along with contaminants. This is a valid concern for people who get a meaningful portion of their mineral intake from water, though most nutritionists note that food is the primary mineral source. Remineralization filters (an extra stage that adds minerals back) solve this and also dramatically improve taste.'
      ),
      React.createElement('h3', { style: h3Style }, 'Installation required'),
      React.createElement('p', { style: pStyle },
        'Under-sink RO requires connecting to your cold water line and drain. It is a DIY-friendly job for most people (most systems include clear instructions), but it is more involved than a pitcher or faucet filter.'
      ),
      React.createElement('h3', { style: h3Style }, 'Slow flow rate on traditional systems'),
      React.createElement('p', { style: pStyle },
        'Traditional tank-based RO fills a storage tank slowly and dispenses from there. Tankless systems have eliminated this limitation — they filter on demand and produce water at full pressure.'
      ),

      React.createElement('h2', { style: h2Style }, 'Who Should Get an RO System'),
      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'RO makes sense if: '),
        'Your water report shows PFAS, lead, arsenic, or nitrates. You\'re on well water with unknown contaminants. You live near a military base, industrial site, or agricultural area. You have infants, young children, or immunocompromised family members. You\'re spending significant money on bottled water.'
      ),
      React.createElement('h2', { style: h2Style }, 'Who Probably Doesn\'t Need RO'),
      React.createElement('p', { style: pStyle },
        'If your water report shows clean results and your main concern is chlorine taste, a simple NSF 42-certified carbon filter is faster, cheaper, and wastes no water. RO is the right tool for serious contamination — not for every household.'
      ),
    ),
  },

  'lead-in-tap-water-signs-and-symptoms': {
    title: 'Lead in Tap Water: Signs, Symptoms, and How to Know If Your Home Is at Risk',
    excerpt: 'Lead has no taste or smell. Symptoms of exposure are easy to miss. Here is how to assess your risk, what to test for, and what to do.',
    ...blogPostDateFields('lead-in-tap-water-signs-and-symptoms', '2026-04-19'),
    readTime: '8 min read',
    badge: 'Lead',
    badgeColor: '#d97706',
    topPicks: TOP_3_LEAD,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'Lead is tasteless, odorless, and colorless in water. You cannot detect it without testing. And because lead exposure symptoms develop slowly over months and years — often presenting as problems with attention, learning, or behavior in children — many families never connect the cause to their water.'
      ),
      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#ef4444' } }, '⚠ No safe level: '),
        'The CDC states explicitly that there is no known safe blood lead level in children. Even low-level chronic exposure causes irreversible cognitive effects. The EPA\'s "action level" of 15 ppb in water is a trigger for public water system action — not a threshold below which lead is safe. The Lead and Copper Rule Improvements require systems to replace lead service lines within 10 years; that does not treat water already in your kitchen plumbing, so NSF 53 filters (Frizzlife SK99-NEW, ZeroWater 10-cup) still matter in 2026. Check current prices.'
      ),

      React.createElement('h2', { style: h2Style }, 'How Lead Gets Into Tap Water'),
      React.createElement('p', { style: pStyle },
        'Lead almost never comes from the original water source. It enters water at the point of use — from lead service lines (the pipes connecting the water main to your home), lead solder in plumbing joints (used until 1986), brass fixtures containing lead, and in some cases, lead-lined tanks in older buildings.'
      ),
      React.createElement('p', { style: pStyle },
        'The EPA estimates ',
        React.createElement('strong', { style: strongStyle }, '9 to 12 million homes'),
        ' in the US still have lead service lines. The Biden administration\'s Lead and Copper Rule requires public water systems to replace all lead service lines within 10 years — but replacement is slow and many homes won\'t be done for years.'
      ),

      React.createElement('h2', { style: h2Style }, 'Signs and Symptoms of Lead Exposure'),
      React.createElement('h3', { style: h3Style }, 'In children'),
      React.createElement('p', { style: pStyle },
        'Lead affects the developing nervous system most severely. Signs of exposure in children include: learning difficulties and lower IQ, shortened attention span and hyperactivity, delayed development of language and motor skills, behavioral problems, and in severe cases, seizures. These symptoms often do not appear until significant damage has occurred.'
      ),
      React.createElement('h3', { style: h3Style }, 'In adults'),
      React.createElement('p', { style: pStyle },
        'Adult lead exposure symptoms include: high blood pressure, kidney damage, reproductive problems (lower sperm count, miscarriage risk), memory and concentration problems, joint and muscle pain, and fatigue. Pregnant women face particular risk — lead crosses the placenta and affects fetal development.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Important:'),
        ' These symptoms have many possible causes. The only way to know if lead is contributing is a blood lead test from a doctor and a water test from a certified lab.'
      ),

      React.createElement('h2', { style: h2Style }, 'How to Know If Your Home Is at Risk'),
      React.createElement('h3', { style: h3Style }, 'Age of your home'),
      React.createElement('p', { style: pStyle },
        'Homes built before ',
        React.createElement('strong', { style: strongStyle }, '1986'),
        ' are most likely to have lead solder in plumbing and may have lead service lines. Homes built before 1978 may also have lead paint that can contaminate water if pipes are disturbed. Homes built between 1986 and 2014 can still have "lead-free" brass fixtures that contain up to 8% lead under the pre-2014 standard.'
      ),
      React.createElement('h3', { style: h3Style }, 'Check with your public water system'),
      React.createElement('p', { style: pStyle },
        'Call your public water system and ask if you have a lead service line. Under the revised Lead and Copper Rule, public water systems are required to maintain inventories of lead service lines and make them available to customers.'
      ),
      React.createElement('h3', { style: h3Style }, 'Test your water'),
      React.createElement('p', { style: pStyle },
        'A first-draw water test (water collected first thing in the morning after sitting overnight in pipes) gives the most accurate picture of lead at the tap. Send it to a certified lab — DIY test strips are not reliable enough for lead. Run your ZIP on WaterCheckup to see if your public water system has lead violations on record.'
      ),

      React.createElement('h2', { style: h2Style }, 'What Actually Removes Lead From Water'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'NSF 53-certified filters'),
        ' remove lead. This includes solid carbon block filters (under-sink and countertop) and Brita Elite OB06 in a listed pitcher. Clearly Filtered 10-cup is NSF 42/372; its lead figures are published lab tests, not an NSF 53 listing. Do not assume all filters remove lead — Waterdrop PT-07B (check current price) is NSF 42/372 only.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'NSF 58-certified RO systems'),
        ' remove lead to below detectable limits — the most thorough option. Boiling water does NOT remove lead and can actually concentrate it.'
      ),
    ),
  },

  'best-water-filter-pitcher-2025': commercialPost('best-water-filter-pitcher-2025', '2026-04-20', 'Filters', '#06b6d4'),

  'radon-in-drinking-water': {
    title: 'Radon in Drinking Water: Risk, Testing, and Treatment for Well Water Users',
    excerpt: 'Most people know radon as an airborne basement risk. But radon dissolves in groundwater too — and showering releases it into the air you breathe.',
    ...blogPostDateFields('radon-in-drinking-water', '2026-04-21'),
    readTime: '7 min read',
    badge: 'Wells',
    badgeColor: '#a855f7',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'Radon is the second leading cause of lung cancer in the United States, responsible for about 21,000 deaths per year. Most of that risk comes from radon gas in homes. But radon also dissolves in groundwater — and when that water comes out of your tap or shower, the radon is released into the air in your home.'
      ),

      React.createElement('h2', { style: h2Style }, 'Who Is at Risk'),
      React.createElement('p', { style: pStyle },
        'Radon in water is almost exclusively a concern for ',
        React.createElement('strong', { style: strongStyle }, 'private well users'),
        '. Public water systems that use groundwater are required to treat for radon. Private wells are not regulated or monitored — if you are on a private well, you are responsible for testing. The 2024 PFAS MCLs do not cover radon; a PFAS-certified pitcher or RO will not treat radon in shower steam.'
      ),
      React.createElement('p', { style: pStyle },
        'Risk varies significantly by geography. Regions with granite bedrock release the most radon: ',
        React.createElement('strong', { style: strongStyle }, 'New England, the Appalachians, the Rocky Mountains, and parts of the upper Midwest'),
        ' have the highest prevalence. If you are in one of these regions and on a private well, radon testing is strongly recommended.'
      ),

      React.createElement('h2', { style: h2Style }, 'How Radon in Water Causes Harm'),
      React.createElement('p', { style: pStyle },
        'The primary pathway is inhalation, not ingestion. When you run a hot shower, wash dishes, or run a washing machine, radon dissolved in the water is released as a gas into the air of the room. Studies show that indoor air radon levels can be significantly elevated in homes with high radon in water.'
      ),
      React.createElement('p', { style: pStyle },
        'The EPA estimates that ',
        React.createElement('strong', { style: strongStyle }, 'drinking water contributes roughly 1-2% of the total inhalation exposure'),
        ' in most homes. But in homes with very high radon in water (above 10,000 pCi/L), the contribution to indoor air radon can be substantial.'
      ),
      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'The EPA\'s proposed limit: '),
        '300 pCi/L for water systems with strong indoor air radon programs; 4,000 pCi/L otherwise. Many scientists advocate for a stricter limit of 100 pCi/L. If your well tests above 4,000 pCi/L, treatment is clearly warranted.'
      ),

      React.createElement('h2', { style: h2Style }, 'Testing for Radon in Water'),
      React.createElement('p', { style: pStyle },
        'Standard home water tests do not include radon — you need to specifically request it. Options include:'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Certified lab test kits:'),
        ' State radon programs often offer subsidized testing. The National Radon Hotline (1-800-SOS-RADON) can direct you to certified labs in your state. Many well water testing services (',
        React.createElement('a', { href: tapScoreUrl('https://mytapscore.com/collections/well-water-tests'), target: '_blank', rel: 'noopener noreferrer sponsored', style: linkStyle }, 'Tap Score'),
        ', National Testing Laboratories) offer radon add-ons.'
      ),
      React.createElement(AffiliateDisclosure),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Combined well water panels:'),
        ' If you are testing your well for the first time, a comprehensive panel that includes radon, arsenic, bacteria, nitrates, and PFAS gives you the full picture in one step.'
      ),

      React.createElement('h2', { style: h2Style }, 'Treatment Options'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Aeration systems'),
        ' are the most effective treatment — they spray water into the air, allowing radon to off-gas before the water is used. Removal rates of 95-99% are achievable. These are whole-house systems installed at the point of entry.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Granular activated carbon (GAC) filters'),
        ' also remove radon (70-99% removal) but concentrate it on the filter media, which can create radiation disposal concerns when the filter is changed. Aeration is generally preferred for high radon levels.'
      ),
      React.createElement('p', { style: pStyle },
        'Note: under-sink RO and pitcher filters are not designed for radon removal from water, and point-of-use filters do not address the inhalation pathway (shower steam, dishwashing).'
      ),
      React.createElement('p', { style: pStyle },
        'On city water rather than a well? ',
        React.createElement('a', { href: '/', style: linkStyle }, 'Check your ZIP'),
        ' for a free supplier snapshot.',
      ),
    ),
  },

  'what-water-filter-removes-pfas': {
    title: 'Does Reverse Osmosis Remove PFAS? What Filter Actually Works',
    excerpt: 'Does reverse osmosis remove PFAS? Yes — RO systems certified for PFOA/PFOS reduction (NSF/ANSI 53 or 58) reduce PFAS. Check the listing.',
    seo: {
      title: 'What Water Filter Removes PFAS? RO vs Pitchers',
      description:
        'RO certified for PFOA/PFOS (NSF/ANSI 53 or 58) reduces PFAS. Many basic pitchers aren’t certified for PFAS — check the listing. Free ZIP report.',
      canonical: 'https://watercheckup.com/blog/what-water-filter-removes-pfas',
      openGraph: {
        title: 'What Water Filter Removes PFAS? RO vs Pitchers',
        description:
          'RO certified for PFOA/PFOS (NSF/ANSI 53 or 58) reduces PFAS. Many basic pitchers aren’t certified for PFAS — check the listing. Free ZIP report.',
      },
    },
    ...blogPostDateFields('what-water-filter-removes-pfas', '2026-04-22'),
    readTime: '8 min read',
    badge: 'PFAS',
    badgeColor: '#0891b2',
    topPicks: TOP_3_PFAS,
    faq: [...PFAS_FILTER_FAQ],
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'Does reverse osmosis remove PFAS? Yes — RO systems certified for PFOA/PFOS reduction (under NSF/ANSI 58 or 53) reduce PFAS. Many basic pitchers aren’t certified for PFAS, so check the listing. This guide names which filter types actually work, and which ones don\'t.'
      ),
      React.createElement('p', { style: pStyle },
        'For certification, maintenance, and what to look for, see ',
        React.createElement('a', { href: '/blog/best-ro-system-for-pfas-removal', style: linkStyle }, 'Does reverse osmosis remove PFAS?'),
        '.'
      ),

      React.createElement('p', { style: pStyle },
        'San Antonio is a top search for PFAS & water quality — see our ',
        React.createElement('a', { href: '/water/san-antonio', style: linkStyle }, 'San Antonio water quality report'),
        ' (graded D+ · 58/88). '
      ),

      React.createElement('p', { style: pStyle },
        'Houston has among the highest PFAS levels of any major US city — see our ',
        React.createElement('a', { href: '/water/houston', style: linkStyle }, 'Houston water quality report'),
        ' for the scored breakdown, letter grade, and filter picks.'
      ),

      React.createElement('p', { style: pStyle },
        'Los Angeles has chromium-6 above California health goals and 11.4 ppt PFAS — see our ',
        React.createElement('a', { href: '/water/los-angeles', style: linkStyle }, 'Los Angeles water quality report'),
        ' for the full contaminant profile and filter recommendations.'
      ),

      React.createElement('p', { style: pStyle },
        'Philadelphia and Chicago both exceed EPA PFAS limits — see our ',
        React.createElement('a', { href: '/water/philadelphia', style: linkStyle }, 'Philadelphia water quality report'),
        ' and ',
        React.createElement('a', { href: '/water/chicago', style: linkStyle }, 'Chicago water quality report'),
        ' for city-specific grades and filter picks.'
      ),

      React.createElement('h2', { style: h2Style }, 'What Makes PFAS Hard to Filter'),
      React.createElement('p', { style: pStyle },
        'PFAS compounds are extremely stable — that\'s the same property that makes them persist in the environment. They are dissolved in water at very low concentrations (parts per trillion), which means physical size-based filtration alone is not sufficient. Effective PFAS removal requires either adsorption (binding to filter media) or physical exclusion through an extremely tight membrane.'
      ),

      React.createElement('h2', { style: h2Style }, 'Joe\'s Top Picks: Best NSF-Certified Filters for PFAS Removal'),
      React.createElement('p', { style: { ...pStyle, fontStyle: 'italic', color: '#a8b4c4' } },
        'Recommendations from Joe Letorney, 30-year water treatment expert'
      ),

      React.createElement('h3', { style: h3Style }, '🥇 Pitcher — Clearly Filtered Water Pitcher'),
      React.createElement('p', { style: pStyle },
        'NSF/ANSI 42 and 372 certified. Broader PFAS figures are published lab tests, not NSF listings. Most basic pitcher filters don\'t publish PFAS data — this one does.'
      ),
      React.createElement('p', { style: { ...pStyle, marginBottom: 56 } },
        '👉 ',
        React.createElement('a', { href: `https://www.amazon.com/dp/B0DFC22BHT?tag=${AMAZON_TAG}`, style: linkStyle, target: '_blank', rel: 'noopener noreferrer' }, 'Buy on Amazon')
      ),

      React.createElement('h3', { style: h3Style }, '🥇 Countertop — AquaTru Classic Countertop RO'),
      React.createElement('p', { style: pStyle },
        'Reverse osmosis is the gold standard for PFAS removal. No plumbing change — plug in, fill the tank, and pour. NSF 42/53/58/401 on the Classic PDS. Check current price. Waterdrop K19-S is discontinued. Best current no-install RO for renters.'
      ),
      React.createElement('p', { style: { ...pStyle, marginBottom: 56 } },
        '👉 ',
        React.createElement('a', { href: 'https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20', style: linkStyle, target: '_blank', rel: 'noopener noreferrer sponsored' }, 'Check AquaTru Classic on Amazon')
      ),

      React.createElement('h3', { style: h3Style }, '🥇 Under-Counter — Waterdrop G3P600'),
      React.createElement('p', { style: pStyle },
        'The most thorough PFAS solution for homeowners. Tankless RO, 600 GPD. IAPMO R&T lists WD-G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Smart TDS display so you always know your water quality.'
      ),
      React.createElement('p', { style: { ...pStyle, marginBottom: 56 } },
        '👉 ',
        React.createElement('a', { href: WATERDROP, style: linkStyle, target: '_blank', rel: 'noopener noreferrer sponsored' }, 'Check price at Waterdrop')
      ),

      React.createElement('p', { style: pStyle },
        'Want to know if PFAS has been detected in your city\'s water? Check: ',
        React.createElement('a', { href: '/water/san-antonio', style: linkStyle }, 'San Antonio'),
        ' · ',
        React.createElement('a', { href: '/water/houston', style: linkStyle }, 'Houston'),
        ' · ',
        React.createElement('a', { href: '/water/los-angeles', style: linkStyle }, 'Los Angeles'),
        ' · ',
        React.createElement('a', { href: '/water/phoenix', style: linkStyle }, 'Phoenix')
      ),

      React.createElement('h2', { style: h2Style }, 'Filters That Do NOT Remove PFAS'),
      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#ef4444' } }, '⚠ These filters do NOT reliably remove PFAS: '),
        'Many basic pitcher, fridge, UV, softener, and sediment filters aren’t certified for PFAS — check the listing. Boiling, UV, softeners, and sediment filters do not remove PFAS.'
      ),
      React.createElement('p', { style: pStyle },
        'Boiling is particularly important to address: ',
        React.createElement('strong', { style: strongStyle }, 'boiling water does not remove PFAS'),
        '. It concentrates PFAS as water evaporates, making the remaining water more contaminated, not less.'
      ),

      React.createElement('h2', { style: h2Style }, 'How to Choose'),
      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'Decision guide: '),
        'If you have multiple contaminants (PFAS + lead + nitrates + arsenic): under-sink RO (Waterdrop G3P600) is the most comprehensive solution. If you are a renter and cannot install under-sink: AquaTru Classic or Clearly Filtered pitcher (NSF 42/372, PFAS figures from published lab tests). If you want under-sink without RO: Frizzlife SK99-NEW (IAPMO 42/53) or Epic Smart Shield. Check current prices. Always verify the specific certification for PFAS — not all systems are certified even if they advertise PFAS removal.'
      ),

      React.createElement('h2', { style: h2Style }, 'How to Know If You Have PFAS in Your Water'),
      React.createElement('p', { style: pStyle },
        'Enter your ZIP code on WaterCheckup to check your public water system\'s PFAS testing results from the EPA\'s UCMR5 monitoring program. For example, see ',
        React.createElement('a', { href: '/water/san-antonio', style: { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' } }, 'PFAS in San Antonio water'),
        ' on our city report. If you are on well water, you need a certified lab test — well water is not included in the EPA monitoring data.'
      ),

      React.createElement('p', { style: pStyle },
        'Also worried about lead? Lead and PFAS often co-occur in older city water systems. See our ',
        React.createElement('a', { href: '/blog/best-water-filter-for-lead-removal', style: { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' } }, 'best water filters for lead removal'),
        ' guide — we break down which NSF 53-certified options handle both contaminants.'
      ),
    ),
  },
};
