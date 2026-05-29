import ignore, { type Ignore } from "ignore";
import type { RepomindConfig } from "../types/project.js";
import { DEFAULT_IGNORE_PATTERNS } from "../config/defaultIgnore.js";

export function createIgnoreMatcher(config: RepomindConfig): Ignore {
  const patterns = [...DEFAULT_IGNORE_PATTERNS, ...config.ignore];
  return ignore().add(patterns);
}

export function shouldCollapseFolder(
  folderName: string,
  config: RepomindConfig,
): boolean {
  const collapseSet = new Set([
    ...config.collapseFolders,
    "node_modules",
    "dist",
    "build",
    ".next",
    "coverage",
    ".turbo",
    ".vercel",
    ".cache",
    ".git",
  ]);
  return collapseSet.has(folderName);
}
