import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { PageFaq } from '@/components/PageFaq';
import { AuthorReviewBadge } from '@/components/AuthorReviewBadge';
import { breadcrumbListJsonLd } from '@/lib/breadcrumb-schema';
import { AUTHOR_PAGE_URL, BLOG_AUTHOR_BYLINE } from '@/lib/site-stats';
import { SITE_LOGO_URL, SITE_ORIGIN, siteUrl } from '@/lib/site-url';
import {
  G3P600_NSF53_PFAS_LISTING,
  G3P600_NSF58_LISTING,
  IAPMO_PLD_URL,
  NSF_CERTIFIED_PRODUCTS_URL,
  NSF_WATER_STANDARDS_URL,
  RO_PFAS_ANSWER_DESCRIPTION,
  RO_PFAS_ANSWER_PATH,
  RO_PFAS_ANSWER_TITLE,
  RO_PFAS_DIRECT_ANSWER,
  RO_PFAS_FAQS,
  RO_PFAS_H1,
} from '@/lib/ro-pfas-answer';

const pageUrl = siteUrl(RO_PFAS_ANSWER_PATH);
const DATE_PUBLISHED = '2026-12-10';

export const metadata: Metadata = {
  title: RO_PFAS_ANSWER_TITLE,
  description: RO_PFAS_ANSWER_DESCRIPTION,
  alternates: { canonical: pageUrl },
  openGraph: {
    type: 'article',
    title: RO_PFAS_ANSWER_TITLE,
    description: RO_PFAS_ANSWER_DESCRIPTION,
    url: pageUrl,
    publishedTime: DATE_PUBLISHED,
    modifiedTime: DATE_PUBLISHED,
    authors: ['Joe Letorney'],
  },
};

const breadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'PFAS in Tap Water', path: '/pfas' },
  { name: RO_PFAS_H1, path: RO_PFAS_ANSWER_PATH },
]);

const articleLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: RO_PFAS_H1,
  description: RO_PFAS_ANSWER_DESCRIPTION,
  datePublished: DATE_PUBLISHED,
  dateModified: DATE_PUBLISHED,
  url: pageUrl,
  mainEntityOfPage: pageUrl,
  author: {
    '@type': 'Person',
    name: BLOG_AUTHOR_BYLINE.name,
    url: AUTHOR_PAGE_URL,
  },
  publisher: {
    '@type': 'Organization',
    name: 'WaterCheckup',
    url: SITE_ORIGIN,
    logo: SITE_LOGO_URL,
  },
};

const p: React.CSSProperties = { fontSize: 15, color: '#cbd5e1', lineHeight: 1.85, margin: '0 0 22px' };
const h2: React.CSSProperties = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '0 0 18px' };
const label: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: 2,
  color: '#0891b2',
  marginBottom: 14,
  display: 'block',
};
const link: React.CSSProperties = { color: '#67e8f9', fontWeight: 700, textDecoration: 'none' };

export default function DoesReverseOsmosisRemovePfasPage() {
  return (
    <div style={{ minHeight: '100vh', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <SiteHeader variant="inner" showCta ctaLabel="Check my zip code →" />

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 16 }}>
          <Link prefetch href="/" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <Link prefetch href="/pfas" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            PFAS
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span>Does reverse osmosis remove PFAS?</span>
        </nav>

        <span style={label}>DIRECT ANSWER</span>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 16px' }}>
          {RO_PFAS_H1}
        </h1>
        <AuthorReviewBadge />

        <div
          style={{
            margin: '0 0 32px',
            padding: '18px 20px',
            background: 'rgba(8,145,178,0.1)',
            border: '1px solid rgba(8,145,178,0.35)',
            borderLeft: '4px solid #0891b2',
            borderRadius: 12,
          }}
        >
          <p style={{ ...p, margin: 0, color: '#e2e8f0', fontSize: 16 }}>{RO_PFAS_DIRECT_ANSWER}</p>
        </div>

        <p style={p}>
          This is not a product roundup. For model-by-model comparisons, use the{' '}
          <Link prefetch href="/blog/best-ro-system-for-pfas-removal" style={link}>
            RO systems for PFAS guide
          </Link>{' '}
          and{' '}
          <Link prefetch href="/blog/what-water-filter-removes-pfas" style={link}>
            what water filter removes PFAS
          </Link>
          . Enter your zip code on WaterCheckup first so you know whether PFAS showed up in your public
          water system&apos;s EPA monitoring.
        </p>

        <div style={{ marginBottom: 96 }}>
          <span style={label}>CERTIFICATION</span>
          <h2 style={h2}>NSF/ANSI 58 and 53 PFAS claims</h2>
          <p style={p}>
            NSF/ANSI 58 is the reverse-osmosis drinking-water treatment standard. It covers how an RO
            system is built and which reduction claims are listed for that model. It is not, by itself, a
            PFAS listing. PFOA/PFOS reduction is a separate claim that may appear under NSF/ANSI 58 or
            under NSF/ANSI 53 (health-effects carbon devices). NSF/ANSI P473 is a PFOA/PFOS protocol some
            carbon products use.
          </p>
          <p style={p}>
            WaterCheckup already documents one example from the IAPMO Product Listing Directory: WD-G3P600
            is listed to NSF/ANSI 53 for PFOA/PFOS (file {G3P600_NSF53_PFAS_LISTING}) and to NSF/ANSI 58
            for reverse osmosis (file {G3P600_NSF58_LISTING}). That 58 file covers TDS, fluoride, cadmium,
            barium, radium, and lead — not PFOA/PFOS. Confirm the live listing before you buy.
          </p>
          <p style={{ ...p, margin: 0 }}>
            Look up the exact model in the{' '}
            <a href={NSF_CERTIFIED_PRODUCTS_URL} target="_blank" rel="noopener noreferrer" style={link}>
              NSF certified products directory
            </a>
            , the{' '}
            <a href={IAPMO_PLD_URL} target="_blank" rel="noopener noreferrer" style={link}>
              IAPMO Product Listing Directory
            </a>
            , or NSF&apos;s{' '}
            <a href={NSF_WATER_STANDARDS_URL} target="_blank" rel="noopener noreferrer" style={link}>
              water-treatment standards explainer
            </a>
            . A label that only says “NSF certified” is not enough.
          </p>
        </div>

        <div style={{ marginBottom: 96 }}>
          <span style={label}>WHAT TO LOOK FOR</span>
          <h2 style={h2}>Before you buy an RO for PFAS</h2>
          <ul style={{ margin: '0 0 22px', paddingLeft: 20, color: '#cbd5e1', fontSize: 15, lineHeight: 1.85 }}>
            <li>The model number on the box matches the NSF or IAPMO listing.</li>
            <li>An explicit PFOA/PFOS (or named PFAS) reduction claim — not chlorine taste only.</li>
            <li>Daily production you will actually use, plus a drain connection you can live with.</li>
            <li>Replacement filters you can change without a plumber.</li>
            <li>
              Your public-system snapshot. Start with a{' '}
              <Link prefetch href="/" style={link}>
                free zip code report
              </Link>
              ; a CCR average is not your kitchen tap.
            </li>
          </ul>
        </div>

        <div style={{ marginBottom: 96 }}>
          <span style={label}>MAINTENANCE</span>
          <h2 style={h2}>RO only reduces PFAS when it is maintained</h2>
          <p style={p}>
            Replace sediment and carbon prefilters on the manufacturer schedule — often every 6–12 months.
            Reverse-osmosis membranes are commonly replaced every 2–3 years with normal household use. If
            the unit has a TDS display, a sudden rise can mean the membrane is due. A neglected cartridge
            is not a certified result.
          </p>
          <p style={{ ...p, margin: 0 }}>
            Whole-house softeners do not remove PFAS. Refrigerator and faucet filters usually target
            chlorine taste; they count only with a listed PFAS claim. For the PFAS rule and zip code
            lookup, see the{' '}
            <Link prefetch href="/pfas" style={link}>
              PFAS in tap water guide
            </Link>
            .
          </p>
        </div>

        <PageFaq
          faqs={RO_PFAS_FAQS.map((faq) => ({ question: faq.question, answer: faq.answer }))}
          pageUrl={pageUrl}
          heading="Frequently asked questions"
        />

        <div>
          <span style={label}>RELATED</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { href: '/pfas', label: 'PFAS in tap water — EPA limits and zip code check' },
              { href: '/blog/best-ro-system-for-pfas-removal', label: 'Best RO systems for PFAS (buying guide)' },
              { href: '/blog/what-water-filter-removes-pfas', label: 'What water filter removes PFAS' },
              { href: '/blog/reverse-osmosis-vs-distilled-water', label: 'Reverse osmosis vs distilled water' },
              { href: '/watercheckup-vs-ewg', label: 'WaterCheckup vs EWG: legal limits vs health guidelines' },
              { href: '/methodology', label: 'Data sources and methodology' },
              { href: '/', label: 'Free water quality check by zip code' },
            ].map((item) => (
              <Link
                key={item.href}
                prefetch
                href={item.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: '#0d2240',
                  border: '1px solid #1a3a5c',
                  borderRadius: 8,
                  textDecoration: 'none',
                  color: '#cbd5e1',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                {item.label} <span style={{ color: '#0891b2' }}>→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
