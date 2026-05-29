import type { ContextNode } from "../types/contextNode.js";
import { normalizePath } from "../storage/paths.js";

export function buildPathIndex(
  nodes: Map<string, ContextNode>,
): Record<string, string> {
  const index: Record<string, string> = {};
  for (const node of nodes.values()) {
    if (node.path && node.path !== ".") {
      index[normalizePath(node.path)] = node.id;
    }
  }
  return index;
}
