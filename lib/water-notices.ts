import noticesRaw from '@/data/water-notices.json';
import type { WaterNotice } from '@/lib/grade-model';

type FileShape = {
  generatedAt?: string;
  notices: Array<{
    pwsid: string;
    kind: 'boil-water' | 'do-not-drink';
    startIso: string;
    endIso?: string | null;
    source: string;
  }>;
};

const FILE = noticesRaw as FileShape;

export function getWaterNotices(pwsid?: string): WaterNotice[] {
  const all: WaterNotice[] = (FILE.notices ?? []).map((n) => ({
    pwsid: n.pwsid.trim().toUpperCase(),
    kind: n.kind,
    startIso: n.startIso,
    endIso: n.endIso ?? null,
    source: n.source,
  }));
  if (!pwsid) return all;
  const id = pwsid.trim().toUpperCase();
  return all.filter((n) => n.pwsid === id);
}
