import chalk from "chalk";
import { findRepoRoot } from "../config/configLoader.js";
import { applyFocus } from "../memory/focusRing.js";
import { recordNodeAccess } from "../memory/memoryStore.js";
import { loadStore } from "../storage/readStore.js";
import { writeMemory } from "../storage/writeStore.js";
import { normalizePath } from "../storage/paths.js";

export interface FocusOptions {
  root?: string;
  target: string;
}

export async function runFocus(options: FocusOptions): Promise<void> {
  const repoRoot = findRepoRoot(options.root ?? process.cwd());
  const store = await loadStore(repoRoot);

  const nodeId = resolveNodeId(options.target, store.indexes.pathIndex);
  const node = store.nodes.get(nodeId);
  if (!node) {
    throw new Error(`Node not found for: ${options.target}`);
  }

  recordNodeAccess(store.memory, nodeId);
  const ring = applyFocus(
    store.memory,
    nodeId,
    store.nodes,
    store.indexes,
    `focus ${options.target}`,
  );
  await writeMemory(repoRoot, store.memory);

  console.log();
  console.log(chalk.bold("Focus set:"), node.path ?? node.id);
  console.log(chalk.gray("Type:"), node.type);
  console.log(chalk.dim(node.summary.slice(0, 200)));
  console.log();

  console.log(chalk.bold.yellow("Hot (center):"));
  console.log(`  ${node.path ?? node.id}`);

  console.log(chalk.bold.blue("Warm radius 1:"));
  for (const id of ring.radius1.slice(0, 15)) {
    const n = store.nodes.get(id);
    console.log(`  ${n?.path ?? id}`);
  }

  console.log(chalk.bold.magenta("Warm radius 2:"));
  for (const id of ring.radius2.slice(0, 15)) {
    const n = store.nodes.get(id);
    console.log(`  ${n?.path ?? id}`);
  }
}

function resolveNodeId(
  target: string,
  pathIndex: Record<string, string>,
): string {
  const normalized = normalizePath(target.replace(/\\/g, "/"));
  if (pathIndex[normalized]) return pathIndex[normalized];

  for (const [path, id] of Object.entries(pathIndex)) {
    if (path.endsWith(normalized) || path.includes(normalized)) {
      return id;
    }
  }

  if (target.startsWith("node_") || target.startsWith("file_") || target.startsWith("feature_")) {
    return target;
  }

  throw new Error(`Could not resolve node for: ${target}`);
}
