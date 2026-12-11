import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import {
  AUTHOR_FORMER_WQA_CREDENTIAL,
  AUTHOR_PAGE_URL,
  AUTHOR_TIKTOK_URL,
  SITE_PUBLIC_WATER_SYSTEM_COUNT,
  SITE_UCMR5_PFAS_SYSTEM_COUNT,
  SITE_ZIP_LOOKUP_COUNT,
} from '@/lib/site-stats';
import { widgetEmbedSnippet } from '@/lib/widget-embed';

export const metadata: Metadata = {
  title: {
    absolute: 'Press — WaterCheckup media kit, data sources, and contact',
  },
  description:
    'Press and media kit for WaterCheckup: Joe Letorney bio, EPA SDWIS/UCMR methodology, story angles, logo downloads, and a ZIP lookup widget for newsrooms.',
  alternates: { canonical: 'https://watercheckup.com/press' },
  openGraph: {
    title: 'Press — WaterCheckup',
    description:
      'Media kit: founder bio, EPA data sources, rankings journalists can use, and an embeddable ZIP lookup widget.',
  },
};

const CONTACT_EMAIL = 'joe@letorney.com';
const snippet = widgetEmbedSnippet();

const h2: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 800,
  color: '#f1f5f9',
  margin: '40px 0 12px',
  lineHeight: 1.3,
};

const p: React.CSSProperties = {
  fontSize: 16,
  color: '#cbd5e1',
  lineHeight: 1.8,
  margin: '0 0 16px',
};

const card: React.CSSProperties = {
  padding: '16px 18px',
  background: '#0d2240',
  border: '1px solid #1a3a5c',
  borderRadius: 12,
  marginBottom: 10,
};

const STORY_ANGLES = [
  { href: '/state-of-tap-water-2026', label: 'State of U.S. Tap Water 2026', detail: 'Citable annual study: UCMR5 PFAS over 4 ppt, lead 90th percentiles, hardness, and Massachusetts rows — with sample sizes and a suggested citation.' },
  { href: '/rankings', label: 'Best tap water by city', detail: 'City-level safety scores from EPA-linked records.' },
  { href: '/worst-cities', label: 'Worst cities (safety score)', detail: 'Lowest-scoring cities in the current snapshot.' },
  { href: '/worst-lead', label: 'Lead pipe risk cities', detail: 'Lead-service-line and LCR risk lists.' },
  { href: '/pfas', label: 'PFAS guide', detail: 'Forever-chemical context, UCMR5 state tables, methodology note, and a suggested citation.' },
  { href: '/watercheckup-vs-ewg', label: 'WaterCheckup vs EWG', detail: 'Legal limits versus EWG health guidelines — why the same utility can look different on each site.' },
  { href: '/does-reverse-osmosis-remove-pfas', label: 'Does reverse osmosis remove PFAS?', detail: 'Direct answer on NSF/ANSI 58 and 53 PFOA/PFOS claims.' },
  { href: '/worst-pfas', label: 'Highest PFAS systems', detail: 'Systems with the highest packaged UCMR5 detections.' },
  { href: '/methodology', label: 'Data sources & scoring', detail: 'How SDWIS, UCMR5, and related EPA sets are used.' },
] as const;

export default function PressPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <SiteHeader variant="inner" showCta ctaLabel="Check your ZIP →" ctaHref="/" />
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#a8b4c4', marginBottom: 20 }}>
          <Link prefetch href="/" style={{ color: '#a8b4c4', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span>Press</span>
        </nav>

        <p style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 8 }}>
          MEDIA KIT
        </p>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 12px' }}>
          Press &amp; media
        </h1>
        <p style={{ ...p, fontSize: 17, marginBottom: 8 }}>
          WaterCheckup publishes free, EPA-sourced tap water reports by ZIP. This page is for journalists, producers,
          and researchers who want a bio, data caveats, and a ZIP lookup they can embed.
        </p>

        <h2 style={h2}>Joe Letorney</h2>
        <figure
          style={{
            margin: '0 0 18px',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <Image
            src="/joe-letorney.jpeg"
            alt="Headshot of Joe Letorney, 30-year water treatment expert and founder of WaterCheckup"
            width={120}
            height={120}
            style={{ borderRadius: 14, objectFit: 'cover', objectPosition: 'center 15%', border: '1px solid #1a3a5c' }}
          />
          <figcaption style={{ fontSize: 13, color: '#94a3b8', maxWidth: 360, lineHeight: 1.55 }}>
            Joe Letorney, founder of WaterCheckup.
          </figcaption>
        </figure>
        <p style={p}>
          Joe Letorney is a 30-year water treatment expert and founder of WaterCheckup. He is a {AUTHOR_FORMER_WQA_CREDENTIAL}.
          The WQA Certified Water Specialist (CWS) Level VI credential is former, not current.
        </p>
        <p style={p}>
          WaterCheckup bylines and the{' '}
          <Link href={AUTHOR_PAGE_URL.replace('https://watercheckup.com', '')} style={{ color: '#67e8f9' }}>
            author page
          </Link>{' '}
          use those same facts. Additional career detail is on the{' '}
          <Link href="/about" style={{ color: '#67e8f9' }}>
            About page
          </Link>
          . Press bios should use only the credentials listed there.
        </p>
        <p style={{ fontSize: 14, color: '#94a3b8', margin: '0 0 8px' }}>
          <a href={AUTHOR_TIKTOK_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#67e8f9', fontWeight: 700 }}>
            TikTok @joethewaterpro
          </a>
        </p>

        <h2 style={h2}>What WaterCheckup is</h2>
        <p style={p}>
          WaterCheckup is a free lookup of public drinking-water records by US ZIP code. A report shows a WaterCheckup
          Safety Score (0–100), PFAS signals from EPA UCMR5, violation history from EPA SDWIS where available, and
          NSF-oriented filter comparisons. It is not a laboratory and it does not sample a household tap.
        </p>
        <p style={p}>
          Coverage figures used on the site: {SITE_ZIP_LOOKUP_COUNT} ZIP codes mapped to EPA SDWIS,{' '}
          {SITE_PUBLIC_WATER_SYSTEM_COUNT} community water systems, and {SITE_UCMR5_PFAS_SYSTEM_COUNT} systems in the
          packaged UCMR5 PFAS round. Source dates vary; confirm current compliance with the supplier.
        </p>

        <h2 style={h2}>Data sources and methodology</h2>
        <p style={p}>
          Reports combine EPA public databases the way the rest of this site does — primarily EPA SDWIS (Safe Drinking
          Water Information System) for public water systems and violations, and EPA UCMR5 (Unregulated Contaminant
          Monitoring Rule, 2023–2025) for PFAS. Lead and copper tap sampling, lead-service-line inventories, and ECHO
          enforcement history are used where the app already surfaces them. Full sourcing, score caps, and limits are
          on{' '}
          <Link href="/methodology" style={{ color: '#67e8f9' }}>
            Data sources &amp; methodology
          </Link>
          .
        </p>

        <h2 style={h2}>Story angles and data journalists can use</h2>
        <p style={p}>
          Start with the{' '}
          <Link href="/state-of-tap-water-2026" style={{ color: '#67e8f9', fontWeight: 800 }}>
            State of U.S. Tap Water 2026
          </Link>{' '}
          study — headline stats, ranked tables, a suggested citation, and this media kit. The other pages below
          are live, cite EPA-linked snapshots, and are meant for reporting — not as a substitute for the primary
          EPA files.
        </p>
        {STORY_ANGLES.map((item) => (
          <div key={item.href} style={card}>
            <Link href={item.href} style={{ color: '#67e8f9', fontWeight: 800, textDecoration: 'none', fontSize: 15 }}>
              {item.label} →
            </Link>
            <p style={{ fontSize: 14, color: '#94a3b8', margin: '6px 0 0', lineHeight: 1.55 }}>{item.detail}</p>
          </div>
        ))}

        <h2 style={h2}>Cite our data</h2>
        <p style={p}>
          You may cite WaterCheckup for the Safety Score, ZIP lookup UX, and our plain-language summaries. For
          contaminant concentrations, violation counts, and PFAS results, cite the underlying EPA dataset (SDWIS, UCMR5,
          or the supplier Consumer Confidence Report) as the primary source and WaterCheckup as the presentation. Scores
          are an independent 0–100 index — not an EPA grade. See{' '}
          <Link href="/methodology" style={{ color: '#67e8f9' }}>
            methodology
          </Link>{' '}
          before publishing a ranking as official compliance.
        </p>

        <h2 style={h2}>Embeddable ZIP widget</h2>
        <p style={p}>
          Local news, realtor, and plumber sites can paste a ZIP box that opens the WaterCheckup report in a new tab.
          Preview and snippet:{' '}
          <Link href="/widget" style={{ color: '#67e8f9', fontWeight: 700 }}>
            watercheckup.com/widget
          </Link>
          .
        </p>
        <pre
          style={{
            margin: '0 0 24px',
            padding: 14,
            background: '#040d14',
            border: '1px solid #1a3a5c',
            borderRadius: 12,
            color: '#e2e8f0',
            fontSize: 13,
            lineHeight: 1.55,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {snippet}
        </pre>

        <h2 style={h2}>Logo assets</h2>
        <p style={p}>Wordmark and mark already used on the site. Dark backgrounds recommended.</p>
        <ul style={{ margin: '0 0 16px', paddingLeft: 20, color: '#cbd5e1', lineHeight: 1.8, fontSize: 16 }}>
          <li>
            <a href="/logo.svg" download style={{ color: '#67e8f9' }}>
              Wordmark (SVG)
            </a>
          </li>
          <li>
            <a href="/press/mark.svg" download style={{ color: '#67e8f9' }}>
              Icon mark (SVG)
            </a>
          </li>
        </ul>

        <h2 style={h2}>Media contact</h2>
        <p style={p}>
          Email{' '}
          <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('WaterCheckup press inquiry')}`} style={{ color: '#67e8f9', fontWeight: 800 }}>
            {CONTACT_EMAIL}
          </a>
          . Same address as{' '}
          <Link href="/contact" style={{ color: '#67e8f9' }}>
            /contact
          </Link>
          . Typical response: a few business days.
        </p>
      </main>
    </div>
  );
}
