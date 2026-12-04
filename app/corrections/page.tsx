import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { CORRECTIONS_CONTACT_EMAIL, CORRECTIONS_ENTRIES } from '@/lib/corrections-log';
import { UTILITIES_DATA_LASTMOD } from '@/lib/sitemap-dates';

export const metadata: Metadata = {
  title: {
    absolute: 'Corrections & Update Log — WaterCheckup',
  },
  description:
    'How WaterCheckup refreshes EPA utility, UCMR5, lead, and CCR data, plus a public log of corrections. Email joe@letorney.com to report an error.',
  alternates: { canonical: 'https://watercheckup.com/corrections' },
  openGraph: {
    title: 'Corrections & Update Log',
    description:
      'How WaterCheckup data is refreshed, and a public list of corrections. Report an error to joe@letorney.com.',
  },
};

const h2: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 800,
  color: '#f1f5f9',
  margin: '32px 0 12px',
};

const p: React.CSSProperties = {
  fontSize: 16,
  color: '#cbd5e1',
  lineHeight: 1.85,
  margin: '0 0 16px',
};

const card: React.CSSProperties = {
  padding: '18px 20px',
  background: '#0d2240',
  border: '1px solid #1a3a5c',
  borderRadius: 12,
  marginBottom: 12,
};

export default function CorrectionsPage() {
  const mailto = `mailto:${CORRECTIONS_CONTACT_EMAIL}?subject=${encodeURIComponent('WaterCheckup correction')}`;
  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <SiteHeader variant="inner" showCta ctaLabel="Check your ZIP →" ctaHref="/" />
      <main style={{ maxWidth: 680, margin: '0 auto', padding: '48px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 20 }}>
          <Link prefetch href="/" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span>Corrections</span>
        </nav>

        <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 8 }}>
          TRUST & TRANSPARENCY
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 12px' }}>
          Corrections & Update Log
        </h1>
        <p style={{ ...p, fontSize: 17, marginBottom: 28 }}>
          WaterCheckup is not a laboratory. Reports reuse public EPA records and our published scoring
          method. When we find an error in editorial copy, we fix it and log it here.
        </p>

        <h2 style={h2}>How data is refreshed</h2>
        <p style={p}>
          Public-water-system records in <code>data/utilities.json</code> are rebuilt from EPA ECHO&apos;s
          national SDWA bulk ZIP (the same SDWIS-derived download documented on ECHO). The packaged
          snapshot lastmod is {UTILITIES_DATA_LASTMOD}. Successful live SDWIS lookups are cached for about
          an hour; failed requests return an availability error instead of a clean history.
        </p>
        <p style={p}>
          PFAS figures come from EPA UCMR5 (the August 2026 occurrence dataset shipped in the app). Lead
          and copper context uses the Lead &amp; Copper Rule sampling file plus overlays. Consumer
          Confidence Report contaminant rows are built from published CCRs where we have a PWSID match.
          Full scoring and source notes live on the{' '}
          <Link prefetch href="/methodology" style={{ color: '#67e8f9', fontWeight: 700 }}>
            methodology
          </Link>{' '}
          page.
        </p>
        <p style={p}>
          Federal records can lag real events by weeks. A boil-water advisory issued this week may not
          yet appear in SDWIS. Always cross-check the official EPA and utility links in each report.
        </p>

        <h2 style={h2}>How to report an error</h2>
        <p style={p}>
          Email{' '}
          <a href={mailto} style={{ color: '#67e8f9', fontWeight: 800 }}>
            {CORRECTIONS_CONTACT_EMAIL}
          </a>{' '}
          with the page URL, what looks wrong, and a source if you have one. We use the same address as
          the{' '}
          <Link prefetch href="/contact" style={{ color: '#67e8f9', fontWeight: 700 }}>
            contact
          </Link>{' '}
          page. No account or form required.
        </p>

        <h2 style={h2}>Update log</h2>
        {CORRECTIONS_ENTRIES.map((entry) => (
          <article key={entry.title} style={card}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#67e8f9', letterSpacing: 1.2, marginBottom: 6 }}>
              {entry.dateDisplay}
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#f1f5f9', margin: '0 0 8px' }}>{entry.title}</h3>
            <p style={{ ...p, margin: 0, fontSize: 15 }}>{entry.body}</p>
          </article>
        ))}

        <p style={{ ...p, marginTop: 28, fontSize: 14, color: '#94a3b8' }}>
          This log lists verified editorial corrections. It is not a changelog of every data rebuild.
        </p>
      </main>
    </div>
  );
}
