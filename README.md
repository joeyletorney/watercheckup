# WaterCheckup

Next.js app for free US ZIP-code water quality reports from EPA public records.

## Scripts

```bash
npm run dev
npm test
npm run build
```

## EPA data refresh

The site grades US drinking water from EPA public records. Packaged snapshots live in the repo; live ZIP lookups hit EPA Envirofacts/ECHO when you search.

| Dataset | File | How it is built today |
| --- | --- | --- |
| SDWIS/ECHO utility catalog (name, population, cities, ECHO violation counts) | `data/utilities.json` | `npm run fetch-utilities` (ECHO quarterly SDWA ZIP) |
| UCMR5 PFAS + lithium | `lib/ucmr5.json` | `scripts/build-ucmr5.py` via `npm run refresh-ucmr5` |
| LCR 90th-percentile lead/copper | `lib/lcr-data.json` | `npm run refresh-lcr` from `SDWA_LCR_SAMPLES` in the same ECHO ZIP |
| ZIP → supplier map | `lib/zip-lookup.json` | PWSID assignments are **not** rebuilt. After a utilities refresh, `npm run update-zip-lookup-pops` copies SDWIS population onto matching rows. One-off remaps: `lib/zip-supplier.ts` |
| City-guide Envirofacts violation counts | `data/epa-violation-counts.json` | Paced Envirofacts `/count` (`npm run refresh-envirofacts-overlays`) |
| City-guide LCR PB90 overlays | `data/lcr-lead-overlays.json` | Same command; CCR rows are kept |
| Data-as-of dates | `data/epa-data-as-of.json` | Written after a refresh (`npm run write-epa-as-of`) |

Live ZIP reports (violations, LCR samples, ECHO facility info) are fetched from Envirofacts/ECHO on lookup, cached for up to 7 days (`lib/epa-cache-ttl.ts`), and fall back to a longer last-good copy if EPA is down or returns empty/garbage. A Monday Vercel cron warms high-traffic ZIPs (`/api/cron/epa-cache-refresh`).

### Automatic weekly PR

A GitHub Action (`.github/workflows/refresh-epa-data.yml`) runs Mondays at 15:00 UTC, re-pulls the EPA sources, runs `npm test`, and **opens or updates a PR**. It does not push to `main`. Joe reviews the data diff and merges. Tests check sanity floors and that the UI matches the packaged files, not a frozen utility/UCMR row count, so a real catalog refresh can still open that PR.

### Run it by hand

```bash
npm run refresh-epa-data -- --refresh
```

That downloads the ECHO SDWA ZIP and UCMR5 occurrence zip (cached under gitignored `data/.sdwa-cache/`), rebuilds the packaged files, paces Envirofacts overlay requests, and rewrites `data/epa-data-as-of.json`. Sanity checks (row counts, value ranges, 90% of the previous count) refuse to overwrite a good file with blanks. UCMR5/LCR “as of” dates only move forward when the packaged file was actually replaced this run (a restored cache sidecar with a different row count is ignored).

Skip the paced Envirofacts pass:

```bash
npm run refresh-epa-data -- --refresh --skip-envirofacts
```

One dataset:

```bash
npm run refresh-epa-data -- --only=utilities,ucmr5
npm run fetch-utilities -- --refresh
npm run refresh-ucmr5 -- --refresh
npm run refresh-lcr -- --refresh
```

Then `npm test` and open a PR. Do not merge data to `main` from the Action.

## IndexNow (Bing / Yandex)

After a production deploy, ping IndexNow with the sitemap URLs (up to 10,000 per request). The command first rebuilds gitignored `data/utilities-index/` so the ~1,500 large-system utility pages are included:

```bash
npm run indexnow
```

Preview without submitting:

```bash
npm run indexnow -- --dry-run
```

To fetch a remote sitemap instead of the in-repo sitemap generator:

```bash
npm run indexnow -- --sitemap-url https://watercheckup.com/sitemap.xml
```

Ownership is proved with a public key file at [`/a84e6cc552d5610c2706e0662d02abf4.txt`](https://watercheckup.com/a84e6cc552d5610c2706e0662d02abf4.txt) (`public/a84e6cc552d5610c2706e0662d02abf4.txt`). The key is public by design. The file is a static `.txt` asset, so `robots.txt` and the bot proxy do not block it.

The script POSTs JSON to `https://api.indexnow.org/indexnow`. There is no IndexNow cron; run it when URLs change. Vercel crons (newsletter plus the weekly EPA cache warm) live in `vercel.json`.
