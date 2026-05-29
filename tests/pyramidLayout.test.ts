import { describe, expect, it } from "vitest";
import { pyramidLayout } from "../src/visual/pyramidLayout.js";
import type { ContextNode } from "../src/types/contextNode.js";
import { createEmptyNode } from "../src/types/contextNode.js";

function makeNode(
  id: string,
  parents: string[],
  children: string[] = [],
  type: ContextNode["type"] = "folder",
): ContextNode {
  const n = createEmptyNode(id, type, id);
  n.parents = parents;
  n.children = children;
  return n;
}

describe("pyramidLayout", () => {
  it("places root at Y=0 and children below", () => {
    const nodes = new Map<string, ContextNode>([
      ["root", makeNode("root", [], ["a", "b", "c"], "project")],
      ["a", makeNode("a", ["root"], [], "folder")],
      ["b", makeNode("b", ["root"], [], "folder")],
      ["c", makeNode("c", ["root"], [], "folder")],
    ]);

    const positions = pyramidLayout(nodes, "root");
    const root = positions.get("root")!;
    expect(root[1]).toBe(0);

    for (const id of ["a", "b", "c"]) {
      const pos = positions.get(id)!;
      expect(pos[1]).toBeLessThan(root[1]);
    }
  });

  it("spreads siblings in XZ (not collinear)", () => {
    const nodes = new Map<string, ContextNode>([
      ["root", makeNode("root", [], ["a", "b", "c"], "project")],
      ["a", makeNode("a", ["root"], [], "file")],
      ["b", makeNode("b", ["root"], [], "file")],
      ["c", makeNode("c", ["root"], [], "file")],
    ]);

    const positions = pyramidLayout(nodes, "root");
    const coords = ["a", "b", "c"].map((id) => positions.get(id)!);

    const zValues = coords.map((p) => p[2]);
    const zSpread = Math.max(...zValues) - Math.min(...zValues);
    expect(zSpread).toBeGreaterThan(1);

    const xValues = coords.map((p) => p[0]);
    const xSpread = Math.max(...xValues) - Math.min(...xValues);
    expect(xSpread).toBeGreaterThan(1);
  });

  it("uses Z variance for multi-child layout", () => {
    const nodes = new Map<string, ContextNode>([
      ["root", makeNode("root", [], ["x", "y"], "project")],
      ["x", makeNode("x", ["root"], [], "folder")],
      ["y", makeNode("y", ["root"], [], "folder")],
    ]);

    const positions = pyramidLayout(nodes, "root");
    const x = positions.get("x")!;
    const y = positions.get("y")!;
    expect(Math.hypot(x[0] - y[0], x[2] - y[2])).toBeGreaterThan(0.5);
  });
});
