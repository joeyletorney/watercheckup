import { ImageResponse } from 'next/og';
import {
  STATE_OF_TAP_WATER_2026_TITLE,
  formatCount,
  getStateOfTapWater2026,
} from '@/lib/state-of-tap-water-2026';

export const alt = STATE_OF_TAP_WATER_2026_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function StateOfTapWaterOgImage() {
  const study = getStateOfTapWater2026();
  const pfas = `${formatCount(study.ucmr5.pfoaOrPfosOver4)} / ${formatCount(study.ucmr5.systemCount)}`;
  const cities = `${formatCount(study.cities.pfoaOrPfosOver4)} / ${formatCount(study.cities.withUcmr5)}`;
  const lead = `${formatCount(study.cities.leadOver15)} / ${formatCount(study.cities.withLcr)}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          background: 'linear-gradient(135deg, #040d14 0%, #071525 60%, #040d14 100%)',
          display: 'flex',
          flexDirection: 'column',
          padding: '52px 72px',
          fontFamily: 'sans-serif',
          color: '#e2e8f0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 36 }}>
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              display: 'flex',
              flexShrink: 0,
              whiteSpace: 'nowrap',
              letterSpacing: 0,
            }}
          >
            <span style={{ color: '#f1f5f9', margin: 0, padding: 0 }}>Water</span>
            <span style={{ color: '#22d3ee', margin: 0, padding: 0 }}>Checkup</span>
          </div>
          <div
            style={{
              fontSize: 14,
              padding: '4px 12px',
              background: 'rgba(8,145,178,0.2)',
              border: '1px solid rgba(8,145,178,0.4)',
              borderRadius: 20,
              color: '#38bdf8',
              fontWeight: 700,
              display: 'flex',
            }}
          >
            ANNUAL DATA STUDY · 2026
          </div>
        </div>
        <div style={{ fontSize: 54, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.1, display: 'flex', marginBottom: 16 }}>
          {STATE_OF_TAP_WATER_2026_TITLE}
        </div>
        <div style={{ fontSize: 22, color: '#94a3b8', display: 'flex', marginBottom: 40 }}>
          Computed from EPA UCMR5 and LCR snapshots in the WaterCheckup files
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          {[
            { value: pfas, label: 'UCMR5 systems with PFOA or PFOS > 4 ppt' },
            { value: cities, label: 'City guides with PFOA or PFOS > 4 ppt' },
            { value: lead, label: 'City guides with lead 90th > 15 ppb' },
          ].map((card) => (
            <div
              key={card.label}
              style={{
                flex: 1,
                background: '#0d2240',
                border: '1px solid #1a3a5c',
                borderRadius: 16,
                padding: '22px 20px',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 900, color: '#67e8f9', display: 'flex' }}>{card.value}</div>
              <div style={{ fontSize: 16, color: '#e2e8f0', marginTop: 8, lineHeight: 1.35, display: 'flex' }}>
                {card.label}
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: 20 }}>
          <div style={{ display: 'flex' }}>Joe Letorney · watercheckup.com</div>
          <div style={{ display: 'flex' }}>Cite this study</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
