import type { ContextNode } from "../types/contextNode.js";
import type { LoadedStore } from "../storage/readStore.js";
import type { VisualEdge } from "../commands/exportVisual.js";

export function buildRelatedEdges(
  store: LoadedStore,
  structuralPairs: Set<string>,
): VisualEdge[] {
  const edges: VisualEdge[] = [];
  const seen = new Set<string>();

  const addRelated = (fromId: string, toId: string) => {
    if (!store.nodes.has(toId)) return;
    if (
      structuralPairs.has(`${fromId}|${toId}`) ||
      structuralPairs.has(`${toId}|${fromId}`)
    ) {
      return;
    }
    const key = [fromId, toId].sort().join("|");
    if (seen.has(key)) return;
    seen.add(key);
    edges.push({ source: fromId, target: toId, kind: "related" });
  };

  for (const node of store.nodes.values()) {
    for (const targetId of [
      ...node.relatedFiles,
      ...node.relatedFeatures,
      ...node.relatedDecisions,
    ]) {
      addRelated(node.id, targetId);
    }
  }

  addSameFeaturePairs(store, addRelated);
  addImportEdges(store, addRelated);

  return edges;
}

function addSameFeaturePairs(
  store: LoadedStore,
  addRelated: (from: string, to: string) => void,
): void {
  const featureToFiles = new Map<string, string[]>();

  for (const node of store.nodes.values()) {
    if (node.type !== "file" && node.type !== "config") continue;
    for (const fid of node.relatedFeatures) {
      if (!featureToFiles.has(fid)) featureToFiles.set(fid, []);
      featureToFiles.get(fid)!.push(node.id);
    }
  }

  for (const fileIds of featureToFiles.values()) {
    const unique = [...new Set(fileIds)];
    let pairsAdded = 0;
    for (let i = 0; i < unique.length && pairsAdded < 3; i++) {
      for (let j = i + 1; j < unique.length && pairsAdded < 3; j++) {
        addRelated(unique[i], unique[j]);
        pairsAdded++;
      }
    }
  }
}

function addImportEdges(
  store: LoadedStore,
  addRelated: (from: string, to: string) => void,
): void {
  const pathIndex = store.indexes.pathIndex;

  for (const node of store.nodes.values()) {
    if (node.type !== "file" && node.type !== "config") continue;
    for (const imp of node.imports) {
      const normalized = imp.replace(/^\.\/?/, "").replace(/^\.\.\//, "");
      for (const [path, targetId] of Object.entries(pathIndex)) {
        if (targetId === node.id) continue;
        if (
          path.endsWith(normalized) ||
          path.includes(normalized) ||
          path.endsWith(`${normalized}.ts`) ||
          path.endsWith(`${normalized}.tsx`)
        ) {
          addRelated(node.id, targetId);
        }
      }
    }
  }
}
