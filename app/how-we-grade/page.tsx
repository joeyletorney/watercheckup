import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { EPA_REFERENCE_LINKS } from '@/lib/epa-data';
import { GRADE_MODEL_VERSION } from '@/lib/grade-model-version';
import { EPA_DATA_AS_OF } from '@/lib/epa-data-as-of';

export const metadata: Metadata = {
  title: 'How we grade tap water',
  description:
    'Every grade on watercheckup.com comes from public EPA data. Same rules for every town: 70% what’s in the water, 30% the utility’s EPA track record, B+ as the top grade for public water.',
  alternates: { canonical: 'https://watercheckup.com/how-we-grade' },
  openGraph: {
    title: 'How we grade tap water',
    description:
      'Plain-English rules behind WaterCheckup letter grades: EPA limits, health goals, lead, PFAS, and violations — with hard caps when the data is serious.',
  },
};

const h2: React.CSSProperties = { fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '40px 0 12px' };
const p: React.CSSProperties = { fontSize: 16, color: '#334155', lineHeight: 1.7, margin: '0 0 16px' };
const li: React.CSSProperties = { fontSize: 16, color: '#334155', lineHeight: 1.65, marginBottom: 10 };

export default function HowWeGradePage() {
  const asOf = EPA_DATA_AS_OF.envirofactsViolationCounts.asOf;
  return (
    <div className="wc-reading-layout" style={{ minHeight: '100vh', fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
      <SiteHeader variant="inner" showCta ctaLabel="Check my water →" />

      <main className="wc-reading-panel wc-reading-methodology">
        <p style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 10 }}>HOW WE GRADE</p>
        <h1>How we grade tap water</h1>
        <p style={p}>
          Every grade on watercheckup.com comes from public EPA data for the water system that serves your town or zip code. We use the same rules for every town, and we show where each number came from and how old it is.
        </p>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 32 }}>
          Model {GRADE_MODEL_VERSION}. Packaged EPA records as of {asOf}.
        </p>

        <h2 style={h2}>The split</h2>
        <ul style={{ paddingLeft: 22, margin: '0 0 16px' }}>
          <li style={li}>
            <strong>70% What&apos;s in the water.</strong> Each contaminant is compared with its EPA legal limit and EPA&apos;s health goal; lead and PFAS (forever chemicals) get their own scores.
          </li>
          <li style={li}>
            <strong>30% The utility&apos;s track record.</strong> EPA-recorded violations over the last 5 years; health limits and treatment count far more than missed paperwork; recent and unresolved violations count more.
          </li>
          <li style={li}>
            <strong>0% Taste and hardness.</strong> Rated separately, never pulls down a safety grade.
          </li>
        </ul>
        <p style={p}>
          We start at 100 and subtract. If a factor has no recent data, we scale the score to the points we do have — missing data never counts as clean. There is a confidence label (High, Medium, or Low) on every report.
        </p>

        <h2 style={h2}>Letter grades</h2>
        <p style={p}>
          A is 90 and up, B is 80–89, C is 70–79, D is 60–69, F is under 60. Inside a band, 7–9 is plus and 0–2 is minus.
        </p>

        <h2 style={h2}>Why B+ is the top grade</h2>
        <p style={p}>
          No public water system gets an A from us. Even water that meets every EPA limit still contains trace contaminants, disinfectant and its byproducts, and it travels through miles of pipes, and your home&apos;s plumbing, before it reaches your glass, picking up sediment and metals along the way. EPA also only regulates about 90 contaminants. A B+ means your utility is among the cleanest in the country, not that your tap water is pure. Tap water at its best still isn&apos;t the same as properly filtered or reverse osmosis water.
        </p>

        <h2 style={h2}>When the math is overridden</h2>
        <p style={p}>
          Some problems override the math: lead above the action level, PFAS above the EPA limit, an unresolved health-based violation, or an EPA serious-violator listing means no higher than a C (or a D for the most serious). A plain alert appears at the top.
        </p>
        <ul style={{ paddingLeft: 22, margin: '0 0 16px' }}>
          <li style={li}>EPA Serious Violator or an active boil-water / do-not-drink notice: no higher than D.</li>
          <li style={li}>Open health-based violation, latest lead 90th percentile over the action level, or PFOA/PFOS at or above 4 ppt (or Hazard Index at or above 1): no higher than C.</li>
          <li style={li}>PFOA or PFOS at or above 12 ppt: no higher than C−.</li>
          <li style={li}>A core factor missing (contaminants, lead, or violations): no higher than B. Two missing: no letter — we show “Not enough recent EPA data.”</li>
        </ul>
        <p style={p}>
          We only use the word “violation” where EPA records one. PFAS findings from UCMR 5 testing are labeled as testing, not as violations. When a state agency publishes a PFAS result that is not in the UCMR5 snapshot, we layer that notice on top of UCMR5. If the state result is at or above a 2024 EPA PFOA or PFOS limit, the grade caps at C the same way a UCMR5 peak would. That cap is not an EPA-recorded violation, and federal PFOA/PFOS compliance is due in 2029.
        </p>

        <h2 style={h2}>Your tap is not the treatment plant</h2>
        <p style={p}>
          A grade describes the water as it leaves the utility. Your tap can be different, especially lead from older pipes in your home. The only way to know your own water is to test it.
        </p>
        <p style={p}>
          watercheckup.com is free to use. When you buy a filter through our links we may earn a commission, but that never changes a grade.
        </p>

        <h2 style={h2}>EPA sources we cite</h2>
        <ul style={{ paddingLeft: 22, margin: '0 0 16px' }}>
          <li style={li}>
            <a href={EPA_REFERENCE_LINKS.npdwr} target="_blank" rel="noreferrer">EPA National Primary Drinking Water Regulations</a> — legal limits (MCL) and health goals (MCLG).
          </li>
          <li style={li}>
            <a href="https://echo.epa.gov/" target="_blank" rel="noreferrer">EPA ECHO / SDWIS</a> — violation history and serious-violator flags, counted once per violation ID over five years.
          </li>
          <li style={li}>
            <a href={EPA_REFERENCE_LINKS.ucmr} target="_blank" rel="noreferrer">EPA UCMR 5</a> — PFAS monitoring. We average results at each sample point, then take the highest point.
          </li>
          <li style={li}>
            <a href={EPA_REFERENCE_LINKS.lcri} target="_blank" rel="noreferrer">EPA Lead and Copper Rule</a> — latest 90th-percentile tap sample (PB90) by sample date, not the date we retrieved the file.
          </li>
          <li style={li}>
            <a href={EPA_REFERENCE_LINKS.pfasNpdwr} target="_blank" rel="noreferrer">EPA PFAS drinking water rules</a> — 4 ppt PFOA/PFOS and Hazard Index 1.
          </li>
        </ul>
        <p style={p}>
          Grades use EPA legal limits and EPA health goals. We do not use EWG data. Independent guidelines from other organizations are not scored and are not shown on reports.
        </p>
        <p style={p}>
          Full dataset notes live on the{' '}
          <Link prefetch href="/methodology">data sources &amp; methodology</Link> page. Look up a{' '}
          <Link prefetch href="/">zip code</Link> or a{' '}
          <Link prefetch href="/water">city report</Link> to see a grade with its sources and as-of dates.
        </p>
      </main>
    </div>
  );
}
