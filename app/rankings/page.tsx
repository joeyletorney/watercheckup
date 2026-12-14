import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { buildRankingsLeadStats, buildStateRankingRows } from '@/lib/water-rankings';
import { buildWorstCitiesBySafetyScore } from '@/lib/city-rankings';
import { SearchDemandCities } from '@/components/SearchDemandCities';
import { RankingsTable } from './RankingsTable';
import { SiteTrustedFilterPicks } from '@/components/SiteTrustedFilterPicks';
import { RANKINGS_SEO_DESCRIPTION, RANKINGS_SEO_TITLE } from '@/lib/serp-copy';
import { getCtrSerpOverride } from '@/lib/ctr-serp-seo';
import { ConversionNextStep } from '@/components/ConversionNextStep';
import { PriorityDiscoveryLinks } from '@/components/PriorityDiscoveryLinks';
import { RankingRelatedLinks } from '@/components/RankingRelatedLinks';
import { breadcrumbListJsonLd } from '@/lib/breadcrumb-schema';
import { AuthorByline } from '@/components/AuthorByline';
import { getDataUpdatedLine } from '@/lib/water-data-meta';
import { ScoreGradeDisclaimer } from '@/components/ScoreGradeDisclaimer';

const ctr = getCtrSerpOverride('/rankings');
const rankingsTitle = ctr?.title ?? RANKINGS_SEO_TITLE;
const rankingsDescription = ctr?.description ?? RANKINGS_SEO_DESCRIPTION;

export const metadata: Metadata = {
  title: rankingsTitle,
  description: rankingsDescription,
  alternates: { canonical: 'https://watercheckup.com/rankings' },
  openGraph: {
    title: rankingsTitle,
    description: rankingsDescription,
  },
  twitter: {
    title: rankingsTitle,
    description: rankingsDescription,
  },
};

const rankingsBreadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Worst tap water by state and city', path: '/rankings' },
]);

export default function RankingsPage() {
  const { rows, statesWithGuidelinesConcern, worstCities } = buildStateRankingRows();
  const worstByScore = buildWorstCitiesBySafetyScore(20);
  const lead = buildRankingsLeadStats(rows, statesWithGuidelinesConcern);
  const trackedStates = lead.trackedStates;
  const worst10Lead = lead.worst10
    .slice(0, 3)
    .map((r) => {
      const scoredLabel = r.scoredCities === 1 ? 'city page' : 'city pages';
      return `${r.stateName} (${r.pctAtRisk}% of ${r.scoredCities} ${scoredLabel} with UCMR data)`;
    })
    .join('; ');
  const dataUpdated = getDataUpdatedLine();

  return (
    <div style={{ minHeight: '100vh', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(rankingsBreadcrumbLd) }} />
      <SiteHeader variant="inner" showCta ctaLabel="Check your ZIP →" ctaHref="/" />

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#94a3b8', marginBottom: 20 }}>
          <Link prefetch href="/" style={{ color: '#0891b2', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span style={{ color: '#cbd5e1' }}>Rankings</span>
        </nav>

        <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 10 }}>
          NATIONAL COMPARISON · 50 STATES + DC
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.15, margin: '0 0 12px' }}>
          Worst Tap Water in the US by State and City (2026)
        </h1>
        <AuthorByline />
        <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 18px' }}>{dataUpdated}</p>
        <p style={{ fontSize: 16, color: '#e2e8f0', lineHeight: 1.75, margin: '0 0 14px' }}>
          In this dataset, {lead.statesWithGuidelinesConcern} of {lead.trackedStates} states with a WaterCheckup city
          page have at least one tracked city over an EPA PFAS limit or with an MCL comparison flag.{' '}
          {lead.citiesAtRisk} of {lead.totalTrackedCities} tracked cities are at risk. Highest at-risk shares include{' '}
          {worst10Lead}. Several of those states have only 1–2 city pages, so that is a small sample.
        </p>
        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 16px' }}>
          Grades are based only on the city pages WaterCheckup tracks, not every water system in each state. States with
          1–2 tracked cities ({lead.smallSampleStates} in this table) are a small sample.
        </p>
        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 16px' }}>
          Compare the <strong style={{ color: '#e2e8f0' }}>worst tap water by state and city</strong> in the table
          below. It defaults to worst-first — the highest share of tracked cities with UCMR5 data flagged over an EPA
          limit or an MCL comparison flag. Sort any column to reverse the view. States without a city guide yet appear
          at the bottom.
        </p>
        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 20px' }}>
          For a citable national snapshot — PFAS over 4 ppt, lead 90th percentiles, hardness, and Massachusetts
          rows — see the{' '}
          <Link prefetch href="/state-of-tap-water-2026" style={{ color: '#22d3ee', fontWeight: 700 }}>
            State of U.S. Tap Water 2026
          </Link>{' '}
          study.
        </p>
        <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 20px' }}>
          Looking for a short list? See the{' '}
          <Link prefetch href="/best-cities" style={{ color: '#22d3ee', fontWeight: 700 }}>
            10 best cities for tap water
          </Link>
          {' '}or the{' '}
          <Link prefetch href="/worst-cities" style={{ color: '#22d3ee', fontWeight: 700 }}>
            worst drinking water by city
          </Link>
          {' '}(WaterCheckup score). Grades here use the at-risk percentage only. Cities with no such flag and a low regional concern profile are listed separately.
        </p>

        <div
          style={{
            marginBottom: 56,
            padding: '18px 22px',
            background: 'rgba(8,145,178,0.1)',
            border: '1px solid rgba(8,145,178,0.35)',
            borderRadius: 12,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 900, color: '#22d3ee', marginBottom: 6 }}>{statesWithGuidelinesConcern}</div>
          <p style={{ margin: 0, fontSize: 15, color: '#cbd5e1', lineHeight: 1.6 }}>
            states have cities with contaminants above EPA health or enforceable limits in our dataset (UCMR5 flags or MCL
            violations), among <strong style={{ color: '#f1f5f9' }}>{trackedStates}</strong> states with at least one tracked
            city.
          </p>
        </div>

        <PriorityDiscoveryLinks title="Guides, states, and latest reports" compact />

        <SearchDemandCities title="High-traffic city reports (from search demand)" compact />

        <ConversionNextStep page="/rankings" headingId="wc-rankings-next-mid" />

        <div
          style={{
            marginBottom: 28,
            padding: '18px 22px',
            background: '#071828',
            border: '1px solid #1a3a5c',
            borderRadius: 12,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f87171', letterSpacing: 1.5, marginBottom: 10 }}>
            WORST 10 STATES IN THIS DATASET
          </div>
          <ol style={{ margin: 0, paddingLeft: 22, color: '#cbd5e1', fontSize: 14, lineHeight: 1.7 }}>
            {lead.worst10.map((r) => (
              <li key={r.stateAbbr}>
                {r.totalCities > 0 ? (
                  <Link prefetch href={`/water/state/${r.stateSlug}`} style={{ color: '#f1f5f9', fontWeight: 700 }}>
                    {r.stateName}
                  </Link>
                ) : (
                  r.stateName
                )}
                {' — '}
                {r.pctAtRisk}% of {r.scoredCities} city {r.scoredCities === 1 ? 'page' : 'pages'} with UCMR
                data ({r.citiesAtRisk} of {r.totalCities} tracked, grade {r.grade})
              </li>
            ))}
          </ol>
        </div>

        <div style={{ marginBottom: 14, fontSize: 13, color: '#a8b4c4' }}>
          Click column headers to sort. Default: worst first (highest % of UCMR-scored city pages at risk). RANK 1 is
          the best grade in this table, so higher rank numbers appear first.
        </div>
        <RankingsTable rows={rows} />
        <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.65, margin: '12px 0 0' }}>
          *No UCMR5 flag counts only tracked cities with no UCMR5/MCL flag and a low concern profile. In this dataset
          that count is 0 for every state — cities that are not at-risk but have medium or high concern, or that lack a
          UCMR5 record, are not counted as safer. 0 does not mean every tracked city is at risk. Percent at risk uses
          city pages with UCMR5 data as the denominator, not every tracked city and not every water system in the state.
        </p>

        <div style={{ marginTop: 96 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: '#ef4444',
              letterSpacing: 2,
              marginBottom: 14,
              paddingBottom: 10,
              borderBottom: '1px solid #0f2336',
            }}
          >
            WORST DRINKING WATER BY CITY (LOWEST WATER SCORES)
          </div>
          <p style={{ fontSize: 14, color: '#a8b4c4', margin: '0 0 18px', lineHeight: 1.6 }}>
            Composite 0–89 exposure profile (EPA limits, health goals, lead, PFAS, violations).{' '}
            <Link prefetch href="/worst-cities" style={{ color: '#22d3ee', fontWeight: 700 }}>
              Full ranking →
            </Link>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 72 }}>
            {worstByScore.map((c, i) => (
              <Link key={c.slug} prefetch href={`/water/${c.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    background: '#0d2240',
                    border: '1px solid #1a3a5c',
                    borderRadius: 10,
                  }}
                >
                  <div>
                    <span style={{ color: '#94a3b8', marginRight: 10, fontSize: 13 }}>{i + 1}.</span>
                    <span style={{ fontWeight: 800, color: '#f1f5f9' }}>{c.name} tap water quality report</span>
                    <span style={{ color: '#a8b4c4', marginLeft: 8, fontSize: 13 }}>{c.state}</span>
                  </div>
                  <span style={{ fontWeight: 800, color: c.gradeColor, fontSize: 14 }}>
                    {c.score}/89 · {c.grade}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: '#0891b2',
              letterSpacing: 2,
              marginBottom: 14,
              paddingBottom: 10,
              borderBottom: '1px solid #0f2336',
            }}
          >
            MOST UCMR5 DETECTIONS (TOP 20 CITIES)
          </div>
          <p style={{ fontSize: 14, color: '#a8b4c4', margin: '0 0 18px', lineHeight: 1.6 }}>
            Top 20 tracked cities by count of distinct contaminants detected above zero in EPA UCMR5 data (not all are above
            health or legal limits — see each city report).
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {worstCities.map((c, i) => (
              <Link
                prefetch
                key={c.slug}
                href={`/water/${c.slug}`}
                style={{ textDecoration: 'none', display: 'block' }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    background: '#0d2240',
                    border: '1px solid #1a3a5c',
                    borderRadius: 10,
                  }}
                >
                  <div>
                    <span style={{ color: '#94a3b8', marginRight: 10, fontSize: 13 }}>{i + 1}.</span>
                    <span style={{ fontWeight: 800, color: '#f1f5f9' }}>{c.name} tap water quality report</span>
                    <span style={{ color: '#a8b4c4', marginLeft: 8, fontSize: 13 }}>{c.state}</span>
                  </div>
                  <span style={{ fontWeight: 800, color: '#f87171', fontSize: 14 }}>{c.contaminantCount} contaminants</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div
          style={{
            marginTop: 72,
            padding: '20px',
            background: '#071828',
            border: '1px solid #1a3a5c',
            borderRadius: 12,
            fontSize: 13,
            color: '#a8b4c4',
            lineHeight: 1.65,
          }}
        >
          <strong style={{ color: '#cbd5e1' }}>Methodology:</strong> State letter grades are not EPA grades — they reflect the
          percent of WaterCheckup city pages in that state with UCMR5 exceedance flags (B+ = 0–10% of those cities, B = 11–25%,
          C = 26–50%, D = 51–74%, F = 75% or more of those cities at risk). Public systems never receive an A-range grade. &quot;Worst contaminant&quot; is the analyte with
          the highest reported detection (ppt) among tracked cities in that state.
          <ScoreGradeDisclaimer style={{ marginTop: 12, color: '#a8b4c4' }} />
        </div>

        <ConversionNextStep page="/rankings" headingId="wc-rankings-next-end" />

        <RankingRelatedLinks
          title="Related city lists"
          links={[
            { href: '/state-of-tap-water-2026', label: 'State of U.S. Tap Water 2026', desc: 'Citable annual study with sample sizes and a suggested citation' },
            { href: '/worst-cities', label: 'Worst drinking water by city', desc: 'Lowest Water Scores among tracked metros' },
            { href: '/best-cities', label: '10 best cities for tap water', desc: 'Highest Water Scores' },
            { href: '/worst-states', label: 'Worst states', desc: 'States ranked by share of cities at risk' },
            { href: '/', label: 'Check your ZIP', desc: 'Free water quality report by ZIP code' },
          ]}
        />

        <SiteTrustedFilterPicks />
      </div>
    </div>
  );
}
