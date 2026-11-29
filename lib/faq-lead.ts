import { EPA_LEAD_ACTION_LEVEL_UGL, EPA_LEAD_MCLG_UGL, EPA_LCRI_ACTION_LEVEL_UGL, EPA_REFERENCE_LINKS } from '@/lib/epa-data';

export const LEAD_PAGE_FAQS = [
  {
    question: 'Does boiling water remove lead?',
    answer:
      'No. Boiling does not remove lead and can concentrate metals if water evaporates. Use a filter certified for lead reduction (NSF/ANSI 53 carbon or NSF/ANSI 58 reverse osmosis), or address the source (service-line or fixture replacement).',
  },
  {
    question: 'Does a Brita filter remove lead?',
    answer:
      'Some Brita cartridges are certified for lead reduction for specific standards — check the exact model and its NSF listing. Many basic pitchers are not enough for high lead risk. NSF/ANSI 53 (lead) or NSF/ANSI 58 (RO) are the certifications to verify.',
  },
  {
    question: 'What is the EPA limit for lead in drinking water?',
    answer: `EPA’s Maximum Contaminant Level Goal (MCLG) for lead is ${EPA_LEAD_MCLG_UGL} µg/L — there is no safe exposure level. The Lead and Copper Rule uses a ${EPA_LEAD_ACTION_LEVEL_UGL} µg/L (ppb) action level on the 90th percentile of system-wide tap samples. EPA’s 2024 Lead and Copper Rule Improvements lowers that action level to ${EPA_LCRI_ACTION_LEVEL_UGL} µg/L. See ${EPA_REFERENCE_LINKS.leadInfo} and ${EPA_REFERENCE_LINKS.lcri}.`,
  },
  {
    question: 'If my public water system is in compliance, can I still have lead?',
    answer:
      'Yes. Compliance is based on system-wide sampling protocols. Lead is highly localized to plumbing and service lines. A lead service line at your property can cause exposure even when the system passes LCR sampling.',
  },
  {
    question: 'How do I check lead in my water by ZIP code?',
    answer:
      'Enter your ZIP on WaterCheckup for a free public-supplier snapshot, including Lead and Copper Rule sample results when EPA publishes them for that system. That is not a test of your kitchen tap. Check your utility’s service-line inventory for the pipe material at your address.',
  },
  {
    question: 'How do I know if I have a lead service line?',
    answer:
      'Check your public water system’s service-line inventory or map, and any inspection guidance it publishes. Many systems offer verification or replacement programs. A ZIP report summarizes EPA data for the system; it cannot see your private plumbing.',
  },
  {
    question: 'Should I test my own tap water?',
    answer:
      'If you are pregnant, have young children, or suspect a lead line, a certified laboratory first-draw sample of your tap is the most direct answer for your home. Public data is a strong starting point but is not a substitute in high-risk situations.',
  },
] as const;
