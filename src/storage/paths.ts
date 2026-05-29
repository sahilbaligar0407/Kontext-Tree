import path from "node:path";

export const REPOMIND_DIR = ".repomind";

export function getRepomindDir(repoRoot: string): string {
  return path.join(repoRoot, REPOMIND_DIR);
}

export function getStorePaths(repoRoot: string) {
  const base = getRepomindDir(repoRoot);
  return {
    base,
    project: path.join(base, "project.json"),
    tree: path.join(base, "tree.json"),
    nodes: path.join(base, "nodes.json"),
    indexes: path.join(base, "indexes.json"),
    memory: path.join(base, "memory.json"),
    decisions: path.join(base, "decisions.jsonl"),
    fileHashes: path.join(base, "file-hashes.json"),
    packetsDir: path.join(base, "packets"),
    latestQuery: path.join(base, "packets", "latest-query.json"),
    visualTree: path.join(base, "visual-tree.json"),
    nodesDir: path.join(base, "nodes"),
  };
}

export function normalizePath(p: string): string {
  return p.replace(/\\/g, "/");
}
