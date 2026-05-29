import fs from "fs-extra";
import path from "node:path";
import type { ParsedFileMeta } from "../types/project.js";

export async function parseJson(
  filePath: string,
  relativePath: string,
): Promise<ParsedFileMeta> {
  const tags: string[] = ["json", "config"];
  const base = path.basename(relativePath);

  if (base === "package.json") {
    tags.push("package", "dependencies");
    try {
      const pkg = await fs.readJson(filePath);
      const deps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
      };
      if (deps.react) tags.push("react", "frontend");
      if (deps.express) tags.push("express", "backend");
      if (deps["@prisma/client"] || deps.prisma) tags.push("database", "prisma");
      if (deps.next) tags.push("nextjs", "frontend");
      if (deps.vite) tags.push("vite", "frontend");
    } catch {
      /* ignore parse errors */
    }
  }

  if (base.startsWith("tsconfig")) tags.push("typescript");

  return {
    imports: [],
    exports: [],
    symbols: [],
    routes: [],
    tags: [...new Set(tags)],
    dependencies: [],
  };
}
