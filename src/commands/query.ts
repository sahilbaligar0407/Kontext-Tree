import chalk from "chalk";
import { findRepoRoot } from "../config/configLoader.js";
import { runQuery } from "../query/queryEngine.js";
import { loadStore } from "../storage/readStore.js";
import { writeContextPacket } from "../storage/writeStore.js";

export interface QueryOptions {
  root?: string;
  query: string;
}

export async function runQueryCommand(options: QueryOptions): Promise<void> {
  const repoRoot = findRepoRoot(options.root ?? process.cwd());
  const store = await loadStore(repoRoot);
  const packet = runQuery(options.query, store);
  const outPath = await writeContextPacket(repoRoot, packet);

  console.log();
  console.log(chalk.bold("Query:"), packet.query);
  console.log(chalk.gray("Concepts:"), packet.concepts.join(", "));
  console.log(chalk.gray("Confidence:"), `${(packet.confidence * 100).toFixed(0)}%`);
  console.log();

  if (packet.recommendedFirstRead.length > 0) {
    console.log(chalk.bold.green("Recommended first read:"));
    for (const p of packet.recommendedFirstRead) {
      console.log(`  → ${p}`);
    }
    console.log();
  }

  console.log(chalk.bold("Relevant nodes:"));
  for (const node of packet.relevantNodes) {
    console.log(
      chalk.cyan(`  [${node.score.toFixed(0)}]`) +
        ` ${node.path ?? node.id} (${node.type})`,
    );
    console.log(chalk.dim(`       ${node.summary.slice(0, 120)}...`));
    console.log(chalk.gray(`       Reason: ${node.reason}`));
  }

  if (packet.ancestorSummaries.length > 0) {
    console.log();
    console.log(chalk.bold("Ancestor context:"));
    for (const a of packet.ancestorSummaries) {
      console.log(`  ${a.path ?? a.id}: ${a.summary.slice(0, 100)}...`);
    }
  }

  if (packet.relatedDecisions.length > 0) {
    console.log();
    console.log(chalk.bold("Related decisions:"));
    for (const d of packet.relatedDecisions) {
      console.log(`  • ${d.summary}`);
    }
  }

  console.log();
  console.log(chalk.gray(`Packet saved: ${outPath}`));
}
