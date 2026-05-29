import type { ContextNode } from "../types/contextNode.js";

export function getAncestors(
  nodes: Map<string, ContextNode>,
  nodeId: string,
): ContextNode[] {
  const ancestors: ContextNode[] = [];
  const visited = new Set<string>();
  let current = nodes.get(nodeId);
  while (current && current.parents.length > 0) {
    const parentId = current.parents[0];
    if (visited.has(parentId)) break;
    visited.add(parentId);
    const parent = nodes.get(parentId);
    if (!parent) break;
    ancestors.push(parent);
    current = parent;
  }
  return ancestors;
}

export function getSiblings(
  nodes: Map<string, ContextNode>,
  nodeId: string,
): ContextNode[] {
  const node = nodes.get(nodeId);
  if (!node || node.parents.length === 0) return [];
  const parent = nodes.get(node.parents[0]);
  if (!parent) return [];
  return parent.children
    .filter((id) => id !== nodeId)
    .map((id) => nodes.get(id))
    .filter((n): n is ContextNode => !!n);
}

export function getDescendants(
  nodes: Map<string, ContextNode>,
  nodeId: string,
  maxDepth = 2,
): ContextNode[] {
  const result: ContextNode[] = [];
  const queue: Array<{ id: string; depth: number }> = [{ id: nodeId, depth: 0 }];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const { id, depth } = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    const node = nodes.get(id);
    if (!node) continue;
    if (depth > 0) result.push(node);
    if (depth >= maxDepth) continue;
    for (const childId of node.children) {
      queue.push({ id: childId, depth: depth + 1 });
    }
  }
  return result;
}

export function linkParentChild(
  nodes: Map<string, ContextNode>,
  parentId: string,
  childId: string,
): void {
  const parent = nodes.get(parentId);
  const child = nodes.get(childId);
  if (!parent || !child) return;
  if (!parent.children.includes(childId)) parent.children.push(childId);
  if (!child.parents.includes(parentId)) child.parents.push(parentId);
}
