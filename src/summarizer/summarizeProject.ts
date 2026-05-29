import type { ContextNode } from "../types/contextNode.js";

export function summarizeProject(
  projectName: string,
  children: ContextNode[],
): string {
  const tags = new Set<string>();
  const features = new Set<string>();

  for (const c of children) {
    c.tags.forEach((t) => tags.add(t));
    c.relatedFeatures.forEach((f) =>
      features.add(f.replace("feature_", "")),
    );
  }

  const hasFrontend = [...tags].some((t) =>
    ["react", "frontend", "vite", "nextjs"].includes(t),
  );
  const hasBackend = [...tags].some((t) =>
    ["express", "backend", "api"].includes(t),
  );
  const hasDb = [...tags].some((t) =>
    ["prisma", "database", "schema"].includes(t),
  );

  const stack: string[] = [];
  if (hasFrontend) stack.push("frontend (React/Vite/Next)");
  if (hasBackend) stack.push("backend (Node/Express)");
  if (hasDb) stack.push("database (Prisma)");

  const parts = [
    `Project ${projectName}.`,
    stack.length > 0
      ? `Detected stack: ${stack.join(", ")}.`
      : "Multi-part codebase with indexed source files.",
    `Contains ${children.length} top-level areas.`,
  ];

  if (features.size > 0) {
    parts.push(`Features: ${[...features].slice(0, 8).join(", ")}.`);
  }

  return parts.join(" ");
}
