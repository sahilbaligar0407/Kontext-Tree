import type { BuildState, ScannedFile } from "../types/project.js";
import { buildContextTree } from "./buildContextTree.js";
import { buildIndexes } from "../indexes/buildIndexes.js";

export interface UpdateDiff {
  added: string[];
  changed: string[];
  deleted: string[];
}

export function computeHashDiff(
  oldHashes: Record<string, string>,
  newHashes: Record<string, string>,
): UpdateDiff {
  const added: string[] = [];
  const changed: string[] = [];
  const deleted: string[] = [];

  for (const [path, hash] of Object.entries(newHashes)) {
    if (!(path in oldHashes)) added.push(path);
    else if (oldHashes[path] !== hash) changed.push(path);
  }

  for (const path of Object.keys(oldHashes)) {
    if (!(path in newHashes)) deleted.push(path);
  }

  return { added, changed, deleted };
}

/** V1: full rebuild after diff detection; structure ready for incremental patches. */
export async function updateTree(
  state: BuildState,
  scannedFiles: ScannedFile[],
  previousHashes: Record<string, string>,
): Promise<UpdateDiff> {
  const preservedMemory = { ...state.memory };
  const preservedDecisions = [...state.decisions];

  await buildContextTree(state, scannedFiles);
  state.indexes = buildIndexes(state.nodes, state.decisions);
  state.memory = preservedMemory;
  state.decisions = preservedDecisions;
  state.memory.cold.lastBuild = new Date().toISOString();

  return computeHashDiff(previousHashes, state.fileHashes);
}
