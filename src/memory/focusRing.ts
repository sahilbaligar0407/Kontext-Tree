import type { ContextNode } from "../types/contextNode.js";
import type { FocusRing, RepoMemory } from "../types/memory.js";
import type { RepoIndexes } from "../types/indexes.js";
import { getSiblings, getAncestors } from "../tree/treeTraversal.js";
import { trimFocusRings } from "./hotMemory.js";

export function buildFocusRing(
  centerNodeId: string,
  nodes: Map<string, ContextNode>,
  indexes: RepoIndexes,
  reason: string,
): FocusRing {
  const center = nodes.get(centerNodeId);
  const radius1 = new Set<string>();
  const radius2 = new Set<string>();

  if (!center) {
    return {
      centerNodeId,
      radius1: [],
      radius2: [],
      activatedAt: new Date().toISOString(),
      reason,
    };
  }

  for (const pid of center.parents) radius1.add(pid);
  for (const cid of center.children) radius1.add(cid);

  for (const imp of center.imports) {
    const depKey = imp.toLowerCase();
    for (const nid of indexes.dependencyIndex[depKey] ?? []) {
      if (nid !== centerNodeId) radius1.add(nid);
    }
  }

  for (const fid of center.relatedFeatures) {
    radius1.add(fid);
    for (const nid of indexes.featureIndex[fid.replace("feature_", "")] ?? []) {
      if (nid !== centerNodeId) radius1.add(nid);
    }
  }

  for (const rid of center.relatedFiles) radius1.add(rid);

  const siblings = getSiblings(nodes, centerNodeId);
  for (const s of siblings) radius2.add(s.id);

  for (const route of center.routes) {
    for (const nid of indexes.routeIndex[route] ?? []) {
      if (nid !== centerNodeId) radius2.add(nid);
    }
  }

  for (const tag of center.tags) {
    for (const nid of indexes.tagIndex[tag.toLowerCase()] ?? []) {
      if (nid !== centerNodeId && !radius1.has(nid)) radius2.add(nid);
    }
  }

  for (const dec of center.relatedDecisions) radius2.add(dec);

  const ancestors = getAncestors(nodes, centerNodeId);
  for (const a of ancestors.slice(0, 2)) radius2.add(a.id);

  radius1.delete(centerNodeId);
  radius2.delete(centerNodeId);
  for (const r1 of radius1) radius2.delete(r1);

  return {
    centerNodeId,
    radius1: [...radius1],
    radius2: [...radius2],
    activatedAt: new Date().toISOString(),
    reason,
  };
}

export function applyFocus(
  memory: RepoMemory,
  centerNodeId: string,
  nodes: Map<string, ContextNode>,
  indexes: RepoIndexes,
  reason: string,
): FocusRing {
  memory.hot.currentFocus = centerNodeId;
  const ring = buildFocusRing(centerNodeId, nodes, indexes, reason);
  memory.warm.focusRings[centerNodeId] = ring;
  trimFocusRings(memory);
  return ring;
}
