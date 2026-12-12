import { ReportEvidenceSummary } from './ReportEvidenceSummary';
import { CITIES } from '@/app/water/[city]/cities-data';
import { CityContaminantTable } from '@/components/CityContaminantTable';
import { CityFilterTechMatrix } from '@/components/CityFilterTechMatrix';
import { CityLegalVsSafeBanner } from '@/components/CityLegalVsSafeBanner';
import { CityLocalWaterStats } from '@/components/CityLocalWaterStats';
import { TapScoreHomePipesCta } from '@/components/TapScoreHomePipesCta';
import { buildCityContaminantDisplay } from '@/lib/city-contaminant-display';
import { resolveCityPwsid } from '@/lib/city-pwsid';
import { getCityPfasData } from '@/lib/ucmr5-city-pfas';

type Props = {
  slug: string;
  /** Dedicated pages that already show CityTapTestingSection should hide this pitch. */
  showTapScore?: boolean;
};

/** EWG-style live contaminant data, benchmarks, and filter matrix for dedicated city routes */
export function PriorityCityLiveDataBlock({ slug, showTapScore = true }: Props) {
  const cd = CITIES[slug];
  if (!cd) return null;

  const pwsid = resolveCityPwsid(slug, cd.pwsid, cd.zip);
  const pfas = getCityPfasData(pwsid);
  const contaminantRows = buildCityContaminantDisplay(slug, cd.pwsid, cd.waterProfile, 18, cd.zip, cd.state);

  return (
    <div style={{ marginBottom: 28 }}>
      <div
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: '#0891b2',
          letterSpacing: 2,
          marginBottom: 16,
          paddingBottom: 10,
          borderBottom: '1px solid #0f2336',
        }}
      >
        EPA RECORDS & HISTORICAL UCMR5 SNAPSHOT — {cd.name.toUpperCase()}
      </div>

      <ReportEvidenceSummary supplier={cd.system} pwsid={pwsid} hardness={cd.waterProfile?.hardness} />

      <CityLocalWaterStats
        cityName={cd.name}
        stateCode={cd.state}
        pwsid={pwsid}
        rows={contaminantRows}
        pfasCompoundCount={pfas?.compounds?.length ?? 0}
      />

      {contaminantRows.length > 0 ? (
        <>
          <CityLegalVsSafeBanner cityName={cd.name} />
          <CityContaminantTable
            cityName={cd.name}
            stateCode={cd.state}
            rows={contaminantRows}
            sourceNote="EPA UCMR5 PFAS plus EPA Lead and Copper Rule samples and public utility CCR profile fields. Run a ZIP report for SDWIS samples at your address."
          />
        </>
      ) : null}

      <CityFilterTechMatrix rows={contaminantRows} cityName={cd.name} />

      {showTapScore ? <TapScoreHomePipesCta page={`/water/${slug}`} /> : null}
    </div>
  );
}
