import chalk from "chalk";
import ora from "ora";
import { findRepoRoot, loadConfig } from "../config/configLoader.js";
import { scanRepository } from "../scanner/scanRepository.js";
import { loadStore } from "../storage/readStore.js";
import { writeStore } from "../storage/writeStore.js";
import type { BuildState } from "../types/project.js";
import { updateTree } from "../tree/updateTree.js";

export interface UpdateOptions {
  root?: string;
}

export async function runUpdate(options: UpdateOptions = {}): Promise<void> {
  const repoRoot = findRepoRoot(options.root ?? process.cwd());
  const config = await loadConfig(repoRoot);
  const spinner = ora("Loading existing context...").start();

  const store = await loadStore(repoRoot);
  const previousHashes = { ...store.fileHashes };

  spinner.text = "Rescanning repository...";
  const { files, ignoredCount } = await scanRepository(repoRoot, config);

  spinner.text = "Updating context tree...";

  const state: BuildState = {
    repoRoot,
    config,
    nodes: store.nodes,
    indexes: store.indexes,
    fileHashes: {},
    memory: store.memory,
    decisions: store.decisions,
    project: store.project,
    tree: store.tree,
    stats: {
      filesScanned: files.filter((f) => !f.skipped).length,
      filesIgnored: ignoredCount,
      foldersCollapsed: 0,
    },
  };

  const diff = await updateTree(state, files, previousHashes);

  state.project.lastBuild = new Date().toISOString();
  state.project.stats.filesScanned = state.stats.filesScanned;
  state.project.stats.filesIgnored = ignoredCount;
  state.project.stats.nodesCreated = state.nodes.size;
  state.project.stats.foldersCollapsed = state.stats.foldersCollapsed;
  state.project.stats.featuresDetected = [...state.nodes.values()].filter(
    (n) => n.type === "feature",
  ).length;

  await writeStore(repoRoot, {
    project: state.project,
    tree: state.tree,
    nodes: state.nodes,
    indexes: state.indexes,
    memory: state.memory,
    fileHashes: state.fileHashes,
    decisions: state.decisions,
  });

  spinner.succeed("Context updated");

  console.log();
  console.log(chalk.bold("Update summary"));
  console.log(`  ${chalk.green("Added:")}    ${diff.added.length}`);
  console.log(`  ${chalk.yellow("Changed:")}  ${diff.changed.length}`);
  console.log(`  ${chalk.red("Deleted:")}   ${diff.deleted.length}`);

  if (diff.changed.length > 0) {
    console.log(chalk.gray("\n  Changed files:"));
    for (const f of diff.changed.slice(0, 20)) {
      console.log(`    ${f}`);
    }
    if (diff.changed.length > 20) {
      console.log(chalk.gray(`    ... and ${diff.changed.length - 20} more`));
    }
  }
}
