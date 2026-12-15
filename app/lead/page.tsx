import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { AffiliateLink } from '@/components/AffiliateLink';
import { PageFaq } from '@/components/PageFaq';
import { normalizeAmazonUrl } from '@/lib/amazon-affiliate';
import { breadcrumbListJsonLd } from '@/lib/breadcrumb-schema';
import {
  EPA_LEAD_ACTION_LEVEL_UGL,
  EPA_LEAD_MCLG_UGL,
  EPA_LCRI_ACTION_LEVEL_UGL,
  EPA_REFERENCE_LINKS,
} from '@/lib/epa-data';
import { LEAD_PAGE_FAQS } from '@/lib/faq-lead';
import { LEAD_SEO_DESCRIPTION, LEAD_SEO_TITLE } from '@/lib/serp-copy';
import { clearlyFilteredAmazonUrl, isClearlyFilteredBrand } from '@/lib/waterdrop-buy';
import { budgetPickBadgeForProductId } from '@/lib/budget-picks';
import { FRIZZLIFE_SK99_URL, isFrizzlifeBrand } from '@/lib/frizzlife-links';
import { ProductCertRow } from '@/components/ProductCertRow';

export const metadata: Metadata = {
  title: LEAD_SEO_TITLE,
  description: LEAD_SEO_DESCRIPTION,
  alternates: { canonical: 'https://watercheckup.com/lead' },
  openGraph: {
    title: LEAD_SEO_TITLE,
    description: LEAD_SEO_DESCRIPTION,
    images: [{ url: 'https://watercheckup.com/api/og?city=Lead+Guide&score=&grade=&violations=', width: 1200, height: 630 }],
  },
};

const leadBreadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Lead in Tap Water', path: '/lead' },
]);

const p = { fontSize: 15, color: '#cbd5e1', lineHeight: 1.85, margin: '0 0 22px' } as React.CSSProperties;
const h2 = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '0 0 18px' } as React.CSSProperties;
const label = { fontSize: 13, fontWeight: 700, letterSpacing: 2, color: '#f59e0b', marginBottom: 14, display: 'block' } as React.CSSProperties;

const LEAD_FACTS = [
  { stat: `${EPA_LEAD_MCLG_UGL} ppb`, desc: 'EPA maximum contaminant level goal (MCLG) for lead — no safe exposure level' },
  { stat: `${EPA_LEAD_ACTION_LEVEL_UGL} µg/L`, desc: '90th percentile action level under the Lead & Copper Rule (system-wide tap sampling)' },
  { stat: '9M+', desc: 'estimated lead service lines still in use in the US (EPA estimates)' },
  { stat: '1986', desc: 'Safe Drinking Water Act banned new lead pipes & high-lead solder; older buildings still at risk' },
];

const PATHWAYS = [
  {
    name: 'Lead service lines (LSL)',
    icon: '🔗',
    desc: 'The pipe connecting your home to the water main may be lead — especially in pre-1950 construction and many Midwest / Northeast cities. When water sits in the line or chemistry changes, lead can dissolve into tap water.',
  },
  {
    name: 'Galvanized iron plumbing',
    icon: '⚙️',
    desc: 'Old galvanized pipes can accumulate lead particles released upstream and release them later. They are treated like lead service lines under modern inventory rules.',
  },
  {
    name: 'Lead solder & brass fixtures',
    icon: '🚰',
    desc: 'Lead solder was legal until 1986. “Lead-free” brass fixtures can still contain small amounts of lead that can leach, especially with soft or acidic water.',
  },
  {
    name: 'Building plumbing — not the treatment plant',
    icon: '🏠',
    desc: 'Treatment plants reduce corrosion, but lead at your tap usually comes from pipes and fixtures on the way to your glass — which is why your home’s age and your public water system’s service line inventory matter.',
  },
];

const HEALTH = [
  { who: 'Infants & children', detail: 'Irreversible effects on brain development, learning, and behavior — even at low levels that don’t change taste or color.' },
  { who: 'Pregnancy', detail: 'Lead crosses the placenta; maternal exposure can affect fetal development.' },
  { who: 'Adults', detail: 'Cardiovascular effects, kidney harm, and reproductive risks increase with chronic exposure.' },
];

type FilterPick = {
  rank: number;
  name: string;
  brand: string;
  price: string;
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
    name: 'ZeroWater 10-Cup Pitcher',
    brand: 'ZeroWater',
    price: 'Check current price',
    badge: budgetPickBadgeForProductId(10),
    badgeColor: '#059669',
    why: 'Certified by IAPMO to NSF/ANSI 53 for lead, mercury, Total PFAS, and hexavalent chromium (listed model ZEROP10). Arsenic is not an NSF 53 listing. No-install pitcher with a TDS meter.',
    cert: 'IAPMO NSF/ANSI 42, 53, 401',
    amazon: 'https://www.amazon.com/dp/B0DWTTYTQN?tag=watercheckup-20',
  },
  {
    rank: 2,
    name: 'Clearly Filtered 10-Cup Pitcher',
    brand: 'Clearly Filtered',
    price: 'Check current price',
    badge: 'BEST PITCHER',
    badgeColor: '#059669',
    why: 'NSF/ANSI 42 and 372 certified. Broader lead-reduction figures are published lab tests, not NSF listings — a practical option if you cannot install under-sink RO.',
    cert: 'NSF/ANSI 42, 372 (lab tests cover broader claims)',
    amazon: 'https://www.amazon.com/dp/B0DFC22BHT?tag=watercheckup-20',
  },
  {
    rank: 3,
    name: "Frizzlife SK99-NEW",
    brand: "Frizzlife",
    price: "Check current price",
    badge: "DIRECT-CONNECT CARBON",
    badgeColor: '#d97706',
    why: "Direct-connect carbon. Certified by IAPMO to NSF/ANSI 42 and 53 for chlorine, lead, and cysts. Not a PFOA/PFOS listing. Uses the existing faucet; no RO drain.",
    cert: "Check exact model performance data",
    amazon: '',
    directLink: FRIZZLIFE_SK99_URL,
  },
  {
    rank: 4,
    name: 'Waterdrop G3P600 Under-Sink RO',
    brand: 'Waterdrop',
    price: 'Check current price',
    badge: 'STRONGEST REMOVAL',
    badgeColor: '#0891b2',
    why: 'Certified by IAPMO to NSF/ANSI 53 for PFOA/PFOS and NSF/ANSI 58 for TDS, fluoride, cadmium, hexavalent chromium, and selenium. Not a certified lead listing. Use a lead-listed pitcher or carbon filter when lead is the concern.',
    cert: 'IAPMO NSF/ANSI 42, 53, 58',
    directLink: 'https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb',
    amazon: '',
  },
];

const CITIES_HIGH_LSL = [
  'Chicago', 'Detroit', 'Cleveland', 'Milwaukee', 'Pittsburgh',
  'Philadelphia', 'Baltimore', 'Newark', 'Washington DC', 'Buffalo',
];

export default function LeadPage() {
  return (
    <div style={{ minHeight: '100vh', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(leadBreadcrumbLd) }} />
      <SiteHeader variant="inner" showCta ctaLabel="Check My ZIP →" />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '48px 24px 100px' }}>

        <div style={{ marginBottom: 96 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', letterSpacing: 2, marginBottom: 12 }}>LEAD IN DRINKING WATER</div>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 22px' }}>
            Lead in Tap Water: EPA Limits, Pipes &amp; How to Check by ZIP
          </h1>
          <p style={p}>
            Lead is invisible, tasteless, and odorless. It usually does <strong style={{ color: '#e2e8f0' }}>not</strong> come from the river or reservoir — it leaches from
            <strong style={{ color: '#e2e8f0' }}> lead service lines, older building plumbing, and fixtures</strong> on the way to your tap.
            The{' '}
            <a href={EPA_REFERENCE_LINKS.leadInfo} target="_blank" rel="noopener noreferrer" style={{ color: '#67e8f9', fontWeight: 700 }}>
              EPA health goal (MCLG) for lead in drinking water is {EPA_LEAD_MCLG_UGL}
            </a>
            . Enter your ZIP code for a free public-supplier snapshot.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
            {LEAD_FACTS.map(f => (
              <div key={f.stat} style={{ flex: '1 1 160px', padding: '14px 16px', background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 10 }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#fcd34d', marginBottom: 4 }}>{f.stat}</div>
                <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>{f.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <Link prefetch href="/" style={{ display: 'inline-block', padding: '12px 24px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', borderRadius: 9, color: '#fff', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
              Check Your ZIP for Lead (EPA LCR Data) →
            </Link>
            <Link prefetch href="/blog/best-water-filter-for-lead-removal" style={{ fontSize: 14, fontWeight: 700, color: '#67e8f9', textDecoration: 'none' }}>
              Water filters that remove lead (2026 picks) →
            </Link>
          </div>
        </div>

        <div style={{ marginBottom: 96, padding: '24px 26px', background: 'linear-gradient(135deg,#0a1e35,#071525)', border: '1px solid #1a3a5c', borderRadius: 14 }}>
          <span style={label}>WHAT YOUR WATERCHECKUP REPORT SHOWS</span>
          <h2 style={h2}>Lead tap sampling &amp; your public water system</h2>
          <p style={p}>
            For public water systems, we pull <strong style={{ color: '#e2e8f0' }}>Lead and Copper Rule (LCR) sample results</strong> from EPA Envirofacts when available —
            so you can see recent system-level tap sampling tied to your ZIP&apos;s water system (not a lab test of your kitchen tap).
          </p>
          <p style={{ ...p, margin: 0 }}>
            Public water systems also maintain <strong style={{ color: '#e2e8f0' }}>service line inventories</strong> (lead, non-lead, or unknown) under federal rules.
            Check your public water system&apos;s public map or consumer confidence report (CCR) for whether <em>your</em> line is lead — that&apos;s separate from our EPA sample pull but essential context.
          </p>
        </div>

        <div style={{ marginBottom: 96 }}>
          <span style={label}>HOW LEAD ENTERS TAP WATER</span>
          <h2 style={h2}>Pathways from the street to your glass</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {PATHWAYS.map(x => (
              <div key={x.name} style={{ display: 'flex', gap: 14, padding: '14px 18px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 10 }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{x.icon}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>{x.name}</div>
                  <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.65 }}>{x.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 96 }}>
          <span style={label}>HEALTH EFFECTS</span>
          <h2 style={h2}>Why there is no “safe” lead level</h2>
          <p style={p}>Health agencies treat lead as a cumulative hazard — small exposures add up over time. The priority populations are children and pregnant people.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {HEALTH.map(h => (
              <div key={h.who} style={{ padding: '14px 16px', background: '#0d2240', border: '1px solid rgba(245,158,11,0.25)', borderLeft: '3px solid #f59e0b', borderRadius: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#fcd34d', marginBottom: 4 }}>{h.who}</div>
                <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.6 }}>{h.detail}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 96, padding: '24px 26px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 14 }}>
          <span style={{ ...label, color: '#f59e0b' }}>LEAD &amp; COPPER RULE (BASICS)</span>
          <h2 style={h2}>Action level vs. the health goal</h2>
          <p style={p}>
            The Lead and Copper Rule <strong style={{ color: '#e2e8f0' }}>{EPA_LEAD_ACTION_LEVEL_UGL} µg/L (ppb) action level</strong> applies to a statistical measure of public water system tap samples (the 90th percentile), not to every individual tap every day.
            If a system exceeds it, corrosion control and other responses are triggered — but <strong style={{ color: '#e2e8f0' }}>your tap can still have lead</strong> if you have a lead service line or lead-bearing plumbing, even when the system is “in compliance.”
          </p>
          <p style={{ ...p, margin: 0 }}>
            EPA finalized the{' '}
            <a href={EPA_REFERENCE_LINKS.lcri} target="_blank" rel="noopener noreferrer" style={{ color: '#67e8f9', fontWeight: 700 }}>
              Lead and Copper Rule Improvements
            </a>
            {' '}in October 2024, lowering the action level to {EPA_LCRI_ACTION_LEVEL_UGL} µg/L and requiring replacement of lead service lines. Always read your public water system&apos;s latest CCR for local status.
          </p>
        </div>

        <div style={{ marginBottom: 96 }}>
          <span style={label}>CITIES WITH DOCUMENTED LSL CHALLENGES</span>
          <h2 style={h2}>Where lead service lines are a known national issue</h2>
          <p style={p}>
            Many systems still have large inventories of lead or unknown service lines. Replacement programs are underway nationwide, but progress varies by city.
            This is not an exhaustive list — your public water system inventory is the source of truth.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {CITIES_HIGH_LSL.map(c => (
              <span key={c} style={{ padding: '6px 14px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 6, fontSize: 13, color: '#fcd34d', fontWeight: 600 }}>{c}</span>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 96 }}>
          <span style={label}>WHAT REMOVES LEAD</span>
          <h2 style={h2}>Certified filters — not guesswork</h2>
          <p style={p}>
            Boiling <strong style={{ color: '#e2e8f0' }}>does not</strong> remove lead. Look for <strong style={{ color: '#e2e8f0' }}>NSF/ANSI 53</strong> (or IAPMO/WQA equivalent) with an explicit lead-reduction claim for carbon systems, or <strong style={{ color: '#e2e8f0' }}>NSF/ANSI 58</strong> only when the RO model lists lead.
            Replace cartridges on schedule. Expired filters lose performance.
          </p>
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
                    <div style={{ fontSize: 13, color: '#cbd5e1', marginBottom: 6 }}>{f.brand} · {f.price}</div>
                    <ProductCertRow product={f.name} brand={f.brand} fallback={f.cert} />
                    <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.65, margin: 0 }}>{f.why}</p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                    {isFrizzlifeBrand(f.brand) && f.directLink ? (
                      <AffiliateLink href={f.directLink} product={f.name} brand={f.brand} destination="direct" page="lead" target="_blank" rel="noopener noreferrer sponsored"
                        style={{ display: 'block', padding: '9px 16px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', color: '#fff', textDecoration: 'none', borderRadius: 7, fontSize: 13, fontWeight: 700, textAlign: 'center', border: 'none' }}>Frizzlife.com →</AffiliateLink>
                    ) : f.brand === 'Waterdrop' && f.directLink ? (
                      <AffiliateLink href={f.directLink} product={f.name} brand={f.brand} destination="direct" page="lead" target="_blank" rel="noopener noreferrer sponsored"
                        style={{ display: 'block', padding: '9px 16px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', color: '#fff', textDecoration: 'none', borderRadius: 7, fontSize: 13, fontWeight: 700, textAlign: 'center', border: 'none' }}>Waterdrop.com →</AffiliateLink>
                    ) : isClearlyFilteredBrand(f.brand) ? (
                      <AffiliateLink href={clearlyFilteredAmazonUrl()} product={f.name} brand={f.brand} destination="amazon" page="lead" target="_blank" rel="noopener noreferrer sponsored"
                        style={{ display: 'block', padding: '9px 16px', background: 'linear-gradient(135deg,#059669,#10b981)', color: '#fff', textDecoration: 'none', borderRadius: 7, fontSize: 13, fontWeight: 700, textAlign: 'center', border: 'none' }}>Check price on Amazon →</AffiliateLink>
                    ) : (
                      <AffiliateLink href={normalizeAmazonUrl(f.amazon) ?? f.amazon} product={f.name} brand={f.brand} destination="amazon" page="lead" target="_blank" rel="noopener noreferrer sponsored"
                        style={{ display: 'block', padding: '9px 16px', background: '#0d2240', color: '#cbd5e1', textDecoration: 'none', borderRadius: 7, fontSize: 13, fontWeight: 700, textAlign: 'center', border: '1px solid #1a3a5c' }}>Amazon →</AffiliateLink>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 96, padding: '28px', background: 'linear-gradient(135deg,#071828,#04111e)', border: '1px solid #f59e0b', borderRadius: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', letterSpacing: 2, marginBottom: 10 }}>FREE ZIP LOOKUP</div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '0 0 12px' }}>See lead-related data for your water system</h2>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 20px' }}>
            Enter your ZIP for a full report — including Lead and Copper Rule sample results when published for your system, open violations, and filter picks matched to your water.
          </p>
          <Link prefetch href="/" style={{ display: 'inline-block', padding: '14px 32px', background: 'linear-gradient(135deg,#f59e0b,#d97706)', borderRadius: 10, color: '#0f172a', fontSize: 16, fontWeight: 800, textDecoration: 'none' }}>
            Check My Water Free →
          </Link>
        </div>

        <PageFaq
          faqs={LEAD_PAGE_FAQS.map((faq) => ({ question: faq.question, answer: faq.answer }))}
          pageUrl="https://watercheckup.com/lead"
          heading="Frequently asked questions"
        />

        <div>
          <span style={label}>RELATED GUIDES</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { href: '/worst-lead', label: 'US water systems with the highest lead — ranked' },
              { href: '/pfas', label: 'PFAS in Drinking Water — EPA Limits & Best Filters' },
              { href: '/well', label: 'Well Water Filter Guide — Private Well Risks by State' },
              { href: '/water/state/maryland', label: 'Maryland water quality — PFAS, lead & city testing' },
              { href: '/water/gaithersburg', label: 'Gaithersburg water testing — well vs city (WSSC)' },
              { href: '/rankings', label: 'Best tap water by city — state rankings' },
              { href: '/worst-cities', label: 'Worst drinking water by city' },
              { href: '/blog/best-water-filter-for-lead-removal', label: 'Best Water Filters for Lead Removal 2026' },
              { href: '/contaminants', label: 'Water Contaminant Guide' },
              { href: '/', label: 'Check Your ZIP — Full EPA Water Report' },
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
