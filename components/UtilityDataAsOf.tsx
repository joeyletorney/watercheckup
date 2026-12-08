import type { CSSProperties } from 'react';
import { getUtilityDataAsOfLine } from '@/lib/water-data-meta';

type Props = {
  className?: string;
  style?: CSSProperties;
};

/** Short vintage line for pages that show utility, contaminant, or ZIP results. */
export function UtilityDataAsOf({ className, style }: Props) {
  return (
    <p className={className} style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6, margin: '0 0 12px', ...style }}>
      {getUtilityDataAsOfLine()}
    </p>
  );
}

export default UtilityDataAsOf;
