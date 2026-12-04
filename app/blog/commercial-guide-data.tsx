import type { Post } from './post-types';
import { blogPostDateFields } from '@/lib/blog-post-dates';
import { GUIDE_SOURCES } from './commercial-guide-sources';
import { PitcherGuideArticle } from './pitcher-guide-content';
import { LeadGuideArticle } from './lead-guide-content';
import { clearlyFilteredAmazonUrl, WATERDROP_G3P600_URL } from '@/lib/waterdrop-buy';
import { KIND_WATER_E3000_URL } from '@/lib/kind-water-links';
export { GUIDE_SOURCES } from './commercial-guide-sources';

type Choice = { costSummary?: string; merchant?: { href: string; label: string; brand: string; sponsored: boolean }; costSource?: string; option: string; fit: string; constraint: string; evidence: string; source: string; cost: string };
export type CommercialGuide = {
  title: string; excerpt: string; verdict: string; choices: Choice[]; checkedDate?: string;
};

const pitcher: Choice = {
  costSummary: '$65.98 buys four cartridges (480 rated gallons): conservative annual supply at 1 gallon/day; pitcher extra.',
  merchant: { href: GUIDE_SOURCES.brita, label: 'Shop Brita Elite OB06 cartridges →', brand: 'Brita', sponsored: false },
  option: 'Brita Elite OB06 in a compatible pitcher',
  fit: 'Compare for drinking-water lead reduction without plumbing.',
  constraint: 'Manual filling; cold water only. Buy the Elite cartridge, not an Original cartridge.',
  evidence: 'Brita identifies OB06, reports 99% lead reduction and lists Class I particulate reduction. Its product page links the performance data sheet; confirm your pitcher/cartridge pairing there.',
  source: GUIDE_SOURCES.brita,
  cost: 'Official replacement price: $19.99 single or $32.99 two-pack, checked Nov. 11, 2026. At an assumed 1 gallon/day, 365 ÷ 120 = 3.04 cartridge lives/year: four cartridges cover that volume (two two-packs, $65.98). This is a conservative full-cartridge supply allowance; subtract the included cartridge when budgeting first-year purchases. Pitcher, tax and shipping extra. Replace at 120 gallons or about six months; hard water may shorten life.',
};
const aqua: Choice = {
  merchant: { href: 'https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20', label: 'Check AquaTru Classic price on Amazon →', brand: 'AquaTru', sponsored: true },
  costSource: GUIDE_SOURCES.aquaPrices,
  costSummary: '$129.83/year annualized replacement-filter allowance at 1 gallon/day; unit, water, power and maintenance extra.',
  option: 'AquaTru Classic countertop RO',
  fit: 'Compare when several listed contaminants or dissolved solids matter.',
  constraint: 'Needs outlet, counter space, tank refilling and reject-water disposal. PDS: 120 V/60 Hz, cold feed, maximum hardness 10 gpg (171 mg/L); soften above that limit.',
  evidence: 'Official PDS revision 10.24.R4, pp. 1–2: models AT2000/2010/2020/2030/2040/2050, IAPMO R&T certification to NSF/ANSI 42/53/58/372/401 for specified claims. Lead row: 97.5% minimum, 99.1% average laboratory reduction; household results vary.',
  source: GUIDE_SOURCES.aquaPds,
  cost: 'Official Classic filter prices checked Nov. 11, 2026: pre/carbon $29.95, VOC $39.95, RO $59.95. At an assumed 1 gallon/day (365/year), the full-year recurring filter allowance is 2 × $29.95 + $39.95 + 0.5 × $59.95 = $129.83/year (rounded). This spreads membrane cost across two years; it is not first-year cash spending. Unit price is not verified here. Add the purchase price, tax/shipping, water/sewer, electricity, cleaning and any pretreatment. Check that the merchant listing matches the model and included filters.',
};

export const COMMERCIAL_GUIDES: Record<string, CommercialGuide> = {
  'best-water-filter-pitcher-2025': {
    title: 'Best Water Filter Pitchers 2026: Lead & PFAS Claims Compared',
    excerpt: 'Best water filter pitchers of 2026 — lead and PFAS claims compared. Compare Brita Elite, Clearly Filtered, ZeroWater and PUR PLUS by documented claims.',
    checkedDate: 'November 19, 2026',
    verdict: 'For a lead concern, start with an exact pitcher-and-cartridge combination with a certified lead-reduction claim. For PFAS, check the named compounds separately. The options below serve different needs; their order is not a test ranking.',
    choices: [{
      ...pitcher,
      constraint: 'Manual filling; cold water only. Use the Elite cartridge in a listed compatible pitcher. Brita’s sheet specifies a maximum of two gallons per day.',
      source: GUIDE_SOURCES.britaPds,
      costSource: GUIDE_SOURCES.brita,
      evidence: 'Brita’s OB06 performance sheet lists lead reduction and Class I particulate reduction in specified compatible systems. It also states that actual performance varies. The sheet reviewed here does not establish a PFAS-reduction claim.',
      cost: pitcher.cost.replace('Nov. 11, 2026', 'Nov. 13, 2026'),
    }, {
      option: 'Clearly Filtered pitcher: compare the evidence types',
      fit: 'For readers comparing a broad manufacturer-published laboratory-results table.',
      constraint: 'Match the cartridge version to the documents. The lab-results page and linked NSF sheet use different model identifiers; confirm which applies to the current retailer bundle.',
      evidence: 'The linked NSF sheet identifies P-V3 / P-RF, chlorine reduction under NSF/ANSI 42, and materials lead content under 372. The broader laboratory table includes lead and PFAS tests; it is separate from those certification claims.',
      source: GUIDE_SOURCES.clearlyFilteredPds,
      costSource: GUIDE_SOURCES.clearlyFiltered,
      cost: 'The linked sheet rates filter life at 100 gallons. Check the current cartridge price, model compatibility and any time limit. At an illustrative 365 gallons/year, four 100-gallon cartridge lives cover the volume before any earlier replacement. No unverified annual dollar total is quoted.',
      merchant: { href: clearlyFilteredAmazonUrl(), label: 'Check price on Amazon →', brand: 'Clearly Filtered', sponsored: true },
    }, {
      option: 'ZeroWater 5-stage 10-cup pitcher',
      fit: 'For readers who want to reduce dissolved solids and compare the published contaminant tests.',
      constraint: 'A low TDS reading is not proof of contaminant-free water. Confirm the current cartridge, performance sheet and replacement instructions for the retailer listing.',
      evidence: 'ZeroWater publishes 5-stage laboratory results for lead, chromium and PFOA/PFOS, including test conditions. These results do not establish that every contaminant is removed or that all product generations have identical claims.',
      source: GUIDE_SOURCES.zeroWater,
      cost: 'Get the current replacement-pack price and the exact model’s rated capacity and replacement endpoint. Cartridge life can vary with feed water; a fixed annual dollar estimate is not established here.',
      merchant: { href: 'https://www.amazon.com/dp/B0DWTTYTQN?tag=watercheckup-20', label: 'Check ZeroWater listing on Amazon →', brand: 'ZeroWater', sponsored: true },
    }, {
      option: 'PUR PLUS 11-cup with lead-reducing filter',
      fit: 'Another lead-reduction option when the bundle includes the specified PUR PLUS cartridge.',
      constraint: 'Confirm the included filter. A claim for this PUR PLUS cartridge should not be applied to every PUR product.',
      evidence: 'PUR’s 11-cup product page identifies the lead-reducing filter, reports IAPMO R&T certification for lead and microplastics, and gives a 40-gallon or two-month replacement interval.',
      source: GUIDE_SOURCES.pur,
      cost: 'Confirm the replacement cartridge and current pack price. At an illustrative 365 gallons/year, ten 40-gallon cartridge lives cover the volume, including any starter cartridge. Use an earlier time or condition limit when required. Pitcher, tax and shipping are additional.',
      merchant: { href: 'https://www.amazon.com/dp/B09LKTLVNR?tag=watercheckup-20', label: 'Check PUR PLUS listing on Amazon →', brand: 'PUR', sponsored: true },
    }],
  },
  'best-water-filter-for-lead-removal': {
    title: 'Top-Rated Lead Filters (NSF 53) — Best Affordable Picks 2026',
    excerpt:
      'Top-rated NSF 53 lead and PFAS water filters — affordable 2026 picks, certified comparison, and buy links. G3P600 is the under-sink top pick.',
    verdict: 'Top-rated under-sink RO pick: Waterdrop G3P600 (IAPMO NSF/ANSI 53 for PFOA/PFOS; NSF/ANSI 58 for reverse osmosis). Affordable NSF 53 lead-only starting points are ZeroWater 10-cup and Brita Elite OB06. Check current prices. RO is not required for every lead concern.',
    choices: [{
      merchant: { href: WATERDROP_G3P600_URL, label: 'Check price at Waterdrop →', brand: 'Waterdrop', sponsored: true },
      costSummary: 'Check current price; catalog filter allowance about $150/year.',
      option: 'Waterdrop G3P600 under-sink RO',
      fit: 'Top-rated NSF/ANSI 58 reverse osmosis pick for a dedicated drinking tap.',
      constraint: 'Needs under-sink space, a drain connection, and an outlet for the tankless pump. Get landlord approval for plumbing changes.',
      evidence: 'IAPMO R&T lists WD-G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis including lead (WC-13976). NSF/ANSI 42 (WC-14301) covers chlorine. Confirm the live model in a certification directory before buying.',
      source: WATERDROP_G3P600_URL,
      cost: 'Check current unit price. Catalog filter allowance about $150/year as used on WaterCheckup. Check the live Waterdrop and Amazon listings.',
    }, pitcher, aqua, {
      option: 'Installed point-of-use filter: select an exact certified model',
      fit: 'For a dedicated drinking/cooking tap and fewer manual refills.',
      constraint: 'Check cold-water fittings, pressure and cabinet clearance. Dedicated faucets may require a hole; RO also needs a drain connection, and powered models need an outlet. Get landlord approval for plumbing changes.',
      evidence: 'EPA consumer tool (June 6, 2024): look for NSF/ANSI 53 with an explicit lead-reduction claim and NSF/ANSI 42 Class I particulate reduction. A standard number alone does not establish every contaminant claim. No installed model is endorsed here without model-specific evidence.',
      source: GUIDE_SOURCES.epaLead,
      cost: 'Obtain a unit/cartridge quote and installation quote. Annual media allowance = cartridge price × max(365 ÷ rated gallons, 12 ÷ rated months) at the assumed 1 gallon/day. Round up for whole-cartridge purchases; include RO water and power where applicable.',
    }],
  },
  'best-countertop-water-filter': {
    title: 'Best Countertop Water Filter 2026 (PFAS)',
    excerpt: 'Best countertop water filter for 2026 — PFAS-free drinking water and taste. Pitcher vs countertop RO, with NSF evidence and replacement-cost assumptions.',
    verdict: 'For simple setup, compare a compatible pitcher with the Elite cartridge. Consider AquaTru Classic when its additional documented reduction claims match your concern and you accept power, tanks and upkeep.',
    choices: [pitcher, aqua, {
      option: 'Waterdrop K19-S: existing-owner reference',
      fit: 'For checking support before keeping an existing unit; not a current new-unit recommendation.',
      constraint: 'Official page marks K19-S discontinued. Other K19 variants are different models; do not transfer certification claims between them.',
      evidence: 'Waterdrop K19 official product page, checked Nov. 11, 2026: discontinued notice; K19RF replacement listed at $68.99, up to 12 months or 1,100 gallons. This is replacement/availability evidence, not verification of lead or PFAS certification.',
      source: GUIDE_SOURCES.k19,
      cost: 'For an existing compatible K19-S at 1 gallon/day, one K19RF per year gives a $68.99 recurring filter allowance at the observed price. Add water, electricity and maintenance; shorter life increases cost. Confirm cartridge compatibility before purchase.',
    }],
  },
  'best-water-filter-hard-water': {
    title: 'Hard Water Filter vs Softener (2026 Guide)',
    excerpt: 'A hard water filter, water filter for hard water, and hardness water filter are not the same as a softener. Compare filters, softeners, and conditioners.',
    verdict: 'For hardness throughout the home, compare a properly sized ion-exchange softener. For drinking water only, compare RO within its feed-water limits. Carbon and shower filters should not be sold as whole-home softeners.',
    choices: [{
      option: 'Whole-house ion-exchange softener',
      fit: 'Removes calcium and magnesium for household hardness treatment.',
      constraint: 'Requires main-line access, room for equipment/salt and a compliant regeneration drain; verify local discharge rules and installer requirements.',
      evidence: 'EPA WaterSense explains calcium/magnesium exchange for sodium or potassium, with salt and water consumed in regeneration. WaterSense does not label softeners. EPA’s selection guide points to NSF/ANSI 44 and efficiency ratings.',
      source: GUIDE_SOURCES.softener,
      cost: 'Get a site-specific installed quote. Annual cost = salt bags/year × local bag price + regeneration gallons/year × combined water/sewer rate per gallon + electricity + service. Size using measured hardness and household usage; no universal salt-use or payback estimate is assumed.',
    }, aqua, {
      option: 'Scale conditioner',
      fit: 'Compare for scale management when mineral removal is not required.',
      constraint: 'Confirm feed-water limits, plumbing space and media replacement. Scale conditioning is a different outcome from removing hardness ions.',
      evidence: 'EPA water-treatment selection guide, hardness section: distinguishes softening from conditioning and identifies IAPMO/ANSI Z601 for scale-reduction devices. This is category guidance, not certification of a named product.',
      source: GUIDE_SOURCES.selection,
      cost: 'Get an installed quote and written media/service interval. Annual media allowance = replacement-media cost ÷ rated years, plus service and any specified water/power use. No maintenance-free or guaranteed savings claim is assumed.',
    }, {
      option: 'Kind Water Systems E-3000 (carbon + salt-free scale conditioner)',
      fit: 'Compare when you want whole-house carbon for chlorine taste plus scale conditioning — not hardness removal.',
      constraint: 'Salt-free conditioning reduces scale buildup but does NOT remove hardness and is not a softener. NSF-certified components; not an NSF certified system. WQA lists E-1000/E-2000/E-3000 to NSF/ANSI/CAN 61 (materials safety, not contaminant reduction).',
      evidence: 'Kind Water describes the E-3000 as a carbon filter plus salt-free scale conditioner. The WQA directory lists E-1000, E-2000, and E-3000 to NSF/ANSI/CAN 61 (materials safety, not contaminant reduction). This is not an NSF certified system.',
      source: 'https://kindwater.com/collections/city-water-whole-house-systems',
      cost: 'Check current replacement-media and service intervals on the live listing. No product dollar prices are quoted here.',
      merchant: { href: KIND_WATER_E3000_URL, label: 'Check price at Kind Water →', brand: 'Kind Water Systems', sponsored: true },
    }],
  },
};

export function CommercialGuideArticle({ slug }: { slug: string }) {
  if (slug === 'best-water-filter-pitcher-2025') return <PitcherGuideArticle />;
  if (slug === 'best-water-filter-for-lead-removal') return <LeadGuideArticle />;
  const hard = slug === 'best-water-filter-hard-water';
  return <>
    <h2>Match the treatment to your water</h2>
    <p>{hard
      ? 'Measure hardness with a hardness-specific test or laboratory result reported as calcium carbonate. A TDS meter measures total dissolved solids and does not isolate calcium and magnesium. RO at one tap does not soften showers, laundry or the water heater. The EPA Lead and Copper Rule Improvements (lead service line replacement within 10 years) do not treat hardness.'
      : 'Review your utility report and use a household tap test when plumbing-related lead is the concern. A city-wide report cannot establish the lead level at your faucet. Compare the exact system, cartridge and reduction claim before ordering. Public systems have until 2029 to meet the 2024 PFAS MCLs, and lead service line replacement under the Lead and Copper Rule Improvements is a 10-year program — neither replaces a tap filter in 2026.'}</p>
    <p><a href={GUIDE_SOURCES.cdc}>CDC: choosing home water filters</a> explains why the filter must match the substance of concern. A certification standard is not a promise to remove everything; review the listed claims and operating conditions.</p>
    <h2>Installation and daily use</h2>
    <p>{hard
      ? 'A softener serves a different purpose from a drinking-water filter. Ask the installer about sizing, bypass plumbing, regeneration discharge and service access. A conditioner should be evaluated for scale reduction rather than advertised as a mineral-removing softener. The Kind Water Systems E-3000 is a carbon filter plus a salt-free scale conditioner: it reduces scale buildup but does NOT remove hardness and is not a softener. Its NSF status is NSF-certified components — never an NSF certified system.'
      : 'A pitcher needs no outlet or plumbing, but you must refill and clean it. A batch-fill countertop RO system still needs an accessible outlet, space to lift out tanks, and somewhere to discard concentrate. Under-sink systems require fitting and pressure checks; RO typically adds a drain connection. Check the manual and rental agreement before modifying plumbing.'}</p>
    <h2>Budget for replacement filters</h2>
    <p>The comparison uses an illustrative one gallon of finished drinking water per day, not a measured household average. More use or difficult feed water can mean earlier replacement. Budget recurring costs separately from first-year purchases and check what the starter bundle includes. Unit prices change; check the live listing. Catalog filter allowances used below can also change.</p>
    <p><a href={GUIDE_SOURCES.aquaLife}>AquaTru’s Classic replacement schedule</a>: pre/carbon at six months or 600 gallons; VOC at one year or 600 gallons; RO at two years or 1,200 gallons, whichever comes first. Use the schedule for the exact model, not the Carafe or another product family.</p>
    <h2>What this comparison establishes</h2>
    <p>These are comparisons of documented features and treatment categories. They are not hands-on tests, universal rankings or guarantees of water quality. Countertop RO is not a substitute for whole-house hardness treatment.</p>
    <p>For PFAS or another contaminant, check its explicit reduction claim on the model’s current performance sheet. Do not infer PFAS reduction solely from NSF/ANSI 58, or lead reduction from NSF/ANSI 372 (a materials lead-content standard).</p>
    <p>Some site links may earn a commission. The official evidence links in this comparison are provided for checking claims; a purchase is not required to use them.</p>
  </>;
}

export function commercialPost(slug: string, date: string, badge: string, badgeColor: string): Post {
  const guide = COMMERCIAL_GUIDES[slug];
  const dates = blogPostDateFields(slug, date);
  return {
    title: guide.title, excerpt: guide.excerpt,
    seo: { title: guide.title, description: guide.excerpt, canonical: `https://watercheckup.com/blog/${slug}` },
    ...dates, readTime: '6 min read', badge, badgeColor,
    topPicks: [],
    faq: slug === 'best-water-filter-pitcher-2025' ? [
      { q: 'Can Brita Elite reduce lead?', a: 'Yes. The OB06 performance sheet lists lead reduction in specified compatible pitcher and dispenser systems. The Original cartridge is different; check the exact combination.' },
      { q: 'Does a lead-reduction claim also prove PFAS reduction?', a: 'No. Check the named PFAS compounds and the exact cartridge’s current performance evidence separately.' },
      { q: 'Did WaterCheckup test these pitchers?', a: 'No hands-on or laboratory testing is claimed. This comparison reviews linked official documents, distinguishes certification from additional testing, and states its cost assumptions.' },
    ] : slug === 'best-water-filter-for-lead-removal' ? [
      { q: 'What is the best water filter for lead removal?', a: 'The current top pick on this page is Waterdrop G3P600 under-sink reverse osmosis when you want IAPMO-listed PFOA/PFOS reduction (NSF/ANSI 53, WC-14805) plus NSF/ANSI 58 reverse osmosis including lead (WC-13976). Budget lead-only options include ZeroWater 10-cup (IAPMO NSF/ANSI 53 for lead) and Brita Elite OB06 in a compatible pitcher. Match the exact model and cartridge in a certification directory.' },
      { q: 'What is the best affordable lead water filter?', a: 'The lowest-cost pitcher here is ZeroWater’s 10-cup with NSF/ANSI 42 and 53 listings for lead. Check current price. Brita Elite’s yearly filter allowance is $65.98 at one gallon per day on Brita’s published pack prices. Cheap fridge filters are not assumed to be NSF 53 for lead.' },
      { q: 'What is the best water filter certified to remove lead and PFAS?', a: 'Look for NSF/ANSI 53 (or IAPMO equivalent) for lead plus a listed PFOA/PFOS claim under NSF/ANSI 53 or 58. Waterdrop G3P600 has IAPMO NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). AquaTru Classic is the current countertop RO pick with NSF 53/58 listings. NSF/ANSI 372 is a materials lead-content mark, not lead or PFAS removal.' },
      { q: 'What is the best water filter for lead and chlorine?', a: 'Chlorine taste is NSF/ANSI 42; lead is NSF/ANSI 53. AquaTru Classic, Frizzlife SK99-NEW, Frizzlife MK99, ZeroWater, and Aquasana Claryum listings that name both 42 and 53 cover that pair. G3P600 is IAPMO R&T NSF/ANSI 42 for chlorine and NSF/ANSI 58 for lead. A 42-only fridge filter is not a lead filter.' },
      { q: 'Did WaterCheckup test these systems?', a: 'No hands-on or laboratory testing is claimed here. This comparison uses NSF/IAPMO/WQA-style listings or the manufacturer’s current sheet as cited, plus catalog prices.' },
    ] : [
      { q: 'Did WaterCheckup test these systems?', a: 'No hands-on or laboratory testing is claimed here. This comparison uses the linked official documents and explicitly stated cost assumptions.' },
      { q: 'Does an NSF standard number prove every reduction claim?', a: 'No. Match the exact model and cartridge to the listed contaminant claim, operating limits and replacement schedule.' },
    ],
    content: <CommercialGuideArticle slug={slug} />,
  };
}
