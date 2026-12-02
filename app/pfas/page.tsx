import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { AffiliateLink } from '@/components/AffiliateLink';
import { PageFaq } from '@/components/PageFaq';
import { normalizeAmazonUrl } from '@/lib/amazon-affiliate';
import { breadcrumbListJsonLd } from '@/lib/breadcrumb-schema';
import { EPA_REFERENCE_LINKS, EPA_REGULATED_PFAS_MCL_PPT } from '@/lib/epa-data';
import { SITE_UCMR5_PFAS_SYSTEM_COUNT } from '@/lib/site-stats';
import { PFAS_PAGE_FAQS } from '@/lib/faq-pfas';
import { PFAS_SEO_DESCRIPTION, PFAS_SEO_TITLE } from '@/lib/serp-copy';
import { clearlyFilteredAmazonUrl, isClearlyFilteredBrand } from '@/lib/waterdrop-buy';
import { budgetPickBadgeForProductId } from '@/lib/budget-picks';
import { FRIZZLIFE_SK99_URL, isFrizzlifeBrand } from '@/lib/frizzlife-links';

export const metadata: Metadata = {
  title: PFAS_SEO_TITLE,
  description: PFAS_SEO_DESCRIPTION,
  alternates: { canonical: 'https://watercheckup.com/pfas' },
  openGraph: {
    title: PFAS_SEO_TITLE,
    description: PFAS_SEO_DESCRIPTION,
    images: [{ url: 'https://watercheckup.com/api/og?city=PFAS+Guide&score=&grade=&violations=', width: 1200, height: 630 }],
  },
};

const pfasBreadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'PFAS in Tap Water', path: '/pfas' },
]);

const p = { fontSize: 15, color: '#cbd5e1', lineHeight: 1.85, margin: '0 0 22px' } as React.CSSProperties;
const h2 = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '0 0 18px' } as React.CSSProperties;
const label = { fontSize: 13, fontWeight: 700, letterSpacing: 2, color: '#0891b2', marginBottom: 14, display: 'block' } as React.CSSProperties;

const PFAS_FACTS = [
  { stat: '45%', desc: 'of US tap water contains detectable PFAS — USGS 2023 study' },
  { stat: '12,000+', desc: 'individual PFAS compounds exist. EPA regulates 6.' },
  { stat: '4 ppt', desc: 'EPA 2024 MCL for PFOA and PFOS (MCLG is 0) — see EPA’s PFAS drinking-water rule' },
  { stat: SITE_UCMR5_PFAS_SYSTEM_COUNT, desc: 'water systems tested in the 2023-2025 federal PFAS monitoring program' },
];

const PFAS_SOURCES = [
  { name: 'Military bases & airports', icon: '✈️', desc: 'PFAS-containing firefighting foam (AFFF) used at military installations and civilian airports has contaminated groundwater across the US. This is the single largest source of PFAS in drinking water.' },
  { name: 'Industrial manufacturing', icon: '🏭', desc: 'Chemical plants, semiconductor manufacturers, and textile mills that use or produce PFAS compounds have contaminated water systems downwind and downstream.' },
  { name: 'Landfills', icon: '🗑️', desc: 'PFAS-containing products — nonstick cookware, food packaging, waterproof clothing — end up in landfills where PFAS leaches into groundwater.' },
  { name: 'Agriculture', icon: '🌾', desc: 'PFAS-contaminated sewage sludge applied to farmland as fertilizer has spread contamination into agricultural groundwater across many states.' },
  { name: 'Firefighting foam', icon: '🧯', desc: 'Local fire departments that trained with AFFF foam have contaminated wells and water systems near training sites across the country.' },
];

const HEALTH_EFFECTS = [
  { effect: 'Cancer', detail: 'Kidney cancer and testicular cancer are most strongly linked to PFAS exposure. Bladder cancer risk is also elevated.' },
  { effect: 'Thyroid disease', detail: 'PFAS interfere with thyroid hormone production and regulation, affecting metabolism, energy, and development.' },
  { effect: 'Immune system suppression', detail: 'PFAS reduce vaccine effectiveness and overall immune response, particularly in children.' },
  { effect: 'Developmental harm', detail: 'Exposure during pregnancy and early childhood affects fetal development, birth weight, and neurological development.' },
  { effect: 'High cholesterol', detail: 'PFAS disrupt lipid metabolism, consistently linked to elevated cholesterol levels in exposed populations.' },
  { effect: 'Liver damage', detail: 'PFAS accumulate in the liver and are linked to elevated liver enzymes and non-alcoholic fatty liver disease.' },
];

type FilterPick = {
  rank: number;
  name: string;
  brand: string;
  price: string;
  removal?: string;
  badge: string;
  badgeColor: string;
  why: string;
  cert: string;
  /** Waterdrop only — other brands are Amazon-only. */
  directLink?: string;
  amazon: string;
  outOfStock?: boolean;
};

const FILTERS: FilterPick[] = [
  {
    rank: 1,
    name: 'Clearly Filtered 10-Cup Pitcher',
    brand: 'Clearly Filtered',
    price: 'Check current price',
    removal: '>99.9%',
    badge: budgetPickBadgeForProductId(9),
    badgeColor: '#059669',
    why: 'NSF/ANSI 42 and 372 certified. Broader PFAS, lead, and 53/401/P473 figures are published lab tests, not NSF listings. Best no-install option for renters or anyone who can\'t install an under-sink system.',
    cert: 'NSF/ANSI 42, 372 (lab tests cover broader claims)',
    amazon: 'https://www.amazon.com/dp/B0DFC22BHT?tag=watercheckup-20',
  },
  {
    rank: 2,
    name: "Frizzlife SK99-NEW",
    brand: "Frizzlife",
    price: "Check current price",
    removal: "Check the exact model’s documented PFAS reduction",
    badge: "DIRECT-CONNECT CARBON",
    badgeColor: '#d97706',
    why: "Direct-connect carbon filtration for municipal cold water. Uses the existing faucet; no RO drain or electrical outlet. Does not reduce dissolved salts or soften water. Verify the exact cartridge’s listed reduction claims.",
    cert: "Check exact model performance data",
    amazon: '',
    directLink: FRIZZLIFE_SK99_URL,
  },
  {
    rank: 3,
    name: 'Waterdrop G3P600 Under-Sink RO',
    brand: 'Waterdrop',
    price: 'Check current price',
    removal: '>99%',
    badge: 'STRONGEST REMOVAL',
    badgeColor: '#0891b2',
    why: 'Reverse osmosis is the gold standard for PFAS removal — the only residential technology proven to remove PFAS at >99%. The G3P600 is NSF 58 certified, tankless, 600 GPD, and removes PFOA, PFOS, GenX, and all 6 EPA-regulated PFAS compounds.',
    cert: 'NSF/ANSI 42, 58, 372 per the manufacturer',
    directLink: 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb',
    amazon: '',
  },
];

const STATES_HIGH_RISK = [
  'Michigan', 'New York', 'California', 'Colorado', 'Texas',
  'North Carolina', 'New Jersey', 'Pennsylvania', 'Ohio', 'Illinois',
  'Alabama', 'Georgia', 'Florida', 'Massachusetts', 'Virginia',
];

export default function PfasPage() {
  return (
    <div style={{ minHeight: '100vh', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pfasBreadcrumbLd) }} />
      <SiteHeader variant="inner" showCta ctaLabel="Check My ZIP →" />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '48px 24px 100px' }}>

        {/* Hero */}
        <div style={{ marginBottom: 96 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#ef4444', letterSpacing: 2, marginBottom: 12 }}>PFAS FOREVER CHEMICALS</div>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 22px' }}>
            PFAS in Tap Water: EPA Limits, Health Risks &amp; How to Check by ZIP
          </h1>
          <p style={p}>
            PFAS — per- and polyfluoroalkyl substances — are a group of over 12,000 synthetic chemicals that don&apos;t break down in the environment or your body.
            They&apos;ve been manufactured since the 1940s and are now found in the drinking water of an estimated
            <strong style={{ color: '#e2e8f0' }}> 200 million Americans</strong>.
            In 2023 the USGS found PFAS in 45% of US tap water samples. In 2024 the{' '}
            <a href={EPA_REFERENCE_LINKS.pfasNpdwr} target="_blank" rel="noopener noreferrer" style={{ color: '#67e8f9', fontWeight: 700 }}>
              EPA set the first legally enforceable PFAS drinking-water limits
            </a>
            . Enter your ZIP code below to see whether your public water system was tested.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
            {PFAS_FACTS.map(f => (
              <div key={f.stat} style={{ flex: '1 1 160px', padding: '14px 16px', background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10 }}>
                <div style={{ fontSize: 26, fontWeight: 900, color: '#fca5a5', marginBottom: 4 }}>{f.stat}</div>
                <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>{f.desc}</div>
              </div>
            ))}
          </div>
          <Link prefetch href="/" style={{ display: 'inline-block', padding: '12px 24px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', borderRadius: 9, color: '#fff', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
            Check Your ZIP Code for PFAS →
          </Link>
        </div>

        {/* What are PFAS */}
        <div style={{ marginBottom: 96, padding: '24px 26px', background: 'linear-gradient(135deg,#0a1e35,#071525)', border: '1px solid #1a3a5c', borderRadius: 14 }}>
          <span style={label}>WHAT ARE PFAS?</span>
          <h2 style={h2}>Why they&apos;re called &quot;forever chemicals&quot;</h2>
          <p style={p}>PFAS stands for per- and polyfluoroalkyl substances. The name comes from the carbon-fluorine bond — the strongest bond in organic chemistry. That bond is why PFAS don&apos;t break down. Not in soil. Not in water. Not in your body. They accumulate over a lifetime of exposure.</p>
          <p style={p}>They were invented in the 1940s and put into everything: nonstick cookware, waterproof clothing, food packaging, firefighting foam, stain-resistant carpet, and hundreds of industrial processes. Decades of production and disposal have put PFAS into groundwater, rivers, and tap water across every state.</p>
          <p style={{ ...p, margin: 0 }}>The EPA regulates 6 PFAS compounds. Over 12,000 exist. Most have never been tested in drinking water. The 45% contamination figure only covers the ones we know to look for.</p>
        </div>

        {/* Sources */}
        <div style={{ marginBottom: 96 }}>
          <span style={label}>WHERE PFAS COMES FROM</span>
          <h2 style={h2}>How PFAS gets into drinking water</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {PFAS_SOURCES.map(s => (
              <div key={s.name} style={{ display: 'flex', gap: 14, padding: '14px 18px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 10 }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{s.icon}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>{s.name}</div>
                  <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.65 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Health effects */}
        <div style={{ marginBottom: 96 }}>
          <span style={label}>HEALTH EFFECTS</span>
          <h2 style={h2}>What PFAS does to your body</h2>
          <p style={p}>PFAS accumulate in blood and organs over time. Health effects are linked to long-term low-level exposure, not single acute events. The science has strengthened considerably since 2015.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {HEALTH_EFFECTS.map(h => (
              <div key={h.effect} style={{ padding: '14px 16px', background: '#0d2240', border: '1px solid rgba(239,68,68,0.2)', borderLeft: '3px solid #ef4444', borderRadius: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#fca5a5', marginBottom: 4 }}>{h.effect}</div>
                <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.6 }}>{h.detail}</div>
              </div>
            ))}
          </div>
        </div>

        {/* EPA 2024 rule */}
        <div style={{ marginBottom: 96, padding: '24px 26px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 14 }}>
          <span style={{ ...label, color: '#ef4444' }}>EPA 2024 PFAS RULE</span>
          <h2 style={h2}>The first legally enforceable PFAS limits in US history</h2>
          <p style={p}>
            In April 2024,{' '}
            <a href={EPA_REFERENCE_LINKS.pfasNpdwr} target="_blank" rel="noopener noreferrer" style={{ color: '#67e8f9', fontWeight: 700 }}>
              EPA finalized National Primary Drinking Water Regulations for PFAS
            </a>
            {' '}— the first legally enforceable Maximum Contaminant Levels (MCLs) for these compounds:
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            {[
              { compound: 'PFOA', limit: `${EPA_REGULATED_PFAS_MCL_PPT.PFOA} ppt`, note: 'MCLG is zero' },
              { compound: 'PFOS', limit: `${EPA_REGULATED_PFAS_MCL_PPT.PFOS} ppt`, note: 'MCLG is zero' },
              { compound: 'PFNA', limit: `${EPA_REGULATED_PFAS_MCL_PPT.PFNA} ppt`, note: 'Newly regulated 2024' },
              { compound: 'PFHxS', limit: `${EPA_REGULATED_PFAS_MCL_PPT.PFHxS} ppt`, note: 'Newly regulated 2024' },
              { compound: 'HFPO-DA (GenX)', limit: `${EPA_REGULATED_PFAS_MCL_PPT['HFPO-DA']} ppt`, note: 'Newly regulated 2024' },
              { compound: 'PFHxS + PFNA + GenX + PFBS', limit: 'Hazard Index 1', note: 'Mixture MCL' },
            ].map(c => (
              <div key={c.compound} style={{ flex: '1 1 120px', padding: '10px 14px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#ef4444' }}>{c.compound}</div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#f1f5f9' }}>{c.limit}</div>
                <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>{c.note}</div>
              </div>
            ))}
          </div>
          <p style={{ ...p, margin: 0 }}>Water systems have until 2027 to comply. Many systems that currently exceed these limits are still legally operating. Enter your ZIP to see if your system has PFAS detected above the new MCLs.</p>
        </div>

        {/* High risk states */}
        <div style={{ marginBottom: 96 }}>
          <span style={label}>HIGHEST RISK STATES</span>
          <h2 style={h2}>Where PFAS contamination is most documented</h2>
          <p style={p}>PFAS contamination has been found in all 50 states, but these states have the highest documented levels based on EPA monitoring data and state testing programs:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {STATES_HIGH_RISK.map(state => (
              <span key={state} style={{ padding: '6px 14px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 6, fontSize: 13, color: '#fca5a5', fontWeight: 600 }}>{state}</span>
            ))}
          </div>
          <p style={{ ...p, marginTop: 14, marginBottom: 0, fontSize: 13 }}>Risk is especially elevated near military bases, airports, chemical plants, and industrial manufacturing sites regardless of state.</p>
        </div>

        {/* Filters */}
        <div style={{ marginBottom: 96 }}>
          <span style={label}>WHAT ACTUALLY REMOVES PFAS</span>
          <h2 style={h2}>The only filters proven to remove PFAS</h2>
          <p style={p}>Not all filters remove PFAS. Standard carbon pitcher filters (Brita, PUR) do not remove PFAS effectively. Reverse osmosis and certified activated carbon block filters are the only residential technologies with documented PFAS removal.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {FILTERS.map(f => (
              <div key={f.rank} style={{ padding: '18px 20px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 16, fontWeight: 900, color: '#cbd5e1' }}>#{f.rank}</span>
                      <span style={{ fontSize: 15, fontWeight: 800, color: '#f1f5f9' }}>{f.name}</span>
                      <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: 1, background: f.badgeColor, color: '#fff', padding: '2px 8px', borderRadius: 4 }}>{f.badge}</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#cbd5e1', marginBottom: 6 }}>{f.brand} · {f.price} · PFAS removal: {f.removal} · {f.cert}</div>
                    <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.65, margin: 0 }}>{f.why}</p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                    {isFrizzlifeBrand(f.brand) && f.directLink ? (
                      <AffiliateLink href={f.directLink} product={f.name} brand={f.brand} destination="direct" page="pfas" target="_blank" rel="noopener noreferrer sponsored"
                        style={{ display: 'block', padding: '9px 16px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', color: '#fff', textDecoration: 'none', borderRadius: 7, fontSize: 13, fontWeight: 700, textAlign: 'center', border: 'none' }}>Frizzlife.com →</AffiliateLink>
                    ) : f.brand === 'Waterdrop' && f.directLink ? (
                      <AffiliateLink href={f.directLink} product={f.name} brand={f.brand} destination="direct" page="pfas" target="_blank" rel="noopener noreferrer sponsored"
                        style={{ display: 'block', padding: '9px 16px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', color: '#fff', textDecoration: 'none', borderRadius: 7, fontSize: 13, fontWeight: 700, textAlign: 'center', border: 'none' }}>Waterdrop.com →</AffiliateLink>
                    ) : isClearlyFilteredBrand(f.brand) ? (
                      <AffiliateLink href={clearlyFilteredAmazonUrl()} product={f.name} brand={f.brand} destination="amazon" page="pfas" target="_blank" rel="noopener noreferrer sponsored"
                        style={{ display: 'block', padding: '9px 16px', background: 'linear-gradient(135deg,#059669,#10b981)', color: '#fff', textDecoration: 'none', borderRadius: 7, fontSize: 13, fontWeight: 700, textAlign: 'center', border: 'none' }}>Check price on Amazon →</AffiliateLink>
                    ) : (
                      <AffiliateLink href={normalizeAmazonUrl(f.amazon) ?? f.amazon} product={f.name} brand={f.brand} destination="amazon" page="pfas" target="_blank" rel="noopener noreferrer sponsored"
                        style={{ display: 'block', padding: '9px 16px', background: '#0d2240', color: '#cbd5e1', textDecoration: 'none', borderRadius: 7, fontSize: 13, fontWeight: 700, textAlign: 'center', border: '1px solid #1a3a5c' }}>Amazon →</AffiliateLink>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, padding: '14px 16px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 8, fontSize: 13, color: '#cbd5e1' }}>
            ⚠ Filters labeled &quot;NSF certified&quot; without a specific standard number do not necessarily remove PFAS. Look for NSF/ANSI 58 (RO) or NSF/ANSI P473 (PFOA/PFOS specific) on the certification label.
          </div>
        </div>

        {/* CTA */}
        <div style={{ marginBottom: 96, padding: '28px', background: 'linear-gradient(135deg,#071828,#04111e)', border: '1px solid #ef4444', borderRadius: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#ef4444', letterSpacing: 2, marginBottom: 10 }}>CHECK YOUR WATER</div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '0 0 12px' }}>Is PFAS in your tap water?</h2>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 20px' }}>Enter your ZIP to see the EPA PFAS testing results for your exact water system — from the 2023-2025 federal monitoring program covering {SITE_UCMR5_PFAS_SYSTEM_COUNT} systems nationwide.</p>
          <Link prefetch href="/" style={{ display: 'inline-block', padding: '14px 32px', background: 'linear-gradient(135deg,#ef4444,#dc2626)', borderRadius: 10, color: '#fff', fontSize: 16, fontWeight: 700, textDecoration: 'none' }}>
            Check My Water Free →
          </Link>
        </div>

        <PageFaq
          faqs={PFAS_PAGE_FAQS.map((faq) => ({ question: faq.question, answer: faq.answer }))}
          pageUrl="https://watercheckup.com/pfas"
          heading="Frequently asked questions"
        />

        {/* Related */}
        <div>
          <span style={label}>RELATED GUIDES</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { href: '/blog/top-10-most-pfas-contaminated-cities', label: 'Top 10 most PFAS-contaminated US cities (2026 EPA data)' },
              { href: '/water/sugar-land', label: 'Sugar Land TX water — 672 ppt 6:2 FTS in UCMR5' },
              { href: '/worst-pfas', label: 'US water systems with the highest regulated PFAS violations' },
              { href: '/worst-water', label: 'Top 50 cities by peak PFAS detections (all compounds)' },
              { href: '/blog/what-water-filter-removes-pfas', label: 'PFAS removal water filter — NSF certified options' },
              { href: '/water/san-antonio', label: 'PFAS in San Antonio water — free city report' },
              { href: '/water/miami', label: 'Miami-Dade PFAS violations — free city report' },
              { href: '/water/parkersburg', label: 'Parkersburg WV — DuPont PFOA legacy report' },
              { href: '/water/state/maryland', label: 'Maryland water quality — PFAS, lead & city testing' },
              { href: '/water/gaithersburg', label: 'Gaithersburg water testing — WSSC and wells' },
              { href: '/rankings', label: 'Best tap water by city rankings' },
              { href: '/worst-cities', label: 'Worst drinking water by city' },
              { href: '/lead', label: 'Lead in Tap Water — EPA Data, Health Risks, and Best Filters' },
              { href: '/well', label: 'Well Water Filter Guide — Unregulated Risks by State' },
              { href: '/contaminants', label: 'Water Contaminant Guide — Every Major Contaminant Explained' },
              { href: '/quiz', label: 'Take the Filter Quiz — Get Matched to the Right System' },
              { href: '/', label: 'Free water quality check by ZIP — full EPA report' },
            ].map(({ href, label: lbl }) => (
              <Link key={href} prefetch href={href} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 8, textDecoration: 'none', color: '#cbd5e1', fontSize: 14, fontWeight: 600 }}>
                {lbl} <span style={{ color: '#0891b2' }}>→</span>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
