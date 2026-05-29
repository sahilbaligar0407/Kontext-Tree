import type { RepoMemory } from "../types/memory.js";
import { createEmptyMemory } from "../types/memory.js";
import {
  getHotNodeIds,
  getWarmNodeIds,
  touchRecentFeature,
  touchRecentNode,
  touchRecentQuery,
} from "./hotMemory.js";

export function initMemory(): RepoMemory {
  const memory = createEmptyMemory();
  memory.cold.lastBuild = new Date().toISOString();
  return memory;
}

export function recordQuery(memory: RepoMemory, query: string): void {
  touchRecentQuery(memory, query);
}

export function recordNodeAccess(memory: RepoMemory, nodeId: string): void {
  touchRecentNode(memory, nodeId);
}

export function recordFeatureAccess(
  memory: RepoMemory,
  featureId: string,
): void {
  touchRecentFeature(memory, featureId);
}

export { getHotNodeIds, getWarmNodeIds };
