import type { RepoMemory } from "../types/memory.js";

const LIMITS = {
  recentNodes: 50,
  recentQueries: 20,
  recentFeatures: 10,
  focusRings: 10,
};

export function touchRecentNode(memory: RepoMemory, nodeId: string): void {
  memory.hot.recentNodes = [
    nodeId,
    ...memory.hot.recentNodes.filter((id) => id !== nodeId),
  ].slice(0, LIMITS.recentNodes);
}

export function touchRecentQuery(memory: RepoMemory, query: string): void {
  memory.hot.recentQueries = [
    query,
    ...memory.hot.recentQueries.filter((q) => q !== query),
  ].slice(0, LIMITS.recentQueries);
}

export function touchRecentFeature(memory: RepoMemory, featureId: string): void {
  memory.hot.recentFeatures = [
    featureId,
    ...memory.hot.recentFeatures.filter((id) => id !== featureId),
  ].slice(0, LIMITS.recentFeatures);
}

export function trimFocusRings(memory: RepoMemory): void {
  const entries = Object.entries(memory.warm.focusRings);
  if (entries.length <= LIMITS.focusRings) return;
  const sorted = entries.sort(
    (a, b) =>
      new Date(b[1].activatedAt).getTime() -
      new Date(a[1].activatedAt).getTime(),
  );
  memory.warm.focusRings = Object.fromEntries(
    sorted.slice(0, LIMITS.focusRings),
  );
}

export function getHotNodeIds(memory: RepoMemory): Set<string> {
  const ids = new Set<string>(memory.hot.recentNodes);
  if (memory.hot.currentFocus) ids.add(memory.hot.currentFocus);
  return ids;
}

export function getWarmNodeIds(memory: RepoMemory): Set<string> {
  const ids = new Set<string>();
  for (const ring of Object.values(memory.warm.focusRings)) {
    ring.radius1.forEach((id) => ids.add(id));
    ring.radius2.forEach((id) => ids.add(id));
  }
  return ids;
}
