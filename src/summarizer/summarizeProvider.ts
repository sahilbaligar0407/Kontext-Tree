import type { ContextNode } from "../types/contextNode.js";

export interface SummarizeProvider {
  summarizeFile(node: ContextNode): Promise<string | null>;
  summarizeFolder(node: ContextNode, children: ContextNode[]): Promise<string | null>;
}

/** Extension point for LLM summaries — disabled by default in V1. */
export const nullSummarizeProvider: SummarizeProvider = {
  async summarizeFile() {
    return null;
  },
  async summarizeFolder() {
    return null;
  },
};

export async function summarizeWithProvider(
  provider: SummarizeProvider,
  type: "file" | "folder",
  node: ContextNode,
  children: ContextNode[] = [],
): Promise<string | null> {
  if (type === "file") return provider.summarizeFile(node);
  return provider.summarizeFolder(node, children);
}
