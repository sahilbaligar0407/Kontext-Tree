import chalk from "chalk";
import { findRepoRoot } from "../config/configLoader.js";
import { appendDecision } from "../storage/writeStore.js";
import type { DecisionRecord } from "../types/project.js";

export interface DecisionAddOptions {
  root?: string;
  summary: string;
}

export async function runDecisionAdd(
  options: DecisionAddOptions,
): Promise<void> {
  const repoRoot = findRepoRoot(options.root ?? process.cwd());
  const id = `decision_${Date.now()}`;
  const decision: DecisionRecord = {
    id,
    timestamp: new Date().toISOString(),
    summary: options.summary,
    tags: extractTags(options.summary),
    affects: ["frontend", "backend", "design"],
  };

  await appendDecision(repoRoot, decision);
  console.log(chalk.green(`Decision added: ${id}`));
  console.log(chalk.dim(`  ${options.summary}`));
  console.log(chalk.gray("  Run `repomind update` to refresh design index."));
}

function extractTags(summary: string): string[] {
  const tags = new Set<string>(["decision"]);
  const lower = summary.toLowerCase();
  if (lower.includes("design")) tags.add("design");
  if (lower.includes("auth")) tags.add("auth");
  if (lower.includes("api")) tags.add("api");
  if (lower.includes("brand")) tags.add("branding");
  if (lower.includes("cursor")) tags.add("cursor");
  if (lower.includes("typewriter")) tags.add("typewriter");
  if (lower.includes("frontend")) tags.add("frontend");
  if (lower.includes("backend")) tags.add("backend");
  return [...tags];
}
