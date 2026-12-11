import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { CityRankingList } from '@/components/CityRankingList';
import { RankingRelatedLinks } from '@/components/RankingRelatedLinks';
import { buildBestCitiesTieSummary } from '@/lib/city-rankings';
import { ScoreGradeDisclaimer } from '@/components/ScoreGradeDisclaimer';
import { AuthorByline } from '@/components/AuthorByline';
import { PageFaq } from '@/components/PageFaq';
import { BEST_CITIES_SEO_DESCRIPTION, BEST_CITIES_SEO_TITLE } from '@/lib/serp-copy';
import { getDataUpdatedLine } from '@/lib/water-data-meta';
import { EPA_REFERENCE_LINKS } from '@/lib/epa-data';

export const metadata: Metadata = {
  title: BEST_CITIES_SEO_TITLE,
  description: BEST_CITIES_SEO_DESCRIPTION,
  alternates: { canonical: 'https://watercheckup.com/best-cities' },
  openGraph: {
    title: BEST_CITIES_SEO_TITLE,
    description: BEST_CITIES_SEO_DESCRIPTION,
  },
  twitter: {
    title: BEST_CITIES_SEO_TITLE,
    description: BEST_CITIES_SEO_DESCRIPTION,
  },
};

// // export const revalidate = 86400;

export default async function BestCitiesPage() {
  const { topScore, tiedCount, examples, shown } = buildBestCitiesTieSummary(10);
  const exampleList =
    examples.length === 0
      ? ''
      : examples.length === 1
        ? examples[0]
        : examples.length === 2
          ? `${examples[0]} and ${examples[1]}`
          : `${examples[0]}, ${examples[1]}, and ${examples[2]}`;
  const dataUpdated = getDataUpdatedLine();
  const faqs = [
    {
      question: 'Which US city has the best tap water?',
      answer: `No single city ranks alone in this dataset. ${tiedCount} tracked cities share the displayed top score of ${topScore}/88, including ${exampleList}. The underlying numeric score breaks that tie. Check your ZIP for your utility.`,
    },
    {
      question: 'How do you score cities?',
      answer:
        'We use a health-weighted 0–88 Water Safety Score from EPA UCMR5 PFAS monitoring and the contaminant profile on each city page. Public systems cap at B+ (79/88) because treated water always carries residual disinfectant. It is not an EPA grade and not a test of your tap.',
    },
    {
      question: "Is my city's water safe?",
      answer:
        'A high city score is a supplier-level snapshot, not a guarantee at your faucet. Plumbing can add lead after water leaves the plant. Enter your ZIP for a free report, then test your tap if you need an address-level answer.',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <SiteHeader variant="inner" showCta ctaLabel="Check my water →" ctaHref="/" />

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 80px' }}>
        <div style={{ marginBottom: 72 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#22d3ee', letterSpacing: 2, marginBottom: 10 }}>
            WATER SAFETY SCORE · 0–88
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 12px' }}>
            Cities with the best tap water in the US (2026)
          </h1>
          <AuthorByline />
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 18px' }}>{dataUpdated}</p>
          <p style={{ fontSize: 16, color: '#e2e8f0', lineHeight: 1.8, margin: '0 0 14px' }}>
            Several cities share the displayed top score of {topScore}/88. {tiedCount} tracked cities share that score, including{' '}
            {exampleList}. This page lists the top {shown.length} by the underlying numeric score.
          </p>
          <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 14px' }}>
            Among WaterCheckup&apos;s tracked city guides, these metros score highest on our exposure profile (B+ / 79 =
            best possible — treated public water always carries residual disinfectant). &quot;Best&quot; here means fewer UCMR5 MCL flags and lighter
            contaminant profiles in our database — not a guarantee for every home. Older plumbing can still add lead at
            the tap.             Compare with the{' '}
            <Link prefetch href="/worst-cities" style={{ color: '#22d3ee' }}>
              worst cities list
            </Link>
            {' '}and the full{' '}
            <Link prefetch href="/rankings" style={{ color: '#22d3ee' }}>
              worst tap water by state and city rankings
            </Link>
            .
          </p>
          <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.7, margin: '0 0 14px' }}>
            Sources: EPA SDWIS and Consumer Confidence Reports, plus EPA UCMR5 monitoring, as used on WaterCheckup city
            pages.{' '}
            <a href={EPA_REFERENCE_LINKS.sdwisAbout} target="_blank" rel="noopener noreferrer" style={{ color: '#67e8f9' }}>
              EPA SDWIS
            </a>
            {' · '}
            <a href={EPA_REFERENCE_LINKS.consumerConfidence} target="_blank" rel="noopener noreferrer" style={{ color: '#67e8f9' }}>
              EPA CCR
            </a>
          </p>
          <p>Equal displayed scores are ordered by the underlying numeric score, so PFAS or lead flags rank below cleaner cities at the same letter. Notes summarize a topic in the city guide and may reflect information outside the score.</p>
          <ScoreGradeDisclaimer />
        </div>

        <CityRankingList
          items={shown.map((c) => ({
            rank: c.rank,
            rankLabel: `#${c.rank}`,
            slug: c.slug,
            name: c.name,
            state: c.state,
            subtitle: `Notes: ${c.keyFinding} · ${c.population} residents`,
            badge: `Grade ${c.grade}`,
            badgeColor: c.gradeColor,
            rightLabel: `${c.score}/88`,
            rightColor: c.gradeColor,
          }))}
          highlightTop={3}
        />

        <PageFaq faqs={faqs} pageUrl="https://watercheckup.com/best-cities" />

        <RankingRelatedLinks
          links={[
            { href: '/rankings', label: 'Worst tap water by state and city', desc: '50-state table, worst first' },
            { href: '/worst-cities', label: 'Worst cities', desc: 'Lowest Water Safety Scores' },
            { href: '/water-hardness', label: 'Water hardness tool', desc: 'Hardness by ZIP and state' },
            { href: '/', label: 'Check your ZIP', desc: 'Your utility’s live EPA report' },
          ]}
        />
      </div>
    </div>
  );
}
