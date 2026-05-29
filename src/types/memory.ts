export interface FocusRing {
  centerNodeId: string;
  radius1: string[];
  radius2: string[];
  activatedAt: string;
  reason: string;
}

export interface RepoMemory {
  hot: {
    currentFocus: string | null;
    recentNodes: string[];
    recentQueries: string[];
    recentFeatures: string[];
  };
  warm: {
    focusRings: Record<string, FocusRing>;
  };
  cold: {
    treePath: string;
    lastBuild: string;
  };
}

export function createEmptyMemory(): RepoMemory {
  return {
    hot: {
      currentFocus: null,
      recentNodes: [],
      recentQueries: [],
      recentFeatures: [],
    },
    warm: {
      focusRings: {},
    },
    cold: {
      treePath: ".repomind/tree.json",
      lastBuild: "",
    },
  };
}
