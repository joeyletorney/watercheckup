import { commercialPost } from './commercial-guide-data';
import React from 'react';
import type { Post } from './post-types';
import { blogPostDateFields } from '@/lib/blog-post-dates';
import { EXTRA_POSTS } from './extra-posts';
import { EXTRA_POSTS_2 } from './extra-posts-2';
import { EXTRA_POSTS_3 } from './extra-posts-3';
import { EXTRA_POSTS_4 } from './extra-posts-4';
import { EXTRA_POSTS_5 } from './extra-posts-5';
import { EXTRA_POSTS_NYC } from './extra-posts-nyc';
import { EXTRA_POSTS_SA } from './extra-posts-sa';
import { EXTRA_POSTS_SHOWER } from './extra-posts-shower';
import { EXTRA_POSTS_ALERTS } from './extra-posts-alerts';
import { EXTRA_POSTS_MD } from './extra-posts-md';
import { EXTRA_POSTS_MYTHS } from './extra-posts-myths';
import { amazonDpUrl } from '@/lib/amazon-affiliate';

const WATERDROP = 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb';
const AMAZON_TAG = 'watercheckup-20';
// Shared top-3 pick sets used across blog posts
const TOP_3_RO = [
  { product: 'Waterdrop G3P600 RO', brand: 'Waterdrop', price: 'Check current price', reason: 'Tankless under-sink RO. IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Not a certified lead listing.', link: `https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb`, amazon: '', badge: 'BEST VALUE' },
  { product: "AquaTru Classic Countertop RO", brand: "AquaTru", price: "Check current price", reason: "Countertop reverse osmosis without plumbing changes. Requires an outlet, manual tank refills and cleaning. Check the exact Classic model’s performance data and replacement costs.", link: "https://aquatru.com/products/countertop-reverse-osmosis-water-purifier", amazon: "https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20", badge: "COUNTERTOP RO" },
  { product: "Epic Smart Shield", brand: "Epic Water Filters", price: "Check current price", reason: "Carbon-block under-sink filter connecting to the existing cold-water line. No RO drain or dedicated faucet. Not reverse osmosis or a softener; check the exact model’s performance data for your concern.", link: "https://www.epicwaterfilters.com/products/epic-smart-shield-under-sink-water-filter-system", amazon: "https://www.amazon.com/dp/B076S1W5QY?tag=watercheckup-20", badge: "DIRECT-CONNECT CARBON" },
];
const TOP_3_PITCHER = [
  { product: 'Clearly Filtered 10-Cup Pitcher', brand: 'Clearly Filtered', price: 'Check current price', reason: 'NSF/ANSI 42 and 372 certified. Broader PFAS, lead, and 53/401/P473 figures are published lab tests, not NSF listings.', link: amazonDpUrl('B0DFC22BHT'), amazon: `https://www.amazon.com/dp/B0DFC22BHT?tag=${AMAZON_TAG}`, badge: 'EDITORS PICK' },
  { product: 'Waterdrop PT-07B Pitcher', brand: 'Waterdrop', price: 'Check current price', reason: 'Certified NSF/ANSI 42 and 372 only. Chlorine/taste; PFOA/PFOS reduction is third-party lab testing, not NSF 53 or certified lead reduction. No installation needed.', link: 'https://www.waterdropfilter.com/products/water-pitcher-with-filter?ref=anbyjkqb', amazon: '', badge: 'BEST VALUE' },
  { product: 'ZeroWater 10-Cup Pitcher', brand: 'ZeroWater', price: 'Check current price', reason: 'IAPMO NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). Includes a TDS meter. Arsenic is not an NSF 53 listing.', link: 'https://zerowater.com/collections/water-filter-pitchers-dispensers', amazon: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON_TAG}`, badge: 'REMOVES TDS' },
];


const h2Style: React.CSSProperties = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '56px 0 18px', lineHeight: 1.3 };
const h3Style: React.CSSProperties = { fontSize: 18, fontWeight: 700, color: '#e2e8f0', margin: '40px 0 14px' };
const pStyle: React.CSSProperties = { margin: '0 0 20px', color: '#cbd5e1', lineHeight: 1.85 };
const strongStyle: React.CSSProperties = { color: '#e2e8f0', fontWeight: 700 };
const calloutStyle: React.CSSProperties = { margin: '40px 0', padding: '18px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 10, fontSize: 15, color: '#cbd5e1', lineHeight: 1.75 };
const warnStyle: React.CSSProperties = { margin: '40px 0', padding: '18px 22px', background: '#ef444410', border: '1px solid #ef444430', borderRadius: 10, fontSize: 15, color: '#cbd5e1', lineHeight: 1.75 };
const linkStyle: React.CSSProperties = { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' };

export const POSTS: Record<string, Post> = {
  'is-pfas-in-my-tap-water': {
    title: 'Is PFAS in My Tap Water? What the EPA Data Actually Shows',
    excerpt: 'PFAS "forever chemicals" have been found in 45% of US tap water. Here\'s how to find out if your water is affected — and what to do about it.',
    ...blogPostDateFields('is-pfas-in-my-tap-water', '2026-03-28'),
    readTime: '8 min read',
    badge: 'PFAS',
    badgeColor: '#0891b2',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'In 2023, the US Geological Survey released a landmark study: PFAS "forever chemicals" were detected in ',
        React.createElement('strong', { style: strongStyle }, '45% of US tap water samples'),
        '. Not 4.5%. Forty-five percent. Nearly half of all American homes may have PFAS flowing from their taps right now — and most people have no idea.'
      ),
      React.createElement('p', { style: pStyle },
        'This guide will tell you exactly what PFAS are, where they come from, how to find out if your water is affected, and — most importantly — what actually removes them.'
      ),

      React.createElement('h2', { style: h2Style }, 'What Are PFAS?'),
      React.createElement('p', { style: pStyle },
        'PFAS stands for per- and polyfluoroalkyl substances. There are over 12,000 PFAS compounds, and what they all share is an extremely strong carbon-fluorine bond — the strongest bond in organic chemistry. That\'s why they\'re called "forever chemicals." They don\'t break down in the environment. They don\'t break down in your body. They accumulate.'
      ),
      React.createElement('p', { style: pStyle },
        'PFAS were invented in the 1940s and used in everything: non-stick cookware, waterproof clothing, food packaging, firefighting foam, stain-resistant carpet, and hundreds of industrial processes. Decades of manufacturing and disposal have put PFAS into groundwater, rivers, and ultimately your tap water.'
      ),
      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#ef4444' } }, '⚠ Health risks linked to PFAS exposure: '),
        'Kidney cancer, testicular cancer, thyroid disease, immune system suppression, hormone disruption, high cholesterol, pregnancy complications, and reduced vaccine effectiveness in children.'
      ),

      React.createElement('h2', { style: h2Style }, 'How PFAS Gets Into Your Tap Water'),
      React.createElement('p', { style: pStyle },
        'The main sources are military bases (AFFF firefighting foam), industrial manufacturing plants, landfills, and wastewater treatment plants that can\'t filter PFAS out. PFAS leach into groundwater and travel long distances — meaning your public water system\'s source water can be contaminated even if there\'s no PFAS facility nearby.'
      ),
      React.createElement('p', { style: pStyle },
        'The EPA finalized its first-ever PFAS drinking water standard in April 2024, setting limits for PFOA and PFOS at ',
        React.createElement('strong', { style: strongStyle }, '4 parts per trillion'),
        ' — down from the previous health advisory of 70 ppt. That\'s an 18x tightening of the standard. Public water systems have until 2029 to comply; 2026 is still in that implementation window, so a ZIP check can show monitoring results before a utility is fully treating to the new MCLs.'
      ),

      React.createElement('h2', { style: h2Style }, 'How to Find Out If PFAS Is in Your Water'),
      React.createElement('p', { style: pStyle },
        'There are three ways to check:'
      ),
      React.createElement('h3', { style: h3Style }, '1. Enter Your ZIP on WaterCheckup'),
      React.createElement('p', { style: pStyle },
        'Our free tool pulls live EPA SDWIS data and UCMR5 PFAS monitoring results for your exact water system. Enter your ZIP above and look for PFAS in your contaminant list.'
      ),
      React.createElement('h3', { style: h3Style }, '2. Read Your Annual Water Quality Report (CCR)'),
      React.createElement('p', { style: pStyle },
        'Every public water system is required to send customers an annual Consumer Confidence Report (CCR) by July 1st. Starting with the 2024 reporting year, public water systems must include PFAS results if they\'re above the new EPA limits. Call your public water system and ask for the most recent CCR.'
      ),
      React.createElement('h3', { style: h3Style }, '3. Order a Home Water Test'),
      React.createElement('p', { style: pStyle },
        'A certified lab test for PFAS runs $150-300 and gives you the most granular data. Look for labs certified under EPA Method 533 or 537.1. This is worth doing if you\'re on well water or in a high-risk area near military bases or industrial sites.'
      ),

      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: strongStyle }, '🔬 High-risk areas for PFAS: '),
        'Near military bases (especially those that used AFFF foam), near chemical manufacturing plants (DuPont/Chemours in NC/WV, 3M facilities in MN), agricultural areas where PFAS-contaminated biosolids were applied as fertilizer, and near major airports.'
      ),

      React.createElement('h2', { style: h2Style }, 'What Filters Actually Remove PFAS'),
      React.createElement('p', { style: pStyle },
        'This is where most people get it wrong. Standard water filters do NOT remove PFAS. Here\'s the breakdown:'
      ),
      React.createElement('h3', { style: h3Style }, '❌ Does NOT remove PFAS'),
      React.createElement('p', { style: pStyle },
        'Standard Brita pitcher filters, refrigerator filters, basic faucet-mount filters, and sediment filters do not remove PFAS. They\'re designed for chlorine, taste, and odor — not forever chemicals.'
      ),
      React.createElement('h3', { style: h3Style }, '✅ Does remove PFAS'),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Reverse osmosis (RO) systems'),
        ' — Compare models with a listed PFOA/PFOS claim. NSF/ANSI 58 is the RO standard; it is not a PFAS listing by itself. Waterdrop G3P600 is certified by IAPMO to NSF/ANSI 53 for PFOA/PFOS.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Certified activated carbon block filters'),
        ' — Some pitcher and countertop units carry a listed PFOA/PFOS or Total PFAS claim (for example ZeroWater ZEROP10 or PUR PLUS). NSF/ANSI 53 or 58 is not a PFAS listing by itself. They require no installation.'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Granular activated carbon (GAC)'),
        ' — Used in whole-house systems. Reduces but doesn\'t eliminate PFAS — the contact time matters. Certified GAC systems can achieve meaningful PFAS reduction but RO is superior for drinking water.'
      ),

      React.createElement('h2', { style: h2Style }, 'Our Recommendation'),
      React.createElement('p', { style: pStyle },
        'For drinking and cooking water, a ',
        React.createElement('strong', { style: strongStyle }, 'tankless under-sink RO system'),
        ' is the current under-sink pick when the listing names PFOA/PFOS. The Waterdrop G3P600 is certified by IAPMO to NSF/ANSI 53 for PFOA/PFOS and NSF/ANSI 58 for reverse osmosis. It is not a certified lead listing. Check current price. A pitcher with a Total PFAS listing (ZeroWater ZEROP10 or PUR PLUS) is the no-install alternative.'
      ),
      React.createElement('p', { style: pStyle },
        'If you\'re a renter with no plumbing access, the AquaTru Classic countertop RO is the current no-install option, certified by IAPMO to NSF/ANSI 42, 53, 58, and 401. Waterdrop K19-S is discontinued. Check current price.'
      ),
      React.createElement('p', { style: pStyle },
        'The most important thing: ',
        React.createElement('strong', { style: strongStyle }, 'check your water first'),
        '. Enter your ZIP above to see if PFAS has been detected in your system, at what levels, and how that compares to the new EPA limits.'
      ),
    ),
  },

  'best-water-filter-for-lead-removal': commercialPost('best-water-filter-for-lead-removal', '2026-03-29', 'Lead', '#d97706'),

  'what-does-epa-water-violation-mean': {
    title: 'What Does an EPA Water Violation Actually Mean for Your Health?',
    excerpt: 'Your public water system sent a notice. Or you found a violation on EPA\'s database. Here\'s exactly what it means, what the risk is, and what to do.',
    ...blogPostDateFields('what-does-epa-water-violation-mean', '2026-03-30'),
    readTime: '7 min read',
    badge: 'EPA',
    badgeColor: '#7c3aed',
    topPicks: TOP_3_RO,
    content: React.createElement(React.Fragment, null,
      React.createElement('p', { style: pStyle },
        'You got a notice in the mail. Or you ran your water system through a database and saw a red flag. Your public water system has an EPA violation. Now what?'
      ),
      React.createElement('p', { style: pStyle },
        'The first thing to understand: not all violations are created equal. Some mean your water had a dangerous contaminant above the legal limit. Others mean your public water system forgot to file paperwork. Here\'s how to tell the difference — and what to actually do.'
      ),

      React.createElement('h2', { style: h2Style }, 'The Two Types of EPA Violations'),

      React.createElement('h3', { style: h3Style }, '1. Health-Based Violations'),
      React.createElement('p', { style: pStyle },
        'These are the ones that matter for your health. A health-based violation means a contaminant was detected above the EPA\'s Maximum Contaminant Level (MCL) — the legal limit — or that a required treatment technique wasn\'t being used. Examples:'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Maximum Contaminant Level (MCL) violations:'),
        ' Nitrates above 10 mg/L, arsenic above 10 ppb, lead above 15 ppb (at the 90th percentile), coliform bacteria detected, disinfection byproducts (THMs above 80 ppb, HAA5 above 60 ppb).'
      ),
      React.createElement('p', { style: pStyle },
        React.createElement('strong', { style: strongStyle }, 'Treatment technique (TT) violations:'),
        ' The public water system failed to properly disinfect water, failed to control corrosion (which causes lead leaching), or failed to filter surface water properly.'
      ),
      React.createElement('div', { style: warnStyle },
        React.createElement('strong', { style: { color: '#ef4444' } }, '⚠ If you received a "Boil Water Advisory" or "Do Not Drink" notice: '),
        'This is a health-based violation at the most serious level. Follow the instructions immediately. Use bottled water for drinking and cooking until the advisory is lifted.'
      ),

      React.createElement('h3', { style: h3Style }, '2. Monitoring and Reporting Violations'),
      React.createElement('p', { style: pStyle },
        'These are administrative violations — the public water system failed to test for something on schedule, or failed to report results to the state on time. They do NOT necessarily mean there\'s a problem with your water. But they do mean you have less information than you should. Take these as a reason to be more vigilant, not an emergency.'
      ),

      React.createElement('h2', { style: h2Style }, 'The Notice You Received'),
      React.createElement('p', { style: pStyle },
        'When a public water system has a health-based violation, federal law requires them to notify customers within a specific timeframe depending on the severity. The notice must tell you:'
      ),
      React.createElement('p', { style: pStyle },
        '• What contaminant exceeded the limit and by how much\n• What the potential health effects are\n• What the public water system is doing to fix it\n• What you can do in the meantime (alternative water sources, boiling, etc.)'
      ),
      React.createElement('p', { style: pStyle },
        'Read the notice carefully. The most important line is the one that tells you what the contaminant is and what the health risk is for different populations (infants, pregnant women, immunocompromised individuals are always at higher risk).'
      ),

      React.createElement('h2', { style: h2Style }, 'Meeting the Legal Limit ≠ Safe'),
      React.createElement('p', { style: pStyle },
        'Here\'s something that surprises most people: ',
        React.createElement('strong', { style: strongStyle }, 'your water can meet all EPA legal limits and still contain contaminants whose EPA health goal is zero.'),
      ),
      React.createElement('p', { style: pStyle },
        'EPA limits are set by balancing health risk against what\'s technically and economically feasible to achieve — not purely on what\'s safest. For example, the EPA\'s arsenic limit is 10 ppb, but the WHO recommends 10 ppb as a maximum and notes that even lower is better. The EPA\'s lead "action level" is 15 ppb, but the CDC says there\'s no safe level of lead.'
      ),
      React.createElement('p', { style: pStyle },
        'EPA health goals (MCLGs) are often lower than the legal limit. For lead, arsenic, PFOA, and PFOS the health goal is zero. A system can meet every MCL and still show detections you might want to filter at the tap.'
      ),

      React.createElement('div', { style: calloutStyle },
        React.createElement('strong', { style: strongStyle }, '💡 The takeaway: '),
        'A violation is a red flag, but the absence of violations is not a green light. Filtration makes sense even for water systems with clean compliance records — especially for families with infants, pregnant women, or immunocompromised individuals. The EPA Lead and Copper Rule Improvements also require systems to replace lead service lines within 10 years; that is a pipe-replacement deadline, not a reason to skip a certified tap filter in the meantime.'
      ),

      React.createElement('h2', { style: h2Style }, 'What to Do After a Violation'),

      React.createElement('h3', { style: h3Style }, 'Short term'),
      React.createElement('p', { style: pStyle },
        'Follow the public water system\'s instructions. If there\'s a boil water advisory, boil. If they say use alternative water, use bottled water for drinking and cooking. Don\'t use tap water for infant formula during a microbiological violation.'
      ),

      React.createElement('h3', { style: h3Style }, 'Medium term'),
      React.createElement('p', { style: pStyle },
        'Install a certified filter appropriate for the contaminant that violated. Nitrate violation? You need an RO system with a listed nitrate claim. Lead violation? A filter listed to NSF/ANSI 53 (or IAPMO/WQA equivalent) for lead, or an RO that lists lead. Disinfection byproduct violation? Certified carbon block or RO. PFAS? An RO or carbon system with a listed PFOA/PFOS or Total PFAS claim, not NSF/ANSI 58 by itself.'
      ),

      React.createElement('h3', { style: h3Style }, 'Long term'),
      React.createElement('p', { style: pStyle },
        'Check your water regularly. Enter your ZIP on WaterCheckup to see your public water system\'s current violation history and contaminant levels. Sign up for your public water system\'s alert list if they have one. Read your annual CCR (Consumer Confidence Report) when it arrives.'
      ),

      React.createElement('h2', { style: h2Style }, 'How to Look Up Your Violations'),
      React.createElement('p', { style: pStyle },
        'Enter your ZIP code above to see your water system\'s current EPA SDWIS data — including any active violations, historical violations, and the contaminants your public water system monitors for. It\'s free and pulls directly from EPA\'s database in real time.'
      ),
      React.createElement('p', { style: pStyle },
        'You can also search EPA\'s ECHO database directly at echo.epa.gov, but WaterCheckup presents the same data in a format that\'s actually readable.'
      ),
    ),
  },

  ...EXTRA_POSTS,
  ...EXTRA_POSTS_2,
  ...EXTRA_POSTS_3,
  ...EXTRA_POSTS_SA,
  ...EXTRA_POSTS_4,
  ...EXTRA_POSTS_5,
  ...EXTRA_POSTS_NYC,
  ...EXTRA_POSTS_SHOWER,
  ...EXTRA_POSTS_ALERTS,
  ...EXTRA_POSTS_MD,
  ...EXTRA_POSTS_MYTHS,
};
