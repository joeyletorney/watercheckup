import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { EPA_REFERENCE_LINKS } from '@/lib/epa-data';
import { GRADE_MODEL_VERSION } from '@/lib/grade-model-version';
import { EPA_DATA_AS_OF } from '@/lib/epa-data-as-of';
import { AFFILIATE_DISCLOSURE_TEXT } from '@/lib/site-stats';
import { ScoreGradeDisclaimer } from '@/components/ScoreGradeDisclaimer';
import {
  PFOA_PFOS_LIMIT_EFFECTIVE_LINE,
  PUBLIC_WATER_CAP_WHY_PARAGRAPHS,
} from '@/lib/grade-copy';

export const metadata: Metadata = {
  title: 'How we grade tap water',
  description:
    'Every grade on watercheckup.com comes from public EPA data. Same rules for every town: EPA health goals, a B+ ceiling for public water, and a C cap when an EPA limit is exceeded.',
  alternates: { canonical: 'https://watercheckup.com/how-we-grade' },
  openGraph: {
    title: 'How we grade tap water',
    description:
      'Plain-English rules behind WaterCheckup letter grades: B+ ceiling, EPA health goals, diminishing deductions, and C caps when a limit is exceeded.',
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
        <p style={{ fontSize: 14, color: '#64748b', margin: '0 0 16px' }}>Joe Letorney, Water Expert</p>
        <p style={p}>
          Every grade on watercheckup.com comes from public EPA data for the water system that serves your town or zip code. I use the same rules for every town, and I show where each number came from and how old it is. I do not use EWG guidelines. Deductions are measured against EPA health goals (MCLGs) and EPA legal limits, from a water treatment professional&apos;s view.
        </p>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 32 }}>
          Model {GRADE_MODEL_VERSION}. Packaged EPA records as of {asOf}.
        </p>

        <h2 style={h2}>Why B+ is the top grade</h2>
        <p style={p}>
          No public water system gets an A from us. Utilities start at a ceiling of 89, which is a B+. Even water that meets every EPA limit still has chlorine or chloramine, and it can pick up sediment or rust in pipes on the way to your tap. A+ water only comes from a home filter. Displayed scores never go above 89, and you will never see a perfect score of 100 on a public system.
        </p>

        <h2 style={h2}>Why public water caps at 89</h2>
        {PUBLIC_WATER_CAP_WHY_PARAGRAPHS.map((paragraph) => (
          <p key={paragraph} style={p}>{paragraph}</p>
        ))}

        <h2 style={h2}>The split</h2>
        <ul style={{ paddingLeft: 22, margin: '0 0 16px' }}>
          <li style={li}>
            70% what&apos;s in the water. Each contaminant is compared with EPA&apos;s health goal and the legal limit. Lead and PFAS get their own scores.
          </li>
          <li style={li}>
            30% the utility&apos;s track record. EPA-recorded violations over the last 5 years. Health-based violations weigh far more than monitoring or reporting paperwork. Recent and unresolved records count more.
          </li>
          <li style={li}>
            0% taste and hardness. Rated separately. They never move the grade.
          </li>
        </ul>
        <p style={p}>
          If more than one contaminant shows up, the first hit counts fully, the next is 70%, and further hits are 50%. That keeps a long list of small findings from stacking like a pile of F&apos;s. If a factor has no recent data, I scale the score to the points I do have. Missing data is Not tested, never clean. There is a confidence label (High, Medium, or Low) on every report, and a Limited data tag when coverage is thin.
        </p>
        <h2 style={h2}>Letter grades</h2>
        <p style={p}>
          On the displayed 0–89 scale, B is 80–89, C is 70–79, D is 60–69, F is under 60. Inside a band, 7–9 is plus and 0–2 is minus. B+ is 87–89, and that is as high as public water goes.
        </p>

        <h2 style={h2}>When the math is overridden</h2>
        <p style={p}>
          Some problems override the math. The grade is no better than a C when any of these is true: an EPA MCL is exceeded, the latest lead 90th percentile is over 15 ppb, or PFOA or PFOS is over 4 ppt each.
        </p>
        <ul style={{ paddingLeft: 22, margin: '0 0 16px' }}>
          <li style={li}>EPA Serious Violator or an active boil-water / do-not-drink notice: no higher than D.</li>
          <li style={li}>Open health-based violation, latest lead 90th percentile over 15 ppb, PFOA or PFOS over 4 ppt, or any EPA MCL exceeded: no higher than C.</li>
          <li style={li}>A core factor missing (contaminants, lead, or violations): no higher than B, and you will see Limited data. Two missing: no letter. I show “Not enough recent EPA data.”</li>
        </ul>
        <p style={p}>
          I only use the word “violation” where EPA records one. PFAS findings from UCMR 5 testing are labeled as testing, not as violations. When a state agency publishes a PFAS result that is not in the UCMR5 snapshot, I layer that notice on top of UCMR5. If the state result is at or above a 2024 EPA PFOA or PFOS limit, the grade caps at C the same way a UCMR5 peak would. That cap is not an EPA-recorded violation. {PFOA_PFOS_LIMIT_EFFECTIVE_LINE}
        </p>

        <h2 style={h2}>What you see next to the grade</h2>
        <p style={p}>
          Next to every grade I put a plain verdict: “Meets all EPA limits” or “Over the EPA limit for X.” Under that, two to four reasons the grade is not higher, in plain words. Acute issues get their own line: bacteria, E. coli, and boil-water notices, and nitrate over 10 mg/L for infants on formula. I also say what kind of home filter this water calls for, based on the same EPA records.
        </p>

        <h2 style={h2}>Your tap is not the treatment plant</h2>
        <p style={p}>
          A grade describes the water as it leaves the utility. Your tap can be different, especially lead from older pipes in your home. The only way to know your own water is to test it.
        </p>
        <p style={p}>
          {AFFILIATE_DISCLOSURE_TEXT} That never changes a grade.
        </p>

        <h2 style={h2}>Disclaimer</h2>
        <ScoreGradeDisclaimer showMethodologyLink={false} style={{ color: '#334155', fontSize: 16, lineHeight: 1.7, margin: '0 0 16px' }} />

        <h2 style={h2}>EPA sources I cite</h2>
        <ul style={{ paddingLeft: 22, margin: '0 0 16px' }}>
          <li style={li}>
            <a href={EPA_REFERENCE_LINKS.npdwr} target="_blank" rel="noreferrer">EPA National Primary Drinking Water Regulations</a>: legal limits (MCL) and health goals (MCLG).
          </li>
          <li style={li}>
            <a href="https://echo.epa.gov/" target="_blank" rel="noreferrer">EPA ECHO / SDWIS</a>: violation history and serious-violator flags, counted once per violation ID over five years.
          </li>
          <li style={li}>
            <a href={EPA_REFERENCE_LINKS.ucmr} target="_blank" rel="noreferrer">EPA UCMR 5</a>: PFAS monitoring. I average results at each sample point, then take the highest point.
          </li>
          <li style={li}>
            <a href={EPA_REFERENCE_LINKS.lcri} target="_blank" rel="noreferrer">EPA Lead and Copper Rule</a>: latest 90th-percentile tap sample (PB90) by sample date, not the date we retrieved the file.
          </li>
          <li style={li}>
            <a href={EPA_REFERENCE_LINKS.pfasNpdwr} target="_blank" rel="noreferrer">EPA PFAS drinking water rules</a>: 4 ppt PFOA/PFOS and Hazard Index 1.
          </li>
        </ul>
        <p style={p}>
          Grades use EPA legal limits and EPA health goals. I do not use EWG data. Independent guidelines from other organizations are not scored and are not shown on reports.
        </p>
        <p style={p}>
          Full dataset notes live on the{' '}
          <Link prefetch href="/methodology">data sources and methodology</Link> page. Look up a{' '}
          <Link prefetch href="/">zip code</Link> or a{' '}
          <Link prefetch href="/water">city report</Link> to see a grade with its sources and as-of dates.
        </p>
      </main>
    </div>
  );
}
