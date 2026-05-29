import type { ContextNode } from "../types/contextNode.js";
import type { RepoIndexes } from "../types/indexes.js";
import type { DecisionRecord } from "../types/project.js";
import { createEmptyIndexes } from "../types/indexes.js";
import { buildDependencyIndex } from "./dependencyIndex.js";
import { buildDesignIndex } from "./designIndex.js";
import { buildFeatureIndex } from "./featureIndex.js";
import { buildPathIndex } from "./pathIndex.js";
import { buildRouteIndex } from "./routeIndex.js";
import { buildSymbolIndex } from "./symbolIndex.js";

export function buildIndexes(
  nodes: Map<string, ContextNode>,
  decisions: DecisionRecord[] = [],
): RepoIndexes {
  const indexes = createEmptyIndexes();
  indexes.pathIndex = buildPathIndex(nodes);
  indexes.symbolIndex = buildSymbolIndex(nodes);
  indexes.featureIndex = buildFeatureIndex(nodes);
  indexes.routeIndex = buildRouteIndex(nodes);
  indexes.dependencyIndex = buildDependencyIndex(nodes);
  indexes.designIndex = buildDesignIndex(decisions);
  indexes.tagIndex = buildTagIndex(nodes);
  return indexes;
}

function buildTagIndex(
  nodes: Map<string, ContextNode>,
): Record<string, string[]> {
  const index: Record<string, string[]> = {};
  for (const node of nodes.values()) {
    for (const tag of node.tags) {
      const key = tag.toLowerCase();
      if (!index[key]) index[key] = [];
      if (!index[key].includes(node.id)) index[key].push(node.id);
    }
  }
  return index;
}

/** Stub for future incremental index updates. */
export function patchIndexes(
  indexes: RepoIndexes,
  nodes: Map<string, ContextNode>,
  _changedNodeIds: string[],
  decisions: DecisionRecord[] = [],
): RepoIndexes {
  return buildIndexes(nodes, decisions);
}
