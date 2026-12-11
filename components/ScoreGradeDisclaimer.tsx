import Link from 'next/link';
import type { CSSProperties } from 'react';

export const SCORE_GRADE_DISCLAIMER_TEXT =
  'Independent 0–100 index from EPA public data (70% what’s in the water, 30% EPA-recorded track record). Taste and hardness are rated separately. Missing coverage is Not tested, not clean. Public systems cap at B+.';

type Props = {
  className?: string;
  style?: CSSProperties;
  /** Show link to /methodology (default true). */
  showMethodologyLink?: boolean;
};

export function ScoreGradeDisclaimer({
  className,
  style,
  showMethodologyLink = true,
}: Props) {
  return (
    <p
      className={className}
      style={{
        margin: 0,
        fontSize: 12,
        color: '#94a3b8',
        lineHeight: 1.55,
        ...style,
      }}
    >
      {SCORE_GRADE_DISCLAIMER_TEXT}
      {showMethodologyLink ? (
        <>
          {' '}
          <Link prefetch href="/how-we-grade" style={{ color: '#67e8f9', textDecoration: 'none', fontWeight: 600 }}>
            How we grade →
          </Link>
        </>
      ) : null}
    </p>
  );
}
