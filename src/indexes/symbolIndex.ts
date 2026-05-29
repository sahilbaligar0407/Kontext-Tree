import type { ContextNode } from "../types/contextNode.js";

export function buildSymbolIndex(
  nodes: Map<string, ContextNode>,
): Record<string, string[]> {
  const index: Record<string, string[]> = {};
  for (const node of nodes.values()) {
    for (const sym of [...node.symbols, ...node.exports]) {
      if (!sym) continue;
      if (!index[sym]) index[sym] = [];
      if (!index[sym].includes(node.id)) index[sym].push(node.id);
    }
  }
  return index;
}
