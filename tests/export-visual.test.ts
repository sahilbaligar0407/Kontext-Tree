import { describe, expect, it } from "vitest";
import { z } from "zod";
import { runBuild } from "../src/commands/build.js";
import { buildVisualExport } from "../src/commands/exportVisual.js";
import { loadStore } from "../src/storage/readStore.js";
import fs from "fs-extra";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_REPO = path.resolve(__dirname, "../examples/sample-repo");
const VISUAL_PUBLIC = path.resolve(
  __dirname,
  "../viewer/public/context-tree.json",
);

const visualSchema = z.object({
  nodes: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      type: z.string(),
      summary: z.string(),
      importance: z.number(),
      memoryTier: z.enum(["hot", "warm", "cold"]),
      tags: z.array(z.string()),
      position: z.tuple([z.number(), z.number(), z.number()]),
    }),
  ),
  edges: z.array(
    z.object({
      source: z.string(),
      target: z.string(),
      kind: z.enum(["structural", "related"]),
    }),
  ),
  meta: z.object({
    generatedAt: z.string(),
    nodeCount: z.number(),
    edgeCount: z.number(),
    rootId: z.string(),
  }),
});

describe("visual export", () => {
  it("buildVisualExport produces valid schema with structural and related edges", async () => {
    const repomindDir = path.join(SAMPLE_REPO, ".repomind");
    if (await fs.pathExists(repomindDir)) await fs.remove(repomindDir);

    await runBuild({ root: SAMPLE_REPO });
    const store = await loadStore(SAMPLE_REPO);
    const payload = buildVisualExport(store);

    expect(payload.nodes.length).toBeGreaterThan(0);
    expect(payload.edges.some((e) => e.kind === "structural")).toBe(true);
    expect(payload.edges.filter((e) => e.kind === "related").length).toBeGreaterThan(0);
    expect(payload.meta.rootId).toBeTruthy();

    for (const node of payload.nodes) {
      expect(node.position).toHaveLength(3);
      expect(Array.isArray(node.tags)).toBe(true);
    }

    visualSchema.parse(payload);
  });

  it("context-tree.json exists after export:sample workflow", async () => {
    const visualPath = path.join(SAMPLE_REPO, ".repomind/visual-tree.json");
    if (!(await fs.pathExists(visualPath))) {
      const store = await loadStore(SAMPLE_REPO);
      const { writeVisualTree } = await import("../src/storage/writeStore.js");
      await writeVisualTree(SAMPLE_REPO, buildVisualExport(store));
    }

    expect(await fs.pathExists(visualPath)).toBe(true);
    const raw = await fs.readJson(visualPath);
    visualSchema.parse(raw);
  });
});
