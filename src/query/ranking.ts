import type { ContextNode } from "../types/contextNode.js";
import type { RepoIndexes } from "../types/indexes.js";
import { SCORE_WEIGHTS, applyImportancePenalty } from "../memory/memoryScoring.js";

export interface RankedCandidate {
  nodeId: string;
  score: number;
  reason: string;
}

export function rankCandidates(
  concepts: string[],
  nodes: Map<string, ContextNode>,
  indexes: RepoIndexes,
  hotIds: Set<string>,
  warmIds: Set<string>,
  currentFocus: string | null,
): RankedCandidate[] {
  const scores = new Map<string, { score: number; reasons: string[] }>();

  const addScore = (nodeId: string, points: number, reason: string) => {
    const existing = scores.get(nodeId) ?? { score: 0, reasons: [] };
    existing.score += points;
    if (!existing.reasons.includes(reason)) existing.reasons.push(reason);
    scores.set(nodeId, existing);
  };

  for (const concept of concepts) {
    const c = concept.toLowerCase();

    for (const [path, nodeId] of Object.entries(indexes.pathIndex)) {
      if (path.toLowerCase().includes(c)) {
        addScore(nodeId, SCORE_WEIGHTS.exactPath, `path match: ${concept}`);
      }
    }

    for (const [sym, nodeIds] of Object.entries(indexes.symbolIndex)) {
      if (sym.toLowerCase() === c || sym.toLowerCase().includes(c)) {
        for (const nid of nodeIds) {
          addScore(
            nid,
            sym.toLowerCase() === c
              ? SCORE_WEIGHTS.exactSymbol
              : SCORE_WEIGHTS.exactSymbol * 0.6,
            `symbol match: ${sym}`,
          );
        }
      }
    }

    for (const [feature, nodeIds] of Object.entries(indexes.featureIndex)) {
      if (feature.includes(c) || c.includes(feature)) {
        for (const nid of nodeIds) {
          addScore(nid, SCORE_WEIGHTS.featureMatch, `feature: ${feature}`);
        }
      }
    }

    for (const [tag, nodeIds] of Object.entries(indexes.tagIndex)) {
      if (tag.includes(c)) {
        for (const nid of nodeIds) {
          addScore(nid, SCORE_WEIGHTS.tagMatch, `tag: ${tag}`);
        }
      }
    }

    for (const [route, nodeIds] of Object.entries(indexes.routeIndex)) {
      if (route.toLowerCase().includes(c)) {
        for (const nid of nodeIds) {
          addScore(nid, SCORE_WEIGHTS.routeMatch, `route: ${route}`);
        }
      }
    }

    for (const node of nodes.values()) {
      if (node.summary.toLowerCase().includes(c)) {
        addScore(node.id, SCORE_WEIGHTS.summaryKeyword, `summary: ${concept}`);
      }
      if (node.name.toLowerCase().includes(c)) {
        addScore(node.id, SCORE_WEIGHTS.summaryKeyword + 5, `name: ${concept}`);
      }
    }
  }

  for (const nodeId of hotIds) {
    addScore(nodeId, SCORE_WEIGHTS.hotBonus, "hot memory");
  }
  for (const nodeId of warmIds) {
    if (!hotIds.has(nodeId)) {
      addScore(nodeId, SCORE_WEIGHTS.warmBonus, "warm focus ring");
    }
  }

  if (currentFocus) {
    const focusNode = nodes.get(currentFocus);
    if (focusNode) {
      for (const imp of focusNode.imports) {
        for (const nid of indexes.dependencyIndex[imp.toLowerCase()] ?? []) {
          addScore(nid, SCORE_WEIGHTS.dependencyBonus, "focus dependency");
        }
      }
    }
  }

  const results: RankedCandidate[] = [];
  for (const [nodeId, { score, reasons }] of scores) {
    const node = nodes.get(nodeId);
    if (!node) continue;
    const finalScore = applyImportancePenalty(
      score,
      node.importance,
      node.metadata.collapsed ?? false,
    );
    if (finalScore > 0) {
      results.push({
        nodeId,
        score: finalScore,
        reason: reasons.slice(0, 3).join("; "),
      });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}
