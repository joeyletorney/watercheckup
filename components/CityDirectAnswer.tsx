import type { WaterProfile } from '@/app/water/[city]/cities-data';
import type { CityPfasSnapshot } from '@/lib/city-water-score';
import { buildCityDirectAnswer } from '@/lib/city-short-answer';
import { getDataUpdatedLine, getUtilityDataAsOfLine } from '@/lib/water-data-meta';

type Props = {
  cityName: string;
  system: string;
  pwsid: string;
  zip: string;
  pfas: CityPfasSnapshot;
  waterProfile?: WaterProfile;
};

/** First-screen short answer on every city page — data-driven, no per-city copy. */
export function CityDirectAnswer(props: Props) {
  const answer = buildCityDirectAnswer(props);
  const linkStyle = { color: '#67e8f9', fontWeight: 700, textDecoration: 'underline' as const };

  return (
    <section
      aria-label={`Short answer for ${props.cityName} tap water`}
      style={{
        margin: '0 0 22px',
        padding: '16px 18px',
        background: 'rgba(8,145,178,0.08)',
        border: '1px solid rgba(8,145,178,0.35)',
        borderRadius: 12,
      }}
    >
      <p style={{ fontSize: 15, color: '#e2e8f0', lineHeight: 1.75, margin: '0 0 10px' }}>
        {answer.paragraph}
      </p>
      <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.7, margin: '0 0 12px' }}>
        {answer.caveat}
      </p>
      <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6, margin: '0 0 6px' }}>
        {getUtilityDataAsOfLine()}
      </p>
      <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6, margin: '0 0 12px' }}>
        {getDataUpdatedLine()}
      </p>
      <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
        <a href={answer.sdwisUrl} target="_blank" rel="noopener noreferrer" style={linkStyle}>
          EPA SDWIS record
        </a>
        {' · '}
        <a href={answer.echoUrl} target="_blank" rel="noopener noreferrer" style={linkStyle}>
          EPA ECHO
        </a>
        {' · '}
        <a href={answer.ccrFinderUrl} target="_blank" rel="noopener noreferrer" style={linkStyle}>
          Consumer Confidence Report finder
        </a>
      </p>
    </section>
  );
}

export default CityDirectAnswer;
