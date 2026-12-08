import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/app/components/SiteHeader';
import { GetWaterTestedHere } from '@/components/GetWaterTestedHere';
import {
  CONTAMINANT_PAGE_SLUGS,
  formatContaminantValue,
  getContaminantOccurrences,
  getContaminantPage,
  type ContaminantPageSlug,
} from '@/lib/contaminant-pages';
import { SITE_ORIGIN } from '@/lib/site-url';
import { clipMeta, SERP_DESCRIPTION_MAX, SERP_TITLE_MAX } from '@/lib/serp-copy';
import { UtilityDataAsOf } from '@/components/UtilityDataAsOf';

export function generateStaticParams() {
  return CONTAMINANT_PAGE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const page = getContaminantPage(slug);
  if (!page) return { title: 'Contaminant not found' };
  const title = clipMeta(page.title, SERP_TITLE_MAX);
  const description = clipMeta(page.description, SERP_DESCRIPTION_MAX);
  return {
    title,
    description,
    alternates: { canonical: `${SITE_ORIGIN}/contaminants/${page.slug}` },
    openGraph: { title, description },
  };
}

export default async function ContaminantDataPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const page = getContaminantPage(slug);
  if (!page) notFound();
  const rows = getContaminantOccurrences(page.slug as ContaminantPageSlug);

  return (
    <div style={{ minHeight: '100vh', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <SiteHeader variant="inner" showCta ctaLabel="Check My ZIP →" />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 20 }}>
          <Link href="/" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <Link href="/contaminants" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Contaminants
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span style={{ color: '#cbd5e1' }}>{page.name}</span>
        </nav>

        <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 10 }}>
          NATIONWIDE MONITORING · {page.symbol}
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 12px' }}>
          {page.name} in U.S. tap water
        </h1>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 8px' }}>Page updated Dec 2026</p>
        <UtilityDataAsOf />
        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 22px' }}>
          Highest recorded values in the packaged dataset this site already ships. {page.snapshotNote}
        </p>

        <div
          style={{
            marginBottom: 28,
            padding: '16px 18px',
            background: '#0d2240',
            border: '1px solid #1a3a5c',
            borderRadius: 12,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 1, marginBottom: 6 }}>
            LEGAL LIMIT / EPA BENCHMARK
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>{page.legalLimitLabel}</div>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.7, margin: '0 0 12px' }}>{page.legalLimitDetail}</p>
          <p style={{ fontSize: 13, margin: 0, lineHeight: 1.7 }}>
            {page.epaSources.map((source, i) => (
              <span key={source.href}>
                {i > 0 ? ' · ' : null}
                <a href={source.href} target="_blank" rel="noopener noreferrer" style={{ color: '#67e8f9', fontWeight: 600 }}>
                  {source.label} →
                </a>
              </span>
            ))}
          </p>
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', margin: '0 0 10px' }}>
          Where it appears in this snapshot
        </h2>
        <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.7, margin: '0 0 14px' }}>
          Top {rows.length} public water systems by recorded {page.name} in the {page.snapshotLabel}. System names
          come from city guides or ZIP lookup when WaterCheckup has them; otherwise the PWSID is shown. These are not
          address-level results.
        </p>
        <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #1a3a5c', marginBottom: 36 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#071828', textAlign: 'left' }}>
                {['#', 'System', 'State', `Recorded (${page.unit})`, 'PWSID'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '12px 14px',
                      color: '#cbd5e1',
                      fontWeight: 800,
                      fontSize: 12,
                      letterSpacing: 1,
                      borderBottom: '1px solid #1a3a5c',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '14px', color: '#cbd5e1' }}>
                    No record found in the packaged file.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.pwsid} style={{ borderBottom: '1px solid #0f2336' }}>
                    <td style={{ padding: '11px 14px', color: '#94a3b8' }}>{row.rank}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <Link prefetch href={row.href} style={{ color: '#67e8f9', fontWeight: 700, textDecoration: 'none' }}>
                        {row.name}
                      </Link>
                    </td>
                    <td style={{ padding: '11px 14px', color: '#cbd5e1' }}>{row.state}</td>
                    <td style={{ padding: '11px 14px', color: '#e2e8f0', fontWeight: 700 }}>
                      {formatContaminantValue(row.value, row.unit)}
                    </td>
                    <td style={{ padding: '11px 14px', color: '#94a3b8', fontFamily: 'monospace' }}>{row.pwsid}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '-24px 0 36px' }}>Source: {page.snapshotLabel}.</p>

        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', margin: '0 0 10px' }}>How to test</h2>
        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 16px' }}>{page.howToTest}</p>
        <GetWaterTestedHere variant="city" page={`/contaminants/${page.slug}`} />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
          {page.related.map((link) => (
            <Link
              key={link.href}
              prefetch
              href={link.href}
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: '#67e8f9',
                textDecoration: 'none',
                padding: '8px 12px',
                background: 'rgba(8,145,178,0.12)',
                borderRadius: 8,
              }}
            >
              {link.label} →
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
