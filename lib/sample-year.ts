/**
 * Parse a sample / monitoring year from notes. Never treat a retrieval or
 * download date ("retrieved Dec 2, 2026") as a sample year.
 */

const RECENCY_REFERENCE_YEAR = 2026;

export function yearFromNote(note: string, source = ''): number | null {
  const blob = `${note} ${source}`;
  const stripped = blob
    .replace(/\b(retrieved|accessed|downloaded|pulled|fetched|as of)\b[^.]{0,40}/gi, ' ')
    .replace(/\bSAR id\b[^.]{0,20}/gi, ' ');

  const range = stripped.match(/((?:19|20)\d{2})\s*[–-]\s*((?:19|20)\d{2})/);
  if (range) {
    const a = Number(range[1]);
    const b = Number(range[2]);
    if (a >= 2015 && b >= a && b <= RECENCY_REFERENCE_YEAR + 1) {
      return Math.round((a + b) / 2);
    }
  }
  const iso = stripped.match(/\b(20[1-3]\d)-(0[1-9]|1[0-2])\b/);
  if (iso) {
    const y = Number(iso[1]);
    if (y >= 2016 && y <= RECENCY_REFERENCE_YEAR + 2) return y;
  }
  const single = stripped.match(/\b(20[1-2]\d)\b/);
  if (single) {
    const y = Number(single[1]);
    if (y >= 2016 && y <= RECENCY_REFERENCE_YEAR + 1) return y;
  }
  if (/ucmr/i.test(blob)) return 2024;
  return null;
}
