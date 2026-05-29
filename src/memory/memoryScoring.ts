export const SCORE_WEIGHTS = {
  exactPath: 100,
  exactSymbol: 100,
  featureMatch: 55,
  tagMatch: 45,
  routeMatch: 50,
  summaryKeyword: 20,
  hotBonus: 30,
  warmBonus: 15,
  dependencyBonus: 10,
  siblingBonus: 5,
  lowImportancePenalty: -25,
  collapsedPenalty: -40,
};

export function applyImportancePenalty(
  score: number,
  importance: number,
  collapsed: boolean,
): number {
  if (collapsed) return score + SCORE_WEIGHTS.collapsedPenalty;
  if (importance < 0.3) return score + SCORE_WEIGHTS.lowImportancePenalty;
  return score;
}
