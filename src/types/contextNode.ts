export type ContextNodeType =
  | "project"
  | "folder"
  | "collapsed_folder"
  | "file"
  | "feature"
  | "decision"
  | "design_rule"
  | "asset"
  | "config";

export interface ContextNode {
  id: string;
  type: ContextNodeType;
  name: string;
  path?: string;
  summary: string;
  importance: number;
  hash?: string;
  language?: string;
  children: string[];
  parents: string[];
  tags: string[];
  symbols: string[];
  imports: string[];
  exports: string[];
  routes: string[];
  dependencies: string[];
  relatedFiles: string[];
  relatedFeatures: string[];
  relatedDecisions: string[];
  metadata: {
    sizeBytes?: number;
    lastModified?: string;
    lastScanned?: string;
    collapsed?: boolean;
    reason?: string;
  };
}

export function createEmptyNode(
  id: string,
  type: ContextNodeType,
  name: string,
): ContextNode {
  return {
    id,
    type,
    name,
    summary: "",
    importance: 0.5,
    children: [],
    parents: [],
    tags: [],
    symbols: [],
    imports: [],
    exports: [],
    routes: [],
    dependencies: [],
    relatedFiles: [],
    relatedFeatures: [],
    relatedDecisions: [],
    metadata: {},
  };
}

export function nodeIdFromPath(
  prefix: string,
  relativePath: string,
): string {
  const slug = relativePath
    .replace(/\\/g, "/")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  return `${prefix}_${slug || "root"}`;
}
