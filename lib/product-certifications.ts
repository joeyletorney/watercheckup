/**
 * Verified drinking-water treatment certifications for shop cards.
 * Only listings read from NSF (info.nsf.org/Certified/DWTU), WQA Gold Seal,
 * or IAPMO R&T (pld.iapmo.org). Manufacturer "tested to
 * NSF" claims are not certifications.
 */

import { IAPMO_PLD_URL, whatsCertifiedForProduct } from '@/lib/whole-house-certifications';

export const CERT_VERIFIED_DATE = '2026-12-15';
export const CERT_VERIFIED_LABEL = 'December 15, 2026';

/** IAPMO's directory is a search SPA with no stable per-file URLs; file_info.asp 404s. */
export const IAPMO_FILE = (_fileNo: string) => IAPMO_PLD_URL;

export const NSF_DWTU_TRADE = (trade: string, standard: string) =>
  `https://info.nsf.org/Certified/DWTU/Listings.asp?TradeName=${encodeURIComponent(trade)}&Standard=${standard}`;

export type CertifierBody = 'NSF' | 'IAPMO' | 'WQA';

export type ProductCertListing = {
  certifier: CertifierBody;
  standard: string;
  fileNo?: string;
  listedModel?: string;
  replacementComponent?: string;
  contaminants: string[];
  sourceUrl: string;
  listingLabel: string;
  verifiedDate: string;
};

export type ProductCertification = {
  productId: number;
  /** Substring match against product name (longest match wins). */
  productMatch: string;
  listedModel: string;
  replacementComponent: string;
  rowLabel: 'Certified to reduce' | 'Certification';
  /** First sentence: certifying body and standards. No "NSF certified" when IAPMO/WQA is the body. */
  cardStandards: string;
  /** Short contaminant list for the card. Empty when there is no reduction listing. */
  cardContaminants: string;
  /** Paragraph for blog / conversion "What's certified" lines. */
  summary: string;
  /** Longer note inside Evidence and ongoing costs. */
  evidenceDetail: string;
  fullContaminants: string[];
  listings: ProductCertListing[];
};

const IAPMO = 'IAPMO' as const;
const NSF = 'NSF' as const;
const WQA = 'WQA' as const;

function listing(
  partial: Omit<ProductCertListing, 'verifiedDate'> & { verifiedDate?: string },
): ProductCertListing {
  return { verifiedDate: CERT_VERIFIED_DATE, ...partial };
}

export const PRODUCT_CERTIFICATIONS: ProductCertification[] = [
  {
    productId: 10,
    productMatch: 'ZeroWater 10-Cup',
    listedModel: 'ZEROP10',
    replacementComponent: 'ZEROFXX',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by IAPMO to NSF/ANSI 42, 53, and 401 (listed model ZEROP10).',
    cardContaminants: 'Key reductions: chlorine, lead, Total PFAS, fluoride, mercury, hexavalent chromium.',
    summary:
      'Certified by IAPMO to NSF/ANSI 42, 53, and 401 for listed model ZEROP10 with replacement filter ZEROFXX. Key reductions include chlorine, lead, Total PFAS, fluoride, mercury, cadmium, copper, and hexavalent chromium. NSF International has no ZeroWater drinking-water treatment listing for this model.',
    evidenceDetail:
      'The Amazon listing linked from this card is Culligan model ZEROP10 with replacement filter ZEROFXX, not the older ZP-010 / ZR-001 cartridge. IAPMO R&T W-17154 lists chlorine, taste, odor, and zinc (NSF/ANSI 42). W-17155 lists cadmium, copper, fluoride, lead, mercury, Total PFAS, and hexavalent chromium (NSF/ANSI 53). W-17156 lists named NSF/ANSI 401 compounds (BPA, DEET, ibuprofen, and others); microplastics is not on that listing. NSF DWTU search for ZeroWater returned no matching treatment listing. TDS reduction is a manufacturer claim, not a certified listing.',
    fullContaminants: [
      'NSF/ANSI 42 (IAPMO W-17154): chlorine, taste, odor, zinc',
      'NSF/ANSI 53 (IAPMO W-17155): cadmium, copper, fluoride, lead, mercury, Total PFAS, hexavalent chromium',
      'NSF/ANSI 401 (IAPMO W-17156): atenolol, bisphenol A, carbamazepine, DEET, estrone, ibuprofen, linuron, meprobamate, metolachlor, naproxen, nonylphenol, phenytoin, trimethoprim',
    ],
    listings: [
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 42',
        fileNo: 'W-17154',
        listedModel: 'ZEROP10',
        replacementComponent: 'ZEROFXX',
        contaminants: ['chlorine', 'taste', 'odor', 'zinc'],
        sourceUrl: IAPMO_FILE('0017154'),
        listingLabel: 'IAPMO R&T W-17154 (NSF/ANSI 42)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 53',
        fileNo: 'W-17155',
        listedModel: 'ZEROP10',
        replacementComponent: 'ZEROFXX',
        contaminants: ['cadmium', 'copper', 'fluoride', 'lead', 'mercury', 'Total PFAS', 'hexavalent chromium'],
        sourceUrl: IAPMO_FILE('0017155'),
        listingLabel: 'IAPMO R&T W-17155 (NSF/ANSI 53)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 401',
        fileNo: 'W-17156',
        listedModel: 'ZEROP10',
        replacementComponent: 'ZEROFXX',
        contaminants: [
          'atenolol',
          'bisphenol A',
          'carbamazepine',
          'DEET',
          'estrone',
          'ibuprofen',
          'linuron',
          'meprobamate',
          'metolachlor',
          'naproxen',
          'nonylphenol',
          'phenytoin',
          'trimethoprim',
        ],
        sourceUrl: IAPMO_FILE('0017156'),
        listingLabel: 'IAPMO R&T W-17156 (NSF/ANSI 401)',
      }),
    ],
  },
  {
    productId: 11,
    productMatch: 'PUR PLUS 11-Cup',
    listedModel: 'PPT111W',
    replacementComponent: 'PPF951K',
    rowLabel: 'Certified to reduce',
    cardStandards:
      'Certified by NSF to NSF/ANSI 42, 53, and 401. WQA and IAPMO list NSF/ANSI 53 for lead; IAPMO lists Total PFAS.',
    cardContaminants: 'Key reductions: chlorine, lead, Total PFAS, mercury, copper, microplastics.',
    summary:
      'NSF lists the PUR PLUS pitcher (PPT111W) with PPF951K to NSF/ANSI 42, 53, and 401. NSF\'s own NSF/ANSI 53 listing does not include lead or PFAS. WQA Gold Seal lists NSF/ANSI 53 for lead. IAPMO R&T W-29904 lists NSF/ANSI 53 for lead and Total PFAS. Claims apply to the PLUS cartridge (PPF951K), not the basic PPF900Z.',
    evidenceDetail:
      'Match the PLUS cartridge, model PPF951K. NSF DWTU (Kaz USA) lists PPT111W / PPF951K to NSF/ANSI 42 (chlorine, taste and odor, particulate, zinc), NSF/ANSI 53 (mercury, copper, cadmium, benzene, and other VOCs, not lead or PFAS), and NSF/ANSI 401 (microplastics, BPA, and named pharmaceuticals). WQA Gold Seal lists PPT111W with PPF951Kx to NSF/ANSI 53 for lead, mercury, copper, cadmium, and several organics. IAPMO R&T W-29904 lists PPF951K for lead and Total PFAS under NSF/ANSI 53. The basic PPF900Z cartridge is not listed for lead or Total PFAS.',
    fullContaminants: [
      'NSF/ANSI 42 (NSF): chlorine, taste and odor, particulate Class I, zinc',
      'NSF/ANSI 53 (NSF): benzene, cadmium, carbon tetrachloride, copper, ethylbenzene, mercury, methoxychlor, simazine, tetrachloroethylene, toluene, xylenes (not lead or PFAS)',
      'NSF/ANSI 53 (WQA): benzene, cadmium, carbon tetrachloride, copper, lead, mercury, simazine, tetrachloroethylene',
      'NSF/ANSI 53 (IAPMO W-29904): lead, Total PFAS, mercury, copper, cadmium, benzene, and other listed organics',
      'NSF/ANSI 401 (NSF): microplastics, bisphenol A, estrone, ibuprofen, naproxen, nonylphenol, phenytoin, linuron, trimethoprim',
    ],
    listings: [
      listing({
        certifier: NSF,
        standard: 'NSF/ANSI 42',
        listedModel: 'PPT111W',
        replacementComponent: 'PPF951K',
        contaminants: ['chlorine', 'taste and odor', 'particulate Class I', 'zinc'],
        sourceUrl: NSF_DWTU_TRADE('PPF951K', '042'),
        listingLabel: 'NSF DWTU listing for PPF951K (NSF/ANSI 42)',
      }),
      listing({
        certifier: NSF,
        standard: 'NSF/ANSI 53',
        listedModel: 'PPT111W',
        replacementComponent: 'PPF951K',
        contaminants: [
          'benzene',
          'cadmium',
          'carbon tetrachloride',
          'copper',
          'ethylbenzene',
          'mercury',
          'methoxychlor',
          'simazine',
          'tetrachloroethylene',
          'toluene',
          'xylenes',
        ],
        sourceUrl: NSF_DWTU_TRADE('PPF951K', '053'),
        listingLabel: 'NSF DWTU listing for PPF951K (NSF/ANSI 53)',
      }),
      listing({
        certifier: NSF,
        standard: 'NSF/ANSI 401',
        listedModel: 'PPT111W',
        replacementComponent: 'PPF951K',
        contaminants: [
          'microplastics',
          'bisphenol A',
          'estrone',
          'ibuprofen',
          'naproxen',
          'nonylphenol',
          'phenytoin',
          'linuron',
          'trimethoprim',
        ],
        sourceUrl: NSF_DWTU_TRADE('PPF951K', '401'),
        listingLabel: 'NSF DWTU listing for PPF951K (NSF/ANSI 401)',
      }),
      listing({
        certifier: WQA,
        standard: 'NSF/ANSI 53',
        listedModel: 'PPT111W',
        replacementComponent: 'PPF951Kx',
        contaminants: ['benzene', 'cadmium', 'carbon tetrachloride', 'copper', 'lead', 'mercury', 'simazine', 'tetrachloroethylene'],
        sourceUrl: 'https://find.wqa.org/find-products/ctl/detail/mid/1054/cid/kaz_usa_inc/sid/3/keyword/ppt111w',
        listingLabel: 'WQA Gold Seal listing for PPT111W / PPF951K (NSF/ANSI 53)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 53',
        fileNo: 'W-29904',
        listedModel: 'PPT111W',
        replacementComponent: 'PPF951K',
        contaminants: ['lead', 'Total PFAS', 'mercury', 'copper', 'cadmium', 'benzene'],
        sourceUrl: IAPMO_FILE('0029904'),
        listingLabel: 'IAPMO R&T W-29904 (NSF/ANSI 53)',
      }),
    ],
  },
  {
    productId: 31,
    productMatch: 'AquaTru Classic',
    listedModel: 'AT2000',
    replacementComponent: 'AT2002, AT2003, AT2004',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by IAPMO to NSF/ANSI 42, 53, 58, and 401.',
    cardContaminants: 'Key reductions: chlorine, PFOA/PFOS, lead, arsenic, nitrate, fluoride, VOCs, microplastics.',
    summary:
      'Certified by IAPMO to NSF/ANSI 42, 53, 58, and 401 for AquaTru Classic models AT2000 through AT2050. Key reductions include chlorine, chloramine, VOCs, PFOA/PFOS, lead, arsenic (pentavalent, up to 50 ppb), nitrate/nitrite, fluoride, and microplastics. NSF International has no AquaTru DWTU listing.',
    evidenceDetail:
      'IAPMO R&T lists Classic models AT2000, AT2010, AT2020, AT2030, AT2040, and AT2050. W-10188 (NSF/ANSI 42) covers aesthetic chlorine, chloramine, and particulate Class I. W-10193 (NSF/ANSI 53) covers VOC, PFOA, and PFOS with filters AT2003/AT2004. W-10194 (NSF/ANSI 58) covers TDS, barium, chromium, copper, fluoride, lead, radium 226/228, selenium, cysts, pentavalent arsenic at or below 50 ppb, perchlorate, and nitrate/nitrite with RO filter AT2002. W-10195 (NSF/ANSI 401) covers microplastics and named emerging contaminants. NSF DWTU search for AquaTru returned no matching products.',
    fullContaminants: [
      'NSF/ANSI 42 (IAPMO W-10188): aesthetic chlorine, chloramine, particulate Class I',
      'NSF/ANSI 53 (IAPMO W-10193): VOC, PFOA, PFOS',
      'NSF/ANSI 58 (IAPMO W-10194): TDS, barium, chromium, copper, fluoride, lead, radium 226/228, selenium, cysts, pentavalent arsenic (up to 50 ppb), perchlorate, nitrate/nitrite',
      'NSF/ANSI 401 (IAPMO W-10195): microplastics, bisphenol A, estrone, ibuprofen, naproxen, nonylphenol, phenytoin, linuron, trimethoprim, DEET, and other named 401 compounds',
    ],
    listings: [
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 42',
        fileNo: 'W-10188',
        listedModel: 'AT2000',
        replacementComponent: 'AT2001, AT2003, AT2004',
        contaminants: ['aesthetic chlorine', 'chloramine', 'particulate Class I'],
        sourceUrl: IAPMO_FILE('0010188'),
        listingLabel: 'IAPMO R&T W-10188 (NSF/ANSI 42)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 53',
        fileNo: 'W-10193',
        listedModel: 'AT2000',
        replacementComponent: 'AT2003, AT2004',
        contaminants: ['VOC', 'PFOA', 'PFOS'],
        sourceUrl: IAPMO_FILE('0010193'),
        listingLabel: 'IAPMO R&T W-10193 (NSF/ANSI 53)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 58',
        fileNo: 'W-10194',
        listedModel: 'AT2000',
        replacementComponent: 'AT2002',
        contaminants: [
          'TDS',
          'barium',
          'chromium',
          'copper',
          'fluoride',
          'lead',
          'radium 226/228',
          'selenium',
          'cysts',
          'pentavalent arsenic (up to 50 ppb)',
          'perchlorate',
          'nitrate/nitrite',
        ],
        sourceUrl: IAPMO_FILE('0010194'),
        listingLabel: 'IAPMO R&T W-10194 (NSF/ANSI 58)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 401',
        fileNo: 'W-10195',
        listedModel: 'AT2000',
        replacementComponent: 'AT2003, AT2004',
        contaminants: ['microplastics', 'bisphenol A', 'estrone', 'ibuprofen', 'naproxen', 'nonylphenol', 'phenytoin'],
        sourceUrl: IAPMO_FILE('0010195'),
        listingLabel: 'IAPMO R&T W-10195 (NSF/ANSI 401)',
      }),
    ],
  },
  {
    productId: 23,
    productMatch: 'SK99',
    listedModel: 'SK99',
    replacementComponent: 'M3001, M3002, M3003',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by IAPMO to NSF/ANSI 42 and 53 (listed model SK99).',
    cardContaminants: 'Key reductions: chlorine, lead, cysts.',
    summary:
      'Certified by IAPMO to NSF/ANSI 42 and 53 for listed model SK99 with replacement cartridges M3001, M3002, and M3003. Key reductions are chlorine, particulate Class I, lead, and cysts. Not listed for PFOA/PFOS, chloramine, or fluoride. NSF International has no Frizzlife DWTU listing.',
    evidenceDetail:
      'IAPMO R&T lists model SK99 (the SK99-NEW kit uses the same M3001, M3002, and M3003 cartridges). W-11830 (NSF/ANSI 42) covers chlorine and particulate Class I. W-11831 (NSF/ANSI 53) covers lead and cysts. VOC is an elective NSF/ANSI 53 claim only when it appears in the reduction-claims column; SK99\'s listed claims are lead and cyst only. Manufacturer pages that name chloramine, fluoride, or PFOA/PFOS are not IAPMO reduction listings. NSF DWTU search for Frizzlife returned no matching products.',
    fullContaminants: [
      'NSF/ANSI 42 (IAPMO W-11830): chlorine, particulate Class I',
      'NSF/ANSI 53 (IAPMO W-11831): lead, cysts',
    ],
    listings: [
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 42',
        fileNo: 'W-11830',
        listedModel: 'SK99',
        replacementComponent: 'M3001, M3002, M3003',
        contaminants: ['chlorine', 'particulate Class I'],
        sourceUrl: IAPMO_FILE('0011830'),
        listingLabel: 'IAPMO R&T W-11830 (NSF/ANSI 42)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 53',
        fileNo: 'W-11831',
        listedModel: 'SK99',
        replacementComponent: 'M3001, M3002, M3003',
        contaminants: ['lead', 'cysts'],
        sourceUrl: IAPMO_FILE('0011831'),
        listingLabel: 'IAPMO R&T W-11831 (NSF/ANSI 53)',
      }),
    ],
  },
  {
    productId: 47,
    productMatch: 'G3P600',
    listedModel: 'WD-G3P600',
    replacementComponent: 'WD-G3-CB, WD-G3P600-RO',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by IAPMO to NSF/ANSI 42, 53, and 58.',
    cardContaminants: 'Key reductions: chlorine, PFOA/PFOS, fluoride, TDS, cadmium, hexavalent chromium, selenium.',
    summary:
      'Certified by IAPMO to NSF/ANSI 42, 53, and 58 for WD-G3P600. Key reductions include chlorine (WC-14301), PFOA/PFOS (WC-14805), and TDS, fluoride, cadmium, hexavalent chromium, and selenium (WC-13976). Not a certified lead listing. NSF International has no G3P600 DWTU listing.',
    evidenceDetail:
      'IAPMO R&T WC-14301 (NSF/ANSI 42) lists WD-G3P600 with WD-G3-CB for chlorine. WC-14805 (NSF/ANSI 53) lists PFOA/PFOS only for that carbon stage. WC-13976 (NSF/ANSI 58) lists WD-G3P600 with WD-G3P600-RO for TDS, fluoride, cadmium, hexavalent chromium, and selenium. The G3P800 row on the same 58 file adds barium and radium; those claims are not on the G3P600 row. Lead is not a listed reduction claim for WD-G3P600. NSF DWTU search for G3P600 returned no matching products.',
    fullContaminants: [
      'NSF/ANSI 42 (IAPMO WC-14301): chlorine',
      'NSF/ANSI 53 (IAPMO WC-14805): PFOA/PFOS',
      'NSF/ANSI 58 (IAPMO WC-13976): TDS, fluoride, cadmium, hexavalent chromium, selenium',
    ],
    listings: [
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 42',
        fileNo: 'WC-14301',
        listedModel: 'WD-G3P600',
        replacementComponent: 'WD-G3-CB',
        contaminants: ['chlorine'],
        sourceUrl: IAPMO_FILE('0014301'),
        listingLabel: 'IAPMO R&T WC-14301 (NSF/ANSI 42)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 53',
        fileNo: 'WC-14805',
        listedModel: 'WD-G3P600',
        replacementComponent: 'WD-G3-CB',
        contaminants: ['PFOA/PFOS'],
        sourceUrl: IAPMO_FILE('0014805'),
        listingLabel: 'IAPMO R&T WC-14805 (NSF/ANSI 53)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 58',
        fileNo: 'WC-13976',
        listedModel: 'WD-G3P600',
        replacementComponent: 'WD-G3P600-RO',
        contaminants: ['TDS', 'fluoride', 'cadmium', 'hexavalent chromium', 'selenium'],
        sourceUrl: IAPMO_FILE('0013976'),
        listingLabel: 'IAPMO R&T WC-13976 (NSF/ANSI 58)',
      }),
    ],
  },
  {
    productId: 25,
    productMatch: 'Epic Smart Shield',
    listedModel: 'EWFESS4-DC',
    replacementComponent: 'EWFESS4',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by IAPMO to NSF/ANSI 42, 53, and 401.',
    cardContaminants: 'Key reductions: chlorine, chloramine, lead, cysts, mercury, VOCs.',
    summary:
      'Certified by IAPMO to NSF/ANSI 42, 53, and 401 for model EWFESS4-DC with replacement filter EWFESS4. Key reductions include chlorine, chloramine, lead, cysts, mercury, and VOCs. Not a PFOA/PFOS listing. NSF lists other Epic bottle-filter components for materials only, not this under-sink reduction listing.',
    evidenceDetail:
      'IAPMO R&T WP-10569 (NSF/ANSI 42) lists EWFESS4-DC / EWFESS4 for chloramine, chlorine, taste and odor, and particulate Class I. WP-10570 (NSF/ANSI 53) lists asbestos, cysts, lead, mercury, MTBE, turbidity, and VOC. WP-10571 (NSF/ANSI 401) lists bisphenol A, estrone, ibuprofen, naproxen, nonyl phenol, and phenytoin; microplastics is not on that 401 listing. PFOA/PFOS is not a listed claim. NSF DWTU listings for Epic Water Filters cover bottle-filter components for materials only, not Smart Shield contaminant reduction.',
    fullContaminants: [
      'NSF/ANSI 42 (IAPMO WP-10569): chloramine, chlorine, taste and odor, particulate Class I',
      'NSF/ANSI 53 (IAPMO WP-10570): asbestos, cysts, lead, mercury, MTBE, turbidity, VOC',
      'NSF/ANSI 401 (IAPMO WP-10571): bisphenol A, estrone, ibuprofen, naproxen, nonyl phenol, phenytoin',
    ],
    listings: [
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 42',
        fileNo: 'WP-10569',
        listedModel: 'EWFESS4-DC',
        replacementComponent: 'EWFESS4',
        contaminants: ['chloramine', 'chlorine', 'taste and odor', 'particulate Class I'],
        sourceUrl: IAPMO_FILE('0010569'),
        listingLabel: 'IAPMO R&T WP-10569 (NSF/ANSI 42)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 53',
        fileNo: 'WP-10570',
        listedModel: 'EWFESS4-DC',
        replacementComponent: 'EWFESS4',
        contaminants: ['asbestos', 'cysts', 'lead', 'mercury', 'MTBE', 'turbidity', 'VOC'],
        sourceUrl: IAPMO_FILE('0010570'),
        listingLabel: 'IAPMO R&T WP-10570 (NSF/ANSI 53)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 401',
        fileNo: 'WP-10571',
        listedModel: 'EWFESS4-DC',
        replacementComponent: 'EWFESS4',
        contaminants: ['bisphenol A', 'estrone', 'ibuprofen', 'naproxen', 'nonyl phenol', 'phenytoin'],
        sourceUrl: IAPMO_FILE('0010571'),
        listingLabel: 'IAPMO R&T WP-10571 (NSF/ANSI 401)',
      }),
    ],
  },
  {
    productId: 19,
    productMatch: 'WGB32B',
    listedModel: 'WGB32B',
    replacementComponent: '',
    rowLabel: 'Certification',
    cardStandards: 'Manufacturer-tested, not certified.',
    cardContaminants: '',
    summary:
      'Manufacturer-tested, not certified. NSF’s drinking-water treatment listings for iSpring are NSF/ANSI 58 reverse osmosis systems, not this whole-house carbon chain.',
    evidenceDetail:
      'No NSF, WQA, or IAPMO contaminant-reduction listing for WGB32B. Chlorine and related percentages on the product page are manufacturer tests, not a certified reduction claim. NSF DWTU listings for iSpring cover reverse osmosis (NSF/ANSI 58), not this three-stage carbon system.',
    fullContaminants: [],
    listings: [
      listing({
        certifier: NSF,
        standard: 'No reduction listing',
        contaminants: [],
        sourceUrl: 'https://info.nsf.org/Certified/DWTU/Listings.asp?CompanyName=iSpring',
        listingLabel: 'NSF iSpring DWTU listings',
      }),
    ],
  },
  {
    productId: 32,
    productMatch: 'WH-1000-B',
    listedModel: 'WH-1000-B',
    replacementComponent: '',
    rowLabel: 'Certification',
    cardStandards: 'No NSF, WQA, or IAPMO contaminant-reduction listing for WH-1000-B.',
    cardContaminants: '',
    summary:
      'No NSF/WQA/IAPMO contaminant-reduction listing for WH-1000-B. WQA lists materials only to NSF/ANSI/CAN 61 and CSA B483.1. Chlorine “tested to NSF/ANSI 42” is manufacturer-tested, not certified. Not a PFAS or chloramine certified system.',
    evidenceDetail:
      'No NSF, WQA, or IAPMO contaminant-reduction listing for WH-1000-B. WQA lists materials only to NSF/ANSI/CAN 61 and CSA B483.1. Chlorine “tested to NSF/ANSI 42” is manufacturer-tested, not certified. Do not transfer EQ-1000 or HealthShield claims to this model.',
    fullContaminants: [],
    listings: [
      listing({
        certifier: WQA,
        standard: 'NSF/ANSI/CAN 61 (materials)',
        contaminants: [],
        sourceUrl: 'https://www.wqa.org/find-products',
        listingLabel: 'WQA product directory',
      }),
    ],
  },
  {
    productId: 33,
    productMatch: 'WH300SCKS',
    listedModel: 'WH300SCKS',
    replacementComponent: '',
    rowLabel: 'Certification',
    cardStandards: 'WQA lists NSF/ANSI 372 lead-free materials only, not contaminant reduction.',
    cardContaminants: '',
    summary:
      'No NSF drinking-water treatment listing for contaminant reduction. WQA lists NSF/ANSI 372 lead-free materials only. Chlorine, chloramine, and heavy-metal percentages are manufacturer-tested, not certified.',
    evidenceDetail:
      'No NSF drinking-water treatment listing for contaminant reduction. WQA lists NSF/ANSI 372 lead-free materials only. Chlorine, chloramine, and heavy-metal percentages are manufacturer-tested, not certified.',
    fullContaminants: [],
    listings: [
      listing({
        certifier: WQA,
        standard: 'NSF/ANSI 372 (materials)',
        contaminants: [],
        sourceUrl: 'https://www.wqa.org/find-products',
        listingLabel: 'WQA product directory',
      }),
    ],
  },
  {
    productId: 24,
    productMatch: 'MK99',
    listedModel: 'MK99',
    replacementComponent: 'FZ-2',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by IAPMO to NSF/ANSI 42 and 53 (listed model MK99).',
    cardContaminants: 'Key reductions: chlorine, lead, cysts.',
    summary:
      'Certified by IAPMO to NSF/ANSI 42 and 53 for listed model MK99 with replacement cartridge FZ-2. Key reductions are chlorine, taste and odor, particulate Class I, lead, and cysts. Not listed for PFOA/PFOS, chloramine, or fluoride. NSF International has no Frizzlife DWTU listing.',
    evidenceDetail:
      'IAPMO R&T lists MK99 on the same files as SK99. W-11830 (NSF/ANSI 42) covers chlorine, taste and odor, and particulate Class I. W-11831 (NSF/ANSI 53) covers lead and cysts. Manufacturer pages that name mercury, VOCs, or PFAS are not IAPMO reduction listings. NSF DWTU search for Frizzlife returned no matching products.',
    fullContaminants: [
      'NSF/ANSI 42 (IAPMO W-11830): chlorine, taste and odor, particulate Class I',
      'NSF/ANSI 53 (IAPMO W-11831): lead, cysts',
    ],
    listings: [
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 42',
        fileNo: 'W-11830',
        listedModel: 'MK99',
        replacementComponent: 'FZ-2',
        contaminants: ['chlorine', 'taste and odor', 'particulate Class I'],
        sourceUrl: IAPMO_FILE('0011830'),
        listingLabel: 'IAPMO R&T W-11830 (NSF/ANSI 42)',
      }),
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 53',
        fileNo: 'W-11831',
        listedModel: 'MK99',
        replacementComponent: 'FZ-2',
        contaminants: ['lead', 'cysts'],
        sourceUrl: IAPMO_FILE('0011831'),
        listingLabel: 'IAPMO R&T W-11831 (NSF/ANSI 53)',
      }),
    ],
  },
  {
    productId: 9,
    productMatch: 'Clearly Filtered',
    listedModel: 'Filtered Water Pitcher',
    replacementComponent: 'Pitcher Replacement Filter',
    rowLabel: 'Certified to reduce',
    cardStandards:
      'Certified by NSF to NSF/ANSI 42. NSF/ANSI/CAN 372 is lead-free materials, not lead reduction.',
    cardContaminants: 'Key reductions: chlorine, taste and odor.',
    summary:
      'Certified by NSF to NSF/ANSI 42 for chlorine, taste, and odor. NSF/ANSI/CAN 372 is a materials lead-content mark, not lead removal. Broader PFAS and lead figures on Clearly Filtered pages are published laboratory tests, not NSF 53, 58, 401, or P473 listings.',
    evidenceDetail:
      'NSF DWTU lists Clearly Filtered’s pour-through pitcher under NSF/ANSI 42 for chlorine reduction and taste and odor reduction, with a 100-gallon service cycle. The same listing footnotes NSF/ANSI/CAN 372 lead-free materials. NSF has no Clearly Filtered NSF/ANSI 53, 58, 401, or P473 reduction listing.',
    fullContaminants: [
      'NSF/ANSI 42 (NSF): chlorine, taste and odor',
      'NSF/ANSI/CAN 372 (NSF): lead-free materials only, not contaminant reduction',
    ],
    listings: [
      listing({
        certifier: NSF,
        standard: 'NSF/ANSI 42',
        listedModel: 'Filtered Water Pitcher',
        replacementComponent: 'Pitcher Replacement Filter',
        contaminants: ['chlorine', 'taste and odor'],
        sourceUrl: 'https://info.nsf.org/Certified/DWTU/Listings.asp?CompanyName=Clearly+Filtered',
        listingLabel: 'NSF DWTU listing for Clearly Filtered (NSF/ANSI 42)',
      }),
    ],
  },
  {
    productId: 101,
    productMatch: 'OB06',
    listedModel: 'Tidal OB63 / Pacifica OB41',
    replacementComponent: 'OB06',
    rowLabel: 'Certified to reduce',
    cardStandards:
      'Certified by NSF to NSF/ANSI 53 for listed Tidal and Pacifica pitchers with the OB06 Elite cartridge.',
    cardContaminants: 'Key reductions: lead.',
    summary:
      'Certified by NSF to NSF/ANSI 53 for lead reduction on Tidal (OB63/OB06) and Pacifica (OB41/OB06) pitchers with the OB06 cartridge. NSF DWTU search for OB06 under NSF/ANSI 42 returned no matching products. PFOA/PFOS is not an NSF reduction listing for OB06.',
    evidenceDetail:
      'NSF DWTU lists Tidal Model OB63/OB06 and Pacifica Model OB41/OB06 with replacement element OB06 under NSF/ANSI 53 for lead reduction at 120 gallons. Buy the Elite OB06 cartridge, not an Original cartridge. NSF search for OB06 under NSF/ANSI 42 returned no matching products. There is no NSF PFOA/PFOS listing for this cartridge.',
    fullContaminants: ['NSF/ANSI 53 (NSF): lead'],
    listings: [
      listing({
        certifier: NSF,
        standard: 'NSF/ANSI 53',
        listedModel: 'Tidal OB63 / Pacifica OB41',
        replacementComponent: 'OB06',
        contaminants: ['lead'],
        sourceUrl: NSF_DWTU_TRADE('OB06', '053'),
        listingLabel: 'NSF DWTU listing for OB06 (NSF/ANSI 53)',
      }),
    ],
  },
  {
    productId: 13,
    productMatch: 'Vertical Faucet',
    listedModel: 'PFM200B',
    replacementComponent: 'RF-9999',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by NSF to NSF/ANSI 42, 53, and 401 (listed model PFM200B).',
    cardContaminants: 'Key reductions: chlorine, lead, mercury, VOCs, asbestos, microplastics.',
    summary:
      'Certified by NSF to NSF/ANSI 42, 53, and 401 for PUR PFM200B with replacement filter RF-9999. Key reductions include chlorine, lead, mercury, asbestos, VOCs, and microplastics. This faucet listing is not a PFOA/PFOS or Total PFAS listing.',
    evidenceDetail:
      'NSF DWTU lists PUR PFM200B with RF-9999. NSF/ANSI 42 covers chlorine, taste and odor, and particulate Class I. NSF/ANSI 53 covers asbestos, chlordane, lead, mercury, toxaphene, and VOC. NSF/ANSI 401 covers microplastics and named emerging compounds. PFOA/PFOS is not on this faucet listing. The pitcher PLUS cartridge (PPF951K) is a different listing.',
    fullContaminants: [
      'NSF/ANSI 42 (NSF): chlorine, taste and odor, particulate Class I',
      'NSF/ANSI 53 (NSF): asbestos, chlordane, lead, mercury, toxaphene, VOC',
      'NSF/ANSI 401 (NSF): microplastics, bisphenol A, estrone, naproxen, phenytoin, and other named 401 compounds',
    ],
    listings: [
      listing({
        certifier: NSF,
        standard: 'NSF/ANSI 42',
        listedModel: 'PFM200B',
        replacementComponent: 'RF-9999',
        contaminants: ['chlorine', 'taste and odor', 'particulate Class I'],
        sourceUrl: 'https://info.nsf.org/Certified/DWTU/Listings.asp?TradeName=PFM200',
        listingLabel: 'NSF DWTU listing for PFM200B (NSF/ANSI 42)',
      }),
      listing({
        certifier: NSF,
        standard: 'NSF/ANSI 53',
        listedModel: 'PFM200B',
        replacementComponent: 'RF-9999',
        contaminants: ['asbestos', 'chlordane', 'lead', 'mercury', 'toxaphene', 'VOC'],
        sourceUrl: 'https://info.nsf.org/Certified/DWTU/Listings.asp?TradeName=PFM200',
        listingLabel: 'NSF DWTU listing for PFM200B (NSF/ANSI 53)',
      }),
      listing({
        certifier: NSF,
        standard: 'NSF/ANSI 401',
        listedModel: 'PFM200B',
        replacementComponent: 'RF-9999',
        contaminants: ['microplastics', 'bisphenol A', 'estrone', 'naproxen', 'phenytoin'],
        sourceUrl: 'https://info.nsf.org/Certified/DWTU/Listings.asp?TradeName=PFM200',
        listingLabel: 'NSF DWTU listing for PFM200B (NSF/ANSI 401)',
      }),
    ],
  },
  {
    productId: 14,
    productMatch: 'Elite Advanced Faucet',
    listedModel: 'FF-100 / SAFF-100',
    replacementComponent: 'FR-200',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by WQA to NSF/ANSI 42 and 53 (listed models FF-100 and SAFF-100).',
    cardContaminants: 'Key reductions: chlorine, lead, asbestos, VOCs.',
    summary:
      'Certified by WQA to NSF/ANSI 42 and 53 for Brita faucet models FF-100 and SAFF-100 with replacement filter FR-200. Key reductions include chlorine, lead, asbestos, chlordane, toxaphene, and VOC (as chloroform). Not a PFOA/PFOS listing.',
    evidenceDetail:
      'WQA Gold Seal lists Brita Faucet Filtration System FF-100 and SAFF-100 with FR-200. NSF/ANSI 42 covers aesthetic chlorine, particulate Class I, and taste and odor. NSF/ANSI 53 covers asbestos, chlordane, lead, toxaphene, and VOC (as chloroform). NSF DWTU was not used as the certifying body for this faucet. PFOA/PFOS is not on the WQA 53 row.',
    fullContaminants: [
      'NSF/ANSI 42 (WQA): aesthetic chlorine, particulate Class I, taste and odor',
      'NSF/ANSI 53 (WQA): asbestos, chlordane, lead, toxaphene, VOC (as chloroform)',
    ],
    listings: [
      listing({
        certifier: WQA,
        standard: 'NSF/ANSI 42',
        listedModel: 'FF-100 / SAFF-100',
        replacementComponent: 'FR-200',
        contaminants: ['aesthetic chlorine', 'particulate Class I', 'taste and odor'],
        sourceUrl: 'https://find.wqa.org/find-products/ctl/detail/mid/1054/cid/brita_lp/sid/1/keyword/FF-100',
        listingLabel: 'WQA Gold Seal listing for FF-100 / SAFF-100 (NSF/ANSI 42)',
      }),
      listing({
        certifier: WQA,
        standard: 'NSF/ANSI 53',
        listedModel: 'FF-100 / SAFF-100',
        replacementComponent: 'FR-200',
        contaminants: ['asbestos', 'chlordane', 'lead', 'toxaphene', 'VOC (as chloroform)'],
        sourceUrl: 'https://find.wqa.org/find-products/ctl/detail/mid/1054/cid/brita_lp/sid/3/keyword/brita',
        listingLabel: 'WQA Gold Seal listing for FF-100 / SAFF-100 (NSF/ANSI 53)',
      }),
    ],
  },
  {
    productId: 102,
    productMatch: 'Claryum',
    listedModel: 'AQ-6300M',
    replacementComponent: 'AQ-C3M-R',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by WQA to NSF/ANSI 42 and 53 (listed model AQ-6300M).',
    cardContaminants: 'Key reductions: chlorine, chloramine, lead, PFOA, PFOS, VOCs.',
    summary:
      'Certified by WQA to NSF/ANSI 42 and 53 for Claryum 3-Stage Max Flow AQ-6300M with replacement set AQ-C3M-R. Key reductions include chlorine, chloramine, lead, PFOA, PFOS, asbestos, cysts, mercury, and VOC. NSF International DWTU search for Aquasana returned UV systems only, not this under-sink carbon unit.',
    evidenceDetail:
      'WQA Gold Seal lists Claryum 3-Stage Max Flow AQ-6300M with AQ-C3M-R. NSF/ANSI 42 covers aesthetic chloramine, aesthetic chlorine, particulate Class I, and taste and odor. NSF/ANSI 53 covers asbestos, cyst, lead, mercury, MTBE, PFOA, PFOS, turbidity, and VOC (as chloroform). A WQA NSF/ANSI 401 directory search for AQ-6300M returned no matching products, so 401 is not treated as a verified listing here. NSF DWTU search for Aquasana lists NSF/ANSI 55 UV units, not AQ-6300M.',
    fullContaminants: [
      'NSF/ANSI 42 (WQA): aesthetic chloramine, aesthetic chlorine, particulate Class I, taste and odor',
      'NSF/ANSI 53 (WQA): asbestos, cyst, lead, mercury, MTBE, PFOA, PFOS, turbidity, VOC (as chloroform)',
    ],
    listings: [
      listing({
        certifier: WQA,
        standard: 'NSF/ANSI 42',
        listedModel: 'AQ-6300M',
        replacementComponent: 'AQ-C3M-R',
        contaminants: ['aesthetic chloramine', 'aesthetic chlorine', 'particulate Class I', 'taste and odor'],
        sourceUrl: 'https://find.wqa.org/find-products/ctl/detail/mid/1054/cid/aquasana_inc/sid/1?keyword=aq-6300m',
        listingLabel: 'WQA Gold Seal listing for AQ-6300M (NSF/ANSI 42)',
      }),
      listing({
        certifier: WQA,
        standard: 'NSF/ANSI 53',
        listedModel: 'AQ-6300M',
        replacementComponent: 'AQ-C3M-R',
        contaminants: ['asbestos', 'cyst', 'lead', 'mercury', 'MTBE', 'PFOA', 'PFOS', 'turbidity', 'VOC (as chloroform)'],
        sourceUrl: 'https://find.wqa.org/find-products/ctl/detail/mid/1054/cid/aquasana_inc/sid/3?keyword=aq-6300m',
        listingLabel: 'WQA Gold Seal listing for AQ-6300M (NSF/ANSI 53)',
      }),
    ],
  },
  {
    productId: 103,
    productMatch: 'ROTL-A1000',
    listedModel: 'ROTL-A1000',
    replacementComponent: 'FI-ROA1000',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by IAPMO to NSF/ANSI 58 (listed model ROTL-A1000).',
    cardContaminants: 'Key reductions: TDS, PFOA, PFOS.',
    summary:
      'Certified by IAPMO to NSF/ANSI 58 for ROTL-A1000. Listed reductions are TDS, PFOA, and PFOS (WC-29791). Not a certified lead listing. NSF International has no APEC DWTU listing.',
    evidenceDetail:
      'IAPMO R&T WC-29791 lists ROTL-A1000 and ROTL-A1000ALK under NSF/ANSI 58 for TDS, PFOA, and PFOS. Lead is not on that reduction listing. NSF DWTU search for APEC returned no matching products. Manufacturer pages that name lead or arsenic as NSF 58 certified for this model are not the IAPMO reduction claims.',
    fullContaminants: ['NSF/ANSI 58 (IAPMO WC-29791): TDS, PFOA, PFOS'],
    listings: [
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI 58',
        fileNo: 'WC-29791',
        listedModel: 'ROTL-A1000',
        replacementComponent: 'FI-ROA1000',
        contaminants: ['TDS', 'PFOA', 'PFOS'],
        sourceUrl: IAPMO_FILE('0029791'),
        listingLabel: 'IAPMO R&T WC-29791 (NSF/ANSI 58)',
      }),
    ],
  },
  {
    productId: 104,
    productMatch: 'RO-90',
    listedModel: 'RO-90',
    replacementComponent: '1-SED10, 23-CAB10, MEM-90, 5-TCR',
    rowLabel: 'Certified to reduce',
    cardStandards: 'Certified by WQA to NSF/ANSI 58 (listed model RO-90).',
    cardContaminants: 'Key reductions: TDS, lead, arsenic V, fluoride, hexavalent chromium.',
    summary:
      'Certified by WQA to NSF/ANSI 58 for APEC RO-90. Key reductions include TDS, lead, arsenic (V) at a 300 ppb influent level, fluoride, hexavalent chromium, barium, cadmium, copper, radium 226/228, selenium, trivalent chromium, and turbidity. Not a PFOA/PFOS listing. NSF International has no APEC DWTU listing.',
    evidenceDetail:
      'WQA Gold Seal lists APEC RO-90 under NSF/ANSI 58 with replacement elements 1-SED10, 23-CAB10, MEM-90, and 5-TCR. Named claims are arsenic (V) at 300 ppb influent, barium, cadmium, copper, fluoride, hexavalent chromium, lead, radium 226/228, selenium, TDS, trivalent chromium, and turbidity. PFOA/PFOS is not on this row. APEC ROES-50 is a different model with a narrower listing. NSF DWTU search for APEC returned no matching products.',
    fullContaminants: [
      'NSF/ANSI 58 (WQA): arsenic (V) (300 ppb influent), barium, cadmium, copper, fluoride, hexavalent chromium, lead, radium 226/228, selenium, TDS, trivalent chromium, turbidity',
    ],
    listings: [
      listing({
        certifier: WQA,
        standard: 'NSF/ANSI 58',
        listedModel: 'RO-90',
        replacementComponent: '1-SED10, 23-CAB10, MEM-90, 5-TCR',
        contaminants: [
          'arsenic (V) (300 ppb influent)',
          'barium',
          'cadmium',
          'copper',
          'fluoride',
          'hexavalent chromium',
          'lead',
          'radium 226/228',
          'selenium',
          'TDS',
          'trivalent chromium',
          'turbidity',
        ],
        sourceUrl: 'https://find.wqa.org/find-products/ctl/detail/mid/1054/cid/apec_water_systems/sid/5?keyword=RO-90',
        listingLabel: 'WQA Gold Seal listing for RO-90 (NSF/ANSI 58)',
      }),
    ],
  },
  {
    productId: 105,
    productMatch: 'PT-07B',
    listedModel: 'WD-PT-07B',
    replacementComponent: 'WD-PF-01A',
    rowLabel: 'Certified to reduce',
    cardStandards:
      'Certified by NSF to NSF/ANSI 42. NSF/ANSI/CAN 372 is lead-free materials, not lead reduction.',
    cardContaminants: 'Key reductions: chlorine, taste and odor.',
    summary:
      'Certified by NSF to NSF/ANSI 42 for WD-PT-07B with replacement filters WD-PF-01A and WD-PF-01A Plus. Key reductions are chlorine, taste, and odor. NSF/ANSI/CAN 372 is materials only. PFOA/PFOS figures on Waterdrop pages are third-party lab tests, not an NSF 53 listing.',
    evidenceDetail:
      'NSF DWTU lists Waterdrop WD-PT-07B under NSF/ANSI 42 for chlorine reduction and taste and odor reduction, 200 gallons, with WD-PF-01A or WD-PF-01A Plus. NSF/ANSI/CAN 372 covers lead-free materials. NSF has no NSF/ANSI 53 lead or PFOA/PFOS listing for PT-07B.',
    fullContaminants: [
      'NSF/ANSI 42 (NSF): chlorine, taste and odor',
      'NSF/ANSI/CAN 372 (NSF): lead-free materials only, not contaminant reduction',
    ],
    listings: [
      listing({
        certifier: NSF,
        standard: 'NSF/ANSI 42',
        listedModel: 'WD-PT-07B',
        replacementComponent: 'WD-PF-01A',
        contaminants: ['chlorine', 'taste and odor'],
        sourceUrl: 'https://info.nsf.org/Certified/DWTU/Listings.asp?TradeName=PT-07B',
        listingLabel: 'NSF DWTU listing for WD-PT-07B (NSF/ANSI 42)',
      }),
    ],
  },
  {
    productId: 34,
    productMatch: 'WHF3T',
    listedModel: 'WHF3T-PG',
    replacementComponent: '',
    rowLabel: 'Certification',
    cardStandards: 'IAPMO R&T listing W-13936 to NSF/ANSI/CAN 372, lead-free materials only.',
    cardContaminants: '',
    summary:
      'IAPMO R&T listing W-13936 to NSF/ANSI/CAN 372-2022, lead-free materials only, not contaminant reduction. Chlorine reduction percentages are Waterdrop’s own third-party lab tests, not NSF/ANSI 42 or 53.',
    evidenceDetail:
      'IAPMO R&T W-13936 lists NSF/ANSI/CAN 372 lead-free materials for WHF3T. Chlorine, chloramine, VOC, and herbicide percentages on the product page are manufacturer or third-party lab tests, not NSF/ANSI 42 or 53 reduction listings.',
    fullContaminants: [],
    listings: [
      listing({
        certifier: IAPMO,
        standard: 'NSF/ANSI/CAN 372 (materials)',
        fileNo: 'W-13936',
        contaminants: [],
        sourceUrl: IAPMO_FILE('0013936'),
        listingLabel: 'IAPMO Product Listing Directory',
      }),
    ],
  },
];

function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function certificationForProductId(id: number): ProductCertification | undefined {
  return PRODUCT_CERTIFICATIONS.find((row) => row.productId === id);
}

export function certificationForProductName(product: string, brand = ''): ProductCertification | undefined {
  const haystack = normalizeName(`${brand} ${product}`);
  const matches = PRODUCT_CERTIFICATIONS.filter((row) => haystack.includes(normalizeName(row.productMatch)));
  if (!matches.length) return undefined;
  return matches.reduce((best, row) => (row.productMatch.length > best.productMatch.length ? row : best));
}

/** Blog / conversion "What's certified" line: POU listings first, then whole-house. */
export function verifiedCertificationSummary(product: string, brand = ''): string | undefined {
  return certificationForProductName(product, brand)?.summary ?? whatsCertifiedForProduct(product, brand);
}

export function userFacingCertCopy(): string[] {
  return PRODUCT_CERTIFICATIONS.flatMap((row) => [
    row.cardStandards,
    row.cardContaminants,
    row.summary,
    row.evidenceDetail,
    ...row.fullContaminants,
  ]);
}
