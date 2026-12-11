/**
 * Inactive or superseded PWSIDs. Dayton's city page used OH5700722 (inactive);
 * the active community system is OH5703512.
 */

export type PwsSuccessor = {
  active: false;
  successor: string;
  name: string;
};

export const PWS_SUCCESSORS: Record<string, PwsSuccessor> = {
  OH5700722: {
    active: false,
    successor: 'OH5703512',
    name: 'City of Dayton (active community system)',
  },
};

export function resolveActivePwsid(pwsid: string): string {
  const id = pwsid.trim().toUpperCase();
  return PWS_SUCCESSORS[id]?.successor ?? id;
}

export function isInactivePwsid(pwsid: string): boolean {
  return Boolean(PWS_SUCCESSORS[pwsid.trim().toUpperCase()]);
}
