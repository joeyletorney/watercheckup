import type { CSSProperties } from 'react';

/** One short page-level line. The footer already carries the full legal text. */
export const PAGE_TAP_DISCLAIMER_TEXT =
  'Grade covers this public water system, not pipes in your home or a private well. Consider a home lead test.';

type Props = {
  className?: string;
  style?: CSSProperties;
};

export function PageTapDisclaimer({ className, style }: Props) {
  return (
    <p
      className={className}
      style={{
        margin: '0 0 16px',
        fontSize: 13,
        color: '#94a3b8',
        lineHeight: 1.5,
        ...style,
      }}
    >
      {PAGE_TAP_DISCLAIMER_TEXT}
    </p>
  );
}
