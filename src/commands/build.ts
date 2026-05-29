import chalk from "chalk";
import ora from "ora";
import { findRepoRoot, getProjectName, loadConfig } from "../config/configLoader.js";
import { buildIndexes } from "../indexes/buildIndexes.js";
import { initMemory } from "../memory/memoryStore.js";
import { scanRepository } from "../scanner/scanRepository.js";
import { loadStore } from "../storage/readStore.js";
import { writeStore } from "../storage/writeStore.js";
import type { BuildState, DecisionRecord } from "../types/project.js";
import { createEmptyIndexes } from "../types/indexes.js";
import { buildContextTree } from "../tree/buildContextTree.js";
import { getStorePaths } from "../storage/paths.js";

export interface BuildOptions {
  root?: string;
}

export async function runBuild(options: BuildOptions = {}): Promise<void> {
  const cwd = options.root ?? process.cwd();
  const repoRoot = findRepoRoot(cwd);
  const config = await loadConfig(repoRoot);
  const spinner = ora("Scanning repository...").start();

  const { files, ignoredCount } = await scanRepository(repoRoot, config);
  const scannedCount = files.filter((f) => !f.skipped).length;

  spinner.text = "Building context tree...";

  const decisions = await loadOrSeedDecisions(repoRoot, config.designPreferences);
  const existingMemory = await tryLoadMemory(repoRoot);

  const state: BuildState = {
    repoRoot,
    config,
    nodes: new Map(),
    indexes: createEmptyIndexes(),
    fileHashes: {},
    memory: existingMemory ?? initMemory(),
    decisions,
    project: {
      name: getProjectName(repoRoot, config),
      root: repoRoot,
      version: "1.0.0",
      generatedAt: new Date().toISOString(),
      lastBuild: new Date().toISOString(),
      stats: {
        filesScanned: 0,
        filesIgnored: 0,
        foldersCollapsed: 0,
        nodesCreated: 0,
        featuresDetected: 0,
      },
    },
    tree: { rootId: "node_project", nodeCount: 0 },
    stats: {
      filesScanned: scannedCount,
      filesIgnored: ignoredCount,
      foldersCollapsed: 0,
    },
  };

  await buildContextTree(state, files);
  state.indexes = buildIndexes(state.nodes, state.decisions);
  state.memory.cold.lastBuild = new Date().toISOString();

  const featureCount = [...state.nodes.values()].filter(
    (n) => n.type === "feature",
  ).length;

  state.project.stats = {
    filesScanned: scannedCount,
    filesIgnored: ignoredCount,
    foldersCollapsed: state.stats.foldersCollapsed,
    nodesCreated: state.nodes.size,
    featuresDetected: featureCount,
  };
  state.project.lastBuild = new Date().toISOString();

  const outputPath = await writeStore(repoRoot, {
    project: state.project,
    tree: state.tree,
    nodes: state.nodes,
    indexes: state.indexes,
    memory: state.memory,
    fileHashes: state.fileHashes,
    decisions: state.decisions,
  });

  spinner.succeed("RepoMind context built successfully");

  const paths = getStorePaths(repoRoot);
  console.log();
  console.log(chalk.bold("Build summary"));
  console.log(`  ${chalk.gray("Repository:")}     ${repoRoot}`);
  console.log(`  ${chalk.gray("Files scanned:")}  ${scannedCount}`);
  console.log(`  ${chalk.gray("Files ignored:")}  ${ignoredCount}`);
  console.log(`  ${chalk.gray("Collapsed:")}      ${state.stats.foldersCollapsed} folders`);
  console.log(`  ${chalk.gray("Nodes created:")}  ${state.nodes.size}`);
  console.log(`  ${chalk.gray("Features:")}        ${featureCount}`);
  console.log(`  ${chalk.gray("Indexes:")}         path, symbol, feature, route, dependency, design, tag`);
  console.log(`  ${chalk.gray("Output:")}          ${outputPath}`);
  console.log();
  console.log(chalk.dim("Try: repomind query \"dashboard auth\""));
}

async function loadOrSeedDecisions(
  repoRoot: string,
  designPreferences: string[],
): Promise<DecisionRecord[]> {
  try {
    const store = await loadStore(repoRoot);
    if (store.decisions.length > 0) return store.decisions;
  } catch {
    /* first build */
  }

  return designPreferences.map((pref, i) => ({
    id: `decision_config_${String(i + 1).padStart(3, "0")}`,
    timestamp: new Date().toISOString(),
    summary: pref,
    tags: extractTagsFromSummary(pref),
    affects: ["frontend", "design"],
  }));
}

function extractTagsFromSummary(summary: string): string[] {
  const tags: string[] = ["design"];
  const lower = summary.toLowerCase();
  if (lower.includes("cursor")) tags.push("cursor");
  if (lower.includes("typewriter")) tags.push("typewriter");
  if (lower.includes("brand")) tags.push("branding");
  if (lower.includes("dark")) tags.push("theme");
  return tags;
}

async function tryLoadMemory(repoRoot: string) {
  try {
    const store = await loadStore(repoRoot);
    return store.memory;
  } catch {
    return null;
  }
}
