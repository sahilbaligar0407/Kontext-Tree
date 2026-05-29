import fs from "fs-extra";
import type { ParsedFileMeta } from "../types/project.js";

export async function parseFallback(
  filePath: string,
  relativePath: string,
): Promise<ParsedFileMeta> {
  const content = await fs.readFile(filePath, "utf-8").catch(() => "");
  const lines = content.split("\n").filter((l) => l.trim()).slice(0, 30);
  const tags: string[] = [];
  const symbols: string[] = [];
  const routes: string[] = [];

  const defRe = /(?:def|class|func|function)\s+(\w+)/g;
  const routeRe = /['"`](\/[^'"`]+)['"`]/g;

  for (const line of lines) {
    let m;
    while ((m = defRe.exec(line)) !== null) {
      symbols.push(m[1]);
    }
    while ((m = routeRe.exec(line)) !== null) {
      routes.push(m[1]);
    }
  }

  const lower = relativePath.toLowerCase();
  if (lower.includes("auth")) tags.push("auth");
  if (lower.includes("dashboard")) tags.push("dashboard");
  if (lower.includes("upload")) tags.push("upload");
  if (lower.includes("payment")) tags.push("payments");

  return {
    imports: [],
    exports: symbols.slice(0, 20),
    symbols: [...new Set(symbols)].slice(0, 30),
    routes: [...new Set(routes)],
    tags: [...new Set(tags)],
    dependencies: [],
  };
}
