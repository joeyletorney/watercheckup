import { COMMERCIAL_GUIDES } from './commercial-guide-data';
import { BLOG_POST_DATE_MODIFIED, blogUpdatedDisplay } from '@/lib/blog-post-dates';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { SiteTrustedFilterPicks } from '@/components/SiteTrustedFilterPicks';

const LEARN_HERO_IMAGE = '/girldrinkingwater.jpg';
const LEARN_HERO_ALT = 'Girl drinking clean water — water quality education and guides';

export const metadata: Metadata = {
  title: 'Water Filter & Tap Water Guides: PFAS, Lead & EPA Data',
  description:
    'Expert guides on PFAS, lead, water filters, EPA violations, and well water. Free, based on public-supplier data — not a test of your tap.',
  alternates: {
    canonical: 'https://watercheckup.com/blog',
  },
  openGraph: {
    title: 'Water Filter & Tap Water Guides: PFAS, Lead & EPA Data',
    description:
      'Expert guides on PFAS, lead, water filters, EPA violations, and well water. Free, based on public-supplier data — not a test of your tap.',
  },
};

/** Full post cards for the index — keyed by slug for ordering below. */
const POST_BY_SLUG: Record<
  string,
  { title: string; excerpt: string; date: string; readTime: string; badge: string; badgeColor: string }
> = {
  'alkaline-hydrogen-oxygenated-water': {
    title: "Alkaline, Hydrogen, and Oxygenated Water: Why It's Mostly Marketing",
    excerpt:
      'Alkaline, hydrogen, and oxygenated water show up in grocery coolers and as faucet machines. Most of what you pay for is marketing, not a health upgrade.',
    date: 'December 17, 2026',
    readTime: '8 min read',
    badge: 'Education',
    badgeColor: '#0891b2',
  },
  'magnetic-salt-free-water-softeners': {
    title: 'Magnetic and Electronic "Salt-Free Water Softeners"',
    excerpt:
      'Clamp-on magnets and electronic descalers promise soft water without salt. They do not remove hardness. Here is how they differ from a real softener.',
    date: 'December 17, 2026',
    readTime: '8 min read',
    badge: 'Hardness',
    badgeColor: '#cbd5e1',
  },
  'structured-living-hexagonal-water': {
    title: 'Structured, Hexagonal, and "Living" Water',
    excerpt:
      'Structured, hexagonal, and living water claim to rearrange molecules for better hydration. Liquid water does not hold a structure like that.',
    date: 'December 17, 2026',
    readTime: '7 min read',
    badge: 'Science',
    badgeColor: '#8b5cf6',
  },
  'does-reverse-osmosis-strip-minerals-from-your-body': {
    title: 'Does Reverse Osmosis Strip Minerals From Your Body?',
    excerpt:
      'Sales pitches say RO water is dead water that leaches minerals from your body. Your minerals come from food, and the extra cartridge is usually an add-on sale.',
    date: 'December 17, 2026',
    readTime: '7 min read',
    badge: 'RO',
    badgeColor: '#06b6d4',
  },
  'door-to-door-electrolyzer-trick': {
    title: 'The Door-to-Door Electrolyzer Trick: Why Your Tap Water Turned Brown',
    excerpt:
      'A door-to-door demo turns tap water brown with metal rods. The sludge comes from the rods, not from contaminants in your glass.',
    date: 'December 17, 2026',
    readTime: '7 min read',
    badge: 'Safety',
    badgeColor: '#ef4444',
  },
  'why-boiling-water-doesnt-fix-every-water-problem': {
    title: "Why Boiling Water Doesn't Fix Every Water Problem",
    excerpt:
      'Boiling kills germs and is the right move during a boil-water advisory. It does not remove lead, nitrates, arsenic, PFAS, or hardness.',
    date: 'December 17, 2026',
    readTime: '7 min read',
    badge: 'Safety',
    badgeColor: '#ef4444',
  },
  'what-a-basic-carbon-pitcher-actually-removes': {
    title: "What a Basic Carbon Pitcher Actually Removes (And What It Doesn't)",
    excerpt:
      'A basic carbon pitcher is good for chlorine taste and odor. It is not a catch-all for lead, PFAS, arsenic, nitrates, or bacteria.',
    date: 'December 17, 2026',
    readTime: '7 min read',
    badge: 'Pitcher',
    badgeColor: '#06b6d4',
  },
  'drinking-water-alerts-november-2026': {
    title: 'Drinking Water Alerts (Nov 2026): Spartanburg SC, Watertown WI, Marshfield WI & What to Do',
    excerpt:
      'A calm weekly roundup of current drinking-water notices: Spartanburg, South Carolina, and Watertown and Marshfield, Wisconsin, and what actually helps at the tap.',
    date: 'November 21, 2026',
    readTime: '11 min read',
    badge: 'Safety',
    badgeColor: '#ef4444',
  },
  'san-antonio-water-quality': {
    title: 'San Antonio Water Quality: SAWS Hardness & PFAS',
    excerpt: 'San Antonio water quality from SAWS and EPA data: hardness, radium, and PFAS monitoring. Not a tap test — see the city report and PFAS guide.',
    date: 'May 27, 2026',
    readTime: '9 min read',
    badge: 'San Antonio',
    badgeColor: '#0891b2',
  },
  'pfas-in-san-antonio-water': {
    title: 'PFAS in San Antonio Water: 2026 EPA UCMR5 Data',
    excerpt: 'PFAS in San Antonio water: UCMR5 compounds for SAWS (TX0150018), how they compare with EPA limits, and NSF 58 filter options.',
    date: 'May 27, 2026',
    readTime: '8 min read',
    badge: 'PFAS',
    badgeColor: '#ef4444',
  },
  'is-new-york-city-tap-water-safe-2026': {
    title: 'New York City Tap Water Quality 2026',
    excerpt:
      'NYC has some of the best municipal source water in the country — but building pipes, lead, and PFAS still matter. Here is what the 2026 data shows for residents.',
    date: 'May 18, 2026',
    readTime: '9 min read',
    badge: 'NYC',
    badgeColor: '#0891b2',
  },
  'pfas-in-new-york-city-water': {
    title: 'PFAS in New York City Water — What Residents Need to Know',
    excerpt:
      'PFAS forever chemicals have been detected in NYC tap water. Here is what the 2026 EPA limits mean, how NYCDEP water compares, and which filters actually remove PFAS.',
    date: 'May 18, 2026',
    readTime: '8 min read',
    badge: 'PFAS',
    badgeColor: '#0891b2',
  },
  'reverse-osmosis-vs-distilled-water': {
    title: 'Distilled vs RO Water: Which Should You Drink? (2026)',
    excerpt:
      'Distilled vs reverse osmosis: RO for daily drinking; distillers for small-batch low TDS. NSF/ANSI 58 is a reduction standard — confirm listed claims.',
    date: 'May 18, 2026',
    readTime: '10 min read',
    badge: 'Purity',
    badgeColor: '#06b6d4',
  },
  'why-distilled-water-and-reverse-osmosis-are-best-for-high-purity': {
    title: 'Why Distilled Water and Reverse Osmosis Are the Two Best Systems for High Purity',
    excerpt:
      'For drinking water, “high purity” means removing dissolved salts, metals, and many organics — not just chlorine taste. Here is why distillation and RO sit at the top of the stack.',
    date: 'April 14, 2026',
    readTime: '10 min read',
    badge: 'Purity',
    badgeColor: '#06b6d4',
  },
  'arsenic-in-well-water-epa-limit-and-treatment': {
    title: 'Arsenic in Well Water: The EPA Limit and Treatment That Actually Works',
    excerpt:
      'Arsenic is a natural groundwater contaminant in many regions. Here is how to test, when 10 ppb matters, and what treatment options are common.',
    date: 'April 13, 2026',
    readTime: '8 min read',
    badge: 'Wells',
    badgeColor: '#a855f7',
  },
  'microplastics-in-drinking-water-what-we-know': {
    title: 'Microplastics in Drinking Water: What We Know (and What We Don’t)',
    excerpt:
      'Microplastics show up in environmental samples worldwide. Here is how they get into water, what research is still settling, and what filters may help.',
    date: 'April 12, 2026',
    readTime: '8 min read',
    badge: 'Science',
    badgeColor: '#8b5cf6',
  },
  'boil-water-advisory-what-to-do-and-how-long': {
    title: 'Boil Water Advisory: What to Do, What to Avoid, and How Long It Lasts',
    excerpt:
      'Microbiological outbreaks trigger boil notices. Here is the safe playbook — including why you should not rely on home RO during a boil advisory.',
    date: 'April 11, 2026',
    readTime: '6 min read',
    badge: 'Safety',
    badgeColor: '#ef4444',
  },
  'whole-house-water-filter-vs-under-sink-which-to-choose': {
    title: 'Whole-House Water Filter vs. Under-Sink: Which Should You Choose?',
    excerpt:
      'Point-of-entry systems treat everything entering the home; point-of-use treats drinking water. Here is how to decide without overspending.',
    date: 'April 10, 2026',
    readTime: '9 min read',
    badge: 'Guides',
    badgeColor: '#22c55e',
  },
  'refrigerator-water-filters-what-they-actually-remove': {
    title: 'Refrigerator Water Filters: What They Actually Remove',
    excerpt:
      'Fridge filters are convenient — but certification varies wildly. Here is how to read NSF claims and when you still need RO.',
    date: 'April 9, 2026',
    readTime: '7 min read',
    badge: 'Filters',
    badgeColor: '#06b6d4',
  },
  'how-to-test-your-tap-water-mail-in-labs-explained': {
    title: 'Water Testing Near Me: Certified Lab or Mail-In Kit',
    excerpt:
      'Water testing near you: EPA/state certified labs or a Tap Score mail-in kit. Filter-company free tests are often sales visits. We do not sell tests.',
    date: 'April 8, 2026',
    readTime: '9 min read',
    badge: 'Testing',
    badgeColor: '#2dd4bf',
  },
  'nitrate-in-well-water-infants-and-pregnancy': {
    title: 'Nitrate in Well Water: Why Infants and Pregnancy Need Extra Care',
    excerpt:
      'Nitrate is a common well-water issue. Here is how it causes methemoglobinemia, what the EPA limit means, and why RO is often the fix.',
    date: 'April 7, 2026',
    readTime: '8 min read',
    badge: 'Wells',
    badgeColor: '#a855f7',
  },
  'chromium-6-in-drinking-water-should-you-worry': {
    title: 'Chromium-6 in Drinking Water: Should You Worry?',
    excerpt:
      'Chromium-6 gets headlines. Here is how it differs from chromium-3, what EPA regulates, and how to interpret results.',
    date: 'April 6, 2026',
    readTime: '7 min read',
    badge: 'Contaminants',
    badgeColor: '#eab308',
  },
  'bottled-water-vs-tap-water-cost-safety-and-pfas': {
    title: 'Bottled Water vs. Tap Water: Cost, Safety, and PFAS Reality',
    excerpt:
      'Bottled water is not automatically “purer.” Here is how regulation compares, what PFAS studies found, and when filtering tap water wins.',
    date: 'April 5, 2026',
    readTime: '8 min read',
    badge: 'Lifestyle',
    badgeColor: '#38bdf8',
  },
  'hard-water-explained-scale-softeners-and-your-taps': {
    title: 'What Is Hard Water? Scale, Softeners & Your Taps',
    excerpt:
      'Hard water is calcium and magnesium — not a health hazard. How to read hardness, when a softener helps, and when drinking-water RO is separate.',
    date: 'April 4, 2026',
    readTime: '8 min read',
    badge: 'Home',
    badgeColor: '#cbd5e1',
  },
  'disinfection-byproducts-tthm-haa5-explained': {
    title: 'Disinfection Byproducts (TTHM & HAA5): What They Are and How to Reduce Them',
    excerpt:
      'Disinfecting water creates byproducts like TTHM and HAA5. Here is what the acronyms mean, how EPA regulates them, and practical ways to lower exposure at home.',
    date: 'April 3, 2026',
    readTime: '7 min read',
    badge: 'Health',
    badgeColor: '#f59e0b',
  },
  'private-well-water-testing-101': {
    title: 'Private Well Water Testing 101: What to Order and How Often',
    excerpt:
      'Wells are not covered by EPA drinking water rules the same way city water is. Here is a sensible testing schedule, which labs to use, and what results mean for treatment.',
    date: 'April 2, 2026',
    readTime: '10 min read',
    badge: 'Wells',
    badgeColor: '#a855f7',
  },
  'chloramine-vs-chlorine-in-tap-water': {
    title: 'Chloramine vs. Chlorine in Tap Water: What It Means for Filters',
    excerpt:
      'Many cities switched to chloramine for longer-lasting disinfection. That changes taste, byproduct chemistry, and which filters work best — here is the practical breakdown.',
    date: 'April 1, 2026',
    readTime: '8 min read',
    badge: 'Treatment',
    badgeColor: '#0ea5e9',
  },
  'how-to-read-your-consumer-confidence-report': {
    title: 'How to Read Your Consumer Confidence Report (CCR)',
    excerpt:
      'Every public water system sends an annual water quality report. Here is how to find yours, what the tables mean, and which lines actually matter for your health.',
    date: 'March 31, 2026',
    readTime: '9 min read',
    badge: 'Guides',
    badgeColor: '#22c55e',
  },
  'what-does-epa-water-violation-mean': {
    title: 'What Does an EPA Water Violation Actually Mean for Your Health?',
    excerpt: "Your public water system sent a notice. Or you found a violation on EPA's database. Here's exactly what it means, what the risk is, and what to do.",
    date: 'March 30, 2026',
    readTime: '7 min read',
    badge: 'EPA',
    badgeColor: '#7c3aed',
  },
  'best-water-filter-for-lead-removal': {
    title: COMMERCIAL_GUIDES['best-water-filter-for-lead-removal'].title,
    excerpt: COMMERCIAL_GUIDES['best-water-filter-for-lead-removal'].excerpt,
    date: 'November 11, 2026',
    readTime: '6 min read',
    badge: 'Lead',
    badgeColor: '#d97706',
  },
  'is-pfas-in-my-tap-water': {
    title: 'Is PFAS in My Tap Water? What the EPA Data Actually Shows',
    excerpt:
      'PFAS "forever chemicals" have been found in 45% of US tap water. Here\'s how to find out if your water is affected — and what to do about it.',
    date: 'March 28, 2026',
    readTime: '8 min read',
    badge: 'PFAS',
    badgeColor: '#0891b2',
  },
  'what-water-filter-removes-pfas': {
    title: 'Does Reverse Osmosis Remove PFAS? What Filter Actually Works',
    excerpt: 'Does reverse osmosis remove PFAS? Yes — RO systems certified for PFOA/PFOS reduction (NSF/ANSI 53 or 58) reduce PFAS. Check the listing.',
    date: 'April 22, 2026',
    readTime: '9 min read',
    badge: 'PFAS',
    badgeColor: '#0891b2',
  },
  'radon-in-drinking-water': {
    title: 'Radon in Drinking Water: Risk, Testing, and Treatment for Well Water Users',
    excerpt: 'Radon dissolves into groundwater and can off-gas in your home. Here is who is at risk, how to test, and which treatment actually works.',
    date: 'April 21, 2026',
    readTime: '8 min read',
    badge: 'Wells',
    badgeColor: '#a855f7',
  },
  'water-testing-annapolis-anne-arundel-chestertown-md': {
    title: 'Water Testing in Annapolis, Anne Arundel & Chestertown',
    excerpt:
      'How to get water tested in Annapolis, Anne Arundel County, and Chestertown, MD: city vs well, MDE labs, and mail-in kits. We do not sell tests.',
    date: 'December 4, 2026',
    readTime: '11 min read',
    badge: 'Testing',
    badgeColor: '#2dd4bf',
  },
  'waterdrop-g3p600-vs-aquasana-smartflow': {
    title: 'Aquasana vs Waterdrop: 2026 Comparison & Verdict',
    excerpt: 'Aquasana vs Waterdrop: G3P600 is the current under-sink RO buy. SmartFlow listings were unavailable. Compare flow, NSF/ANSI 58 claims, and who each filter fits.',
    date: 'June 1, 2026',
    readTime: '8 min read',
    badge: 'Comparison',
    badgeColor: '#7c3aed',
  },
  'waterdrop-k19s-vs-aquatru-classic': {
    title: 'Waterdrop K19-S vs AquaTru Classic: Which Countertop RO Should You Buy?',
    excerpt: 'K19-S is discontinued. AquaTru Classic is the current plug-in countertop RO — certifications, tank size, and long-term filter costs compared.',
    date: 'June 1, 2026',
    readTime: '7 min read',
    badge: 'Comparison',
    badgeColor: '#0891b2',
  },
  'best-water-filter-gaithersburg-md': {
    title: 'Best Water Filter for Gaithersburg, MD (WSSC Water) — 2026 Guide',
    excerpt: 'WSSC water has PFAS detected, Potomac River DBPs, and lead risk in older homes. Here\'s what EPA data shows and the exact filter for Gaithersburg residents.',
    date: 'June 1, 2026',
    readTime: '7 min read',
    badge: 'Local',
    badgeColor: '#059669',
  },
  'best-countertop-water-filter': {
    title: COMMERCIAL_GUIDES['best-countertop-water-filter'].title,
    excerpt: COMMERCIAL_GUIDES['best-countertop-water-filter'].excerpt,
    date: 'November 11, 2026',
    readTime: '6 min read',
    badge: 'Filters',
    badgeColor: '#06b6d4',
  },
  'best-whole-house-water-filter': {
    title: 'Best Whole-House Water Filters 2026: PFAS, Chlorine & Hard Water',
    excerpt: 'Protect every tap, shower, and appliance. The top whole-house systems ranked by NSF certifications, contaminant removal, and long-term cost.',
    date: 'June 1, 2026',
    readTime: '10 min read',
    badge: 'Home',
    badgeColor: '#7c3aed',
  },
  'best-under-sink-water-filter': {
    title: 'Best Under-Sink Water Filters 2026: What Actually Works',
    excerpt: 'From budget carbon filters to reverse osmosis — here\'s which under-sink filter you actually need based on what\'s in your water and which certifications matter.',
    date: 'June 1, 2026',
    readTime: '10 min read',
    badge: 'Filters',
    badgeColor: '#0891b2',
  },
  'best-shower-filter-2026': {
    title: 'Best Shower Filter 2026: Chlorine, Chloramine, and Hard Water',
    excerpt:
      'Do shower filters work? An honest 2026 guide to KDF, vitamin C, NSF 177, and what shower filters cannot remove — including lead, PFAS, and hardness.',
    date: 'November 19, 2026',
    readTime: '9 min read',
    badge: 'Filters',
    badgeColor: '#a78bfa',
  },
  'best-water-filter-pitcher-2025': {
    title: 'Best Water Filter Pitchers 2026: Lead & PFAS Claims Compared',
    excerpt: 'Best water filter pitchers of 2026 — lead and PFAS claims compared. Compare documented claims — not just taste.',
    date: 'April 20, 2026',
    readTime: '9 min read',
    badge: 'Filters',
    badgeColor: '#06b6d4',
  },
  'best-water-filter-hard-water': {
    title: COMMERCIAL_GUIDES['best-water-filter-hard-water'].title,
    excerpt: COMMERCIAL_GUIDES['best-water-filter-hard-water'].excerpt,
    date: 'November 11, 2026',
    readTime: '6 min read',
    badge: 'Home',
    badgeColor: '#cbd5e1',
  },
  'top-10-cities-hardest-tap-water': {
    title: 'Top 10 US Cities With the Hardest Tap Water (and What to Do About It)',
    excerpt:
      'Hard water follows geology — limestone aquifers, desert rivers, and mineral-rich groundwater. Here are ten major metros where scale is the norm, with EPA-backed city links.',
    date: 'May 9, 2026',
    readTime: '9 min read',
    badge: 'Home',
    badgeColor: '#cbd5e1',
  },
  'lead-in-tap-water-signs-and-symptoms': {
    title: 'Lead in Tap Water: Signs, Symptoms, and How to Know If Your Home Is at Risk',
    excerpt: 'Lead has an EPA health goal of zero. Here is how it gets into tap water, what symptoms look like, and how to find out if your home is affected.',
    date: 'April 19, 2026',
    readTime: '9 min read',
    badge: 'Lead',
    badgeColor: '#d97706',
  },
  'reverse-osmosis-pros-and-cons': {
    title: "Reverse Osmosis: Pros, Cons & Whether It's Worth It (2026)",
    excerpt: 'RO removes nearly everything — including things you might want to keep. Here\'s an honest breakdown before you buy.',
    date: 'April 18, 2026',
    readTime: '9 min read',
    badge: 'Guides',
    badgeColor: '#22c55e',
  },
  'fluoride-in-tap-water-safe-or-not': {
    title: 'Fluoride in Tap Water: Is It Safe? What the Latest Research Shows',
    excerpt: 'Fluoride is added to most US public water. Here is what the science actually says about safety, optimal levels, and when filtering makes sense.',
    date: 'April 17, 2026',
    readTime: '8 min read',
    badge: 'Health',
    badgeColor: '#f59e0b',
  },
  'why-does-tap-water-taste-bad': {
    title: 'Why Does My Tap Water Taste Bad? The 7 Most Common Causes',
    excerpt: 'Bad-tasting tap water is usually caused by chlorine, chloramine, sulfur, or old pipes. Here is how to diagnose your specific issue.',
    date: 'April 16, 2026',
    readTime: '7 min read',
    badge: 'Home',
    badgeColor: '#cbd5e1',
  },
  'is-tap-water-safe-to-drink': {
    title: 'Tap Water Quality: The Honest Answer by City and Water Source',
    excerpt: 'Most US public systems meet EPA limits — but "generally" hides a lot. Here is what the data shows and how to check your specific supply.',
    date: 'April 15, 2026',
    readTime: '8 min read',
    badge: 'Safety',
    badgeColor: '#ef4444',
  },
  'tap-water-safety-during-pregnancy': {
    title: 'Tap Water During Pregnancy What OBs and the EPA Say',
    excerpt: 'Pregnant women face higher risk from lead, nitrates, PFAS, and disinfection byproducts in tap water. Here is what to filter and what to skip.',
    date: 'April 18, 2026',
    readTime: '8 min read',
    badge: 'Pregnancy',
    badgeColor: '#8b5cf6',
  },
  'best-ro-system-for-pfas-removal': {
    title: 'Does Reverse Osmosis Remove PFAS? Certified RO Systems (2026)',
    excerpt: 'Does reverse osmosis remove PFAS? Yes — RO systems certified for PFOA/PFOS reduction (NSF/ANSI 53 or 58) reduce PFAS. Check the listing.',
    date: 'April 19, 2026',
    readTime: '9 min read',
    badge: 'Filters',
    badgeColor: '#0891b2',
  },
  'moving-to-new-city-water-quality-check': {
    title: 'Moving to a New City? Check the Water Quality First',
    excerpt: 'Water quality varies dramatically by city and ZIP code. Here is how to check before you sign a lease or close on a home.',
    date: 'April 20, 2026',
    readTime: '6 min read',
    badge: 'Moving',
    badgeColor: '#f59e0b',
  },
  'what-is-ppm-ppb-ppt-water-quality': {
    title: 'PPM, PPB, PPT: What Those Numbers on Your Water Report Actually Mean',
    excerpt: "Your water report says lead is 12 ppb or PFAS is 6 ppt. Here's a plain-English guide with real-world examples — including why 15 ppb of lead is like 15 drops in a swimming pool.",
    date: 'May 6, 2026',
    readTime: '6 min read',
    badge: 'Education',
    badgeColor: '#0891b2',
  },
};

/**
 * Index order: highest-intent / headline topics first (PFAS, lead, safety, EPA),
 * then filters & testing, contaminants & health, wells, then broader home / purity guides.
 */
const BLOG_INDEX_ORDER = [
  'alkaline-hydrogen-oxygenated-water',
  'magnetic-salt-free-water-softeners',
  'structured-living-hexagonal-water',
  'does-reverse-osmosis-strip-minerals-from-your-body',
  'door-to-door-electrolyzer-trick',
  'why-boiling-water-doesnt-fix-every-water-problem',
  'what-a-basic-carbon-pitcher-actually-removes',
  'drinking-water-alerts-november-2026',
  'san-antonio-water-quality',
  'pfas-in-san-antonio-water',
  'is-new-york-city-tap-water-safe-2026',
  'pfas-in-new-york-city-water',
  'is-pfas-in-my-tap-water',
  'what-water-filter-removes-pfas',
  'waterdrop-g3p600-vs-aquasana-smartflow',
  'waterdrop-k19s-vs-aquatru-classic',
  'best-water-filter-gaithersburg-md',
  'best-under-sink-water-filter',
  'best-countertop-water-filter',
  'best-whole-house-water-filter',
  'best-shower-filter-2026',
  'best-ro-system-for-pfas-removal',
  'best-water-filter-for-lead-removal',
  'lead-in-tap-water-signs-and-symptoms',
  'tap-water-safety-during-pregnancy',
  'is-tap-water-safe-to-drink',
  'moving-to-new-city-water-quality-check',
  'what-does-epa-water-violation-mean',
  'boil-water-advisory-what-to-do-and-how-long',
  'how-to-read-your-consumer-confidence-report',
  'how-to-test-your-tap-water-mail-in-labs-explained',
  'water-testing-annapolis-anne-arundel-chestertown-md',
  'bottled-water-vs-tap-water-cost-safety-and-pfas',
  'best-water-filter-pitcher-2025',
  'best-water-filter-hard-water',
  'top-10-cities-hardest-tap-water',
  'reverse-osmosis-vs-distilled-water',
  'reverse-osmosis-pros-and-cons',
  'refrigerator-water-filters-what-they-actually-remove',
  'whole-house-water-filter-vs-under-sink-which-to-choose',
  'chromium-6-in-drinking-water-should-you-worry',
  'microplastics-in-drinking-water-what-we-know',
  'fluoride-in-tap-water-safe-or-not',
  'disinfection-byproducts-tthm-haa5-explained',
  'chloramine-vs-chlorine-in-tap-water',
  'why-does-tap-water-taste-bad',
  'private-well-water-testing-101',
  'arsenic-in-well-water-epa-limit-and-treatment',
  'nitrate-in-well-water-infants-and-pregnancy',
  'radon-in-drinking-water',
  'hard-water-explained-scale-softeners-and-your-taps',
  'why-distilled-water-and-reverse-osmosis-are-best-for-high-purity',
  'what-is-ppm-ppb-ppt-water-quality',
] as const;

const POSTS = BLOG_INDEX_ORDER.map(slug => {
  const meta = POST_BY_SLUG[slug];
  if (!meta) throw new Error(`Blog index: missing slug "${slug}" in POST_BY_SLUG`);
  const modified = BLOG_POST_DATE_MODIFIED[slug];
  return { slug, ...meta, date: modified ? blogUpdatedDisplay(modified) : meta.date };
});

// Category groupings for the blog index
const CATEGORIES: { label: string; icon: string; slugs: string[] }[] = [
  {
    label: 'PFAS & Forever Chemicals',
    icon: '☣️',
    slugs: ['pfas-in-new-york-city-water', 'is-pfas-in-my-tap-water', 'what-water-filter-removes-pfas', 'best-ro-system-for-pfas-removal'],
  },
  {
    label: 'Lead & Heavy Metals',
    icon: '⚠️',
    slugs: ['best-water-filter-for-lead-removal', 'lead-in-tap-water-signs-and-symptoms'],
  },
  {
    label: 'Myths and marketing',
    icon: '💡',
    slugs: [
      'alkaline-hydrogen-oxygenated-water',
      'magnetic-salt-free-water-softeners',
      'structured-living-hexagonal-water',
      'does-reverse-osmosis-strip-minerals-from-your-body',
      'door-to-door-electrolyzer-trick',
      'why-boiling-water-doesnt-fix-every-water-problem',
      'what-a-basic-carbon-pitcher-actually-removes',
    ],
  },
  {
    label: 'Safety & Health',
    icon: '🏥',
    slugs: ['drinking-water-alerts-november-2026', 'is-new-york-city-tap-water-safe-2026', 'tap-water-safety-during-pregnancy', 'is-tap-water-safe-to-drink', 'boil-water-advisory-what-to-do-and-how-long', 'fluoride-in-tap-water-safe-or-not', 'microplastics-in-drinking-water-what-we-know'],
  },
  {
    label: 'Filter Guides',
    icon: '🔬',
    slugs: [
      'best-water-filter-pitcher-2025',
      'best-shower-filter-2026',
      'best-water-filter-hard-water',
      'top-10-cities-hardest-tap-water',
      'reverse-osmosis-vs-distilled-water',
      'reverse-osmosis-pros-and-cons',
      'refrigerator-water-filters-what-they-actually-remove',
      'whole-house-water-filter-vs-under-sink-which-to-choose',
    ],
  },
  {
    label: 'Testing & EPA Data',
    icon: '📋',
    slugs: ['how-to-test-your-tap-water-mail-in-labs-explained', 'water-testing-annapolis-anne-arundel-chestertown-md', 'how-to-read-your-consumer-confidence-report', 'what-does-epa-water-violation-mean', 'moving-to-new-city-water-quality-check', 'what-is-ppm-ppb-ppt-water-quality'],
  },
  {
    label: 'Contaminants Explained',
    icon: '🧪',
    slugs: ['chromium-6-in-drinking-water-should-you-worry', 'disinfection-byproducts-tthm-haa5-explained', 'chloramine-vs-chlorine-in-tap-water', 'bottled-water-vs-tap-water-cost-safety-and-pfas', 'why-does-tap-water-taste-bad', 'hard-water-explained-scale-softeners-and-your-taps', 'reverse-osmosis-vs-distilled-water', 'why-distilled-water-and-reverse-osmosis-are-best-for-high-purity'],
  },
  {
    label: 'Well Water',
    icon: '🌿',
    slugs: ['private-well-water-testing-101', 'arsenic-in-well-water-epa-limit-and-treatment', 'nitrate-in-well-water-infants-and-pregnancy', 'radon-in-drinking-water'],
  },
];

const FEATURED_SLUGS = ['drinking-water-alerts-november-2026', 'is-pfas-in-my-tap-water', 'best-water-filter-for-lead-removal', 'tap-water-safety-during-pregnancy'];

export default function BlogIndex() {
  const featuredPosts = FEATURED_SLUGS.map(s => POSTS.find(p => p.slug === s)!).filter(Boolean);
  const postBySlug = Object.fromEntries(POSTS.map(p => [p.slug, p]));

  return (
    <div style={{ minHeight: '100vh', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        .learn-hero {
          position: relative;
          width: 100%;
          height: 250px;
          overflow: hidden;
        }
        @media (min-width: 768px) {
          .learn-hero {
            height: 350px;
          }
        }
        .learn-intro-section {
          overflow: hidden;
        }
        .learn-intro-accent {
          display: block;
          width: 100%;
          max-width: 400px;
          height: auto;
          border-radius: 12px;
          margin: 0 0 16px;
          object-fit: cover;
        }
        @media (min-width: 768px) {
          .learn-intro-accent {
            float: right;
            width: 400px;
            max-width: 400px;
            margin: 0 0 16px 24px;
          }
        }
      `}</style>

      <SiteHeader variant="inner" showCta />

      <section className="learn-hero" aria-label="Learn about your water">
        <Image
          src={LEARN_HERO_IMAGE}
          alt={LEARN_HERO_ALT}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
          }}
          aria-hidden
        />
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            height: '100%',
            maxWidth: 860,
            margin: '0 auto',
            padding: '0 24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(26px, 5vw, 38px)',
              fontWeight: 900,
              color: '#f1f5f9',
              lineHeight: 1.15,
              margin: '0 0 12px',
              textShadow: '0 2px 12px rgba(0,0,0,0.4)',
            }}
          >
            Learn About Your Water
          </h1>
          <p
            style={{
              fontSize: 'clamp(15px, 2.5vw, 18px)',
              color: '#e2e8f0',
              lineHeight: 1.55,
              margin: 0,
              maxWidth: 620,
              textShadow: '0 1px 8px rgba(0,0,0,0.35)',
            }}
          >
            Expert guides, water safety tips, and everything you need to know about what&apos;s in your drinking water
          </p>
        </div>
      </section>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '48px 24px 80px' }}>
        <div className="learn-intro-section" style={{ marginBottom: 72 }}>
          <Image
            src={LEARN_HERO_IMAGE}
            alt={LEARN_HERO_ALT}
            width={400}
            height={267}
            className="learn-intro-accent"
            style={{ objectFit: 'cover' }}
          />
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 10 }}>WATER QUALITY GUIDES</div>
          <p style={{ fontSize: 16, color: '#cbd5e1', margin: '0 0 20px', lineHeight: 1.8 }}>
            Browse expert articles on tap water quality, PFAS, lead, and EPA violations — backed by the only free tool that combines 5 EPA databases.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <a
                key={cat.label}
                href={`#cat-${cat.label.replace(/\s+/g, '_')}`}
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: 6,
                  background: 'rgba(8,145,178,0.1)',
                  border: '1px solid rgba(8,145,178,0.25)',
                  color: '#38bdf8',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {cat.icon} {cat.label}
              </a>
            ))}
          </div>
        </div>

                {/* Featured posts */}
        <div style={{ marginBottom: 96 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#0891b2', letterSpacing: 2, marginBottom: 16 }}>FEATURED</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            {featuredPosts.map(post => (
              <Link prefetch key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
                <div style={{ height: '100%', padding: '22px 22px 20px', background: 'linear-gradient(165deg,rgba(8,145,178,0.12),rgba(7,24,40,0.95))', border: '1px solid rgba(8,145,178,0.3)', borderTop: `3px solid ${post.badgeColor}`, borderRadius: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: 1.5, padding: '2px 8px', borderRadius: 4, background: post.badgeColor + '22', color: post.badgeColor, border: `1px solid ${post.badgeColor}44` }}>{post.badge}</span>
                    <span style={{ fontSize: 13, color: '#a8b4c4' }}>{post.readTime}</span>
                  </div>
                  <h2 style={{ fontSize: 17, fontWeight: 800, color: '#f1f5f9', margin: 0, lineHeight: 1.3, flex: 1 }}>{post.title}</h2>
                  <p style={{ fontSize: 13, color: '#cbd5e1', margin: 0, lineHeight: 1.6 }}>{post.excerpt}</p>
                  <span style={{ fontSize: 13, fontWeight: 700, color: post.badgeColor }}>Read more →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Category sections */}
        {CATEGORIES.map(cat => {
          const catPosts = cat.slugs.map(s => postBySlug[s]).filter(Boolean);
          if (!catPosts.length) return null;
          return (
            <div key={cat.label} id={`cat-${cat.label.replace(/\s+/g,'_')}`} style={{ marginBottom: 44 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #0f2336' }}>
                <span style={{ fontSize: 18 }}>{cat.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: '#e2e8f0', letterSpacing: 0.3 }}>{cat.label}</span>
                <span style={{ fontSize: 13, color: '#94a3b8', marginLeft: 4 }}>{catPosts.length} articles</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {catPosts.map(post => (
                  <Link prefetch key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 16px', background: 'rgba(7,24,40,0.7)', border: '1px solid #0f2336', borderRadius: 10, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: 1, padding: '2px 7px', borderRadius: 3, background: post.badgeColor + '18', color: post.badgeColor, border: `1px solid ${post.badgeColor}33` }}>{post.badge}</span>
                          <span style={{ fontSize: 13, color: '#94a3b8' }}>{post.readTime}</span>
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', lineHeight: 1.3 }}>{post.title}</div>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', flexShrink: 0 }}>Read →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}

        {/* CTA */}
        <div style={{ marginTop: 96, padding: '28px', background: 'linear-gradient(135deg,#071828,#040d14)', border: '1px solid #0f2d40', borderRadius: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Check your specific water</div>
          <p style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 20, lineHeight: 1.6 }}>Enter your ZIP code to get the full EPA report for your exact water system.</p>
          <Link prefetch href="/" style={{ display: 'inline-block', padding: '12px 28px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', borderRadius: 10, color: '#fff', fontSize: 15, fontWeight: 700, textDecoration: 'none' }}>
            Check My Water Free →
          </Link>
        </div>

        <SiteTrustedFilterPicks marginTop={96} />
      </div>
    </div>
  );
}
