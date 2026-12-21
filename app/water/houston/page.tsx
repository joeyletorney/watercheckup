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
import { FRIZZLIFE_SK99_URL } from '@/lib/frizzlife-links';
import { WATERDROP_G3P600_URL } from '@/lib/waterdrop-buy';
import { houstonFAQs } from '@/lib/faq-houston';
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
import { AFFILIATE_DISCLOSURE_TEXT } from '@/lib/site-stats';

const AMAZON_TAG = 'watercheckup-20';

export function generateMetadata(): Metadata {
  const cd = CITIES.houston;
  return metadataForPriorityCity('houston', cd)!;
}

const FILTER_PICKS = [
  {
    name: 'ZeroWater 10-Cup Pitcher',
    badge: 'BEST BUDGET PICK',
    price: 'Check current price',
    why: 'IAPMO NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). Good no-install option for renters. Arsenic is not an NSF 53 listing.',
    dp: 'B0DWTTYTQN',
    best: true,
  },
  {
    name: "Frizzlife SK99-NEW",
    badge: "DIRECT-CONNECT CARBON",
    price: "Check current price",
    why: "Direct-connect carbon filtration for municipal cold water. Uses the existing faucet; no RO drain or electrical outlet. Does not reduce dissolved salts or soften water. Verify the exact cartridge’s listed reduction claims.",
    directLink: FRIZZLIFE_SK99_URL,
    best: false,
  },
  {
    name: 'Waterdrop G3P600 Reverse Osmosis',
    badge: 'STRONGEST REMOVAL',
    price: 'Check current price',
    why: "IAPMO NSF/ANSI 53 for PFOA/PFOS (WC-14805) and NSF/ANSI 58 for reverse osmosis (WC-13976). Pair with AquaTru Classic or APEC RO-90 when you need a listed arsenic claim. Not a certified lead listing.",
    directLink: WATERDROP_G3P600_URL,
    best: false,
  },
] as const;

const houstonBreadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Water Quality by City', path: '/water' },
  { name: 'Texas', path: '/water/state/texas' },
  { name: 'Houston Water Quality', path: '/water/houston' },
]);

export default function HoustonWaterPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(houstonBreadcrumbLd) }} />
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
          <span>Houston, TX</span>
        </nav>

        <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 8 }}>CITY WATER REPORT · 2026</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 8px' }}>
          What is in Houston Tap Water?
        </h1>
        <CityDirectAnswer
          cityName={CITIES.houston.name}
          system={CITIES.houston.system}
          pwsid={resolveCityPwsid('houston', CITIES.houston.pwsid, CITIES.houston.zip)}
          zip={CITIES.houston.zip}
          pfas={getCityPfasData(resolveCityPwsid('houston', CITIES.houston.pwsid, CITIES.houston.zip))}
          waterProfile={CITIES.houston.waterProfile}
        />
        <AuthorReviewBadge style={{ marginBottom: 12 }} />
        <p style={{ fontSize: 16, color: '#cbd5e1', margin: '0 0 8px' }}>
          Houston Water · Trinity River / Lake Houston source · 2024–2026 data
        </p>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 28px' }}>
          Source: Houston Water CCR 2024 · EPA SDWIS · EPA UCMR5
        </p>

        <CityDedicatedScoreHero
          urgency={CITIES.houston.urgency}
          issues={CITIES.houston.issues}
          waterProfile={CITIES.houston.waterProfile}
          pwsid={resolveCityPwsid('houston', CITIES.houston.pwsid, CITIES.houston.zip)}
          pfas={getCityPfasData(resolveCityPwsid('houston', CITIES.houston.pwsid, CITIES.houston.zip))}
          summary="Houston has multiple public water systems. Confirm the supplier on your bill before using this historical monitoring report. The measurements shown here do not establish current compliance or conditions at an individual tap."
          stats={[
            { label: 'Arsenic', value: 'Elevated', color: '#f59e0b' },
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
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>77001, 77002, 77003 and all Houston ZIP codes</div>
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

        <PriorityCityEditorial slug="houston" />

        <CityFilterGuideLinks slug="houston" name="Houston" />

        <PriorityCityLiveDataBlock slug="houston" />

        <div
          style={{
            padding: '20px 22px',
            background: '#071828',
            border: '2px solid rgba(239,68,68,0.3)',
            borderRadius: 12,
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#ef4444', letterSpacing: 2, marginBottom: 12 }}>
            ⚠️ HOUSTON&apos;S PFAS PROBLEM
          </div>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 12px' }}>
            Houston&apos;s PFAS contamination is driven by its massive petrochemical and industrial complex. The Houston Ship Channel area has dozens of facilities that historically used PFAS-containing products including firefighting foam. This industrial PFAS has contaminated the Trinity River watershed that feeds Houston&apos;s water supply.
          </p>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, margin: 0 }}>
            At 22.4 ppt total PFAS, Houston exceeds the EPA&apos;s 2024 limits significantly.{' '}
            <strong style={{ color: '#e2e8f0' }}>Look for a listed PFOA/PFOS or Total PFAS claim, not a standard number alone.</strong> Basic Brita Original and non-PLUS PUR cartridges are not PFAS listings. PUR PLUS (PPF951K) is listed by IAPMO for Total PFAS. ZeroWater ZEROP10 is listed for Total PFAS. NSF/ANSI 58 by itself is not a PFAS listing.
          </p>
        </div>

        <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 16 }}>
            BEST FILTERS FOR HOUSTON WATER
          </div>
          {FILTER_PICKS.map((f, i) => (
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
                marginBottom: i < FILTER_PICKS.length - 1 ? 12 : 0,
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
                <FilterPickCertLine certClaims={certClaimsForProductName(f.name, { hasPfas: true })} />
                <AffiliateLink className="wc-product-purchase" product={f.name} destination={'directLink' in f ? 'direct' : 'amazon'} page="water/houston" city="houston"
                  href={'directLink' in f ? f.directLink : `https://www.amazon.com/dp/${f.dp}?tag=${AMAZON_TAG}`}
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
                  {merchantViewLabelForProduct(f.name, 'directLink' in f ? f.directLink : undefined, 'directLink' in f ? 'direct' : 'amazon')}
                </AffiliateLink>
              </div>
            </div>
          ))}
        </div>

        <CityFAQ slug="houston" faqs={houstonFAQs} />

        <div
          style={{
            padding: '16px 20px',
            background: '#071828',
            border: '1px solid #1a3a5c',
            borderRadius: 10,
            marginBottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 2 }}>📋 Official Houston Water Quality Report</div>
            <div style={{ fontSize: 13, color: '#a8b4c4' }}>Complete 2024 test results from Houston Water</div>
          </div>
          <a
            href="https://www.houstonpublicworks.org/drinking-water-quality-report"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '9px 18px',
              background: 'linear-gradient(135deg,#0891b2,#06b6d4)',
              borderRadius: 8,
              color: '#fff',
              fontSize: 13,
              fontWeight: 700,
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            View CCR Report →
          </a>
        </div>

        <ConversionNextStep page="/water/houston" headingId="wc-houston-next-end" picks="pfas" showPicks={false} />

        <FounderCityAttribution />

        <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 32, lineHeight: 1.6, textAlign: 'center' }}>
          Data sourced from Houston Water CCR 2024, EPA SDWIS, and EPA UCMR5. WaterCheckup is not affiliated with Houston Water or the EPA. {AFFILIATE_DISCLOSURE_TEXT}
        </p>
      </div>
    </div>
  );
}
