import path from "node:path";
import type { ContextNode } from "../types/contextNode.js";

export function summarizeFile(node: ContextNode): string {
  const name = node.name;
  const lower = (node.path ?? name).toLowerCase();
  const tags = node.tags.length > 0 ? node.tags.join(", ") : inferTags(lower, node);
  const parts: string[] = [];

  if (node.language?.includes("react") || lower.endsWith(".tsx")) {
    if (lower.includes("page") || name.endsWith("Page") || /pages\//i.test(lower)) {
      parts.push(`React page component for ${humanize(name)}.`);
    } else if (node.tags.includes("hook") || name.startsWith("use")) {
      parts.push(`React hook ${name} for shared state or data fetching.`);
    } else {
      parts.push(`React component ${name}.`);
    }
  } else if (lower.includes("routes") || node.routes.length > 0) {
    parts.push(
      `API/route file for ${humanize(path.basename(lower, path.extname(lower)))}.`,
    );
    if (node.routes.length > 0) {
      parts.push(`Routes: ${node.routes.slice(0, 5).join(", ")}.`);
    }
  } else if (lower.endsWith(".prisma") || node.tags.includes("prisma")) {
    parts.push("Database schema defining application models and relationships.");
  } else if (node.type === "config" || lower.endsWith("package.json")) {
    parts.push("Configuration file for project tooling, scripts, or environment.");
  } else if (node.type === "asset") {
    parts.push(`Static asset: ${name}.`);
  } else {
    parts.push(`Source file ${name}.`);
  }

  if (node.imports.length > 0) {
    const impNames = node.imports
      .map((i) => i.split("/").pop() ?? i)
      .slice(0, 5)
      .join(", ");
    parts.push(`Imports ${impNames}.`);
  }

  if (node.exports.length > 0) {
    parts.push(`Exports: ${node.exports.slice(0, 5).join(", ")}.`);
  }

  if (node.symbols.length > 0 && !parts.some((p) => p.includes("Exports"))) {
    parts.push(`Symbols: ${node.symbols.slice(0, 5).join(", ")}.`);
  }

  if (node.relatedFeatures.length > 0) {
    parts.push(`Features: ${node.relatedFeatures.map((f) => f.replace("feature_", "")).join(", ")}.`);
  }

  parts.push(`Related tags: ${tags}.`);
  return parts.join(" ");
}

function humanize(name: string): string {
  return name
    .replace(/\.[^.]+$/, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ");
}

function inferTags(lower: string, node: ContextNode): string {
  const tags = new Set<string>(node.tags);
  if (lower.includes("frontend") || lower.endsWith(".tsx")) tags.add("frontend");
  if (lower.includes("server") || lower.includes("backend")) tags.add("backend");
  if (lower.includes("api")) tags.add("api");
  if (lower.includes("auth")) tags.add("auth");
  if (lower.includes("dashboard")) tags.add("dashboard");
  if (node.language) tags.add(node.language);
  return [...tags].join(", ") || "source";
}
