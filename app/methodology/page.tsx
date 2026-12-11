import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { liveEpaCacheDaysLabel } from '@/lib/epa-cache-ttl';
import { getUcmrVintageLine } from '@/lib/water-data-meta';

export const metadata: Metadata = {
  title: 'Data Sources & Methodology',
  description:
    'How WaterCheckup combines EPA SDWIS, UCMR5 PFAS monitoring, Lead & Copper Rule sampling, EPA enforcement data, and EWG health guidelines into a plain-language ZIP-level water quality report.',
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
          This page explains every data source we use, how the Water Quality Score is calculated, and what our reports do — and don't — tell you.
        </p>

        {/* ── THE 6 DATA SOURCES ── */}
        <h2>Our 6 data sources</h2>

        <div className="wc-method-card">
          <span style={tag}>SOURCE 1</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>EPA SDWIS — Safe Drinking Water Information System</span>
          <p style={{ margin: '10px 0 0' }}>
            SDWIS is the EPA's master registry of public drinking-water systems in the United States, including community and non-community systems. It tracks every reported violation — health-based, monitoring, and reporting — along with enforcement actions, penalties, and compliance status. We request SDWIS records and cache successful lookups for up to {liveEpaCacheDaysLabel()}. Failed violation requests return an availability error instead of a clean history. A "violation" means a public water system exceeded an EPA limit or failed to properly test and report. Most violations are monitoring failures (late or missing tests), but health-based violations for things like PFAS, nitrates, or disinfection byproducts are the ones that matter most.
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
            Lead doesn't come from source water — it leaches from aging lead service lines and in-home plumbing into your tap. The EPA's Lead & Copper Rule requires public water systems to collect tap samples from high-risk homes (typically those with older plumbing) and report the 90th percentile result. We surface these results alongside a flag if the action level of 15 ppb has been approached or exceeded. Keep in mind: sampling is done at a limited number of high-risk homes, not at every tap. Your home's actual lead exposure depends on its plumbing age and whether your service line is lead.
          </p>
        </div>

        <div className="wc-method-card">
          <span style={tag}>SOURCE 4</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>EPA Lead Service Line Inventory</span>
          <p style={{ margin: '10px 0 0' }}>
            As of October 2024, all US public water systems are required by federal rule to publish an inventory of their lead service lines. We pull this data where available to flag whether your public water system has a significant number of known lead lines still in service. This is a public water system-level number — it tells you whether lead line risk exists in your system, not whether your specific address is affected. For address-level lookup tools, we link to city-specific resources where they exist (e.g. Chicago, NYC, Philadelphia).
          </p>
        </div>

        <div className="wc-method-card">
          <span style={tag}>SOURCE 5</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>EPA ECHO Enforcement & Compliance History</span>
          <p style={{ margin: '10px 0 0' }}>
            Beyond violation records, ECHO tracks formal enforcement actions, inspection history, and penalty data. A public water system can have an open violation and still be working toward compliance — or it can have a history of repeat violations that suggest a systemic problem. We use enforcement history to contextualize the violation record and flag public water systems with patterns of non-compliance that a raw violation count might underrepresent.
          </p>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '8px 0 0' }}>
            Source: <a href="https://echo.epa.gov/" target="_blank" rel="noreferrer">EPA ECHO Enforcement and Compliance History Online</a>
          </p>
        </div>

        <div className="wc-method-card">
          <span style={tag}>SOURCE 6</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>EWG Health Guidelines — where available</span>
          <p style={{ margin: '10px 0 0' }}>
            The EPA's legal limits (MCLs) are set with economic and technical feasibility in mind, not pure health science. The Environmental Working Group publishes independent health guidelines for many contaminants that are often much stricter than EPA limits — for example, the EWG health guideline for PFOA is 0.1 ppt, compared to EPA's legal limit of 4 ppt. We use EWG health guidelines as a secondary layer to show when your water may be technically "within limits" but still above a stricter independent health benchmark. This context is clearly labeled as a health guideline, not a legal limit.
          </p>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '8px 0 0' }}>
            Source: <a href="https://www.ewg.org/tapwater/" target="_blank" rel="noreferrer">EWG Tap Water Database</a>. For a side-by-side of EPA legal limits versus EWG health guidelines, see <Link prefetch href="/watercheckup-vs-ewg">WaterCheckup vs EWG</Link>.
          </p>
        </div>

        {/* ── SCORE ── */}
        <h2 >How the Water Quality Score is calculated</h2>
        <p >
          The 0–88 WaterCheckup index summarizes available historical monitoring; it is not an EPA grade, a medical assessment, or a household tap test. We publish one overall letter grade plus three sub-scores: Health (80%), Compliance (18%), and Cosmetic (2%). Untested layers are dropped and the remaining weights are renormalized. Aesthetic minerals (hardness, iron, manganese at secondary levels, TDS, and similar) never lower the Health grade. A missing PFAS record is shown as Not tested — not evidence that PFAS is absent, and not a failure. Historical UCMR5 peaks above comparison benchmarks do not determine legal compliance.
        </p>
        <h3 >Starting point and B+ ceiling</h3>
        <p >Each scored layer starts at 88. No public water system may receive an A-range grade (A+, A, or A−). The best overall grade, and the best Health or Cosmetic letter, is B+ (displayed score 79). Treated public water always carries residual disinfectant (chlorine or chloramine) and disinfection byproducts, which affect taste and purity even when every legal limit is met. That ceiling is applied after all other scoring.</p>
        <h3 >Health deductions</h3>
        <p >
          Health analytes (primary standards and health-based contaminants: lead, copper, nitrate, PFAS, arsenic, TTHM/HAA5, radionuclides, VOCs/SOCs with MCLs, coliform, and similar) lower the Health score when they are detected above a reporting/detection level. The penalty scales with value ÷ health benchmark (EPA MCL, or the action level for lead/copper; for PFAS, EPA’s 2024 limits of 4 ppt PFOA/PFOS, 10 ppt PFHxS/PFNA/GenX, and Hazard Index 1). Analytes with an MCLG of zero (lead, arsenic, PFOA, PFOS, radium, uranium, TTHM components) cost more, as do results at 50% or more of the benchmark. Detections stack. UCMR5 PFAS uses the historical peak per compound; Lead and Copper Rule figures are 90th-percentile tap samples; other packaged rows use the reported value (EWG atlas averages or SDWIS sample maxima). Fluoride is scored as health only above 2 mg/L. A trace nitrate detection alone does not drop a system below B before the B+ ceiling.
        </p>
        <h3 >Cosmetic deductions</h3>
        <p >
          Cosmetic is 2% of the overall grade when that layer is scored. It uses aesthetic and taste-related results that actually exist: hardness, iron, manganese, TDS, taste/odor, and disinfectant residual (chlorine or chloramine) when a utility reports a residual or names chloramine/chlorine treatment. We do not invent a chlorine milligrams-per-liter value. Missing cosmetic data is Not tested, not a clean bill of taste.
        </p>
        <h3 >Compliance, recency, and repeats</h3>
        <p >
          Compliance uses EPA-marked violation records from the last five years only. We never call a result a “violation” unless EPA data marks it as one. Sample years are decayed (2026 = 1.00, 2025 = 0.92, 2024 = 0.85, 2023 = 0.78, 2022 = 0.72, 2021 = 0.66, 2020 = 0.50; older than five years is excluded). The same analyte in two independent sources (for example a UCMR5 peak and a CCR average) is a repeat and multiplies that analyte’s health penalty by 1.25.
        </p>
        <h3 >Caps</h3>
        <p >
          If a valid EPA MCL or Lead/Copper Rule action level is exceeded, the overall grade is no better than C. Separately, any UCMR5 PFAS monitoring result above one of EPA’s 2024 PFAS limits (including Hazard Index 1) caps the grade at C with the label “PFAS above one of EPA’s 2024 limits.” Those caps are not SDWA compliance determinations.
        </p>
        <h3 >Grade bands (0–88 scale, B+ ceiling)</h3>
        <div style={{ marginBottom: 20 }}>
          {[['B+', '77–79', 'Ceiling for public systems — residual disinfectant is always present.', '#86efac'],
            ['B', '70–76', 'Health detections well below legal benchmarks, or limited stacked signals.', '#86efac'],
            ['C', '60–69', 'Multiple health signals, or an EPA-limit / PFAS-2024 cap.', '#f59e0b'],
            ['D', '50–59', 'Higher health results or supplied EPA violation records.', '#f87171'],
            ['F', '0–49', 'Larger deductions in the available monitoring; verify sources.', '#ef4444'],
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
          SDWIS requests use EPA Envirofacts, with successful responses cached for up to {liveEpaCacheDaysLabel()}. Federal records may lag real events. {getUcmrVintageLine()}. The packaged file includes every public water system with any UCMR5 result, not only systems with a detected result. Lead pipe inventory data is pulled from federal reporting as of late 2024. Each report includes data freshness notes where we can surface them.
        </p>
        <p >
          For the most current data, always cross-reference the official EPA links included in your report, and call your public water system directly if you have concerns about recent events.
        </p>

        <h2 >Who we are</h2>
        <p >
          WaterCheckup is an independent water quality information service. We are not affiliated with the EPA, the EWG, or any public water system. We earn revenue through affiliate links to water filters — our recommendations are based on certifications and third-party test data, not paid placements. The affiliate relationship does not influence which data we surface or how we calculate scores.
        </p>

        <h2>Legal notice</h2>
        <div className="wc-method-warn">
          <p style={{ margin: '0 0 12px' }}>
            WaterCheckup reports are provided for general information only. They are not legal advice, medical advice, engineering sign-off, or a statement of compliance by your public water system. EPA violation and monitoring data are reproduced from federal public records; the 0–88 score and A–F letter grades are calculated by WaterCheckup using our published methodology and may differ from how a utility describes its own compliance status.
          </p>
          <p style={{ margin: 0 }}>
            A low grade does not mean every tap in a city is unsafe, and a high grade does not mean water is contaminant-free at your home. Plumbing, service lines, and neighborhood-level variation are not fully captured. Utilities and residents should rely on official Consumer Confidence Reports, EPA sources linked in each report, and certified laboratory testing for decisions that affect health or property.
          </p>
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
