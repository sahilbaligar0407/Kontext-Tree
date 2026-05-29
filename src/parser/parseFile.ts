import fs from "fs-extra";
import path from "node:path";
import type { ParsedFileMeta } from "../types/project.js";
import { parseFallback } from "./parseFallback.js";
import { parseJavaScript } from "./parseJavaScript.js";
import { parseJson } from "./parseJson.js";
import { parseTypeScript } from "./parseTypeScript.js";

export async function parseFile(
  filePath: string,
  relativePath: string,
  language: string,
): Promise<ParsedFileMeta> {
  const ext = path.extname(relativePath).toLowerCase();

  if ([".ts", ".tsx"].includes(ext) || language.startsWith("typescript")) {
    try {
      return parseTypeScript(filePath);
    } catch {
      return parseFallback(filePath, relativePath);
    }
  }

  if ([".js", ".jsx", ".mjs", ".cjs"].includes(ext)) {
    try {
      return parseJavaScript(filePath);
    } catch {
      return parseFallback(filePath, relativePath);
    }
  }

  if (ext === ".json") {
    return parseJson(filePath, relativePath);
  }

  if (ext === ".prisma") {
    return parsePrisma(filePath);
  }

  if ([".py", ".java"].includes(ext)) {
    return parseFallback(filePath, relativePath);
  }

  return parseFallback(filePath, relativePath);
}

async function parsePrisma(filePath: string): Promise<ParsedFileMeta> {
  const content = await fs.readFile(filePath, "utf-8");
  const symbols: string[] = [];
  const modelRe = /^model\s+(\w+)/gm;
  let m;
  while ((m = modelRe.exec(content)) !== null) {
    symbols.push(m[1]);
  }
  return {
    imports: [],
    exports: symbols,
    symbols,
    routes: [],
    tags: ["database", "prisma", "schema"],
    dependencies: [],
  };
}
