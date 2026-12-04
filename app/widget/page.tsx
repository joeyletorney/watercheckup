import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { widgetEmbedSnippet } from '@/lib/widget-embed';

export const metadata: Metadata = {
  title: 'Embeddable ZIP water-quality widget',
  description:
    'Paste a free WaterCheckup ZIP lookup on a local news, realtor, or plumber site. Opens the EPA-sourced tap water report in a new tab.',
  alternates: { canonical: 'https://watercheckup.com/widget' },
};

const snippet = widgetEmbedSnippet();

export default function WidgetPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <SiteHeader variant="inner" showCta ctaLabel="Check your ZIP →" ctaHref="/" />
      <main style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 20 }}>
          <Link prefetch={false} href="/" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <Link prefetch={false} href="/press" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Press
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span>Widget</span>
        </nav>

        <p style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 8 }}>
          EMBED
        </p>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 12px' }}>
          ZIP lookup widget
        </h1>
        <p style={{ fontSize: 16, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 28px' }}>
          For local newsrooms, realtor sites, and plumbers. Visitors type a ZIP; the WaterCheckup report opens in a
          new tab with <code style={{ color: '#67e8f9' }}>utm_source=widget&amp;utm_medium=embed</code> so you can
          see referrals in analytics.
        </p>

        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: '0 0 12px' }}>Preview</h2>
        <div
          style={{
            marginBottom: 28,
            padding: 16,
            background: '#071828',
            border: '1px solid #1a3a5c',
            borderRadius: 12,
          }}
        >
          <iframe
            src="/embed/zip"
            title="WaterCheckup ZIP lookup widget preview"
            style={{ width: '100%', maxWidth: 420, height: 210, border: 0, display: 'block', background: '#fff' }}
          />
        </div>

        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', margin: '0 0 12px' }}>Copy-paste snippet</h2>
        <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.6, margin: '0 0 12px' }}>
          Paste this HTML. The iframe is allowed to be framed; other WaterCheckup pages are not.
        </p>
        <pre
          style={{
            margin: '0 0 28px',
            padding: 16,
            background: '#040d14',
            border: '1px solid #1a3a5c',
            borderRadius: 12,
            color: '#e2e8f0',
            fontSize: 13,
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {snippet}
        </pre>

        <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.7 }}>
          Questions? See the{' '}
          <Link href="/press" style={{ color: '#67e8f9', fontWeight: 700 }}>
            press page
          </Link>{' '}
          or email Joe from{' '}
          <Link href="/contact" style={{ color: '#67e8f9', fontWeight: 700 }}>
            Contact
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
