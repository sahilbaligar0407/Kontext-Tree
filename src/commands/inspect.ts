import chalk from "chalk";
import { findRepoRoot } from "../config/configLoader.js";
import { loadStore } from "../storage/readStore.js";

export interface InspectOptions {
  root?: string;
}

export async function runInspect(options: InspectOptions = {}): Promise<void> {
  const repoRoot = findRepoRoot(options.root ?? process.cwd());
  const store = await loadStore(repoRoot);

  const fileNodes = [...store.nodes.values()].filter(
    (n) => n.type === "file" || n.type === "config",
  );
  const collapsed = [...store.nodes.values()].filter(
    (n) => n.type === "collapsed_folder",
  );
  const features = [...store.nodes.values()].filter((n) => n.type === "feature");

  const topFeatures = features
    .sort((a, b) => b.children.length - a.children.length)
    .slice(0, 8);

  const latestRingKey = store.memory.hot.currentFocus;
  const latestRing = latestRingKey
    ? store.memory.warm.focusRings[latestRingKey]
    : null;

  console.log();
  console.log(chalk.bold("RepoMind Inspect"));
  console.log(chalk.gray("─".repeat(50)));
  console.log(`  ${chalk.gray("Project:")}       ${store.project.name}`);
  console.log(`  ${chalk.gray("Last build:")}    ${store.project.lastBuild || store.memory.cold.lastBuild}`);
  console.log(`  ${chalk.gray("Total nodes:")}   ${store.nodes.size}`);
  console.log(`  ${chalk.gray("Files indexed:")} ${fileNodes.length}`);
  console.log(`  ${chalk.gray("Collapsed:")}     ${collapsed.length} folders`);
  console.log();

  console.log(chalk.bold("Project summary:"));
  const root = store.nodes.get(store.tree.rootId);
  console.log(chalk.dim(`  ${root?.summary.slice(0, 200) ?? "N/A"}...`));
  console.log();

  console.log(chalk.bold("Top features:"));
  for (const f of topFeatures) {
    console.log(`  • ${f.name} (${f.children.length} files)`);
  }
  console.log();

  console.log(chalk.bold("Hot memory:"));
  console.log(`  Current focus: ${store.memory.hot.currentFocus ?? "none"}`);
  console.log(`  Recent nodes:  ${store.memory.hot.recentNodes.slice(0, 5).join(", ") || "none"}`);
  console.log(`  Recent queries: ${store.memory.hot.recentQueries.slice(0, 3).join(" | ") || "none"}`);
  console.log();

  if (latestRing) {
    console.log(chalk.bold("Latest focus ring:"));
    console.log(`  Center: ${latestRing.centerNodeId}`);
    console.log(`  Radius 1: ${latestRing.radius1.length} nodes`);
    console.log(`  Radius 2: ${latestRing.radius2.length} nodes`);
  }

  console.log();
  console.log(chalk.bold("Indexes:"));
  console.log(`  path:       ${Object.keys(store.indexes.pathIndex).length} entries`);
  console.log(`  symbol:     ${Object.keys(store.indexes.symbolIndex).length} entries`);
  console.log(`  feature:    ${Object.keys(store.indexes.featureIndex).length} entries`);
  console.log(`  route:      ${Object.keys(store.indexes.routeIndex).length} entries`);
  console.log(`  dependency: ${Object.keys(store.indexes.dependencyIndex).length} entries`);
  console.log(`  design:     ${Object.keys(store.indexes.designIndex).length} entries`);
  console.log(`  tag:        ${Object.keys(store.indexes.tagIndex).length} entries`);
  console.log(`  decisions:  ${store.decisions.length}`);
}
