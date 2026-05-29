import type { ContextNode } from "../types/contextNode.js";

export function summarizeFolder(
  node: ContextNode,
  children: ContextNode[],
): string {
  const fileChildren = children.filter(
    (c) => c.type === "file" || c.type === "config" || c.type === "asset",
  );
  const folderChildren = children.filter(
    (c) => c.type === "folder" || c.type === "collapsed_folder",
  );

  const parts: string[] = [];
  parts.push(
    `Folder ${node.name} containing ${fileChildren.length} file(s) and ${folderChildren.length} subfolder(s).`,
  );

  const important = children
    .filter((c) => c.importance >= 0.7)
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 5);

  if (important.length > 0) {
    parts.push(
      `Notable items: ${important.map((c) => c.name).join(", ")}.`,
    );
  }

  const features = new Set<string>();
  for (const c of children) {
    for (const f of c.relatedFeatures) {
      features.add(f.replace("feature_", ""));
    }
  }
  if (features.size > 0) {
    parts.push(`Related features: ${[...features].slice(0, 5).join(", ")}.`);
  }

  const tags = new Set<string>();
  for (const c of children) {
    c.tags.forEach((t) => tags.add(t));
  }
  if (tags.size > 0) {
    parts.push(`Tags: ${[...tags].slice(0, 8).join(", ")}.`);
  }

  return parts.join(" ");
}
