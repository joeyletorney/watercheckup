import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { PageFaq } from '@/components/PageFaq';
import { AuthorReviewBadge } from '@/components/AuthorReviewBadge';
import { breadcrumbListJsonLd } from '@/lib/breadcrumb-schema';
import { AUTHOR_PAGE_URL, BLOG_AUTHOR_BYLINE } from '@/lib/site-stats';
import { SITE_LOGO_URL, SITE_ORIGIN, siteUrl } from '@/lib/site-url';
import {
  EPA_ARSENIC_MCL_PPB,
  EPA_PFOA_MCL_PPT,
  EPA_PFOS_MCL_PPT,
  EPA_REFERENCE_LINKS,
  EPA_TTHM_MCL_PPB,
  EWG_ARSENIC_GUIDELINE_PPB,
  EWG_TAP_WATER_DATABASE_URL,
  EWG_TTHM_GUIDELINE_PPB,
  WATERCHECKUP_VS_EWG_DESCRIPTION,
  WATERCHECKUP_VS_EWG_FAQS,
  WATERCHECKUP_VS_EWG_H1,
  WATERCHECKUP_VS_EWG_PATH,
  WATERCHECKUP_VS_EWG_TITLE,
} from '@/lib/watercheckup-vs-ewg';

const pageUrl = siteUrl(WATERCHECKUP_VS_EWG_PATH);
const DATE_PUBLISHED = '2026-12-10';

export const metadata: Metadata = {
  title: WATERCHECKUP_VS_EWG_TITLE,
  description: WATERCHECKUP_VS_EWG_DESCRIPTION,
  alternates: { canonical: pageUrl },
  openGraph: {
    type: 'article',
    title: WATERCHECKUP_VS_EWG_TITLE,
    description: WATERCHECKUP_VS_EWG_DESCRIPTION,
    url: pageUrl,
    publishedTime: DATE_PUBLISHED,
    modifiedTime: DATE_PUBLISHED,
    authors: ['Joe Letorney'],
  },
};

const breadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Methodology', path: '/methodology' },
  { name: WATERCHECKUP_VS_EWG_H1, path: WATERCHECKUP_VS_EWG_PATH },
]);

const articleLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: WATERCHECKUP_VS_EWG_H1,
  description: WATERCHECKUP_VS_EWG_DESCRIPTION,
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
const th: React.CSSProperties = {
  textAlign: 'left',
  fontSize: 13,
  fontWeight: 700,
  color: '#94a3b8',
  padding: '10px 12px',
  borderBottom: '1px solid #1a3a5c',
};
const td: React.CSSProperties = {
  fontSize: 14,
  color: '#cbd5e1',
  padding: '10px 12px',
  borderBottom: '1px solid #1a3a5c',
  verticalAlign: 'top',
  lineHeight: 1.55,
};

export default function WaterCheckupVsEwgPage() {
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
          <Link prefetch href="/methodology" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Methodology
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span>WaterCheckup vs EWG</span>
        </nav>

        <span style={label}>HOW THE NUMBERS DIFFER</span>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 16px' }}>
          {WATERCHECKUP_VS_EWG_H1}
        </h1>
        <AuthorReviewBadge />

        <p style={p}>
          The Environmental Working Group&apos;s{' '}
          <a href={EWG_TAP_WATER_DATABASE_URL} target="_blank" rel="noopener noreferrer" style={link}>
            Tap Water Database
          </a>{' '}
          flags contaminants when a utility&apos;s reported average exceeds EWG&apos;s own health guidelines.
          WaterCheckup reports EPA legal limits and monitoring records for the public water system that
          serves a zip code. Those are different benchmarks, so the same water can look “over” on EWG and
          “within limits” on WaterCheckup — both readings can be true at once.
        </p>

        <div style={{ marginBottom: 96, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 520 }}>
            <caption style={{ captionSide: 'bottom', textAlign: 'left', fontSize: 13, color: '#94a3b8', paddingTop: 10 }}>
              Comparison of what each site measures against. Not a ranking of either organization.
            </caption>
            <thead>
              <tr>
                <th style={th}> </th>
                <th style={th}>WaterCheckup</th>
                <th style={th}>EWG Tap Water Database</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={td}>Primary comparison</td>
                <td style={td}>EPA legal limits (MCLs) and federal monitoring records</td>
                <td style={td}>EWG health guidelines</td>
              </tr>
              <tr>
                <td style={td}>PFAS</td>
                <td style={td}>
                  EPA UCMR5 monitoring compared with EPA&apos;s 2024 limits ({EPA_PFOA_MCL_PPT} ppt PFOA
                  and {EPA_PFOS_MCL_PPT} ppt PFOS)
                </td>
                <td style={td}>Utility averages compared with EWG&apos;s published PFOA/PFOS health guidelines</td>
              </tr>
              <tr>
                <td style={td}>Question answered</td>
                <td style={td}>What did EPA record for this public water system?</td>
                <td style={td}>Is the utility average above EWG&apos;s health guideline?</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ marginBottom: 96 }}>
          <span style={label}>WHY THE NUMBERS DIFFER</span>
          <h2 style={h2}>Legal limits are not health guidelines</h2>
          <p style={p}>
            An EPA Maximum Contaminant Level is an enforceable legal limit. EPA also publishes Maximum
            Contaminant Level Goals (MCLGs), which are health-based and not independently enforceable. For
            several contaminants the MCLG is lower than the MCL. See{' '}
            <a href={EPA_REFERENCE_LINKS.npdwr} target="_blank" rel="noopener noreferrer" style={link}>
              EPA National Primary Drinking Water Regulations
            </a>
            .
          </p>
          <p style={p}>
            EWG publishes independent health guidelines that are often much stricter than EPA MCLs. That
            is a stated design choice of the Tap Water Database, not an EPA finding. WaterCheckup does not
            treat an EWG guideline as a legal limit.
          </p>
          <p style={p}>
            Concrete examples already used on WaterCheckup: EPA&apos;s arsenic MCL is {EPA_ARSENIC_MCL_PPB}{' '}
            ppb; EWG&apos;s health guideline for arsenic, as packaged on this site, is{' '}
            {EWG_ARSENIC_GUIDELINE_PPB} ppb. EPA&apos;s total trihalomethanes MCL is {EPA_TTHM_MCL_PPB} ppb;
            EWG&apos;s packaged TTHM guideline is {EWG_TTHM_GUIDELINE_PPB} ppb. A utility average between
            those pairs can be legal under EPA rules and still flagged on EWG.
          </p>
          <p style={{ ...p, margin: 0 }}>
            WaterCheckup&apos;s primary published figures remain EPA legal limits and monitoring records.
            Some reports also show EWG health guidelines as a clearly labeled secondary comparison. That
            layer is explained on the{' '}
            <Link prefetch href="/methodology" style={link}>
              methodology
            </Link>{' '}
            page. Neither site is a laboratory test of a kitchen tap.
          </p>
        </div>

        <div style={{ marginBottom: 96 }}>
          <span style={label}>HOW TO USE BOTH</span>
          <h2 style={h2}>Read them as complementary, not competing</h2>
          <p style={p}>
            Use WaterCheckup when you want the EPA snapshot for a zip code: UCMR5 PFAS monitoring, SDWIS
            records, and a match to NSF-certified filter types. Use EWG when you want to see the same
            utility numbers against a stricter health-based yardstick. If the two sites seem to disagree,
            check which benchmark each headline used before assuming either file is in error.
          </p>
          <p style={{ ...p, margin: 0 }}>
            WaterCheckup is not affiliated with EWG. For PFAS counts journalists can cite from this site,
            see the{' '}
            <Link prefetch href="/pfas" style={link}>
              PFAS data page
            </Link>{' '}
            and the{' '}
            <Link prefetch href="/state-of-tap-water-2026" style={link}>
              State of U.S. Tap Water 2026
            </Link>{' '}
            study.
          </p>
        </div>

        <PageFaq
          faqs={WATERCHECKUP_VS_EWG_FAQS.map((faq) => ({ question: faq.question, answer: faq.answer }))}
          pageUrl={pageUrl}
          heading="Frequently asked questions"
        />

        <div>
          <span style={label}>RELATED</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { href: '/methodology', label: 'WaterCheckup data sources and scoring' },
              { href: '/pfas', label: 'PFAS in tap water — EPA limits and zip code check' },
              { href: '/state-of-tap-water-2026', label: 'State of U.S. Tap Water 2026' },
              { href: '/press', label: 'Press kit' },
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
