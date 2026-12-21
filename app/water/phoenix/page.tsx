import { AffiliateLink } from '@/components/AffiliateLink';
import { ConversionNextStep } from '@/components/ConversionNextStep';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../components/SiteHeader';
import { FounderCityAttribution } from '@/components/FounderCityAttribution';
import { metadataForPriorityCity } from '@/lib/priority-city-seo';
import { AuthorReviewBadge } from '@/components/AuthorReviewBadge';
import { PriorityCityEditorial } from '@/components/PriorityCityEditorial';
import { CityFilterGuideLinks } from '@/components/CityFilterGuideLinks';
import { CityFAQ } from '@/components/CityFAQ';
import { phoenixFAQs } from '@/lib/faq-phoenix';
import { AFFILIATE_DISCLOSURE_TEXT } from '@/lib/site-stats';
import { CITIES } from '../[city]/cities-data';
import { CityDedicatedScoreHero } from '@/components/CityDedicatedScoreHero';
import { PriorityCityLiveDataBlock } from '@/components/PriorityCityLiveDataBlock';
import { getCityPfasData } from '@/lib/ucmr5-city-pfas';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import { breadcrumbListJsonLd } from '@/lib/breadcrumb-schema';
import { CityDirectAnswer } from '@/components/CityDirectAnswer';
import { FilterPickCertLine } from '@/components/FilterPickMeta';
import { certClaimsForProductName } from '@/lib/filter-pick-clarity';
import { merchantViewLabelForProduct } from '@/lib/product-buy-url';

const AMAZON_TAG = 'watercheckup-20';

export function generateMetadata(): Metadata {
  const cd = CITIES.phoenix;
  return metadataForPriorityCity('phoenix', cd)!;
}

const FILTERS = [
  {
    name: 'ZeroWater 10-Cup Pitcher',
    badge: 'BEST BUDGET PICK',
    price: 'Check current price',
    why: "IAPMO NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). Good for renters who can't install under-sink systems. Arsenic is not an NSF 53 listing.",
    link: `https://www.amazon.com/dp/B0DWTTYTQN?tag=${AMAZON_TAG}`,
    best: true,
  },
  {
    name: 'Waterdrop G3P600 Reverse Osmosis',
    badge: 'BEST FOR PHOENIX',
    price: 'Check current price',
    why: "IAPMO NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis including hexavalent chromium (WC-13976). Pair with a softener for Phoenix hardness. Not a certified lead listing.",
    link: 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb',
    best: false,
  },
  {
    name: 'Fleck 5600SXT 48,000 Grain Water Softener',
    badge: 'BEST FOR HARD WATER',
    price: 'Check current price',
    why: "Essential for Phoenix's extreme hardness (288 mg/L). Protects pipes, appliances, and water heater from scale. Pair with RO for drinking water.",
    link: 'https://www.amazon.com/dp/B010MR6T2I?tag=watercheckup-20',
    best: false,
  },
];

const phoenixBreadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Water Quality by City', path: '/water' },
  { name: 'Arizona', path: '/water/state/arizona' },
  { name: 'Phoenix Water Quality', path: '/water/phoenix' },
]);

export default function PhoenixWaterPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(phoenixBreadcrumbLd) }} />
      <SiteHeader variant="inner" showCta ctaLabel="Check your ZIP →" ctaHref="/" />
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 16 }}>
          <Link prefetch href="/" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <Link prefetch href="/water" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Cities
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span>Phoenix, AZ</span>
        </nav>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 8 }}>CITY WATER REPORT · 2026</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 8px' }}>What is in Phoenix Tap Water?</h1>
        <CityDirectAnswer
          cityName={CITIES.phoenix.name}
          system={CITIES.phoenix.system}
          pwsid={resolveCityPwsid('phoenix', CITIES.phoenix.pwsid, CITIES.phoenix.zip)}
          zip={CITIES.phoenix.zip}
          pfas={getCityPfasData(resolveCityPwsid('phoenix', CITIES.phoenix.pwsid, CITIES.phoenix.zip))}
          waterProfile={CITIES.phoenix.waterProfile}
        />
        <AuthorReviewBadge style={{ marginBottom: 12 }} />
        <p style={{ fontSize: 16, color: '#cbd5e1', margin: '0 0 8px' }}>Phoenix Water Services · Colorado River / Salt River Project · 2024–2026 data</p>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 28px' }}>Source: Phoenix Water CCR 2024 · EPA SDWIS · EPA UCMR5</p>
        <CityDedicatedScoreHero
          urgency={CITIES.phoenix.urgency}
          issues={CITIES.phoenix.issues}
          waterProfile={CITIES.phoenix.waterProfile}
          pwsid={resolveCityPwsid('phoenix', CITIES.phoenix.pwsid, CITIES.phoenix.zip)}
          pfas={getCityPfasData(resolveCityPwsid('phoenix', CITIES.phoenix.pwsid, CITIES.phoenix.zip))}
          summary="This report combines historical monitoring for the listed Phoenix supplier with separately sourced water-profile information. These records do not establish current compliance or the condition of water at your tap. Check your supplier’s current report."
          stats={[
            { label: 'Chromium-6', value: 'Elevated', color: '#ef4444' },
          ]}
        />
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
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>85001, 85002, 85003 and all Phoenix ZIP codes</div>
          </div>
          <Link
            prefetch
            href="/"
            style={{
              padding: '10px 20px',
              background: '#fff',
              borderRadius: 8,
              color: '#0891b2',
              fontWeight: 700,
              textDecoration: 'none',
              fontSize: 14,
            }}
          >
            Check My ZIP →
          </Link>
        </div>
        <PriorityCityEditorial slug="phoenix" />
        <CityFilterGuideLinks slug="phoenix" name="Phoenix" />
        <PriorityCityLiveDataBlock slug="phoenix" />
        <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 16 }}>BEST FILTERS FOR PHOENIX WATER</div>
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
              <div style={{ fontSize: 28, flexShrink: 0 }} aria-hidden>
                💧
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 4 }}>
                  <span style={{ fontSize: 15, fontWeight: 800, color: '#f1f5f9' }}>{f.name}</span>
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 800,
                      letterSpacing: 1,
                      padding: '2px 7px',
                      borderRadius: 4,
                      background: f.best ? '#0891b2' : '#1e3a5f',
                      color: '#fff',
                    }}
                  >
                    {f.badge}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 6 }}>{f.price}</div>
                <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5, marginBottom: 10 }}>{f.why}</div>
                <FilterPickCertLine certClaims={certClaimsForProductName(f.name, { hasPfas: true, hasHardness: true })} />
                <AffiliateLink className="wc-product-purchase" product={f.name} destination={f.link.includes('amazon.com') ? 'amazon' : 'direct'} page="water/phoenix" city="phoenix"
                  href={f.link}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  style={{
                    display: 'inline-block',
                    padding: '8px 16px',
                    background: f.best ? 'linear-gradient(135deg,#0891b2,#06b6d4)' : '#0d2240',
                    border: f.best ? 'none' : '1px solid #1a3a5c',
                    borderRadius: 8,
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  {merchantViewLabelForProduct(f.name, f.link)}
                </AffiliateLink>
              </div>
            </div>
          ))}
        </div>
        <CityFAQ slug="phoenix" faqs={phoenixFAQs} />
        <ConversionNextStep page="/water/phoenix" headingId="wc-phoenix-next-end" picks="pfas" showPicks={false} />
        <FounderCityAttribution />

        <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 32, lineHeight: 1.6, textAlign: 'center' }}>
          Data sourced from Phoenix Water CCR 2024, EPA SDWIS, and EPA UCMR5. {AFFILIATE_DISCLOSURE_TEXT}
        </p>
      </div>
    </div>
  );
}
