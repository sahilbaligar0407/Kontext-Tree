import fs from "fs-extra";
import fg from "fast-glob";
import path from "node:path";
import type { RepomindConfig } from "../types/project.js";
import type { ScannedFile } from "../types/project.js";
import { classifyFile } from "./classifyFile.js";
import { createIgnoreMatcher } from "./ignoreRules.js";

export interface ScanResult {
  files: ScannedFile[];
  ignoredCount: number;
}

export async function scanRepository(
  repoRoot: string,
  config: RepomindConfig,
): Promise<ScanResult> {
  const ig = createIgnoreMatcher(config);
  const patterns =
    config.include.length > 0
      ? config.include
      : ["**/*"];

  const entries = await fg(patterns, {
    cwd: repoRoot,
    onlyFiles: true,
    dot: false,
    absolute: false,
    followSymbolicLinks: false,
  });

  const files: ScannedFile[] = [];
  let ignoredCount = 0;

  for (const relativePath of entries) {
    const normalized = relativePath.replace(/\\/g, "/");
    if (ig.ignores(normalized)) {
      ignoredCount++;
      continue;
    }

    const absolutePath = path.join(repoRoot, relativePath);
    let stat;
    try {
      stat = await fs.stat(absolutePath);
    } catch {
      ignoredCount++;
      continue;
    }

    if (!stat.isFile()) continue;

    const classification = classifyFile(normalized);
    let skipped = false;
    let skipReason: string | undefined;

    if (classification.isBinary) {
      skipped = true;
      skipReason = "binary";
    } else if (stat.size > config.maxFileSizeBytes) {
      skipped = true;
      skipReason = "too_large";
    }

    files.push({
      relativePath: normalized,
      absolutePath,
      sizeBytes: stat.size,
      lastModified: stat.mtime.toISOString(),
      language: classification.language,
      nodeType: classification.nodeType,
      importance: classification.importance,
      skipped,
      skipReason,
    });
  }

  return { files, ignoredCount };
}
