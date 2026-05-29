import { z } from "zod";

const contextNodeSchema = z.object({
  id: z.string(),
  type: z.enum([
    "project",
    "folder",
    "collapsed_folder",
    "file",
    "feature",
    "decision",
    "design_rule",
    "asset",
    "config",
  ]),
  name: z.string(),
  path: z.string().optional(),
  summary: z.string(),
  importance: z.number(),
  hash: z.string().optional(),
  language: z.string().optional(),
  children: z.array(z.string()),
  parents: z.array(z.string()),
  tags: z.array(z.string()),
  symbols: z.array(z.string()),
  imports: z.array(z.string()),
  exports: z.array(z.string()),
  routes: z.array(z.string()),
  dependencies: z.array(z.string()),
  relatedFiles: z.array(z.string()),
  relatedFeatures: z.array(z.string()),
  relatedDecisions: z.array(z.string()),
  metadata: z
    .object({
      sizeBytes: z.number().optional(),
      lastModified: z.string().optional(),
      lastScanned: z.string().optional(),
      collapsed: z.boolean().optional(),
      reason: z.string().optional(),
    })
    .default({}),
});

export const nodesFileSchema = z.record(z.string(), contextNodeSchema);

export const indexesSchema = z.object({
  pathIndex: z.record(z.string(), z.string()),
  symbolIndex: z.record(z.string(), z.array(z.string())),
  featureIndex: z.record(z.string(), z.array(z.string())),
  routeIndex: z.record(z.string(), z.array(z.string())),
  dependencyIndex: z.record(z.string(), z.array(z.string())),
  designIndex: z.record(z.string(), z.array(z.string())),
  tagIndex: z.record(z.string(), z.array(z.string())),
});

export const memorySchema = z.object({
  hot: z.object({
    currentFocus: z.string().nullable(),
    recentNodes: z.array(z.string()),
    recentQueries: z.array(z.string()),
    recentFeatures: z.array(z.string()),
  }),
  warm: z.object({
    focusRings: z.record(
      z.string(),
      z.object({
        centerNodeId: z.string(),
        radius1: z.array(z.string()),
        radius2: z.array(z.string()),
        activatedAt: z.string(),
        reason: z.string(),
      }),
    ),
  }),
  cold: z.object({
    treePath: z.string(),
    lastBuild: z.string(),
  }),
});

export const projectSchema = z.object({
  name: z.string(),
  root: z.string(),
  version: z.string(),
  generatedAt: z.string(),
  lastBuild: z.string(),
  stats: z.object({
    filesScanned: z.number(),
    filesIgnored: z.number(),
    foldersCollapsed: z.number(),
    nodesCreated: z.number(),
    featuresDetected: z.number(),
  }),
});

export const treeSchema = z.object({
  rootId: z.string(),
  nodeCount: z.number(),
});

export const contextPacketSchema = z.object({
  query: z.string(),
  generatedAt: z.string(),
  concepts: z.array(z.string()),
  confidence: z.number(),
  recommendedFirstRead: z.array(z.string()),
  relevantNodes: z.array(
    z.object({
      id: z.string(),
      path: z.string().optional(),
      type: z.string(),
      score: z.number(),
      summary: z.string(),
      reason: z.string(),
    }),
  ),
  ancestorSummaries: z.array(
    z.object({
      id: z.string(),
      path: z.string().optional(),
      summary: z.string(),
    }),
  ),
  relatedDecisions: z.array(
    z.object({
      id: z.string(),
      summary: z.string(),
    }),
  ),
  memoryUsed: z.object({
    hotMatches: z.array(z.string()),
    warmMatches: z.array(z.string()),
    indexMatches: z.array(z.string()),
  }),
});

export function parseOrThrow<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
  label: string,
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid ${label}: ${result.error.message}`);
  }
  return result.data;
}
