import type { Issue, IssueLink } from '@/lib/newsletter-weekly';

const SIGNOFF = `Thanks for being here.

Joe Letorney
Water Expert | WaterCheckup
30 years in water treatment · Former WQA Certified Water Treatment Specialist (CWS), Level VI`;

const ZIP_CTA: IssueLink = { label: 'Check your zip code', url: 'https://watercheckup.com' };

const DISCLOSURE =
  "WaterCheckup may earn a commission if you buy through the Waterdrop or Amazon links above, at no extra cost to you. As an Amazon Associate, WaterCheckup earns from qualifying purchases. Prices were checked on Dec 3, 2026 and can change. Always confirm the live price and the exact model on the product page before you order.";

const DISCLOSURE_DEC9 =
  "WaterCheckup may earn a commission if you buy through the Waterdrop or Amazon links above, at no extra cost to you. As an Amazon Associate, WaterCheckup earns from qualifying purchases. Prices were checked on Dec 8, 2026 and can change. Always confirm the live price and the exact model on the product page before you order.";

const DISCLOSURE_SHIPPING =
  "WaterCheckup may earn a commission if you buy through the Waterdrop or Amazon links above, at no extra cost to you. As an Amazon Associate, WaterCheckup earns from qualifying purchases. Prices were checked on Dec 3, 2026 and can change. Always confirm the live price, the shipping estimate, and the exact model on the product page before you order.";

function letter(
  issue: Omit<Issue, 'action' | 'products' | 'signoff' | 'zipCta' | 'omitWeeklyCadence'>,
): Issue {
  return {
    ...issue,
    action: 'Check your zip code',
    products: [],
    signoff: SIGNOFF,
    zipCta: ZIP_CTA,
    omitWeeklyCadence: true,
  };
}

const G3P600_WATERDROP =
  'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb';
const G3P800_WATERDROP =
  'https://www.waterdropfilter.com/products/tankless-reverse-osmosis-system-wd-g3p800-w-fc-1?ref=anbyjkqb';
const WHF3T_WATERDROP =
  'https://www.waterdropfilter.com/products/whole-house-water-filter-for-tap-water-wd-whf3t-pg?ref=anbyjkqb';
const G3P600_AMAZON = 'https://www.amazon.com/dp/B0HDPNZ65Y?tag=watercheckup-20';
const AQUATRU_CLASSIC_AMAZON = 'https://www.amazon.com/dp/B0F2GRXV71?tag=watercheckup-20';
const AQUATRU_CARAFE_AMAZON = 'https://www.amazon.com/dp/B0BT4FYHFJ?tag=watercheckup-20';
const AQUATRU_CLASSIC_PAGE = 'https://aquatru.com/products/countertop-reverse-osmosis-water-purifier';
const AQUASANA_WHOLE_HOUSE = 'https://www.aquasana.com/whole-house-water-filters/';
const UNDER_SINK_GUIDE = 'https://watercheckup.com/blog/best-under-sink-water-filter';
const WHOLE_HOUSE_GUIDE = 'https://watercheckup.com/blog/best-whole-house-water-filter';
const COUNTERTOP_GUIDE = 'https://watercheckup.com/blog/best-countertop-water-filter';

/** Thu Dec 3, 2026 — under-sink RO only. */
export const PRICE_DEC3 = letter({
  subject: 'Two under-sink RO systems, and the prices I saw today',
  headline: 'Two under-sink RO systems, and the prices I saw today',
  preview: 'The G3P600 and the larger G3P800. Check your zip code first, then confirm the live price at checkout.',
  intro: `Hi,

Joe Letorney again. This note is only about under-sink reverse-osmosis systems — the ones that sit under the kitchen sink and serve drinking and cooking water. I'll come back to whole-house systems, gifts, and shipping in later notes this month. I don't want to dump the same five-product list on you every time.

Start where I always start: two minutes at [watercheckup.com](https://watercheckup.com). Enter your zip code. Read the report. Then buy the filter that matches what's in your water, not the one with the loudest ad.

A quick note on timing, because I won't invent an end date. Waterdrop's homepage today showed a banner reading "Waterdrop Deals | Dec. 1st – Dec. 3rd" and "UP TO $400 OFF." I don't know whether the prices below will still be there tomorrow, and I'm not going to guess. If you're considering one of these, confirm the live price and the code at checkout before you pay.`,
  sections: [
    {
      color: '#0891b2',
      title: "1. Waterdrop G3P600: the one I'd start with for most homes",
      body: "A tankless under-sink RO, 600 gallons a day, with a faucet that shows TDS so you can see the system working. Waterdrop's product page lists NSF/ANSI 42, 58, and 372. This is the under-sink system I'd point most households to for drinking and cooking water.",
      price:
        "**Price I saw on Dec 3:** $439, marked down from $539, on Waterdrop's site ($100 off). The special-offers page showed a copyable code, **WDG3P600**. The product page tells you to apply the code at checkout for $100 off. Enter it if the discount isn't already in your total, and confirm the final price before you pay.",
      buttons: [
        { label: 'Waterdrop, with our referral link', url: G3P600_WATERDROP },
        { label: 'Amazon', url: G3P600_AMAZON },
        { label: 'Our under-sink guide', url: UNDER_SINK_GUIDE },
      ],
    },
    {
      color: '#059669',
      title: '2. Waterdrop G3P800: the same idea, more capacity',
      body: "The faster 800-gallon-a-day version if you've got a larger household. Waterdrop lists a 3:1 pure-to-drain ratio (the G3P600 page lists 2:1) and NSF/ANSI 42, 53, 58, and 372. The page I checked today also said it was in stock, with an estimated delivery of 3–5 business days. That's an estimate, not a promise.",
      price:
        "**Price I saw on Dec 3:** $849, marked down from $999, on Waterdrop's site ($150 off). The special-offers page showed code **WDG3P800**. The product page tells you to apply the code at checkout for $150 off. Confirm the total before you pay.",
      buttons: [
        { label: 'Waterdrop, with our referral link', url: G3P800_WATERDROP },
        { label: 'Our under-sink guide', url: UNDER_SINK_GUIDE },
      ],
    },
  ],
  closing: `If you rent, or you don't want to cut into the sink, an under-sink system isn't the right starting point. A countertop RO is the better fit, and I'll cover that in a later note.

Both of these Waterdrop pages also showed a 30-day price protection policy: if the price drops within 30 days of your purchase, their policy is to refund the difference. Read the terms on their site if you use that.

If you're unsure which of these fits the house, start at [watercheckup.com](https://watercheckup.com), enter your zip code, and read the report. Then reply to this email if you want a second set of eyes. I'm happy to help.`,
  disclosure: DISCLOSURE,
});

/** Wed Dec 9, 2026 — whole-house only. */
export const PRICE_DEC9 = letter({
  subject: 'Whole-house filter prices, including the Rhino deal I rechecked',
  headline: 'Whole-house filter prices, including the Rhino deal I rechecked',
  preview:
    'These systems treat every tap and shower. They are not a substitute for a drinking-water RO. Confirm the live price before you order.',
  intro: `Hi,

Joe Letorney again. Last note I stayed under the kitchen sink. This one is about whole-house filters — the systems that go on the main line and treat water at every tap and shower.

That is a different job than a drinking-water reverse-osmosis system. A whole-house carbon or sediment filter is for things like chlorine, taste, odor, rust, and sediment throughout the house. It does not replace an under-sink or countertop RO if your concern is lead, PFAS, or nitrates at the kitchen tap. A lot of homes use both: a whole-house unit at the main line, and RO for drinking and cooking.

Before you buy anything, take two minutes at [watercheckup.com](https://watercheckup.com). Enter your zip code. Read the report. Then match the filter to what's in your water.

I rechecked these prices on Dec 8, and you should still confirm the live price on the product page. I did not find an end date for the Aquasana sale prices. Their whole-house page on Dec 8 showed a "50% OFF WHOLE HOUSE SYSTEMS + FREE LOW MAINTENANCE PRE-FILTER - LIMITED TIME!" banner. I'm not going to invent when that ends.`,
  sections: [
    {
      color: '#ea580c',
      title: "1. Aquasana Rhino: the whole-house system I'd point you to for chlorine, taste, and odor",
      body: "This is the whole-house system I'd start with if you want better water from the kitchen, the bathrooms, and the shower. It is not a drinking-water RO.",
      price:
        "**Price I saw on Aquasana's site on Dec 8:** $999, marked down from $1,998. Confirm it on their page.",
      buttons: [
        { label: 'Our whole-house guide', url: WHOLE_HOUSE_GUIDE },
        { label: "Aquasana's whole-house page", url: AQUASANA_WHOLE_HOUSE },
      ],
    },
    {
      color: '#ca8a04',
      title: '2. Aquasana Rhino Max Flow: the same idea, higher flow',
      body: `If you've got a larger home and want more flow at the same time — two showers plus the dishwasher, for example — Max Flow is the higher-capacity Rhino. Same caution as above: it does not replace a drinking-water RO.

On Dec 8, Aquasana's site also listed free standard ground shipping on orders of $200 or more, excluding Alaska, Hawaii, and Canada. I won't treat that as a permanent policy. Check shipping at checkout.`,
      price:
        "**Price I saw on Aquasana's site on Dec 8:** $1,399, marked down from $2,798. Confirm it on their page.",
      buttons: [{ label: "Aquasana's whole-house page", url: AQUASANA_WHOLE_HOUSE }],
    },
    {
      color: '#059669',
      title: '3. Waterdrop WHF3T-PG: a more affordable whole-house option',
      body: "A 3-stage sediment/carbon whole-house filter for chlorine, rust, and sediment at every tap. It's not a reverse-osmosis drinking-water system. Waterdrop's page on Dec 8 listed it in stock, with an estimated delivery of 3–5 business days, and said they need 24 to 48 hours to prepare an order, excluding weekends and holidays. That's an estimate, not a promise.",
      price:
        "**Price I saw on Dec 8:** $269.99, marked down from $369.99, on Waterdrop's site. The page listed code **WD3TPG** for $100 off. Confirm it at checkout.",
      buttons: [
        { label: 'Waterdrop, with our referral link', url: WHF3T_WATERDROP },
        { label: 'Our whole-house guide', url: WHOLE_HOUSE_GUIDE },
      ],
    },
  ],
  closing: `If you're unsure which of these fits the house, start at [watercheckup.com](https://watercheckup.com), enter your zip code, and read the report. Then reply to this email if you want a second set of eyes. I'm happy to help.`,
  disclosure: DISCLOSURE_DEC9,
});

/** Fri Dec 11, 2026 — gifts that don't need a plumber. */
export const PRICE_DEC11 = letter({
  subject: "Water-filter gifts that don't need a plumber",
  headline: "Water-filter gifts that don't need a plumber",
  preview: 'A countertop RO, a year\'s worth of filters, or replacement cartridges. Check your zip code first, then confirm the live price.',
  intro: `Hi,

Joe Letorney again. If you're buying a water filter as a gift, I'd skip anything that needs a plumber or a hole in the sink unless the person has already asked for that. A whole-house system is a project, not a surprise. An under-sink RO is a better gift only if you're the one who will install it, or they already want it.

The easier path is a countertop reverse-osmosis system, or filters for a system they already have.

As always, start at [watercheckup.com](https://watercheckup.com). Enter the zip code for the house the gift is going to. Read the report. Then match the filter to what's in the water.`,
  sections: [
    {
      color: '#7c3aed',
      title: "1. AquaTru Classic: the one I'd wrap",
      body: `Renting, buying for parents, or you just don't want to cut into the sink? AquaTru Classic plugs in. No plumber required. AquaTru's page says it is independently tested and certified by IAPMO to NSF standards to reduce 84 contaminants, including lead, PFAS, fluoride, chlorine, chromium-6, and microplastics.

The smaller AquaTru Carafe is on Amazon as well. Check the live price there. I won't quote one in this email.`,
      price:
        "**Price I saw on Dec 3:** $475 on AquaTru's own site. No markdown was shown that day. I am not going to quote an Amazon price. If you look at Amazon, check the live price and the exact model on the product page.",
      buttons: [
        { label: "AquaTru's official Classic page", url: AQUATRU_CLASSIC_PAGE },
        { label: 'Amazon, AquaTru Classic', url: AQUATRU_CLASSIC_AMAZON },
        { label: 'Our countertop guide', url: COUNTERTOP_GUIDE },
        { label: 'Amazon, AquaTru Carafe', url: AQUATRU_CARAFE_AMAZON },
      ],
    },
    {
      color: '#0891b2',
      title: "2. A year's filters for someone who already has the Classic",
      body: "If they already have an AquaTru Classic, a set of replacement filters is the unglamorous present they'll be glad to have in January. On Dec 3, AquaTru's Classic page listed a **Classic One-Year Filter Combo Pack at $99.85**. Confirm that add-on price on the same product page before you order.",
      buttons: [{ label: "AquaTru's official Classic page", url: AQUATRU_CLASSIC_PAGE }],
    },
    {
      color: '#ca8a04',
      title: '3. Replacement cartridges for any system they already own',
      body: "This isn't a specific model, because I don't know what's under their sink. If someone on your list already has a filter, a genuine replacement set for that model is often more useful than a second system. Check the model number on the unit they have, then buy the matching cartridges from the manufacturer or a seller you trust. I can't quote a price here without knowing the model.",
    },
  ],
  closing: `If you're unsure what fits the house, start at [watercheckup.com](https://watercheckup.com), enter the zip code, and read the report. Then reply to this email if you want a second set of eyes. I'm happy to help.`,
  disclosure: DISCLOSURE,
});

/** Wed Dec 16, 2026 — PFAS-focused picks. */
export const PRICE_DEC16 = letter({
  subject: 'If PFAS is your concern, start with your zip code',
  headline: 'If PFAS is your concern, start with your zip code',
  preview:
    'Read your water system\'s report first. Then look at an RO system that actually lists PFAS reduction. Confirm the live price before you order.',
  intro: `Hi,

Joe Letorney again. If "forever chemicals" are the reason you're shopping for a filter, don't start with a product page. Start with your water.

Take two minutes at [watercheckup.com](https://watercheckup.com). Enter your zip code and read the report for your public water system. You're looking for whether the system has had monitoring results above one of EPA's 2024 PFAS limits — not a reading from your kitchen tap, and not a "violation" label I'm going to slap on. The report is the starting point. If you use a private well, this public-system report won't apply, and you'd need a lab test of your well instead.

Only after you've read that should you pick a filter. For PFAS at the drinking-water tap, I look at reverse-osmosis systems whose certifications or performance data actually list PFOA and PFOS, not a whole-house chlorine filter with a hopeful headline.

A whole-house system like the Aquasana Rhino or the Waterdrop WHF3T-PG is still a reasonable choice for chlorine, taste, and odor at every tap and shower. It does not replace a drinking-water RO if PFAS at the kitchen tap is the concern.`,
  sections: [
    {
      color: '#0891b2',
      title: '1. Waterdrop G3P600: under-sink RO for most homes',
      body: "A tankless under-sink RO, 600 gallons a day. Waterdrop's product page lists NSF/ANSI 42, 58, and 372, and says the system is designed to reduce TDS, PFOA, PFOS, fluoride, and other contaminants. Read the performance data on the product page, then confirm the live price.",
      price:
        "**Price I saw on Dec 3:** $439, marked down from $539, on Waterdrop's site. The special-offers page showed code **WDG3P600**. Enter it at checkout if the discount isn't already in your total, and confirm the final price before you pay.",
      buttons: [
        { label: 'Waterdrop, with our referral link', url: G3P600_WATERDROP },
        { label: 'Amazon', url: G3P600_AMAZON },
        { label: 'Our under-sink guide', url: UNDER_SINK_GUIDE },
      ],
    },
    {
      color: '#059669',
      title: '2. Waterdrop G3P800: more capacity, and a PFOS/PFOA claim on the page',
      body: 'The 800-gallon-a-day version for a larger household. Waterdrop lists NSF/ANSI 42, 53, 58, and 372, and the product page I checked said it "Reduces PFOA & PFOS by 99%." That\'s the manufacturer\'s claim, backed by the certifications listed on that page. Read the performance data yourself.',
      price:
        "**Price I saw on Dec 3:** $849, marked down from $999, on Waterdrop's site. The special-offers page showed code **WDG3P800**. Confirm the total at checkout.",
      buttons: [{ label: 'Waterdrop, with our referral link', url: G3P800_WATERDROP }],
    },
    {
      color: '#7c3aed',
      title: '3. AquaTru Classic: countertop RO, no plumber',
      body: "If you rent or don't want to cut into the sink, this is the plug-in option. AquaTru's page says the Classic is independently tested and certified by IAPMO to NSF standards to reduce 84 contaminants, including PFAS (PFOA and PFOS), lead, fluoride, chlorine, chromium-6, and microplastics.",
      price:
        "**Price I saw on Dec 3:** $475 on AquaTru's own site. I am not going to quote an Amazon price. Check the live price and the exact model on the product page.",
      buttons: [
        { label: "AquaTru's official Classic page", url: AQUATRU_CLASSIC_PAGE },
        { label: 'Amazon, AquaTru Classic', url: AQUATRU_CLASSIC_AMAZON },
        { label: 'Our countertop guide', url: COUNTERTOP_GUIDE },
      ],
    },
  ],
  closing: `If you're unsure which of these fits the house, start at [watercheckup.com](https://watercheckup.com), enter your zip code, and read the report. Then reply to this email if you want a second set of eyes. I'm happy to help.`,
  disclosure: DISCLOSURE,
});

/** Fri Dec 18, 2026 — shipping caution, no Christmas promise. */
export const PRICE_DEC18 = letter({
  subject: 'A shipping note before you order a filter late in December',
  headline: 'A shipping note before you order a filter late in December',
  preview: "I can't promise a Christmas arrival. Read the shipping estimate at checkout, then match the system to your zip code.",
  intro: `Hi,

Joe Letorney again. If you're thinking about ordering a filter this late in December, start with shipping, not with a sale banner. I am not going to invent a cutoff date, and I can't promise anything will arrive by Christmas.

Here's what the pages said when I last checked on Dec 3, which has to be rechecked before this goes out:

- Waterdrop's G3P800 and WHF3T-PG pages said "In Stock—Estimated delivery in 3-5 business days."
- Waterdrop also said they need 24 to 48 hours to prepare an order, and that most packages ship within 24 hours, **excluding weekends and holidays.**
- An order placed now may not start that preparation window until the next business day. Three to five business days from there is a tight, uncertain window before Christmas, not a guarantee.

Check the live shipping estimate at checkout for your address before you pay. If the estimate doesn't work for you, wait. A filter that arrives in January is still a useful filter.

If you do still want to order, I'd keep the install simple. A whole-house system is not a last-minute project. Even if the box arrives, it has to be installed on the main line. An under-sink RO needs a hole in the sink (or an existing hole) and some time under the cabinet. A countertop RO plugs in.

As always, take two minutes at [watercheckup.com](https://watercheckup.com) first. Enter your zip code. Read the report. Then buy the filter that matches your water, if the shipping estimate works.`,
  sections: [
    {
      color: '#7c3aed',
      title: "If you need something that doesn't require a plumber: AquaTru Classic",
      body: 'Plug-in countertop RO. No plumber required. AquaTru\'s page says it is independently tested and certified by IAPMO to NSF standards to reduce 84 contaminants, including lead, PFAS, and fluoride.',
      price:
        "**Price I saw on Dec 3:** $475 on AquaTru's own site. I am not going to quote an Amazon price or a delivery date. Check both on the product page and at checkout.",
      buttons: [
        { label: "AquaTru's official Classic page", url: AQUATRU_CLASSIC_PAGE },
        { label: 'Amazon, AquaTru Classic', url: AQUATRU_CLASSIC_AMAZON },
        { label: 'Our countertop guide', url: COUNTERTOP_GUIDE },
      ],
    },
    {
      color: '#0891b2',
      title: 'If an under-sink RO is what you actually need: G3P600 or G3P800',
      body: "These are still the under-sink systems I'd point most homes to, but only if the live shipping estimate works for you and you have time to install them.",
      price:
        '**Prices I saw on Dec 3, on Waterdrop\'s site:** G3P600 at $439, marked down from $539 (code **WDG3P600**); G3P800 at $849, marked down from $999 (code **WDG3P800**). Confirm the live price, the code, and the shipping estimate at checkout.',
      buttons: [
        { label: 'G3P600, with our referral link', url: G3P600_WATERDROP },
        { label: 'G3P600 on Amazon', url: G3P600_AMAZON },
        { label: 'G3P800, with our referral link', url: G3P800_WATERDROP },
        { label: 'Our under-sink guide', url: UNDER_SINK_GUIDE },
      ],
    },
  ],
  closing: `I'd wait on a whole-house system if you're counting on it for this holiday. It's the right purchase for chlorine, taste, and odor at every tap, but it's the wrong kind of last-minute gift.

If you're unsure, start at [watercheckup.com](https://watercheckup.com), enter your zip code, and read the report. Then reply to this email if you want a second set of eyes. I'm happy to help.`,
  disclosure: DISCLOSURE_SHIPPING,
});

/** Tue Dec 22, 2026 — short recap of the same five systems. */
export const PRICE_DEC22 = letter({
  subject: "A short recap of the water-filter prices I've been checking",
  headline: "A short recap of the water-filter prices I've been checking",
  preview:
    'The same five systems, with the prices I can still confirm. Check your zip code, then check the live page before you order.',
  intro: `Hi,

Joe Letorney again. This is a short recap of the systems I've been walking through this month — two under-sink RO units, two whole-house options, and one countertop RO — with the prices I can still confirm. I first checked these on Dec 3. They will be rechecked before this note goes out, and you should still confirm the live price on the product page. Holiday deals can disappear without a published end date. I won't invent one.

If you already ordered a Waterdrop G3P600 or G3P800, those product pages on Dec 3 showed a 30-day price protection policy: if the price drops within 30 days of your purchase, their policy is to refund the difference. Read the terms on their site if you think that applies.

And if you were given a filter, or already have one, January is a good time to put a replacement set on the shelf. I won't quote cartridge prices here without knowing your model.

Start, as always, at [watercheckup.com](https://watercheckup.com). Enter your zip code. Read the report. Then match the filter to your water.`,
  sections: [
    {
      color: '#0891b2',
      title: 'Under the sink: Waterdrop G3P600 and G3P800',
      body: "The G3P600 is the under-sink tankless RO I'd start with for most homes that want serious drinking and cooking water. The G3P800 is the faster 800-gallon-a-day version for a larger household.",
      price:
        "**Prices I saw on Dec 3, on Waterdrop's site:** G3P600 at $439, marked down from $539 (code **WDG3P600**); G3P800 at $849, marked down from $999 (code **WDG3P800**). Confirm both at checkout.",
      buttons: [
        { label: 'G3P600, with our referral link', url: G3P600_WATERDROP },
        { label: 'G3P600 on Amazon', url: G3P600_AMAZON },
        { label: 'G3P800, with our referral link', url: G3P800_WATERDROP },
        { label: 'Our under-sink guide', url: UNDER_SINK_GUIDE },
      ],
    },
    {
      color: '#ea580c',
      title: 'Whole house: Aquasana Rhino and Waterdrop WHF3T-PG',
      body: 'These treat chlorine, taste, odor, rust, or sediment at every tap and shower. They do not replace a drinking-water RO if your concern is lead, PFAS, or nitrates at the kitchen tap.',
      price:
        '**Prices I saw on Dec 3:** Aquasana Rhino at $799.20, marked down from $1,998, on Aquasana\'s site (Max Flow was $1,119.20, down from $2,798). Waterdrop WHF3T-PG at $269.99, marked down from $369.99, with code **WD3TPG**. Confirm all of these on the live pages.',
      buttons: [
        { label: 'Our whole-house guide', url: WHOLE_HOUSE_GUIDE },
        { label: "Aquasana's whole-house page", url: AQUASANA_WHOLE_HOUSE },
        { label: 'WHF3T-PG, with our referral link', url: WHF3T_WATERDROP },
      ],
    },
    {
      color: '#7c3aed',
      title: 'No plumbing: AquaTru Classic',
      body: "A plug-in countertop RO if you rent or don't want to cut into the sink.",
      price:
        "**Price I saw on Dec 3:** $475 on AquaTru's own site. I am not going to quote an Amazon price. The smaller Carafe is on Amazon; check the live price there.",
      buttons: [
        { label: "AquaTru's official Classic page", url: AQUATRU_CLASSIC_PAGE },
        { label: 'Amazon, AquaTru Classic', url: AQUATRU_CLASSIC_AMAZON },
        { label: 'Amazon, AquaTru Carafe', url: AQUATRU_CARAFE_AMAZON },
        { label: 'Our countertop guide', url: COUNTERTOP_GUIDE },
      ],
    },
  ],
  closing: `If you're unsure which of these fits the house, start at [watercheckup.com](https://watercheckup.com), enter your zip code, and read the report. Then reply to this email if you want a second set of eyes. I'm happy to help.`,
  disclosure: DISCLOSURE,
});

export const PRICE_SERIES: Record<string, Issue> = {
  '2026-12-03': PRICE_DEC3,
  '2026-12-09': PRICE_DEC9,
  '2026-12-11': PRICE_DEC11,
  '2026-12-16': PRICE_DEC16,
  '2026-12-18': PRICE_DEC18,
  '2026-12-22': PRICE_DEC22,
};

export function dateInNewYork(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Returns the price-series issue for this America/New_York calendar date, or null if none is scheduled. */
export function getPriceIssue(now: Date = new Date()): Issue | null {
  return getPriceIssueByDate(dateInNewYork(now));
}

export function getPriceIssueByDate(isoDate: string): Issue | null {
  return PRICE_SERIES[isoDate] ?? null;
}
