import fs from "fs-extra";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runBuild } from "../src/commands/build.js";
import { runFocus } from "../src/commands/focus.js";
import { runQueryCommand } from "../src/commands/query.js";
import { runUpdate } from "../src/commands/update.js";
import { loadStore } from "../src/storage/readStore.js";
import { getStorePaths } from "../src/storage/paths.js";
import { runQuery } from "../src/query/queryEngine.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_REPO = path.resolve(__dirname, "../examples/sample-repo");

describe("repomind", () => {
  beforeEach(async () => {
    const repomindDir = path.join(SAMPLE_REPO, ".repomind");
    if (await fs.pathExists(repomindDir)) {
      await fs.remove(repomindDir);
    }
  });

  afterEach(async () => {
    const repomindDir = path.join(SAMPLE_REPO, ".repomind");
    if (await fs.pathExists(repomindDir)) {
      await fs.remove(repomindDir);
    }
  });

  it("build creates .repomind with required files", async () => {
    await runBuild({ root: SAMPLE_REPO });

    const paths = getStorePaths(SAMPLE_REPO);
    await expect(fs.pathExists(paths.project)).resolves.toBe(true);
    await expect(fs.pathExists(paths.tree)).resolves.toBe(true);
    await expect(fs.pathExists(paths.nodes)).resolves.toBe(true);
    await expect(fs.pathExists(paths.indexes)).resolves.toBe(true);
    await expect(fs.pathExists(paths.memory)).resolves.toBe(true);
    await expect(fs.pathExists(paths.fileHashes)).resolves.toBe(true);
    await expect(fs.pathExists(paths.decisions)).resolves.toBe(true);
  });

  it("path index includes Dashboard.tsx", async () => {
    await runBuild({ root: SAMPLE_REPO });
    const store = await loadStore(SAMPLE_REPO);
    const dashboardPath = "frontend/src/pages/Dashboard.tsx";
    expect(store.indexes.pathIndex[dashboardPath]).toBeDefined();
    const node = store.nodes.get(store.indexes.pathIndex[dashboardPath]!);
    expect(node?.name).toBe("Dashboard.tsx");
  });

  it('query "dashboard project loading" returns Dashboard-related files', async () => {
    await runBuild({ root: SAMPLE_REPO });
    const store = await loadStore(SAMPLE_REPO);
    const packet = runQuery("dashboard project loading", store);

    const paths = packet.relevantNodes.map((n) => n.path ?? n.id);
    const hasDashboard = paths.some(
      (p) => p.includes("Dashboard") || p.toLowerCase().includes("dashboard"),
    );
    expect(hasDashboard).toBe(true);
    expect(packet.relevantNodes.length).toBeGreaterThanOrEqual(1);
    expect(packet.relevantNodes.length).toBeLessThanOrEqual(12);
  });

  it("focus creates hot memory and focus ring", async () => {
    await runBuild({ root: SAMPLE_REPO });
    await runFocus({
      root: SAMPLE_REPO,
      target: "frontend/src/pages/Dashboard.tsx",
    });

    const store = await loadStore(SAMPLE_REPO);
    expect(store.memory.hot.currentFocus).toBeTruthy();
    const ring = store.memory.warm.focusRings[store.memory.hot.currentFocus!];
    expect(ring).toBeDefined();
    expect(ring!.radius1.length + ring!.radius2.length).toBeGreaterThan(0);
  });

  it("update detects changed file hash", async () => {
    await runBuild({ root: SAMPLE_REPO });
    const targetFile = path.join(
      SAMPLE_REPO,
      "frontend/src/pages/Dashboard.tsx",
    );
    const original = await fs.readFile(targetFile, "utf-8");
    await fs.writeFile(
      targetFile,
      `${original}\n// repomind test change\n`,
      "utf-8",
    );

    await runUpdate({ root: SAMPLE_REPO });
    const store = await loadStore(SAMPLE_REPO);
    const nodeId = store.indexes.pathIndex["frontend/src/pages/Dashboard.tsx"];
    const node = store.nodes.get(nodeId!);
    expect(node?.hash).toBe(store.fileHashes["frontend/src/pages/Dashboard.tsx"]);

    await fs.writeFile(targetFile, original, "utf-8");
  });
});
