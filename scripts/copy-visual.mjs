import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const source = path.join(
  root,
  "examples/sample-repo/.repomind/visual-tree.json",
);
const dest = path.join(root, "viewer/public/context-tree.json");
const sampleOutput = path.join(root, "examples/sample-output");
const sampleRepoRelative = "examples/sample-repo";

if (!fs.existsSync(source)) {
  console.error(
    "Missing visual-tree.json. Run: node dist/cli.js export-visual --root examples/sample-repo",
  );
  process.exit(1);
}

fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.copyFileSync(source, dest);
console.log(`Copied visual tree → ${dest}`);

fs.mkdirSync(sampleOutput, { recursive: true });
const repomind = path.join(root, "examples/sample-repo/.repomind");
for (const file of ["project.json", "packets/latest-query.json"]) {
  const src = path.join(repomind, file);
  const name = path.basename(file);
  if (!fs.existsSync(src)) continue;

  if (name === "project.json") {
    const project = JSON.parse(fs.readFileSync(src, "utf8"));
    project.root = sampleRepoRelative;
    fs.writeFileSync(
      path.join(sampleOutput, name),
      `${JSON.stringify(project, null, 2)}\n`,
    );
  } else {
    fs.copyFileSync(src, path.join(sampleOutput, name));
  }
}
