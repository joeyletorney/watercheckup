import { amazonDpUrl } from '@/lib/amazon-affiliate';
import {
  appendWaterdropRef,
  clearlyFilteredAmazonUrl,
  WATERDROP_G3P600_URL,
} from '@/lib/waterdrop-buy';
import type { Issue, IssueLink } from '@/lib/newsletter-weekly';
import { tapScoreUrl } from '@/lib/simplelab-links';

const TAP_SCORE_CITY_URL = tapScoreUrl('https://mytapscore.com/collections/city-water-tests');
const TAP_SCORE_WELL_URL = tapScoreUrl('https://mytapscore.com/collections/well-water-tests');

const LETTER_SIGNOFF = `Thanks for being here.

Joe Letorney
WaterCheckup
30 years in water treatment`;

const ZIP_CTA: IssueLink = { label: 'Check your ZIP code', url: 'https://watercheckup.com' };

function letter(issue: Omit<Issue, 'action' | 'products' | 'signoff' | 'zipCta'>): Issue {
  return {
    ...issue,
    action: 'Check your ZIP code',
    products: [],
    signoff: LETTER_SIGNOFF,
    zipCta: ZIP_CTA,
  };
}

const WATERDROP_FRIDGE_FILTERS_URL = appendWaterdropRef(
  'https://www.waterdropfilter.com/collections/refrigerator-filters'
);
const WATERDROP_WHF3T_URL = appendWaterdropRef(
  'https://www.waterdropfilter.com/products/whole-house-water-filter-for-tap-water-wd-whf3t-pg'
);

const GOVEE_LEAK_DETECTOR_URL = amazonDpUrl('B07J9HZ5VN');
const AQUATRU_SHOWER_URL = amazonDpUrl('B0FLHFTGYD');
const AQUABLISS_SF100_URL = amazonDpUrl('B01MUBU0YC');
const CHESOON_THERMOMETER_URL = amazonDpUrl('B0B6N8CVB4');
const HONEFOREST_TDS_URL = amazonDpUrl('B07CWDVJY9');
const AQUATRU_CLASSIC_URL = amazonDpUrl('B0F2GRXV71');
const AQUASANA_CLARYUM_URL = amazonDpUrl('B0FN9Y9JSP');
const ZEROWATER_PITCHER_URL = amazonDpUrl('B0DWTTYTQN');
const AQUATABS_URL = amazonDpUrl('B09B8TT2V6');

/** #1 — Monday 2026-12-14 */
export const ISSUE_FRIDGE_FILTER = letter({
  subject: 'That filter in your fridge? Check the date',
  headline: 'The oldest thing you drink from',
  preview: "It's probably older than you think, and it's the easiest 5-minute fix of the year.",
  intro: `Hi,

Quick question: when did you last change the filter in your fridge?

If you had to think about it, it's overdue. Most fridge filters are meant to be swapped about every six months, and plenty of people go a year or two. Pitcher filters are usually about two months. Under-sink filters vary, so check the label.

Here's why I care. A carbon filter works like a sponge for chlorine, lead, and other things you don't want in a glass. Once it's full, it stops catching them. And a wet filter sitting in a fridge line for a year or more is a place bacteria can settle in. In most homes that's not dangerous, but why drink from it?

**One takeaway:** pick one day this week (New Year's weekend works) and change every filter in the house at once. Write the date on the new one with a marker. You're set for the year.

Not sure which one fits? Look up the model number inside your fridge and match it exactly. Don't guess, because some look-alike filters aren't certified.

Before you buy anything, check your ZIP code at [watercheckup.com](https://watercheckup.com). It's free, and it shows what's in your public water supply, so you know what your filter is actually working against.`,
  sections: [
    {
      color: '#0891b2',
      title: 'Find your fridge filter',
      body: `Waterdrop advertises a compatibility guarantee on its fridge filters, and a replacement-filter subscription with up to 10% off each delivery and free shipping (per Waterdrop's product page). Confirm the terms at checkout.`,
      buttons: [
        { label: 'Find your fridge filter at Waterdrop (match by brand or model)', url: WATERDROP_FRIDGE_FILTERS_URL },
        { label: 'Our fridge-filter guide: what they actually remove', url: 'https://watercheckup.com/blog/refrigerator-water-filters-what-they-actually-remove' },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Waterdrop link above, at no extra cost to you. Offers change. Always confirm the live price and the exact filter model for your fridge on the product page before you order.',
});

/** #2 — Monday 2026-12-21 */
export const ISSUE_FROZEN_PIPES = letter({
  subject: 'The 20°F night that floods basements',
  headline: 'Frozen pipes: the plan before the cold snap',
  preview: 'One cheap sensor and one faucet trick can save you a very bad morning.',
  intro: `Hi,

Picture this: it's 6 a.m., the temperature dropped overnight, and you turn on the kitchen faucet. Nothing. A frozen pipe is already a problem. The bigger one is that it can crack, and the water comes pouring out hours later when it thaws.

Pipes freeze mostly where cold air reaches them: outside walls, crawl spaces, garages, and under sinks.

**One takeaway:** on a night forecast to hit the low 20s or colder, do three things.
1. Open the cabinet doors under kitchen and bathroom sinks that sit on outside walls.
2. Let the faucet farthest from your main shutoff drip, a thin stream, cold side. Moving water is harder to freeze.
3. Know where your main shutoff valve is, and make sure everyone in the house does too.

And if a pipe does freeze, repair, or thaw, here's a water-quality tip people miss. Once water is flowing again, run the cold tap for a few minutes before you drink it. Plumbing work and pressure changes can stir up sediment and rust, and in older homes they can loosen bits of lead scale.

If you only do one more thing, put a leak sensor where a burst would hurt most: next to the water heater, under the kitchen sink, behind the washer. It texts you before the ceiling does.

Check your ZIP code at [watercheckup.com](https://watercheckup.com) to see if your area has lead concerns before you flush and drink.`,
  sections: [
    {
      color: '#ea580c',
      title: 'Govee WiFi Water Leak Detector',
      body: `A three-sensor kit covers the heater, sink, and washer. (It needs 2.4 GHz Wi-Fi at the gateway, so check your router.) No sale to promote — just my honest pick. Confirm the live price on Amazon.

Hit reply with your ZIP code and "PIPES", and I'll take a look at what your water supply reports and tell you if I'd flush differently.`,
      buttons: [
        { label: 'Govee WiFi Water Leak Detector, 3-pack with gateway (Amazon)', url: GOVEE_LEAK_DETECTOR_URL },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Amazon link above, at no extra cost to you. Prices change. Always confirm the live price and exact model on the product page before you order.',
});

/** #3 — Monday 2026-12-28 */
export const ISSUE_WINTER_SHOWER = letter({
  subject: 'Why your skin itches every January',
  headline: 'Winter skin, hot showers, and what\'s in the water',
  preview: "It's not just dry air. Your shower might be part of it.",
  intro: `Hi,

Every January I hear the same thing: "My skin is dry, my scalp itches, my hair feels like straw. I bought a new lotion."

Dry indoor heat is the main culprit. But hot showers make it worse, and your shower water carries a disinfectant (chlorine or chloramine) that can strip oils and leave skin tight. Hot water also lets you breathe in more of it as steam.

Here's the honest version of what a shower filter can and can't do. It can cut chlorine and sometimes chloramine, so the water feels softer on skin and hair. It will not fix dry air, and it will not soften hard water. Those are different problems.

**One takeaway:** find out which disinfectant your water supply uses. It's on your annual water quality report, and it decides which filter makes sense. KDF-style media is built for chlorine. Vitamin C media and catalytic carbon are the ones that handle chloramine better.

Also, turn the water down a notch and keep showers shorter. Free, and it works.

Check your ZIP code at [watercheckup.com](https://watercheckup.com) to see what's in your supply, and read our shower-filter guide before you buy.`,
  sections: [
    {
      color: '#7c3aed',
      title: 'Pick if your water uses chloramine or you want the better filter',
      body: 'AquaTru Shower. Fits standard 1/2" shower arms, cartridge about every 90 days per the maker. Confirm the live price on Amazon.',
      buttons: [
        { label: 'AquaTru Shower (Amazon)', url: AQUATRU_SHOWER_URL },
        { label: 'Best shower filters 2026: chlorine vs chloramine', url: 'https://watercheckup.com/blog/best-shower-filter-2026' },
      ],
    },
    {
      color: '#0891b2',
      title: 'Budget pick for plain chlorine',
      body: "Aquabliss SF100. Simple, cheap, and one of the most-reviewed on Amazon. It's not a chloramine specialist, so check your report first. Confirm the live price on Amazon.",
      buttons: [
        { label: 'Aquabliss SF100 (Amazon)', url: AQUABLISS_SF100_URL },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Amazon links above, at no extra cost to you. Prices change. Always confirm the live price and exact model on the product page before you order.',
});

/** #4 — Monday 2027-01-04 */
export const ISSUE_WATER_HEATER = letter({
  subject: 'Is your water heater set to "bacteria"?',
  headline: 'The temperature bacteria love, and how to avoid it',
  preview: 'Most people have never checked. It takes 30 seconds and a thermometer.',
  intro: `Hi,

There's a bacteria called Legionella that grows in warm water, and the sweet spot is roughly 77 to 113°F. Right where a water heater set too low, or a long-unused hot line, can end up.

The risk comes from breathing in tiny droplets, like shower mist, not from drinking it. For most healthy people it's rare. It matters more for people over 50, smokers, anyone with lung disease, and anyone with a weakened immune system.

Now the other side. CDC says water at 130 to 140°F can kill Legionella, but anything over 120°F raises the burn risk, especially for kids and older adults. That's why plumbers use a mixing valve at the tap.

**One takeaway:** check what your heater is actually delivering. Run the hot tap until it's as hot as it gets, hold a thermometer in the stream, and write the number down. If it's well under 120°F, that's worth a conversation with a plumber. Don't just crank it up to 140 without a mixing valve if there are kids or elderly folks in the house.

Also: if the house sat empty for a week or more, run each hot tap for a few minutes before you shower.

I'm not here to scare you. It's a quick check most people never do.

Check your ZIP code at [watercheckup.com](https://watercheckup.com) to see what your public water supply is doing on disinfection.`,
  sections: [
    {
      color: '#dc2626',
      title: 'Chesoon digital water-temperature thermometer',
      body: `Water-powered, reads 41–185°F; it goes between the shower arm and hose, or between the faucet and shower hose, so you can read the actual shower temperature. No sale to promote. It's the cheapest 30-second safety check I know. Confirm the live price on Amazon.

Reply with your water heater's age and your ZIP code and I'll tell you what I'd check first.`,
      buttons: [
        { label: 'Chesoon digital water-temperature thermometer (Amazon)', url: CHESOON_THERMOMETER_URL },
        { label: 'CDC: Preventing waterborne germs at home', url: 'https://www.cdc.gov/drinking-water/prevention/preventing-waterborne-germs-at-home.html' },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Amazon link above, at no extra cost to you. This is general information, not medical or plumbing advice. Talk to a licensed plumber before changing your water heater setting. Prices change; confirm on the product page.',
});

/** #5 — Monday 2027-01-11 */
export const ISSUE_COFFEE_TDS = letter({
  subject: 'Your $400 coffee maker has a $12 problem',
  headline: 'Why your coffee tastes flat (or bitter), and the number that explains it',
  preview: "The water is 98% of your cup. Here's how to find out if yours is helping or hurting.",
  intro: `Hi,

You can buy great beans, a nice grinder, and a fancy machine, and still get a mediocre cup. Coffee is about 98% water, so the water matters more than most people think.

Two things go wrong. Water with chlorine tastes like a swimming pool in your cup. And water with too many dissolved minerals can taste dull or bitter, and builds scale inside your machine.

There's a number for it called TDS, or total dissolved solids. Specialty coffee folks aim for roughly 150 ppm, anywhere from about 75 to 250 is the usual range. Very hard tap water can be several times that. Pure reverse-osmosis water, on the other hand, is often too empty, and coffee made with it can taste sour and flat.

**One takeaway:** measure instead of guess. A pocket TDS meter costs about as much as a bag of coffee. Test your tap water, test your filtered water, and you'll know why your cup tastes the way it does. Tea drinkers: same idea, and softer water usually brews a cleaner, brighter cup.

Not sure what your tap carries? Check your ZIP code at [watercheckup.com](https://watercheckup.com) first.`,
  sections: [
    {
      color: '#ca8a04',
      title: 'HoneForest digital TDS meter',
      body: 'Read it in seconds, with a case. Confirm the live price on Amazon.',
      buttons: [
        { label: 'HoneForest digital TDS meter (Amazon)', url: HONEFOREST_TDS_URL },
      ],
    },
    {
      color: '#0891b2',
      title: 'Going further: Waterdrop G3P600',
      body: `The [Waterdrop G3P600](${WATERDROP_G3P600_URL}) has a faucet that shows TDS live, so you can see what your water does before and after. RO strips minerals, so for coffee I'd mix it half-and-half with tap, or look at a remineralizing model.

Waterdrop publishes 30-day price protection. If the price drops within 30 days of your purchase, you can contact them for the difference under their policy. Confirm the terms.`,
      buttons: [
        { label: 'Waterdrop G3P600', url: WATERDROP_G3P600_URL },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Amazon or Waterdrop links above, at no extra cost to you. Prices change. Always confirm the live price and exact model on the product page before you order.',
});

/** #6 — Monday 2027-01-18 */
export const ISSUE_BABY_FORMULA = letter({
  subject: "The one glass of water you can't guess on",
  headline: "Baby formula and tap water: what I'd check first",
  preview: "If there's a baby in your house, three quick checks beat any gadget.",
  intro: `Hi,

A baby drinks a lot of water for their size, and for the first months, almost everything they eat is mixed with it. That's why I'd never guess about it.

Here are the three things I'd check, in order.

**1. Lead.** Hot tap water can pick up more lead from old plumbing, so use cold water, never hot, for formula. If the tap hasn't run for hours, flush it for a minute or two first. There's no safe level of lead for children.

**2. Nitrates.** Common with private wells and farm areas. High nitrates can make infants very sick, and boiling does not remove them. It concentrates them.

**3. Boil-water notices.** If your water supply issues one, follow it exactly, and use the advisory instructions for formula.

**One takeaway:** check your ZIP code at [watercheckup.com](https://watercheckup.com) for lead and nitrate results before formula season starts. If you're on a well, test it. A lab test is cheap compared with guessing.

Fluoride is a separate question. Ask your pediatrician what's right for your baby, because the answer depends on your water and the formula. And a filter doesn't replace medical advice.

If your report shows a concern, and you rent or can't touch the plumbing, a countertop reverse-osmosis unit is the simplest fix I know.`,
  sections: [
    {
      color: '#dc2626',
      title: 'AquaTru Classic countertop RO',
      body: `No plumbing or installation; Amazon lists it as certified by IAPMO to NSF standards for lead, nitrates, arsenic, PFOA/PFOS and more. It also removes fluoride, so run that by your pediatrician. Confirm the live price on Amazon.

Reply with your ZIP code and I'll personally tell you what I'd look at in your report.`,
      buttons: [
        { label: 'AquaTru Classic countertop RO (Amazon)', url: AQUATRU_CLASSIC_URL },
        { label: 'Tap Score well water test (mail-in lab)', url: TAP_SCORE_WELL_URL },
        { label: 'Tap Score city water test (mail-in lab)', url: TAP_SCORE_CITY_URL },
        { label: 'Boil-water advisories: what to do', url: 'https://watercheckup.com/blog/boil-water-advisory-what-to-do-and-how-long' },
        { label: 'Nitrate in well water: infants and pregnancy', url: 'https://watercheckup.com/blog/nitrate-in-well-water-infants-and-pregnancy' },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Amazon or Tap Score links above, at no extra cost to you. This is general information, not medical advice. Ask your pediatrician about water, fluoride, and formula. Prices change; confirm on the product page.',
});

/** #7 — Monday 2027-01-25 */
export const ISSUE_PETS = letter({
  subject: 'Your dog drinks what you drink',
  headline: 'Pets and tap water: what to know',
  preview: 'And one pet owner mistake with tap water can be deadly for fish.',
  intro: `Hi,

Your dog or cat drinks the same tap water you do, from a much smaller body. If something's in your water, a pet gets a bigger dose for its size.

Most of the time that's fine. A few things are worth knowing.

**Lead and PFAS don't care who's drinking.** If your ZIP code report shows either, filter your pets' water too. A filtered pitcher beside the bowl is the easiest way.

**Bowls get gross.** Wash the bowl daily, refill with fresh water, and clean fountains about weekly, including the pump. Slimy film is bacteria, and most of it comes from the pet's mouth, not the water.

**Fish are the big exception.** Tap water has chlorine or chloramine to keep it safe for people. Both are toxic to fish. Plain carbon doesn't handle chloramine well, so use a water conditioner that says it neutralizes chloramine, not just chlorine. Check your report to see which one you have.

**One takeaway:** fill the pet bowl from the same filtered pitcher you use for yourself, wash it daily, and never put untreated tap water in a fish tank.

Check your ZIP code at [watercheckup.com](https://watercheckup.com) to see what's in your supply.`,
  sections: [
    {
      color: '#059669',
      title: 'Clearly Filtered 10-cup pitcher',
      body: `A no-install pitcher with published lab testing for lead and PFAS. Fill the bowl from it too. No sale to promote. I'd rather not push a made-up one. Confirm the live price on Amazon.

Reply with your ZIP code and what pets you have, and I'll tell you what I'd watch for.`,
      buttons: [
        { label: 'Clearly Filtered 10-cup pitcher (Amazon)', url: clearlyFilteredAmazonUrl() },
        { label: 'Compare other pitchers', url: 'https://watercheckup.com/blog/best-water-filter-pitcher-2025' },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Amazon link above, at no extra cost to you. General information only, not veterinary advice. Prices change; confirm on the product page.',
});

/** #8 — Monday 2027-02-01 */
export const ISSUE_CHLORAMINE = letter({
  subject: "Your water company's secret ingredient",
  headline: 'Chloramine: why your filter may be ignoring it',
  preview: 'About 1 in 5 Americans drink it, and many filters barely touch it.',
  intro: `Hi,

Here's something your water company probably never told you. A lot of them quietly switched from chlorine to chloramine, which is chlorine plus ammonia. EPA says more than one in five Americans drink water treated with it.

Why? It lasts longer in the pipes, so the water stays protected all the way to the far end of town. That's good for safety.

Here's the catch for you. Regular carbon filters are good at chlorine. Chloramine is more stubborn, and a basic filter can leave a lot of it behind. You'd never know, because the label just says "reduces chlorine."

**One takeaway:** find your annual water quality report and look for the disinfectant line. It will say chlorine, chloramine (or monochloramine). Then buy a filter that says chloramine reduction on the spec sheet, not just chlorine. Catalytic carbon is the usual way it's done. Reverse osmosis handles it too.

One more reason to know: fish tanks and some home dialysis setups need special handling. Ask your doctor about dialysis.

Check your ZIP code at [watercheckup.com](https://watercheckup.com) to see your supply, then check the report.`,
  sections: [
    {
      color: '#0891b2',
      title: 'Aquasana Claryum 3-Stage Max Flow, AQ-6300M',
      body: `Per Aquasana's performance data sheet, it's WQA-certified under NSF/ANSI 42 for chloramine reduction (reported 91%). Confirm on the current spec sheet before you buy. No verified sale. If Aquasana is running one, I'll tell you. Confirm the live price.`,
      buttons: [
        { label: 'Aquasana Claryum 3-Stage Max Flow, AQ-6300M (Amazon)', url: AQUASANA_CLARYUM_URL },
        { label: "Aquasana's Claryum page", url: 'https://www.aquasana.com/under-sink-water-filters/claryum-3-stage-max-flow/chrome-100391705.html' },
        { label: 'Chloramine vs. chlorine in tap water: what it means for filters', url: 'https://watercheckup.com/blog/chloramine-vs-chlorine-in-tap-water' },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Amazon link above, at no extra cost to you. Certifications can change by model. Always confirm the live price and exact model on the product page before you order.',
});

/** #9 — Monday 2027-02-08 */
export const ISSUE_IRON_SULFUR = letter({
  subject: 'Rotten eggs from the tap? Read this first',
  headline: 'That smell, those stains: iron, rust, and sulfur',
  preview: "Two 10-second tests tell you if it's your heater, your pipes, or your water.",
  intro: `Hi,

If your water smells like rotten eggs or leaves orange streaks in the sink, you're not alone, and it's usually fixable. First, figure out which problem you have.

**Smell test #1: hot or cold?** Smell the cold tap, then the hot. If only the hot water smells, the problem is usually in the water heater, where bacteria can feed on the metal rod inside. That's a plumber or heater fix, not a filter fix.

**Smell test #2: glass vs. drain.** Fill a glass, walk away from the sink, and sniff. If the smell vanishes, it was the drain, not the water.

**Orange or brown stains** usually mean iron or rust. EPA's guideline for iron is 0.3 mg/L, and it's for staining and taste, not health, but it ruins laundry and fixtures. Rust from old pipes and sediment are common culprits too.

If both hot and cold smell, and you're on a well, get it tested. Sulfur and heavy iron need a different system than a regular filter.

**One takeaway:** do the two sniff tests before you spend a dime. They'll tell you what to fix.

For rust and sediment at every tap, a whole-house filter is a practical upgrade. For heavy iron or true sulfur, I'd want a test first, and a system sized to the numbers.

Check your ZIP code at [watercheckup.com](https://watercheckup.com) for your supply, and read our well-water testing guide.`,
  sections: [
    {
      color: '#ea580c',
      title: 'Waterdrop WHF3T-PG, 3-stage whole-house filter',
      body: `For rust, sediment, and chlorine at every tap. It's not a fix for heavy iron or sulfur. Waterdrop publishes 30-day price protection on its site. Confirm the terms.

Reply with what you smell or see and I'll tell you where I'd start.`,
      buttons: [
        { label: 'Waterdrop WHF3T-PG, 3-stage whole-house filter (Waterdrop, our referral link)', url: WATERDROP_WHF3T_URL },
        { label: 'Tap Score well water test (mail-in lab)', url: TAP_SCORE_WELL_URL },
        { label: 'Best whole-house water filters', url: 'https://watercheckup.com/blog/best-whole-house-water-filter' },
        { label: 'Private well water testing 101', url: 'https://watercheckup.com/blog/private-well-water-testing-101' },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Waterdrop or Tap Score links above, at no extra cost to you. Prices change. Always confirm the live price and the exact model on the product page before you order.',
});

/** #10 — Monday 2027-02-15 */
export const ISSUE_WATER_MYTHS = letter({
  subject: '4 water myths I hear every single week',
  headline: 'Four myths, four fixes',
  preview: 'Number 2 is why people trust their tap, or their pitcher, a little too much.',
  intro: `Hi,

After 30 years in this business, the same four myths come up again and again.`,
  sections: [
    {
      color: '#dc2626',
      title: 'Myth 1: "Boiling makes it safe."',
      body: "Boiling kills germs. It doesn't remove lead, nitrates, or PFAS. As water boils off, those get more concentrated.",
    },
    {
      color: '#ea580c',
      title: 'Myth 2: "My water company says it meets the standards, so it\'s fine."',
      body: "Legal limits and health goals are not the same thing. And the water can pick up lead in your own pipes after it leaves the plant. Your report shows the supply. It can't show your tap.",
    },
    {
      color: '#ca8a04',
      title: 'Myth 3: "Clear water is clean water."',
      body: 'Lead, PFAS, and nitrates have no color, taste, or smell.',
    },
    {
      color: '#7c3aed',
      title: 'Myth 4: "Any filter fixes it."',
      body: 'A pitcher that improves taste may not be certified for lead or PFAS. Match the filter to the problem, using the certification, not the box art.',
    },
    {
      color: '#0891b2',
      title: 'One takeaway',
      body: `Know what's actually in your water first. Then pick a filter that's certified for that problem.

Step 1 takes two minutes: check your ZIP code at [watercheckup.com](https://watercheckup.com).
Step 2 takes one minute: take our free quiz, which asks a few questions about your home and suggests what fits.

If a pitcher fits: ZeroWater 10-cup pitcher. It comes with a TDS meter so you can see it working. Amazon's listing says it's certified to reduce PFAS, lead, mercury, fluoride, and chlorine. Confirm the live price.

No sale to promote. The quiz is free, and so is the ZIP code report.`,
      buttons: [
        { label: 'Take the free 60-second filter quiz', url: 'https://watercheckup.com/quiz' },
        { label: 'ZeroWater 10-cup pitcher (Amazon)', url: ZEROWATER_PITCHER_URL },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Amazon link above, at no extra cost to you. Certifications vary by model. Always confirm the live price and exact model on the product page before you order.',
});

/** #11 — Monday 2027-02-22. Rankings figures match lib/water-rankings.ts (21/47 states flagged; TX 8/16, CA 9/15, FL 6/11; F grades WV, SC, PA, NH, NJ, CT, AK, OH). */
export const ISSUE_STATE_GRADES = letter({
  subject: 'I graded the states on tap-water red flags',
  headline: 'The tap-water report card: what our data shows',
  preview: 'Some of the grades will surprise you, and so will the fine print.',
  intro: `Hi,

We went through the data on our Rankings page and graded each state, A through F. Some of it surprised me.

Here's the setup. We looked at the cities WaterCheckup tracks, using EPA's UCMR5 testing and PFAS violation data. A city gets flagged if it shows a contaminant above an EPA limit or an active PFAS violation. Across our data, 21 of the 47 states with tracked cities have at least one flagged city.

Some highlights:
- **Texas:** 8 of 16 tracked cities flagged.
- **California:** 9 of 15.
- **Florida:** 6 of 11.
- **F grades:** West Virginia, South Carolina, Pennsylvania, New Hampshire, New Jersey, Connecticut, Alaska, and Ohio. Most of those have only one or two tracked cities, so read that carefully.

That's the fine print. A state grade isn't a verdict on your tap. A flag in one city says nothing about the next town over, and a clean city can still have lead pipes at your address.

**One takeaway:** your state's grade doesn't matter. Your ZIP code does. Check it at [watercheckup.com](https://watercheckup.com), and look at the PFAS and lead lines first.

If PFAS shows up for you, reverse osmosis is the technology I'd look at first.`,
  sections: [
    {
      color: '#7c3aed',
      title: 'Waterdrop G3P600 tankless under-sink RO',
      body: `Reverse osmosis system; Waterdrop lists NSF/ANSI 58 (TDS) and 372 certification and says it reduces PFOA/PFOS, lead, arsenic and fluoride. Waterdrop publishes 30-day price protection. Confirm the terms.`,
      buttons: [
        { label: 'See the full state and city rankings', url: 'https://watercheckup.com/rankings' },
        { label: 'Waterdrop G3P600 tankless under-sink RO (our referral link)', url: WATERDROP_G3P600_URL },
        { label: 'Best RO system for PFAS removal', url: 'https://watercheckup.com/blog/best-ro-system-for-pfas-removal' },
      ],
    },
  ],
  disclosure: "WaterCheckup may earn a commission if you buy through the Waterdrop link above, at no extra cost to you. State grades are WaterCheckup's own and are not EPA grades. Prices change. Always confirm the live price and exact model on the product page before you order.",
});

/** #12 — Monday 2027-03-01 */
export const ISSUE_EMERGENCY_KIT = letter({
  subject: 'The 3-day water kit almost nobody has',
  headline: "If the water stops, here's your plan",
  preview: 'Storm season is closer than you think. This takes 20 minutes and almost no money.',
  intro: `Hi,

When a storm, a main break, or a boil-water notice hits, the first thing that vanishes from store shelves is bottled water. Within hours.

You don't need a bunker. You need a plan.

Here's what CDC says: store at least **one gallon per person per day, for at least three days**. That's drinking, cooking, brushing teeth, and basic cleaning. Don't forget your pets.

**One takeaway:** this weekend, fill and label enough containers for three days and write the date on them. Keep them somewhere cool and dark.

And have a backup that treats water you didn't store. Two options I like:
1. **Purification tablets.** Small, cheap, and they last for years in a drawer. Follow the box directions.
2. **Plain household bleach, in a pinch.** CDC and EPA guidance: 8 drops of unscented bleach (5 to 9% sodium hypochlorite) per gallon of clear water, stir, wait 30 minutes. 16 drops if the water is cloudy or very cold. Never use scented or color-safe bleach.

If your water is under a boil-water notice, follow your local notice. Tablets and bleach don't remove chemicals like lead or PFAS.

Check your ZIP code at [watercheckup.com](https://watercheckup.com) so you know what's normally in your supply, and who to call when something's wrong.`,
  sections: [
    {
      color: '#dc2626',
      title: 'Aquatabs water purification tablets',
      body: `The listing describes this size as the EPA-approved Aquatabs tablet for US sale: one tablet treats about 1 liter of cloudy water or 2 liters of clear water, ready in 30 minutes. Follow the package directions. No sale to promote. This is a "buy it once and forget it" item. Confirm the live price on Amazon.

Reply with your ZIP code and household size, and I'll tell you how much water I'd store.`,
      buttons: [
        { label: 'Aquatabs water purification tablets (Amazon)', url: AQUATABS_URL },
        { label: 'CDC: How to create an emergency water supply', url: 'https://www.cdc.gov/water-emergency/about/how-to-create-and-store-an-emergency-water-supply.html' },
        { label: 'Boil-water advisories: what to do', url: 'https://watercheckup.com/blog/boil-water-advisory-what-to-do-and-how-long' },
      ],
    },
  ],
  disclosure: 'WaterCheckup may earn a commission if you buy through the Amazon link above, at no extra cost to you. General information, not emergency-management advice. Follow your local officials and the product label. Prices change; confirm on the product page.',
});

/** Dated send schedule after the two holiday editions. The 16-issue rotation resumes after 2027-03-01. */
export const EARLY_2027_ISSUE_OVERRIDES: Record<string, Issue> = {
  '2026-12-14': ISSUE_FRIDGE_FILTER,
  '2026-12-21': ISSUE_FROZEN_PIPES,
  '2026-12-28': ISSUE_WINTER_SHOWER,
  '2027-01-04': ISSUE_WATER_HEATER,
  '2027-01-11': ISSUE_COFFEE_TDS,
  '2027-01-18': ISSUE_BABY_FORMULA,
  '2027-01-25': ISSUE_PETS,
  '2027-02-01': ISSUE_CHLORAMINE,
  '2027-02-08': ISSUE_IRON_SULFUR,
  '2027-02-15': ISSUE_WATER_MYTHS,
  '2027-02-22': ISSUE_STATE_GRADES,
  '2027-03-01': ISSUE_EMERGENCY_KIT,
};
