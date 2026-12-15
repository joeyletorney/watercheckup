import React from 'react';
import type { Post } from './post-types';
import { blogPostDateFields } from '@/lib/blog-post-dates';
import { amazonDpUrl } from '@/lib/amazon-affiliate';
import { tapScoreUrl } from '@/lib/simplelab-links';

const WATERDROP = 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb';
const AMAZON_TAG = 'watercheckup-20';
// Shared top-3 pick sets used across blog posts
const TOP_3_RO = [

  { product: 'Waterdrop G3P600 RO', brand: 'Waterdrop', price: 'Check current price', reason: 'Tankless under-sink RO. IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Not a certified lead listing.', link: `https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb`, amazon: '', badge: 'BEST VALUE' },
  { product: "Epic Smart Shield", brand: "Epic Water Filters", price: "Check current price", reason: "Carbon-block under-sink filter connecting to the existing cold-water line. No RO drain or dedicated faucet. Not reverse osmosis or a softener; check the exact model’s performance data for your concern.", link: "https://www.epicwaterfilters.com/products/epic-smart-shield-under-sink-water-filter-system", amazon: "https://www.amazon.com/dp/B076S1W5QY?tag=watercheckup-20", badge: "DIRECT-CONNECT CARBON" },
];
const TOP_3_LEAD = [
  { product: 'Clearly Filtered 10-Cup Pitcher', brand: 'Clearly Filtered', price: 'Check current price', reason: 'NSF/ANSI 42 and 372 certified. Broader PFAS, lead, and 53/401/P473 figures are published lab tests, not NSF listings.', link: amazonDpUrl('B0DFC22BHT'), amazon: `https://www.amazon.com/dp/B0DFC22BHT?tag=${AMAZON_TAG}`, badge: 'BEST FOR LEAD + PFAS' },

  { product: 'ZeroWater 10-Cup Pitcher', brand: 'ZeroWater', price: 'Check current price', reason: 'IAPMO NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). Includes TDS meter. Arsenic is not an NSF 53 listing.', link: 'https://zerowater.com/collections/water-filter-pitchers-dispensers', amazon: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON_TAG}`, badge: 'BEST VALUE' },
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

export const EXTRA_POSTS: Record<string, Post> = {
  'how-to-read-your-consumer-confidence-report': {
    title: 'How to Read Your Consumer Confidence Report (CCR)',
    excerpt:
      'Every public water system sends an annual water quality report. Here is how to find yours, what the tables mean, and which lines actually matter for your health.',
    ...blogPostDateFields('how-to-read-your-consumer-confidence-report', '2026-03-31'),
    readTime: '9 min read',
    badge: 'Guides',
    badgeColor: '#22c55e',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          The <strong style={strongStyle}>Consumer Confidence Report (CCR)</strong> is the annual water quality report your public water system must provide (by July 1 for the previous calendar year). If you get a water bill, you should get a CCR — often by mail, email, or a link on the public water system website.
        </p>
        <p style={pStyle}>
          Think of it as the public water system&apos;s report card: what was detected, at what levels, and how that compares to EPA limits. It is not a substitute for testing <em>your</em> plumbing, but it is the best free overview of your supplier&apos;s water. A separate EPA revision of the Consumer Confidence Report rule takes effect January 1, 2027, so later reports should be easier to read than many of the PDFs systems still post in 2026.
        </p>

        <h2 style={h2Style}>Where to get your CCR</h2>
        <p style={pStyle}>
          Search <strong style={strongStyle}>“[your city] water consumer confidence report”</strong> or call the number on your bill. Large systems usually post PDFs online. If you rent, the landlord may not forward it — pull it directly from the water provider.
        </p>

        <h2 style={h2Style}>What to look for first</h2>
        <h3 style={h3Style}>1. Water source</h3>
        <p style={pStyle}>
          Surface water (rivers, lakes) and groundwater behave differently. Surface sources often have more organic matter and disinfection byproducts; groundwater may have different mineral and natural contaminant profiles.
        </p>
        <h3 style={h3Style}>2. Detected vs. not detected</h3>
        <p style={pStyle}>
          Public water systems test for many contaminants; <strong style={strongStyle}>“not detected”</strong> does not always mean zero — it means below the lab&apos;s reporting limit for that test. A detection at any level deserves context next to the EPA limit.
        </p>
        <h3 style={h3Style}>3. The MCL column</h3>
        <p style={pStyle}>
          The <strong style={strongStyle}>Maximum Contaminant Level (MCL)</strong> is the legal limit. Numbers above the MCL are violations. Numbers below the MCL can still matter for health depending on the contaminant and who drinks the water.
        </p>

        <div style={calloutStyle}>
          <strong style={strongStyle}>Tip: </strong>
          Cross-check your CCR with WaterCheckup: enter your ZIP for a structured view of violations, PFAS monitoring where available, and contaminant context in plain language.
        </div>

        <h2 style={h2Style}>Lead and copper: read carefully</h2>
        <p style={pStyle}>
          Lead results in a CCR often reflect <strong style={strongStyle}>system-wide sampling programs</strong>, not necessarily the water at your kitchen tap. If you have lead service lines or older plumbing, consider a certified lead test and a filter certified for lead (NSF/ANSI 53). The EPA Lead and Copper Rule Improvements require systems to replace lead service lines within 10 years — that is distribution-system work, not a tap-level result in this year&apos;s CCR.
        </p>

        <h2 style={h2Style}>Disinfection byproducts (TTHM, HAA5)</h2>
        <p style={pStyle}>
          Chlorine (or chloramine) reacting with organic matter forms <strong style={strongStyle}>trihalomethanes (TTHM)</strong> and <strong style={strongStyle}>haloacetic acids (HAA5)</strong>. CC Rs usually report running annual averages. If you are close to limits, a certified carbon filter or RO for drinking water can reduce exposure.
        </p>

        <h2 style={h2Style}>Bottom line</h2>
        <p style={pStyle}>
          Your CCR is the official yearly snapshot from the supplier. Read the tables once, note what was detected, then decide whether point-of-use filtration or further testing makes sense for your home.
        </p>
      </>
    ),
  },

  'chloramine-vs-chlorine-in-tap-water': {
    title: 'Chloramine vs. Chlorine in Tap Water: What It Means for Filters',
    excerpt:
      'Many cities switched to chloramine for longer-lasting disinfection. That changes taste, byproduct chemistry, and which filters work best — here is the practical breakdown.',
    ...blogPostDateFields('chloramine-vs-chlorine-in-tap-water', '2026-04-01'),
    readTime: '8 min read',
    badge: 'Treatment',
    badgeColor: '#0ea5e9',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          Most U.S. drinking water is disinfected with <strong style={strongStyle}>chlorine</strong> or <strong style={strongStyle}>chloramine</strong> (chlorine + ammonia). Both keep water safe from bacteria as it travels through pipes — but they behave differently in your home. Your 2026 CCR still names the residual disinfectant; that line is what decides whether a shower cartridge should be KDF/carbon (free chlorine) or vitamin C (chloramine).
        </p>

        <h2 style={h2Style}>Chlorine (free chlorine)</h2>
        <p style={pStyle}>
          Free chlorine is reactive and dissipates faster. It often produces a stronger “pool” smell right at the tap. Many basic carbon filters are tested for reducing chlorine taste and odor (often NSF/ANSI 42).
        </p>

        <h2 style={h2Style}>Chloramine</h2>
        <p style={pStyle}>
          Chloramine persists longer in distribution systems, which is why large systems switched — it helps maintain disinfection all the way to distant customers. The tradeoff: it is <strong style={strongStyle}>less volatile</strong> than chlorine, so “letting water sit out” does less for smell, and some fish/aquarium and kidney dialysis applications need special handling (follow medical guidance).
        </p>

        <div style={warnStyle}>
          <strong style={{ color: '#f59e0b' }}>Filter shopping: </strong>
          A filter that only claims “chlorine reduction” may not perform the same for chloramine. Look for explicit chloramine reduction language and NSF listings that match what your public water system uses.
        </div>

        <h2 style={h2Style}>Byproducts: TTHM and HAA5 still apply</h2>
        <p style={pStyle}>
          Chloramine still forms <strong style={strongStyle}>disinfection byproducts</strong> (e.g., TTHM, HAA5) when it reacts with organic matter. Your CCR should show running averages compared to EPA limits.
        </p>

        <h2 style={h2Style}>What actually works at the kitchen sink</h2>
        <h3 style={h3Style}>Carbon block (certified)</h3>
        <p style={pStyle}>
          High-quality catalytic or specialty carbons can reduce chloramine for drinking water when certified for that claim. Capacity depends on contact time and cartridge size — undersink systems usually outperform small pitchers.
        </p>
        <h3 style={h3Style}>Reverse osmosis</h3>
        <p style={pStyle}>
          <strong style={strongStyle}>RO</strong> is the most reliable way to reduce a wide range of contaminants for drinking and cooking, including chloramine and many related byproducts, assuming routine cartridge replacement.
        </p>

        <h2 style={h2Style}>How to know which you have</h2>
        <p style={pStyle}>
          Read your CCR or call your public water system — they will state whether the residual disinfectant is chlorine, chloramine, or a combination. Match that to your filter&apos;s certifications.
        </p>
        <p style={pStyle}>
          At the shower, KDF/carbon cartridges are built around free chlorine; vitamin C handles chloramine better.
          See the{' '}
          <a href="/blog/best-shower-filter-2026" style={{ color: '#22d3ee', fontWeight: 600, textDecoration: 'none' }}>
            2026 shower filter guide
          </a>
          {' '}for what those devices can and cannot do.
        </p>
      </>
    ),
  },

  'private-well-water-testing-101': {
    title: 'Private Well Water Testing 101: What to Order and How Often',
    excerpt:
      'Wells are not covered by EPA drinking water rules the same way city water is. Here is a sensible testing schedule, which labs to use, and what results mean for treatment.',
    ...blogPostDateFields('private-well-water-testing-101', '2026-04-02'),
    readTime: '10 min read',
    badge: 'Wells',
    badgeColor: '#a855f7',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          If you drink from a <strong style={strongStyle}>private well</strong>, you are your own public water system. There is no annual CCR in the mailbox — safety depends on regular testing and maintaining pumps, casings, and any treatment equipment. The EPA&apos;s 2024 PFAS drinking-water limits (compliance due 2029) apply to public water systems, not private wells, so well owners still need a certified lab panel rather than a city report.
        </p>

        <div style={warnStyle}>
          <strong style={{ color: '#ef4444' }}>Important: </strong>
          Total dissolved solids (TDS) pens and strip tests cannot prove your water meets health goals. They are hints, not substitutes for a certified lab panel appropriate to your region and risks.
        </div>

        <h2 style={h2Style}>Baseline tests (most wells)</h2>
        <p style={pStyle}>
          A common starting panel includes <strong style={strongStyle}>bacteria (coliform / E. coli)</strong>, <strong style={strongStyle}>nitrates</strong>, <strong style={strongStyle}>pH</strong>, conductivity/TDS, and common ions (hardness, iron, manganese, sulfate, chloride). Your state health department often publishes minimum recommendations.
        </p>

        <h2 style={h2Style}>Regional hazards to ask about</h2>
        <p style={pStyle}>
          Depending on geology and nearby land use, labs may add <strong style={strongStyle}>arsenic</strong>, <strong style={strongStyle}>uranium</strong>, <strong style={strongStyle}>radon in water</strong>, <strong style={strongStyle}>volatile organic compounds (VOCs)</strong>, or <strong style={strongStyle}>PFAS</strong>. A local environmental lab can recommend add-ons based on ZIP code and aquifer type.
        </p>

        <h2 style={h2Style}>How often</h2>
        <ul style={{ ...pStyle, paddingLeft: 22, margin: '0 0 20px' }}>
          <li style={{ marginBottom: 10 }}><strong style={strongStyle}>Bacteria:</strong> annually, and after flooding, well work, or any change in taste/odor.</li>
          <li style={{ marginBottom: 10 }}><strong style={strongStyle}>Nitrate:</strong> at least annually if infants or pregnancy are in the home; many states recommend yearly testing.</li>
          <li style={{ marginBottom: 10 }}><strong style={strongStyle}>Arsenic / metals:</strong> every few years unless you are near known hotspots or treatment changes — follow local guidance.</li>
        </ul>

        <h2 style={h2Style}>Sampling matters</h2>
        <p style={pStyle}>
          Use the lab&apos;s chain-of-custody instructions: first-draw vs. flushed samples tell different stories for metals. For bacteria, follow sterile bottle procedures and sample timing exactly.
        </p>

        <h2 style={h2Style}>Treatment: do not guess</h2>
        <p style={pStyle}>
          Pick treatment based on <strong style={strongStyle}>documented results</strong>. For example, nitrates often require RO or distillation; bacteria usually points to disinfection/UV and fixing the source of contamination; acidic pH may need neutralization — but the right fix depends on the full chemistry.
        </p>

        <div style={{ margin: '32px 0', padding: '18px 22px', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: '#a78bfa', marginBottom: 8 }}>🧪 CERTIFIED WELL PANEL</div>
          <p style={{ margin: '0 0 12px', color: '#cbd5e1', fontSize: 14, lineHeight: 1.6 }}>
            Tap Score mail-in well panels cover bacteria, nitrates, metals, PFAS, and other well-specific contaminants — results in about a week with guidance on what to treat.
          </p>
          <a href={tapScoreUrl('https://mytapscore.com/collections/well-water-tests')} target="_blank" rel="noopener noreferrer sponsored" data-product="Tap Score Well Water Test" style={{ display: 'inline-block', padding: '9px 18px', background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', borderRadius: 7, color: '#fff', fontSize: 13, fontWeight: 800, textDecoration: 'none' }}>
            Tap Score Well Water Test →
          </a>
        </div>

        <div style={calloutStyle}>
          <strong style={strongStyle}>City water vs. well: </strong>
          WaterCheckup focuses on public water systems. For wells, start with your county extension or state environmental health office for vetted lab lists and local hazard maps.
        </div>
      </>
    ),
  },

  'disinfection-byproducts-tthm-haa5-explained': {
    title: 'Disinfection Byproducts (TTHM & HAA5): What They Are and How to Reduce Them',
    excerpt:
      'Disinfecting water creates byproducts like TTHM and HAA5. Here is what the acronyms mean, how EPA regulates them, and practical ways to lower exposure at home.',
    ...blogPostDateFields('disinfection-byproducts-tthm-haa5-explained', '2026-04-03'),
    readTime: '7 min read',
    badge: 'Health',
    badgeColor: '#f59e0b',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          Chlorine and chloramine keep distribution systems safe, but they also react with natural organic matter to form <strong style={strongStyle}>disinfection byproducts (DBPs)</strong>. Two common groups regulated in drinking water are <strong style={strongStyle}>trihalomethanes (TTHM)</strong> and <strong style={strongStyle}>haloacetic acids (HAA5)</strong>. Those MCLs are unchanged in 2026; the newer EPA work on PFAS (2024 limits, 2029 compliance) and lead service-line replacement does not replace TTHM/HAA5 monitoring on your CCR.
        </p>

        <h2 style={h2Style}>What TTHM and HAA5 are (in plain English)</h2>
        <p style={pStyle}>
          They are families of chemical byproducts formed when disinfectants react with organics in source water. Public water systems manage them with source-water treatment, coagulation, and careful dosing — but levels can still approach limits during certain seasons or conditions.
        </p>

        <h2 style={h2Style}>How EPA regulates them</h2>
        <p style={pStyle}>
          EPA sets <strong style={strongStyle}>Maximum Contaminant Levels (MCLs)</strong> and uses <strong style={strongStyle}>running annual averages</strong> for TTHM/HAA5 compliance in many cases — your CCR should show whether the system was in compliance.
        </p>

        <div style={calloutStyle}>
          <strong style={strongStyle}>Why people filter anyway: </strong>
          Even when a system meets legal limits, some households (pregnancy, medical sensitivity) choose extra margin for water they drink and cook with — that is a personal risk tradeoff, not a regulatory failure by itself.
        </div>

        <h2 style={h2Style}>Health context (high level)</h2>
        <p style={pStyle}>
          Regulatory limits for DBPs balance long-term health risk against feasibility. If you want the deep dive, read your public water system&apos;s CCR language on health effects — it is written for consumers and reviewed for accuracy.
        </p>

        <h2 style={h2Style}>Practical ways to reduce exposure</h2>
        <h3 style={h3Style}>1. Filter drinking and cooking water</h3>
        <p style={pStyle}>
          <strong style={strongStyle}>NSF-certified carbon systems</strong> and <strong style={strongStyle}>reverse osmosis</strong> are common approaches for point-of-use reduction. Whole-house filtration changes shower/bath exposure too, but sizing and maintenance are more complex — work with a qualified water treatment pro if you go that route.
        </p>
        <h3 style={h3Style}>2. Cold water for cooking</h3>
        <p style={pStyle}>
          Using cold tap water for cooking and preparing drinks reduces leaching of metals from plumbing and avoids concentrating some volatiles — it is a simple habit alongside filtration.
        </p>
        <h3 style={h3Style}>3. Stay informed</h3>
        <p style={pStyle}>
          If your system posts quarterly or annual DBP results, watch trends. Spikes can track seasonal algae or source-water changes.
        </p>

        <h2 style={h2Style}>Bottom line</h2>
        <p style={pStyle}>
          TTHM and HAA5 are normal, regulated consequences of making water microbiologically safe. Check your CCR for compliance, then decide if point-of-use filtration matches your comfort level for drinking water.
        </p>
      </>
    ),
  },
};
