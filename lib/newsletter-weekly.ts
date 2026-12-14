import { AMAZON_ASSOCIATE_TAG, amazonDpUrl } from '@/lib/amazon-affiliate';
import { commissionableUrl } from '@/lib/commissionable-url';
import { EARLY_2027_ISSUE_OVERRIDES } from '@/lib/newsletter-issues-early-2027';
import { AFFILIATE_DISCLOSURE_TEXT } from '@/lib/site-stats';
import { SIMPLELAB_CITY_TESTS_URL, SIMPLELAB_WELL_TESTS_URL } from '@/lib/simplelab-links';
import { WATERDROP_G3P600_URL } from '@/lib/waterdrop-buy';

export { EARLY_2027_ISSUE_OVERRIDES };

export const AMAZON_TAG = AMAZON_ASSOCIATE_TAG;

export type Product = {
  name: string;
  tag: string;
  why: string;
  search: string;
  /** Direct destination. When set, the product button uses this URL instead of an Amazon keyword search. */
  url?: string;
  /** Optional button label. Defaults to "View on Amazon →". */
  cta?: string;
};

export type IssueLink = { label: string; url: string };

export type IssueSection = {
  color: string;
  title: string;
  body: string;
  /** Bold price line rendered under the body, used by holiday editions. */
  price?: string;
  /** Extra link buttons for a section (Waterdrop, Amazon ASIN, guides, brand pages). */
  buttons?: IssueLink[];
};

export type Issue = {
  subject: string;
  headline: string;
  intro: string;
  /** Hidden email preheader / preview text. Old issues leave this empty. */
  preview?: string;
  sections: IssueSection[];
  action: string;
  products: Product[];
  /** Paragraphs after the product sections (holiday letter layout). */
  closing?: string;
  signoff?: string;
  zipCta?: IssueLink;
  disclosure?: string;
  /** Price-series issues set this so the footer omits "We send one email per week". */
  omitWeeklyCadence?: boolean;
};

export const ISSUES: Issue[] = [
  {
    subject: "The invisible lead risk in your home's water",
    headline: "Lead: the contaminant hiding in plain sight",
    intro: "Lead contamination rarely comes from the water source — it comes from the pipes and fixtures inside your home. Even if your public water system reports clean water, it can pick up lead on the way to your tap.",
    sections: [
      { color: "#dc2626", title: "Why it matters", body: "There is no safe level of lead exposure. It causes irreversible cognitive damage in children and is linked to hypertension and kidney disease in adults. The CDC says no blood lead level is safe for children." },
      { color: "#ea580c", title: "Who is most at risk", body: "Homes built before 1986 are most likely to have lead solder or pipes. Renters in older apartment buildings often have no idea what's in their plumbing. Low-income communities are disproportionately affected." },
      { color: "#ca8a04", title: "What actually removes it", body: "Only NSF/ANSI 53-certified filters are verified to remove lead. Pitcher filters like Brita Standard do not remove lead. Look for reverse osmosis or solid carbon block filters with NSF 53 certification." },
    ],
    action: "Check if your ZIP has lead violations on record",
    products: [
      { name: "Aquasana Claryum 3-Stage Max Flow", tag: "WQA NSF/ANSI 53 · lead, PFOA, PFOS", why: "WQA lists Aquasana Claryum AQ-6300M to NSF/ANSI 53 for lead, PFOA, and PFOS, plus NSF/ANSI 42 and 401. Three-stage carbon under-sink; no RO waste.", search: "Aquasana Claryum 3-stage max flow", url: "https://www.amazon.com/dp/B0FN9Y9JSP?tag=watercheckup-20" },
      { name: "PUR PLUS 11-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and Total PFAS", why: "IAPMO R&T lists PUR PLUS PPT111 with PPF951K to NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.", search: "PUR PLUS 11-cup pitcher", url: "https://www.amazon.com/dp/B09LKTLVNR?tag=watercheckup-20" },
      { name: "ZeroWater 10-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and PFOA/PFOS", why: "IAPMO R&T lists the 10-cup pitcher to NSF/ANSI 53 for lead, mercury, PFOA, PFOS, and hexavalent chromium. Includes a TDS meter. Arsenic is not an NSF 53 listing.", search: "ZeroWater 10-Cup Pitcher", url: "https://www.amazon.com/dp/B0DWTTYTQN?tag=watercheckup-20" },
      { name: "PUR PLUS Vertical Faucet Filter", tag: "NSF/ANSI 53 · lead and mercury", why: "NSF/ANSI 53 faucet mount for lead, mercury, and VOC. One-click on/off; no permanent install.", search: "PUR PLUS faucet filter", url: "https://www.amazon.com/dp/B009V9K6BY?tag=watercheckup-20" },
    ],
  },
  {
    subject: "PFAS: why 'forever chemicals' are still in most tap water",
    headline: "Forever chemicals — and why they don't go away",
    intro: "PFAS (per- and polyfluoroalkyl substances) have been used in manufacturing since the 1940s. They're in non-stick pans, food packaging, firefighting foam — and now in the drinking water of millions of Americans.",
    sections: [
      { color: "#7c3aed", title: "What makes them dangerous", body: "PFAS accumulate in the body over time. Long-term exposure is linked to kidney and testicular cancer, thyroid disease, immune dysfunction, and adverse pregnancy outcomes. They don't break down in the environment or in your body." },
      { color: "#ea580c", title: "Where they come from", body: "Military bases and airports that used PFAS-containing firefighting foam are the most common sources. Industrial sites, wastewater treatment plants, and landfills also contribute. Many water systems near these sites are contaminated." },
      { color: "#059669", title: "How to protect yourself", body: "Activated carbon filters (NSF 58 certified) and reverse osmosis systems are the most effective at removing PFAS. Boiling does not remove PFAS — it concentrates them. Check your public water system's annual report for PFAS testing results." },
    ],
    action: "See if PFAS have been detected in your water system",
    products: [
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
      { name: "AquaTru Classic Countertop RO", tag: "IAPMO NSF/ANSI 53 and 58", why: "IAPMO R&T lists AquaTru Classic to NSF/ANSI 53 for PFOA/PFOS and NSF/ANSI 58 for lead, arsenic, nitrate, and fluoride. Countertop RO; needs an outlet and tank refills.", search: "AquaTru Classic countertop RO", url: "https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20" },
      { name: "PUR PLUS 11-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and Total PFAS", why: "IAPMO R&T lists PUR PLUS PPT111 with PPF951K to NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.", search: "PUR PLUS 11-cup pitcher", url: "https://www.amazon.com/dp/B09LKTLVNR?tag=watercheckup-20" },
    ],
  },
  {
    subject: "The hidden byproducts of 'safe' treated water",
    headline: "Disinfection byproducts: the tradeoff in treated water",
    intro: "Public water systems add chlorine or chloramine to kill bacteria — which is a good thing. But when these disinfectants react with naturally occurring organic matter in water, they form a class of chemicals called disinfection byproducts (DBPs).",
    sections: [
      { color: "#dc2626", title: "The most common DBPs", body: "Trihalomethanes (THMs) and haloacetic acids (HAAs) are the most studied DBPs. Long-term exposure is associated with bladder cancer, colorectal cancer, and adverse birth outcomes including low birth weight and neural tube defects." },
      { color: "#ca8a04", title: "Are they regulated?", body: "Yes — but the EPA's limits were set decades ago and many researchers believe they're not protective enough. Public water systems test for DBPs but averages can mask spikes that occur seasonally when organic matter is highest." },
      { color: "#0891b2", title: "How to reduce exposure", body: "Activated carbon filters (NSF 42 or 53 certified) effectively reduce THMs and HAAs. Letting water sit uncovered in the fridge for a few hours also allows some volatile DBPs to off-gas. Reverse osmosis removes them almost entirely." },
    ],
    action: "Check your public water system's THM and HAA5 levels",
    products: [
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
      { name: "Aquasana Countertop Water Filter", tag: "NSF 42 & 53 · no installation needed", why: "Sits on your counter and connects to your faucet. Certified to reduce chlorine, chloramine, DBPs, lead, and PFAS. A strong mid-range option with no under-sink installation required.", search: "Aquasana countertop water filter" },
      { name: "PUR PLUS 11-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and Total PFAS", why: "IAPMO R&T lists PUR PLUS PPT111 with PPF951K to NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.", search: "PUR PLUS 11-cup pitcher", url: "https://www.amazon.com/dp/B09LKTLVNR?tag=watercheckup-20" },
      { name: "Brita Longlast+ Filter Pitcher", tag: "NSF 42 & 53 · reduces chlorine & DBPs", why: "The Longlast+ cartridge is NSF 53 certified and reduces chlorine, chloramine, and DBPs. Lasts 6 months vs. 2 for standard filters — better value and more effective.", search: "Brita Longlast+ pitcher filter" },
    ],
  },
  {
    subject: "Nitrates in drinking water: the farm runoff no one talks about",
    headline: "Nitrates: an invisible agricultural byproduct in your water",
    intro: "Nitrates enter water supplies through fertilizer runoff, livestock waste, and septic systems. They're colorless, odorless, and tasteless — and they're one of the most common groundwater contaminants in rural and agricultural areas.",
    sections: [
      { color: "#dc2626", title: "The infant risk", body: "High nitrate levels cause 'blue baby syndrome' (methemoglobinemia) in infants under 6 months, where the blood loses its ability to carry oxygen. It can be fatal. The EPA limit is 10 mg/L — but some researchers argue that's still too high." },
      { color: "#ea580c", title: "Adult health concerns", body: "Emerging research links long-term nitrate exposure to colorectal cancer and thyroid dysfunction in adults. These associations exist even at levels below the current EPA limit." },
      { color: "#ca8a04", title: "Critical: don't boil it", body: "Boiling water does NOT remove nitrates — it makes the concentration worse as water evaporates. The only effective removal methods are reverse osmosis, ion exchange, and distillation." },
    ],
    action: "Run your local water report to check nitrate levels",
    products: [
      { name: "AquaTru Classic Countertop RO", tag: "IAPMO NSF/ANSI 53 and 58", why: "IAPMO R&T lists AquaTru Classic to NSF/ANSI 53 for PFOA/PFOS and NSF/ANSI 58 for lead, arsenic, nitrate, and fluoride. Countertop RO; needs an outlet and tank refills.", search: "AquaTru Classic countertop RO", url: "https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20" },
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
    ],
  },
  {
    subject: "Microplastics in tap water: what we know so far",
    headline: "Microplastics: the contaminant science is still catching up to",
    intro: "A 2017 study found microplastics in 83% of tap water samples worldwide. Researchers are still working to understand the full health implications — but the plastics are definitely there.",
    sections: [
      { color: "#7c3aed", title: "How they get in", body: "Microplastics enter water from plastic pipes, bottle caps, clothing fibers, and industrial runoff. Conventional water treatment was not designed to remove particles this small, and most public water systems don't test for them." },
      { color: "#dc2626", title: "What the research shows", body: "Studies have found microplastics in human blood, lung tissue, and placentas. While direct causation is hard to establish, microplastics can carry toxic chemicals including heavy metals and pesticides into the body." },
      { color: "#059669", title: "Reducing your exposure", body: "Reverse osmosis filters with membranes fine enough to block particles smaller than 1 micron are the most effective option. Avoiding single-use plastic bottles also reduces exposure since plastic leaches into the water inside them." },
    ],
    action: "See what contaminants are detected in your water system",
    products: [
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "ZeroWater 10-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and PFOA/PFOS", why: "IAPMO R&T lists the 10-cup pitcher to NSF/ANSI 53 for lead, mercury, PFOA, PFOS, and hexavalent chromium. Includes a TDS meter. Arsenic is not an NSF 53 listing.", search: "ZeroWater 10-Cup Pitcher", url: "https://www.amazon.com/dp/B0DWTTYTQN?tag=watercheckup-20" },
      { name: "PUR PLUS 11-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and Total PFAS", why: "IAPMO R&T lists PUR PLUS PPT111 with PPF951K to NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.", search: "PUR PLUS 11-cup pitcher", url: "https://www.amazon.com/dp/B09LKTLVNR?tag=watercheckup-20" },
      { name: "PUR PLUS 11-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and Total PFAS", why: "IAPMO R&T lists PUR PLUS PPT111 with PPF951K to NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.", search: "PUR PLUS 11-cup pitcher", url: "https://www.amazon.com/dp/B09LKTLVNR?tag=watercheckup-20" },
    ],
  },
  {
    subject: "Arsenic in drinking water: a natural risk that's still widespread",
    headline: "Arsenic: naturally occurring, quietly dangerous",
    intro: "Arsenic occurs naturally in rock and soil, and dissolves into groundwater — especially in the western US, New England, and the upper Midwest. It's also a byproduct of mining and industrial activity.",
    sections: [
      { color: "#dc2626", title: "The health risk", body: "Long-term arsenic exposure is linked to bladder, lung, and skin cancers. It's also associated with cardiovascular disease, diabetes, and neurological effects in children. The EPA limit is 10 ppb — but the WHO and many scientists say 1 ppb would be safer." },
      { color: "#ea580c", title: "Well water users beware", body: "If you use a private well, you are responsible for testing it yourself. The EPA's arsenic standard does not apply to private wells. Many rural homeowners have never tested their well water for arsenic." },
      { color: "#0891b2", title: "Effective removal", body: "Reverse osmosis removes arsenic effectively. So does activated alumina and iron-based filtration. Standard carbon filters do not remove arsenic. Make sure your filter is NSF 58 certified for arsenic reduction." },
    ],
    action: "Check if arsenic has been detected in your area",
    products: [
      { name: "AquaTru Classic Countertop RO", tag: "IAPMO NSF/ANSI 53 and 58", why: "IAPMO R&T lists AquaTru Classic to NSF/ANSI 53 for PFOA/PFOS and NSF/ANSI 58 for lead, arsenic, nitrate, and fluoride. Countertop RO; needs an outlet and tank refills.", search: "AquaTru Classic countertop RO", url: "https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20" },
      { name: "APEC RO-90", tag: "WQA NSF/ANSI 58 · arsenic, lead, fluoride", why: "WQA lists APEC RO-90 to NSF/ANSI 58 for arsenic V, lead, fluoride, hexavalent chromium, and TDS.", search: "APEC RO-90 reverse osmosis", url: "https://www.amazon.com/dp/B00HRHHFPW?tag=watercheckup-20" },
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "APEC RO-90", tag: "WQA NSF/ANSI 58 · arsenic, lead, fluoride", why: "WQA lists APEC RO-90 to NSF/ANSI 58 for arsenic V, lead, fluoride, hexavalent chromium, and TDS.", search: "APEC RO-90 reverse osmosis", url: "https://www.amazon.com/dp/B00HRHHFPW?tag=watercheckup-20" },
    ],
  },
  {
    subject: "How to actually read your public water system's annual report",
    headline: "Your public water system's annual report: what the numbers mean",
    intro: "Every year, your public water system is required by law to send you a Consumer Confidence Report (CCR). Most people throw it away. Here's how to read it in under 5 minutes.",
    sections: [
      { color: "#0891b2", title: "Find the contaminant table", body: "The CCR includes a table listing contaminants detected, their levels, and the EPA's Maximum Contaminant Level (MCL). If a contaminant shows 'ND' (not detected), that's good. Look for anything approaching or exceeding the MCL." },
      { color: "#ca8a04", title: "Watch out for averages", body: "Public water systems report annual averages. A low annual average can hide seasonal spikes — especially for disinfection byproducts, which peak in summer when organic matter is highest. Ask your public water system for quarterly data if you're concerned." },
      { color: "#7c3aed", title: "Violations vs. detections", body: "A detection means a contaminant was found. A violation means the level exceeded the legal limit. Public water systems are required to notify you of violations — but not all contaminants have legal limits yet (like PFAS until recently)." },
    ],
    action: "Run your free WaterCheckup report to see your public water system's data",
    products: [
      { name: "Safe Home COMPLETE Water Quality Test Kit", tag: "Tests 200+ contaminants", why: "One of the most comprehensive DIY water test kits available. Tests for 200+ parameters including heavy metals, pesticides, bacteria, and PFAS. Results from a certified lab in about a week.", search: "Safe Home COMPLETE water quality test kit" },
      { name: "WaterCheck by National Testing Laboratories", tag: "City water test · 93 contaminants", why: "A well-established lab testing service covering 93 contaminants including lead, nitrates, bacteria, and disinfection byproducts. Comes with a detailed interpretation guide.", search: "WaterCheck National Testing Laboratories city water test" },
      { name: "Tap Score Advanced City Water Test", tag: "Lab-certified · 111 contaminants", why: "Send a water sample to a certified lab and get a detailed report with contaminant levels and personalized filter recommendations. The best way to know exactly what's in your specific tap water.", search: "Tap Score Advanced City Water Test", url: SIMPLELAB_CITY_TESTS_URL, cta: "Compare Tap Score panels →" },
      { name: "Varify 17-in-1 Water Test Strips", tag: "Instant results · quick screening", why: "Not as thorough as lab testing, but useful for a quick screen of your water's pH, hardness, chlorine, lead, and nitrate levels. Good starting point before investing in a lab test or filter.", search: "Varify 17 in 1 water test strips" },
    ],
  },
  {
    subject: "Which water filter actually works for your situation?",
    headline: "Water filters: cutting through the marketing to what actually works",
    intro: "The water filter market is full of bold claims. Here's what the certifications actually mean and how to match a filter to the specific contaminants in your water.",
    sections: [
      { color: "#059669", title: "NSF certifications matter", body: "NSF/ANSI 42 covers aesthetic contaminants like chlorine taste and odor. NSF/ANSI 53 covers health-related contaminants like lead and VOCs. NSF/ANSI 58 covers reverse osmosis systems. Always verify the specific contaminants a filter is certified to reduce — not just the standard number." },
      { color: "#0891b2", title: "Pitcher filters: limited protection", body: "Standard Brita and PUR pitchers (without specific certified cartridges) reduce chlorine taste but do not remove lead, PFAS, nitrates, or arsenic. Brita's Longlast+ filter is NSF 53 certified for lead. Read the label carefully." },
      { color: "#ea580c", title: "Reverse osmosis: the most comprehensive", body: "Under-sink RO systems with NSF 58 certification remove the widest range of contaminants including lead, PFAS, nitrates, arsenic, and microplastics. Modern systems waste about 1 to 3 gallons of water per gallon filtered." },
    ],
    action: "See what contaminants are in your water to choose the right filter",
    products: [
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
      { name: "Aquasana 3-Stage Under-Sink Filter", tag: "NSF 42, 53 & 401 · broad-spectrum", why: "Certified for lead, PFAS, chlorine, and pharmaceuticals. A strong middle ground — more effective than a pitcher, easier than a full RO system, and doesn't waste water.", search: "Aquasana 3-stage under-sink water filter" },
      { name: "PUR PLUS 11-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and Total PFAS", why: "IAPMO R&T lists PUR PLUS PPT111 with PPF951K to NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.", search: "PUR PLUS 11-cup pitcher", url: "https://www.amazon.com/dp/B09LKTLVNR?tag=watercheckup-20" },
    ],
  },
  {
    subject: "Chromium-6 in drinking water: what California knows that the rest of the country doesn't",
    headline: "Chromium-6: the contaminant that sparked a landmark lawsuit",
    intro: "Chromium-6 (hexavalent chromium) was made famous by Erin Brockovich. Despite that, millions of Americans still drink water with chromium-6 levels above what scientists consider safe — and the EPA's current limit was set for total chromium, not the more toxic hexavalent form.",
    sections: [
      { color: "#dc2626", title: "Why it's more dangerous than the limit suggests", body: "The EPA's MCL for total chromium is 100 ppb. But the California Office of Environmental Health Hazard Assessment set a public health goal of 0.02 ppb for chromium-6 specifically — 5,000 times stricter. Most public water systems reporting compliance are still far above California's science-based threshold." },
      { color: "#ea580c", title: "Where it comes from", body: "Chromium-6 occurs naturally in some rock formations and also enters water from industrial discharge, especially from steel and pulp mills, electroplating facilities, and sites where it was used as a corrosion inhibitor in cooling towers." },
      { color: "#059669", title: "How to remove it", body: "Reverse osmosis (NSF 58 certified) removes chromium-6 effectively. Strong base anion exchange filters also work. Standard carbon filters and most pitcher filters do not remove chromium-6." },
    ],
    action: "Check your public water system's chromium levels in your local report",
    products: [
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
      { name: "AquaTru Classic Countertop RO", tag: "IAPMO NSF/ANSI 53 and 58", why: "IAPMO R&T lists AquaTru Classic to NSF/ANSI 53 for PFOA/PFOS and NSF/ANSI 58 for lead, arsenic, nitrate, and fluoride. Countertop RO; needs an outlet and tank refills.", search: "AquaTru Classic countertop RO", url: "https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20" },
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
    ],
  },
  {
    subject: "Hard water: when your water has too many minerals",
    headline: "Hard water and minerals: not always the enemy you think",
    intro: "Hard water is water with high concentrations of calcium and magnesium. It's not a health risk — but it damages appliances, leaves scale on fixtures, and can affect how water tastes. Understanding it helps you decide whether softening is worth it.",
    sections: [
      { color: "#0891b2", title: "What hard water actually is", body: "Water hardness is measured in grains per gallon (GPG) or milligrams per liter. Anything above 7 GPG is considered hard. The US average is about 10 GPG. If you see white scale on your faucets or shower doors, you have hard water." },
      { color: "#ca8a04", title: "The appliance and plumbing impact", body: "Scale buildup from hard water reduces water heater efficiency by up to 29%, clogs pipes over time, shortens the life of dishwashers and washing machines, and leaves spots on dishes and glassware. The cost of hard water damage adds up significantly over years." },
      { color: "#7c3aed", title: "Softening vs. filtering: the difference", body: "Water softeners replace calcium and magnesium with sodium through ion exchange — they soften water but don't filter contaminants. If you have hard water AND contaminants like lead or PFAS, you need both a softener and a filter. RO systems also remove hardness minerals." },
    ],
    action: "Check your water hardness and mineral levels",
    products: [
      { name: "Springwell Salt-Based Water Softener", tag: "Whole-home · eliminates scale buildup", why: "A highly rated whole-home salt-based water softener that removes hardness minerals throughout your entire plumbing system. Protects appliances, pipes, and fixtures from scale.", search: "Springwell salt based water softener system" },
      { name: "Aquasure Harmony Water Softener", tag: "Softens + filters in one system", why: "A popular DIY salt-based softener with metered regeneration — handles hardness throughout the home. Pair with an under-sink RO if you also need PFAS or lead removal at the tap.", search: "Aquasure Harmony water softener system" },
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "Varify 17-in-1 Water Test Strips", tag: "Tests water hardness instantly", why: "Before buying a softener, confirm your hardness level. These strips give instant results for hardness, pH, chlorine, and other parameters.", search: "Varify 17 in 1 water test strips hardness" },
    ],
  },
  {
    subject: "Private well water: what 43 million Americans need to test for",
    headline: "Well water safety: you're your own public water system",
    intro: "43 million Americans rely on private wells. Unlike public water, well water is not regulated or tested by the EPA. If you use a well — or are considering buying a home with one — you are entirely responsible for knowing what's in it.",
    sections: [
      { color: "#dc2626", title: "What the EPA doesn't cover", body: "The Safe Drinking Water Act does not apply to private wells. Your public water system doesn't test your water. Your state may have guidelines, but enforcement is rare. Most well owners have never tested their water — and many have contaminants they don't know about." },
      { color: "#ea580c", title: "The most common well water contaminants", body: "Bacteria (coliform, E. coli), nitrates from agricultural runoff, arsenic from natural rock formations, radon, iron, manganese, hardness minerals, and — increasingly — PFAS from nearby industrial or military sites. The contaminant profile depends heavily on your geography and surroundings." },
      { color: "#059669", title: "How often to test", body: "The CDC recommends testing well water at least once a year for bacteria and nitrates. Test immediately after flooding, nearby land use changes, or if your water changes in taste, smell, or appearance. Test for a comprehensive panel before buying a home with a well." },
    ],
    action: "Find a certified lab to test your well water",
    products: [
      { name: "Tap Score Well Water Test — Advanced", tag: "Lab-certified · 100+ well contaminants", why: "A comprehensive lab test specifically designed for well water. Tests for bacteria, nitrates, arsenic, heavy metals, PFAS, and dozens of other common well contaminants. Results in about a week.", search: "Tap Score well water advanced test", url: SIMPLELAB_WELL_TESTS_URL, cta: "Compare Tap Score well tests →" },
      { name: "Safe Home WELL Water Quality Test Kit", tag: "200+ parameters · certified lab", why: "One of the most thorough well water test kits available. Covers bacteria, metals, pesticides, VOCs, and more. Good choice for a first-time comprehensive baseline test.", search: "Safe Home well water quality test kit" },
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
      { name: "ZeroWater 10-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and PFOA/PFOS", why: "IAPMO R&T lists the 10-cup pitcher to NSF/ANSI 53 for lead, mercury, PFOA, PFOS, and hexavalent chromium. Includes a TDS meter. Arsenic is not an NSF 53 listing.", search: "ZeroWater 10-Cup Pitcher", url: "https://www.amazon.com/dp/B0DWTTYTQN?tag=watercheckup-20" },
    ],
  },
  {
    subject: "Water softeners: do you actually need one?",
    headline: "Water softeners: the full picture before you buy",
    intro: "Water softeners are a $3 billion industry. They solve real problems — but they're also oversold. Here's how to know if you actually need one, what type makes sense, and what they don't do.",
    sections: [
      { color: "#0891b2", title: "Salt-based vs. salt-free: a critical distinction", body: "Salt-based ion exchange softeners actually remove hardness minerals and are effective at preventing scale. Salt-free 'conditioners' change the structure of minerals so they don't stick as easily, but don't remove them. For severe hardness, only salt-based systems deliver reliable results." },
      { color: "#ca8a04", title: "The sodium tradeoff", body: "Salt-based softeners add sodium to your water — the harder your water, the more sodium ends up in the softened output. For most people this is a minor amount, but those on sodium-restricted diets should consider a separate RO filter for drinking water, which removes the added sodium." },
      { color: "#7c3aed", title: "What softeners don't do", body: "Softeners do not remove bacteria, nitrates, PFAS, lead, arsenic, or most other health-related contaminants. They treat hardness only. If your water has health concerns beyond hardness, you need a separate filter. A softener + under-sink RO is the most complete combination." },
    ],
    action: "Check your water hardness to see if a softener is worth it",
    products: [
      { name: "Springwell Salt-Based Water Softener System", tag: "Whole-home · high-capacity softening", why: "A top-rated whole-home salt-based softener with a smart control valve and high grain capacity. Effective for moderate to very hard water. Lifetime warranty on the tank.", search: "Springwell salt based water softener" },
      { name: "Fleck 5600SXT Water Softener", tag: "Industry standard · 48,000 grain", why: "The most widely reviewed residential water softener on the market. Reliable, well-supported, and available in multiple grain capacities. A workhorse system trusted by plumbers.", search: "Fleck 5600SXT water softener 48000 grain" },
      { name: "Springwell Salt-Free Water Conditioner", tag: "Salt-free · no sodium added", why: "If you want scale prevention without adding sodium to your water, salt-free conditioners change how minerals behave without removing them. Best for moderate hardness or sodium-sensitive households.", search: "Springwell salt free water conditioner" },
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
    ],
  },
  {
    subject: "Fluoride in drinking water: what the science actually says",
    headline: "Fluoride: separating the science from the debate",
    intro: "Fluoride has been added to US drinking water since 1945. It reduces tooth decay — that's well established. But at what concentration, and is there a tradeoff? Recent research has reopened the debate in ways worth understanding.",
    sections: [
      { color: "#0891b2", title: "The case for fluoridation", body: "The CDC lists water fluoridation as one of the 10 great public health achievements of the 20th century. Studies consistently show it reduces cavities by 25% in children and adults. The current recommended level is 0.7 mg/L — reduced from 1.2 mg/L in 2015 based on newer research." },
      { color: "#ea580c", title: "The emerging concerns", body: "A 2020 meta-analysis and a 2023 NTP review found associations between fluoride exposure above 1.5 mg/L and lower IQ scores in children. The EPA's current legal limit is 4 mg/L. Many researchers argue the margin between the recommended level and potentially harmful levels is narrower than previously thought." },
      { color: "#7c3aed", title: "If you want to reduce your exposure", body: "Reverse osmosis systems remove fluoride — standard carbon filters and most pitcher filters do not. If you have young children and want to minimize their fluoride intake from drinking water, an RO system under the sink is the most reliable option." },
    ],
    action: "Check your public water system's fluoride levels in your local report",
    products: [
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
      { name: "PUR PLUS 11-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and Total PFAS", why: "IAPMO R&T lists PUR PLUS PPT111 with PPF951K to NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.", search: "PUR PLUS 11-cup pitcher", url: "https://www.amazon.com/dp/B09LKTLVNR?tag=watercheckup-20" },
      { name: "AquaTru Classic Countertop RO", tag: "IAPMO NSF/ANSI 53 and 58", why: "IAPMO R&T lists AquaTru Classic to NSF/ANSI 53 for PFOA/PFOS and NSF/ANSI 58 for lead, arsenic, nitrate, and fluoride. Countertop RO; needs an outlet and tank refills.", search: "AquaTru Classic countertop RO", url: "https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20" },
    ],
  },
  {
    subject: "Bottled water vs. tap water: the real comparison",
    headline: "Bottled water: is it actually safer than your tap?",
    intro: "Americans spend $16 billion a year on bottled water. But bottled water is regulated less strictly than tap water, tested less frequently, and often comes from municipal sources anyway. Here's what the labels don't tell you.",
    sections: [
      { color: "#dc2626", title: "Bottled water is less regulated than tap", body: "The EPA regulates tap water under the Safe Drinking Water Act with strict testing requirements and public disclosure. The FDA regulates bottled water, but exempts water bottled and sold within the same state, requires testing far less frequently, and does not require public reporting of results." },
      { color: "#ea580c", title: "What's actually in the bottle", body: "Studies have found microplastics in 93% of bottled water brands tested. Phthalates and other plastic chemicals leach into water over time, especially when bottles are exposed to heat. Several major brands — including Dasani and Aquafina — are simply filtered municipal tap water." },
      { color: "#059669", title: "The environmental cost", body: "Producing a single plastic water bottle requires 3x the water it contains. Less than 30% of plastic bottles are recycled. The energy cost of bottled water is up to 2,000 times that of tap water. A quality home filter pays for itself within weeks compared to a bottled water habit." },
    ],
    action: "See what's in your tap water — it may be better than you think",
    products: [
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "APEC ROTL-A1000", tag: "IAPMO NSF/ANSI 58 · PFOA and PFOS", why: "IAPMO R&T lists ROTL-A1000 to NSF/ANSI 58 for TDS, PFOA, and PFOS (WC-29791). Tankless under-sink RO with a listed PFOA/PFOS claim.", search: "APEC ROTL-A1000", url: "https://www.amazon.com/dp/B0FMCHS8TZ?tag=watercheckup-20" },
      { name: "PUR PLUS 11-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and Total PFAS", why: "IAPMO R&T lists PUR PLUS PPT111 with PPF951K to NSF/ANSI 53 for lead and Total PFAS, plus NSF/ANSI 401 for microplastics.", search: "PUR PLUS 11-cup pitcher", url: "https://www.amazon.com/dp/B09LKTLVNR?tag=watercheckup-20" },
      { name: "ZeroWater 10-Cup Pitcher", tag: "IAPMO NSF/ANSI 53 · lead and PFOA/PFOS", why: "IAPMO R&T lists the 10-cup pitcher to NSF/ANSI 53 for lead, mercury, PFOA, PFOS, and hexavalent chromium. Includes a TDS meter. Arsenic is not an NSF 53 listing.", search: "ZeroWater 10-Cup Pitcher", url: "https://www.amazon.com/dp/B0DWTTYTQN?tag=watercheckup-20" },
    ],
  },
  {
    subject: "Radon in drinking water: the risk beneath your home",
    headline: "Radon in water: the invisible radioactive risk",
    intro: "Most people know radon as a gas that seeps into basements. But radon also dissolves into groundwater — particularly in well water in granite-heavy regions like New England, the Appalachians, and parts of the Mountain West. When you run a tap or take a shower, that radon is released into the air you breathe.",
    sections: [
      { color: "#dc2626", title: "How it gets into your water", body: "Radon is a naturally occurring radioactive gas produced by the decay of uranium in rock and soil. It dissolves into groundwater as water moves through radon-bearing rock. Municipal water systems that use surface water (rivers, lakes) are rarely affected — but well water users in affected regions face significant risk." },
      { color: "#7c3aed", title: "The health risk", body: "Radon in water contributes to lung cancer risk primarily through inhalation when the gas is released during showering, dishwashing, or laundry. The EPA estimates radon in water causes about 168 cancer deaths per year. The proposed EPA limit is 300 pCi/L, though many scientists argue for 100 pCi/L." },
      { color: "#059669", title: "Testing and treatment", body: "A standard home water test does not include radon. You need a specific radon-in-water test from a certified lab. Treatment options include aeration systems (most effective) and granular activated carbon filters. If you have well water in a high-radon region, testing is strongly recommended." },
    ],
    action: "Check if your region is high-risk for radon in water",
    products: [
      { name: "National Radon Hotline Water Test Kit", tag: "EPA-certified · radon in water test", why: "A certified lab test specifically for radon in water. If you're on well water in New England, Appalachia, or the Mountain West, this is a critical test to run.", search: "radon in water test kit certified lab" },
      { name: "Tap Score Well Water Advanced Test", tag: "Comprehensive well test including radon", why: "Tap Score's advanced well water panel includes radon along with arsenic, bacteria, metals, and PFAS. A thorough baseline test for well water households.", search: "Tap Score well water advanced test radon", url: SIMPLELAB_WELL_TESTS_URL, cta: "Compare Tap Score well tests →" },
      { name: "Safe Home WELL Water Quality Test Kit", tag: "200+ parameters · includes radioactivity", why: "One of the most comprehensive well water test kits available. Includes testing for radioactive contaminants alongside bacteria, metals, and chemical contaminants.", search: "Safe Home well water quality test kit" },
      { name: "Varify 17-in-1 Water Test Strips", tag: "Quick screening before lab testing", why: "A low-cost first step to check your water's basic parameters. Use before investing in a full lab radon test to understand your overall water quality picture.", search: "Varify 17 in 1 water test strips" },
    ],
  },
  {
    subject: "Water conservation: how to use less without sacrificing quality",
    headline: "Using less water: practical steps that actually make a difference",
    intro: "The average American uses 80-100 gallons of water per day. With droughts intensifying across the western US and water costs rising nationwide, conservation is both an environmental and financial priority. Here's where the real waste happens and how to cut it.",
    sections: [
      { color: "#059669", title: "Where household water really goes", body: "Toilets use about 27% of indoor water. Showers account for 17%. Faucets 15%. Washing machines 22%. Leaks — often invisible — waste an average of 10,000 gallons per household per year. Fixing a dripping faucet or running toilet is often the single highest-impact conservation action." },
      { color: "#0891b2", title: "The outdoor water reality", body: "In many western states, outdoor irrigation accounts for 50-70% of total household water use. Switching to drip irrigation, watering in the early morning, and choosing drought-tolerant plants can reduce outdoor use by 50% or more. Smart irrigation controllers adjust watering schedules based on weather data automatically." },
      { color: "#ca8a04", title: "Water efficiency and quality together", body: "Modern reverse osmosis systems waste about 1 to 3 gallons per gallon filtered. If conservation is a priority alongside filtration, look for tankless RO systems or consider a solid carbon block filter instead." },
    ],
    action: "Run your local water report to understand your water supply's health",
    products: [
      { name: "Waterdrop G3P600", tag: "IAPMO NSF/ANSI 53 · PFOA and PFOS", why: "IAPMO R&T lists G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Tankless under-sink RO. Not a certified lead listing.", search: "Waterdrop G3P600", url: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb", cta: "Check price at Waterdrop →" },
      { name: "Rachio 3 Smart Sprinkler Controller", tag: "Cuts outdoor water use 30-50%", why: "Adjusts your irrigation schedule automatically based on local weather, soil type, and plant needs. EPA WaterSense certified. One of the most effective single investments for reducing household water use.", search: "Rachio 3 smart sprinkler controller" },
      { name: "Fluidmaster 400A Universal Toilet Fill Valve", tag: "Stops toilet leaks · easy DIY fix", why: "A running toilet can waste 200 gallons per day. The Fluidmaster 400A is the most widely used toilet fill valve replacement — a $15 fix that can save thousands of gallons per year.", search: "Fluidmaster 400A universal toilet fill valve" },
      { name: "Aquasana 3-Stage Under-Sink Filter", tag: "No water waste · high-efficiency filtration", why: "Unlike RO systems, carbon block filters waste no water during filtration. A good choice for households that want health protection without the water waste trade-off.", search: "Aquasana 3-stage under-sink water filter" },
    ],
  },
];


export const HOLIDAY_NOV30: Issue = {
  subject: 'Holiday prices on water systems — a note from Joe',
  headline: 'Holiday prices on water systems — a note from Joe',
  preview: "I checked this morning’s prices myself. Here’s what I’d actually point a friend to, and how to match a system to your tap.",
  intro: `Hi,

I’m Joe Letorney. I’ve spent 30 years in water treatment, and I still start the same way every time: figure out what’s in your water, then buy the filter that matches it — not the one with the loudest holiday ad.

This week I walked the current prices on a few systems we already recommend on WaterCheckup. Some of the holiday discounts are still up. They can move quickly, so if a price in this note doesn’t match what you see, trust the checkout page.

Before you buy anything, take two minutes and check your ZIP at [watercheckup.com](https://watercheckup.com). It’s free. It pulls your public water system’s records so you can see whether you’re dealing with things like lead, PFAS, or just chlorine taste — and shop accordingly.`,
  sections: [
    {
      color: '#0891b2',
      title: '1. Waterdrop G3P600 — under-sink tankless RO',
      body: 'This is the system people on our site click most, and it’s the one I’d start with for most homes that want serious drinking and cooking water. Tankless, 600 gallons a day, NSF/ANSI 42, 58, and 372, with a faucet that shows TDS so you can see the system working.',
      price: '**Price I saw this morning:** $439, marked down from $539, on Waterdrop’s site with a $100-off checkout code. Waterdrop’s G3 series page also showed a copyable code, **WDG3P600** — enter it at checkout if the $439 isn’t already applied.',
      buttons: [
        { label: 'Waterdrop, with our referral link', url: 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb' },
        { label: 'Amazon', url: 'https://www.amazon.com/dp/B0HDPNZ65Y?tag=watercheckup-20' },
        { label: 'Our under-sink guide', url: 'https://watercheckup.com/blog/best-under-sink-water-filter' },
      ],
    },
    {
      color: '#059669',
      title: '2. Waterdrop G3P800 — same idea, more capacity',
      body: 'If you’ve got a larger household, the G3P800 is the faster 800-gallon-a-day version, with NSF/ANSI 42, 53, 58, and 372.',
      price: '**Price I saw this morning:** $699, marked down from $999, labeled a limited-time deal on Waterdrop’s site. No end date was listed.',
      buttons: [
        { label: 'Waterdrop, with our referral link', url: 'https://www.waterdropfilter.com/products/tankless-reverse-osmosis-system-wd-g3p800-w-fc-1?ref=anbyjkqb' },
      ],
    },
    {
      color: '#ca8a04',
      title: '3. Waterdrop WHF3T-PG — a more affordable whole-house option',
      body: 'This is a 3-stage sediment/carbon whole-house filter for chlorine, rust, and sediment at every tap — not a reverse-osmosis drinking-water system. It’s a practical “every faucet in the house” upgrade, and it is already one of the Waterdrop links we use on the site.',
      price: '**Price I saw this morning:** $269.99, marked down from $369.99, labeled a limited-time deal. No end date was listed.',
      buttons: [
        { label: 'Waterdrop, with our referral link', url: 'https://www.waterdropfilter.com/products/whole-house-water-filter-for-tap-water-wd-whf3t-pg?ref=anbyjkqb' },
        { label: 'Our whole-house guide', url: 'https://watercheckup.com/blog/best-whole-house-water-filter' },
      ],
    },
    {
      color: '#ea580c',
      title: '4. Aquasana Rhino — whole-house for every tap and shower',
      body: 'If you want filtered water from the kitchen, the bathrooms, and the shower — chlorine, taste, and odor throughout the house — the Rhino is the whole-house system I’d point you to. It does not replace a drinking-water RO if your concern is lead, PFAS, or nitrates at the kitchen tap. A lot of homes use both: Rhino at the main line, RO under the sink.',
      price: '**Price I saw this morning on Aquasana’s site:** $799.20, marked down from $1,998, under a “60% off whole house systems — limited time” banner. No end date was shown. (The Max Flow version was $1,119.20, down from $2,798.)',
      buttons: [
        { label: 'Our whole-house guide', url: 'https://watercheckup.com/blog/best-whole-house-water-filter' },
        { label: 'Aquasana’s whole-house page', url: 'https://www.amazon.com/dp/B0C4G2NNNK?tag=watercheckup-20' },
      ],
    },
    {
      color: '#7c3aed',
      title: '5. AquaTru Classic — no plumbing, countertop RO',
      body: 'Renting, or you just don’t want to cut into the sink? AquaTru Classic is a plug-in countertop reverse-osmosis system, independently certified to NSF standards for a long list of contaminants, including PFAS, lead, and fluoride.',
      price: '**Prices I saw this morning:** AquaTru’s own site and Amazon both showed the Classic at **$475**. The smaller Carafe was **$300**, marked down from $375, also on Amazon. Confirm the live price.',
      buttons: [
        { label: 'Amazon, AquaTru Classic', url: 'https://www.amazon.com/dp/B0F2GRXV71?tag=watercheckup-20' },
        { label: 'Amazon, AquaTru Carafe', url: 'https://www.amazon.com/dp/B0BT4FYHFJ?tag=watercheckup-20' },
        { label: 'AquaTru’s official Classic page', url: 'https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20' },
        { label: 'Our countertop guide', url: 'https://watercheckup.com/blog/best-countertop-water-filter' },
      ],
    },
  ],
  action: 'Check your ZIP code',
  products: [],
  closing: `One more practical note: Waterdrop advertises 30-day price protection on its own site. If you order and the price drops shortly afterward, their policy is to refund the difference.

If you’re unsure which of these fits your house, start at [watercheckup.com](https://watercheckup.com), enter your ZIP, and read the report. Then reply to this email if you want a second set of eyes. I’m happy to help.`,
  signoff: `Thanks for being here.

Joe Letorney
WaterCheckup
30 years in water treatment`,
  zipCta: { label: 'Check your ZIP code', url: 'https://watercheckup.com' },
  disclosure: AFFILIATE_DISCLOSURE_TEXT,
};

/** Unused. Monday 2026-12-07 uses the regular rotation, not this recap. Do not re-add to ISSUE_OVERRIDES. */
export const HOLIDAY_DEC7: Issue = {
  subject: 'Last call on holiday water-system prices — plus a note on gifts',
  headline: 'Last call on holiday water-system prices — plus a note on gifts',
  preview: 'Same five systems as last week. Confirm the live price, then match it to your tap — or wrap one as a gift.',
  intro: `Hi,

Joe Letorney again. Last week I walked the holiday prices on a few systems we already recommend. I’m not going to guess when those deals come down — I didn’t see an end date then, and I’m not inventing one now. If you’re still deciding, this is a shorter recap of the same five, plus a thought on gifts.

Start where I always start: two minutes at [watercheckup.com](https://watercheckup.com). Enter your ZIP. Read the report. Then buy the filter that matches what’s in your water — not the one that photographs well under a tree.`,
  sections: [
    {
      color: '#0891b2',
      title: '1. Waterdrop G3P600 — under-sink tankless RO',
      body: 'The one I’d start with for most homes that want serious drinking and cooking water.',
      price: '**Price I saw recently:** $439, marked down from $539, on Waterdrop’s site with a $100-off checkout code. Waterdrop’s G3 series page also showed a copyable code, **WDG3P600** — enter it at checkout if the $439 isn’t already applied. Confirm the live price on the checkout page.',
      buttons: [
        { label: 'Waterdrop, with our referral link', url: 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb' },
        { label: 'Amazon', url: 'https://www.amazon.com/dp/B0HDPNZ65Y?tag=watercheckup-20' },
        { label: 'Our under-sink guide', url: 'https://watercheckup.com/blog/best-under-sink-water-filter' },
      ],
    },
    {
      color: '#059669',
      title: '2. Waterdrop G3P800 — same idea, more capacity',
      body: 'The faster 800-gallon-a-day version if you’ve got a larger household.',
      price: '**Price I saw recently:** $699, marked down from $999, labeled a limited-time deal on Waterdrop’s site. Confirm it before you order.',
      buttons: [
        { label: 'Waterdrop, with our referral link', url: 'https://www.waterdropfilter.com/products/tankless-reverse-osmosis-system-wd-g3p800-w-fc-1?ref=anbyjkqb' },
      ],
    },
    {
      color: '#ca8a04',
      title: '3. Waterdrop WHF3T-PG — a more affordable whole-house option',
      body: 'A 3-stage sediment/carbon whole-house filter for chlorine, rust, and sediment at every tap — not a reverse-osmosis drinking-water system.',
      price: '**Price I saw recently:** $269.99, marked down from $369.99, labeled a limited-time deal. Confirm it at checkout.',
      buttons: [
        { label: 'Waterdrop, with our referral link', url: 'https://www.waterdropfilter.com/products/whole-house-water-filter-for-tap-water-wd-whf3t-pg?ref=anbyjkqb' },
        { label: 'Our whole-house guide', url: 'https://watercheckup.com/blog/best-whole-house-water-filter' },
      ],
    },
    {
      color: '#ea580c',
      title: '4. Aquasana Rhino — whole-house for every tap and shower',
      body: 'The whole-house system I’d point you to for chlorine, taste, and odor throughout the house. It does not replace a drinking-water RO if your concern is lead, PFAS, or nitrates at the kitchen tap.',
      price: '**Price I saw recently on Aquasana’s site:** $799.20, marked down from $1,998. (The Max Flow version was $1,119.20, down from $2,798.) Confirm both on their page.',
      buttons: [
        { label: 'Our whole-house guide', url: 'https://watercheckup.com/blog/best-whole-house-water-filter' },
        { label: 'Aquasana’s whole-house page', url: 'https://www.amazon.com/dp/B0C4G2NNNK?tag=watercheckup-20' },
      ],
    },
    {
      color: '#7c3aed',
      title: '5. AquaTru Classic — no plumbing, and the one I’d wrap',
      body: 'Renting, buying for parents, or you just don’t want to cut into the sink? A countertop RO is the gift that actually gets used. AquaTru Classic plugs in. No plumber required.',
      price: '**Prices I saw recently:** AquaTru’s own site and Amazon both showed the Classic at **$475**. The smaller Carafe was **$300**, marked down from $375, also on Amazon. Confirm those on the product page.',
      buttons: [
        { label: 'Amazon, AquaTru Classic', url: 'https://www.amazon.com/dp/B0F2GRXV71?tag=watercheckup-20' },
        { label: 'Amazon, AquaTru Carafe', url: 'https://www.amazon.com/dp/B0BT4FYHFJ?tag=watercheckup-20' },
        { label: 'AquaTru’s official Classic page', url: 'https://www.amazon.com/dp/B0CQS3HQ8F?tag=watercheckup-20' },
        { label: 'Our countertop guide', url: 'https://watercheckup.com/blog/best-countertop-water-filter' },
      ],
    },
  ],
  action: 'Check your ZIP code',
  products: [],
  closing: `One gift that isn’t a system at all: if someone on your list already has a filter, a set of replacement cartridges is the unglamorous present they’ll be glad to have in January.

If you’re unsure which of these fits the house, start at [watercheckup.com](https://watercheckup.com), enter your ZIP, and read the report. Then reply to this email if you want a second set of eyes. I’m happy to help.`,
  signoff: `Thanks for being here.

Joe Letorney
WaterCheckup
30 years in water treatment`,
  zipCta: { label: 'Check your ZIP code', url: 'https://watercheckup.com' },
  disclosure: AFFILIATE_DISCLOSURE_TEXT,
};

export const NEWSLETTER_POSTAL_ADDRESS = 'WaterCheckup, 6 Dogwood Lane, Marshfield, MA 02050';

export const ISSUE_OVERRIDES: Record<string, Issue> = {
  '2026-11-30': HOLIDAY_NOV30,
  // 2026-12-07 is intentionally not HOLIDAY_DEC7 — Monday stays on the regular rotation.
  ...EARLY_2027_ISSUE_OVERRIDES,
};

export function weeksSinceEpoch(date: Date): number {
  const epoch = new Date('2024-01-01T00:00:00Z');
  return Math.floor((date.getTime() - epoch.getTime()) / (7 * 24 * 60 * 60 * 1000));
}

/** Everyone gets the same issue this week — rotates automatically each Monday. Dated overrides (holiday editions and the early-2027 series) do not change the 16-week modulus. */
export function getCurrentIssue(now: Date = new Date()): Issue {
  const override = ISSUE_OVERRIDES[now.toISOString().slice(0, 10)];
  if (override) return override;
  const idx = weeksSinceEpoch(now) % ISSUES.length;
  return ISSUES[idx];
}

function outboundHref(href: string): string {
  return commissionableUrl(href);
}

function formatInline(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
      (_match, label: string, href: string) =>
        `<a href="${outboundHref(href)}" style="color:#0891b2;font-weight:600;text-decoration:underline">${label}</a>`
    );
}

function blocksHtml(text: string, style: string): string {
  return text.split('\n\n').map((block) => {
    const inner = formatInline(block).replace(/\n/g, '<br>');
    return `<div style="${style}">${inner}</div>`;
  }).join('');
}

function productUrl(product: Product): string {
  if (product.url) return outboundHref(product.url);
  if (/waterdrop/i.test(product.name)) return outboundHref(WATERDROP_G3P600_URL);
  return `https://www.amazon.com/s?k=${encodeURIComponent(product.search)}&tag=${AMAZON_TAG}`;
}

function buttonsHtml(buttons: IssueLink[]): string {
  if (!buttons.length) return '';
  const links = buttons.map((b) => (
    `<a href="${outboundHref(b.url)}" style="display:inline-block;padding:8px 14px;background:#f59e0b;border-radius:6px;color:#0f172a;text-decoration:none;font-size:12px;font-weight:700;margin:0 8px 8px 0">${b.label} →</a>`
  )).join('');
  return `<div style="margin-top:12px">${links}</div>`;
}

export function buildWeeklyHtml(issue: Issue, email: string): string {
  const preheader = issue.preview
    ? `<div style="display:none;font-size:1px;color:#ffffff;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${issue.preview}</div>`
    : '';

  const introHtml = blocksHtml(issue.intro, 'font-size:14px;color:#475569;line-height:1.7;margin-bottom:14px');

  const sectionsHtml = issue.sections.map((s) => {
    const bodyHtml = blocksHtml(s.body, 'font-size:13px;color:#475569;line-height:1.6;margin-bottom:8px');
    const priceHtml = s.price
      ? `<div style="font-size:13px;color:#0f172a;line-height:1.6;margin:8px 0 4px;font-weight:700">${formatInline(s.price)}</div>`
      : '';
    return `
    <div style="background:#f8fafc;border-left:4px solid ${s.color};border-radius:6px;padding:14px 16px;margin-bottom:10px">
      <div style="font-size:14px;font-weight:700;color:${s.color};margin-bottom:4px">${s.title}</div>
      ${bodyHtml}
      ${priceHtml}
      ${buttonsHtml(s.buttons || [])}
    </div>`;
  }).join('');

  const productsHtml = issue.products.map((p) => {
    const url = productUrl(p);
    const label = p.cta || (/waterdrop/i.test(p.name) ? 'Check price at Waterdrop →' : 'View on Amazon →');
    return `
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin-bottom:10px">
      <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:3px">${p.name}</div>
      <div style="font-size:11px;color:#0891b2;font-weight:600;margin-bottom:8px">${p.tag}</div>
      <div style="font-size:13px;color:#475569;line-height:1.6;margin-bottom:12px">${p.why}</div>
      <a href="${url}" style="display:inline-block;padding:8px 14px;background:#f59e0b;border-radius:6px;color:#0f172a;text-decoration:none;font-size:12px;font-weight:700">${label}</a>
    </div>`;
  }).join('');

  const letterLayout = Boolean(issue.signoff || issue.disclosure || issue.zipCta);
  const actionHtml = letterLayout
    ? ''
    : `<div style="margin-top:24px;margin-bottom:20px;font-size:13px;color:#64748b;line-height:1.7">${issue.action} — your free local report pulls live data from the EPA and your public water system.</div>
    <a href="https://watercheckup.com" style="display:inline-block;padding:12px 20px;background:#0891b2;border-radius:8px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700">Run my free water report →</a>`;

  const productsBlock = issue.products.length
    ? `<div style="margin-top:32px;border-top:1px solid #e2e8f0;padding-top:24px">
      <div style="font-size:15px;font-weight:700;color:#0f172a;margin-bottom:4px">This week's top picks</div>
      <div style="font-size:13px;color:#64748b;margin-bottom:16px">Recommended products for this week's topic</div>
      ${productsHtml}
    </div>`
    : '';

  const closingHtml = issue.closing
    ? `<div style="margin-top:24px">${blocksHtml(issue.closing, 'font-size:14px;color:#475569;line-height:1.7;margin-bottom:14px')}</div>`
    : '';

  const signoffHtml = issue.signoff
    ? `<div style="margin-top:24px">${blocksHtml(issue.signoff, 'font-size:14px;color:#475569;line-height:1.7;margin-bottom:8px')}</div>`
    : '';

  const zipCtaHtml = issue.zipCta
    ? `<a href="${issue.zipCta.url}" style="display:inline-block;padding:12px 20px;background:#0891b2;border-radius:8px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;margin-top:8px">${issue.zipCta.label} →</a>`
    : '';

  const disclosureHtml = issue.disclosure
    ? `<div style="margin-top:24px;font-size:12px;color:#64748b;line-height:1.6;font-style:italic">${formatInline(issue.disclosure)}</div>`
    : '';

  return `<!doctype html><html><head><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"></head><body style="margin:0;background:#f8fafc;color:#1e293b;font-family:Arial,sans-serif">
  ${preheader}
  <div style="max-width:620px;margin:0 auto;padding:32px 24px;background:#ffffff">
    <div style="border-bottom:2px solid #0891b2;padding-bottom:16px;margin-bottom:24px">
      <div style="font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px">WaterCheckup Weekly</div>
      <div style="font-size:22px;font-weight:800;color:#0f172a;margin-bottom:4px">${issue.headline}</div>
    </div>
    ${introHtml}
    ${sectionsHtml}
    ${actionHtml}
    ${productsBlock}
    ${closingHtml}
    ${signoffHtml}
    ${zipCtaHtml}
    ${disclosureHtml}

    <div style="margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8;line-height:1.6">You're receiving this because you subscribed at watercheckup.com.${issue.omitWeeklyCadence ? '' : ' We send one email per week, no spam.'}<br>${NEWSLETTER_POSTAL_ADDRESS}<br><a href="https://watercheckup.com/api/newsletter/unsubscribe?email=${encodeURIComponent(email)}" style="color:#94a3b8">Unsubscribe</a></div>
  </div>
  </body></html>`;
}
