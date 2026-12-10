import React from 'react';
import type { Post } from './post-types';
import { blogPostDateFields } from '@/lib/blog-post-dates';
import { amazonDpUrl } from '@/lib/amazon-affiliate';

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


const h2Style: React.CSSProperties = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '56px 0 18px', lineHeight: 1.3 };
const h3Style: React.CSSProperties = { fontSize: 18, fontWeight: 700, color: '#e2e8f0', margin: '40px 0 14px' };
const pStyle: React.CSSProperties = { margin: '0 0 20px', color: '#cbd5e1', lineHeight: 1.85 };
const strongStyle: React.CSSProperties = { color: '#e2e8f0', fontWeight: 700 };
const calloutStyle: React.CSSProperties = { margin: '40px 0', padding: '18px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 10, fontSize: 15, color: '#cbd5e1', lineHeight: 1.75 };
const warnStyle: React.CSSProperties = { margin: '40px 0', padding: '18px 22px', background: '#ef444410', border: '1px solid #ef444430', borderRadius: 10, fontSize: 15, color: '#cbd5e1', lineHeight: 1.75 };

/** Editorial: large metros where regional geology and aquifers typically produce very hard tap water (not a single-public water system ppm ranking). */
const HARDEST_TEN_CITIES: readonly { slug: string; title: string; short: string; text: string }[] = [
  {
    slug: 'san-antonio',
    title: 'San Antonio, Texas',
    short: 'San Antonio',
    text: 'The Edwards Aquifer and Edwards Plateau limestone dissolve calcium and magnesium into source water. It is one of the metros most often cited for extreme kettle scale, spotted glassware, and water heaters that fail early from mineral buildup.',
  },
  {
    slug: 'las-vegas',
    title: 'Las Vegas, Nevada',
    short: 'Las Vegas',
    text: 'Colorado River supplies and local groundwater in the Basin and Range carry high mineral loads. Evaporation concentrates salts; blending sources still leaves many homes in the “very hard” band on consumer reports.',
  },
  {
    slug: 'phoenix',
    title: 'Phoenix, Arizona',
    short: 'Phoenix',
    text: 'Desert surface water and groundwater pick up carbonates and sulfates from long residence time in aquifers. Public water systems treat for safety, but hardness minerals are left largely in place — so scale on fixtures is the norm.',
  },
  {
    slug: 'tucson',
    title: 'Tucson, Arizona',
    short: 'Tucson',
    text: 'Southern Arizona aquifers flow through mineral-rich sediment and volcanic rock. Residents often see high total dissolved solids alongside hardness — RO drinking systems and whole-home softeners are common upgrades.',
  },
  {
    slug: 'albuquerque',
    title: 'Albuquerque, New Mexico',
    short: 'Albuquerque',
    text: 'Rio Grande rift and mountain-front recharge water interacts with limestone and gypsum-bearing formations. Hardness varies by well blend, but the regional baseline is well above the national median.',
  },
  {
    slug: 'el-paso',
    title: 'El Paso, Texas',
    short: 'El Paso',
    text: 'High desert groundwater and river sources mineralized by geology and evaporation. Border cities here routinely publish hardness in the upper grains-per-gallon range compared with national averages.',
  },
  {
    slug: 'oklahoma-city',
    title: 'Oklahoma City, Oklahoma',
    short: 'Oklahoma City',
    text: 'Red-bed sedimentary geology — sandstone, shale, and evaporite minerals — contributes dissolved hardness across the Great Plains. Agricultural and urban pumping can shift blends, but the regional pattern stays “hard to very hard.”',
  },
  {
    slug: 'austin',
    title: 'Austin, Texas',
    short: 'Austin',
    text: 'Central Texas limestone (Travis Peak / Edwards country) leaches calcium carbonate. Austin’s treated water is safe, but the same geology that builds caves builds scale in your coffee maker.',
  },
  {
    slug: 'kansas-city',
    title: 'Kansas City, Missouri',
    short: 'Kansas City',
    text: 'Pennsylvanian–Permian limestone and dolomite underlie much of the metro. Public water systems blend multiple wells and river intakes; hardness swings seasonally but typically stays in the hard band year-round.',
  },
  {
    slug: 'dallas',
    title: 'Dallas, Texas',
    short: 'Dallas',
    text: 'North Texas Trinity and Woodbine aquifers plus surface blends often land north of 7 gpg at the tap. It is softer than San Antonio in many years, but still firmly in the “hard water” conversation for the state’s largest metro.',
  },
];

export const EXTRA_POSTS_4: Record<string, Post> = {
  'tap-water-safety-during-pregnancy': {
    title: 'Is Tap Water Safe During Pregnancy? What OBs and the EPA Say',
    excerpt: 'Pregnant women face higher risk from lead, nitrates, PFAS, and disinfection byproducts in tap water. Here is what to filter and what to skip.',
    seo: {
      title: 'Is Tap Water Safe During Pregnancy? 2026 Expert Guide',
      description:
        'Pregnant women are more vulnerable to water contaminants including lead and PFAS. A 30-year water expert explains what to avoid and how to protect yourself and your baby.',
      canonical: 'https://watercheckup.com/blog/tap-water-safety-during-pregnancy',
    },
    ...blogPostDateFields('tap-water-safety-during-pregnancy', '2026-04-18'),
    readTime: '8 min read',
    badge: 'PREGNANCY',
    badgeColor: '#8b5cf6',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'Pregnancy is the single most important time in your life to think carefully about what is in your drinking water. The developing fetus is far more vulnerable to contaminants than an adult -- and many of the chemicals commonly found in US tap water have been linked to pregnancy complications, developmental problems, and long-term health effects in children.'
      ),
      React.createElement('p', { style: pStyle },
        'This is not about fear. It is about knowing which contaminants actually matter, which do not, and what a filtration system can realistically do for you.'
      ),

      React.createElement('h2', { style: h2Style }, 'The four contaminants that matter most during pregnancy'),

      React.createElement('h3', { style: h3Style }, '1. Lead'),
      React.createElement('p', { style: pStyle },
        'There is no safe level of lead exposure during pregnancy. Lead crosses the placental barrier and accumulates in fetal tissue, where it can cause permanent neurological damage, lower IQ, and behavioral problems. The CDC and WHO both confirm there is no established safe threshold.'
      ),
      React.createElement('p', { style: pStyle },
        'The risk is not always from your public water system -- lead often leaches from older service lines and building plumbing. If your home was built before 1986, your pipes may contain lead solder or lead fixtures even if your public water system tests clean.'
      ),
      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#ef4444' } }, 'Key fact: '),
        'Boiling water does NOT remove lead. It concentrates it. The only residential solutions that work are certified RO filtration or NSF 53 certified pitcher filters.'
      ),

      React.createElement('h3', { style: h3Style }, '2. Nitrates'),
      React.createElement('p', { style: pStyle },
        'High nitrate levels in drinking water have been linked to pregnancy complications including preterm birth, low birth weight, and neural tube defects. Nitrates come primarily from agricultural fertilizer runoff and are common in rural and suburban water systems across the Midwest, Plains states, and California.'
      ),
      React.createElement('p', { style: pStyle },
        'The EPA limit for nitrates is 10 mg/L -- but some research suggests adverse effects can occur at lower levels, particularly for pregnant women. If you are in an agricultural area, check your water report specifically for nitrates.'
      ),

      React.createElement('h3', { style: h3Style }, '3. PFAS'),
      React.createElement('p', { style: pStyle },
        'PFAS "forever chemicals" have been linked to pregnancy-induced hypertension, preeclampsia, gestational diabetes, lower birth weight, and reduced immune response in newborns. They have been detected in umbilical cord blood and breast milk, meaning exposure in utero is well documented.'
      ),
      React.createElement('p', { style: pStyle },
        'PFAS are found in 45% of US tap water according to USGS data. Your city page on WaterCheckup shows whether your local system has detected PFAS and at what levels.'
      ),

      React.createElement('h3', { style: h3Style }, '4. Disinfection Byproducts (DBPs)'),
      React.createElement('p', { style: pStyle },
        'Trihalomethanes (THMs) and haloacetic acids (HAAs) form when chlorine reacts with organic matter in source water. Long-term DBP exposure has been associated with increased miscarriage risk, preterm birth, and low birth weight in multiple epidemiological studies. Most US public water systems use chlorine or chloramine and therefore produce DBPs -- the question is how much.'
      ),

      React.createElement('h2', { style: h2Style }, 'What does NOT need to filter during pregnancy'),
      React.createElement('p', { style: pStyle },
        'Fluoride at standard US levels (0.7 mg/L) is considered safe during pregnancy by the CDC and WHO. Calcium and magnesium from hard water are not a concern and are actually beneficial. Standard chlorine at public water system levels is not a pregnancy risk -- it is the byproducts formed when chlorine reacts with organic matter that are the concern.'
      ),

      React.createElement('h2', { style: h2Style }, 'The best filter for pregnant women'),
      React.createElement('p', { style: pStyle },
        'A reverse osmosis system is the most comprehensive option -- it removes lead, PFAS, nitrates, and DBPs in a single pass. Look for NSF 58 certification for PFAS removal and NSF 53 for lead. The Waterdrop G3P600 under-sink RO is NSF/ANSI 42, 58, 372 per the manufacturer; NSF 53 is not claimed here. Check current price. Public systems are still working toward the 2024 PFAS MCLs (2029 compliance), and the Lead and Copper Rule Improvements require lead service line replacement within 10 years -- neither replaces a tap filter during pregnancy.'
      ),
      React.createElement('p', { style: pStyle },
        'For renters or those who cannot install under-sink systems, the AquaTru Classic countertop RO requires no plumbing. Waterdrop K19-S is discontinued. A Clearly Filtered pitcher (NSF 42/372, lead figures from published lab tests) is another solid option if RO is not feasible. ZeroWater 10-cup has an NSF 42/53 lead listing. Check current prices.'
      ),
      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'Bottom line: '),
        'Check your city\'s water report at watercheckup.com first. If your system shows lead, nitrates, PFAS, or high DBPs -- and many do -- a certified RO system is the most important filter purchase you will make during your pregnancy.'
      ),
    ),
  },
  'best-ro-system-for-pfas-removal': {
    title: 'Does Reverse Osmosis Remove PFAS? Certified RO Systems (2026)',
    excerpt: 'Does reverse osmosis remove PFAS? Yes — RO systems certified for PFOA/PFOS reduction (NSF/ANSI 53 or 58) reduce PFAS. Check the listing.',
    seo: {
      title: 'Does Reverse Osmosis Remove PFAS? Yes — If Listed',
      description:
        'Yes. RO certified for PFOA/PFOS (NSF/ANSI 53 or 58) reduces PFAS. Many basic pitchers aren’t certified for PFAS — check the listing. Free ZIP report.',
      canonical: 'https://watercheckup.com/blog/best-ro-system-for-pfas-removal',
      openGraph: {
        title: 'Does Reverse Osmosis Remove PFAS? Yes — If Listed',
        description:
          'Yes. RO certified for PFOA/PFOS (NSF/ANSI 53 or 58) reduces PFAS. Many basic pitchers aren’t certified for PFAS — check the listing. Free ZIP report.',
      },
    },
    ...blogPostDateFields('best-ro-system-for-pfas-removal', '2026-04-20'),
    readTime: '7 min read',
    badge: 'BUYING GUIDE',
    badgeColor: '#0891b2',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'Does reverse osmosis remove PFAS? Yes — reverse osmosis systems certified for PFOA/PFOS reduction (for example under NSF/ANSI 58 or 53) reduce PFAS at the drinking tap. Many basic pitchers aren’t certified for PFAS, so check the listing. Here are RO systems to compare, at every budget.'
      ),
      React.createElement('p', { style: pStyle },
        'For the short answer on NSF/ANSI 58 vs 53 claims, maintenance, and what to look for on the listing, see ',
        React.createElement('a', { href: '/does-reverse-osmosis-remove-pfas', style: { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' } }, 'Does reverse osmosis remove PFAS?'),
        '.'
      ),

      React.createElement('p', { style: pStyle },
        'At 22.4 ppt total PFAS, Houston exceeds the EPA MCL — see our ',
        React.createElement('a', { href: '/water/houston', style: { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' } }, 'Houston water quality report'),
        ' for the full contaminant profile and city-specific filter recommendations.'
      ),

      React.createElement('h2', { style: h2Style }, 'What to look for before buying'),
      React.createElement('p', { style: pStyle },
        'Look for an RO system with a listed PFOA/PFOS reduction claim under NSF/ANSI 58 or 53. NSF/ANSI 58 alone is the reverse-osmosis standard; it does not automatically certify PFAS reduction. Check the listing — not just marketing copy.'
      ),
      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'Quick tip: '),
        'Before buying any filter, check your actual PFAS levels at watercheckup.com. If your city shows PFAS at trace levels, a quality pitcher filter may be enough. If you are above EPA limits, go straight to RO.'
      ),

      React.createElement('h2', { style: h2Style }, 'Best under-sink RO systems for PFAS'),

      React.createElement('h3', { style: h3Style }, 'Waterdrop G3P600 -- Best overall'),
      React.createElement('p', { style: pStyle },
        'The G3P600 is tankless, meaning no bulky reservoir under your sink. At 600 gallons per day it runs fast -- no waiting. IAPMO R&T lists WD-G3P600 to NSF/ANSI 53 for PFOA/PFOS (file WC-14805) and to NSF/ANSI 58 for reverse osmosis (file WC-13976). Check current price. It installs in under an hour with no plumber needed. This is what most WaterCheckup users end up with.'
      ),

      React.createElement('h3', { style: h3Style }, 'APEC ROES-50 -- Best budget pick'),
      React.createElement('p', { style: pStyle },
        'APEC has been making RO systems since 1989 and the ROES-50 is their flagship under-sink unit. It uses a tank rather than tankless design -- bulkier but extremely reliable. NSF/ANSI 372 and 58 on the current Amazon listing — check current price. If you want a proven workhorse at lower cost, this is it. Confirm a listed PFOA/PFOS claim; NSF/ANSI 58 alone does not certify PFAS reduction.'
      ),

      React.createElement('h3', { style: h3Style }, 'iSpring RCC7AK -- Best for remineralization'),
      React.createElement('p', { style: pStyle },
        'RO strips everything including beneficial minerals, which can make water taste flat. The iSpring RCC7AK adds an alkaline remineralization stage that puts calcium and magnesium back in. NSF/ANSI 58 certified. Check current price. Good choice if you find straight RO water tastes off.'
      ),

      React.createElement('h2', { style: h2Style }, 'Best countertop RO for renters'),

      React.createElement('h3', { style: h3Style }, 'AquaTru Classic Countertop RO -- No installation required'),
      React.createElement('p', { style: pStyle },
        'No plumbing change — plug in, fill the tank, and pour. NSF 42/53/58/401 on the Classic PDS. Check current price. Waterdrop K19-S is discontinued; this is the current no-install RO we list. Performance is close to full under-sink RO for drinking and cooking.'
      ),

      React.createElement('h2', { style: h2Style }, 'What RO does NOT remove'),
      React.createElement('p', { style: pStyle },
        'RO removes almost everything -- including fluoride, which is added intentionally for dental health. If you have children and want to maintain fluoride benefits, consider fluoride supplements or use filtered water only for drinking, not cooking. RO also wastes some water (typically 2-4 gallons per gallon filtered for modern systems). Factor this into your decision if water conservation matters in your area.'
      ),

      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'Start here: '),
        'Check watercheckup.com for your city first. If your PFAS levels are below the EPA action level, a Clearly Filtered pitcher may be sufficient. Check current price. If you are above EPA limits or have children at home, move straight to a certified RO system.'
      ),
    ),
  },
  'moving-to-new-city-water-quality-check': {
    title: 'Moving to a New City? Check the Water Quality First',
    excerpt: 'Water quality varies dramatically city to city. Before you unpack, here is how to check your new city\'s tap water for PFAS, lead, and hard water.',
    seo: {
      title: 'Moving to a New City? Check the Water Quality First (2026 Guide)',
      description:
        "Water quality varies dramatically from city to city. Before you move, check what's in the tap water — PFAS, lead, and other contaminants that could affect your family.",
      canonical: 'https://watercheckup.com/blog/moving-to-new-city-water-quality-check',
    },
    ...blogPostDateFields('moving-to-new-city-water-quality-check', '2026-04-22'),
    readTime: '6 min read',
    badge: 'MOVING',
    badgeColor: '#10b981',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'Most people moving to a new city spend hours researching neighborhoods, schools, commute times, and cost of living. Almost nobody checks the tap water -- and water quality varies more dramatically across US cities than most people realize.'
      ),
      React.createElement('p', { style: pStyle },
        'The difference between moving to Portland, Oregon (some of the cleanest tap water in the US) and Fayetteville, North Carolina (ground zero for PFAS contamination from the Chemours plant) is enormous. Your skin, your kids, and your long-term health will be affected either way.'
      ),

      React.createElement('h2', { style: h2Style }, 'Step 1: Check the EPA data for your new city'),
      React.createElement('p', { style: pStyle },
        'Start at watercheckup.com and search your new city. You will see the EPA water quality grade, contaminants detected, known issues (PFAS, lead, hard water, disinfection byproducts), and a filter recommendation specific to that city\'s water profile. Takes 60 seconds and tells you exactly what you are moving into.'
      ),

      React.createElement('h2', { style: h2Style }, 'Step 2: Know the red flags by region'),

      React.createElement('h3', { style: h3Style }, 'Southwest (Phoenix, Las Vegas, Tucson, Albuquerque)'),
      React.createElement('p', { style: pStyle },
        'Extremely hard water is the norm -- TDS above 500-700 mg/L. Your skin will feel different, your hair will change, your appliances will scale up faster. Arsenic from natural geology is elevated. PFAS from military bases is present in many systems. An RO system is essentially standard practice here.'
      ),

      React.createElement('h3', { style: h3Style }, 'North Carolina (Charlotte, Raleigh, Fayetteville, Durham)'),
      React.createElement('p', { style: pStyle },
        'North Carolina has the most serious PFAS contamination of any state due to the Chemours Fayetteville Works plant. GenX and dozens of other PFAS compounds have been found in water systems throughout the Cape Fear River basin. If you are moving anywhere in the Piedmont or Coastal Plain, RO filtration is not optional -- it is necessary.'
      ),

      React.createElement('h3', { style: h3Style }, 'Midwest (Iowa, Nebraska, Indiana, Illinois)'),
      React.createElement('p', { style: pStyle },
        'Agricultural nitrate contamination is severe and pervasive. Atrazine (a pesticide herbicide) regularly appears above health guidelines. Des Moines Water Works literally sued upstream counties over nitrate pollution. If you are moving to a Midwest city, check nitrate levels specifically and consider RO.'
      ),

      React.createElement('h3', { style: h3Style }, 'Michigan, Ohio, Pennsylvania (Detroit, Dayton, Pittsburgh, Newark)'),
      React.createElement('p', { style: pStyle },
        'Industrial legacy PFAS contamination from 3M, military bases, and steel production is significant. Lead service lines in older cities are widespread. The Flint crisis put the region on alert -- but Detroit, Toledo, Pittsburgh, and Newark all have their own documented water issues. Test for lead in any pre-1986 home.'
      ),

      React.createElement('h3', { style: h3Style }, 'Pacific Northwest (Portland, Seattle, Spokane)'),
      React.createElement('p', { style: pStyle },
        'Source water quality is excellent -- but the water is naturally soft and slightly acidic, which makes it corrosive to older pipes. Lead leaching from in-building plumbing is the main risk, not the source water itself. If your new home was built before 1986, get a lead test before assuming you are fine.'
      ),

      React.createElement('h2', { style: h2Style }, 'Step 3: What to buy for the first 30 days'),
      React.createElement('p', { style: pStyle },
        'While you are getting settled and figuring out your water situation, a countertop RO like AquaTru Classic is the lowest-friction option -- no installation, sits on the counter, plugs in like an appliance. Waterdrop K19-S is discontinued. Once you know what you are dealing with, you can decide whether to upgrade to an under-sink G3P600. Check current prices. Check whether the new city has already posted 2024-rule PFAS monitoring; systems have until 2029 to meet those MCLs.'
      ),
      React.createElement('p', { style: pStyle },
        'If you are moving somewhere with hard water (Southwest, Texas, Nevada), a shower filter with KDF media can reduce chlorine feel at the head — it does not soften hardness. See the ',
        React.createElement('a', { href: '/blog/best-shower-filter-2026', style: { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' } }, 'shower filter guide'),
        ' for chlorine vs chloramine picks.'
      ),

      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'The 60-second move-in checklist: '),
        '(1) Search your new city at watercheckup.com. (2) If PFAS or lead flagged -- get an RO system before you unpack. (3) If hard water -- get a shower filter week one. (4) If in an agricultural area -- check nitrate levels specifically. That\'s it.'
      ),
    ),
  },

  'what-is-ppm-ppb-ppt-water-quality': {
    title: 'PPM, PPB, PPT: What Those Numbers on Your Water Report Actually Mean',
    excerpt: 'Your water report says lead is 12 ppb or PFAS is 6 ppt. What does that actually mean? Here\'s a plain-English guide with real-world examples anyone can understand.',
    ...blogPostDateFields('what-is-ppm-ppb-ppt-water-quality', '2026-05-06'),
    readTime: '6 min read',
    badge: 'Education',
    badgeColor: '#0891b2',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'You open your water quality report and see numbers like "6.2 ppt PFOA" or "12 ppb lead." You know those sound bad, but what do they actually mean? Is 6 ppt a little? A lot? How do you even picture something that small?'
      ),
      React.createElement('p', { style: pStyle },
        'This guide breaks it down in plain English — with real-world examples that make these microscopic measurements click. No chemistry degree required.'
      ),

      React.createElement('h2', { style: h2Style }, 'The three units: PPM, PPB, and PPT'),
      React.createElement('p', { style: pStyle },
        'All three measure concentration — how much of something is dissolved in your water. Think of it like drops of food coloring in a swimming pool. The units just tell you how many drops, and how big the pool is.'
      ),

      React.createElement('div', { style: { margin: '40px 0', display: 'grid', gap: 12 } },
        ...[
          { unit: 'PPM', full: 'Parts Per Million', pool: '1 drop in a 13-gallon aquarium', color: '#0891b2', context: 'Used for common minerals like calcium, magnesium, and chlorine. Tap water hardness is often 100–400 ppm. Your morning coffee is about 500 ppm dissolved solids. 1 million drops of water = 13 gallons, so 1 ppm = 1 drop per 13 gallons.' },
          { unit: 'PPB', full: 'Parts Per Billion', pool: '1 drop in a 13,000-gallon backyard pool', color: '#f59e0b', context: 'Used for lead, arsenic, and nitrates. 1 billion drops = 13,000 gallons — roughly a standard backyard swimming pool. The EPA lead action level is 15 ppb, meaning 15 drops spread across 15 backyard pools.' },
          { unit: 'PPT', full: 'Parts Per Trillion', pool: '1 drop in 5 Olympic swimming pools', color: '#ef4444', context: 'Used for PFAS "forever chemicals." 1 trillion drops = 13 million gallons — about 20 Olympic pools. The EPA limit for PFOA and PFOS is 4 ppt, meaning just 4 drops dissolved across all 20 of those Olympic pools is already at the legal limit.' },
        ].map(({ unit, full, pool, color, context }) =>
          React.createElement('div', { key: unit, style: { padding: '18px 20px', background: '#0d2240', border: `1px solid ${color}40`, borderLeft: `4px solid ${color}`, borderRadius: 10 } },
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 } },
              React.createElement('span', { style: { fontSize: 20, fontWeight: 900, color, minWidth: 48 } }, unit),
              React.createElement('span', { style: { fontSize: 13, color: '#a8b4c4' } }, full),
            ),
            React.createElement('div', { style: { fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 6 } }, `📍 ${pool}`),
            React.createElement('p', { style: { ...pStyle, margin: 0, fontSize: 14 } }, context),
          )
        )
      ),

      React.createElement('h2', { style: h2Style }, 'Real examples that make it click'),

      React.createElement('h3', { style: h3Style }, '🚰 Lead: 15 ppb — the EPA action level'),
      React.createElement('p', { style: pStyle },
        'The EPA requires public water systems to take action if lead in tap water exceeds 15 ppb. Here\'s the accurate way to picture it:'
      ),
      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, '15 ppb = 15 drops spread across 15 backyard swimming pools. '),
        'One drop per pool, fifteen times over. That\'s it. And the EPA says even that is too much for children — because there is no safe level of lead exposure. The CDC says any detectable lead in a child\'s blood can cause irreversible cognitive harm.'
      ),
      React.createElement('p', { style: pStyle },
        'Some cities have tested far above 15 ppb. Flint, Michigan peaked at over 100 ppb during its crisis — that\'s 100 drops across 100 backyard pools. Still sounds abstract, but the damage it caused to thousands of children was anything but.'
      ),

      React.createElement('h3', { style: h3Style }, '☣️ PFAS: 4 ppt — the EPA limit for PFOA and PFOS'),
      React.createElement('p', { style: pStyle },
        'The EPA\'s 2024 limit for PFOA and PFOS is 4 parts per trillion. Public water systems have until 2029 to comply; a 2026 CCR may still show monitoring results rather than treated-water compliance. Here\'s the accurate picture:'
      ),
      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, '4 ppt = 4 drops spread across 20 Olympic swimming pools. '),
        'Just 4 drops dissolved into 13 million gallons of water — and that\'s already at the legal limit. PFAS are dangerous at these near-undetectable concentrations because they accumulate in your body over a lifetime and never break down.'
      ),
      React.createElement('p', { style: pStyle },
        'Always identify the supplier and statistic before comparing concentrations. ',
        React.createElement('a', { href: '/water/parkersburg', style: { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' } }, 'Parkersburg Utility Board'),
        ' and nearby Lubeck PSD are separate systems. A historical individual peak is not a household exposure measurement or an official finding of noncompliance; consult the supplier’s current report and EPA source data.'
      ),

      React.createElement('h3', { style: h3Style }, '🥤 Nitrates: 10 ppm — the EPA limit'),
      React.createElement('p', { style: pStyle },
        'Nitrates from agricultural fertilizer runoff are regulated at 10 ppm — a much larger unit because nitrates are less potent per molecule. At 10 ppm, you\'re talking about 10 drops in a fish tank. Still small, but the "pool" is much smaller than for ppb or ppt measurements — which is why 10 ppm of nitrates is dangerous while 10 ppm of calcium (common in hard water) is completely harmless.'
      ),

      React.createElement('h2', { style: h2Style }, 'Why such tiny amounts matter'),
      React.createElement('p', { style: pStyle },
        'The reason these trace levels matter comes down to two things: ',
        React.createElement('strong', { style: strongStyle }, 'bioaccumulation'),
        ' and ',
        React.createElement('strong', { style: strongStyle }, 'lifetime exposure'),
        '.'
      ),
      React.createElement('p', { style: pStyle },
        'Your body doesn\'t flush lead or PFAS like it does water. Lead binds to bone. PFAS bind to proteins in your blood and accumulate in organs. Every glass you drink adds to the total. A child who drinks water with 15 ppb lead every day for 10 years has been accumulating lead in their developing brain for a decade. The individual daily dose sounds harmless — the lifetime accumulation is not.'
      ),
      React.createElement('p', { style: pStyle },
        'This is also why scientists often argue for limits far below what\'s legally allowed. The EPA sets MCLs based on a combination of health science and what\'s technically feasible for public water systems to achieve. The Environmental Working Group\'s health guideline for PFOA is 0.1 ppt — 40 times stricter than the EPA\'s limit of 4 ppt. Both are based on health research. The difference is what regulators believe public water systems can practically achieve.'
      ),

      React.createElement('h2', { style: h2Style }, 'How to read your own water report'),
      React.createElement('p', { style: pStyle },
        'When you look at a water quality report — whether from your public water system\'s Consumer Confidence Report or from WaterCheckup — here\'s what to focus on:'
      ),
      React.createElement('div', { style: { margin: '16px 0 28px', display: 'flex', flexDirection: 'column' as const, gap: 10 } },
        ...[
          { label: 'Check the unit', text: 'Is the number in ppm, ppb, or ppt? A 6 ppt reading and a 6 ppm reading are a million times different. Always confirm the unit before reacting.' },
          { label: 'Compare to the limit', text: 'Is the detected level above or below the EPA MCL? Above means a legal violation. Below means it\'s within the legal limit — but not necessarily safe by independent health standards.' },
          { label: 'Look for PFAS in ppt', text: 'PFAS are always measured in ppt because they\'re dangerous at such tiny concentrations. Anything above 4 ppt for PFOA or PFOS is above the 2024 EPA limit.' },
          { label: 'Lead is always in ppb', text: 'The EPA action level is 15 ppb. But the CDC and AAP say no level of lead is safe for children. If you see any lead detected, a certified filter is worth it.' },
        ].map(({ label, text }) =>
          React.createElement('div', { key: label, style: { display: 'flex', gap: 14, padding: '14px 16px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 10 } },
            React.createElement('div', { style: { width: 24, height: 24, borderRadius: '50%', background: '#0891b2', color: '#fff', fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 } }, '✓'),
            React.createElement('div', null,
              React.createElement('strong', { style: { ...strongStyle, display: 'block', marginBottom: 4 } }, label),
              React.createElement('span', { style: { color: '#cbd5e1', fontSize: 14, lineHeight: 1.8 } }, text),
            )
          )
        )
      ),

      React.createElement('h2', { style: h2Style }, 'What actually removes these contaminants'),
      React.createElement('p', { style: pStyle },
        'Understanding the units helps you understand why filters matter — and why not all filters are equal:'
      ),
      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#fca5a5' } }, 'Standard pitcher filters (basic Brita, PUR) '),
        'remove chlorine taste and some sediment. They do NOT reliably remove lead, PFAS, nitrates, or arsenic. If your water has any of these, a standard pitcher is not enough.',
      ),
      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: { color: '#e2e8f0' } }, 'Reverse osmosis (NSF 58 certified) '),
        'removes 99%+ of PFAS, lead, nitrates, arsenic, and hundreds of other contaminants. It is the only technology proven to reduce PFAS to safe levels at the tap. Under-sink RO or countertop RO (for renters) are both effective options.',
      ),
      React.createElement('p', { style: pStyle },
        'If your water report shows any PFAS above 4 ppt, lead above 5 ppb, or nitrates above 5 ppm — a certified reverse osmosis system is the right call. Use WaterCheckup to see your specific city\'s report, then take the 3-question filter quiz to find the right system for your home.'
      ),
    ),
  },

  'top-10-cities-hardest-tap-water': {
    title: 'Top 10 US Cities With the Hardest Tap Water (and What to Do About It)',
    excerpt:
      'Hard water is about geology, not bad public water system work. These ten major metros sit on aquifers and river sources where calcium and magnesium are naturally high — plus practical fixes for scale and drinking water.',
    seo: {
      title: 'Top 10 US Cities With the Hardest Tap Water (2026)',
      description:
        'Which major US cities have the hardest tap water? Regional geology, typical hardness patterns, links to free city water reports, and filter guidance.',
      canonical: 'https://watercheckup.com/blog/top-10-cities-hardest-tap-water',
      openGraph: {
        title: 'Top 10 US Cities With the Hardest Tap Water',
        description:
          'Limestone aquifers, desert rivers, and Great Plains geology — where hardness is the norm and how to treat it.',
      },
    },
    ...blogPostDateFields('top-10-cities-hardest-tap-water', '2026-05-09'),
    readTime: '9 min read',
    badge: 'Home',
    badgeColor: '#cbd5e1',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        '“Hard water” means high dissolved ',
        React.createElement('strong', { style: strongStyle }, 'calcium and magnesium'),
        ' — usually reported as calcium carbonate (CaCO₃) equivalent in mg/L or grains per gallon (gpg). It is not a contaminant violation by itself: EPA does not set a health limit for hardness. It ',
        React.createElement('strong', { style: strongStyle }, 'is'),
        ' annoying — scale on faucets, soap that will not lather, spotted dishes, dry skin, and shorter life for water heaters and appliances.'
      ),
      React.createElement('p', { style: pStyle },
        'This list highlights ',
        React.createElement('strong', { style: strongStyle }, 'ten large US metros'),
        ' where regional geology and typical public water system blends ',
        React.createElement('strong', { style: strongStyle }, 'most often'),
        ' produce very hard tap water. It is ',
        React.createElement('strong', { style: strongStyle }, 'not'),
        ' a milligram-for-milligram national public water system leaderboard: your exact ZIP, well field, and seasonal blend can differ from a neighbor. Always read your Consumer Confidence Report or run a home hardness strip if you need a number for sizing a softener. Softener kits in the catalog are check-current-price (Fleck 5600SXT, Aquasure Harmony); drinking-water RO is separate — Waterdrop G3P600. A shower filter still does not soften hardness.'
      ),

      React.createElement('p', { style: pStyle },
        'Phoenix ranks among the hardest — see our ',
        React.createElement('a', { href: '/water/phoenix', style: { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' } }, 'Phoenix water quality report'),
        ' for the scored breakdown with PFAS, chromium-6, and the full safety grade.'
      ),

      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: strongStyle }, 'How we picked these cities: '),
        'We combined USGS regional groundwater hardness patterns, major aquifer geology (limestone, dolomite, evaporite basins, desert mineralization), and WaterCheckup’s state-level hardness tiers used in our ZIP tool. For each city we link our ',
        React.createElement('strong', { style: strongStyle }, 'free EPA-backed metro report'),
        ' (SDWIS + UCMR5 context) — hardness is only one piece of what is in your glass.'
      ),

      React.createElement('h2', { style: h2Style }, 'Quick refresher: gpg vs mg/L'),
      React.createElement('p', { style: pStyle },
        'Most public water systems report hardness as CaCO₃. Rough guide: ',
        React.createElement('strong', { style: strongStyle }, '1 gpg ≈ 17.1 mg/L'),
        '. Water under ~60 mg/L (~3.5 gpg) feels soft; above ~120 mg/L (~7 gpg) most people call it hard; above ~180 mg/L (~10.5 gpg) is often labeled very hard in consumer literature. Your CCR may use either unit.'
      ),

      React.createElement('h2', { style: h2Style }, 'The top 10 cities'),
      React.createElement('div', { style: { margin: '8px 0 28px', display: 'flex', flexDirection: 'column' as const, gap: 14 } },
        ...HARDEST_TEN_CITIES.map((c, i) =>
          React.createElement('div', { key: c.slug, style: { padding: '16px 18px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 12 } },
            React.createElement('div', { style: { fontSize: 13, fontWeight: 800, letterSpacing: 1.2, color: '#a8b4c4', marginBottom: 6 } }, `NO. ${i + 1}`),
            React.createElement('div', { style: { fontSize: 17, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 } }, c.title),
            React.createElement('p', { style: { ...pStyle, margin: '0 0 12px' } }, c.text),
            React.createElement('a', { href: `/water/${c.slug}`, style: { fontSize: 13, fontWeight: 700, color: '#22d3ee', textDecoration: 'none' } }, `Free ${c.short} water report (EPA data) →`),
          )
        )
      ),

      React.createElement('h2', { style: h2Style }, 'Is hard water dangerous?'),
      React.createElement('p', { style: pStyle },
        'At typical municipal levels, hardness is ',
        React.createElement('strong', { style: strongStyle }, 'not a short-term health emergency'),
        '. Some studies even associate modest mineral content with dietary calcium intake — but you should not rely on tap water for nutrition. The real costs are ',
        React.createElement('strong', { style: strongStyle }, 'plumbing, appliances, cleaning, and comfort'),
        '. If you also have ',
        React.createElement('strong', { style: strongStyle }, 'lead'),
        ' risk from older plumbing, remember: ',
        React.createElement('strong', { style: strongStyle }, 'softeners do not remove lead'),
        '; they change water chemistry. Use NSF-certified filtration for metals and PFAS at the tap.'
      ),

      React.createElement('h2', { style: h2Style }, 'What actually fixes it'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Ion-exchange water softeners'),
        ' (salt-based) swap calcium and magnesium for sodium or potassium — that is the gold standard for ',
        React.createElement('strong', { style: strongStyle }, 'whole-home'),
        ' scale control. ',
        React.createElement('strong', { style: strongStyle }, 'Reverse osmosis'),
        ' strips hardness for ',
        React.createElement('strong', { style: strongStyle }, 'drinking and cooking'),
        ' and also removes PFAS, nitrate, and many metals — but it does not protect your shower or water heater. ',
        React.createElement('strong', { style: strongStyle }, 'Salt-free conditioners'),
        ' reduce scaling tendency without full ion exchange; results depend on water chemistry — size them with a real hardness test.'
      ),
      React.createElement('p', { style: pStyle },
        'For deeper product comparisons, see our ',
        React.createElement('a', { href: '/blog/best-water-filter-hard-water', style: { color: '#22d3ee', fontWeight: 700 } }, 'best water filters for hard water'),
        ' guide. For contaminant rankings (PFAS, lead, violations), start at the ',
        React.createElement('a', { href: '/worst', style: { color: '#22d3ee', fontWeight: 700 } }, 'WaterCheckup rankings hub'),
        '.'
      ),

      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#fbbf24' } }, 'Heads-up: '),
        'If you see blue-green staining or pinhole leaks, that can signal ',
        React.createElement('strong', { style: strongStyle }, 'corrosive'),
        ' water (low pH), not just hardness. Treating hardness without addressing corrosivity can worsen copper or lead release — get a full panel or ask your public water system about LCR corrosion control.'
      ),

      React.createElement('h2', { style: h2Style }, 'Check your own ZIP'),
      React.createElement('p', { style: pStyle },
        'City averages miss your block. Enter your ZIP on the WaterCheckup homepage for the exact EPA system serving your address — then decide whether you need softening, RO, or both.'
      ),
    ),
  },
};
