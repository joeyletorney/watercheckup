import { IAPMO_PLD_URL } from '@/lib/whole-house-certifications';

/** Canonical answer lives on the RO buying guide after the dedicated page was merged. */
export const RO_PFAS_ANSWER_PATH = '/blog/best-ro-system-for-pfas-removal';

export const RO_PFAS_ANSWER_TITLE = 'Does Reverse Osmosis Remove PFAS? Yes, If Listed';

export const RO_PFAS_ANSWER_DESCRIPTION =
  'Yes. RO with a listed PFOA/PFOS claim under NSF/ANSI 53 or 58 reduces PFAS. NSF/ANSI 58 alone is not a PFAS listing. Check maintenance and the listing.';

export const RO_PFAS_H1 = 'Does reverse osmosis remove PFAS?';

export const RO_PFAS_DIRECT_ANSWER =
  'Yes. Reverse osmosis systems with a listed PFOA/PFOS reduction claim under NSF/ANSI 58 or NSF/ANSI 53 reduce PFAS at the drinking tap. NSF/ANSI 58 alone is the reverse-osmosis standard; it does not automatically certify PFAS reduction. Check the listing for the exact model, then keep prefilters and the membrane on schedule.';

export const NSF_CERTIFIED_PRODUCTS_URL = 'https://www.nsf.org/certified-products-systems';
export const NSF_WATER_STANDARDS_URL =
  'https://www.nsf.org/consumer-resources/articles/standards-water-treatment-systems';

export { IAPMO_PLD_URL };

/** Example already documented on WaterCheckup (IAPMO listings, not a price). */
export const G3P600_NSF53_PFAS_LISTING = 'WC-14805';
export const G3P600_NSF58_LISTING = 'WC-13976';

export const RO_PFAS_FAQS = [
  {
    question: 'Does reverse osmosis remove PFAS?',
    answer: RO_PFAS_DIRECT_ANSWER,
  },
  {
    question: 'Is NSF/ANSI 58 enough to prove PFAS reduction?',
    answer:
      'No. NSF/ANSI 58 is the reverse-osmosis drinking-water treatment standard. PFOA/PFOS reduction is a separate listed claim that may appear under NSF/ANSI 58 or NSF/ANSI 53. Look up the exact model in the NSF or IAPMO directory and confirm PFOA/PFOS (or the specific PFAS) is named.',
  },
  {
    question: 'What should I look for on a listing?',
    answer:
      'Match the model number on the box to the listing. Confirm an explicit PFOA/PFOS reduction claim, not only “NSF certified.” NSF/ANSI P473 is a PFOA/PFOS protocol some carbon devices use. Materials-only listings (for example NSF/ANSI 372 lead-free) are not PFAS reduction claims.',
  },
  {
    question: 'How do I maintain an RO system so it keeps reducing PFAS?',
    answer:
      'Replace sediment and carbon prefilters on the manufacturer schedule (often every 6–12 months). Reverse-osmosis membranes are commonly replaced every 2–3 years with normal use. If the unit has a TDS display, a sudden rise can mean the membrane is due. A neglected cartridge is not a certified result.',
  },
  {
    question: 'Do pitcher filters remove PFAS the same way RO does?',
    answer:
      'Only if the exact cartridge carries a listed PFOA/PFOS claim (often NSF/ANSI 53). Many basic pitchers are certified for chlorine taste and odor (NSF/ANSI 42) only. Reverse osmosis is the residential option with the broadest published dissolved-contaminant claims when the PFAS claim is listed.',
  },
] as const;
