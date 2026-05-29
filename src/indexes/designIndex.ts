import type { DecisionRecord } from "../types/project.js";

export function buildDesignIndex(
  decisions: DecisionRecord[],
): Record<string, string[]> {
  const index: Record<string, string[]> = {};
  for (const d of decisions) {
    const tokens = [
      ...d.tags,
      ...d.summary.toLowerCase().split(/\W+/).filter((w) => w.length > 3),
    ];
    for (const token of tokens) {
      if (!index[token]) index[token] = [];
      if (!index[token].includes(d.id)) index[token].push(d.id);
    }
  }
  return index;
}
