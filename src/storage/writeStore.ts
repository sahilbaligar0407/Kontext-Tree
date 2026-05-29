import fs from "fs-extra";
import type { ContextNode } from "../types/contextNode.js";
import type { ContextPacket } from "../types/contextPacket.js";
import type { RepoIndexes } from "../types/indexes.js";
import type { RepoMemory } from "../types/memory.js";
import type { DecisionRecord, ProjectMeta, TreeMeta } from "../types/project.js";
import { getStorePaths } from "./paths.js";

export interface StoreWritePayload {
  project: ProjectMeta;
  tree: TreeMeta;
  nodes: Map<string, ContextNode>;
  indexes: RepoIndexes;
  memory: RepoMemory;
  fileHashes: Record<string, string>;
  decisions: DecisionRecord[];
}

export async function writeStore(
  repoRoot: string,
  payload: StoreWritePayload,
): Promise<string> {
  const paths = getStorePaths(repoRoot);
  await fs.ensureDir(paths.base);
  await fs.ensureDir(paths.packetsDir);
  await fs.ensureDir(paths.nodesDir);

  const nodesObj: Record<string, ContextNode> = {};
  for (const [id, node] of payload.nodes) {
    nodesObj[id] = node;
  }

  await Promise.all([
    fs.writeJson(paths.project, payload.project, { spaces: 2 }),
    fs.writeJson(paths.tree, payload.tree, { spaces: 2 }),
    fs.writeJson(paths.nodes, nodesObj, { spaces: 2 }),
    fs.writeJson(paths.indexes, payload.indexes, { spaces: 2 }),
    fs.writeJson(paths.memory, payload.memory, { spaces: 2 }),
    fs.writeJson(paths.fileHashes, payload.fileHashes, { spaces: 2 }),
    writeDecisions(paths.decisions, payload.decisions),
  ]);

  return paths.base;
}

async function writeDecisions(
  filePath: string,
  decisions: DecisionRecord[],
): Promise<void> {
  const lines = decisions.map((d) => JSON.stringify(d)).join("\n");
  const content = lines.length > 0 ? `${lines}\n` : "";
  await fs.writeFile(filePath, content, "utf-8");
}

export async function writeContextPacket(
  repoRoot: string,
  packet: ContextPacket,
): Promise<string> {
  const paths = getStorePaths(repoRoot);
  await fs.ensureDir(paths.packetsDir);
  await fs.writeJson(paths.latestQuery, packet, { spaces: 2 });
  return paths.latestQuery;
}

export async function appendDecision(
  repoRoot: string,
  decision: DecisionRecord,
): Promise<void> {
  const paths = getStorePaths(repoRoot);
  await fs.ensureDir(paths.base);
  const line = `${JSON.stringify(decision)}\n`;
  await fs.appendFile(paths.decisions, line, "utf-8");
}

export async function writeMemory(
  repoRoot: string,
  memory: RepoMemory,
): Promise<void> {
  const paths = getStorePaths(repoRoot);
  await fs.writeJson(paths.memory, memory, { spaces: 2 });
}

export async function writeVisualTree(
  repoRoot: string,
  visual: unknown,
): Promise<string> {
  const paths = getStorePaths(repoRoot);
  await fs.writeJson(paths.visualTree, visual, { spaces: 2 });
  return paths.visualTree;
}
