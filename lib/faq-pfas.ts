import { EPA_REFERENCE_LINKS } from '@/lib/epa-data';

export const PFAS_PAGE_FAQS = [
  {
    question: 'Does boiling water remove PFAS?',
    answer:
      'No. Boiling does not remove PFAS — it can concentrate them by evaporating water while leaving the chemicals behind. The residential options with documented PFAS reduction are reverse osmosis (NSF/ANSI 58), certified activated-carbon devices tested for PFOA/PFOS (NSF/ANSI P473), or distillation equipment designed for drinking water.',
  },
  {
    question: 'Does a Brita filter remove PFAS?',
    answer:
      'Standard Brita pitchers with basic carbon filters are not a substitute for NSF/ANSI 58 reverse osmosis or NSF/ANSI P473 devices. Some premium cartridges claim PFAS reduction — check the exact model’s certification listing, not marketing language.',
  },
  {
    question: 'What is the EPA limit for PFAS in drinking water?',
    answer: `EPA’s 2024 National Primary Drinking Water Regulation sets enforceable Maximum Contaminant Levels of 4.0 ppt (ng/L) for PFOA and for PFOS, 10 ppt for PFNA, PFHxS, and HFPO-DA (GenX), and a Hazard Index of 1 for mixtures of PFHxS, PFNA, HFPO-DA, and PFBS. The Maximum Contaminant Level Goal for PFOA and PFOS is zero. See ${EPA_REFERENCE_LINKS.pfasNpdwr}.`,
  },
  {
    question: 'How do I check PFAS in my water by ZIP code?',
    answer:
      'Enter your ZIP code on WaterCheckup for a free public-supplier snapshot, including historical EPA UCMR5 PFAS monitoring when the system was tested. That is not a lab test of your kitchen tap. Private wells are not in the federal UCMR program — well owners need a certified laboratory (EPA Method 533 or 537.1).',
  },
  {
    question: 'Are PFAS in bottled water?',
    answer:
      'Studies have found PFAS in some bottled-water brands. Bottled water is regulated as a food product under the FDA, which has not set the same PFAS MCLs EPA set for tap water. A maintained reverse-osmosis system at home is often cheaper than relying on bottles.',
  },
  {
    question: 'Does reverse osmosis remove PFAS?',
    answer:
      'Yes. Reverse osmosis systems with a listed PFOA/PFOS reduction claim under NSF/ANSI 58 or NSF/ANSI 53 reduce PFAS at the drinking tap. NSF/ANSI 58 alone is the reverse-osmosis standard; it does not automatically certify PFAS reduction. Check the listing and replace prefilters and the membrane on schedule. Full answer: https://watercheckup.com/blog/best-ro-system-for-pfas-removal',
  },
  {
    question: 'Do refrigerator or faucet filters remove PFAS?',
    answer:
      'Most OEM refrigerator filters and basic faucet-mount filters target taste, odor, and chlorine. Look for NSF/ANSI 58, NSF/ANSI 53 with a listed PFAS claim, or NSF/ANSI P473. “Reduces contaminants” without a standard number is not enough.',
  },
  {
    question: 'What is the difference between PFOA, PFOS, and GenX?',
    answer:
      'PFOA and PFOS are long-chain PFAS historically used in nonstick coatings and firefighting foam. GenX (HFPO-DA) is a replacement chemistry. EPA regulates six PFAS in drinking water, including PFOA, PFOS, and GenX, because each is persistent in water and the environment.',
  },
  {
    question: 'Can you absorb PFAS from showering or bathing?',
    answer:
      'Drinking water is the main exposure route regulators focus on for municipal systems. Dermal absorption from short showers is thought to be minor compared with ingestion. For drinking and cooking, treat at the point of use with a certified device.',
  },
  {
    question: 'Do water softeners remove PFAS?',
    answer:
      'No. Ion-exchange softeners swap calcium and magnesium for sodium or potassium. They are not designed to remove PFAS. Some whole-house systems combine softening with other media — only components certified for PFAS, or RO at the kitchen tap, should be relied on for drinking water.',
  },
  {
    question: 'Is well water safer from PFAS than city water?',
    answer:
      'Not automatically. Wells can be contaminated by landfills, firefighting training sites, biosolids, or industrial plumes. City water is tested under federal programs; private wells are not. If you use a well near a known contamination corridor, laboratory testing is the only way to know.',
  },
  {
    question: 'Should I worry about PFAS if my public water system is in compliance?',
    answer:
      'Legal compliance means the system meets EPA enforceable limits on the schedule the rule requires — it does not mean zero PFAS. Your ZIP-level report shows what was measured in available monitoring, not just pass/fail language from a brochure.',
  },
  {
    question: 'How should journalists cite this PFAS page?',
    answer:
      'Use the suggested citation on this page (How to cite). Counts are public water systems in EPA’s UCMR5 occurrence file. A monitoring result above one of EPA’s 2024 PFAS limits is not, by itself, a Safe Drinking Water Act compliance determination. For national sample sizes see https://watercheckup.com/state-of-tap-water-2026.',
  },
] as const;
