import type { ContextNode } from "../types/contextNode.js";

export interface PyramidLayoutOptions {
  levelHeight?: number;
  baseRadius?: number;
  radiusGrowth?: number;
  maxSpread?: number;
}

const DEFAULTS: Required<PyramidLayoutOptions> = {
  levelHeight: 3,
  baseRadius: 2.5,
  radiusGrowth: 1.0,
  maxSpread: 20,
};

export function pyramidLayout(
  nodes: Map<string, ContextNode>,
  rootId: string,
  options: PyramidLayoutOptions = {},
): Map<string, [number, number, number]> {
  const opts = { ...DEFAULTS, ...options };
  const positions = new Map<string, [number, number, number]>();
  const childrenByParent = buildChildrenMap(nodes);

  const queue: Array<{
    id: string;
    depth: number;
    px: number;
    py: number;
    pz: number;
  }> = [{ id: rootId, depth: 0, px: 0, py: 0, pz: 0 }];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const { id, depth, px, py, pz } = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);

    const node = nodes.get(id);
    if (!node) continue;

    positions.set(id, [px, py, pz]);

    const children = getSortedChildren(childrenByParent, id);
    const n = children.length;
    if (n === 0) continue;

    const ringRadius = opts.baseRadius + depth * opts.radiusGrowth;

    children.forEach((child, i) => {
      const angle = (2 * Math.PI * i) / n + depth * 0.3;
      const cx = px + ringRadius * Math.cos(angle);
      const cy = py - opts.levelHeight;
      const cz = pz + ringRadius * Math.sin(angle);
      queue.push({ id: child.id, depth: depth + 1, px: cx, py: cy, pz: cz });
    });
  }

  placeFeatureNodes(nodes, rootId, positions, opts);
  normalizeSpread(positions, opts.maxSpread);

  for (const node of nodes.values()) {
    if (!positions.has(node.id)) {
      positions.set(node.id, [0, -opts.levelHeight * 2, 0]);
    }
  }

  return positions;
}

function buildChildrenMap(
  nodes: Map<string, ContextNode>,
): Map<string, ContextNode[]> {
  const map = new Map<string, ContextNode[]>();
  for (const node of nodes.values()) {
    for (const parentId of node.parents) {
      if (!map.has(parentId)) map.set(parentId, []);
      map.get(parentId)!.push(node);
    }
  }
  return map;
}

function getSortedChildren(
  childrenByParent: Map<string, ContextNode[]>,
  parentId: string,
): ContextNode[] {
  const children = childrenByParent.get(parentId) ?? [];
  return [...children].sort((a, b) => a.name.localeCompare(b.name));
}

function placeFeatureNodes(
  nodes: Map<string, ContextNode>,
  rootId: string,
  positions: Map<string, [number, number, number]>,
  opts: Required<PyramidLayoutOptions>,
): void {
  const features = [...nodes.values()].filter((n) => n.type === "feature");
  const rootPos = positions.get(rootId) ?? [0, 0, 0];
  const featureRing = opts.baseRadius + opts.radiusGrowth * 1.5;
  const featureY = rootPos[1] - opts.levelHeight * 1.5;

  features.forEach((feature, i) => {
    if (positions.has(feature.id)) return;
    const angle = (2 * Math.PI * i) / Math.max(features.length, 1);
    positions.set(feature.id, [
      rootPos[0] + featureRing * Math.cos(angle),
      featureY,
      rootPos[2] + featureRing * Math.sin(angle),
    ]);
  });
}

function normalizeSpread(
  positions: Map<string, [number, number, number]>,
  maxSpread: number,
): void {
  let maxDist = 0;
  for (const [x, , z] of positions.values()) {
    maxDist = Math.max(maxDist, Math.hypot(x, z));
  }
  if (maxDist <= maxSpread || maxDist === 0) return;

  const scale = maxSpread / maxDist;
  for (const [id, [x, y, z]] of positions) {
    positions.set(id, [x * scale, y, z * scale]);
  }
}

export function getNodeDepth(
  nodes: Map<string, ContextNode>,
  rootId: string,
  nodeId: string,
): number {
  let depth = 0;
  let current = nodes.get(nodeId);
  const visited = new Set<string>();
  while (current && current.parents.length > 0 && !visited.has(current.id)) {
    visited.add(current.id);
    depth++;
    current = nodes.get(current.parents[0]);
    if (current?.id === rootId) break;
  }
  return depth;
}
