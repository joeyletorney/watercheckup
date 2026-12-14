import type { Metadata } from 'next';
import {
  computeCityWaterScore,
  type CityPfasSnapshot,
  type ScoreWaterProfile,
  type WaterScoreResult,
} from './city-water-score';
import { getCtrSerpOverride } from './ctr-serp-seo';
import {
  isUngraded,
  NOT_ENOUGH_EPA_DATA_LABEL,
  PUBLIC_WATER_GRADE_CEILING,
  PUBLIC_WATER_GRADE_CEILING_LABEL,
} from './water-grade';
import {
  buildCitySeoDescription,
  buildCitySeoTitle,
  citySeoDisplayName,
} from './serp-copy';

type CityRecord = {
  name: string;
  state: string;
  system?: string;
  issues: string[];
  urgency: 'high' | 'medium' | 'low';
  waterProfile?: ScoreWaterProfile;
};

export {
  buildCityPageH1,
  buildCitySeoDescription,
  buildCitySeoTitle,
  citySeoDisplayName,
} from './serp-copy';

/** Default SERP copy for city pages without a hand-tuned override */
export function buildDefaultCitySeoTitle(cityName: string): string {
  return buildCitySeoTitle(cityName);
}

export function buildDefaultCitySeoDescription(cityName: string): string {
  return buildCitySeoDescription({
    cityName,
    system: cityName,
    issues: [],
    pfas: null,
  });
}

/** WebPage additionalProperty nodes for the city grade (never A-range). */
export function buildCityWaterScoreJsonLd(result: WaterScoreResult): Array<{
  '@type': 'PropertyValue';
  name: string;
  value: string | number;
  description?: string;
}> {
  const ceilingNote = result.grade === PUBLIC_WATER_GRADE_CEILING
    ? PUBLIC_WATER_GRADE_CEILING_LABEL
    : undefined;
  const nodes: Array<{
    '@type': 'PropertyValue';
    name: string;
    value: string | number;
    description?: string;
  }> = [
    {
      '@type': 'PropertyValue',
      name: 'Water Safety Grade',
      value: isUngraded(result.grade) ? NOT_ENOUGH_EPA_DATA_LABEL : result.grade,
      ...(ceilingNote ? { description: ceilingNote } : {}),
    },
  ];
  if (!isUngraded(result.grade) && result.score != null) {
    nodes.push({
      '@type': 'PropertyValue',
      name: 'Water Safety Score',
      value: result.score,
    });
  }
  nodes.push(
    {
      '@type': 'PropertyValue',
      name: 'Health grade',
      value: result.health.grade,
    },
    {
      '@type': 'PropertyValue',
      name: 'Compliance grade',
      value: result.compliance.grade,
    },
    {
      '@type': 'PropertyValue',
      name: 'Cosmetic grade',
      value: result.cosmetic.grade,
    },
  );
  return nodes;
}

export function buildCityPageMetadata(
  slug: string,
  city: CityRecord,
  pfas: CityPfasSnapshot,
  _prioritySeo?: { title: string; description: string }
): Metadata {
  const ws = computeCityWaterScore(city, pfas);
  const canonical = `https://watercheckup.com/water/${slug}`;
  const displayName = citySeoDisplayName(slug, city.name);

  const generatedTitle = buildCitySeoTitle(displayName);
  const generatedDescription = buildCitySeoDescription({
    cityName: displayName,
    system: city.system ?? city.name,
    issues: city.issues,
    pfas,
    grade: ws.grade,
  });

  const ctr = getCtrSerpOverride(`/water/${slug}`);
  const title = ctr?.title ?? generatedTitle;
  const description = ctr?.description ?? generatedDescription;
  const ogScore = isUngraded(ws.grade) || ws.score == null ? '' : String(ws.score);
  const ogGrade = isUngraded(ws.grade) ? '—' : ws.grade;
  const ogQuery = `city=${encodeURIComponent(city.name + ', ' + city.state)}&score=${ogScore}&grade=${encodeURIComponent(ogGrade)}&violations=${pfas?.violations ?? 0}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      images: [
        {
          url: `https://watercheckup.com/api/og?${ogQuery}`,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      title,
      description,
      card: 'summary_large_image',
    },
  };
}
