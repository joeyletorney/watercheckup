import {
  ANNAPOLIS_CCR_URL,
  ANNE_ARUNDEL_CCR_URL,
  BALTIMORE_DPW_WATER_REPORT_URL,
  WSSC_WATER_QUALITY_REPORT_URL,
} from '@/lib/city-water-testing';
import { EPA_CCR_OVERVIEW_URL, EPA_SERVICE_LINE_INVENTORY_URL } from '@/lib/certified-labs';

export { EPA_CCR_OVERVIEW_URL, EPA_SERVICE_LINE_INVENTORY_URL };

/** Utility CCR URLs opened this pass (HTTP 200 or a redirect to the current report). */
export const VERIFIED_UTILITY_CCR: Record<string, { href: string; label: string }> = {
  gaithersburg: { href: WSSC_WATER_QUALITY_REPORT_URL, label: 'WSSC Water quality report (CCR)' },
  'silver-spring': { href: WSSC_WATER_QUALITY_REPORT_URL, label: 'WSSC Water quality report (CCR)' },
  bethesda: { href: WSSC_WATER_QUALITY_REPORT_URL, label: 'WSSC Water quality report (CCR)' },
  baltimore: { href: BALTIMORE_DPW_WATER_REPORT_URL, label: 'Baltimore DPW Water Quality Report' },
  annapolis: { href: ANNAPOLIS_CCR_URL, label: 'City of Annapolis 2025 Water Quality Report' },
  'maryland-city-anne-arundel-co': {
    href: ANNE_ARUNDEL_CCR_URL,
    label: 'Anne Arundel County drinking water quality reports',
  },
};

export function verifiedUtilityCcr(slug: string): { href: string; label: string } | undefined {
  return VERIFIED_UTILITY_CCR[slug];
}

/** Internal CCR finder (opens EPA’s tool on EPA.gov). Prefer epa.gov/ccr as the public landing page. */
export const INTERNAL_CCR_FINDER_PATH = '/epa/ccr-finder';
