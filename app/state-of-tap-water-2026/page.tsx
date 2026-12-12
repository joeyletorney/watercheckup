import type { Metadata } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { WaterSearch } from '@/components/WaterSearch';
import { breadcrumbListJsonLd } from '@/lib/breadcrumb-schema';
import { buildFaqPageSchema } from '@/lib/build-faq-schema';
import {
  AUTHOR_FORMER_WQA_CREDENTIAL,
  AUTHOR_PAGE_PATH,
  AUTHOR_REVIEW_BYLINE,
} from '@/lib/site-stats';
import { WC_DARK_CALLOUT_CLASS } from '@/lib/site-prose';
import {
  EPA_REFERENCE_LINKS,
  STATE_OF_TAP_WATER_2026_CONTACT_EMAIL,
  STATE_OF_TAP_WATER_2026_DESCRIPTION,
  STATE_OF_TAP_WATER_2026_PATH,
  STATE_OF_TAP_WATER_2026_TITLE,
  formatCount,
  formatPct,
  formatPpt,
  getStateOfTapWater2026,
  stateOfTapWaterJsonLd,
} from '@/lib/state-of-tap-water-2026';
import { siteUrl } from '@/lib/site-url';

const study = getStateOfTapWater2026();
const pageUrl = study.url;
const ogImage = '/state-of-tap-water-2026/opengraph-image';

export const metadata: Metadata = {
  title: {
    absolute: `${STATE_OF_TAP_WATER_2026_TITLE} | WaterCheckup`,
  },
  description: STATE_OF_TAP_WATER_2026_DESCRIPTION,
  alternates: { canonical: pageUrl },
  openGraph: {
    type: 'article',
    title: STATE_OF_TAP_WATER_2026_TITLE,
    description: STATE_OF_TAP_WATER_2026_DESCRIPTION,
    url: pageUrl,
    publishedTime: study.datePublished,
    modifiedTime: study.datePublished,
    authors: ['Joe Letorney'],
    images: [{ url: ogImage, width: 1200, height: 630, alt: STATE_OF_TAP_WATER_2026_TITLE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: STATE_OF_TAP_WATER_2026_TITLE,
    description: STATE_OF_TAP_WATER_2026_DESCRIPTION,
    images: [ogImage],
  },
};

const breadcrumbLd = breadcrumbListJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Rankings', path: '/rankings' },
  { name: STATE_OF_TAP_WATER_2026_TITLE, path: STATE_OF_TAP_WATER_2026_PATH },
]);

const FAQS = [
  {
    question: 'Can journalists cite this page?',
    answer: `Yes. Use the suggested citation on this page and link to ${pageUrl}. For concentrations, also cite EPA UCMR5 or the Lead and Copper Rule as the primary source. WaterCheckup is the presentation and ranking, not a substitute for the federal files.`,
  },
  {
    question: 'Are UCMR5 results the same as EPA violations?',
    answer:
      'No. UCMR5 is a 2023–2025 monitoring round. The April 2024 PFAS MCLs are used here as comparison benchmarks. A result above 4 ppt PFOA or PFOS in UCMR5 is not, by itself, a Safe Drinking Water Act compliance determination.',
  },
  {
    question: 'Does this study test water at my tap?',
    answer:
      'No. These are public-supplier snapshots (UCMR5, LCR 90th-percentile tap sampling at high-risk homes, and city-guide CCR hardness). Your household plumbing can differ. Check your ZIP for the matching supplier record, then confirm with the utility CCR or a certified lab.',
  },
  {
    question: 'Why do Marshfield, Duxbury, Hanover, and Abington/Rockland appear?',
    answer:
      'They are in the packaged ZIP map and UCMR5/LCR files. Those rows are past test results for the named public water systems, not official violations and not a WaterCheckup city guide. Boston and Worcester are the Massachusetts city guides.',
  },
];

const faqLd = buildFaqPageSchema(
  FAQS.map((faq) => ({ name: faq.question, text: faq.answer })),
  pageUrl,
);

const p: CSSProperties = { fontSize: 15, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 18px' };
const h2: CSSProperties = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '0 0 14px' };
const label: CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: '#0891b2',
  letterSpacing: 2,
  marginBottom: 10,
};
const navy: CSSProperties = {
  padding: '18px 20px',
  background: '#0d2240',
  border: '1px solid #1a3a5c',
  borderRadius: 12,
  color: '#fff',
};
const link: CSSProperties = { color: '#7dd3fc', fontWeight: 700 };

function StudyTable({
  caption,
  headers,
  children,
}: {
  caption: string;
  headers: string[];
  children: ReactNode;
}) {
  return (
    <div style={{ overflowX: 'auto', margin: '0 0 28px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, minWidth: 520 }}>
        <caption style={{ textAlign: 'left', captionSide: 'top', fontSize: 13, color: '#94a3b8', padding: '0 0 10px' }}>
          {caption}
        </caption>
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                scope="col"
                style={{
                  textAlign: 'left',
                  color: '#94a3b8',
                  fontWeight: 700,
                  borderBottom: '1px solid #1a3a5c',
                  padding: '8px 10px',
                  whiteSpace: 'nowrap',
                }}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Td({ children, nowrap }: { children: ReactNode; nowrap?: boolean }) {
  return (
    <td
      style={{
        color: '#f1f5f9',
        borderBottom: '1px solid #0f2336',
        padding: '10px',
        verticalAlign: 'top',
        whiteSpace: nowrap ? 'nowrap' : undefined,
      }}
    >
      {children}
    </td>
  );
}

export default function StateOfTapWater2026Page() {
  const mailto = `mailto:${STATE_OF_TAP_WATER_2026_CONTACT_EMAIL}?subject=${encodeURIComponent('WaterCheckup 2026 tap water study')}`;

  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(stateOfTapWaterJsonLd(study)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <SiteHeader variant="inner" showCta ctaLabel="Check your ZIP →" ctaHref="/" />

      <article style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px 80px' }}>
        <nav style={{ fontSize: 13, color: '#94a3b8', marginBottom: 20 }}>
          <Link prefetch href="/" style={{ color: '#67e8f9', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <Link prefetch href="/rankings" style={{ color: '#67e8f9', textDecoration: 'none' }}>
            Rankings
          </Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span>2026 study</span>
        </nav>

        <p style={label}>ANNUAL DATA STUDY · UCMR5 · LCR · CITY GUIDES</p>
        <h1 style={{ fontSize: 34, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.15, margin: '0 0 14px' }}>
          {STATE_OF_TAP_WATER_2026_TITLE}
        </h1>
        <p style={{ ...p, fontSize: 17 }}>
          A citable snapshot of U.S. tap water as packaged in WaterCheckup: EPA UCMR5 PFAS monitoring
          (EPA final dataset, {study.ucmr5SnapshotLabel}; sample results through June 2026), Lead and Copper
          Rule 90th-percentile results, and hardness from city-guide Consumer Confidence Reports. Totals are
          computed at build time from those files — not estimated, and not a test of any household tap.
        </p>
        <p style={{ fontSize: 14, color: '#94a3b8', margin: '0 0 28px', lineHeight: 1.6 }}>
          {AUTHOR_REVIEW_BYLINE}. {AUTHOR_FORMER_WQA_CREDENTIAL}. Published {study.datePublished}. Permalink:{' '}
          <a href={pageUrl} style={link}>
            {pageUrl}
          </a>
          .
        </p>

        <section className={WC_DARK_CALLOUT_CLASS} style={{ ...navy, marginBottom: 36 }} aria-labelledby="how-to-cite">
          <h2 id="how-to-cite" style={{ ...h2, fontSize: 16, marginBottom: 8 }}>
            How to cite
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7, color: '#fff' }}>{study.citation}</p>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: '#fff' }}>
            Cite EPA UCMR5 or LCR as the primary source for concentrations. Cite WaterCheckup for the ranking,
            ZIP lookup, and plain-language summary.
          </p>
        </section>

        <h2 style={h2}>Headline findings</h2>
        <p style={p}>
          Sample sizes are shown with every figure. UCMR5 n = {formatCount(study.ucmr5.systemCount)} sampled
          systems (any result in EPA&apos;s final dataset).
          City guides n = {formatCount(study.cities.guideCount)}. ZIP-mapped community systems in the LCR
          count n = {formatCount(study.lcr.zipMappedCwsCount)}.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 12,
            marginBottom: 36,
          }}
        >
          {study.headlines.map((item) => (
            <div key={item.id} className={WC_DARK_CALLOUT_CLASS} style={navy}>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', marginBottom: 6 }}>{item.value}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#fff', lineHeight: 1.4, marginBottom: 8 }}>
                {item.label}
              </div>
              <div style={{ fontSize: 13, color: '#fff', lineHeight: 1.55 }}>{item.detail}</div>
            </div>
          ))}
        </div>

        <section className={WC_DARK_CALLOUT_CLASS} style={{ ...navy, marginBottom: 48 }} aria-labelledby="zip-cta">
          <h2 id="zip-cta" style={{ ...h2, fontSize: 18, marginBottom: 8 }}>
            Check your ZIP
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.65, color: '#fff' }}>
            A national ranking is not your tap. Free supplier snapshot — no signup.
          </p>
          <WaterSearch variant="compact" idPrefix="wc-study-2026" />
        </section>

        <h2 style={h2}>Top 10 tracked cities for regulated PFAS</h2>
        <p style={p}>
          WaterCheckup city guides whose UCMR5 record has at least one of EPA&apos;s 2024 PFAS limits
          (PFOA, PFOS, PFNA, PFHxS, or HFPO-DA). PFOA and PFOS 4 ppt limits stand; the 10 ppt limits for
          PFHxS, PFNA, and HFPO-DA are proposed for rescission (not final as of 1 December 2026). Ranked by
          number of those flags, then peak regulated ppt. Full list:{' '}
          <Link prefetch href="/worst-pfas-cities" style={link}>
            PFAS MCL cities
          </Link>
          .
        </p>
        <StudyTable
          caption={`n = ${formatCount(study.cities.withUcmr5)} city guides with a UCMR5 record (${formatCount(study.cities.guideCount)} guides total).`}
          headers={['Rank', 'City', 'Flags', 'Worst compound', 'Peak ppt']}
        >
          {study.topPfasCities.map((row) => (
            <tr key={row.slug}>
              <Td nowrap>{row.rank}</Td>
              <Td>
                <Link prefetch href={row.href} style={link}>
                  {row.name}, {row.state}
                </Link>
              </Td>
              <Td nowrap>{row.regulatedOverMcl}</Td>
              <Td nowrap>{row.worstCompound}</Td>
              <Td nowrap>{formatPpt(row.worstPpt)} ppt</Td>
            </tr>
          ))}
        </StudyTable>

        <h2 style={h2}>Top 10 UCMR5 systems by peak regulated PFAS</h2>
        <p style={p}>
          Highest single regulated-compound reading among {formatCount(study.ucmr5.systemCount)} sampled
          UCMR5 systems. The citable identifier is the EPA PWSID. ZIP-map names can attach a system to a
          nearby ZIP; they are a convenience label, not a legal name. Compound-by-compound cards:{' '}
          <Link prefetch href="/worst-water" style={link}>
            highest PFAS systems
          </Link>
          .
        </p>
        <StudyTable
          caption={`n = ${formatCount(study.ucmr5.systemCount)} sampled UCMR5 systems. Ranked by the highest PFOA, PFOS, PFNA, PFHxS, or HFPO-DA result above its 2024 limit.`}
          headers={['Rank', 'System', 'PWSID', 'Compound', 'ppt', '× MCL']}
        >
          {study.topPfasSystems.map((row) => (
            <tr key={row.pwsid}>
              <Td nowrap>{row.rank}</Td>
              <Td>
                <Link prefetch={row.hrefKind === 'city'} href={row.href} style={link}>
                  {row.name}
                </Link>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                  {row.stateName}
                </div>
              </Td>
              <Td nowrap>
                <code style={{ fontSize: 12, color: '#e2e8f0' }}>{row.pwsid}</code>
              </Td>
              <Td nowrap>{row.worstCompound}</Td>
              <Td nowrap>{formatPpt(row.worstPpt)}</Td>
              <Td nowrap>{row.timesOverMcl.toFixed(1)}×</Td>
            </tr>
          ))}
        </StudyTable>

        <h2 style={h2}>Top 10 tracked cities by lead 90th percentile</h2>
        <p style={p}>
          EPA Lead and Copper Rule 90th-percentile lead. City-guide PWSIDs use a verified overlay (utility
          CCR or EPA Envirofacts latest PB90) when we have one; other rows still come from the packaged
          snapshot (stored in mg/L, shown in ppb, 0.01 mg/L / 10 ppb resolution). Sampling is at a limited
          set of high-risk homes, not every tap. Action level {study.lcr.actionLevelPpb} ppb; LCRI action
          level {study.lcr.lcriActionLevelPpb} ppb. Lead-pipe profile list:{' '}
          <Link prefetch href="/worst-lead" style={link}>
            lead risk cities
          </Link>
          .
        </p>
        <StudyTable
          caption={`n = ${formatCount(study.cities.withLcr)} city guides with an LCR row. ${formatCount(study.cities.leadOver15)} are above ${study.lcr.actionLevelPpb} ppb.`}
          headers={['Rank', 'City', 'Lead 90th (ppb)', 'vs 15 ppb AL', 'Source']}
        >
          {study.topLeadCities.map((row) => (
            <tr key={row.slug}>
              <Td nowrap>{row.rank}</Td>
              <Td>
                <Link prefetch href={row.href} style={link}>
                  {row.name}, {row.state}
                </Link>
              </Td>
              <Td nowrap>{row.display}</Td>
              <Td nowrap>{row.leadPpb > study.lcr.actionLevelPpb ? 'Above' : row.leadPpb === study.lcr.actionLevelPpb ? 'At' : 'Below'}</Td>
              <Td>{row.source}</Td>
            </tr>
          ))}
        </StudyTable>

        <h2 style={h2}>Hardest tracked cities</h2>
        <p style={p}>
          Hardness as mg/L CaCO₃ from separately sourced utility CCR profiles on city guides — not from
          UCMR5. Hard water is scale and soap, not the same as PFAS or lead. More:{' '}
          <Link prefetch href="/worst-hardness" style={link}>
            hardest water cities
          </Link>
          .
        </p>
        <StudyTable
          caption="n = city guides with a numeric hardness profile. Ranked highest mg/L first."
          headers={['Rank', 'City', 'mg/L', 'Class', 'Source']}
        >
          {study.topHardnessCities.map((row) => (
            <tr key={row.slug}>
              <Td nowrap>{row.rank}</Td>
              <Td>
                <Link prefetch href={row.href} style={link}>
                  {row.name}, {row.state}
                </Link>
              </Td>
              <Td nowrap>{row.hardnessMgL}</Td>
              <Td nowrap>{row.tierLabel}</Td>
              <Td>{row.source}</Td>
            </tr>
          ))}
        </StudyTable>

        <h2 style={h2}>State-level UCMR5 PFAS</h2>
        <p style={p}>
          Share of sampled UCMR5 systems in each state with at least one of EPA&apos;s 2024 PFAS limits.
          Rankings use the {formatCount(study.qualifyingStateCount)} states and territories with at least
          20 sampled systems; the table shows the 12 highest shares from that pool. This is not a grade of
          every community water system in the state — only systems in the UCMR5 file.
        </p>
        <StudyTable
          caption={`National UCMR5 n = ${formatCount(study.ucmr5.systemCount)} sampled systems. Top 12 of ${formatCount(study.qualifyingStateCount)} states and territories with at least 20 sampled systems, ranked by percent over at least one of EPA's 2024 PFAS limits.`}
          headers={['State', 'Sampled', 'Over a 2024 limit', '%']}
        >
          {study.topStatesByPfasShare.map((row) => (
            <tr key={row.state}>
              <Td>
                {row.href ? (
                  <Link prefetch href={row.href} style={link}>
                    {row.stateName}
                  </Link>
                ) : (
                  row.stateName
                )}
              </Td>
              <Td nowrap>{formatCount(row.systemsSampled)}</Td>
              <Td nowrap>{formatCount(row.systemsOverMcl)}</Td>
              <Td nowrap>{row.pctOverMcl.toFixed(1)}%</Td>
            </tr>
          ))}
        </StudyTable>

        <h2 style={h2}>Massachusetts and New England</h2>
        <p style={p}>
          WaterCheckup is based in Marshfield, Massachusetts. These rows are the ZIP-map suppliers for
          Marshfield, Duxbury, Hanover, and Abington/Rockland, plus the Massachusetts city guides (Boston
          and Worcester). <strong style={{ color: '#f1f5f9' }}>These are past monitoring results, not
          official violations</strong> and not a test of any home faucet.
        </p>
        <p style={p}>
          Massachusetts UCMR5: {formatCount(study.massachusetts.ucmr5OverMcl)} of{' '}
          {formatCount(study.massachusetts.ucmr5Sampled)} systems ({formatPct(study.massachusetts.ucmr5OverMcl, study.massachusetts.ucmr5Sampled)}){' '}
          had at least one result above EPA&apos;s 2024 PFAS limits. New England (MA, NH, ME, VT, CT, RI):{' '}
          {formatCount(study.newEngland.ucmr5OverMcl)} of {formatCount(study.newEngland.ucmr5Sampled)} (
          {formatPct(study.newEngland.ucmr5OverMcl, study.newEngland.ucmr5Sampled)}).
        </p>

        <StudyTable
          caption="South Shore systems in the ZIP map. Abington and Rockland share PWSID MA4001000."
          headers={['Towns', 'System', 'PWSID', 'PFOA', 'PFOS', 'Lead 90th']}
        >
          {study.massachusetts.southShore.map((row) => (
            <tr key={row.pwsid}>
              <Td>
                {row.towns.map((town, i) => (
                  <span key={town.zip}>
                    {i > 0 ? ', ' : null}
                    <Link prefetch={false} href={`/results/${town.zip}`} style={link}>
                      {town.name} {town.zip}
                    </Link>
                  </span>
                ))}
              </Td>
              <Td>{row.name}</Td>
              <Td nowrap>
                <code style={{ fontSize: 12 }}>{row.pwsid}</code>
              </Td>
              <Td nowrap>{row.pfoaPpt == null ? '—' : `${formatPpt(row.pfoaPpt)} ppt`}</Td>
              <Td nowrap>{row.pfosPpt == null ? '—' : `${formatPpt(row.pfosPpt)} ppt`}</Td>
              <Td nowrap>{row.leadPpb == null ? '—' : `${row.leadPpb} ppb`}</Td>
            </tr>
          ))}
        </StudyTable>

        <StudyTable
          caption="Massachusetts city guides (link to each city page)."
          headers={['City', 'PWSID', 'UCMR5 PFAS', 'Lead 90th']}
        >
          {study.massachusetts.cityGuides.map((row) => (
            <tr key={row.slug}>
              <Td>
                <Link prefetch href={row.href} style={link}>
                  {row.name}
                </Link>
              </Td>
              <Td nowrap>
                <code style={{ fontSize: 12 }}>{row.pwsid}</code>
              </Td>
              <Td>
                {row.hasUcmr5
                  ? row.regulatedOverMcl > 0
                    ? `${row.regulatedOverMcl} compound(s) above a 2024 PFAS limit`
                    : 'Record present; no compound above a 2024 PFAS limit'
                  : 'No packaged UCMR5 row'}
              </Td>
              <Td nowrap>{row.leadPpb == null ? '—' : `${row.leadPpb} ppb`}</Td>
            </tr>
          ))}
        </StudyTable>

        <StudyTable
          caption="New England UCMR5 systems over at least one of EPA's 2024 PFAS limits."
          headers={['State', 'Sampled', 'Over a 2024 limit', '%']}
        >
          {study.newEngland.states.map((row) => (
            <tr key={row.state}>
              <Td>
                {row.href ? (
                  <Link prefetch href={row.href} style={link}>
                    {row.stateName}
                  </Link>
                ) : (
                  row.stateName
                )}
              </Td>
              <Td nowrap>{formatCount(row.systemsSampled)}</Td>
              <Td nowrap>{formatCount(row.systemsOverMcl)}</Td>
              <Td nowrap>{row.pctOverMcl.toFixed(1)}%</Td>
            </tr>
          ))}
        </StudyTable>

        <h2 style={h2}>Methodology</h2>
        <p style={p}>
          Every headline number on this page is counted from the EPA files WaterCheckup already packages.
          No modeled national estimates are added.
        </p>
        <ul style={{ margin: '0 0 22px', paddingLeft: 20, color: '#cbd5e1', lineHeight: 1.75, fontSize: 15 }}>
          <li>
            <strong style={{ color: '#f1f5f9' }}>EPA UCMR5</strong> (2023–2025 monitoring; EPA final dataset
            released {study.ucmr5SnapshotLabel}, sample results through June 2026): {formatCount(study.ucmr5.systemCount)}{' '}
            public water systems with any UCMR5 result (sampled), including systems with no reportable
            detections. Compound peaks are decoded against EPA&apos;s 2024 PFAS limits
            used on city reports (PFOA/PFOS 4 ppt, which stand; PFNA, PFHxS, HFPO-DA 10 ppt, which EPA has
            proposed — not finalized as of 1 December 2026 — to rescind). A value{' '}
            <em>equal</em> to the MCL is not counted as above it.{' '}
            <a href={EPA_REFERENCE_LINKS.ucmr} target="_blank" rel="noreferrer" style={link}>
              EPA UCMR
            </a>
            .
          </li>
          <li>
            <strong style={{ color: '#f1f5f9' }}>EPA LCR 90th percentile</strong>: packaged EPA Lead and Copper Rule
            snapshot, lead stored as mg/L and converted to ppb (× 1,000), except city-guide PWSIDs with a verified
            overlay (utility CCR or EPA Envirofacts latest PB90). Packaged-file resolution is 0.01 mg/L (10 ppb). The
            ZIP-mapped community-system count keeps systems serving at least {formatCount(study.lcr.minPopulation)}{' '}
            people and drops {formatCount(study.lcr.excludedImplausible)} rows above {formatCount(study.lcr.plausibleMaxPpb)} ppb
            as likely unit errors. SDWIS catalog date used on this site: {study.sdwisCatalogDate}.{' '}
            <a href={EPA_REFERENCE_LINKS.leadInfo} target="_blank" rel="noreferrer" style={link}>
              EPA lead in drinking water
            </a>
            .
          </li>
          <li>
            <strong style={{ color: '#f1f5f9' }}>City guides</strong>: {formatCount(study.cities.guideCount)}{' '}
            curated city reports on this site. Hardness comes from utility CCR profiles on
            those pages, not UCMR5.
          </li>
          <li>
            <strong style={{ color: '#f1f5f9' }}>What this is not</strong>: not a household tap test, not a
            live compliance score, not medical advice, and not an EPA grade. UCMR5 sampling is not the same
            as an MCL violation. Confirm current status with the supplier Consumer Confidence Report or{' '}
            <a href={EPA_REFERENCE_LINKS.sdwisAbout} target="_blank" rel="noreferrer" style={link}>
              EPA SDWIS
            </a>
            . Full scoring notes:{' '}
            <Link prefetch href="/methodology" style={link}>
              Data sources &amp; methodology
            </Link>
            .
          </li>
        </ul>

        <h2 style={h2}>What to do</h2>
        <p style={p}>
          If a row here names your city or system, read the matching guide and check your ZIP. Filter
          choices belong in those guides — this study does not rank products.
        </p>
        <ul style={{ margin: '0 0 36px', paddingLeft: 20, color: '#cbd5e1', lineHeight: 1.75, fontSize: 15 }}>
          <li>
            <Link prefetch href="/" style={link}>
              Free ZIP report
            </Link>
          </li>
          <li>
            <Link prefetch href="/pfas" style={link}>
              PFAS in tap water
            </Link>
          </li>
          <li>
            <Link prefetch href="/lead" style={link}>
              Lead in tap water
            </Link>
          </li>
          <li>
            <Link prefetch href="/methodology" style={link}>
              How we source EPA data
            </Link>
          </li>
        </ul>

        <section className={WC_DARK_CALLOUT_CLASS} style={{ ...navy, marginBottom: 48 }} aria-labelledby="for-journalists">
          <h2 id="for-journalists" style={{ ...h2, fontSize: 18, marginBottom: 8 }}>
            For journalists
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7, color: '#fff' }}>
            Media kit, bio, and embeddable ZIP widget:{' '}
            <Link prefetch href="/press" style={link}>
              watercheckup.com/press
            </Link>
            . Interview and fact-check:{' '}
            <a href={mailto} style={link}>
              {STATE_OF_TAP_WATER_2026_CONTACT_EMAIL}
            </a>
            . Newsrooms can paste the ZIP lookup from{' '}
            <Link prefetch href="/widget" style={link}>
              /widget
            </Link>
            .
          </p>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: '#fff' }}>
            Please do not describe WaterCheckup scores as EPA grades. Please do not treat UCMR5 peaks as
            current MCL violations without checking the utility.
          </p>
        </section>

        <h2 style={h2}>Frequently asked questions</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 48 }}>
          {FAQS.map((faq) => (
            <div key={faq.question} className={WC_DARK_CALLOUT_CLASS} style={navy}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#fff', margin: '0 0 8px' }}>{faq.question}</h3>
              <p style={{ fontSize: 14, color: '#fff', lineHeight: 1.7, margin: 0 }}>{faq.answer}</p>
            </div>
          ))}
        </div>

        <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.7, margin: 0 }}>
          Related:{' '}
          <Link prefetch href="/rankings" style={link}>
            city and state rankings
          </Link>
          {' · '}
          <Link prefetch href="/worst-cities" style={link}>
            lowest safety scores
          </Link>
          {' · '}
          <Link prefetch href={AUTHOR_PAGE_PATH} style={link}>
            Joe Letorney
          </Link>
          {' · '}
          <a href={siteUrl('/report/2026')} style={link}>
            short URL /report/2026
          </a>
          .
        </p>
      </article>
    </div>
  );
}
