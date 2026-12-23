import type { CSSProperties } from 'react';
import {
  EPA_CCR_FINDER_HELP,
  ccrGoogleSearchUrl,
  epaCcrSearchUrl,
  isGenericEpaCcrFinderUrl,
} from '@/lib/epa-ccr-url';

const LINK: CSSProperties = {
  fontSize: 13,
  padding: '7px 12px',
  background: '#0d2240',
  border: '1px solid #1a3a5c',
  borderRadius: 8,
  color: '#bae6fd',
  fontWeight: 600,
  textDecoration: 'none',
  display: 'inline-block',
};

type Props = {
  stateCode?: string | null;
  systemName?: string | null;
  finderHref?: string | null;
  googleHref?: string | null;
  /** Compact row of buttons (ZIP official-tools box). */
  variant?: 'tools' | 'stack';
};

export function CcrFinderLinks({
  stateCode,
  systemName,
  finderHref,
  googleHref,
  variant = 'stack',
}: Props) {
  const apex = epaCcrSearchUrl(stateCode, systemName);
  const finder = isGenericEpaCcrFinderUrl(finderHref) ? apex : String(finderHref);
  const google = googleHref || ccrGoogleSearchUrl(systemName, stateCode);
  const tools = variant === 'tools';

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <a href={finder} target="_blank" rel="noopener noreferrer" style={LINK}>
          Open this utility in EPA&apos;s CCR finder ↗
        </a>
        {google ? (
          <a href={google} target="_blank" rel="noopener noreferrer" style={LINK}>
            Search Google for this utility&apos;s Consumer Confidence Report ↗
          </a>
        ) : null}
      </div>
      <p
        style={{
          fontSize: 13,
          color: '#94a3b8',
          lineHeight: 1.55,
          margin: tools ? '10px 0 0' : '8px 0 0',
          maxWidth: 560,
        }}
      >
        {EPA_CCR_FINDER_HELP}
      </p>
    </div>
  );
}
