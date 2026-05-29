import type { ContextNode } from "../types/contextNode.js";

export function buildFeatureIndex(
  nodes: Map<string, ContextNode>,
): Record<string, string[]> {
  const index: Record<string, string[]> = {};
  for (const node of nodes.values()) {
    if (node.type === "feature") {
      const key = node.name.toLowerCase();
      index[key] = node.children.length > 0 ? [...node.children] : [node.id];
    }
    for (const fid of node.relatedFeatures) {
      const key = fid.replace("feature_", "").replace(/_/g, "-");
      if (!index[key]) index[key] = [];
      if (!index[key].includes(node.id)) index[key].push(node.id);
    }
  }
  return index;
}
