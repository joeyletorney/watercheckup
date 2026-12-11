import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { CITIES } from '../water/[city]/cities-data';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import { getEnvirofactsViolationCount } from '@/lib/epa-violation-counts';
import { formatPopulationServed, getUtilityByPwsid } from '@/lib/utilities-data';

export const metadata: Metadata = {
  title: 'Top 25 Cities with the Most EPA Water Violations (2026)',
  description: 'The 25 US cities with the worst EPA Safe Drinking Water Act violation records — ranked by EPA Envirofacts violation counts. Based on federal SDWIS data.',
  alternates: { canonical: 'https://watercheckup.com/worst-violations' },
  openGraph: {
    title: 'Top 25 Cities with the Most EPA Water Violations — 2026',
    description: 'Which US cities have the worst EPA drinking water compliance records? Ranked by EPA Envirofacts violation counts from the federal SDWIS database.',
  },
};

type RankedCity = {
  slug: string;
  name: string;
  state: string;
  pwsid: string;
  violationCount: number;
  population: string;
};

const TOP25_VIOLATIONS: RankedCity[] = Object.entries(CITIES)
  .map(([slug, c]) => {
    const pwsid = resolveCityPwsid(slug, c.pwsid, c.zip);
    const violationCount = getEnvirofactsViolationCount(pwsid) ?? 0;
    const sdwisPop = formatPopulationServed(getUtilityByPwsid(pwsid)?.populationServed);
    return {
      slug,
      name: c.name,
      state: c.state,
      pwsid,
      violationCount,
      population: sdwisPop ?? c.population,
    };
  })
  .filter((c) => c.violationCount > 0)
  .sort((a, b) => b.violationCount - a.violationCount || a.name.localeCompare(b.name))
  .slice(0, 25);

export default function WorstViolationsPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#020918', color: '#e2e8f0', fontFamily: "'Inter', sans-serif" }}>
      <SiteHeader variant="inner" showCta ctaLabel="Check my water →" ctaHref="/" />

      <div style={{ maxWidth: 920, margin: '0 auto', padding: '48px 24px 80px' }}>

        <div style={{ marginBottom: 72 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#ef4444', letterSpacing: 2, marginBottom: 10 }}>
            EPA VIOLATIONS — 2026 SDWIS DATA
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.2, margin: '0 0 22px' }}>
            Top 25 cities with the most EPA water violations
          </h1>
          <p style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.8, margin: '0 0 20px' }}>
            The EPA&apos;s Safe Drinking Water Information System tracks violations at every public water system in the country. A violation means a public water system failed to meet a federal standard — either by exceeding a maximum contaminant level, failing to monitor, or failing to notify residents. Cities are ranked by EPA Envirofacts violation counts for the mapped public water system — the same source used for the Compliance score. Hard-water and other water-quality concerns that are not EPA violations are not listed here.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[
              { stat: TOP25_VIOLATIONS.length, label: 'Cities with EPA violation records', color: '#ef4444' },
              { stat: TOP25_VIOLATIONS[0] ? `#1 ${TOP25_VIOLATIONS[0].name}` : '—', label: 'Highest count in this set', color: '#f59e0b' },
              { stat: 'All 50', label: 'States covered, all free', color: '#0891b2' },
            ].map(({ stat, label, color }) => (
              <div key={label} style={{ padding: '12px 18px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 10, textAlign: 'center', flex: '1 1 140px' }}>
                <div style={{ fontSize: 20, fontWeight: 900, color }}>{stat}</div>
                <div style={{ fontSize: 13, color: '#a8b4c4', marginTop: 3, lineHeight: 1.4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '20px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 12, marginBottom: 64 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', letterSpacing: 2, marginBottom: 10 }}>WHAT AN EPA VIOLATION ACTUALLY MEANS</div>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.75, margin: '0 0 18px' }}>
            A violation doesn&apos;t always mean your water is dangerous right now — but it does mean your public water system failed to meet a federal standard at some point. Health-based violations (exceeding a maximum contaminant level) are the most serious. Monitoring violations mean the public water system failed to test and report as required.
          </p>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.75, margin: 0 }}>
            Importantly, EPA legal limits are set based on what&apos;s technically and economically feasible — not always what independent health scientists consider safe. A system with zero violations can still have water quality concerns.
          </p>
        </div>

        <div style={{ marginBottom: 72 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#cbd5e1', letterSpacing: 2, marginBottom: 16 }}>
            TOP 25 CITIES — RANKED BY EPA VIOLATION COUNT
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {TOP25_VIOLATIONS.map(({ slug, name, state, violationCount, population, pwsid }, i) => {
              const isTop5 = i < 5;
              const color = isTop5 ? '#ef4444' : '#f59e0b';
              return (
                <Link key={slug} prefetch href={`/water/${slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: isTop5 ? '16px 18px' : '12px 16px', background: '#071828', border: `1px solid ${isTop5 ? color + '40' : '#1a3a5c'}`, borderRadius: 10 }}>
                    <div style={{ fontSize: isTop5 ? 20 : 15, fontWeight: 900, color: isTop5 ? color : '#94a3b8', minWidth: 32, textAlign: 'center' }}>#{i + 1}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 3 }}>
                        <span style={{ fontSize: isTop5 ? 15 : 13, fontWeight: 800, color: '#f1f5f9' }}>{name}, {state}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, padding: '2px 7px', borderRadius: 4, background: `${color}20`, color }}>
                          {violationCount} EPA violation{violationCount === 1 ? '' : 's'}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: '#a8b4c4' }}>PWSID {pwsid} · {population} residents</div>
                    </div>
                    <div style={{ fontSize: 13, color: '#0891b2', fontWeight: 700, flexShrink: 0 }}>Report →</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div style={{ padding: '24px 26px', background: 'linear-gradient(135deg, #071828, #040d14)', border: '1px solid rgba(8,145,178,0.3)', borderRadius: 14, marginBottom: 72, textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Check your specific ZIP code</div>
          <p style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 18, lineHeight: 1.6 }}>City-wide rankings show the pattern — your specific water system may be better or worse. Enter your ZIP for a full EPA report on your exact public water system.</p>
          <Link prefetch href="/" style={{ display: 'inline-block', padding: '12px 28px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', borderRadius: 10, color: '#fff', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
            Check My Water Free →
          </Link>
        </div>

        <div style={{ fontSize: 13, fontWeight: 700, color: '#cbd5e1', letterSpacing: 2, marginBottom: 14 }}>RELATED RANKINGS</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
          {[
            { href: '/worst-water', label: 'Worst cities for PFAS', desc: 'Top 50 by PFAS contamination' },
            { href: '/worst-lead', label: 'Worst cities for lead', desc: 'Highest lead risk by city' },
            { href: '/worst-states', label: 'Worst states overall', desc: 'State-by-state ranking' },
            { href: '/blog/what-does-epa-water-violation-mean', label: 'What violations mean', desc: 'Plain-language explanation' },
          ].map(({ href, label, desc }) => (
            <Link key={href} prefetch href={href} style={{ display: 'block', padding: '14px 16px', background: '#071828', border: '1px solid #1a3a5c', borderRadius: 10, textDecoration: 'none' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 3 }}>{label}</div>
              <div style={{ fontSize: 13, color: '#a8b4c4' }}>{desc}</div>
            </Link>
          ))}
        </div>

      </div>
    </div>
  );
}
