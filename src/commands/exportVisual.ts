import type { LoadedStore } from "../storage/readStore.js";
import { getHotNodeIds, getWarmNodeIds } from "../memory/memoryStore.js";
import { writeVisualTree } from "../storage/writeStore.js";
import { pyramidLayout } from "../visual/pyramidLayout.js";
import { buildRelatedEdges } from "../visual/relatedEdges.js";
import chalk from "chalk";
import { findRepoRoot } from "../config/configLoader.js";
import { loadStore } from "../storage/readStore.js";

export interface ExportVisualOptions {
  root?: string;
}

export interface VisualNode {
  id: string;
  name: string;
  type: string;
  path?: string;
  summary: string;
  importance: number;
  memoryTier: "hot" | "warm" | "cold";
  tags: string[];
  position: [number, number, number];
}

export interface VisualEdge {
  source: string;
  target: string;
  kind: "structural" | "related";
}

export interface VisualTreeExport {
  nodes: VisualNode[];
  edges: VisualEdge[];
  meta: {
    generatedAt: string;
    nodeCount: number;
    edgeCount: number;
    rootId: string;
  };
}

export async function runExportVisual(
  options: ExportVisualOptions = {},
): Promise<VisualTreeExport> {
  const repoRoot = findRepoRoot(options.root ?? process.cwd());
  const store = await loadStore(repoRoot);
  const payload = buildVisualExport(store);

  const outPath = await writeVisualTree(repoRoot, payload);
  console.log(chalk.green(`Visual tree exported: ${outPath}`));
  console.log(
    chalk.gray(
      `  ${payload.nodes.length} nodes, ${payload.edges.length} edges (${payload.edges.filter((e) => e.kind === "related").length} related)`,
    ),
  );
  return payload;
}

export function buildVisualExport(store: LoadedStore): VisualTreeExport {
  const hotIds = getHotNodeIds(store.memory);
  const warmIds = getWarmNodeIds(store.memory);
  const positions = pyramidLayout(store.nodes, store.tree.rootId);
  const structuralPairs = new Set<string>();

  const visualNodes: VisualNode[] = [];
  const structuralEdges: VisualEdge[] = [];

  for (const node of store.nodes.values()) {
    let memoryTier: "hot" | "warm" | "cold" = "cold";
    if (hotIds.has(node.id)) memoryTier = "hot";
    else if (warmIds.has(node.id)) memoryTier = "warm";

    visualNodes.push({
      id: node.id,
      name: node.name,
      type: node.type,
      path: node.path,
      summary: node.summary,
      importance: node.importance,
      memoryTier,
      tags: node.tags,
      position: positions.get(node.id) ?? [0, 0, 0],
    });

    for (const childId of node.children) {
      structuralPairs.add(`${node.id}|${childId}`);
      structuralEdges.push({
        source: node.id,
        target: childId,
        kind: "structural",
      });
    }
  }

  const relatedEdges = buildRelatedEdges(store, structuralPairs);
  const edges = [...structuralEdges, ...relatedEdges];

  return {
    nodes: visualNodes,
    edges,
    meta: {
      generatedAt: new Date().toISOString(),
      nodeCount: visualNodes.length,
      edgeCount: edges.length,
      rootId: store.tree.rootId,
    },
  };
}
