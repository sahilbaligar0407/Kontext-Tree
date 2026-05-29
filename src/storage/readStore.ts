import fs from "fs-extra";
import type { ContextNode } from "../types/contextNode.js";
import type { ContextPacket } from "../types/contextPacket.js";
import type { RepoIndexes } from "../types/indexes.js";
import type { RepoMemory } from "../types/memory.js";
import type { DecisionRecord, ProjectMeta, TreeMeta } from "../types/project.js";
import { createEmptyIndexes } from "../types/indexes.js";
import { createEmptyMemory } from "../types/memory.js";
import {
  contextPacketSchema,
  indexesSchema,
  memorySchema,
  nodesFileSchema,
  projectSchema,
  treeSchema,
} from "../types/schemas.js";
import { getStorePaths } from "./paths.js";

export interface LoadedStore {
  project: ProjectMeta;
  tree: TreeMeta;
  nodes: Map<string, ContextNode>;
  indexes: RepoIndexes;
  memory: RepoMemory;
  fileHashes: Record<string, string>;
  decisions: DecisionRecord[];
}

export async function storeExists(repoRoot: string): Promise<boolean> {
  const paths = getStorePaths(repoRoot);
  return fs.pathExists(paths.nodes);
}

export async function loadStore(repoRoot: string): Promise<LoadedStore> {
  const paths = getStorePaths(repoRoot);
  if (!(await fs.pathExists(paths.nodes))) {
    throw new Error(
      "No .repomind context found. Run `repomind build` first.",
    );
  }

  const [
    projectRaw,
    treeRaw,
    nodesRaw,
    indexesRaw,
    memoryRaw,
    hashesRaw,
  ] = await Promise.all([
    fs.readJson(paths.project),
    fs.readJson(paths.tree),
    fs.readJson(paths.nodes),
    fs.readJson(paths.indexes),
    fs.readJson(paths.memory),
    fs.readJson(paths.fileHashes),
  ]);

  const nodesParsed = nodesFileSchema.safeParse(nodesRaw);
  const nodes = new Map<string, ContextNode>();
  if (nodesParsed.success) {
    for (const [id, node] of Object.entries(nodesParsed.data)) {
      nodes.set(id, node as ContextNode);
    }
  } else {
    for (const [id, node] of Object.entries(nodesRaw as Record<string, ContextNode>)) {
      nodes.set(id, node);
    }
  }

  return {
    project: projectSchema.safeParse(projectRaw).success
      ? projectSchema.parse(projectRaw)
      : (projectRaw as ProjectMeta),
    tree: treeSchema.safeParse(treeRaw).success
      ? treeSchema.parse(treeRaw)
      : (treeRaw as TreeMeta),
    nodes,
    indexes: indexesSchema.safeParse(indexesRaw).success
      ? indexesSchema.parse(indexesRaw)
      : (indexesRaw as RepoIndexes),
    memory: memorySchema.safeParse(memoryRaw).success
      ? memorySchema.parse(memoryRaw)
      : (memoryRaw as RepoMemory),
    fileHashes: hashesRaw as Record<string, string>,
    decisions: await loadDecisions(paths.decisions),
  };
}

export async function loadMinimal(repoRoot: string): Promise<{
  indexes: RepoIndexes;
  memory: RepoMemory;
  nodes: Map<string, ContextNode>;
  decisions: DecisionRecord[];
}> {
  const store = await loadStore(repoRoot);
  return {
    indexes: store.indexes,
    memory: store.memory,
    nodes: store.nodes,
    decisions: store.decisions,
  };
}

export async function loadContextPacket(
  repoRoot: string,
): Promise<ContextPacket | null> {
  const paths = getStorePaths(repoRoot);
  if (!(await fs.pathExists(paths.latestQuery))) return null;
  const raw = await fs.readJson(paths.latestQuery);
  const parsed = contextPacketSchema.safeParse(raw);
  return parsed.success ? parsed.data : (raw as ContextPacket);
}

async function loadDecisions(filePath: string): Promise<DecisionRecord[]> {
  if (!(await fs.pathExists(filePath))) return [];
  const content = await fs.readFile(filePath, "utf-8");
  const lines = content.split("\n").filter((l) => l.trim());
  return lines.map((line) => JSON.parse(line) as DecisionRecord);
}

export function createEmptyStore(repoRoot: string): LoadedStore {
  return {
    project: {
      name: "Unknown",
      root: repoRoot,
      version: "1.0.0",
      generatedAt: new Date().toISOString(),
      lastBuild: "",
      stats: {
        filesScanned: 0,
        filesIgnored: 0,
        foldersCollapsed: 0,
        nodesCreated: 0,
        featuresDetected: 0,
      },
    },
    tree: { rootId: "node_project", nodeCount: 0 },
    nodes: new Map(),
    indexes: createEmptyIndexes(),
    memory: createEmptyMemory(),
    fileHashes: {},
    decisions: [],
  };
}
