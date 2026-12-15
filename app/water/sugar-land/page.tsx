import { AffiliateLink } from '@/components/AffiliateLink';
import { ConversionNextStep } from '@/components/ConversionNextStep';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../components/SiteHeader';
import { FounderCityAttribution } from '@/components/FounderCityAttribution';
import { buildFaqPageSchema } from '@/lib/build-faq-schema';
import { metadataForPriorityCity } from '@/lib/priority-city-seo';
import { AuthorReviewBadge } from '@/components/AuthorReviewBadge';
import { PriorityCityEditorial } from '@/components/PriorityCityEditorial';
import { CityFilterGuideLinks } from '@/components/CityFilterGuideLinks';
import { CITIES } from '../[city]/cities-data';
import { AFFILIATE_DISCLOSURE_TEXT } from '@/lib/site-stats';
import { CityDedicatedScoreHero } from '@/components/CityDedicatedScoreHero';
import { PriorityCityLiveDataBlock } from '@/components/PriorityCityLiveDataBlock';
import { getCityPfasData } from '@/lib/ucmr5-city-pfas';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import { breadcrumbListJsonLd } from '@/lib/breadcrumb-schema';
import { CityDirectAnswer } from '@/components/CityDirectAnswer';
import { buildTapWaterSafeFaqAnswer } from '@/lib/city-short-answer';
import { FilterPickCertLine } from '@/components/FilterPickMeta';
import { certClaimsForProductName } from '@/lib/filter-pick-clarity';
import { merchantViewLabelForProduct } from '@/lib/product-buy-url';

const AMAZON_TAG = 'watercheckup-20';

export function generateMetadata(): Metadata {
  const cd = CITIES['sugar-land'];
  return metadataForPriorityCity('sugar-land', cd)!;
}

const FILTERS = [
  {
    name: 'ZeroWater 10-Cup Pitcher',
    badge: 'BEST BUDGET PICK',
    price: 'Check current price',
    why: 'IAPMO NSF/ANSI 53 for lead, Total PFAS, mercury, and hexavalent chromium (listed model ZEROP10). No-install pitcher. Confirm the exact replacement cartridge.',
    link: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON_TAG}`,
    best: true,
  },
  {
    name: 'Waterdrop G3P600 Reverse Osmosis',
    badge: 'STRONGEST REMOVAL',
    price: 'Check current price',
    why: 'IAPMO NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Confirm the live listing for the compound of concern. Historical peaks do not establish household exposure.',
    link: 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb',
    best: false,
  },
];

const sugarLandCity = CITIES['sugar-land'];
const sugarLandPwsid = resolveCityPwsid('sugar-land', sugarLandCity.pwsid, sugarLandCity.zip);
const sugarLandPfas = getCityPfasData(sugarLandPwsid);

const FAQS = [
  {
    q: 'What is in Sugar Land tap water?',
    a: buildTapWaterSafeFaqAnswer({
      cityName: sugarLandCity.name,
      system: sugarLandCity.system,
      pwsid: sugarLandPwsid,
      zip: sugarLandCity.zip,
      pfas: sugarLandPfas,
      waterProfile: sugarLandCity.waterProfile,
    }),
  },
  {
    q: 'What does 672 ppt PFAS mean for Sugar Land?',
    a: '672 ppt is the peak reading for 6:2 FTS in EPA monitoring — not a comparison to the PFOA/PFOS 4 ppt MCL. It is still one of the highest peak PFAS detections of any large Texas system in UCMR5. See our full compound table on the dynamic city report for every analyte.',
  },
  {
    q: 'Does boiling water remove PFAS in Sugar Land?',
    a: 'No. Boiling concentrates PFAS. Only reverse osmosis, certified carbon block systems (NSF P473), or distillation remove them effectively.',
  },
  {
    q: 'What is the best water filter for Sugar Land?',
    a: 'Given the historical 6:2 FTS peak of 672 ppt and PFOA peak of 4.1 ppt, an under-sink RO with a listed PFOA/PFOS claim (for example Waterdrop G3P600, IAPMO NSF/ANSI 53 WC-14805) is the current pick. NSF/ANSI 58 alone is not a PFAS listing. Standard Brita pitchers do not remove PFAS reliably.',
  },
];

const sugarLandFaqSchema = buildFaqPageSchema(
  FAQS.map(({ q, a }) => ({ name: q, text: a })),
  'https://watercheckup.com/water/sugar-land'
);

const sugarLandBreadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Water Quality by City', path: '/water' },
  { name: 'Texas', path: '/water/state/texas' },
  { name: 'Sugar Land Water Quality', path: '/water/sugar-land' },
]);

export default function SugarLandWaterPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(sugarLandFaqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(sugarLandBreadcrumbLd) }} />
      <SiteHeader variant="inner" showCta ctaLabel="Check your ZIP →" ctaHref="/" />
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 16 }}>
          <Link prefetch href="/" style={{ color: '#a8b4c4', textDecoration: 'none' }}>Home</Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <Link prefetch href="/water" style={{ color: '#a8b4c4', textDecoration: 'none' }}>Cities</Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span>Sugar Land, TX</span>
        </nav>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 8 }}>CITY WATER REPORT · 2026</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 8px' }}>What is in Sugar Land Tap Water?</h1>
        <CityDirectAnswer
          cityName={sugarLandCity.name}
          system={sugarLandCity.system}
          pwsid={sugarLandPwsid}
          zip={sugarLandCity.zip}
          pfas={sugarLandPfas}
          waterProfile={sugarLandCity.waterProfile}
        />
        <AuthorReviewBadge style={{ marginBottom: 12 }} />
        <p style={{ fontSize: 16, color: '#cbd5e1', margin: '0 0 8px' }}>City of Sugar Land Water Utility · Brazos River / groundwater · UCMR5 2023–2025</p>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 28px' }}>Source: EPA UCMR5 (PWSID TX0790005) · EPA SDWIS · Public water system CCR</p>

        <p style={{ color: '#cbd5e1', lineHeight: 1.7 }}>The city reports a PFOA annual average of 1.03 ppt at the location with the 4.1 ppt peak. <a href="https://www.sugarlandtx.gov/2461/PFAS" style={{ color: '#67e8f9' }}>Read Sugar Land’s official explanation and results.</a> A 4 ppt PFOA benchmark does not apply to 6:2 FTS.</p>
        <CityDedicatedScoreHero
          urgency={CITIES['sugar-land'].urgency}
          issues={CITIES['sugar-land'].issues}
          waterProfile={CITIES['sugar-land'].waterProfile}
          pwsid={resolveCityPwsid('sugar-land', CITIES['sugar-land'].pwsid, CITIES['sugar-land'].zip)}
          pfas={getCityPfasData(resolveCityPwsid('sugar-land', CITIES['sugar-land'].pwsid, CITIES['sugar-land'].zip))}
          summary="The city’s official monitoring shows a historical 672 ppt 6:2 FTS peak and a PFOA peak of 4.1 ppt. These are different compounds and an individual peak is not a compliance finding. Review the current supplier report before choosing treatment."
          stats={[
            { label: '6:2 FTS peak', value: '672 ppt', color: '#ef4444' },
            { label: 'Historical PFOA peak', value: '4.1 ppt', color: '#f59e0b' },
          ]}
        />

        <div
          style={{
            padding: '14px 18px',
            background: '#ef444412',
            border: '1px solid #ef444430',
            borderLeft: '4px solid #ef4444',
            borderRadius: 8,
            fontSize: 13,
            color: '#cbd5e1',
            lineHeight: 1.65,
            marginBottom: 24,
          }}
        >
          <strong style={{ color: '#fca5a5' }}>How to read the numbers:</strong> Rankings on{' '}
          <Link prefetch href="/worst-water" style={{ color: '#22d3ee' }}>/worst-water</Link> compare historical regulated-compound peaks with April 2024 benchmarks; these are not official violations. Sugar Land&apos;s 672 ppt peak is{' '}
          <strong style={{ color: '#f1f5f9' }}>6:2 FTS</strong> (not yet in that regulated set). PFOA was found at{' '}
          <strong style={{ color: '#f1f5f9' }}>4.1 ppt</strong> — a historical peak above the April 2024 4 ppt comparison benchmark, not an official compliance finding. See also{' '}
          <Link prefetch href="/worst-pfas-cities" style={{ color: '#22d3ee' }}>
            worst PFAS cities
          </Link>
          .
        </div>

        <div
          style={{
            padding: '16px 20px',
            background: '#0891b2',
            borderRadius: 12,
            marginBottom: 56,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Get your specific ZIP code report</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>77478, 77479, 77498 and all Sugar Land ZIP codes</div>
          </div>
          <Link href="/" style={{ padding: '10px 20px', background: '#fff', borderRadius: 8, color: '#0891b2', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>
            Check My ZIP →
          </Link>
        </div>

        <PriorityCityEditorial slug="sugar-land" />
        <CityFilterGuideLinks slug="sugar-land" name="Sugar Land" />

        <PriorityCityLiveDataBlock slug="sugar-land" />

        <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 16 }}>BEST FILTERS FOR SUGAR LAND WATER</div>
          {FILTERS.map((f) => (
            <div
              key={f.name}
              style={{
                display: 'flex',
                gap: 14,
                alignItems: 'flex-start',
                padding: '16px 18px',
                background: f.best ? 'rgba(8,145,178,0.08)' : '#071828',
                border: f.best ? '2px solid rgba(8,145,178,0.4)' : '1px solid #1a3a5c',
                borderRadius: 12,
                marginBottom: 12,
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 4 }}>
                  <span style={{ fontSize: 15, fontWeight: 800, color: '#f1f5f9' }}>{f.name}</span>
                  <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: 1, padding: '2px 7px', borderRadius: 4, background: f.best ? '#0891b2' : '#1e3a5f', color: '#fff' }}>{f.badge}</span>
                </div>
                <div style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 6 }}>{f.price}</div>
                <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5, marginBottom: 10 }}>{f.why}</div>
                <FilterPickCertLine certClaims={certClaimsForProductName(f.name, { hasPfas: true })} />
                <AffiliateLink className="wc-product-purchase" product={f.name} destination={f.link.includes('amazon.com') ? 'amazon' : 'direct'} page="water/sugar-land" city="sugar-land" href={f.link} target="_blank" rel="noopener noreferrer sponsored" style={{ display: 'inline-block', padding: '8px 16px', background: f.best ? 'linear-gradient(135deg,#0891b2,#06b6d4)' : '#0d2240', border: f.best ? 'none' : '1px solid #1a3a5c', borderRadius: 8, color: '#fff', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                  {merchantViewLabelForProduct(f.name, f.link)}
                </AffiliateLink>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 16 }}>FREQUENTLY ASKED QUESTIONS</div>
          {FAQS.map((faq, i) => (
            <div key={faq.q} style={{ padding: '14px 0', borderBottom: i < FAQS.length - 1 ? '1px solid #0f2336' : 'none' }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', marginBottom: 6 }}>{faq.q}</div>
              <p style={{ fontSize: 13, color: '#cbd5e1', margin: 0, lineHeight: 1.6 }}>{faq.a}</p>
            </div>
          ))}
        </div>

        <ConversionNextStep page="/water/sugar-land" headingId="wc-sugar-land-next-end" picks="pfas" showPicks={false} />
        <FounderCityAttribution />
        <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 32, lineHeight: 1.6, textAlign: 'center' }}>
          Data sourced from EPA UCMR5 (TX0790005), EPA SDWIS, and public water system CCRs. Not affiliated with the City of Sugar Land. {AFFILIATE_DISCLOSURE_TEXT}
        </p>
      </div>
    </div>
  );
}
