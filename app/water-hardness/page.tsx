import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { SiteHeader } from "@/app/components/SiteHeader";
import { buildCityHardnessTable, buildStateHardnessTable } from "@/lib/water-hardness";
import { USGS_HARDNESS_URL } from "@/lib/certified-labs";
import { AffiliateDisclosure } from "@/components/AffiliateDisclosure";
import { amazonDpUrl, FLECK_5600SXT_ASIN } from "@/lib/amazon-affiliate";
import { KIND_WATER_E3000_URL } from "@/lib/kind-water-links";

import { WaterHardnessClient } from "./WaterHardnessClient";
import { SiteTrustedFilterPicks } from "@/components/SiteTrustedFilterPicks";

const HERO_IMAGE = "/faucetdripping.jpg";
const HERO_ALT = "Dripping faucet showing hard water mineral buildup";

export const metadata: Metadata = {
  title: "Water Hardness by ZIP Code — Free Calculator (2026)",
  description:
    "Check water hardness by ZIP instantly. See if you need a softener, compare grain hardness, and get filter picks. Free, no signup.",
  alternates: { canonical: "https://watercheckup.com/water-hardness" },
  openGraph: {
    title: "Water Hardness by ZIP Code — Free Calculator (2026)",
    description:
      "Check water hardness by ZIP instantly. See if you need a softener, compare grain hardness, and get filter picks. Free, no signup.",
  },
};

// export const revalidate = 86400;

const sectionTitle: CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: "#0891b2",
  letterSpacing: 2,
  marginBottom: 14,
  paddingBottom: 10,
  borderBottom: "1px solid #0f2336",
};

const pStyle: CSSProperties = { fontSize: 15, color: "#cbd5e1", lineHeight: 1.75, margin: "0 0 14px" };

const AMAZON_SOFTENER = amazonDpUrl(FLECK_5600SXT_ASIN);
const KIND_WATER_CONDITIONER = KIND_WATER_E3000_URL;
const AMAZON_UNDER_SINK = 'https://www.amazon.com/dp/B076S1W5QY?tag=watercheckup-20';

export default function WaterHardnessPage() {
  const stateRows = buildStateHardnessTable();
  const cityRows = buildCityHardnessTable();

  return (
    <div style={{ minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        .wh-hero {
          position: relative;
          width: 100%;
          height: 250px;
          overflow: hidden;
        }
        @media (min-width: 768px) {
          .wh-hero {
            height: 350px;
          }
        }
        .wh-problems-section {
          overflow: hidden;
        }
        .wh-problems-accent {
          display: block;
          width: 100%;
          max-width: 400px;
          height: auto;
          border-radius: 12px;
          margin: 0 0 16px;
          object-fit: cover;
        }
        @media (min-width: 768px) {
          .wh-problems-accent {
            float: right;
            width: 400px;
            max-width: 400px;
            margin: 0 0 16px 24px;
          }
        }
      `}</style>

      <SiteHeader variant="inner" showCta ctaLabel="Find the right filter →" ctaHref="/quiz" />

      <section className="wh-hero" aria-label="Water hardness calculator">
        <Image
          src={HERO_IMAGE}
          alt={HERO_ALT}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
          }}
          aria-hidden
        />
        <div
          style={{
            position: "relative",
            zIndex: 1,
            height: "100%",
            maxWidth: 760,
            margin: "0 auto",
            padding: "0 24px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <h1
            style={{
              fontSize: "clamp(26px, 5vw, 36px)",
              fontWeight: 900,
              color: "#f1f5f9",
              lineHeight: 1.15,
              margin: "0 0 12px",
              textShadow: "0 2px 12px rgba(0,0,0,0.4)",
            }}
          >
            Water Hardness Calculator
          </h1>
          <p
            style={{
              fontSize: "clamp(15px, 2.5vw, 18px)",
              color: "#e2e8f0",
              lineHeight: 1.55,
              margin: 0,
              maxWidth: 520,
              textShadow: "0 1px 8px rgba(0,0,0,0.35)",
            }}
          >
            Check your water hardness by ZIP code or enter your own reading
          </p>
        </div>
      </section>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "40px 24px 80px" }}>
        <nav style={{ fontSize: 13, color: "#a8b4c4", marginBottom: 20 }}>
          <Link href="/" style={{ color: "#a8b4c4", textDecoration: "none" }}>
            Home
          </Link>
          <span style={{ margin: "0 6px" }}>›</span>
          <span style={{ color: "#cbd5e1" }}>Water hardness</span>
        </nav>

        <div style={{ fontSize: 13, fontWeight: 700, color: "#0891b2", letterSpacing: 2, marginBottom: 24 }}>
          TOOLS · HOME &amp; APPLIANCES
        </div>

        <Suspense
          fallback={
            <div style={{ padding: 24, color: "#a8b4c4", fontSize: 14 }}>Loading calculator…</div>
          }
        >
          <WaterHardnessClient />
        </Suspense>

        <AffiliateDisclosure />

        <h2 style={{ ...sectionTitle, marginTop: 44 }}>What does water hardness mean?</h2>
        <p style={pStyle}>
          “Hard” water contains higher levels of dissolved calcium and magnesium, picked up as rainwater percolates through
          rock and soil. Those minerals are not typically a drinking-water health concern—in fact, they contribute to daily
          nutrient intake—but they change how water behaves in your home. Hard water leaves mineral scale when it is heated or
          evaporates, which coats electric elements, lowers heat transfer in tank water heaters, and narrows pipes over many
          years. Soft water has fewer of those ions, so it rinses cleaner and feels slicker on skin, but it can taste flat or
          slightly salty after traditional ion-exchange softening because sodium replaces the hardness minerals. Most public water systems
          report hardness as milligrams per liter (mg/L) of calcium carbonate equivalent—the same numeric value as parts per
          million (ppm) for practical purposes. You will also see grains per gallon (gpg) on some softener packaging; we convert
          both on this page so you can compare your test strip, lab report, or Consumer Confidence Report to common treatment
          thresholds.
        </p>

        <div className="wh-problems-section" style={{ marginTop: 36 }}>
          <Image
            src={HERO_IMAGE}
            alt={HERO_ALT}
            width={400}
            height={267}
            className="wh-problems-accent"
            style={{ objectFit: "cover" }}
          />
          <h2 style={{ ...sectionTitle, marginTop: 0 }}>Hard water problems</h2>
          <ul style={{ fontSize: 15, color: "#cbd5e1", lineHeight: 1.8, margin: "0 0 22px", paddingLeft: 22 }}>
            <li style={{ marginBottom: 8 }}>Scale buildup on pipes, faucets, and heating elements in appliances</li>
            <li style={{ marginBottom: 8 }}>Soap and detergent that refuses to lather—film on tubs and sinks</li>
            <li style={{ marginBottom: 8 }}>Dry skin and dull hair after showering</li>
            <li style={{ marginBottom: 8 }}>Spots on dishes and glassware after drying</li>
            <li style={{ marginBottom: 8 }}>
              Reduced water heater efficiency — scale insulation on elements can waste substantial energy (often quoted up to
              ~30% in severe cases)
            </li>
          </ul>
        </div>

        <h2 style={{ ...sectionTitle, marginTop: 36 }}>Soft water problems</h2>
        <ul style={{ fontSize: 15, color: "#cbd5e1", lineHeight: 1.8, margin: "0 0 22px", paddingLeft: 22 }}>
          <li style={{ marginBottom: 8 }}>Salty or flat taste if you drink straight from a salt-based softener</li>
          <li style={{ marginBottom: 8 }}>A slippery, “not fully rinsed” feeling in the shower for some people</li>
          <li style={{ marginBottom: 8 }}>
            Aggressiveness toward legacy lead or copper plumbing if water is very low in minerals and pH is not controlled —
            often managed by public water systems; worth monitoring after installing aggressive treatment
          </li>
        </ul>

        <h2 style={{ ...sectionTitle, marginTop: 36 }}>What&apos;s the ideal water hardness?</h2>
        <p style={pStyle}>
          There is no single “perfect” number for every person, but many homeowners consider{" "}
          <strong style={{ color: "#e2e8f0" }}>about 60–120 ppm (3.5–7 gpg)</strong> a comfortable middle ground: enough
          mineral to taste familiar, not so much that scale and soap waste dominate. The{" "}
          <a href={USGS_HARDNESS_URL} target="_blank" rel="noopener noreferrer" style={{ color: "#67e8f9", fontWeight: 700 }}>
            U.S. Geological Survey Water Science School
          </a>{" "}
          classifies 0–60 mg/L as soft, 61–120 as moderately hard, 121–180 as hard, and more than 180 as very hard (as
          calcium carbonate). The calculator on this page uses those same bands. USGS also publishes a 1975 national
          stream-hardness map and says it is for national and regional interpretation — not local or household decisions.
          We do not turn that map into state averages. If your public water system lands in the moderate band, focus on
          hot-water appliances first; if you are very hard, whole-home softening plus a drinking-water path (often reverse
          osmosis) is a common professional recommendation.
        </p>

        <h2 style={{ ...sectionTitle, marginTop: 36 }}>How to test your water hardness</h2>
        <p style={pStyle}>
          <strong style={{ color: "#e2e8f0" }}>Dip-and-read test strips</strong> are inexpensive, take seconds, and work well
          for bracketing your hardness (soft / medium / hard). Accuracy is typically ±one band, so use them to decide whether
          more investigation is warranted — not to fine-tune industrial softeners.{" "}
          <strong style={{ color: "#e2e8f0" }}>Handheld TDS meters</strong> measure total dissolved solids, not hardness
          alone; high TDS often correlates with hard groundwater but can also reflect sodium, sulfate, or other ions — pair TDS
          with a hardness-specific test if you are choosing softener size.{" "}
          <strong style={{ color: "#e2e8f0" }}>Certified lab testing</strong> (mail-in kits) gives the most defensible numbers
          for mortgages, disputes, or sizing expensive equipment; request calcium, magnesium (or total hardness as CaCO₃), and
          alkalinity if you are modeling scale risk.
        </p>

        <h2 style={{ ...sectionTitle, marginTop: 36 }} id="hard-water-solutions">
          Hard water solutions (general guide)
        </h2>
        <p style={pStyle}>
          Match treatment to severity. The calculator above highlights one affiliate starting point based on your reading; the
          three categories below cover the same ground with affiliate product links (Amazon tag <code>watercheckup-20</code>, or Kind Water for salt-free conditioning).
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 56 }}>
          <div style={{ padding: "16px 18px", background: "#0d2240", border: "1px solid #ef444440", borderRadius: 12 }}>
            <div style={{ fontWeight: 800, color: "#f87171", marginBottom: 6 }}>Very hard water</div>
            <p style={{ ...pStyle, marginBottom: 10 }}>
              Prioritize a whole-home <strong style={{ color: "#e2e8f0" }}>ion-exchange water softener</strong> sized to
              your grains-per-day load.
            </p>
            <a href={AMAZON_SOFTENER} target="_blank" rel="noopener noreferrer" style={{ color: "#67e8f9", fontWeight: 700 }}>
              View a whole-home water softener on Amazon →
            </a>
          </div>
          <div style={{ padding: "16px 18px", background: "#0d2240", border: "1px solid #f59e0b44", borderRadius: 12 }}>
            <div style={{ fontWeight: 800, color: "#fbbf24", marginBottom: 6 }}>Hard water</div>
            <p style={{ ...pStyle, marginBottom: 10 }}>
              Consider <strong style={{ color: "#e2e8f0" }}>scale-prevention cartridges, template-assisted crystallization,
              or hybrid conditioners</strong> before jumping to salt if your hardness is borderline.
            </p>
            <a href={KIND_WATER_CONDITIONER} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "#67e8f9", fontWeight: 700 }}>
              View a salt-free conditioner at Kind Water →
            </a>
          </div>
          <div style={{ padding: "16px 18px", background: "#0d2240", border: "1px solid #22d3ee33", borderRadius: 12 }}>
            <div style={{ fontWeight: 800, color: "#67e8f9", marginBottom: 6 }}>Soft to moderately hard</div>
            <p style={{ ...pStyle, marginBottom: 10 }}>
              You may need <strong style={{ color: "#e2e8f0" }}>no softener at all</strong>; a simple NSF-certified carbon or
              multistage filter can polish taste and chlorine.
            </p>
            <a href={AMAZON_UNDER_SINK} target="_blank" rel="noopener noreferrer" style={{ color: "#67e8f9", fontWeight: 700 }}>
              View a certified under-sink filter on Amazon →
            </a>
          </div>
        </div>

        <h2 style={{ ...sectionTitle, marginTop: 44 }}>Hardness by U.S. state (our city sample)</h2>
        <p style={{ ...pStyle, marginBottom: 16 }}>
          Averages use WaterCheckup city guides that already store a Consumer Confidence Report hardness value (mg/L as
          CaCO₃). That is not UCMR5 — UCMR5 does not include hardness. States with no matching city in this sample show
          “No record found”. Sorted hardest → softest. Page updated Dec 2026.
        </p>
        <div style={{ overflowX: "auto", borderRadius: 12, border: "1px solid #1a3a5c" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#071828", textAlign: "left" }}>
                {["State", "Avg hardness (ppm)", "Classification", "Cities tested"].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "12px 14px",
                      color: "#cbd5e1",
                      fontWeight: 800,
                      fontSize: 13,
                      letterSpacing: 1,
                      borderBottom: "1px solid #1a3a5c",
                    }}
                  >
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stateRows.map((r) => (
                <tr key={r.abbr} style={{ borderBottom: "1px solid #0f2336" }}>
                  <td style={{ padding: "11px 14px" }}>
                    {r.hasStateHub ? (
                      <Link prefetch href={`/water/state/${r.stateSlug}`} style={{ color: "#f1f5f9", fontWeight: 700, textDecoration: "none" }}>
                        {r.stateName}
                      </Link>
                    ) : (
                      <span style={{ color: "#f1f5f9", fontWeight: 700 }}>{r.stateName}</span>
                    )}
                  </td>
                  <td style={{ padding: "11px 14px", color: "#cbd5e1" }}>
                    {r.avgPpm != null ? r.avgPpm : "No record found"}
                  </td>
                  <td style={{ padding: "11px 14px", color: "#cbd5e1" }}>{r.classification}</td>
                  <td style={{ padding: "11px 14px", color: "#a8b4c4" }}>{r.citiesTested}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 style={{ ...sectionTitle, marginTop: 44 }}>City CCR hardness values</h2>
        <p style={{ ...pStyle, marginBottom: 16 }}>
          Each row is a hardness number already stored on a city water-profile, with the CCR label from that profile. If
          a city is missing, there is no record here — we do not fill a regional average.
        </p>
        <div style={{ overflowX: "auto", borderRadius: 12, border: "1px solid #1a3a5c" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#071828", textAlign: "left" }}>
                {["City", "State", "Hardness (ppm)", "Class", "Source"].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "12px 14px",
                      color: "#cbd5e1",
                      fontWeight: 800,
                      fontSize: 13,
                      letterSpacing: 1,
                      borderBottom: "1px solid #1a3a5c",
                    }}
                  >
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cityRows.map((r) => (
                <tr key={r.slug} style={{ borderBottom: "1px solid #0f2336" }}>
                  <td style={{ padding: "11px 14px" }}>
                    <Link prefetch href={`/water/${r.slug}`} style={{ color: "#f1f5f9", fontWeight: 700, textDecoration: "none" }}>
                      {r.name}
                    </Link>
                  </td>
                  <td style={{ padding: "11px 14px", color: "#cbd5e1" }}>{r.state}</td>
                  <td style={{ padding: "11px 14px", color: "#cbd5e1" }}>{r.ppm}</td>
                  <td style={{ padding: "11px 14px", color: "#cbd5e1" }}>{r.classification}</td>
                  <td style={{ padding: "11px 14px", color: "#a8b4c4" }}>{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p style={{ ...pStyle, marginTop: 28, fontSize: 14 }}>
          Back to{" "}
          <Link prefetch href="/water" style={{ color: "#67e8f9" }}>
            city water reports
          </Link>{" "}
          or{" "}
          <Link prefetch href="/" style={{ color: "#67e8f9" }}>
            check your ZIP
          </Link>
          .
        </p>

        <SiteTrustedFilterPicks />
      </div>
    </div>
  );
}
