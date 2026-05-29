export interface RepoIndexes {
  pathIndex: Record<string, string>;
  symbolIndex: Record<string, string[]>;
  featureIndex: Record<string, string[]>;
  routeIndex: Record<string, string[]>;
  dependencyIndex: Record<string, string[]>;
  designIndex: Record<string, string[]>;
  tagIndex: Record<string, string[]>;
}

export function createEmptyIndexes(): RepoIndexes {
  return {
    pathIndex: {},
    symbolIndex: {},
    featureIndex: {},
    routeIndex: {},
    dependencyIndex: {},
    designIndex: {},
    tagIndex: {},
  };
}
