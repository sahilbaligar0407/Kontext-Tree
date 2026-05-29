#!/usr/bin/env node
import { Command } from "commander";
import { runBuild } from "./commands/build.js";
import { runDecisionAdd } from "./commands/decision.js";
import { runExportVisual } from "./commands/exportVisual.js";
import { runFocus } from "./commands/focus.js";
import { runInspect } from "./commands/inspect.js";
import { runQueryCommand } from "./commands/query.js";
import { runUpdate } from "./commands/update.js";

const program = new Command();

program
  .name("repomind")
  .description("K-Ary Tree Context — adaptive repository context compiler for AI agents")
  .version("1.0.0");

const rootOption = ["--root <path>", "Repository root directory", process.cwd()] as const;

program
  .command("build")
  .description("Scan repository and build .repomind context store")
  .option(...rootOption)
  .action(async (opts: { root: string }) => {
    try {
      await runBuild({ root: opts.root });
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program
  .command("query")
  .description("Query context and produce a compact context packet")
  .argument("<question>", "Natural language query")
  .option(...rootOption)
  .action(async (question: string, opts: { root: string }) => {
    try {
      await runQueryCommand({ root: opts.root, query: question });
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program
  .command("focus")
  .description("Set hot focus and build warm focus ring around a file or node")
  .argument("<path-or-id>", "File path or node id")
  .option(...rootOption)
  .action(async (target: string, opts: { root: string }) => {
    try {
      await runFocus({ root: opts.root, target });
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program
  .command("update")
  .description("Incremental update based on file hash changes")
  .option(...rootOption)
  .action(async (opts: { root: string }) => {
    try {
      await runUpdate({ root: opts.root });
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program
  .command("inspect")
  .description("Inspect the current context store")
  .option(...rootOption)
  .action(async (opts: { root: string }) => {
    try {
      await runInspect({ root: opts.root });
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

const decisionCmd = program
  .command("decision")
  .description("Manage design/product decisions");

decisionCmd
  .command("add")
  .description("Add a decision to decisions.jsonl")
  .argument("<text>", "Decision summary")
  .option(...rootOption)
  .action(async (text: string, opts: { root: string }) => {
    try {
      await runDecisionAdd({ root: opts.root, summary: text });
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program
  .command("export-visual")
  .description("Export visual-tree.json for 3D visualization")
  .option(...rootOption)
  .action(async (opts: { root: string }) => {
    try {
      await runExportVisual({ root: opts.root });
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program.parse();
