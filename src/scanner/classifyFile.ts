import path from "node:path";
import type { ContextNodeType } from "../types/contextNode.js";
import { BINARY_EXTENSIONS } from "../config/defaultIgnore.js";

export interface FileClassification {
  language: string;
  nodeType: ContextNodeType;
  importance: number;
  isBinary: boolean;
}

const EXT_LANG: Record<string, string> = {
  ".ts": "typescript",
  ".tsx": "typescript-react",
  ".js": "javascript",
  ".jsx": "javascript-react",
  ".mjs": "javascript",
  ".cjs": "javascript",
  ".json": "json",
  ".prisma": "prisma",
  ".py": "python",
  ".java": "java",
  ".go": "go",
  ".rs": "rust",
  ".sql": "sql",
  ".md": "markdown",
  ".yaml": "yaml",
  ".yml": "yaml",
  ".env": "env",
  ".css": "css",
  ".scss": "scss",
  ".html": "html",
};

export function classifyFile(relativePath: string): FileClassification {
  const ext = path.extname(relativePath).toLowerCase();
  const base = path.basename(relativePath).toLowerCase();
  const normalized = relativePath.replace(/\\/g, "/").toLowerCase();

  if (BINARY_EXTENSIONS.has(ext)) {
    return {
      language: "binary",
      nodeType: "asset",
      importance: 0.1,
      isBinary: true,
    };
  }

  const language = EXT_LANG[ext] ?? "unknown";
  let nodeType: ContextNodeType = "file";
  let importance = 0.5;

  if (
    base === "package.json" ||
    base.startsWith("tsconfig") ||
    base.includes("vite.config") ||
    base.includes("next.config") ||
    base.endsWith(".config.js") ||
    base.endsWith(".config.ts")
  ) {
    nodeType = "config";
    importance = 0.75;
  } else if (ext === ".prisma" || normalized.includes("schema.prisma")) {
    importance = 0.9;
  } else if (
    normalized.includes("/routes/") ||
    normalized.includes("/route.") ||
    normalized.endsWith("routes.ts") ||
    normalized.endsWith("routes.js")
  ) {
    importance = 0.85;
  } else if (
    normalized.includes("/pages/") ||
    normalized.includes("/page.") ||
    base.endsWith("page.tsx") ||
    base.endsWith("page.ts")
  ) {
    importance = 0.88;
  } else if (
    normalized.includes("/components/") ||
    normalized.includes("/hooks/")
  ) {
    importance = 0.8;
  } else if (
    normalized.includes("/middleware/") ||
    normalized.includes("/controllers/") ||
    normalized.includes("/services/")
  ) {
    importance = 0.82;
  } else if (ext === ".tsx" || ext === ".jsx") {
    importance = 0.78;
  } else if (ext === ".ts" || ext === ".js") {
    importance = 0.7;
  } else if (ext === ".json") {
    nodeType = "config";
    importance = 0.6;
  } else if (
    [".png", ".jpg", ".svg", ".webp", ".gif", ".ico"].includes(ext)
  ) {
    nodeType = "asset";
    importance = 0.2;
  }

  if (base.includes("test") || base.includes("spec")) {
    importance = Math.min(importance, 0.55);
  }

  if (base.endsWith(".lock") || base === "package-lock.json") {
    nodeType = "config";
    importance = 0.15;
  }

  return { language, nodeType, importance, isBinary: false };
}
