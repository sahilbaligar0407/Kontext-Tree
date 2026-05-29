import type { ContextNode } from "../types/contextNode.js";

export function buildDependencyIndex(
  nodes: Map<string, ContextNode>,
): Record<string, string[]> {
  const index: Record<string, string[]> = {};
  for (const node of nodes.values()) {
    for (const dep of [...node.imports, ...node.dependencies]) {
      const key = dep.toLowerCase();
      if (!index[key]) index[key] = [];
      if (!index[key].includes(node.id)) index[key].push(node.id);
    }
  }
  return index;
}
