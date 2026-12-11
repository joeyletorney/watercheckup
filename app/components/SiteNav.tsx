'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const MAIN_NAV_ITEMS = [
  { href: '/', label: 'Check My Water', scrollId: 'wc-hero-anchor' },
  { href: '/quiz', label: 'Find a Filter', scrollId: 'find-a-filter' },
  { href: '/best-cities', label: 'Best Cities' },
  { href: '/rankings', label: 'Rankings' },
  { href: '/worst-violations', label: 'EPA Violations' },
  { href: '/blog', label: 'Guides' },
  { href: '/about', label: 'About Joe' },
] as const;

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function SiteNav({ style, ariaLabel }: { style?: CSSProperties; ariaLabel?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="wc-site-nav-wrap">
      <button
        type="button"
        className="wc-nav-toggle"
        aria-expanded={open}
        aria-controls="wc-main-nav"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="wc-nav-toggle-bars" aria-hidden>
          <span />
          <span />
          <span />
        </span>
        Menu
      </button>
      <nav id="wc-main-nav" aria-label={ariaLabel} className={`wc-site-nav wc-simple-nav${open ? ' wc-simple-nav--open' : ''}`} style={style}>
        {MAIN_NAV_ITEMS.map(({ href, label, ...rest }) => {
          const scrollId = 'scrollId' in rest ? rest.scrollId : undefined;
          const active = href === '/'
            ? pathname === '/'
            : href === '/blog'
              ? pathname.startsWith('/blog')
              : pathname === href || pathname.startsWith(`${href}/`);
          const linkStyle: CSSProperties = { minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '8px 12px', borderRadius: 8, color: active ? '#ecfeff' : '#bae6fd', fontWeight: active ? 800 : 600, fontSize: 14, textDecoration: 'none' };
          if (pathname === '/' && scrollId) {
            return <button type="button" key={href} className="wc-site-nav-link" onClick={() => { setOpen(false); scrollToId(scrollId); }} aria-current={active ? 'page' : undefined} style={{ ...linkStyle, border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit' }}>{label}</button>;
          }
          return <Link prefetch key={href} href={href} className="wc-site-nav-link" aria-current={active ? 'page' : undefined} style={linkStyle}>{label}</Link>;
        })}
      </nav>
    </div>
  );
}
