import { AffiliateDisclosure } from '@/components/AffiliateDisclosure';
import { BlogTopPicks } from '@/components/BlogTopPicks';
import { getTopPicksForSegment } from '@/lib/blog-top-picks';
import { WC_DARK_CALLOUT_CLASS } from '@/lib/site-prose';

const PAGE = '/blog/best-shower-filter-2026';

const QUICK_ANSWER_STYLE = {
  margin: '0 0 24px',
  padding: '18px 22px',
  background: '#0d2240',
  border: '1px solid #1a3a5c',
  borderRadius: 10,
  fontSize: 15,
  color: '#cbd5e1',
  lineHeight: 1.75,
} as const;

/** Honest one-screen answer — shown before product cards. */
export function ShowerGuideQuickAnswer() {
  return (
    <div className={WC_DARK_CALLOUT_CLASS} style={QUICK_ANSWER_STYLE}>
      <strong style={{ color: '#e2e8f0', fontWeight: 700 }}>Quick answer. </strong>
      Shower filters can reduce <strong style={{ color: '#e2e8f0', fontWeight: 700 }}>free chlorine</strong> when
      they use KDF or carbon media. <strong style={{ color: '#e2e8f0', fontWeight: 700 }}>Vitamin C</strong> reduces
      chloramine better than KDF at shower contact times. They do{' '}
      <strong style={{ color: '#e2e8f0', fontWeight: 700 }}>not</strong> remove lead or PFAS, and they do{' '}
      <strong style={{ color: '#e2e8f0', fontWeight: 700 }}>not</strong> soften hard water. NSF/ANSI 177 is the
      shower-filter chlorine standard — confirm the exact model. Check your ZIP first: many cities use chloramine,
      not chlorine.
      <ul style={{ margin: '12px 0 0', paddingLeft: 20 }}>
        <li>
          <strong style={{ color: '#e2e8f0', fontWeight: 700 }}>Chlorine, budget: </strong>
          AquaBliss SF100 Daily Revitalize (calcium sulfite, redox media, carbon, plus vitamin C; not NSF 177)
        </li>
        <li>
          <strong style={{ color: '#e2e8f0', fontWeight: 700 }}>Chlorine, IAPMO NSF 177: </strong>
          AquaTru Shower — IAPMO R&T certified to NSF/ANSI 177 for free chlorine (confirm exact model; chloramine
          reduction is a maker claim)
        </li>
        <li>
          <strong style={{ color: '#e2e8f0', fontWeight: 700 }}>Chloramine: </strong>
          Sonaki SUF-100v vitamin C (VitaPure 100) — 4–6 week cartridge, not NSF 177
        </li>
      </ul>
    </div>
  );
}

/** Skimmable TikTok landing block: tracked picks below the intro. */
export function ShowerGuideQuickPicks() {
  return (
    <div id="top-picks" style={{ margin: '0 0 40px' }}>
      <BlogTopPicks
        picks={getTopPicksForSegment('shower')}
        subtitle="Shower filters — chlorine, chloramine, and what they cannot do"
        page={PAGE}
      />
      <AffiliateDisclosure style={{ marginTop: 8 }} />
    </div>
  );
}
