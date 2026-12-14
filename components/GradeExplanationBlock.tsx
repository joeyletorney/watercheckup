import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { WaterScoreResult } from '@/lib/city-water-score';
import {
  LIFETIME_EXPOSURE_LINE,
  PFOA_PFOS_LIMIT_EFFECTIVE_LINE,
  PUBLIC_WATER_CAP_LINE,
  mentionsPfoaPfosLimit,
} from '@/lib/grade-copy';

type Props = {
  result: WaterScoreResult;
  style?: CSSProperties;
  /** False when the parent score card already printed PUBLIC_WATER_CAP_LINE. */
  showPublicWaterCapLine?: boolean;
};

/**
 * Verdict, top reasons, lifetime line, acute warnings, and the filter call
 * for this utility. Disclaimer is ScoreGradeDisclaimer, shown separately.
 */
export function GradeExplanationBlock({ result, style, showPublicWaterCapLine = true }: Props) {
  if (result.grade === '—') {
    return (
      <div style={{ marginTop: 12, ...style }}>
        <p style={{ margin: 0, fontSize: 14, color: '#cbd5e1', lineHeight: 1.6 }}>
          Missing coverage is marked Not tested, never clean. I will not invent a number.
        </p>
      </div>
    );
  }

  const reasons = result.topReasons ?? [];
  const warnings = result.acuteWarnings ?? [];
  const rec = result.filterRecommendation;
  const showPfoaPfosLimit =
    result.pfoaPfosLimitNote != null
      ? Boolean(result.pfoaPfosLimitNote)
      : mentionsPfoaPfosLimit(
          result.verdict,
          ...reasons,
          ...(result.alerts ?? []).map((a) => a.text),
        );

  return (
    <div style={{ marginTop: 12, ...style }}>
      {showPublicWaterCapLine ? (
        <p style={{ margin: '0 0 10px', fontSize: 13, color: '#94a3b8', lineHeight: 1.55 }}>
          {PUBLIC_WATER_CAP_LINE}
        </p>
      ) : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
        {result.verdict ? (
          <p style={{ margin: 0, fontSize: 15, color: '#e2e8f0', lineHeight: 1.5 }}>
            {result.verdict}
          </p>
        ) : null}
        {result.limitedDataTag ? (
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: '#fbbf24',
              border: '1px solid #fbbf2444',
              borderRadius: 6,
              padding: '2px 8px',
            }}
          >
            {result.limitedDataTag}
          </span>
        ) : null}
      </div>

      {warnings.map((line) => (
        <p key={line} style={{ margin: '0 0 8px', fontSize: 14, color: '#fbbf24', lineHeight: 1.55 }}>
          {line}
        </p>
      ))}

      {reasons.length ? (
        <div style={{ margin: '0 0 10px' }}>
          <p style={{ margin: '0 0 6px', fontSize: 14, color: '#94a3b8' }}>
            Why this is not higher
          </p>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {reasons.map((reason) => (
              <li key={reason} style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.55, marginBottom: 4 }}>
                {reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {showPfoaPfosLimit ? (
        <p style={{ margin: '0 0 12px', fontSize: 14, color: '#94a3b8', lineHeight: 1.55 }}>
          {result.pfoaPfosLimitNote || PFOA_PFOS_LIMIT_EFFECTIVE_LINE}
        </p>
      ) : null}

      <p style={{ margin: '0 0 12px', fontSize: 14, color: '#94a3b8', lineHeight: 1.55 }}>
        {result.lifetimeLine || LIFETIME_EXPOSURE_LINE}
      </p>

      {rec ? (
        <div style={{ margin: '0 0 8px' }}>
          <p style={{ margin: '0 0 6px', fontSize: 15, color: '#e2e8f0', lineHeight: 1.5 }}>
            {rec.headline}
          </p>
          <p style={{ margin: '0 0 8px', fontSize: 14, color: '#cbd5e1', lineHeight: 1.6 }}>
            {rec.body}
          </p>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
            {rec.links.map((link, i) => (
              <span key={link.href}>
                {i > 0 ? ' · ' : ''}
                <Link prefetch href={link.href} style={{ color: '#67e8f9', textDecoration: 'none' }}>
                  {link.label}
                </Link>
              </span>
            ))}
          </p>
        </div>
      ) : null}
    </div>
  );
}
