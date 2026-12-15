# Data sources audit — December 2026

**For:** Joe Letorney, WaterCheckup  
**Date:** December 12, 2026  
**TV interview:** Monday, December 14, 2026  
**Scope:** Read-only. No site code or data was changed. This file is the only deliverable.

This audit looked at every dataset the live site uses: files under `data/` and `lib/`, build scripts, GitHub Actions, API routes, and anything fetched when someone looks up a ZIP. It also checked affiliate links, product-certification wording, prices, and copied images.

---

## One-page summary

The site’s **grades and contaminant tables for most large systems are not “EPA-only.”** They are a mix of EPA public records and a **scraped copy of EWG’s Tap Water Atlas**.

On May 17, 2026 a build script was added that downloads EWG system pages (`ewg.org/tapwater/system.php`), parses the HTML, and stores the results in `data/pwsid-ccr-contaminants.json`. That file was last generated **June 3, 2026**. It holds **416 public water systems** and **11,050 contaminant rows** labeled inside the file as “EWG Tap Water Atlas utility average (2021–2023).” Those rows are the main chemistry shown on city reports and ZIP reports when EPA live samples are thin (which they usually are). They also feed the **70% “what’s in the water” part of the letter grade**.

EWG’s terms forbid this. Their Legal Disclaimer (updated May 2018) says the Tap Water Database is **personal, non-commercial use only**, and you may not copy, republish, or create derivative works from a substantial part of it without **prior written permission**. EWG’s reprint page reviews Tap Water Database requests case by case, for educational/noncommercial use. WaterCheckup is a commercial affiliate site. There is no permission on file in this repo.

On the public site those EWG numbers are **not labeled EWG**. The code overwrites the source as **“Latest utility report”** and, on ZIP reports, as **“Public water system CCR.”** The methodology page tells readers EWG is used only as a secondary health-guideline comparison. That is not what the code does.

The **EPA side of the site is real and generally public domain** (ECHO/SDWIS catalog, UCMR5 PFAS, Lead and Copper Rule samples, live Envirofacts lookups). That is the defensible story for television — if EWG-derived tables and grades are taken down or clearly labeled and permission is sought.

The second surprise a reporter can find in five minutes: **the same utility can show different violation numbers on different pages.** Creve Coeur, IL is the example you already have (utility page **55**, ZIP `61610` **1**). That pattern is **systemic**, not a one-off. Of 143 city-guide systems, **138** have a different packaged EPA count on the utility catalog than on the city overlay. Peoria, AZ is 2,461 vs 132. Louisville Water is 660 vs 1. Three different EPA pulls are in use, they count different things, and ZIP reports only fetch the first 50 live rows and then show **open** ones.

Other issues that could come up on air: the methodology page claims a **lead-service-line inventory** the site does not actually load; ZIP reports can mix in **USGS river-monitor hardness** as if it were tap water; a few product certification lines are still looser than NSF/IAPMO/WQA listings; **emails** quote dollar prices (the public product cards generally say “Check current price”). Affiliate tags that were checked look correct (Amazon `watercheckup-20`, Waterdrop `ref=anbyjkqb`, Awin publisher `2847509` with the expected merchant IDs; Clearly Filtered Amazon-only).

**Before Monday:** do not say “all our numbers come from EPA.” Do say the ZIP tool and PFAS figures come from EPA public databases, that grades are WaterCheckup’s own index, and that a third-party chemistry file is being reviewed. The clean long-term path is EPA Six-Year Review occurrence data, UCMR5 (already in the app for 413 of the 416 systems), utilities’ own Consumer Confidence Reports, and state drinking-water databases — not EWG.

---

## Ranked findings

### High — legal or reputational

**H1. EWG Tap Water Atlas was scraped and is still live in grades and tables.**  
416 systems, 11,050 rows, generated 2026-06-03, never refreshed by the weekly EPA job. Script: `scripts/build-pwsid-ccr-contaminants.ts`. Parser: `lib/ewg-tapwater-parse.ts`. Introduced in commit `a655dcf` (May 17, 2026), “Add PWSID CCR JSON bundle and EWG build script for nationwide fill,” co-authored with Cursor; no GitHub PR number found. The script waits 2 seconds between requests and sends User-Agent `WaterCheckupBuild/1.0 (+https://watercheckup.com; data-ingest)`. A delay does not make the copy allowed.

**Terms (cite these):**

- [EWG Legal Disclaimer](https://www.ewg.org/legal-disclaimer) (updated May 2018): *“EWG’s web, database, e-mail, and mobile application properties are provided solely for your personal, non-commercial use.”* And: *“You may not develop or derive for commercial sale, or any other use, any data in machine-readable or other form that incorporates or uses any substantial part of EWG’s web, database… unless you obtain prior written permission from EWG.”* And: *“you may not modify, copy, reproduce, republish, upload, post, transmit, translate, sell, create derivative works, exploit, or distribute in any manner or medium any material from EWG’s web, database…”*
- [EWG Tap Water Database methodology](https://www.ewg.org/tapwater/methodology.php): same personal, non-commercial limit.
- [Reprint permission](https://www.ewg.org/reprint-permission-information): Tap Water Database requests are case-by-case, educational/noncommercial, must be confirmed **in writing**. Form: [Tap Water Database Data Request Form](https://www.ewg.org/sites/default/files/u352/ewg_tapwaterdata_requestform%20.pdf) (email `TWDrequests@ewg.org` / `permissionrequests@ewg.org`). Direct links to EWG pages are allowed without permission; copying the database is not.

WaterCheckup earns affiliate commissions. That is commercial use. The stored JSON is exactly the “machine-readable” copy EWG forbids.

**H2. The public site hides that the chemistry is EWG.**  
`lib/pwsid-ccr-contaminants.ts` maps each stored row to `source: 'Latest utility report'`. ZIP reports then add the dataset name **“Public water system CCR”** when those rows are merged in (`lib/server-water-report.ts`). City tables are built from the same file (`lib/city-contaminant-display.ts`). A utility or reporter comparing a city page to the real CCR, or to EWG, will see EWG’s 2021–2023 averages presented as if they were the utility’s current report.

**H3. Methodology and the “vs EWG” page understate the dependency.**  
`/methodology` lists EWG as **Source 6 — health guidelines**, a labeled secondary comparison. `/watercheckup-vs-ewg` (PR **#86**, Dec 10, 2026) says primary figures are EPA records and that EWG guidelines appear only as a secondary comparison. In code, EWG **levels** drive Factor A of the grade (up to 30 of 100 points) and fill the contaminant list whenever EPA samples are fewer than eight measured analytes. FAQ copy that “WaterCheckup does not use EWG numbers” is not accurate.

**H4. Hard-coded EWG health-guideline numbers are a second copy of EWG IP.**  
`EXTRA_EWG_GUIDELINES` in `lib/water-contaminants.ts` and a larger table in `lib/server-water-report.ts` (arsenic 0.004 ppb, TTHM 0.15 ppb, PFOA 0.001 ppt, chromium-6 0.02 ppb, and others). Those numbers are displayed as “X times over EWG health guideline.” Even if the 416-system scrape were deleted, this table is still EWG’s published guidelines, used commercially. Asking EWG for permission, or switching the comparison to EPA MCLG / health advisories only, is the safe path.

**H5. City-page copy cites EWG as if it were a monitoring source.**  
`app/water/[city]/cities-data.ts` has 15 EWG mentions (Philadelphia, Atlanta, Minneapolis, Baltimore, Kansas City, New Orleans, Little Rock, Montgomery, and others). Example pattern: “EWG detected multiple PFAS…” or “EWG flagged … above health guidelines.” That is both a sourcing problem and a **violation-wording** problem: EWG exceedances of *EWG guidelines* are not EPA violations.

**H6. Methodology claims a lead-service-line inventory the site does not have.**  
`/methodology` Source 4: “As of October 2024, all US public water systems are required… We pull this data where available.” `lib/lsl-inventory.ts` returns **“Not reported” for every system** and states that no inventory file is in the repo. Editorial lines such as Chicago’s “400,000 lead service lines” are not used as counts — good — but the methodology page still claims a dataset that is not loaded. A reporter who reads methodology then clicks a city page will notice.

### Medium — accuracy

**M1. Violation counts do not match across pages. This is systemic.**  
Creve Coeur, IL (`IL1790100`, ZIP `61610`):

| Surface | Number | What it actually is |
| --- | --- | --- |
| `/utilities/il/creve-coeur` | **55** “violation record(s) in the latest EPA SDWA quarterly snapshot” | Count of rows in EPA’s `SDWA_VIOLATIONS_ENFORCEMENT.csv` (violations **and** enforcement rows) from the May 16, 2026 ECHO ZIP |
| `/results/61610` | **1** open violation | Live Envirofacts `VIOLATION` table, **first 50 rows only**, then filtered to status Open / Unaddressed |

Creve Coeur is not in the 143-system city overlay, so the ZIP page never sees the overlay total.

Across **143** city-guide systems, **138** have a different number in `data/utilities.json` than in `data/epa-violation-counts.json`. Largest gaps include Peoria AZ (2,461 vs 132), Tucson (2,267 vs 164), Mesa (1,740 vs 100), Louisville Water (660 vs 1), Madison WI (328 vs 4). Another cloud agent is fixing Creve Coeur on its own branch; the same three-way split will remain for thousands of systems until the site picks **one** EPA definition and uses it everywhere.

The three definitions:

1. **Utility catalog** (`data/utilities.json`, as of 2026-05-16): every row in the quarterly enforcement CSV. Methodology says grades never count enforcement rows. Utility pages still do.
2. **City overlay** (`data/epa-violation-counts.json`, as of 2026-12-11): Envirofacts lifetime `VIOLATION` row count for ~143 city PWSIDs. Used for city grades, `/worst-violations`, and some ZIP summary sentences.
3. **Live ZIP report**: Envirofacts `VIOLATION/PWSID/{id}/rows/1:50` (cap of 50), then **open** count on the results page. Grades on ZIP pages that match a city guide ignore the live list and use the overlay instead (`computeZipWaterScore`).

**M2. Packaged EPA snapshots are not all the same age.**  
Utilities catalog and packaged LCR: **May 16, 2026**. UCMR5 snapshot label: **August 2026** (collection through June 17, 2026). City overlays: **December 11, 2026**. ZIP map: **May 16, 2026**, not auto-refreshed. EWG chemistry: **June 3, 2026**, not in the weekly job. A “data as of” line on a page can be true for one file and stale for another.

**M3. ZIP reports can show USGS river hardness as if it were tap water.**  
`lib/server-water-report.ts` calls USGS NWIS for statewide **surface-water** sites (`siteType=ST`) and may add Hardness and TDS rows sourced “USGS NWIS regional surface water sample.” USGS data is public domain. Using a river monitor as a stand-in for treated tap water is not. Hardness on city pages more often comes from hand-entered `waterProfile` values (22 cities), cited as CCRs.

**M4. Packaged LCR lead is coarse and known to disagree with current CCRs.**  
`lib/lcr-data.json` stores lead in 0.01 mg/L steps (**10 ppb**). Code already skips those coarse rows when they would create false “action level exceeded” warnings (comment cites Beverly Hills 20 ppb vs EPA 0–0.6). Overlays cover **142** city systems (141 Envirofacts, 1 CCR). The rest of the country has either a low packaged value, an overlay, or nothing.

**M5. UCMR5 “violations” in copy are not SDWA violations.**  
UCMR5 is unregulated monitoring. The site compares peaks to EPA’s **2024 PFAS limits** and sometimes says “historical compound peaks above April 2024 comparison benchmarks” (good) and sometimes “PFAS above EPA MCL” on utility issue lists (easy to misread as a current legal violation). The 2024 PFAS MCLs are not yet the compliance framework for those 2023–2025 samples.

**M6. ZIP → utility map has no remaining build script.**  
`lib/zip-lookup.json`: **21,399** ZIPs, committed `dff2f7e` (May 12, 2026), “Add 21k ZIP lookup for national coverage.” Comments say it preferred the **largest nearby supplier**, which assigned some towns the wrong system (Boston/Worcester inherited Raynham Center; several SE Massachusetts towns mapped to Taunton). Hand remaps live in `lib/zip-supplier.ts`; well-only towns in `lib/zip-private-well.ts`. A reporter in a well town or a suburb of a big city can get the neighbor’s grade.

**M7. National/state “average” contaminant lines are averages of the EWG scrape.**  
`lib/contaminant-benchmarks.ts` averages the 416 EWG systems and shows “national average” / “state average” on tables. That is not a US average. It is an average of EWG’s 416 large systems.

**M8. Echo grade-input and UCMR point-average files are tiny.**  
`data/echo-grade-inputs.json`: **143** PWSIDs (city guides), generated Dec 11, 2026 from ECHO Detailed Facility Reports. `data/ucmr5-point-averages.json`: **10** PWSIDs. `data/lcr-sample-history.json`: **9** PWSIDs. Most of the country does not get that extra precision.

**M9. `utilities.json` is 432,803 rows, not “50K+ community systems.”**  
The homepage figure **50K+** matches EPA’s community-system order of magnitude and is fine as marketing. The file includes non-community systems (campgrounds, hotels, prisons). The utilities directory filters to indexable community systems. Do not cite 432,803 as the number of US water systems.

**M10. Some city “facts” are strong claims without a cited EPA record.**  
Examples from `cities-data.ts`: Chicago “over 400,000 lead service lines”; “Only reverse osmosis removes lead to safe levels -- Brita and standard pitchers do not” (NSF/ANSI 53 pitchers can be listed for lead); LA “one of the highest chromium-6 levels of any major US city.” 22 cities have a `waterProfile` (hardness, nitrate, arsenic, etc.) typed in by hand from named CCRs — those citations are the right idea, but they are not mechanically checked against the current PDF.

**M11. Product certification lines that are hard to trace to a listing.**  
Whole-house copy in `lib/whole-house-certifications.ts` is careful (Dec 2026). The shared catalog still has weaker lines:

- **iSpring WGB32B**: catalog `cert: ['NSF/ANSI 42']`; the dedicated cert file says iSpring’s NSF listings are **NSF/ANSI 58 RO**, not this carbon chain.
- **Express Water WH300SCKS**: `cert: ['NSF-certified filters']` with no listing ID; WQA materials-only is the verified piece.
- **AquaBliss SF100**: `cert: ['KDF/GAC Certified']` — not NSF, IAPMO, or WQA.
- **HQUA UV**: blog says NSF/ANSI 55 “not confirmed”; catalog still claims 99.99% pathogen kill.
- **CO-Z distiller**: no NSF listing; product card uses an **Unsplash stock photo**, not the unit.
- **Waterdrop G3P600**: better pages cite IAPMO **WC-14805** (NSF 53 PFOA/PFOS) and **WC-13976** (NSF 58). Catalog still says “NSF/ANSI 42, 58, 372 per the manufacturer.”
- **Clearly Filtered**: NSF 42 and 372 only; broader PFAS/lead figures disclosed as lab tests. Correct, and Amazon-only.

**M12. Amazon image proxy spoofs a Referer.**  
`/api/img` fetches Amazon CDN images with `Referer: https://www.amazon.com/`. That is a TOS/brand-guideline gray area if Amazon looks.

### Low

**L1. Unsplash photos on the homepage, About, city chips, and the CO-Z card.**  
Introduced `163562c` (May 17, 2026). [Unsplash License](https://help.unsplash.com/en/articles/2612315-can-i-use-unsplash-images-for-personal-or-commercial-projects) allows commercial use without permission or required credit. Blog heroes were later switched to first-party photos in `/public`. Fine legally; the distiller stock photo is misleading.

**L2. Product photos hotlinked from brand CDNs** (Waterdrop, Aquasana, Frizzlife, PUR, Epic, iSpring, Express Water, HQUA, Fleck, etc.). Affiliate programs often allow this; a brand could still ask you to stop. `/public/products/zerowater-10-cup.jpg` is first-party/local.

**L3. Public photos** (`girldrinkingwater.jpg`, faucet, well, splash, Joe’s headshot). Code treats blog heroes as first-party. Keep releases on file for any photo of a recognizable person (the girl drinking water).

**L4. Dollar prices.**  
Site rule is no prices on product cards; they say “Check current price.” Internal catalog still stores `$539`-style numbers for sorting. **Emails** (`lib/newsletter-prices.ts`, `lib/newsletter-weekly.ts`) quote live prices Joe saw (“$439, marked down from $539”). Maryland pages quote **state lab fees** (bacteria $41, etc.) from Maryland Department of Health — those are public. Blog posts still have “$150-300” PFAS lab tests and “$0.10 per gallon.” A reporter is more likely to care about emails than about the catalog JSON.

**L5. Affiliate links (checked against the expected tags).**  
Amazon `tag=watercheckup-20` is forced in `lib/amazon-affiliate.ts`. Waterdrop `ref=anbyjkqb`. Awin publisher **2847509**; Tap Score **92253**; FrizzLife **117015**; Kind Water **123784**. Tests fail if `clearlyfiltered.com` appears. No wrong-tag findings in this pass.

**L6. Comparison table** in `lib/site-stats.ts` (“Built by a real water expert” vs “Tech companies”). Competitive copy, not a data source. Easy to look smug on TV.

**L7. Google Analytics** `G-34ZFC3J521`, **Brevo** contacts, **Resend** newsletter, **IndexNow**, **ads.txt** (`pub-7279843802894649`). Normal ops; not water-quality data.

**L8. `data/water-notices.json` and `data/utility-ccr-overlays.json` are empty placeholders.** Boil-water notices are hand-maintained; EPA has no national feed. Grades will not cap for an active boil advisory unless someone types it in.

**L9. ECHO “robotic query” blocks.** The bulk ZIP path exists because the ECHO REST API blocks scripted queries. The ZIP download is the right EPA path. Do not go back to hammering `echodata.epa.gov`.

---

## Inventory of every data source

### 1. EWG Tap Water Atlas (third party — restrictive)

| | |
| --- | --- |
| **What** | Utility-average contaminant levels (2021–2023), plus EWG “legal limit” when the page shows one |
| **Where** | `https://www.ewg.org/tapwater/system.php?pws={PWSID}` |
| **Files** | `data/pwsid-ccr-contaminants.json` (416 systems); `scripts/build-pwsid-ccr-contaminants.ts`; `lib/ewg-tapwater-parse.ts`; `lib/pwsid-ccr-contaminants.ts`; `lib/contaminant-benchmarks.ts`; guideline tables in `lib/water-contaminants.ts` and `lib/server-water-report.ts` |
| **Pages** | City reports (`/water/[city]` tables and grades); ZIP reports (`/results/[zip]`, `/api/water`) when EPA samples &lt; 8 analytes; city filter guides; short answers / FAQs; `/watercheckup-vs-ewg`; `/methodology` Source 6 |
| **License** | **Not public domain.** Personal, non-commercial; no substantial copy or derivative without written permission. URLs above. |
| **Freshness** | Generated **2026-06-03**. Not in the Monday GitHub Action. EWG’s own methodology page (Nov 2026) now describes tests from **2020–2025**. This file is behind EWG and behind current CCRs. |
| **Git** | `a655dcf` (2026-05-17). Guidelines expanded `24e65f0` (2026-05-17). Vs-EWG page PR **#86** (2026-12-10). |
| **Accuracy** | EWG compiles state/CCR data and compares to **EWG** guidelines. Averages can differ from the latest CCR and from EPA SDWIS. Two PWSID aliases copy EWG’s IDs onto EPA IDs (MWRA `MA3218010` → `MA6000000`, Weymouth `MA3229000` → `MA4336000`). 413 of 416 EWG systems also exist in UCMR5; missing: `GA0210001`, `MA3218010`, `MA6000000`. |

### 2. EPA ECHO / SDWIS bulk catalog (US government — public domain)

| | |
| --- | --- |
| **What** | Public water system name, PWSID, population, source water, cities served, violation-row counts |
| **Where** | `https://echo.epa.gov/files/echodownloads/SDWA_latest_downloads.zip` (default). Alternate: ECHO REST `echodata.epa.gov` (blocked as “robotic” if overused). |
| **Files** | `data/utilities.json` (432,803 records, generated 2026-05-16); `scripts/fetch-utilities.ts`; `scripts/epa-refresh/sdwa-zip.ts`; `lib/utilities-data.ts` |
| **Pages** | `/utilities`, `/utilities/[state]/[slug]`, state lists, search, sitemap of large systems |
| **License** | [EPA Standard Open Data License](https://edg.epa.gov/epa_data_license.html) / [17 U.S.C. § 105](https://www.usa.gov/publicdomain/label/1.0/): EPA-produced data is public domain. [EPA disclaimers](https://www.epa.gov/web-policies-and-procedures/epa-disclaimers): no warranty of accuracy. [SDWIS download summary](https://echo.epa.gov/tools/data-downloads/sdwis-download-summary). |
| **Freshness** | Quarterly EPA ZIP. Last packaged **2026-05-16**. Weekly Action (`chore/epa-data-refresh`, PR **#94**, Dec 11, 2026) re-pulls and opens a review PR; Joe must merge. |
| **Git** | `a7ac526` (2026-05-16). |
| **Accuracy** | Violation field on the ZIP path **counts every `SDWA_VIOLATIONS_ENFORCEMENT` row**, including enforcement, for that quarter snapshot. Not “open violations now.” |

### 3. EPA UCMR5 occurrence (public domain)

| | |
| --- | --- |
| **What** | Fifth Unregulated Contaminant Monitoring Rule: 29 PFAS + lithium, 2023–2025 sampling |
| **Where** | `https://www.epa.gov/system/files/other-files/2023-08/ucmr5-occurrence-data.zip` — [EPA UCMR](https://www.epa.gov/dwucmr) |
| **Files** | `lib/ucmr5.json` (**10,313** systems); `scripts/build-ucmr5.py`; `scripts/refresh-ucmr5.ts`; `data/ucmr5-point-averages.json` (10 systems); `lib/ucmr5-city-pfas.ts`; `lib/pfas-monitoring.ts` |
| **Pages** | ZIP and city PFAS tables, `/state-of-tap-water-2026`, rankings, contaminant hubs, utility pages |
| **License** | Public domain (EPA). |
| **Freshness** | Packaged as-of **2026-08-01**, collection through **2026-06-17**. Weekly Action can refresh. |
| **Git** | File present from `7b81915` (2026-03-22). Denominator correction PR **#68** (2026-12-02). |
| **Accuracy** | Historical peaks, not a tap test. “Over MCL” is a comparison to 2024 limits, not a compliance finding. Lithium is UCMR5, not hardness. |

### 4. EPA Lead and Copper Rule samples (public domain)

| | |
| --- | --- |
| **What** | 90th-percentile lead and copper at high-risk taps |
| **Where** | Same ECHO ZIP, `SDWA_LCR_SAMPLES`; live Envirofacts `LCR_SAMPLE_RESULT` |
| **Files** | `lib/lcr-data.json` (~89,625 rows, May 16, 2026); `data/lcr-lead-overlays.json` (142 city systems, Dec 11); `data/lcr-sample-history.json` (9 systems); `scripts/refresh-lcr.ts`; `lib/lcr-lead.ts` |
| **Pages** | City and ZIP lead rows; State of Tap Water 2026 lead stats |
| **License** | Public domain (EPA). |
| **Freshness** | Packaged LCR with the May ZIP; city overlays weekly. |
| **Git** | `860a7b1` (2026-05-13). Overlays / journalist lead fixes PR **#65** (2026-12-01) and **#93** (2026-12-11). |
| **Accuracy** | Packaged file is 10 ppb resolution and can disagree with the current CCR (code comments: Sacramento, Boston). 90th percentile is not your kitchen tap. |

### 5. EPA Envirofacts live API (public domain)

| | |
| --- | --- |
| **What** | Live violations, LCR samples, SDWA samples, facility info, ZIP → system |
| **Where** | `https://data.epa.gov/efservice/...` |
| **Files** | `lib/server-water-report.ts` (`/api/water`); `app/api/cron/epa-cache-refresh/route.ts`; `scripts/refresh-envirofacts-overlays.ts`; `data/epa-violation-counts.json` |
| **Pages** | Every ZIP report; city overlays; weekly cache warm of top ZIPs |
| **License** | Public domain (EPA). Identify as WaterCheckup in the User-Agent (the site does). |
| **Freshness** | Successful ZIP lookups cached ~**7 days**; last-good kept ~**21 days**. Vercel cron Mondays 16:00 UTC. Overlay file Dec 11, 2026, **143** PWSIDs, paced at ~600 ms. |
| **Accuracy** | Live violation pull is **`rows/1:50`**. Open-status filter. Circuit breaker after repeated EPA failures. This is the “1” in the Creve Coeur ZIP page. |

### 6. EPA ECHO facility / DFR (public domain)

| | |
| --- | --- |
| **What** | Enforcement actions, inspections, penalties, Serious Violator flag, DFR violation list |
| **Where** | `https://echodata.epa.gov/echo/sdw_rest_services.get_facility_info`; `dfr_rest_services.get_dfr`; public report `https://echo.epa.gov/detailed-facility-report` |
| **Files** | Live block in `lib/server-water-report.ts`; `scripts/fetch-grade-epa.ts`; `data/echo-grade-inputs.json` (143 PWSIDs, Dec 11, 2026) |
| **Pages** | ZIP reports (enforcement box); city/utility grades when packaged |
| **License** | Public domain (EPA). |
| **Git** | Grade rebuild PR **#95** (2026-12-11). |
| **Accuracy** | Penalties formatted with `$` in the API payload (enforcement dollars, not product prices). Serious Violator is a federal flag, not a WaterCheckup invention. |

### 7. EPA NPDWR limits (public domain)

| | |
| --- | --- |
| **What** | Legal MCLs, MCLGs, action levels, 2024 PFAS limits |
| **Where** | [National Primary Drinking Water Regulations](https://www.epa.gov/ground-water-and-drinking-water/national-primary-drinking-water-regulations) |
| **Files** | `lib/epa-npdwr.ts`, `lib/epa-data.ts`, `lib/pfas-grade-config.ts`, `lib/water-contaminants.ts` (`EPA_CONTAMINANT_SPECS`) |
| **Pages** | Every grade and contaminant row’s “EPA limit” |
| **License** | Public domain. |
| **Freshness** | Hand-maintained constants. PFAS 2024 rule is in code. LCRI 10 ppb action level is stored but scoring still uses the 15 ppb LCR action level unless overlays say otherwise. |

### 8. ZIP → supplier map (derived; generator missing)

| | |
| --- | --- |
| **What** | 21,399 US ZIPs → one PWSID |
| **Where** | Built historically from EPA geographic/nearest-system logic; **no script remains** |
| **Files** | `lib/zip-lookup.json`; remaps `lib/zip-supplier.ts`; well list `lib/zip-private-well.ts` |
| **Pages** | Homepage lookup, `/results/[zip]`, `/api/water` |
| **License** | If built only from EPA SDWIS geographic areas + public ZIP lists, the facts are public domain. Cannot prove no third-party ZIP database was used. |
| **Freshness** | May 16, 2026. Weekly EPA job **does not** rewrite it. |
| **Git** | `dff2f7e` (2026-05-12). |

### 9. City guides (editorial + mixed data)

| | |
| --- | --- |
| **What** | ~143 curated cities: issues, facts, optional CCR `waterProfile` |
| **Where** | Typed in repo; some facts cite EWG; 22 profiles cite named 2024 CCRs |
| **Files** | `app/water/[city]/cities-data.ts` (since `ba0a8ae`, 2026-03-22); `lib/cityBlurbs.js`; `lib/priority-city-intros.ts`; FAQ modules `lib/faq-*.ts`; `lib/official-reports.ts` (a handful of verified CCR URLs) |
| **Pages** | `/water/[city]`, rankings, worst-cities, filter-for-city guides |
| **License** | Original editorial copy is yours. EWG-cited facts are a problem (H5). Utility CCR text/numbers are public records of the utility; linking is safer than republishing tables. |
| **Freshness** | Hand-maintained. Not auto-updated when CCRs rotate. |

### 10. USGS NWIS (public domain — used as the wrong kind of water)

| | |
| --- | --- |
| **What** | Real-time stream temperature/conductivity/hardness/TDS |
| **Where** | `https://waterservices.usgs.gov/nwis/iv/` |
| **Files** | `lib/server-water-report.ts` (`getUsgsSourceWater`, `getUsgsHardnessTDS`) |
| **License** | [USGS public domain](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits). Credit USGS. |
| **Accuracy** | **Rivers, not taps.** See M3. Hardness classification text cites USGS breaks; that part is fine. |

### 11. CDC and other US government links (public domain)

CDC drinking-water advisory overview is **linked**, not copied, from blog next-step modules. EPA lab-certification and CCR-finder URLs are links. Maryland lab-certification and fee figures are state government. Fine.

### 12. Hand-maintained / empty

| File | Role |
| --- | --- |
| `data/water-notices.json` | Boil / do-not-drink list. Empty. An active notice would cap a grade at D. |
| `data/utility-ccr-overlays.json` | Empty `byPwsid`. |
| `data/city-community-systems.json` | Compact index of community systems by state, built from `utilities.json` (Dec 11, 2026). |
| `data/epa-data-as-of.json` | Dates shown on “data as of” UI. |

### 13. Runtime services that are not water data

| Service | Used for |
| --- | --- |
| `/api/water` | ZIP report (EPA + EWG fill + USGS + UCMR5) |
| `/api/well` | Static well-contaminant education; includes EWG guideline strings |
| `/api/cron/epa-cache-refresh` | Monday warm of popular ZIPs |
| `/api/newsletter/*` | Weekly and price-series emails (Resend) |
| `/api/send` | Report email; Brevo contact sync |
| `/api/img` | Amazon image proxy |
| `/api/og` | Share images |
| IndexNow | Bing/Yandex URL ping |
| Google Analytics | `G-34ZFC3J521` |
| Unsplash CDN | Homepage / About / distiller card |

### 14. GitHub Action — weekly EPA refresh

`.github/workflows/refresh-epa-data.yml` (PR **#94**, Dec 11, 2026). Mondays 15:00 UTC. Refreshes utilities, LCR, UCMR5, Envirofacts overlays, as-of dates. Opens `chore/epa-data-refresh` for Joe. **Does not touch EWG, zip-lookup, cities-data, echo-grade-inputs, UCMR point averages, or LCR history.**

---

## How EWG data changes grades and screens

The grade starts at 100. **70%** is what’s in the water (Factors A–D: regulated contaminants vs EPA limits, health goals, lead, PFAS). **30%** is EPA violation history. Public systems cannot receive an A; the ceiling is **B+**.

For a system in the 416-file, Factor A is largely **EWG 2021–2023 averages scored against EPA MCLs** (not against EWG’s stricter guidelines). Chromium-6 and lithium are not scored. EWG guidelines still appear on the **display** as “times over EWG.”

If EWG rows were removed tomorrow, most of those 416 systems would show **UCMR5 PFAS + LCR lead/copper + maybe a typed hardness**. Tables would look emptier. **Letter grades would likely get better**, because fewer detections would deduct. Doing that quietly after a TV hit would look like the site “cleaned up” the water.

City pages cap the table at **18** rows (`CITY_PAGE_CONTAMINANT_LIMIT`). ZIP pages merge EWG when measured EPA analytes &lt; 8.

---

## Scraping and copied material

| Behavior | Rate limit | Verdict |
| --- | --- | --- |
| EWG HTML scrape | 2 seconds | **Do not repeat.** Terms forbid it. |
| EPA Envirofacts / ECHO | 600 ms overlay; 500 ms ZIP cron; 7-day cache; circuit breaker | Allowed; identify yourself (you do). Prefer bulk ZIPs. |
| USGS NWIS | 24-hour Next cache | Allowed. Don’t call it tap water. |
| Amazon image proxy | n/a | Spoofed Referer — stop if Amazon objects. |
| Brand product CDNs | n/a | Hotlink risk, not a water-data legal issue. |
| Unsplash | n/a | Licensed for commercial use. |
| City blurbs | n/a | Original; some EWG-derived claims. |
| EWG guideline numbers | n/a | Copied constants — still EWG’s compilation. |

No Wikipedia, SimpleMaps, or other commercial geo-database turned up in code. The ZIP map’s original generator is gone, so that is the one “we can’t fully prove the ingredients” artifact.

---

## Recommended replacements for the 416 EWG systems

Goal: same public-facing job (show what’s in the water, not just whether EPA wrote a violation) using data you are allowed to use.

Coverage note: **413 / 416** already have UCMR5 PFAS. Replacing EWG does **not** mean losing PFAS. It means replacing TTHM, HAA5, arsenic, nitrate, chromium-6, radium, and similar **chemistry**.

### A. EPA Six-Year Review 4 occurrence data (best bulk replacement)

- **What:** State-submitted compliance monitoring, **January 2012 – December 2019**, 59 of 66 jurisdictions (~**88% of systems**, ~**92% of population**). Chemicals, radionuclides, TTHM/HAA5, microbes. Download: [Six-Year Review 4 Compliance Monitoring Data](https://www.epa.gov/dwsixyearreview/six-year-review-4-compliance-monitoring-data-2012-2019). User guide: EPA-815-R-24-017. Also via [NCOD](https://www.epa.gov/sdwa/national-contaminant-occurrence-database-ncod).
- **License:** EPA public domain.
- **Coverage of the 416:** Most should appear (large CWS in 46 states + DC). Not a guarantee for every PWSID; SYR4 is voluntary by state.
- **What would change:** Tables would show **older** numbers (2012–2019 vs EWG’s 2021–2023). Grades would move wherever EWG and SYR4 disagree. Chromium-6 still mostly absent (no federal MCL, limited SYR4). You can honestly say “EPA Six-Year Review occurrence data.”
- **Work:** Large. Download many zips, normalize units, pick a rule (latest sample vs average), map PWSID, sanity-check. Similar in size to the existing UCMR5 builder, not a weekend job.

### B. Utilities’ own Consumer Confidence Reports (best “current chemistry”)

- **What:** Annual reports every CWS must publish. EPA finder: [sdwis.epa.gov/fylccr](https://sdwis.epa.gov/fylccr) and [epa.gov/ccr](https://www.epa.gov/ccr).
- **License:** Public records. Link and quote with attribution. Do **not** scrape EWG’s copies of them.
- **Coverage of the 416:** Essentially all; they are community systems.
- **What would change:** Numbers would match what the utility mailed customers. Tables would be **current year**, not 2021–2023 EWG averages. Grades would track the CCR. Display source can honestly be “Latest utility CCR (year).”
- **Work:** High if you want all 416 (PDFs, inconsistent tables). Medium if you start with the **143 city guides** (22 already have typed profiles; a few CCR URLs are already verified in `lib/official-reports.ts`). This is the path that survives a utility complaining “that isn’t our number.”

### C. EPA UCMR5 (already in the app)

- **Coverage:** 413/416 systems; PFAS + lithium only.
- **What would change if it were the only chemistry:** City tables would shrink to PFAS (and lead from LCR). Grades would rest on PFAS, lead, and violations. Honest, but thinner than today’s EWG-filled pages.
- **Work:** Already done.

### D. EPA SDWIS / SDWA violations (already in the app)

- **What:** Whether the system broke a rule, missed a test, or had a treatment-technique failure. **Not** a full contaminant-level table.
- **Coverage:** National.
- **What would change:** If you showed only this, WaterCheckup would look like ECHO with a nicer UI. You would lose the “what’s in the water even when legal” story that currently comes from EWG.
- **Work:** Unify the three violation counters (M1). Medium, and should happen anyway.

### E. State drinking-water databases

Examples: California Water Boards SDWIS, Texas Drinking Water Watch, New York Open Data, Florida, etc. Public records.

- **Coverage of the 416:** Strong for CA (**74** of the 416 are California), TX (38), FL (39). Weak as a single national feed.
- **What would change:** Best current chemistry for those states; still need another source for the rest.
- **Work:** One state at a time. CA first gives the biggest bite of the 416.

### F. EPA Envirofacts sample tables (already used for LCR)

LCR is there. Full SDWA sample chemistry is **not** consistently available the way EWG packaged it. Do not expect Envirofacts to replace EWG 1:1.

### Practical sequence (no code in this audit)

1. **Before Monday:** Stop saying the chemistry is EPA or “the latest utility report.” If asked about EWG, say you are reviewing a third-party file and EPA PFAS/violations/lead are the federal backbone.
2. **Immediately after:** Take the 416-file out of grades and tables **or** label every row “EWG Tap Water Atlas (2021–2023), used without a license, pending removal.” Silent removal will raise grades (see above).
3. **Keep:** UCMR5, LCR overlays, live/open EPA violations (once unified), CCR links.
4. **Fill chemistry:** CCR for the 143 cities first; SYR4 for national historical occurrence; state feeds for CA/TX/FL.
5. **Guidelines:** Drop EWG guideline multipliers, or get written permission and keep them clearly labeled. EPA MCLG = 0 for several contaminants already tells the “legal is not the same as health goal” story without EWG.

---

## Affiliate, prices, certifications (quick check)

| Rule | Result |
| --- | --- |
| Amazon `tag=watercheckup-20` | Enforced in code. Tests rewrite wrong tags. |
| Waterdrop `ref=anbyjkqb` | Present on Waterdrop URLs. |
| Awin `awinaffid=2847509` + mids 92253 / 117015 / 123784 | Present. |
| Clearly Filtered never via clearlyfiltered.com | Tests enforce Amazon-only. |
| No prices on site product cards | Cards say “Check current price.” Emails and some blog/lab-fee copy still have dollars. |
| NSF/IAPMO/WQA | Whole-house cert file is the careful source of truth; catalog still has a few unverified lines (M11). |

---

## What to say on television (and what not to)

**Safe to say**

- ZIP lookup is free and uses **EPA** public databases (SDWIS/ECHO violations, UCMR5 PFAS, Lead and Copper Rule).
- The letter grade is **WaterCheckup’s index**, not an EPA grade. Methodology is on the site.
- You are a water-treatment practitioner; recommendations are matched to certifications, and some links are affiliate.
- Data can lag. A boil-water notice this week may not be in EPA yet.

**Do not say**

- “Every number on the site comes from EPA.”
- “We don’t use EWG.”
- “This is what’s in your tap.” (It is the public system, not the kitchen faucet.)
- “Open violations” while pointing at a utility page that shows a lifetime/enforcement count.
- “We pull lead-service-line inventories nationwide.”

**If asked about EWG**

A straight answer: *EWG built a tap-water database from utility testing. A file derived from that database is in our city chemistry today. We did not have a license. We are replacing it with EPA occurrence data and utilities’ own reports. Our PFAS figures are EPA UCMR5. Our violation records are EPA.*

---

## Git timeline of third-party sources

| When | Commit / PR | What landed |
| --- | --- | --- |
| 2026-03-22 | `ba0a8ae` | City pages / `cities-data.ts` |
| 2026-03-22 | `7b81915` | Early `lib/ucmr5.json` |
| 2026-05-12 | `dff2f7e` | 21k ZIP lookup |
| 2026-05-13 | `860a7b1` | Packaged LCR file |
| 2026-05-16 | `a7ac526` | `utilities.json` from ECHO SDWA ZIP |
| 2026-05-17 | `a655dcf` | **EWG scrape script + 416-system JSON** |
| 2026-05-17 | `24e65f0` | EWG health-guideline constants in the water API |
| 2026-05-17 | `163562c` | Unsplash images |
| 2026-12-01 | PR **#65** | Lead/PFAS journalist accuracy, LCR overlays |
| 2026-12-02 | PR **#68** | UCMR5 sampled denominators |
| 2026-12-10 | PR **#86** | `/watercheckup-vs-ewg` (does not disclose the scrape) |
| 2026-12-11 | PR **#93** | City overlay violation counts, PB90, ZIP/city grade alignment |
| 2026-12-11 | PR **#94** | Weekly EPA refresh Action (EWG not included) |
| 2026-12-11 | PR **#95** | New 70/30 grade model; echo-grade inputs; empty water-notices |

---

## Method

Read-only review of `scripts/`, `lib/`, `data/`, `public/`, `.github/workflows/`, `app/api/`, city and utility pages, methodology, affiliate helpers, and git history. Terms checked on EWG, EPA, USGS, and Unsplash public pages on December 12, 2026. No production data was altered. Creve Coeur was confirmed in `data/utilities.json` (`IL1790100`, 55) and `lib/zip-lookup.json` (ZIP `61610` → that PWSID). Live EPA was not queried, so the “1” on `/results/61610` is from the site’s own code path (open violations among the first 50 Envirofacts rows), matching the bug another agent is fixing.
