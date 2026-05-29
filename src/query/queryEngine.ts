import type { ContextPacket } from "../types/contextPacket.js";
import type { LoadedStore } from "../storage/readStore.js";
import { getHotNodeIds, getWarmNodeIds, recordQuery } from "../memory/memoryStore.js";
import { extractConcepts } from "./conceptExtractor.js";
import { buildContextPacket } from "./contextPacket.js";
import { rankCandidates } from "./ranking.js";

export function runQuery(
  queryText: string,
  store: LoadedStore,
): ContextPacket {
  const concepts = extractConcepts(queryText);
  recordQuery(store.memory, queryText);

  const hotIds = getHotNodeIds(store.memory);
  const warmIds = getWarmNodeIds(store.memory);

  const hotMatches: string[] = [];
  const warmMatches: string[] = [];
  const indexMatches: string[] = [];

  for (const concept of concepts) {
    const c = concept.toLowerCase();
    for (const nodeId of hotIds) {
      const node = store.nodes.get(nodeId);
      if (
        node &&
        (node.summary.toLowerCase().includes(c) ||
          node.name.toLowerCase().includes(c) ||
          node.path?.toLowerCase().includes(c))
      ) {
        if (!hotMatches.includes(nodeId)) hotMatches.push(nodeId);
      }
    }
    for (const nodeId of warmIds) {
      const node = store.nodes.get(nodeId);
      if (node && node.summary.toLowerCase().includes(c)) {
        if (!warmMatches.includes(nodeId)) warmMatches.push(nodeId);
      }
    }
    for (const [key, ids] of Object.entries(store.indexes.featureIndex)) {
      if (key.includes(c)) indexMatches.push(...ids);
    }
  }

  const ranked = rankCandidates(
    concepts,
    store.nodes,
    store.indexes,
    hotIds,
    warmIds,
    store.memory.hot.currentFocus,
  );

  return buildContextPacket(
    queryText,
    concepts,
    ranked,
    store.nodes,
    store.decisions,
    {
      hotMatches: [...new Set(hotMatches)],
      warmMatches: [...new Set(warmMatches)],
      indexMatches: [...new Set(indexMatches)].slice(0, 20),
    },
  );
}
