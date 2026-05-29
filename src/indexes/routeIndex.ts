import type { ContextNode } from "../types/contextNode.js";

export function buildRouteIndex(
  nodes: Map<string, ContextNode>,
): Record<string, string[]> {
  const index: Record<string, string[]> = {};
  for (const node of nodes.values()) {
    for (const route of node.routes) {
      if (!index[route]) index[route] = [];
      if (!index[route].includes(node.id)) index[route].push(node.id);
    }
  }
  return index;
}
