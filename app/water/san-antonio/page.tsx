import { AffiliateLink } from '@/components/AffiliateLink';
import { ConversionNextStep } from '@/components/ConversionNextStep';
import { WaterSearch } from '@/components/WaterSearch';
import Link from 'next/link';
import { SiteHeader } from '../../components/SiteHeader';
import { FounderCityAttribution } from '@/components/FounderCityAttribution';
import type { Metadata } from 'next';
import { metadataForPriorityCity } from '@/lib/priority-city-seo';
import { AuthorReviewBadge } from '@/components/AuthorReviewBadge';
import { PriorityCityEditorial } from '@/components/PriorityCityEditorial';
import { CityFilterGuideLinks } from '@/components/CityFilterGuideLinks';
import { CityFAQ } from '@/components/CityFAQ';
import { sanAntonioFAQs } from '@/lib/faq-san-antonio';
import { CITIES } from '../[city]/cities-data';
import { CityDedicatedScoreHero } from '@/components/CityDedicatedScoreHero';
import { PriorityCityLiveDataBlock } from '@/components/PriorityCityLiveDataBlock';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { getCityPfasData } from '@/lib/ucmr5-city-pfas';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import { AdSenseSlot } from '@/components/AdSenseLoader';
import { breadcrumbListJsonLd } from '@/lib/breadcrumb-schema';
import { WATERDROP_G3P600_URL } from '@/lib/waterdrop-buy';
import { CityDirectAnswer } from '@/components/CityDirectAnswer';
import { CityTapTestingSection } from '@/components/CityTapTestingSection';
import { FilterPickCertLine } from '@/components/FilterPickMeta';
import { certClaimsForProductName } from '@/lib/filter-pick-clarity';
import { merchantViewLabelForProduct } from '@/lib/product-buy-url';

const AMAZON_TAG = 'watercheckup-20';

export function generateMetadata(): Metadata {
  const cd = CITIES['san-antonio'];
  return metadataForPriorityCity('san-antonio', cd)!;
}

const FILTER_PICKS = [
  {
    name: 'Waterdrop G3P600 Reverse Osmosis',
    badge: 'BEST FOR SA WATER',
    price: 'Check current price',
    why: 'Removes 99%+ PFAS, radium, arsenic, sodium, and hardness minerals. NSF 58 certified. Tankless design fits under most SA kitchen sinks. Handles the full SA contaminant profile.',
    directLink: WATERDROP_G3P600_URL,
    best: true,
  },
  {
    name: 'SpringWell Salt-Based Water Softener',
    badge: 'BEST FOR HARD WATER',
    price: 'Check current price',
    why: "Whole-home solution for SA's extreme hardness. Removes calcium and magnesium throughout the house — protects pipes, appliances, and water heater. Pair with an RO for drinking.",
    directLink: 'https://www.springwellwater.com/product/water-softeners/salt-water-softeners/',
    best: false,
  },
  {
    name: 'Clearly Filtered Pitcher',
    badge: 'BEST NO-INSTALL OPTION',
    price: 'Check current price',
    why: 'NSF/ANSI 42 and 372 certified. Broader PFAS, radium, and arsenic figures are published lab tests, not NSF listings. Best no-install option for renters in San Antonio.',
    dp: 'B0DFC22BHT',
    best: false,
  },
] as const;

const saBreadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Water Quality by City', path: '/water' },
  { name: 'Texas', path: '/water/state/texas' },
  { name: 'San Antonio Water Quality', path: '/water/san-antonio' },
]);

export default function SanAntonioWaterPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(saBreadcrumbLd) }}
      />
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
          <span>San Antonio, TX</span>
        </nav>

        <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 8 }}>CITY WATER REPORT · 2026</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 8px' }}>
          PFAS in San Antonio Water: Contamination & Hardness
        </h1>
        <CityDirectAnswer
          cityName={CITIES['san-antonio'].name}
          system={CITIES['san-antonio'].system}
          pwsid={resolveCityPwsid('san-antonio', CITIES['san-antonio'].pwsid, CITIES['san-antonio'].zip)}
          zip={CITIES['san-antonio'].zip}
          pfas={getCityPfasData(resolveCityPwsid('san-antonio', CITIES['san-antonio'].pwsid, CITIES['san-antonio'].zip))}
          waterProfile={CITIES['san-antonio'].waterProfile}
        />
        <AuthorReviewBadge style={{ marginBottom: 12 }} />
        <div
          style={{
            padding: '14px 16px',
            background: '#0d2240',
            border: '1px solid #155e75',
            borderRadius: 10,
            margin: '0 0 18px',
          }}
        >
          <p style={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.65, margin: 0 }}>
            EPA UCMR5 lists PFAS detections for SAWS (PWSID TX0150018). For compound-by-compound levels and what they
            mean, read{' '}
            <Link prefetch href="/blog/pfas-in-san-antonio-water" style={{ color: '#67e8f9', fontWeight: 700 }}>
              PFAS in San Antonio water
            </Link>
            .
          </p>
        </div>
        <p style={{ fontSize: 16, color: '#cbd5e1', margin: '0 0 8px' }}>
          San Antonio Water System (SAWS) · Edwards Aquifer · 2024–2026 data
        </p>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 8px' }}>
          Source: SAWS 2026 Water Quality Report (2024 data) · EPA SDWIS · EPA UCMR5 · EWG Tap Water Database
        </p>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 28px' }}>
          Updated May 2026 · 2024 SAWS data
        </p>

        <CityDedicatedScoreHero
          urgency={CITIES['san-antonio'].urgency}
          issues={CITIES['san-antonio'].issues}
          waterProfile={CITIES['san-antonio'].waterProfile}
          pfas={getCityPfasData(resolveCityPwsid('san-antonio', CITIES['san-antonio'].pwsid, CITIES['san-antonio'].zip))}
          summary="San Antonio’s Edwards Aquifer supply is mineral-rich. This report shows historical monitoring and separately sourced hardness information. Check SAWS’s current report and notices for current compliance and household-specific guidance."
          stats={[
            { label: 'Hardness', value: '~272 mg/L', color: '#f97316' },
          ]}
        />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            margin: '0 0 18px',
          }}
        >
          <Link
            prefetch
            href="/blog/pfas-in-san-antonio-water"
            style={{
              fontSize: 14,
              fontWeight: 800,
              color: '#67e8f9',
              textDecoration: 'none',
              padding: '10px 14px',
              background: 'rgba(8,145,178,0.16)',
              border: '1px solid rgba(103,232,249,0.45)',
              borderRadius: 10,
            }}
          >
            PFAS in San Antonio water →
          </Link>
          <Link
            prefetch
            href="/blog/best-water-filter-hard-water"
            style={{
              fontSize: 14,
              fontWeight: 800,
              color: '#67e8f9',
              textDecoration: 'none',
              padding: '10px 14px',
              background: 'rgba(8,145,178,0.16)',
              border: '1px solid rgba(103,232,249,0.45)',
              borderRadius: 10,
            }}
          >
            Hard-water filter guide →
          </Link>
        </div>

        <ConversionNextStep
          page="/water/san-antonio"
          headingId="wc-san-antonio-next-top"
          heading="Check your ZIP, then a hardness/PFAS filter"
          intro="San Antonio water quality: 3 PFAS compounds in UCMR5 and about 272 mg/L hardness. Enter your ZIP for a free SAWS snapshot, then compare a hardness or PFAS filter. A ZIP report is not a tap test."
          zipSearch={<WaterSearch variant="compact" idPrefix="wc-san-antonio" />}
          picks="pfas"
        />

        <PriorityCityEditorial slug="san-antonio" />

        <CityFilterGuideLinks slug="san-antonio" name="San Antonio" />

        <PriorityCityLiveDataBlock slug="san-antonio" />

        <CityTapTestingSection slug="san-antonio" />

        <section style={{ padding: '22px 24px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 14, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#0891b2', letterSpacing: 2, marginBottom: 10 }}>
            SAN ANTONIO WATER CONTAMINATION
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.25, margin: '0 0 12px' }}>
            San Antonio water quality and contamination (SAWS and EPA)
          </h2>
          <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 18px' }}>
            San Antonio water quality and San Antonio water contamination are SAWS (PWSID TX0150018) plus EPA
            UCMR5 — not a test of your kitchen tap. SAWS can meet federal legal limits while still showing
            very hard Edwards Aquifer water, PFAS monitoring signals, and radium context. Compound-level PFAS
            notes live on the{' '}
            <Link prefetch href="/blog/pfas-in-san-antonio-water" style={{ color: '#67e8f9', fontWeight: 700 }}>
              PFAS in San Antonio water
            </Link>{' '}
            article.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 18 }}>
            {[
              {
                heading: 'PFAS in San Antonio water',
                body: 'EPA UCMR5 for SAWS (PWSID TX0150018) lists historical peaks of PFBA 9.2 ppt, PFBS 3.8 ppt, and PFPeA 3.2 ppt. Those are monitoring peaks, not current tap readings. This snapshot does not list monitoring results above one of EPA’s 2024 PFAS limits for the six regulated compounds (PFOA, PFOS, PFNA, PFHxS, HFPO-DA). That is not an official compliance finding. NSF/ANSI 58 reverse osmosis with a listed PFOA/PFOS claim is the residential option if you want reduction at the tap; standard taste-and-odor carbon is not enough.',
              },
              {
                heading: 'San Antonio hard water (Edwards Aquifer)',
                body: 'San Antonio is one of the harder large-city water supplies because the Edwards Aquifer is mineral-rich limestone. A softener can protect appliances and reduce scale, but it does not remove PFAS, radium, arsenic, nitrate, or lead. For drinking water, pair whole-home softening with RO at the kitchen tap when health contaminants matter.',
              },
              {
                heading: 'Is San Antonio water safe to drink?',
                body: 'Legal compliance is only one layer. This page combines EPA UCMR5, SAWS’s water quality report, and the local hardness profile so you can see the difference between “meets standards” and what to filter for your household. A CCR is not a tap test.',
              },
            ].map((section) => (
              <div key={section.heading} style={{ padding: '16px 18px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 10 }}>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#e2e8f0', margin: '0 0 8px', lineHeight: 1.35 }}>
                  {section.heading}
                </h3>
                <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.75, margin: 0 }}>
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              { href: '/blog/pfas-in-san-antonio-water', label: 'PFAS in San Antonio guide' },
              { href: '/blog/san-antonio-water-quality', label: 'Full SAWS water quality guide' },
              { href: '/blog/hard-water-explained-scale-softeners-and-your-taps', label: 'What is hard water?' },
              { href: '/blog/how-to-test-your-tap-water-mail-in-labs-explained', label: 'Water testing near me' },
              { href: '/water-hardness?zip=78205', label: 'San Antonio hardness lookup' },
              { href: '/quiz', label: 'Filter quiz for SAWS water' },
            ].map((link) => (
              <Link
                prefetch
                key={link.href}
                href={link.href}
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#67e8f9',
                  textDecoration: 'none',
                  padding: '7px 10px',
                  background: 'rgba(8,145,178,0.12)',
                  borderRadius: 8,
                }}
              >
                {link.label} →
              </Link>
            ))}
          </div>
        </section>

        <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 12 }}>
            WHERE DOES SAN ANTONIO WATER COME FROM?
          </div>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 12px' }}>
            San Antonio draws primarily from the <strong style={{ color: '#e2e8f0' }}>Edwards Aquifer</strong> — one of the most productive aquifers in the US, fed by rainfall in the Texas Hill Country that percolates through limestone rock. This limestone geology is what makes SA water naturally hard and high in calcium, magnesium, and radium.
          </p>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, margin: 0 }}>
            SAWS also draws from the <strong style={{ color: '#e2e8f0' }}>Carrizo Aquifer</strong>, <strong style={{ color: '#e2e8f0' }}>Simsboro Aquifer</strong> (via the Vista Ridge Pipeline), and surface water sources during high demand periods. This blended supply means water quality can vary slightly by neighborhood and season.
          </p>
        </div>

        <div
          style={{
            padding: '20px 22px',
            background: '#071828',
            border: '2px solid rgba(249,115,22,0.3)',
            borderRadius: 12,
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f97316', letterSpacing: 2, marginBottom: 12 }}>
            ⚠️ SAN ANTONIO&apos;S HARD WATER PROBLEM
          </div>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 12px' }}>
            At 272 mg/L, San Antonio has some of the <strong style={{ color: '#e2e8f0' }}>hardest tap water of any major US city</strong>. Hard water isn&apos;t a health hazard, but it causes real problems:
          </p>
          <ul style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.85, margin: '0 0 12px', paddingLeft: 20 }}>
            <li>Scale buildup clogs pipes and reduces water heater efficiency by up to 30%</li>
            <li>Dishwashers leave white spots and film on glasses</li>
            <li>Soap and shampoo don&apos;t lather well — you use more product</li>
            <li>Skin and hair feel dry after showering</li>
            <li>Appliances (washing machines, coffee makers) have shorter lifespans</li>
          </ul>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, margin: 0 }}>
            <strong style={{ color: '#e2e8f0' }}>Solution:</strong> A salt-based water softener is the most effective treatment for SA&apos;s hard water. For drinking water specifically, a reverse osmosis system removes hardness minerals along with PFAS, radium, arsenic, and sodium.
          </p>
        </div>

        <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 16 }}>
            BEST FILTERS FOR SAN ANTONIO WATER
          </div>
          <p style={{ fontSize: 13, color: '#a8b4c4', margin: '0 0 22px' }}>
            Given SA&apos;s hard water, PFAS, radium, arsenic, and elevated sodium — here&apos;s what actually works:
          </p>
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
                <FilterPickCertLine certClaims={certClaimsForProductName(f.name, { hasPfas: true, hasHardness: true })} />
                <AffiliateLink className="wc-product-purchase" product={f.name} destination={'directLink' in f ? 'direct' : 'amazon'} page="water/san-antonio" city="san-antonio"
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

        {/* AdSense slot — mid-page (between filters and FAQ) */}
        <AdSenseSlot slotId="wc-ad-mid" />

        {/* Reddit community block */}
        <div style={{ padding: '20px 22px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f97316', letterSpacing: 2, marginBottom: 4 }}>
            WHAT SAN ANTONIO RESIDENTS SAY
          </div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>
            Compiled from r/sanantonio and r/watertreatment discussions — summarized themes, not endorsements
          </div>

          {[
            {
              theme: '"The scale is real — water heater died in 4 years"',
              detail: 'Hard water scale is the #1 complaint from SA residents. Multiple threads report water heaters, dishwashers, and coffee makers failing earlier than expected. The recurring fix: a whole-home salt-based softener paired with an RO for drinking.',
              tag: 'Hard Water',
              tagColor: '#f97316',
            },
            {
              theme: '"RO under the sink was a game changer for taste"',
              detail: 'The most-recommended fix for SA drinking water across Reddit threads is an under-sink reverse osmosis system. Users specifically cite the improvement in taste and the removal of the "mineral" aftertaste common with Edwards Aquifer water.',
              tag: 'Filters',
              tagColor: '#0891b2',
            },
            {
              theme: '"I tested for PFAS after the EPA announcement"',
              detail: 'After the EPA\'s 2024 PFAS rule, several SA residents posted about getting home tests or switching to RO pitchers. The Clearly Filtered pitcher is frequently mentioned as the most accessible no-install option for renters.',
              tag: 'PFAS',
              tagColor: '#ef4444',
            },
            {
              theme: '"SAWS meets legal limits — but that\'s not the same as clean"',
              detail: 'A recurring theme in r/sanantonio water threads: residents understanding the difference between EPA compliance and independent health guidelines. Many reference EWG data showing contaminants above health-advisory levels even when legal limits are met.',
              tag: 'EPA Compliance',
              tagColor: '#cbd5e1',
            },
          ].map(({ theme, detail, tag, tagColor }) => (
            <div
              key={tag}
              style={{
                padding: '14px 16px',
                background: '#0d2240',
                border: '1px solid #0f2336',
                borderRadius: 10,
                marginBottom: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: 1, padding: '2px 7px', borderRadius: 4, background: `${tagColor}22`, color: tagColor, border: `1px solid ${tagColor}44` }}>
                  {tag}
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', lineHeight: 1.4 }}>
                  {theme}
                </span>
              </div>
              <p style={{ fontSize: 13, color: '#a8b4c4', margin: 0, lineHeight: 1.6 }}>{detail}</p>
            </div>
          ))}

          <div style={{ marginTop: 14, fontSize: 13, color: '#94a3b8' }}>
            Sources:{' '}
            <a href="https://www.reddit.com/r/sanantonio/search/?q=water+quality" target="_blank" rel="noopener noreferrer" style={{ color: '#94a3b8', textDecoration: 'underline' }}>
              r/sanantonio water discussions
            </a>
            {' · '}
            <a href="https://www.reddit.com/r/watertreatment/search/?q=san+antonio" target="_blank" rel="noopener noreferrer" style={{ color: '#94a3b8', textDecoration: 'underline' }}>
              r/watertreatment
            </a>
          </div>
        </div>

        <ConversionNextStep page="/water/san-antonio" headingId="wc-san-antonio-next-mid" picks="pfas" />

        <div id="faq">
          <CityFAQ slug="san-antonio" faqs={sanAntonioFAQs} />
        </div>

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
            <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 2 }}>📋 Official SAWS 2026 Water Quality Report</div>
            <div style={{ fontSize: 13, color: '#a8b4c4' }}>Complete 2024 test results direct from San Antonio Water System</div>
          </div>
          <a
            href="https://www.saws.org/your-water/water-quality/water-quality-report/"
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
            View SAWS Report →
          </a>
        </div>

        {/* AdSense slot — below FAQ, above related guides */}
        <AdSenseSlot slotId="wc-ad-bottom" />

        <NewsletterSignup
          source="water-san-antonio"
          zip="78205"
          title="Weekly water treatment newsletter"
          description="General water testing, filtration, and maintenance guidance — one email per week. This does not monitor SAWS changes or local emergencies."
          compact
        />

        <div style={{ marginBottom: 56 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 12 }}>RELATED GUIDES</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { href: '/blog/san-antonio-water-quality', label: 'San Antonio water quality 2026 — full SAWS report' },
              { href: '/blog/pfas-in-san-antonio-water', label: 'PFAS in San Antonio water — levels & filters' },
              { href: '/blog/what-water-filter-removes-pfas', label: 'PFAS removal water filter — NSF certified options' },
              { href: '/blog/best-water-filter-for-lead-removal', label: 'Water filters that remove lead (NSF 53)' },
              { href: '/blog/hard-water-explained-scale-softeners-and-your-taps', label: 'What is hard water? Scale, softeners & taps' },
              { href: '/blog/best-water-filter-hard-water', label: 'Best filters for hard water — San Antonio & more' },
              { href: '/blog/how-to-test-your-tap-water-mail-in-labs-explained', label: 'Water testing near me — certified lab or mail-in kit' },
              { href: '/pfas', label: 'PFAS in tap water — EPA limits & filters' },
              { href: '/worst-pfas', label: 'US water systems with the highest PFAS — ranked' },
              { href: '/worst-pfas-cities', label: 'Worst cities for PFAS (MCL + peaks)' },
              { href: '/best-cities', label: 'Best tap water cities (safety score)' },
              { href: '/worst-hardness', label: 'Hardest tap water in America' },
              { href: '/rankings', label: 'State water quality rankings' },
              { href: '/water', label: 'All city water quality reports' },
            ].map(({ href, label }) => (
              <Link
                prefetch
                key={href}
                href={href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: '#071828',
                  border: '1px solid #1a3a5c',
                  borderRadius: 8,
                  textDecoration: 'none',
                  color: '#cbd5e1',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                {label} <span style={{ color: '#22d3ee' }}>→</span>
              </Link>
            ))}
          </div>
        </div>

        <ConversionNextStep page="/water/san-antonio" headingId="wc-san-antonio-next-end" picks="pfas" />

        <FounderCityAttribution />

        <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 32, lineHeight: 1.6, textAlign: 'center' }}>
          Data sourced from SAWS 2026 Water Quality Report (2024 data), EPA SDWIS, EPA UCMR5, and EWG Tap Water Database. WaterCheckup is not affiliated with SAWS or the EPA. Some filter links are affiliate links — we may earn a commission at no cost to you.
        </p>
      </div>
    </div>
  );
}
