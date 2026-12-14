/**
 * EPA April 2024 PFAS NPDWR scoring. If the proposed rescission of PFHxS,
 * PFNA, HFPO-DA, and the Hazard Index is finalized, set
 * `scoreMixtureInFactorD` to false so those signals move to Factor B
 * (health goals) and Factor D scores only PFOA / PFOS.
 */
export type PfasGradeConfig = {
  /** PFOA and PFOS stay in Factor D either way. */
  scoreMixtureInFactorD: boolean;
  pfoaPfosLimitPpt: number;
  pfoaPfosCMinusPpt: number;
  hbwcPpt: Record<'pfhxs' | 'pfna' | 'hfpo-da' | 'pfbs', number>;
};

export const PFAS_GRADE_CONFIG: PfasGradeConfig = {
  scoreMixtureInFactorD: true,
  pfoaPfosLimitPpt: 4,
  pfoaPfosCMinusPpt: 12,
  hbwcPpt: {
    pfhxs: 10,
    pfna: 10,
    'hfpo-da': 10,
    pfbs: 2000,
  },
};
