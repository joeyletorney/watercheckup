/** Public Corrections & Update Log. Seed only with verified Dec 2026 fixes. */

export const CORRECTIONS_CONTACT_EMAIL = 'hello@watercheckup.com';

export type CorrectionEntry = {
  date: string;
  dateDisplay: string;
  title: string;
  body: string;
};

export const CORRECTIONS_ENTRIES: CorrectionEntry[] = [
  {
    date: '2026-12-12',
    dateDisplay: 'December 2026',
    title: 'Creve Coeur, IL: Illinois EPA PFOS notice and unique EPA violations',
    body: 'The Creve Coeur Community Water System pages (ZIP 61610 and PWSID IL1790100) showed 0 PFAS from UCMR5 only, and the utility page counted 55 rows from EPA’s enforcement-join file as violation records. Illinois EPA’s December 11, 2026 Right-to-Know notice reports PFOS at 5.47 ppt against a 4.0 ppt Class I groundwater standard. That result is now shown next to the UCMR5 non-detect, labeled as a state exceedance, not an EPA-recorded violation. Both pages now use unique Envirofacts violation IDs: two resolved records (2017 chlorine monitoring and reporting, 2013 Consumer Confidence Rule) and zero open, matching EPA ECHO.',
  },
  {
    date: '2026-12-04',
    dateDisplay: 'December 2026',
    title: 'Homepage: removed AquaTru Classic dollar price',
    body: 'The homepage shop listed “$129.83/year annualized filter allowance” for AquaTru Classic. Site rule is no product dollar prices. That figure was replaced with: “See the live listing for current replacement-filter cost.”',
  },
  {
    date: '2026-12-04',
    dateDisplay: 'December 2026',
    title: 'Austin city report: wrong nickname',
    body: 'Templated copy on /water/austin called Austin “Music City.” That nickname belongs to Nashville. The sentence now refers to Austin’s growth and tech transplants.',
  },
  {
    date: '2026-12-04',
    dateDisplay: 'December 2026',
    title: 'PFAS guides: NSF/ANSI 58 is not a PFAS listing by itself',
    body: 'Copy on /blog/best-ro-system-for-pfas-removal and /blog/what-water-filter-removes-pfas treated NSF/ANSI 58 as the PFAS certification and said standard pitchers only claim chlorine. NSF/ANSI 58 is the reverse-osmosis standard; PFOA/PFOS reduction is a separate listed claim under NSF/ANSI 58 or 53. Some pitcher cartridges carry NSF/ANSI 53 PFOA/PFOS certification. The pages now say to check the listing.',
  },
  {
    date: '2026-12-04',
    dateDisplay: 'December 2026',
    title: 'Lead guide: G3P600 and ZeroWater listing wording',
    body: 'The lead comparison treated Waterdrop G3P600 PFAS reduction as NSF/ANSI 58 and described ZeroWater’s NSF/ANSI 53 listing as covering arsenic. IAPMO R&T lists WD-G3P600 to NSF/ANSI 53 for PFOA/PFOS (WC-14805); the NSF/ANSI 58 file (WC-13976) covers TDS, fluoride, cadmium, barium, radium, and lead — not PFOA/PFOS. ZeroWater’s IAPMO NSF/ANSI 53 listing (W-14820) covers lead, hexavalent chromium, mercury, PFOA, and PFOS; arsenic is manufacturer-tested, not NSF 53.',
  },
];
