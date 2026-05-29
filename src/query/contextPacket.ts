import type { ContextNode } from "../types/contextNode.js";
import type { ContextPacket } from "../types/contextPacket.js";
import type { DecisionRecord } from "../types/project.js";
import type { RankedCandidate } from "./ranking.js";
import { getAncestors } from "../tree/treeTraversal.js";

const MAX_NODES = 12;
const MIN_NODES = 5;

export function buildContextPacket(
  query: string,
  concepts: string[],
  ranked: RankedCandidate[],
  nodes: Map<string, ContextNode>,
  decisions: DecisionRecord[],
  memoryUsed: ContextPacket["memoryUsed"],
): ContextPacket {
  const top = ranked.slice(0, MAX_NODES);
  const filtered =
    top.length >= MIN_NODES
      ? top
      : ranked.slice(0, Math.max(MIN_NODES, top.length));

  const relevantNodes = filtered.map((r) => {
    const node = nodes.get(r.nodeId)!;
    return {
      id: node.id,
      path: node.path,
      type: node.type,
      score: r.score,
      summary: node.summary,
      reason: r.reason,
    };
  });

  const ancestorSet = new Map<string, { id: string; path?: string; summary: string }>();
  for (const r of filtered) {
    for (const ancestor of getAncestors(nodes, r.nodeId)) {
      if (!ancestorSet.has(ancestor.id) && ancestor.type !== "project") {
        ancestorSet.set(ancestor.id, {
          id: ancestor.id,
          path: ancestor.path,
          summary: ancestor.summary,
        });
      }
    }
  }

  const recommendedFirstRead = filtered
    .filter((r) => {
      const n = nodes.get(r.nodeId);
      return n && (n.type === "file" || n.type === "config") && n.path;
    })
    .slice(0, 3)
    .map((r) => nodes.get(r.nodeId)!.path!)
    .filter(Boolean);

  const maxScore = filtered[0]?.score ?? 0;
  const confidence = Math.min(1, maxScore / 120);

  const relatedDecisions = decisions
    .filter((d) =>
      concepts.some(
        (c) =>
          d.summary.toLowerCase().includes(c) ||
          d.tags.some((t) => t.toLowerCase().includes(c)),
      ),
    )
    .slice(0, 5)
    .map((d) => ({ id: d.id, summary: d.summary }));

  return {
    query,
    generatedAt: new Date().toISOString(),
    concepts,
    confidence,
    recommendedFirstRead,
    relevantNodes,
    ancestorSummaries: [...ancestorSet.values()].slice(0, 6),
    relatedDecisions,
    memoryUsed,
  };
}
