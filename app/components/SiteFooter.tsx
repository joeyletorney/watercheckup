import { Suspense, type CSSProperties } from 'react';
import Link from 'next/link';
import { FOOTER_COLUMNS, FOOTER_LEGAL_LINKS } from '@/lib/footer-links';
import {
  SITE_FOOTER_AFFILIATE,
  SITE_FOOTER_DISCLAIMER,
  SITE_FOOTER_SCORE_DISCLAIMER,
  SITE_FOOTER_TAGLINE,
} from '@/lib/site-stats';

const linkStyle: CSSProperties = {
  fontSize: 16,
  color: '#e2e8f0',
  textDecoration: 'none',
  lineHeight: 1.5,
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 44,
};

const viewAllStyle: CSSProperties = {
  ...linkStyle,
  fontWeight: 700,
  color: '#67e8f9',
  marginTop: 4,
};

export function SiteFooter() {
  return (
    <footer
      role="contentinfo"
      className="wc-site-footer"
      style={{
        borderTop: '1px solid #0f2336',
        padding: '36px 24px 40px',
        background: 'transparent',
        boxShadow: '0 -1px 0 rgba(34, 211, 238, 0.06)',
      }}
    >
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div className="wc-footer-columns">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="wc-footer-col">
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: '#e2e8f0',
                  letterSpacing: 0.3,
                  marginBottom: 14,
                }}
              >
                {col.title}
              </div>
              <ul
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {col.links.map((link) => {
                  const external = link.href.startsWith('http');
                  return (
                  <li key={`${col.title}-${link.href}-${link.label}`}>
                    <Link
                      prefetch={false}
                      href={link.href}
                      style={linkStyle}
                      className="wc-footer-link"
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {link.label}
                    </Link>
                  </li>
                  );
                })}
                {col.viewAll ? (
                  <li>
                    <Link prefetch={false} href={col.viewAll.href} style={viewAllStyle} className="wc-footer-link">
                      {col.viewAll.label} →
                    </Link>
                  </li>
                ) : null}
              </ul>
            </div>
          ))}
        </div>

        <p
          style={{
            margin: '32px 0 0',
            fontSize: 14,
            color: '#cbd5e1',
            textAlign: 'center',
            lineHeight: 1.65,
            maxWidth: 640,
            marginLeft: 'auto',
            marginRight: 'auto',
            fontWeight: 500,
          }}
        >
          {SITE_FOOTER_TAGLINE}
        </p>

        <p className="wc-footer-social">
          <a
            href="https://www.tiktok.com/@joethewaterpro"
            target="_blank"
            rel="noopener"
            className="wc-footer-link wc-footer-social-link"
            style={{ ...linkStyle, display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden focusable="false">
              <path
                fill="currentColor"
                d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.28 0 .54.04.79.1v3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.16 14.2 6.34 6.34 0 0 0 9.5 20.54a6.34 6.34 0 0 0 6.34-6.34V8.77a8.18 8.18 0 0 0 4.75 1.51V6.84a4.84 4.84 0 0 1-1-.15z"
              />
            </svg>
            Follow on TikTok
          </a>
        </p>

        <p
          style={{
            margin: '16px 0 0',
            fontSize: 14,
            color: '#cbd5e1',
            textAlign: 'center',
            lineHeight: 1.8,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '4px 0',
          }}
        >
          <Suspense fallback={null}><span>© {new Date().getFullYear()} WaterCheckup · Not affiliated with the EPA · </span></Suspense>
          {FOOTER_LEGAL_LINKS.map((link, i) => (
            <span key={link.href}>
              {i > 0 ? ' · ' : null}
              <Link prefetch={false} href={link.href} style={{ color: '#e2e8f0', textDecoration: 'none', fontWeight: 600 }}>
                {link.label}
              </Link>
            </span>
          ))}
        </p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            maxWidth: 640,
            margin: '20px auto 0',
          }}
        >
          <p style={{ margin: 0, fontSize: 15, color: '#cbd5e1', textAlign: 'center', lineHeight: 1.65 }}>
            {SITE_FOOTER_DISCLAIMER}
          </p>
          <p style={{ margin: 0, fontSize: 15, color: '#cbd5e1', textAlign: 'center', lineHeight: 1.65 }}>
            {SITE_FOOTER_SCORE_DISCLAIMER}{' '}
            <Link prefetch={false} href="/methodology" style={{ color: '#e2e8f0', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>
              Methodology
            </Link>
            .
          </p>
          <p style={{ margin: 0, fontSize: 15, color: '#cbd5e1', textAlign: 'center', lineHeight: 1.65 }}>
            Confirm with your utility’s Consumer Confidence Report or a certified lab test before major decisions.
          </p>
          <p style={{ margin: 0, fontSize: 15, color: '#cbd5e1', textAlign: 'center', lineHeight: 1.65 }}>
            {SITE_FOOTER_AFFILIATE}
          </p>
        </div>
      </div>
    </footer>
  );
}
