# WaterCheckup

Next.js app for free US ZIP-code water quality reports from EPA public records.

## Scripts

```bash
npm run dev
npm test
npm run build
```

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

The script POSTs JSON to `https://api.indexnow.org/indexnow`. There is no cron; run it when URLs change. Existing Vercel crons are unchanged.
