export interface RepomindConfig {
  projectName?: string;
  ignore: string[];
  include: string[];
  maxFileSizeBytes: number;
  collapseFolders: string[];
  featureHints: Record<string, string[]>;
  designPreferences: string[];
}

export const DEFAULT_CONFIG: RepomindConfig = {
  ignore: [],
  include: [],
  maxFileSizeBytes: 250_000,
  collapseFolders: [
    "node_modules",
    "dist",
    "build",
    ".next",
    "coverage",
    ".turbo",
    ".vercel",
    ".cache",
    ".git",
  ],
  featureHints: {},
  designPreferences: [],
};

export interface ProjectMeta {
  name: string;
  root: string;
  version: string;
  generatedAt: string;
  lastBuild: string;
  stats: {
    filesScanned: number;
    filesIgnored: number;
    foldersCollapsed: number;
    nodesCreated: number;
    featuresDetected: number;
  };
}

export interface DecisionRecord {
  id: string;
  timestamp: string;
  summary: string;
  tags: string[];
  affects: string[];
}

export interface TreeMeta {
  rootId: string;
  nodeCount: number;
}

export interface BuildState {
  repoRoot: string;
  config: RepomindConfig;
  nodes: Map<string, import("./contextNode.js").ContextNode>;
  indexes: import("./indexes.js").RepoIndexes;
  fileHashes: Record<string, string>;
  memory: import("./memory.js").RepoMemory;
  decisions: DecisionRecord[];
  project: ProjectMeta;
  tree: TreeMeta;
  stats: {
    filesScanned: number;
    filesIgnored: number;
    foldersCollapsed: number;
  };
}

export interface ParsedFileMeta {
  imports: string[];
  exports: string[];
  symbols: string[];
  routes: string[];
  tags: string[];
  dependencies: string[];
}

export interface ScannedFile {
  relativePath: string;
  absolutePath: string;
  sizeBytes: number;
  lastModified: string;
  language: string;
  nodeType: import("./contextNode.js").ContextNodeType;
  importance: number;
  skipped: boolean;
  skipReason?: string;
}
