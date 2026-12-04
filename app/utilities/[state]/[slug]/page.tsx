import { getCityPfasData } from '@/lib/ucmr5-city-pfas';
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteHeader } from "@/app/components/SiteHeader";
import { UtilityCcrSection } from "@/components/UtilityCcrSection";
import { Ccr2027UrgencyBanner } from "@/components/Ccr2027UrgencyBanner";
import { UtilityClaimTopBanner } from "@/components/UtilityClaimTopBanner";
import { UtilityOperatorCcrCta } from "@/components/UtilityOperatorCcrCta";
import EmailCapture from "@/app/water/[city]/EmailCapture";
import TopPickBox from "@/app/water/[city]/TopPickBox";
import { echoFacilityUrl, sdwisPublicReportUrl } from "@/lib/epa-data";
import { stateLabel } from "@/lib/us-state-names";
import { computeUtilityWaterScore } from "@/lib/city-water-score";
import ucmr5Raw from "@/lib/ucmr5.json";
import { getAllUtilityStaticParams, getUtilityByStateSlug, type UtilityJsonRecord } from "@/lib/utilities-data";
import { shouldIndexUtility } from "@/lib/utility-indexability";
import { getCtrSerpOverride } from "@/lib/ctr-serp-seo";
import { withoutBrandSuffix } from "@/lib/serp-copy";
import { cacheLife } from "next/cache";
import { PLACE_TESTING_GUIDES } from "@/lib/place-water-testing";
import { HowToTestYourWater } from "@/components/HowToTestYourWater";
import { GetWaterTestedHere } from "@/components/GetWaterTestedHere";
import { TapScoreHomePipesCta } from "@/components/TapScoreHomePipesCta";
import { verifiedUtilityCcr } from "@/lib/official-reports";
import { PageFaq } from "@/components/PageFaq";
import { AuthorReviewBadge } from "@/components/AuthorReviewBadge";
import { amazonDpUrl } from "@/lib/amazon-affiliate";
import { FRIZZLIFE_SK99_URL } from "@/lib/frizzlife-links";

const UTILITY_TESTING_H1: Record<string, string> = {
  annapolis: "Annapolis Well Water Testing: City vs Private Wells",
  "maryland-city-anne-arundel-co": "City Water Testing in Anne Arundel County, MD",
  "town-of-chestertown": "Chestertown MD Water Testing: Certified Labs",
};

/** Prerender top utilities at build; all other `/utilities/[state]/[slug]` paths ISR on first request. */
// export const dynamicParams = true;
// export const revalidate = 86400 * 30; // every 30 days — not statically analyzable; use cacheLife() instead

// export function generateStaticParams() {
//   return getAllUtilityStaticParams();
// }

const UCMR5 = ucmr5Raw as unknown as Record<
  string,
  [number, number, [string, number, number, number][], number?]
>;

const EPA_MCL: Record<string, number> = {
  PFOA: 4,
  PFOS: 4,
  PFNA: 10,
  PFHxS: 10,
  "HFPO-DA": 10,
};

const RO_PICKS = [
  {
    product: "Waterdrop G3P600 RO",
    brand: "Waterdrop",
    price: "Check current price",
    reason:
      "Tankless 600 GPD, removes 99%+ PFAS & lead, 10-stage filtration. Smart faucet TDS display.",
    link: "https://www.waterdropfilter.com/products/waterdrop-reverse-osmosis-water-filtration-system?ref=anbyjkqb",
    amazon: '',
    badge: "EDITORS PICK",
  },
  {
    product: "Frizzlife SK99-NEW",
    brand: "Frizzlife",
    price: "Check current price",
    reason:
      "Direct-connect carbon filtration for municipal cold water. Uses the existing faucet; no RO drain or electrical outlet. Does not reduce dissolved salts or soften water. Verify the exact cartridge’s listed reduction claims.",
    link: FRIZZLIFE_SK99_URL,
    amazon: '',
    badge: "DIRECT-CONNECT CARBON",
  },
  {
    product: "Epic Smart Shield",
    brand: "Epic Water Filters",
    price: "Check current price",
    reason:
      "Carbon-block under-sink filter connecting to the existing cold-water line. No RO drain or dedicated faucet. Not reverse osmosis or a softener; check the exact model’s performance data for your concern.",
    link: "https://www.epicwaterfilters.com/products/epic-smart-shield-under-sink-water-filter-system",
    amazon: "https://www.amazon.com/dp/B076S1W5QY?tag=watercheckup-20",
    badge: "DIRECT-CONNECT CARBON",
  },
];

const PITCHER_PICKS = [
  {
    product: "Clearly Filtered 10-Cup Pitcher",
    brand: "Clearly Filtered",
    price: "Check current price",
    reason:
      "NSF/ANSI 42 and 372 certified. Broader PFAS, lead, and 53/401/P473 figures are published lab tests, not NSF listings.",
    link: amazonDpUrl("B0DFC22BHT"),
    amazon: amazonDpUrl("B0DFC22BHT"),
    badge: "BEST BUDGET PICK",
  },
  {
    product: "Waterdrop PT-07B Pitcher",
    brand: "Waterdrop",
    price: "Check current price",
    reason:
      "Certified NSF/ANSI 42 and 372 only. Chlorine/taste; PFOA/PFOS reduction is third-party lab testing, not NSF 53 or certified lead reduction. No installation.",
    link: "https://www.waterdropfilter.com/products/water-pitcher-with-filter?ref=anbyjkqb",
    amazon: '',
    badge: "BEST VALUE",
  },
  {
    product: "ZeroWater 10-Cup Pitcher",
    brand: "ZeroWater",
    price: "Check current price",
    reason:
      "Reduces TDS to zero. NSF 42/53 certified for lead, chromium, and arsenic. Includes TDS meter.",
    link: "https://zerowater.com/collections/water-filter-pitchers-dispensers",
    amazon: "https://www.amazon.com/dp/B0DWTTYTQN?tag=watercheckup-20",
    badge: "REMOVES TDS",
  },
];

function getPfasData(pwsid: string) {
  return getCityPfasData(pwsid);
}

function buildUtilityIssues(
  u: UtilityJsonRecord,
  pfas: ReturnType<typeof getPfasData>,
): string[] {
  const issues: string[] = [];
  const vc = u.violationCount ?? 0;
  if (vc > 0) {
    issues.push(`${vc} violation record(s) in the latest EPA SDWA quarterly snapshot`);
  }
  if (pfas?.violations) {
    issues.push("PFAS above EPA MCL (UCMR5 regulated compounds)");
  } else if (pfas && pfas.compounds.length > 0) {
    issues.push("PFAS compounds detected in UCMR5 monitoring");
  }
  if (issues.length === 0) {
    issues.push("No major violations flagged in the latest federal quarterly snapshot");
  }
  return issues;
}

function getUtilityWhy(
  u: UtilityJsonRecord,
  pfas: ReturnType<typeof getPfasData>,
): string {
  const vc = u.violationCount ?? 0;
  if (pfas?.violations && pfas.maxPpt > 4) {
    return `Chosen for ${u.name} because PFAS was detected at ${pfas.maxPpt} ppt in UCMR5 — above the 4 ppt limit for some regulated compounds — and this system shows ${vc} violation record(s) in the latest federal snapshot. RO removes 99%+ of PFAS at the tap.`;
  }
  if (vc >= 10) {
    return `Chosen for ${u.name} because the latest federal SDWA snapshot lists substantial violation activity. Certified reverse osmosis provides the broadest residential barrier for households that want margin beyond legal compliance.`;
  }
  if (pfas?.compounds?.length) {
    return `Chosen for ${u.name} because PFAS compounds appear in UCMR5 monitoring for this PWS. Reverse osmosis is the most effective certified residential technology for PFAS.`;
  }
  if (vc > 0) {
    return `Chosen for ${u.name} because EPA’s SDWA snapshot shows active violation records. RO addresses a wide range of regulated contaminants, not just chlorine taste.`;
  }
  if ((u.primarySource ?? "").toLowerCase().includes("ground")) {
    return `Chosen for ${u.name} because groundwater supplies can carry nitrates, arsenic, and localized contamination. RO is the strongest barrier for sensitive households.`;
  }
  return `Chosen for ${u.name} because public water systems meet legal limits — not necessarily health-based thresholds for every contaminant. RO removes PFAS, lead from home plumbing, and disinfection byproducts in one system.`;
}

export async function generateMetadata(
  props: {
    params: Promise<{ state: string; slug: string }>;
  }
): Promise<Metadata> {
  "use cache";
  cacheLife({ revalidate: 2592000 }); // 30 days
  const params = await props.params;
  const u = getUtilityByStateSlug(params.state, params.slug);
  if (!u) {
    return { title: "Public water system report" };
  }
  const path = `/utilities/${params.state.toLowerCase()}/${params.slug}`;
  const ctr = getCtrSerpOverride(path);
  const title = withoutBrandSuffix(ctr?.title ?? `Is ${u.name} Water Safe? 2026 Report`);
  const description =
    ctr?.description ??
    `${u.name} (${u.pwsid}) — population served, EPA violations snapshot, PFAS testing, and filter picks. ${stateLabel(u.state)} public water system report.`;
  return {
    title,
    description,
    robots: shouldIndexUtility(u)
      ? { index: true, follow: true }
      : { index: false, follow: true },
    alternates: {
      canonical: `https://watercheckup.com${path}`,
    },
    openGraph: {
      title: withoutBrandSuffix(ctr?.title ?? `Is ${u.name} Water Safe? 2026`),
      description:
        ctr?.description ??
        `Free EPA-based report: violations, UCMR5 PFAS, and certified filter recommendations for ${u.name}.`,
    },
  };
}

export default async function UtilityPage(props: { params: Promise<{ state: string; slug: string }> }) {
  "use cache";
  cacheLife({ revalidate: 2592000 }); // 30 days
  const params = await props.params;
  const u = getUtilityByStateSlug(params.state, params.slug);
  if (!u) notFound();

  const pfas = getPfasData(u.pwsid);
  const issues = buildUtilityIssues(u, pfas);
  const grade = computeUtilityWaterScore(u.violationCount ?? 0, issues, pfas);
  const stLabel = stateLabel(u.state);
  const pickSlug = `${params.state}-${params.slug}`;
  const vc = u.violationCount ?? 0;

  const pickLabel =
    vc > 0 || (pfas?.violations ?? 0) > 0
      ? "EPA violations / contaminants in monitoring data"
      : pfas && pfas.compounds.length > 0
        ? "PFAS detected (UCMR5)"
        : "Recommended protection for municipal tap water";

  const budgetPitcher =
    pfas && pfas.compounds.length > 0 ? PITCHER_PICKS[0]! : PITCHER_PICKS[2]!;
  const picks =
    pfas && pfas.compounds.length > 0 && vc < 5
      ? PITCHER_PICKS
      : [budgetPitcher, ...RO_PICKS.filter((p) => p.product !== budgetPitcher.product)];
  const whyText = getUtilityWhy(u, pfas);

  const hasPfasTable = pfas && pfas.compounds.length > 0;
  const echoUrl = echoFacilityUrl(u.pwsid);

  return (
    <div style={{ minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Inter', sans-serif" }}>
      <SiteHeader variant="inner" showCta ctaLabel="Find the right filter →" ctaHref="/quiz" />
      <Ccr2027UrgencyBanner />

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 24px 80px" }}>
        {!u.isClaimed ? <UtilityClaimTopBanner utilityName={u.name} /> : null}

        <div style={{ marginBottom: 64 }}>
          <nav style={{ fontSize: 13, color: "#a8b4c4", marginBottom: 14 }}>
            <Link prefetch href="/" style={{ color: "#a8b4c4", textDecoration: "none" }}>
              Home
            </Link>
            <span style={{ margin: "0 6px" }}>›</span>
            <Link prefetch href="/utilities" style={{ color: "#a8b4c4", textDecoration: "none" }}>
              Public water systems
            </Link>
            <span style={{ margin: "0 6px" }}>›</span>
            <Link
              prefetch
              href={`/utilities/${params.state.toLowerCase()}`}
              style={{ color: "#a8b4c4", textDecoration: "none" }}
            >
              {stLabel}
            </Link>
            <span style={{ margin: "0 6px" }}>›</span>
            <span style={{ color: "#cbd5e1" }}>{u.name}</span>
          </nav>

          <div style={{ fontSize: 13, fontWeight: 700, color: "#0891b2", letterSpacing: 2, marginBottom: 10 }}>
            PUBLIC WATER SYSTEM REPORT
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: "#f1f5f9", lineHeight: 1.2, margin: "0 0 22px" }}>
            {UTILITY_TESTING_H1[params.slug] ?? `Is ${u.name} Water Safe to Drink in 2026?`}
          </h1>
          {PLACE_TESTING_GUIDES[params.slug] ? <AuthorReviewBadge /> : null}

          <TapScoreHomePipesCta page={`/utilities/${params.state.toLowerCase()}/${params.slug}`} />

          {params.slug === "annapolis" ? (
            <GetWaterTestedHere variant="city" page="utilities-md-annapolis" maryland />
          ) : null}
          {params.slug === "maryland-city-anne-arundel-co" ? (
            <GetWaterTestedHere variant="city" page="utilities-md-maryland-city-anne-arundel-co" maryland />
          ) : null}
          {params.slug === "town-of-chestertown" ? (
            <GetWaterTestedHere variant="city" page="utilities-md-town-of-chestertown" maryland />
          ) : null}

          <p style={{ fontSize: 15, color: "#cbd5e1", margin: "0 0 20px", lineHeight: 1.6 }}>
            {stLabel} · PWSID {u.pwsid}
            {u.primarySource ? ` · ${u.primarySource}` : ""}
          </p>

          {/* Stats */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: 12,
              marginBottom: 22,
            }}
          >
            {[
              {
                k: "Population served",
                v:
                  u.populationServed != null
                    ? u.populationServed.toLocaleString("en-US")
                    : "—",
              },
              { k: "Cities served", v: u.citiesServed ?? "—" },
              { k: "State / jurisdiction", v: `${stLabel} (${u.state})` },
              { k: "PWSID", v: u.pwsid },
            ].map(({ k, v }) => (
              <div
                key={k}
                style={{
                  padding: "12px 14px",
                  background: "#0d2240",
                  border: "1px solid #1a3a5c",
                  borderRadius: 10,
                }}
              >
                <div style={{ fontSize: 13, color: "#cbd5e1", letterSpacing: 1, marginBottom: 4 }}>{k}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#e2e8f0", lineHeight: 1.35 }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Grade badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "14px 20px",
              background: `${grade.gradeColor}14`,
              border: `1px solid ${grade.gradeColor}44`,
              borderRadius: 12,
              marginBottom: 56,
            }}
          >
            <div
              style={{
                fontSize: 36,
                fontWeight: 900,
                color: grade.gradeColor,
                lineHeight: 1,
                minWidth: 52,
                textAlign: "center",
              }}
            >
              {grade.grade}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: grade.gradeColor, letterSpacing: 1 }}>
                TAP WATER GRADE
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#e2e8f0", marginTop: 4 }}>{grade.label}</div>
              <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 4 }}>
                Model score {grade.score}/88 from violations, PFAS profile, and monitoring signals — not a laboratory test
                of your faucet.
              </div>
            </div>
          </div>

          {/* Issue tags */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            {issues.map((issue, i) => (
              <span
                key={i}
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  padding: "4px 10px",
                  background: "#071828",
                  border: "1px solid #1a3a5c",
                  borderRadius: 6,
                  color: "#cbd5e1",
                }}
              >
                {issue}
              </span>
            ))}
          </div>
        </div>

        {/* Contaminants table — UCMR5 */}
        <div style={{ marginBottom: 72 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "#0891b2",
              letterSpacing: 2,
              marginBottom: 14,
              paddingBottom: 10,
              borderBottom: "1px solid #0f2336",
            }}
          >
            CONTAMINANTS — EPA UCMR5 MONITORING
          </div>
          {!hasPfasTable ? (
            <div style={{ padding: "18px 20px", background: "#0d2240", border: "1px solid #1a3a5c", borderRadius: 12 }}>
              <p style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.8, margin: 0 }}>
                No UCMR5 PFAS detections on file for this water system in the packaged national snapshot — the system may be smaller than
                UCMR5 thresholds, had non-detects, or results are not yet linked to this ID. Your utility&apos;s Annual Water Quality
                Report lists other regulated contaminants (chlorine, DBPs, nitrates, etc.).
              </p>
            </div>
          ) : (
            <>
              <div style={{ background: "#071828", border: "1px solid #1a3a5c", borderRadius: 10, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 100px 120px 120px 100px", gap: 0 }}>
                  {["Compound", "Level (ppt)", "EPA limit", "Health guideline", "Status"].map((h, i) => (
                    <div
                      key={h}
                      style={{
                        padding: "10px 14px",
                        fontSize: 13,
                        fontWeight: 800,
                        color: "#a8b4c4",
                        letterSpacing: 1,
                        background: "#040d14",
                        borderBottom: "1px solid #1a3a5c",
                        textAlign: i > 0 ? "center" : "left",
                      }}
                    >
                      {h}
                    </div>
                  ))}
                  {[...pfas!.compounds]
                    .sort((a, b) => b[1] - a[1])
                    .map(([name, level, , overEPA], idx, arr) => {
                      let status = "Within limits";
                      let statusColor = "#22d3ee";
                      if (overEPA) {
                        status = "Historical peak above benchmark";
                        statusColor = "#ef4444";
                      } else if (EPA_MCL[name] === undefined && level > 0) {
                        status = "Unregulated (monitored)";
                        statusColor = "#f59e0b";
                      }
                      return (
                        <div key={name} style={{ display: "contents" }}>
                          <div
                            style={{
                              padding: "10px 14px",
                              fontSize: 13,
                              fontWeight: 600,
                              color: "#e2e8f0",
                              borderBottom: idx < arr.length - 1 ? "1px solid #0f2336" : "none",
                            }}
                          >
                            {name}
                            {EPA_MCL[name] !== undefined && (
                              <span style={{ fontSize: 13, color: "#a8b4c4", marginLeft: 6 }}>regulated</span>
                            )}
                          </div>
                          <div
                            style={{
                              padding: "10px 14px",
                              fontSize: 13,
                              fontWeight: 700,
                              color: overEPA ? "#f59e0b" : "#cbd5e1",
                              textAlign: "center",
                              borderBottom: idx < arr.length - 1 ? "1px solid #0f2336" : "none",
                            }}
                          >
                            {level.toFixed(1)}
                          </div>
                          <div
                            style={{
                              padding: "10px 14px",
                              fontSize: 13,
                              textAlign: "center",
                              borderBottom: idx < arr.length - 1 ? "1px solid #0f2336" : "none",
                              color:
                                EPA_MCL[name] !== undefined ? (overEPA ? "#ef4444" : "#22d3ee") : "#a8b4c4",
                            }}
                          >
                            {EPA_MCL[name] !== undefined
                              ? `${EPA_MCL[name]} ppt`
                              : "—"}
                          </div>
                          <div
                            style={{
                              padding: "10px 14px",
                              fontSize: 13,
                              textAlign: "center",
                              borderBottom: idx < arr.length - 1 ? "1px solid #0f2336" : "none",
                              color: "#a8b4c4",
                            }}
                          >
                            Not a compliance finding
                          </div>
                          <div
                            style={{
                              padding: "10px 14px",
                              fontSize: 13,
                              fontWeight: 700,
                              textAlign: "center",
                              color: statusColor,
                              borderBottom: idx < arr.length - 1 ? "1px solid #0f2336" : "none",
                            }}
                          >
                            {status}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
              <p style={{ fontSize: 13, color: "#a8b4c4", margin: "12px 0 0", lineHeight: 1.6 }}>
                Source: EPA UCMR5 · ppt = parts per trillion · MCL = enforceable limit for regulated PFAS
              </p>
            </>
          )}
        </div>

        <UtilityCcrSection
          utilityName={u.name}
          isClaimed={u.isClaimed === true}
          ccr={u.ccr}
          officialCcr={verifiedUtilityCcr(params.slug)}
        />

        {PLACE_TESTING_GUIDES[params.slug] ? (
          <>
            <HowToTestYourWater guide={PLACE_TESTING_GUIDES[params.slug]} />
            <PageFaq
              faqs={PLACE_TESTING_GUIDES[params.slug].faqs}
              pageUrl={`https://watercheckup.com/utilities/${params.state.toLowerCase()}/${params.slug}`}
            />
          </>
        ) : null}

        {/* Violations */}
        <div style={{ marginBottom: 72 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "#0891b2",
              letterSpacing: 2,
              marginBottom: 14,
              paddingBottom: 10,
              borderBottom: "1px solid #0f2336",
            }}
          >
            VIOLATIONS HISTORY (FEDERAL SNAPSHOT)
          </div>
          <div style={{ padding: "18px 20px", background: "#0d2240", border: "1px solid #1a3a5c", borderRadius: 12 }}>
            <p style={{ fontSize: 14, color: "#e2e8f0", lineHeight: 1.75, margin: "0 0 14px" }}>
              EPA’s national SDWA quarterly files associate{" "}
              <strong style={{ color: "#f1f5f9" }}>{vc}</strong> violation-related record
              {vc === 1 ? "" : "s"} with this system in the same reporting quarter as the public water system snapshot used on WaterCheckup.
              This is not a complete historical docket — see ECHO and SDWIS for full compliance context.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <a
                href={echoUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "12px 16px",
                  background: "#071828",
                  border: "1px solid #1a3a5c",
                  borderRadius: 10,
                  textDecoration: "none",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#22d3ee",
                }}
              >
                EPA ECHO facility report →
              </a>
              <a
                href={sdwisPublicReportUrl(u.pwsid)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "12px 16px",
                  background: "#071828",
                  border: "1px solid #1a3a5c",
                  borderRadius: 10,
                  textDecoration: "none",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#cbd5e1",
                }}
              >
                SDWIS federal reports (PWS search) →
              </a>
            </div>
          </div>
        </div>

        {/* Inline email */}
        <div
          style={{
            marginBottom: 24,
            padding: "14px 18px",
            background: "rgba(8,145,178,0.07)",
            border: "1px solid rgba(8,145,178,0.25)",
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 13, color: "#cbd5e1", flexShrink: 0 }}>
            Get the general weekly water treatment newsletter:
          </span>
          <EmailCapture
            cityName={u.name}
            slug={pickSlug}
            inline
            utilityScope={{
              utilityName: u.name,
              stateParam: params.state.toLowerCase(),
              utilitySlug: params.slug,
              pwsid: u.pwsid,
            }}
          />
        </div>

        {/* Filters */}
        <div style={{ marginBottom: 8 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "#0891b2",
              letterSpacing: 2,
              marginBottom: 6,
              paddingBottom: 10,
              borderBottom: "1px solid #0f2336",
            }}
          >
            WHAT TO DO ABOUT IT
          </div>
          <p style={{ fontSize: 14, color: "#cbd5e1", margin: "0 0 22px", lineHeight: 1.6 }}>
            Based on {u.name}&apos;s monitoring and violation profile, here are vetted filtration options — same picks framework
            as our city reports.
          </p>
        </div>

        <TopPickBox picks={picks} label={pickLabel} cityName={u.name} citySlug={pickSlug} whyText={whyText} />

        {/* State link */}
        <div style={{ marginBottom: 64, textAlign: "center" }}>
          <Link
            prefetch
            href={`/utilities/${params.state.toLowerCase()}`}
            style={{ fontSize: 15, fontWeight: 700, color: "#0891b2", textDecoration: "none" }}
          >
            See all public water systems in {stLabel} →
          </Link>
        </div>

        <EmailCapture
          cityName={u.name}
          slug={pickSlug}
          utilityScope={{
            utilityName: u.name,
            stateParam: params.state.toLowerCase(),
            utilitySlug: params.slug,
            pwsid: u.pwsid,
          }}
        />

        <UtilityOperatorCcrCta variant="public water system-footer" utilityName={u.name} />

        <div
          style={{
            background: "linear-gradient(135deg, #071828, #040d14)",
            border: "1px solid #0f2d40",
            borderRadius: 16,
            padding: "28px 24px",
            textAlign: "center",
            marginTop: 12,
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 800, color: "#f1f5f9", marginBottom: 8 }}>Check your ZIP code</div>
          <p style={{ fontSize: 14, color: "#cbd5e1", marginBottom: 18, lineHeight: 1.6 }}>
            PWS-wide data may differ from the system serving your home. Enter your ZIP on the homepage for a tailored EPA
            report.
          </p>
          <Link
            prefetch
            href="/"
            style={{
              display: "inline-block",
              padding: "12px 28px",
              background: "linear-gradient(135deg,#0891b2,#06b6d4)",
              borderRadius: 10,
              color: "#fff",
              fontSize: 15,
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Fix My Water — Free →
          </Link>
        </div>
      </div>
    </div>
  );
}
