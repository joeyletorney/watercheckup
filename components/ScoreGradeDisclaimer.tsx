import Link from 'next/link';
import type { CSSProperties } from 'react';
import { GRADE_EDUCATIONAL_DISCLAIMER } from '@/lib/grade-copy';

export const SCORE_GRADE_DISCLAIMER_TEXT = GRADE_EDUCATIONAL_DISCLAIMER;

type Props = {
  className?: string;
  style?: CSSProperties;
  /** Show link to /how-we-grade (default true). */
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
            How we grade
          </Link>
        </>
      ) : null}
    </p>
  );
}
