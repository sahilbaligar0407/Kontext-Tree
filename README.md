# K-Ary Tree Context

**Kontext Tree** compiles a codebase into a persistent, structured, queryable context map for AI coding agents. Instead of re-scanning entire repositories, agents retrieve compact **context packets** with the right files, summaries, feature links, and working memory.

> This does not replace reading exact code before editing. It helps agents **find the right files first**.

---

## Quick start (one script)

```bash
git clone https://github.com/YOUR_USERNAME/repomind.git
cd repomind
npm run setup
npm run viewer
```

Open **http://localhost:5173** to explore the 3D WebGL tree generated from `examples/sample-repo`.

Or run both in one step:

```bash
npm run demo
```

---

## What you get

| Layer | Purpose |
|-------|---------|
| **Adaptive k-ary tree** | Folder structure; heavy dirs collapsed |
| **Hash indexes** | O(1) path, symbol, feature, route lookup |
| **Hot / warm / cold memory** | LRU recent work + focus-ring prefetch |
| **Query engine** | 5–12 node context packets, not whole-repo JSON |
| **3D viewer** | WebGL visualization of exported context |

---

## Architecture

```mermaid
flowchart TB
  subgraph input [Input]
    repo[Codebase files]
    config[.repomindrc.json]
    decisions[decisions.jsonl]
  end

  subgraph build [Build Pipeline]
    scanner[Scanner O n]
    parser[Parser]
    tree[Context Tree]
    indexes[Hash Indexes]
  end

  subgraph runtime [Runtime]
    hot[Hot Memory LRU]
    warm[Warm Focus Rings]
    query[Query Engine]
    cold[Cold Store on disk]
  end

  subgraph output [Output]
    repomind[.repomind/]
    visual[visual-tree.json]
    viewer[3D Viewer]
  end

  repo --> scanner --> parser --> tree --> indexes
  config --> scanner
  tree --> repomind
  indexes --> repomind
  hot --> query
  warm --> query
  indexes --> query
  cold --> query
  repomind --> visual --> viewer
  decisions --> indexes
```

---

## Time complexity

| Operation | Complexity | Mechanism |
|-----------|------------|-----------|
| Initial `build` | **O(n)** | Every relevant file scanned once (unavoidable) |
| Path lookup | **O(1)** | `pathIndex` hash map |
| Symbol / feature lookup | **O(1)** avg | Hash map → candidate list |
| Hot memory check | **O(1)** | Current focus + recent list head |
| Warm focus ring | **O(k)** | k = small fixed neighborhood |
| Query ranking | **O(c × m)** | c concepts × index hits; bounded, not O(n) |
| Tree ancestor walk | **O(depth)** | Fallback only; depth is small |
| `update` | **O(changed + depth)** | Hash diff; V1 rebuilds indexes wholesale |

The tree alone does **not** guarantee O(log n). Speed comes from **indexes + memory layers** above the tree.

---

## Memory hierarchy (LRU cache model)

RepoMind uses a software cache hierarchy analogous to CPU caches:

| Tier | Storage | Eviction | Size limits |
|------|---------|----------|-------------|
| **Hot** | In-memory JSON | LRU trim on save | 50 recent nodes, 20 queries, 10 features |
| **Warm** | Focus rings per centered node | LRU (10 rings) | radius-1/2 neighbors |
| **Cold** | `.repomind/` on disk | Full tree + indexes | Entire repo context |

Implementation: [`src/memory/hotMemory.ts`](src/memory/hotMemory.ts), [`src/memory/focusRing.ts`](src/memory/focusRing.ts)

**Focus ring** when you `repomind focus <file>`:
- Radius 1: parent, children, imports, same-feature nodes
- Radius 2: siblings, shared tags, route-linked files

Query order: **hot → warm → indexes → tree fallback**

---

## Data structures in use

| Structure | Where | CS concept |
|-----------|-------|------------|
| K-ary tree | `nodes.json` | N-ary tree; folder hierarchy |
| Hash tables | All indexes | O(1) average lookup |
| LRU lists | Hot memory | Cache replacement policy |
| Graph edges | Visual export + ranking | Cross-feature relationships |
| Weighted scoring | Query engine | Priority retrieval (not a heap in V1) |

---

## Commands

### Setup and viewer

```bash
npm run setup          # install, build CLI, generate sample .repomind + visual JSON
npm run viewer         # start 3D viewer at localhost:5173
npm run demo           # setup + viewer
npm run export:sample  # refresh visual JSON after sample-repo changes
```

### CLI (after setup)

```bash
npm link               # optional: global repomind command

repomind build
repomind query "dashboard auth redirect"
repomind focus frontend/src/pages/Dashboard.tsx
repomind update
repomind inspect
repomind decision add "Use dark premium design"
repomind export-visual
```

### Use on your own codebase

```bash
cd /path/to/your-app
repomind build
repomind export-visual
cp .repomind/visual-tree.json /path/to/repomind/viewer/public/context-tree.json
npm run viewer --prefix /path/to/repomind
```

---

## Output: `.repomind/`

```text
.repomind/
├── project.json
├── tree.json
├── nodes.json
├── indexes.json
├── memory.json
├── decisions.jsonl
├── file-hashes.json
├── visual-tree.json
└── packets/latest-query.json
```

---

## Configuration

Optional `.repomindrc.json` in your project root:

```json
{
  "projectName": "My SaaS App",
  "ignore": ["custom/**"],
  "featureHints": { "auth": ["Login", "JWT"] },
  "designPreferences": ["Dark premium UI"]
}
```

---

## Project layout

```text
repomind/
├── package.json       # CLI + setup scripts
├── scripts/setup.mjs  # one-script orchestrator
├── src/               # repomind TypeScript CLI
├── viewer/            # React Three Fiber WebGL viewer
├── examples/
│   ├── sample-repo/   # demo SaaS fixture
│   └── sample-output/ # example query packet (portable paths)
└── tests/
```

---

## Limitations (V1)

- Deterministic summaries (no LLM) — extension point: `summarizeWithProvider`
- Heuristic feature detection
- `update` rebuilds indexes fully
- Pre-built demo tree in `viewer/public/context-tree.json`; run `npm run setup` or `npm run export:sample` to regenerate

---

## Development

```bash
npm run build
npm test
```

---

## Publish to GitHub

After cloning locally, initialize and push when ready:

```bash
git init
git add .
git commit -m "Initial commit: RepoMind CLI and 3D context viewer"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/repomind.git
git push -u origin main
```

Replace `YOUR_USERNAME/repomind` with your repository URL. The repo includes a GitHub Actions workflow (`.github/workflows/ci.yml`) that runs build and tests on push.

---

## License

MIT
