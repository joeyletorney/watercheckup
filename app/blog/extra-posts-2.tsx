import React from 'react';
import type { Post } from './post-types';
import { blogPostDateFields } from '@/lib/blog-post-dates';
import { amazonDpUrl } from '@/lib/amazon-affiliate';
import { tapScoreUrl } from '@/lib/simplelab-links';
import { GetWaterTestedHere } from '@/components/GetWaterTestedHere';

const WATERDROP = 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb';
const AMAZON_TAG = 'watercheckup-20';
// Shared top-3 pick sets used across blog posts
const TOP_3_RO = [

  { product: 'Waterdrop G3P600 RO', brand: 'Waterdrop', price: 'Check current price', reason: 'Tankless design with smart LED faucet — with strong NSF certification. NSF/ANSI 42, 58, 372 per the manufacturer, 600 GPD, removes 99%+ PFAS and lead. Best value under-sink RO.', link: `https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb`, amazon: '', badge: 'BEST VALUE' },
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
const linkStyle: React.CSSProperties = { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' };

export const EXTRA_POSTS_2: Record<string, Post> = {
  'hard-water-explained-scale-softeners-and-your-taps': {
    title: 'Hard Water Explained: Scale, Softeners, and What It Means for Your Taps',
    excerpt:
      'Calcium and magnesium make water “hard.” Here is how hardness affects appliances, whether it is a health risk, and when a softener or RO makes sense.',
    ...blogPostDateFields('hard-water-explained-scale-softeners-and-your-taps', '2026-04-04'),
    readTime: '8 min read',
    badge: 'Home',
    badgeColor: '#cbd5e1',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          <strong style={strongStyle}>Hard water</strong> contains dissolved calcium and magnesium (and sometimes iron). It is extremely common — especially in groundwater and in regions with limestone geology.
        </p>
        <h2 style={h2Style}>Is hard water dangerous?</h2>
        <p style={pStyle}>
          For drinking, hard water is generally <strong style={strongStyle}>not a health hazard</strong> — those minerals contribute to dietary intake. The problem is mechanical: scale on fixtures, reduced soap lather, shortened water heater life, and efficiency loss on dishwashers and tankless heaters.
        </p>
        <h2 style={h2Style}>How to read hardness</h2>
        <p style={pStyle}>
          Public water systems sometimes report hardness as mg/L CaCO₃ or grains per gallon (gpg). Your CCR may include it; if not, a home test strip or lab panel can quantify it.
        </p>
        <h2 style={h2Style}>Salt softeners vs. salt-free conditioners</h2>
        <p style={pStyle}>
          Traditional ion-exchange <strong style={strongStyle}>salt softeners</strong> remove hardness minerals and replace them with sodium (or potassium if you use potassium chloride). <strong style={strongStyle}>Salt-free</strong> conditioners do not remove hardness the same way — they may reduce scale formation on surfaces for some plumbing; verify claims with third-party data for your water chemistry.
        </p>
        <div style={calloutStyle}>
          <strong style={strongStyle}>Drinking water note: </strong>
          If you need low-sodium drinking water for medical reasons, talk to your doctor — softened water can add sodium at the tap. Many people use RO for drinking and a softener for the rest of the home. Current drinking-water RO options: Waterdrop G3P600 under-sink and AquaTru Classic countertop. Check current prices. A shower filter still does not soften hardness.
        </div>
        <h2 style={h2Style}>Bottom line</h2>
        <p style={pStyle}>
          Treat hard water when scale is costing you money or comfort. For drinking taste and purity, point-of-use RO is separate from whole-house softening — they solve different problems.
          A shower filter does not soften water; if chlorine at the shower is the complaint, use the{' '}
          <a href="/blog/best-shower-filter-2026" style={{ color: '#22d3ee', fontWeight: 600, textDecoration: 'none' }}>
            shower filter guide
          </a>
          {' '}instead of buying a “softening” shower cartridge.
        </p>
      </>
    ),
  },

  'bottled-water-vs-tap-water-cost-safety-and-pfas': {
    title: 'Bottled Water vs. Tap Water: Cost, Safety, and PFAS Reality',
    excerpt:
      'Bottled water is not automatically “purer.” Here is how regulation compares, what PFAS studies found, and when filtering tap water wins.',
    ...blogPostDateFields('bottled-water-vs-tap-water-cost-safety-and-pfas', '2026-04-05'),
    readTime: '8 min read',
    badge: 'Lifestyle',
    badgeColor: '#38bdf8',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          Bottled water is convenient, but it is <strong style={strongStyle}>not a guarantee</strong> of better quality than tap. Both tap and bottled products are regulated — but under different frameworks and with different testing frequencies.
        </p>
        <h2 style={h2Style}>Tap water (public systems)</h2>
        <p style={pStyle}>
          Community systems must meet EPA standards, monitor on a schedule, and publish a Consumer Confidence Report. You can look up violations and monitoring data by ZIP on WaterCheckup.
        </p>
        <h2 style={h2Style}>Bottled water</h2>
        <p style={pStyle}>
          FDA regulates bottled water as a food product. Quality depends on the source and bottler. Some brands are filtered municipal water; others are spring or mineral sources. The label matters — “purified” usually means treated, but not necessarily PFAS-free unless tested and verified.
        </p>
        <div style={warnStyle}>
          <strong style={{ color: '#f59e0b' }}>PFAS: </strong>
          Studies and reporting have detected PFAS in some bottled products — not all brands, not all lots. If PFAS is your concern, certified filtration or verified lab results beat assumptions. Tap-side, public systems are still working toward the April 2024 EPA PFAS MCLs (PFOA/PFOS at 4 ppt), with a 2029 compliance deadline — bottled water is not covered by that drinking-water rule.
        </div>
        <h2 style={h2Style}>Cost and plastic</h2>
        <p style={pStyle}>
          For heavy water drinkers, a certified under-sink system often beats bottled on cost within months. You also reduce plastic waste and hauling cases.
        </p>
        <h2 style={h2Style}>Bottom line</h2>
        <p style={pStyle}>
          Use tap data + filtration when you want control and transparency. Use bottled when you need portability — but do not assume it is automatically safer than tap.
        </p>
      </>
    ),
  },

  'chromium-6-in-drinking-water-should-you-worry': {
    title: 'Chromium-6 in Drinking Water: Should You Worry?',
    excerpt:
      'Chromium-6 gets headlines. Here is how it differs from chromium-3, what EPA regulates, and how to interpret results.',
    seo: {
      title: 'Chromium-6 in Drinking Water — Should You Worry? (2026)',
      description:
        "Chromium-6 was made famous by Erin Brockovich and it's still in millions of Americans' tap water. See if your city is affected and what filter removes it.",
      canonical: 'https://watercheckup.com/blog/chromium-6-in-drinking-water-should-you-worry',
    },
    ...blogPostDateFields('chromium-6-in-drinking-water-should-you-worry', '2026-04-06'),
    readTime: '7 min read',
    badge: 'Contaminants',
    badgeColor: '#eab308',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          <strong style={strongStyle}>Chromium</strong> occurs in water as trivalent chromium (chromium-3) and hexavalent chromium (chromium-6). Cr-6 is the form most often discussed for long-term health risk at elevated levels in drinking water.
        </p>
        <h2 style={h2Style}>What EPA regulates</h2>
        <p style={pStyle}>
          EPA sets a standard for <strong style={strongStyle}>total chromium</strong> in drinking water. Public water systems may also monitor or report additional information depending on state rules and UCMR monitoring cycles. Your CCR is the first place to look for detections. There is still no separate federal Cr-6 MCL in 2026 — unlike the 2024 PFAS MCLs — so a “total chromium” line is not the same as a hexavalent-chromium result.
        </p>
        <h2 style={h2Style}>Hollywood vs. your tap</h2>
        <p style={pStyle}>
          Pop culture made Cr-6 famous, but risk depends on <strong style={strongStyle}>concentration and duration</strong>. If your system is in compliance and you want extra margin, certified filtration for drinking water is a reasonable personal choice.
        </p>
        <div style={calloutStyle}>
          <strong style={strongStyle}>Testing: </strong>
          If you need Cr-6 specifically (not just total chromium), tell the lab explicitly — not every panel includes speciation by default.
        </div>
        <h2 style={h2Style}>Filtration</h2>
        <p style={pStyle}>
          Reverse osmosis and specialized media can reduce chromium for point-of-use drinking water. Always verify <strong style={strongStyle}>NSF certifications</strong> for the exact claim you care about.
        </p>
      </>
    ),
  },

  'nitrate-in-well-water-infants-and-pregnancy': {
    title: 'Nitrate in Well Water: Why Infants and Pregnancy Need Extra Care',
    excerpt:
      'Nitrate is a common well-water issue. Here is how it causes methemoglobinemia, what the EPA limit means, and why RO is often the fix.',
    ...blogPostDateFields('nitrate-in-well-water-infants-and-pregnancy', '2026-04-07'),
    readTime: '8 min read',
    badge: 'Wells',
    badgeColor: '#a855f7',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          <strong style={strongStyle}>Nitrate (NO₃)</strong> in drinking water is odorless and tasteless. It often comes from agricultural runoff, septic systems, and animal waste — especially in rural areas.
        </p>
        <div style={warnStyle}>
          <strong style={{ color: '#ef4444' }}>Infants: </strong>
          High nitrate can cause <strong style={strongStyle}>methemoglobinemia</strong> (“blue baby syndrome”) in infants under six months. Do not use nitrate-contaminated water for formula — and <strong style={strongStyle}>boiling does not remove nitrate</strong> (it can concentrate it).
        </div>
        <h2 style={h2Style}>EPA limit</h2>
        <p style={pStyle}>
          The MCL for nitrate (as nitrogen) is <strong style={strongStyle}>10 mg/L</strong> in public systems. Private wells are not monitored by EPA — owners must test. The 2024 PFAS drinking-water limits do not change that nitrate MCL; wells still need a nitrate panel, especially for formula and pregnancy.
        </p>
        <h2 style={h2Style}>Pregnancy</h2>
        <p style={pStyle}>
          Discuss elevated nitrate with your clinician. Many public health agencies recommend caution when nitrate is high or borderline.
        </p>
        <h2 style={h2Style}>Treatment</h2>
        <p style={pStyle}>
          Point-of-use <strong style={strongStyle}>reverse osmosis</strong> is commonly used for nitrate reduction for drinking and cooking. Whole-house systems require proper sizing and maintenance — work with a qualified professional for well water.
        </p>
      </>
    ),
  },

  'how-to-test-your-tap-water-mail-in-labs-explained': {
    title: 'How to Test Your Tap Water: Mail-In Labs, Strips, and What to Order',
    excerpt:
      'Test strips are not enough for lead or PFAS. Here is how to pick a certified lab panel, avoid contamination, and read the results.',
    ...blogPostDateFields('how-to-test-your-tap-water-mail-in-labs-explained', '2026-04-08'),
    readTime: '9 min read',
    badge: 'Testing',
    badgeColor: '#2dd4bf',
    topPicks: TOP_3_RO,
    content: (
      <>
        <GetWaterTestedHere variant="mail-in" page="blog-how-to-test-your-tap-water-mail-in-labs-explained" headingLevel="h2" />
        <p style={pStyle}>
          If you drink from a <strong style={strongStyle}>public water system</strong>, your CCR is the baseline. If you want to know what is at <em>your faucet</em> — especially for lead — you need sampling that matches the question.
        </p>
        <h2 style={h2Style}>What strips and TDS meters miss</h2>
        <p style={pStyle}>
          TDS meters measure conductivity — not specific contaminants. Strips can hint at pH and some ions but are not reliable for lead, PFAS, arsenic, or bacteria.
        </p>
        <h2 style={h2Style}>Mail-in lab panels</h2>
        <p style={pStyle}>
          Choose a lab accredited for drinking water methods. Common add-ons: <strong style={strongStyle}>lead</strong> (first-draw vs. flushed), <strong style={strongStyle}>copper</strong>, <strong style={strongStyle}>bacteria</strong>, <strong style={strongStyle}>nitrate</strong> (wells), <strong style={strongStyle}>arsenic</strong>, <strong style={strongStyle}>PFAS</strong> (EPA methods 533/537.1). In 2026 a household PFAS panel is still the only way to measure your tap against the 2024 MCLs if your supplier has not yet reported treated-water results on the 2029 compliance timeline.
        </p>
        <div style={{ margin: '32px 0', padding: '18px 22px', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: '#a78bfa', marginBottom: 8 }}>🧪 CERTIFIED MAIL-IN TEST</div>
          <p style={{ margin: '0 0 12px', color: '#cbd5e1', fontSize: 14, lineHeight: 1.6 }}>
            Tap Score city-water panels test for PFAS, lead, nitrates, bacteria, and 100+ contaminants — results in about a week with personalized guidance.
          </p>
          <a href={tapScoreUrl('https://mytapscore.com/collections/city-water-tests')} target="_blank" rel="noopener noreferrer sponsored" data-product="Tap Score City Water Test" style={{ display: 'inline-block', padding: '9px 18px', background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', borderRadius: 7, color: '#fff', fontSize: 13, fontWeight: 800, textDecoration: 'none' }}>
            Tap Score City Water Test — from $89 →
          </a>
        </div>
        <h2 style={h2Style}>Sampling tips</h2>
        <p style={pStyle}>
          For lead, follow the kit instructions exactly — “first draw after 6+ hours without use” is different from a flushed sample. For bacteria, use sterile bottles and timing as directed.
        </p>
        <div style={calloutStyle}>
          <strong style={strongStyle}>Compare to EPA limits: </strong>
          Your report should list results alongside MCLs or health advisories. If you are unsure, ask the lab for a plain-language summary.
        </div>
      </>
    ),
  },

  'refrigerator-water-filters-what-they-actually-remove': {
    title: 'Refrigerator Water Filters: What They Actually Remove',
    excerpt:
      'Fridge filters are convenient — but certification varies wildly. Here is how to read NSF claims and when you still need RO.',
    ...blogPostDateFields('refrigerator-water-filters-what-they-actually-remove', '2026-04-09'),
    readTime: '9 min read',
    badge: 'Filters',
    badgeColor: '#06b6d4',
    topPicks: TOP_3_RO,
    faq: [
      {
        q: 'What does NSF/ANSI 42 vs 53 vs 401 vs 58 mean on a fridge filter?',
        a: 'NSF/ANSI 42 is chlorine taste and odor. NSF/ANSI 53 is health-effects claims such as lead — only if that exact cartridge lists lead. NSF/ANSI 401 is some emerging contaminants, not a blanket PFAS guarantee. NSF/ANSI 58 is reverse osmosis and is not a typical fridge-cartridge listing. Look up the model printed on the cartridge, not the fridge brand on the door.',
      },
      {
        q: 'When is a refrigerator filter enough?',
        a: 'A fridge cartridge can be enough for chlorine taste when it holds a current NSF/ANSI 42 listing, and for lead only when the exact model lists NSF/ANSI 53 lead reduction. It is not enough for hardness, nitrate, fluoride, or PFAS that need NSF/ANSI 58 reverse osmosis.',
      },
      {
        q: 'Should I buy a knockoff fridge filter?',
        a: 'Match the replacement to the model number on the cartridge you remove, then confirm that same model in NSF’s certified-products directory. Unlisted “compatible” cartridges can fit the housing without carrying the reduction claims on the OEM or certified listing.',
      },
    ],
    content: (
      <>
        <div style={calloutStyle}>
          <strong style={strongStyle}>Quick answer. </strong>
          A refrigerator cartridge is a small carbon filter. Read the NSF listing on the exact replacement — 42 for taste, 53 for listed health claims such as lead, 401 for some emerging contaminants, 58 for reverse osmosis (almost never a fridge filter). Match the model printed on the cartridge. If your city report lists PFAS, nitrate, fluoride, or high dissolved solids, add under-sink RO for drinking water and keep the fridge for ice and convenience.
        </div>
        <p style={pStyle}>
          Most refrigerator filters use <strong style={strongStyle}>activated carbon</strong> to improve taste and reduce chlorine. Performance depends on the exact cartridge and whether it is NSF-certified for what you care about — not on the fridge brand on the door.
        </p>
        <h2 style={h2Style}>How to read a fridge cartridge’s NSF listing</h2>
        <p style={pStyle}>
          Pull the cartridge and write down the <strong style={strongStyle}>model printed on the filter</strong>, not the refrigerator model alone. Then look it up in{' '}
          <a href="https://www.nsf.org/certified-products-systems" style={linkStyle}>NSF’s certified products directory</a>.
          The standard number on the box is not proof of every reduction claim.
        </p>
        <ul style={{ margin: '0 0 20px', paddingLeft: 22, color: '#cbd5e1', lineHeight: 1.85 }}>
          <li><strong style={strongStyle}>NSF/ANSI 42</strong> — aesthetic effects: chlorine, taste, and odor. This is the most common fridge listing.</li>
          <li><strong style={strongStyle}>NSF/ANSI 53</strong> — health effects such as lead, cysts, or specified VOCs, <em>only when that contaminant is listed for that cartridge</em>.</li>
          <li><strong style={strongStyle}>NSF/ANSI 401</strong> — some emerging contaminants. A 401 mark is not a PFAS guarantee unless the named compounds are on the sheet.</li>
          <li><strong style={strongStyle}>NSF/ANSI 58</strong> — reverse osmosis systems. Fridge ice-and-water cartridges are not RO. If 58 is the listing you need, that is an under-sink or countertop RO, not a fridge swap.</li>
        </ul>
        <p style={pStyle}>
          NSF/ANSI 372 is a materials lead-content mark (the cartridge itself is lead-free). It does not mean the filter removes lead from water.
        </p>
        <h2 style={h2Style}>When a fridge filter is enough</h2>
        <p style={pStyle}>
          Keep the fridge cartridge as the drinking-water plan when your concern is chlorine taste and the replacement holds a current 42 listing, or when a first-draw lead concern is covered by an exact 53 lead listing on that cartridge. Ice and dispenser water then match the same certified filter. Replace on the gallon or six-month schedule printed for that model — an overdue carbon block can stop adsorbing.
        </p>
        <h2 style={h2Style}>When to add under-sink reverse osmosis</h2>
        <p style={pStyle}>
          Add NSF/ANSI 58 RO at the kitchen tap when the city or ZIP report lists PFAS, nitrate, fluoride, arsenic, chromium-6, or high TDS. Fridge flow and contact time are not built for those jobs, and a 42-only cartridge does not become a PFAS filter because the refrigerator is expensive. A common split: RO for drinking and cooking, fridge cartridge for ice. Waterdrop G3P600 is the catalog under-sink RO (NSF/ANSI 42, 58, 372 per the manufacturer). Check current price.
        </p>
        <h2 style={h2Style}>Certified replacements vs knockoff cartridges</h2>
        <p style={pStyle}>
          “Fits Samsung / LG / GE” is a housing claim, not a reduction claim. Buy a replacement whose model number you can find in the NSF directory (or the manufacturer’s current performance sheet). Knockoff packs that omit a listing, reuse another model’s claims, or only say “comparable to” the OEM number are a fit-and-hope purchase. Waterdrop publishes NSF 42/53 (and on some Plus models 401) fridge replacements; match the OEM number on your old cartridge, then confirm the Waterdrop model in the directory. Amazon links use tag=watercheckup-20; Waterdrop’s fridge collection uses ref=anbyjkqb.
        </p>
        <p style={pStyle}>
          A faucet-mount filter (Brita Elite Advanced or PUR PLUS Vertical — both NSF 42/53 in the catalog; check current prices) is a fallback when the fridge has no dispenser or the ice line is not worth a certified cartridge. It is still not reverse osmosis.
        </p>
        <h2 style={h2Style}>Start with the cartridge, not the faucet</h2>
        <p style={pStyle}>
          If you already have a fridge dispenser, replace that cartridge with a listed model first. Example: Waterdrop Plus WDP-F05 (LT500P-style) is sold as NSF 401, 53, and 42 — still confirm the live listing for your exact pack, and still not NSF 58. Check current price on Amazon (tag watercheckup-20). Then decide whether RO is needed from the city report.
        </p>
      </>
    ),
  },

  'whole-house-water-filter-vs-under-sink-which-to-choose': {
    title: 'Whole-House Water Filter vs. Under-Sink: Which Should You Choose?',
    excerpt:
      'Point-of-entry systems treat everything entering the home; point-of-use treats drinking water. Here is how to decide without overspending.',
    ...blogPostDateFields('whole-house-water-filter-vs-under-sink-which-to-choose', '2026-04-10'),
    readTime: '9 min read',
    badge: 'Guides',
    badgeColor: '#22c55e',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          <strong style={strongStyle}>Whole-house (point-of-entry)</strong> treats water where it enters your home. <strong style={strongStyle}>Under-sink (point-of-use)</strong> treats water at one faucet — usually the kitchen.
        </p>
        <h2 style={h2Style}>Whole-house benefits</h2>
        <p style={pStyle}>
          Reduces chlorine/chloramine taste for showers, laundry, and appliances. Useful for scale control when paired with a softener. Important: whole-house carbon does not automatically make every tap “safe” for every contaminant — flow rates and media volume matter.
        </p>
        <h2 style={h2Style}>Under-sink benefits</h2>
        <p style={pStyle}>
          Higher contact time per gallon at the kitchen sink. RO can deliver strong reduction for drinking and cooking without treating the entire home’s flow.
        </p>
        <div style={calloutStyle}>
          <strong style={strongStyle}>Budget reality: </strong>
          Whole-house + softener + RO is common in high-hardness areas — but many households do fine with RO + shower filter + good maintenance.
        </div>
        <h2 style={h2Style}>Decision framework</h2>
        <p style={pStyle}>
          Start with your water report and goals: <strong style={strongStyle}>skin/hair irritation from chlorine?</strong> → consider whole-house carbon (iSpring WGB32B or Aquasana WH-1000-B; check current prices). <strong style={strongStyle}>PFAS/lead/nitrate for drinking?</strong> → prioritize certified RO (Waterdrop G3P600; check current price) or targeted POU filters. The 2024 PFAS MCLs (2029 compliance) are a drinking-water issue, not a reason to buy a whole-house carbon tank by itself.
        </p>
      </>
    ),
  },

  'boil-water-advisory-what-to-do-and-how-long': {
    title: 'Boil Water Advisory: What to Do, What to Avoid, and How Long It Lasts',
    excerpt:
      'Microbiological outbreaks trigger boil notices. Here is the safe playbook — including why you should not use home RO during a boil advisory.',
    ...blogPostDateFields('boil-water-advisory-what-to-do-and-how-long', '2026-04-11'),
    readTime: '6 min read',
    badge: 'Safety',
    badgeColor: '#ef4444',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          A <strong style={strongStyle}>boil water advisory</strong> usually means the public water system suspects or confirms microbial contamination — or a loss of pressure that can let contaminated water into the system. Chemical rules updated in 2024 (PFAS MCLs) do not change boil-notice procedure: boiling still does not remove PFAS, lead, or nitrate.
        </p>
        <div style={warnStyle}>
          <strong style={{ color: '#ef4444' }}>Do this: </strong>
          Bring water to a <strong style={strongStyle}>rolling boil for at least one minute</strong> (three minutes at high altitude per CDC guidance) for drinking, brushing teeth, washing produce, and making ice. Use bottled water if instructed.
        </div>
        <h2 style={h2Style}>What to avoid</h2>
        <p style={pStyle}>
          Do not assume your refrigerator filter, pitcher, or shower filter removes bacteria. <strong style={strongStyle}>Home RO systems are not typically certified as microbiological purifiers</strong> for boil notices — follow public water system guidance.
        </p>
        <h2 style={h2Style}>After it lifts</h2>
        <p style={pStyle}>
          Flush taps as directed. Replace filters if your public water system or manufacturer recommends it after contamination events.
        </p>
      </>
    ),
  },

  'microplastics-in-drinking-water-what-we-know': {
    title: 'Microplastics in Drinking Water: What We Know (and What We Don’t)',
    excerpt:
      'Microplastics show up in environmental samples worldwide. Here is how they get into water, what research is still settling, and what filters may help.',
    ...blogPostDateFields('microplastics-in-drinking-water-what-we-know', '2026-04-12'),
    readTime: '8 min read',
    badge: 'Science',
    badgeColor: '#8b5cf6',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          <strong style={strongStyle}>Microplastics</strong> are plastic particles less than 5 mm in size. They have been found in oceans, air, food — and in tap water studies around the world.
        </p>
        <h2 style={h2Style}>How they enter drinking water</h2>
        <p style={pStyle}>
          Sources include plastic pollution, degradation of larger plastics, synthetic fibers, and industrial discharge. Treatment plants reduce many contaminants but may not eliminate all particles.
        </p>
        <h2 style={h2Style}>Health science status</h2>
        <p style={pStyle}>
          Health agencies are still building the evidence base for long-term human risk at low levels. That uncertainty does not mean “ignore everything else” — lead, PFAS, and bacteria are clearer priorities where present. There is still no federal microplastics MCL in 2026; NSF 401 “emerging contaminants” listings on some RO units (AquaTru Classic) are not a substitute for a dedicated microplastics standard.
        </p>
        <div style={calloutStyle}>
          <strong style={strongStyle}>Practical approach: </strong>
          Address known regulated hazards first (from your CCR/WaterCheckup). If you want extra margin, certified RO for drinking water is a reasonable choice for many households.
        </div>
      </>
    ),
  },

  'arsenic-in-well-water-epa-limit-and-treatment': {
    title: 'Arsenic in Well Water: The EPA Limit and Treatment That Actually Works',
    excerpt:
      'Arsenic is a natural groundwater contaminant in many regions. Here is how to test, when 10 ppb matters, and what treatment options are common.',
    ...blogPostDateFields('arsenic-in-well-water-epa-limit-and-treatment', '2026-04-13'),
    readTime: '8 min read',
    badge: 'Wells',
    badgeColor: '#a855f7',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          <strong style={strongStyle}>Arsenic</strong> in groundwater is common in parts of the Southwest, New England, Appalachia, and the Midwest. It is odorless and tasteless — testing is the only way to know your level.
        </p>
        <h2 style={h2Style}>EPA standard</h2>
        <p style={pStyle}>
          The MCL for arsenic in public drinking water is <strong style={strongStyle}>10 μg/L (10 ppb)</strong>. Private wells are not federally regulated — owners must test and treat. That 10 ppb MCL is unchanged in 2026; it is separate from the 2024 PFAS limits that apply only to public systems.
        </p>
        <h2 style={h2Style}>Health notes</h2>
        <p style={pStyle}>
          Long-term exposure to elevated arsenic is associated with increased cancer risk and other health effects. If your well is above the EPA limit, take action for drinking water — not just aesthetics.
        </p>
        <h2 style={h2Style}>Treatment</h2>
        <p style={pStyle}>
          Point-of-use <strong style={strongStyle}>reverse osmosis</strong> is widely used for arsenic reduction. Specialized adsorptive media systems exist for whole-house applications — design and maintenance depend on your chemistry and flow rate.
        </p>
        <div style={warnStyle}>
          <strong style={{ color: '#f59e0b' }}>Retest after install: </strong>
          Always verify treatment with follow-up lab testing at the tap.
        </div>
      </>
    ),
  },

  'why-distilled-water-and-reverse-osmosis-are-best-for-high-purity': {
    title: 'Why Distilled Water and Reverse Osmosis Are the Two Best Systems for High Purity',
    excerpt:
      'For drinking water, “high purity” means removing dissolved salts, metals, and many organics — not just chlorine taste. Here is why distillation and RO sit at the top of the stack.',
    seo: {
      title: 'Distilled Water vs Reverse Osmosis — Which is Purer? (2026)',
      description:
        'Both distilled and RO water remove 99%+ of contaminants but work completely differently. A 30-year water expert explains which one is right for your home.',
      canonical:
        'https://watercheckup.com/blog/why-distilled-water-and-reverse-osmosis-are-best-for-high-purity',
    },
    ...blogPostDateFields('why-distilled-water-and-reverse-osmosis-are-best-for-high-purity', '2026-04-14'),
    readTime: '10 min read',
    badge: 'Purity',
    badgeColor: '#06b6d4',
    topPicks: TOP_3_RO,
    content: (
      <>
        <p style={pStyle}>
          When people say they want <strong style={strongStyle}>“pure” water</strong>, they usually mean water with very few dissolved solids, minimal trace contaminants, and nothing that tastes or smells off. In residential treatment, two technologies consistently deliver that class of performance: <strong style={strongStyle}>distillation</strong> and <strong style={strongStyle}>reverse osmosis (RO)</strong>.
        </p>
        <p style={pStyle}>
          Pitcher filters and basic carbon cartridges excel at chlorine taste and some chemicals — but they are not in the same league for <strong style={strongStyle}>overall purity</strong>. Here is why distillation and RO are the top pair, and how to choose between them.
        </p>

        <h2 style={h2Style}>What “high purity” actually means</h2>
        <p style={pStyle}>
          High-purity drinking water typically has <strong style={strongStyle}>low total dissolved solids (TDS)</strong> and strong reduction of ions and molecules that slip through looser media: sodium, chloride, sulfate, nitrate, arsenic species, lead, PFAS, and many organic compounds — depending on the device and certification.
        </p>
        <p style={pStyle}>
          No home system makes “absolute zero” contaminants in all cases — maintenance, water chemistry, and certified claims still matter. But distillation and RO are the two approaches that <strong style={strongStyle}>reliably separate water from most of what is dissolved in it</strong>.
        </p>

        <h2 style={h2Style}>Distillation: purity through phase change</h2>
        <p style={pStyle}>
          A distiller boils water and condenses the steam. Most minerals, metals, and non-volatile contaminants are left behind in the boiling chamber. That is a different mechanism than adsorption (carbon) — it is <strong style={strongStyle}>physical separation by vapor pressure</strong>, which is why distillers can achieve very low dissolved solid levels.
        </p>
        <h3 style={h3Style}>Strengths</h3>
        <p style={pStyle}>
          Very high rejection of dissolved salts; simple concept; no membrane fouling in the same way RO membranes can foul from certain water chemistries (though boil chambers still need cleaning/descaling).
        </p>
        <h3 style={h3Style}>Tradeoffs</h3>
        <p style={pStyle}>
          <strong style={strongStyle}>Energy use and speed:</strong> boiling water takes electricity and time. <strong style={strongStyle}>Volatile compounds</strong> that co-distill or carry over may need venting or additional treatment in edge cases (some VOCs). Taste is often described as “flat” until remineralization. Output is usually modest — great for a few gallons a day, less ideal as whole-house supply.
        </p>

        <h2 style={h2Style}>Reverse osmosis: purity through membrane rejection</h2>
        <p style={pStyle}>
          RO forces water through a semi-permeable membrane with extremely small pores (on the order of <strong style={strongStyle}>~0.0001 microns</strong> class rejection behavior for many dissolved species). Most dissolved ions, PFAS, and many organics are held back; a concentrate stream carries them away.
        </p>
        <h3 style={h3Style}>Strengths</h3>
        <p style={pStyle}>
          High flow relative to distillers; widely available as <strong style={strongStyle}>under-sink tankless systems</strong>; strong third-party certifications (look for <strong style={strongStyle}>NSF/ANSI 58</strong> for RO systems and verify contaminant claims). Easier to fit daily cooking and family drinking than batch distillation for most households.
        </p>
        <h3 style={h3Style}>Tradeoffs</h3>
        <p style={pStyle}>
          Produces <strong style={strongStyle}>wastewater (brine)</strong> — normal, but worth understanding for drought regions. Membranes and prefilters need scheduled replacement. Very aggressive RO water can be corrosive to some plumbing if plumbed incorrectly — follow manufacturer guidance and common practice (often a dedicated faucet).
        </p>

        <div style={calloutStyle}>
          <strong style={strongStyle}>Why not carbon alone? </strong>
          Activated carbon is excellent for many chemicals and chlorine — but it does not “strip” water of dissolved salts the way RO and distillation do. For <strong style={strongStyle}>maximum dissolved-solids reduction</strong>, you want a barrier technology (membrane) or phase change (distillation).
        </div>

        <h2 style={h2Style}>Why these two are the “top two” for purity</h2>
        <p style={pStyle}>
          <strong style={strongStyle}>1. Mechanism:</strong> Both fundamentally separate H₂O from dissolved matter rather than only polishing select compounds.<br />
          <strong style={strongStyle}>2. Breadth:</strong> Either can address a wide range of contaminants that drive health concerns — when properly designed, maintained, and certified for the claims you need.<br />
          <strong style={strongStyle}>3. Measurable outcome:</strong> TDS meters are not safety instruments — but large drops in conductivity often align with the “high purity” goal people describe after RO or distillation.
        </p>

        <h2 style={h2Style}>Which should you pick at home?</h2>
        <p style={pStyle}>
          <strong style={strongStyle}>Choose RO</strong> if you want high purity at the kitchen sink for drinking and cooking, with reasonable flow and easier integration into daily life. That is why most “serious” home installations are RO-based.<br />
          <strong style={strongStyle}>Choose distillation</strong> if you want batch-produced ultra-low-TDS water for specific uses, or you prefer distillation’s simplicity of chemistry — accepting energy cost and lower throughput.
        </p>
        <p style={pStyle}>
          Many people add <strong style={strongStyle}>remineralization</strong> or drink blended water for taste — that slightly lowers “absolute” purity but improves palatability. Purity and taste are related but not identical goals.
        </p>

        <h2 style={h2Style}>Bottom line</h2>
        <p style={pStyle}>
          For <strong style={strongStyle}>maximum practical purity</strong> from residential equipment, distillation and reverse osmosis are the two technologies that deserve the top tier. Between them, <strong style={strongStyle}>RO is usually the better fit for households</strong>; distillation remains a gold-standard batch method when you specifically want water produced by evaporation and condensation. Current catalog options: Waterdrop G3P600 tankless RO; CO-Z 4L countertop distiller; AquaTru Classic countertop RO. Check current prices.
        </p>
        <p style={pStyle}>
          Start with your actual water quality (CCR + WaterCheckup + testing if needed), then pick certified equipment matched to those results — not marketing adjectives like “pure” or “natural.”
        </p>
      </>
    ),
  },
};
