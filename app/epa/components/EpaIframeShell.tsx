'use client';

import Link from 'next/link';

/**
 * EPA blocks embedding (X-Frame-Options: DENY). This page explains the tool
 * and sends the reader to EPA.gov instead of showing a blank frame.
 */
export function EpaIframeShell({
  src,
  title,
  subtitle,
  backHref,
  backLabel,
}: {
  src: string;
  title: string;
  subtitle?: string;
  backHref: string;
  backLabel: string;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 120px)' }}>
      <div style={{ padding: '16px 24px 40px', maxWidth: 640, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <Link prefetch href={backHref} style={{ fontSize: 13, color: '#22d3ee', fontWeight: 600, textDecoration: 'none' }}>
          {backLabel}
        </Link>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '16px 0 8px', lineHeight: 1.25 }}>{title}</h1>
        {subtitle ? (
          <p style={{ fontSize: 15, color: '#cbd5e1', margin: '0 0 16px', lineHeight: 1.6 }}>{subtitle}</p>
        ) : null}
        <p style={{ fontSize: 14, color: '#a8b4c4', margin: '0 0 20px', lineHeight: 1.6 }}>
          EPA does not allow this tool to be shown inside another website. Open it on EPA.gov to search or read the federal record.
        </p>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-block',
            fontSize: 15,
            padding: '12px 18px',
            background: 'linear-gradient(135deg,#0891b2,#06b6d4)',
            borderRadius: 10,
            color: '#fff',
            fontWeight: 700,
            textDecoration: 'none',
            boxShadow: '0 2px 10px rgba(8,145,178,0.25)',
          }}
        >
          Open on EPA.gov ↗
        </a>
      </div>
    </div>
  );
}
