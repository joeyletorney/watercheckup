import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { liveEpaCacheDaysLabel } from '@/lib/epa-cache-ttl';
import { getUcmrVintageLine } from '@/lib/water-data-meta';
import { AFFILIATE_DISCLOSURE_TEXT } from '@/lib/site-stats';
import { ScoreGradeDisclaimer } from '@/components/ScoreGradeDisclaimer';
import { AUTHOR_WATER_EXPERT, OVER_AND_NEAR_LIMIT_PARAGRAPHS, PFOA_PFOS_LIMIT_EFFECTIVE_LINE, PUBLIC_WATER_CAP_WHY_PARAGRAPHS } from '@/lib/grade-copy';

export const metadata: Metadata = {
  title: 'Data Sources & Methodology',
  description:
    'How WaterCheckup combines EPA SDWIS, UCMR5 PFAS monitoring, Lead & Copper Rule sampling, and EPA enforcement data into a plain-language ZIP-level water quality report.',
  alternates: { canonical: 'https://watercheckup.com/methodology' },
  openGraph: {
    title: 'Data Sources & Methodology',
    description: 'A full breakdown of the 5 EPA datasets WaterCheckup uses to generate water quality reports — including how the score is calculated and what it does and does not mean.',
  },
};

const tag: React.CSSProperties = { display: 'inline-block', fontSize: 13, fontWeight: 800, letterSpacing: 1, padding: '2px 8px', borderRadius: 4, background: 'rgba(8,145,178,0.12)', border: '1px solid rgba(8,145,178,0.3)', color: '#0369a1', marginRight: 8, verticalAlign: 'middle' };

export default function MethodologyPage() {
  return (
    <div className="wc-reading-layout" style={{ minHeight: '100vh', fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
      <SiteHeader variant="inner" showCta ctaLabel="Check my water →" />

      <main className="wc-reading-panel wc-reading-methodology">
        <p style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 2, marginBottom: 10 }}>TRUST & TRANSPARENCY</p>
        <h1>Data sources & methodology</h1>
        <p style={{ fontSize: 16 }}>
          WaterCheckup pulls from the same public federal databases that public water systems report to. We merge them by ZIP code, translate the results into plain language, and match them to filter recommendations. We are not a laboratory and we do not sample your tap.
        </p>
        <p style={{ marginBottom: 72 }}>
          This page explains every data source we use, how the Water Quality Score is calculated, and what our reports do and do not tell you.
        </p>

        {/* ── DATA SOURCES ── */}
        <h2>Our data sources</h2>

        <div className="wc-method-card">
          <span style={tag}>SOURCE 1</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>EPA SDWIS — Safe Drinking Water Information System</span>
          <p style={{ margin: '10px 0 0' }}>
            SDWIS is the EPA's master registry of public drinking-water systems in the United States, including community and non-community systems. It tracks every reported violation (health-based, monitoring, and reporting) along with enforcement actions, penalties, and compliance status. We count unique violation IDs, not enforcement-join rows. We request SDWIS records and cache successful lookups for up to {liveEpaCacheDaysLabel()}. Failed violation requests return an availability error instead of a clean history. A "violation" means a public water system exceeded an EPA limit or failed to properly test and report. Most violations are monitoring failures (late or missing tests), but health-based violations for things like PFAS, nitrates, or disinfection byproducts are the ones that matter most.
          </p>
          <p style={{ fontSize: 13, color: '#64748b', margin: '8px 0 0' }}>
            Source: <a href="https://echo.epa.gov/" target="_blank" rel="noreferrer">EPA ECHO / SDWIS public API</a>
          </p>
        </div>

        <div className="wc-method-card">
          <span style={tag}>SOURCE 2</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>EPA UCMR5 — Unregulated Contaminant Monitoring Rule (2023–2025)</span>
          <p style={{ margin: '10px 0 0' }}>
            The UCMR is how EPA tests for contaminants that don't yet have federal limits. UCMR5 is the fifth round and is the most comprehensive PFAS dataset ever collected — public water systems were required to test for 29 PFAS compounds between 2023 and 2025 and report results to EPA. We ship a snapshot of the UCMR5 results database inside the app and match it to your water system by PWSID. This is how we show you specific PFAS compound levels (in parts per trillion) even before your public water system is required to include them in their annual water quality report.
          </p>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '8px 0 0' }}>
            Source: <a href="https://www.epa.gov/dwucmr" target="_blank" rel="noreferrer">EPA UCMR5 public dataset</a>
          </p>
        </div>

        <div className="wc-method-card">
          <span style={tag}>SOURCE 3</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>EPA Lead & Copper Rule — Tap Sampling Results</span>
          <p style={{ margin: '10px 0 0' }}>
            Lead doesn't come from source water — it leaches from aging lead service lines and in-home plumbing into your tap. The EPA's Lead & Copper Rule requires public water systems to collect tap samples from high-risk homes (typically those with older plumbing) and report the 90th percentile result. We surface these results alongside a flag if the action level of 15 ppb has been approached or exceeded. That action level drops to 10 ppb on November 1, 2027. Keep in mind: sampling is done at a limited number of high-risk homes, not at every tap. Your home's actual lead exposure depends on its plumbing age and whether your service line is lead.
          </p>
        </div>

        <div className="wc-method-card">
          <span style={tag}>SOURCE 4</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>EPA ECHO Enforcement & Compliance History</span>
          <p style={{ margin: '10px 0 0' }}>
            Beyond violation records, ECHO tracks formal enforcement actions, inspection history, and penalty data. A public water system can have an open violation and still be working toward compliance — or it can have a history of repeat violations that suggest a systemic problem. We use enforcement history to contextualize the violation record and flag public water systems with patterns of non-compliance that a raw violation count might underrepresent.
          </p>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '8px 0 0' }}>
            Source: <a href="https://echo.epa.gov/" target="_blank" rel="noreferrer">EPA ECHO Enforcement and Compliance History Online</a>
          </p>
        </div>

        <div className="wc-method-card">
          <span style={tag}>SOURCE 5</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>City utility CCR profile fields</span>
          <p style={{ margin: '10px 0 0' }}>
            On city guide pages we also show hardness, nitrate, arsenic, radium, or fluoride when the city record includes those figures from a public Consumer Confidence Report. Those fields are labeled as utility CCR. Missing chemistry is shown as Not tested, never as clean. We do not scrape a third-party tap-water atlas.
          </p>
        </div>
        <p style={{ fontSize: 14, color: '#475569', margin: '0 0 40px' }}>
          Lead service line inventories are not loaded in this app. Grade cards show Not reported and link to EPA&apos;s inventory search. Grades and contaminant tables use EPA legal limits, EPA health goals, UCMR5, Lead and Copper Rule sampling, and SDWIS/ECHO records. We do not use EWG data.
        </p>

        {/* ── SCORE ── */}
        <h2 >How the Water Quality Score is calculated</h2>
        <p >
          The WaterCheckup index summarizes available historical monitoring on a 0–89 scale. It is not an EPA grade, a medical assessment, or a household tap test. We publish one overall letter grade. 70% is what&apos;s in the water (regulated contaminants vs EPA legal limits, EPA health goals, lead, and PFAS). 30% is the utility&apos;s EPA-recorded track record over five years. Taste and hardness are rated separately and never pull down the grade. Untested factors are dropped and the remaining points are scaled. A missing PFAS record is shown as Not tested, not evidence that PFAS is absent. See <Link prefetch href="/how-we-grade">How we grade</Link> for the plain-English rules.
        </p>
        <h3 >Starting point and B+ ceiling</h3>
        <p >Utilities start at a ceiling of 89 (B+). No public water system may receive an A-range grade (A+, A, or A−). Even water that meets every EPA limit still has chlorine or chloramine, and it can pick up sediment or rust in pipes. A+ water only comes from a home filter. Displayed scores never go above 89.</p>
        {PUBLIC_WATER_CAP_WHY_PARAGRAPHS.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <h3 >Health deductions</h3>
        <p >
          Health analytes (primary standards and health-based contaminants: lead, copper, nitrate, PFAS, arsenic, TTHM/HAA5, radionuclides, VOCs/SOCs with MCLs, coliform, and similar) lower the Health score when they are detected above a reporting/detection level. Deductions are measured against EPA health goals (MCLGs) and EPA legal limits, not EWG guidelines. Extra contaminant hits after the first count 70%, then 50%. UCMR5 PFAS uses the historical peak per compound; Lead and Copper Rule figures are 90th-percentile tap samples; other packaged rows use SDWIS sample maxima or city CCR profile values. Fluoride is scored as health only above 2 mg/L. A trace nitrate detection alone does not drop a system below B before the B+ ceiling.
        </p>
        <h3 >Taste and hardness</h3>
        <p >
          Hardness, iron, manganese, and TDS are rated separately using USGS classification breaks (60 / 120 / 180 mg/L) when a utility CCR reports hardness. River-water USGS samples are not treated as tap water. They never move the grade.
        </p>
        <h3 >Compliance and recency</h3>
        <p >
          Track-record scoring uses EPA-marked violation records from the last five years only, counted once per violation ID — never enforcement rows. We never call a result a “violation” unless EPA data marks it as one. Recent and open health-based records count more than older resolved paperwork.
        </p>
        <h3 >Caps</h3>
        {OVER_AND_NEAR_LIMIT_PARAGRAPHS.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p >
          If a valid EPA MCL or Lead/Copper Rule action level is exceeded, the overall grade is no better than C and the points keep working down from there. Separately, any UCMR5 PFAS monitoring result strictly above one of EPA’s 2024 PFAS limits (including Hazard Index 1) caps the grade at C with the label “PFAS over a 2024 EPA limit.” Sitting at 4.0 ppt PFOA or PFOS is a C+ near-limit cap, not an over-the-limit C. Those caps are not SDWA compliance determinations. {PFOA_PFOS_LIMIT_EFFECTIVE_LINE}
        </p>
        <h3 >Grade bands (0–89 scale, B+ ceiling)</h3>
        <div style={{ marginBottom: 20 }}>
          {[['B+', '87–89', 'Ceiling for public systems. Residual disinfectant is always present.', '#86efac'],
            ['B', '80–89', 'Health detections well below legal benchmarks, or limited stacked signals.', '#86efac'],
            ['C', '70–79', 'Multiple health signals, or an EPA-limit / PFAS-2024 cap.', '#f59e0b'],
            ['D', '60–69', 'Higher health results or supplied EPA violation records.', '#f87171'],
            ['F', '0–59', 'Larger deductions in the available monitoring; verify sources.', '#ef4444'],
          ].map(([grade, range, desc, color]) => (
            <div key={grade as string} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color as string}18`, border: `1px solid ${color as string}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 16, color: color as string, flexShrink: 0 }}>{grade}</div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{range}</span>
                <span style={{ fontSize: 13, color: '#475569', marginLeft: 8 }}>{desc}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ── LIMITATIONS ── */}
        <h2 >Important limitations</h2>
        <div className="wc-method-warn">
          <strong style={{ color: '#f87171' }}>What our reports don't tell you:</strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 20, lineHeight: 1.85 }}>
            <li>Whether your specific home's plumbing adds contaminants (especially lead). In-home plumbing can leach lead regardless of what your public water system reports.</li>
            <li>Whether your private well is contaminated — SDWIS only covers public water systems. Well users should test annually through a certified lab.</li>
            <li>Contaminants that aren't federally regulated and haven't been tested under UCMR. There are thousands of chemicals in use that EPA hasn't set limits for.</li>
            <li>Very recent changes — EPA violation data can lag 30–90 days behind real-world events. A boil water advisory issued this week may not yet be in SDWIS.</li>
            <li>Whether your bottled water is any safer — bottled water is regulated by FDA under different rules and isn't systematically tested for PFAS.</li>
          </ul>
        </div>

        <h2 >Corrections</h2>
        <p>
          When editorial copy is wrong, we fix it and log it on the{' '}
          <Link prefetch href="/corrections">Corrections &amp; Update Log</Link>. Email{' '}
          <a href="mailto:hello@watercheckup.com?subject=WaterCheckup%20correction">hello@watercheckup.com</a> to report an error.
          That page also explains how utility, UCMR5, lead, and CCR data are refreshed.
        </p>

        <h2 >Data freshness</h2>
        <p >
          SDWIS requests use EPA Envirofacts, with successful responses cached for up to {liveEpaCacheDaysLabel()}. Federal records may lag real events. {getUcmrVintageLine()}. The packaged file includes every public water system with any UCMR5 result, not only systems with a detected result. Lead service line inventory counts are not loaded; reports show Not reported. Each report includes data freshness notes where we can surface them.
        </p>
        <p >
          For the most current data, always cross-reference the official EPA links included in your report, and call your public water system directly if you have concerns about recent events.
        </p>

        <h2 >Who we are</h2>
        <p >
          WaterCheckup is an independent water quality information service. We are not affiliated with the EPA or any public water system. We do not use EWG data. {AFFILIATE_DISCLOSURE_TEXT} The affiliate relationship does not influence which data we surface or how we calculate scores.
        </p>

        <h2>Legal notice</h2>
        <div className="wc-method-warn">
          <p style={{ margin: '0 0 12px' }}>
            WaterCheckup reports are provided for general information only. They are not legal advice, medical advice, engineering sign-off, or a statement of compliance by your public water system. EPA violation and monitoring data are reproduced from federal public records; the 0–89 score and letter grades are calculated by WaterCheckup using our published methodology and may differ from how a utility describes its own compliance status.
          </p>
          <p style={{ margin: '0 0 12px' }}>
            A low grade does not mean every tap in a city fails an EPA limit, and a high grade does not mean water is contaminant-free at your home. Plumbing, service lines, and neighborhood-level variation are not fully captured. Utilities and residents should rely on official Consumer Confidence Reports, EPA sources linked in each report, and certified laboratory testing for decisions that affect health or property.
          </p>
          <p style={{ margin: '0 0 8px', fontSize: 14 }}>{AUTHOR_WATER_EXPERT}</p>
          <ScoreGradeDisclaimer showMethodologyLink={false} style={{ color: '#334155', fontSize: 15 }} />
        </div>

        <div style={{ marginTop: 72, paddingTop: 28, borderTop: '1px solid #e2e8f0', display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          <Link prefetch href="/" style={{ fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>← Check my water</Link>
          <Link prefetch href="/faq" style={{ fontWeight: 600, textDecoration: 'none', fontSize: 14 }}>FAQ →</Link>
          <a href="https://echo.epa.gov/" target="_blank" rel="noreferrer" style={{ fontWeight: 600, textDecoration: 'none', fontSize: 14 }}>EPA ECHO →</a>
          <a href="https://www.epa.gov/dwucmr" target="_blank" rel="noreferrer" style={{ fontWeight: 600, textDecoration: 'none', fontSize: 14 }}>EPA UCMR →</a>
        </div>
      </main>
    </div>
  );
}
