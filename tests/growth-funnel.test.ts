import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import sitemap from '../app/sitemap';
import { FOOTER_COLUMNS } from '../lib/footer-links';
import { frameHeadersForPath, isEmbedPath } from '../lib/frame-headers';
import { TIKTOK_BIO_UTM_URL } from '../lib/site-stats';
import { trackingQueryString } from '../lib/tracking-query';
import {
  widgetEmbedSnippet,
  widgetEmbedSrc,
  widgetPoweredByUrl,
  widgetReportUrl,
} from '../lib/widget-embed';
import { buildZipFilterPicks, reportFilterFlags } from '../lib/zip-filter-picks';

const root = process.cwd();

function source(rel: string) {
  return readFileSync(join(root, rel), 'utf8');
}

test('matched ZIP filter picks follow PFAS and lead listings and keep affiliate tags', () => {
  const pfas = buildZipFilterPicks({ pfasCount: 2, pfasAboveMcl: 1, openViolations: 0, score: 40, contaminants: [{ name: 'PFOA', level: 6, limit: 4 }] }, 40);
  assert.equal(pfas[0].name, 'AquaTru Classic');
  assert.match(pfas[0].reason, /Certified to reduce PFOA\/PFOS/);
  const g3 = pfas.find((p) => /G3P600/.test(p.name))!;
  assert.equal(g3.guideHref, '/pfas');
  assert.match(g3.directLink || '', /ref=anbyjkqb/);
  assert.ok(pfas.some((p) => p.key === 'tapScore' && /awinmid=92253/.test(p.directLink || '')));
  assert.equal(pfas.some((p) => /SK99/.test(p.name)), false);

  const lead = reportFilterFlags({ contaminants: [{ name: 'Lead' }], score: 70 });
  assert.equal(lead.hasLead, true);
  const leadPicks = buildZipFilterPicks({ contaminants: [{ name: 'Lead', level: 18, limit: 15, severity: 'high' }], score: 70 }, 70);
  assert.equal(leadPicks[0].name, 'AquaTru Classic');
  assert.equal(leadPicks[0].guideHref, '/blog/best-water-filter-for-lead-removal');
  assert.match(leadPicks[0].amazon, /tag=watercheckup-20/);
  assert.equal(leadPicks.some((p) => /G3P600/.test(p.name)), false);

  const hard = buildZipFilterPicks({
    pfasCount: 0,
    openViolations: 0,
    score: 80,
    contaminants: [{ name: 'Hardness', level: 272 }],
  }, 80);
  assert.equal(hard[0].name, 'AquaTru Classic');
  assert.match(hard[0].reason, /Certified to reduce/);
  assert.equal(hard.some((p) => /Kind Water/.test(p.name)), false);
});

test('report page puts matching pick and 60-second quiz CTA above the tabs, with honest report-email capture', async () => {
  const { default: ResultsClient } = await import('../app/results/[zip]/ResultsClient');
  const html = renderToStaticMarkup(
    createElement(ResultsClient, {
      zip: '78205',
      initialData: {
        city: 'San Antonio, TX',
        systemName: 'SAWS',
        pwsid: 'TX0150018',
        sourceType: 'Surface water',
        summary: 'Example.',
        score: 55,
        grade: 'C',
        openViolations: 0,
        totalViolations: 1,
        pfasCount: 3,
        pfasAboveMcl: 1,
        pfasCoverage: 'available',
        violationCoverage: 'available',
        contaminants: [{ name: 'PFOA', level: 6 }],
      },
    }),
  );
  assert.match(html, /YOUR MATCHING FILTER PICK/);
  assert.match(html, /Get my water report and weekly tips/);
  assert.ok(html.indexOf('WATERCHECKUP SCORE') < html.indexOf('CONTAMINANTS DETECTED'));
  assert.ok(html.indexOf('WATERCHECKUP SCORE') < html.indexOf('Get my water report and weekly tips'));
  assert.ok(html.indexOf('Get my water report and weekly tips') < html.indexOf('Find the right filter in 60 seconds'));
  assert.ok(html.indexOf('Get my water report and weekly tips') < html.indexOf('YOUR MATCHING FILTER PICK'));
  assert.ok(html.indexOf('YOUR MATCHING FILTER PICK') < html.indexOf('CONTAMINANTS DETECTED'));
  assert.ok(html.indexOf('Find the right filter in 60 seconds') < html.indexOf('What to do next'));
  assert.doesNotMatch(html, /Get updates for your water supplier/);
  assert.match(html, /Find the right filter in 60 seconds/);
  assert.ok(html.indexOf('YOUR MATCHING FILTER PICK') < html.indexOf('WHAT THIS MEANS FOR YOU'));
  assert.ok(html.indexOf('YOUR MATCHING FILTER PICK') < html.indexOf('CONTAMINANTS DETECTED'));
  assert.ok(html.indexOf('Find the right filter in 60 seconds') < html.indexOf('📊 Report'));
  assert.doesNotMatch(html, /Email me my report/);
  assert.equal((html.match(/Get my water report and weekly tips/g) || []).length, 1);
  assert.doesNotMatch(html, /do not email a copy of the full report yet/);
  assert.doesNotMatch(html, /Get my report \+ filter tips by email/);
  assert.doesNotMatch(html, /source=city/);
  assert.match(html, /quiz\?from=results&amp;zip=78205/);
  assert.match(html, /awinmid=92253/);
  assert.match(html, /ref=anbyjkqb/);
  assert.match(html, /rel="sponsored nofollow noopener"/);

  const resultsSource = source('app/results/[zip]/ResultsClient.tsx');
  assert.ok(resultsSource.indexOf('CONTAMINANTS DETECTED') < resultsSource.lastIndexOf('<MatchedFilterPicks'));
});

test('/press is a real media page, listed in the sitemap and footer, and is not redirected home', () => {
  const vercel = source('vercel.json');
  assert.doesNotMatch(vercel, /"source": "\/press"/);

  const press = source('app/press/page.tsx');
  assert.match(press, /over 30 years of water treatment experience/);
  assert.match(press, /Global Water Expert/);
  assert.match(press, /water expert/i);
  assert.match(press, /AUTHOR_FORMER_WQA_CREDENTIAL/);
  assert.match(press, /EPA SDWIS/);
  assert.match(press, /UCMR5/);
  assert.match(press, /['"]\/rankings['"]/);
  assert.match(press, /['"]\/worst-lead['"]/);
  assert.match(press, /['"]\/worst-cities['"]/);
  assert.match(press, /['"]\/pfas['"]/);
  assert.match(press, /Cite our data/);
  assert.match(press, /joe@letorney\.com/);
  assert.match(press, /href="\/logo\.svg"/);
  assert.match(press, /href="\/press\/mark\.svg"/);
  assert.match(press, /href="\/widget"/);
  assert.match(press, /widgetEmbedSnippet/);

  const footerHrefs = FOOTER_COLUMNS.flatMap((col) => col.links.map((l) => l.href));
  assert.ok(footerHrefs.includes('/press'));

  const map = sitemap();
  assert.ok(map.some((row) => row.url === 'https://watercheckup.com/press'));
  assert.ok(map.some((row) => row.url === 'https://watercheckup.com/widget'));
  assert.equal(map.some((row) => row.url.includes('/embed/')), false);
});

test('embeddable ZIP widget opens the report in a new tab with widget UTM and a followed credit link', () => {
  assert.equal(
    widgetReportUrl('02108', 'boston.com'),
    'https://watercheckup.com/results/02108?utm_source=widget&utm_medium=embed&referrer=boston.com',
  );
  assert.match(widgetPoweredByUrl(), /utm_source=widget/);
  assert.equal(widgetEmbedSrc(), 'https://watercheckup.com/embed/zip');
  const snippet = widgetEmbedSnippet();
  assert.match(snippet, /iframe src="https:\/\/watercheckup\.com\/embed\/zip"/);
  assert.match(snippet, /referrerpolicy="origin"/);

  const embed = source('components/ZipEmbedWidget.tsx');
  assert.match(embed, /target="_blank"/);
  assert.match(embed, /Powered by WaterCheckup/);
  assert.doesNotMatch(embed, /rel=\{?["']nofollow/);
  assert.match(embed, /widgetReportUrl/);

  const widgetPage = source('app/widget/page.tsx');
  assert.match(widgetPage, /widgetEmbedSnippet/);
  assert.match(widgetPage, /iframe/);

  assert.equal(isEmbedPath('/embed/zip'), true);
  assert.equal(isEmbedPath('/press'), false);
  assert.deepEqual(frameHeadersForPath('/embed/zip'), { 'Content-Security-Policy': 'frame-ancestors *' });
  assert.equal(frameHeadersForPath('/press')['X-Frame-Options'], 'SAMEORIGIN');
  assert.match(source('proxy.ts'), /frameHeadersForPath/);
  assert.match(source('proxy.ts'), /x-wc-embed/);

  const robots = source('app/robots.ts');
  assert.match(robots, /\/embed\//);

  assert.equal(
    trackingQueryString({ utm_source: 'widget', utm_medium: 'embed', referrer: 'boston.com', q: '02108' }),
    '?utm_source=widget&utm_medium=embed&referrer=boston.com',
  );
  const search = source('app/search/page.tsx');
  assert.match(search, /trackingQueryString/);
});

test('TikTok bio URL is the tagged homepage Joe should paste', () => {
  assert.equal(TIKTOK_BIO_UTM_URL, 'https://watercheckup.com/?utm_source=tiktok&utm_medium=social&utm_campaign=bio');
});
