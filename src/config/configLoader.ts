import fs from "fs-extra";
import path from "node:path";
import { z } from "zod";
import type { RepomindConfig } from "../types/project.js";
import { DEFAULT_CONFIG } from "../types/project.js";

const configSchema = z.object({
  projectName: z.string().optional(),
  ignore: z.array(z.string()).optional(),
  include: z.array(z.string()).optional(),
  maxFileSizeBytes: z.number().optional(),
  collapseFolders: z.array(z.string()).optional(),
  featureHints: z.record(z.array(z.string())).optional(),
  designPreferences: z.array(z.string()).optional(),
});

export function findRepoRoot(startDir: string): string {
  let current = path.resolve(startDir);
  const root = path.parse(current).root;

  while (true) {
    if (
      fs.existsSync(path.join(current, ".git")) ||
      fs.existsSync(path.join(current, "package.json"))
    ) {
      return current;
    }
    if (current === root) break;
    current = path.dirname(current);
  }
  return path.resolve(startDir);
}

export async function loadConfig(repoRoot: string): Promise<RepomindConfig> {
  const configPath = path.join(repoRoot, ".repomindrc.json");
  if (!(await fs.pathExists(configPath))) {
    return { ...DEFAULT_CONFIG };
  }

  try {
    const raw = await fs.readJson(configPath);
    const parsed = configSchema.safeParse(raw);
    if (!parsed.success) {
      console.warn(
        `Warning: invalid .repomindrc.json — using defaults. ${parsed.error.message}`,
      );
      return { ...DEFAULT_CONFIG };
    }
    const data = parsed.data;
    return {
      projectName: data.projectName,
      ignore: data.ignore ?? DEFAULT_CONFIG.ignore,
      include: data.include ?? DEFAULT_CONFIG.include,
      maxFileSizeBytes:
        data.maxFileSizeBytes ?? DEFAULT_CONFIG.maxFileSizeBytes,
      collapseFolders:
        data.collapseFolders ?? DEFAULT_CONFIG.collapseFolders,
      featureHints: data.featureHints ?? DEFAULT_CONFIG.featureHints,
      designPreferences:
        data.designPreferences ?? DEFAULT_CONFIG.designPreferences,
    };
  } catch (err) {
    console.warn(
      `Warning: could not read .repomindrc.json — using defaults.`,
      err,
    );
    return { ...DEFAULT_CONFIG };
  }
}

export function getProjectName(
  repoRoot: string,
  config: RepomindConfig,
): string {
  if (config.projectName) return config.projectName;
  return path.basename(repoRoot) || "project";
}
