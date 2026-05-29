import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const sampleRepo = path.join(root, "examples/sample-repo");
const cli = path.join(root, "dist/cli.js");

const args = new Set(process.argv.slice(2));
const skipViewerInstall = args.has("--no-viewer-install");

function run(cmd, cmdArgs, cwd = root) {
  const display = cmdArgs.map((a) => (/\s/.test(a) ? `"${a}"` : a)).join(" ");
  console.log(`\n> ${cmd} ${display}`);
  // npm on Windows needs shell; node must use shell:false so multi-word args stay quoted
  const useShell = process.platform === "win32" && cmd === "npm";
  const result = spawnSync(cmd, cmdArgs, {
    cwd,
    stdio: "inherit",
    shell: useShell,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log("RepoMind setup — building CLI and sample context...\n");

run("npm", ["install"]);
run("npm", ["run", "build"]);

if (!fs.existsSync(cli)) {
  console.error("CLI build failed: dist/cli.js not found");
  process.exit(1);
}

run("node", [cli, "build", "--root", sampleRepo]);
run("node", [
  cli,
  "query",
  "dashboard project loading",
  "--root",
  sampleRepo,
]);
run("node", [cli, "export-visual", "--root", sampleRepo]);
run("node", [path.join(root, "scripts/copy-visual.mjs")]);

if (!skipViewerInstall) {
  run("npm", ["install"], path.join(root, "viewer"));
}

console.log("\nSetup complete.");
console.log("  Sample context: examples/sample-repo/.repomind/");
console.log("  Visual JSON:    viewer/public/context-tree.json");
console.log("\nRun: npm run viewer");
