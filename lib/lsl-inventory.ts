/**
 * Lead service line inventory lookup.
 *
 * This repository does not ship EPA LCRR/LCRI (or state) service-line counts.
 * Until a sourced inventory file is added, every system is "Not reported".
 * Never invent or estimate lead / unknown line counts from city copy.
 */

export type LslInventory = {
  status: 'reported' | 'not-reported';
  leadLines?: number;
  unknownLines?: number;
  totalLines?: number;
  leadShare?: number;
  unknownShare?: number;
  highShare: boolean;
  summary: string;
  source: string;
};

export const LSL_INVENTORY_SOURCE =
  'No packaged EPA LCRR/LCRI or state service-line inventory file is in this repo.';

export const LSL_INVENTORY_COVERAGE =
  'Coverage: 0 systems. Grade cards show “Not reported” and link to EPA’s inventory search. Editorial city copy (e.g. Chicago “400,000+ lines”) is not used as a count.';

const HIGH_SHARE = 0.15;

export function getLslInventory(_pwsid?: string): LslInventory {
  return {
    status: 'not-reported',
    highShare: false,
    summary: 'Not reported',
    source: LSL_INVENTORY_SOURCE,
  };
}

export function lslHighShare(leadShare: number, unknownShare: number): boolean {
  return leadShare >= HIGH_SHARE || leadShare + unknownShare >= 0.4;
}
