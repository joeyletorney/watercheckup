import { GUIDE_SOURCES } from './commercial-guide-sources';
import { WATERDROP_G3P600_URL } from '@/lib/waterdrop-buy';
import { AffiliateLink } from '@/components/AffiliateLink';
import { AFFILIATE_DISCLOSURE_TEXT } from '@/lib/site-stats';

const ZERO_WATER_AMAZON = 'https://www.amazon.com/dp/B0DWTTYTQN?tag=watercheckup-20';

type Row = {
  product: string;
  nsf53: string;
  pfas: string;
  price: string;
  yearly: string;
};

const ROWS: Row[] = [
  {
    product: 'Waterdrop G3P600 (under-sink RO)',
    nsf53: 'Not NSF/ANSI 53 for lead. IAPMO R&T NSF/ANSI 53 (WC-14805) is PFOA/PFOS. NSF/ANSI 58 (WC-13976) lists TDS, fluoride, cadmium, hexavalent chromium, and selenium.',
    pfas: 'IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805)',
    price: 'Check current price',
    yearly: 'See the live listing for current replacement-filter cost',
  },
  {
    product: 'AquaTru Classic (countertop RO)',
    nsf53: 'Lead is IAPMO NSF/ANSI 58 (W-10194), not 53. IAPMO also lists 42/53/401.',
    pfas: 'IAPMO NSF/ANSI 53 for PFOA/PFOS (W-10193)',
    price: 'Check current price',
    yearly: 'See the live listing for current replacement-filter cost',
  },
  {
    product: 'Brita Elite OB06 (pitcher cartridge)',
    nsf53: 'Yes — NSF lists Tidal OB63/OB06 and Pacifica OB41/OB06 for lead. Confirm the pitcher/cartridge pair.',
    pfas: 'Not established on the sheet reviewed here',
    price: 'Pitcher extra; cartridge packs listed on Brita',
    yearly: 'See Brita’s current cartridge packs for replacement cost',
  },
  {
    product: 'ZeroWater 10-cup pitcher',
    nsf53: 'Yes — IAPMO R&T NSF/ANSI 53 for lead, hexavalent chromium, mercury, Total PFAS, and fluoride (W-17155, listed model ZEROP10). Arsenic is not an NSF 53 listing.',
    pfas: 'IAPMO R&T NSF/ANSI 53 for Total PFAS (W-17155)',
    price: 'Check current price',
    yearly: 'Check current cartridge packs',
  },
  {
    product: 'PUR PLUS 11-cup pitcher',
    nsf53: 'Yes — WQA and IAPMO list NSF/ANSI 53 for lead on PPT111W / PPF951K',
    pfas: 'IAPMO R&T W-29904 lists Total PFAS for the PLUS cartridge',
    price: 'Check current price',
    yearly: 'Check the 40-gallon / two-month cartridge',
  },
  {
    product: 'Frizzlife SK99-NEW (under-sink carbon)',
    nsf53: 'Yes — IAPMO to NSF/ANSI 42 and 53 on the current product page',
    pfas: 'Not NSF 58; not claimed as PFAS-certified here',
    price: 'Check current price',
    yearly: 'See the live listing for current replacement-filter cost',
  },
  {
    product: 'Frizzlife MK99 (under-sink carbon)',
    nsf53: 'Yes — IAPMO NSF/ANSI 53 for lead and cysts (W-11831), plus 42',
    pfas: 'Not NSF 58',
    price: 'Check current price',
    yearly: 'See the live listing for current replacement-filter cost',
  },
  {
    product: 'Aquasana Claryum 3-Stage Max Flow (AQ-6300M)',
    nsf53: 'Yes — WQA Gold Seal NSF/ANSI 53 for lead, PFOA, and PFOS on AQ-6300M',
    pfas: 'WQA NSF/ANSI 53 for PFOA and PFOS; not NSF 58 RO',
    price: 'Check current price',
    yearly: 'Check current carbon replacements',
  },
  {
    product: 'Waterdrop PT-07B pitcher',
    nsf53: 'No — NSF/ANSI 42 and 372 only',
    pfas: 'PFOA/PFOS figures are third-party lab tests, not NSF 53/58/P473',
    price: 'Check current price',
    yearly: 'Check cartridges',
  },
];

/** G3P600 hero with buy buttons — render above the long Brita comparison. */
export function LeadGuideTopPick() {
  return (
    <div
      style={{
        margin: '0 0 28px',
        padding: '18px 20px',
        border: '2px solid #0369a1',
        borderRadius: 12,
        background: '#f0f9ff',
      }}
    >
      <p style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 800, letterSpacing: 1.2, color: '#0369a1' }}>
        QUICK ANSWER · TOP-RATED NSF 53 LEAD AND PFAS PICK
      </p>
      <p style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800, color: '#0f172a', lineHeight: 1.35 }}>
        NSF/ANSI 53 with an explicit lead-reduction claim is the listing that matters for lead. Best budget pick: ZeroWater 10-cup pitcher (IAPMO NSF/ANSI 53 for lead). Premium PFAS option: Waterdrop G3P600 under-sink RO when you want certified PFOA/PFOS reduction (IAPMO NSF/ANSI 53, listing WC-14805). G3P600 is not a certified lead listing.
      </p>
      <p style={{ margin: '0 0 14px', fontSize: 15, color: '#334155', lineHeight: 1.7 }}>
        Check current prices. See the live listing for G3P600 replacement-filter cost.
        Brita Elite OB06 in a compatible pitcher is the other budget NSF 53 route. A standard 372 “lead-free materials”
        mark is not lead removal. We did not laboratory-test these products; claims below are from NSF/IAPMO/WQA-style
        listings or the manufacturer’s current sheet as cited in this guide.
      </p>
      <p style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: 0 }}>
        <AffiliateLink
          href={ZERO_WATER_AMAZON}
          product="ZeroWater 10-Cup Pitcher"
          brand="ZeroWater"
          destination="amazon"
          page="/blog/best-water-filter-for-lead-removal"
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="wc-buy-cta"
        >
          Best budget pick on Amazon →
        </AffiliateLink>
        <AffiliateLink
          href={WATERDROP_G3P600_URL}
          product="Waterdrop G3P600"
          brand="Waterdrop"
          destination="direct"
          page="/blog/best-water-filter-for-lead-removal"
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="wc-buy-cta"
        >
          Check price at Waterdrop →
        </AffiliateLink>
      </p>
    </div>
  );
}

export function LeadGuideArticle() {
  return (
    <>
      <h2>Best water filter for lead removal — comparison</h2>
      <p>
        NSF/ANSI 53 (or IAPMO equivalent) with an explicit lead-reduction claim is the listing that matters for lead.
        For PFAS, look for a listed PFOA/PFOS claim under NSF/ANSI 53 or 58 — NSF/ANSI 58 alone is not enough. NSF/ANSI
        401 or P473 appears only where a listing says so. Prices and yearly filter costs are catalog or official-sheet
        figures already used on WaterCheckup — check live listings.
      </p>
      <div style={{ overflowX: 'auto', margin: '0 0 28px' }}>
        <table>
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">NSF/ANSI 53 lead</th>
              <th scope="col">PFAS listing</th>
              <th scope="col">Price</th>
              <th scope="col">Filter cost / year</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.product}>
                <td>{row.product}</td>
                <td>{row.nsf53}</td>
                <td>{row.pfas}</td>
                <td>{row.price}</td>
                <td>{row.yearly}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Best affordable lead water filter</h2>
      <p>
        The lowest-cost pitcher in this comparison is ZeroWater’s 10-cup with NSF/ANSI 42 and 53
        listings for lead. Brita Elite OB06 is the other budget route: you pay for the Elite cartridge, not a generic
        Original cartridge; see Brita’s current Elite packs for replacement cost. Under-sink, Frizzlife MK99 is the catalog’s NSF 53 carbon option; confirm the live price. Cheap
        fridge filters are not assumed to be NSF 53 for lead.
      </p>

      <h2>Best water filter certified to remove lead and PFAS</h2>
      <p>
        For lead plus PFAS, use a system with both a lead claim (NSF/ANSI 53 or IAPMO equivalent) and a listed PFOA/PFOS
        claim (NSF/ANSI 53 or 58). AquaTru Classic (IAPMO R&T to 42/53/58/372/401 on the Classic PDS) is the current pick
        on this site that meets that split. Waterdrop G3P600 has IAPMO R&T NSF/ANSI 53 for PFOA/PFOS (WC-14805) and
        NSF/ANSI 58 for TDS, fluoride, cadmium, hexavalent chromium, and selenium (WC-13976). It is not a certified lead listing. Do not infer PFAS reduction from NSF/ANSI 372 or from
        a chlorine (42) claim. Public systems have until 2029 to meet the 2024 PFAS MCLs; that deadline does not replace
        a tap filter in 2026.
      </p>

      <h2>Best water filter for lead and chlorine</h2>
      <p>
        Chlorine taste is NSF/ANSI 42; lead is NSF/ANSI 53. Products in the table that carry both include AquaTru
        Classic, Frizzlife SK99-NEW (IAPMO 42/53), Frizzlife MK99, ZeroWater, and Aquasana Claryum listings that name
        42 and 53. G3P600 is IAPMO R&T NSF/ANSI 42 for chlorine plus NSF/ANSI 53 for PFOA/PFOS (WC-14805); its NSF/ANSI 58
        file is not a lead listing. A fridge filter that only cites 42 is not a lead filter. Chloramine (common on some city
        systems) is a separate 42 claim — check the sheet.
      </p>

      <h2>Match the treatment to your water</h2>
      <p>
        Review your utility report and use a household tap test when plumbing-related lead is the concern. A city-wide
        report cannot establish the lead level at your faucet. Compare the exact system, cartridge and reduction claim
        before ordering.{' '}
        <a href={GUIDE_SOURCES.cdc}>CDC: choosing home water filters</a> explains why the filter must match the substance
        of concern.
      </p>
      <p>
        <a href={GUIDE_SOURCES.epaLead}>EPA consumer tool for lead-reduction filters</a> (June 6, 2024): look for NSF/ANSI
        53 with an explicit lead-reduction claim and NSF/ANSI 42 Class I particulate reduction when listed. A standard
        number alone does not establish every contaminant claim.
      </p>

      <h2>Lead reduction is not pipe replacement</h2>
      <p>
        A point-of-use filter treats the water passing through it; it does not remove a lead service line or replace
        corroding plumbing. Follow local utility instructions and the cartridge replacement schedule. A lower TDS reading
        does not prove lead removal.
      </p>
      <p>
        {AFFILIATE_DISCLOSURE_TEXT} Official
        evidence links are for checking claims; a purchase is not required to use them.
      </p>
    </>
  );
}
