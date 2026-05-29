import path from "node:path";
import type { RepomindConfig } from "../types/project.js";
import type { ParsedFileMeta } from "../types/project.js";

const FEATURE_PATTERNS: Array<{ feature: string; patterns: RegExp[] }> = [
  {
    feature: "auth",
    patterns: [/auth/i, /login/i, /signup/i, /sign-?in/i, /jwt/i, /session/i],
  },
  {
    feature: "dashboard",
    patterns: [/dashboard/i, /analytics/i],
  },
  {
    feature: "project-management",
    patterns: [/project/i, /workspace/i],
  },
  {
    feature: "payments",
    patterns: [/payment/i, /billing/i, /stripe/i, /checkout/i],
  },
  {
    feature: "file-upload",
    patterns: [/upload/i, /asset/i, /file-upload/i],
  },
  {
    feature: "video-generation",
    patterns: [/video/i, /render/i, /preview/i, /remotion/i, /generation/i],
  },
  {
    feature: "database",
    patterns: [/schema\.prisma/i, /prisma/i, /migration/i, /model/i],
  },
  {
    feature: "api",
    patterns: [/routes?\//i, /api\//i, /controller/i, /endpoint/i],
  },
  {
    feature: "landing",
    patterns: [/landing/i, /hero/i, /marketing/i],
  },
];

export function inferFeatures(
  relativePath: string,
  parsed: ParsedFileMeta,
  config: RepomindConfig,
): string[] {
  const features = new Set<string>();
  const haystack = [
    relativePath,
    path.basename(relativePath),
    ...parsed.symbols,
    ...parsed.tags,
    ...parsed.routes,
  ]
    .join(" ")
    .toLowerCase();

  for (const { feature, patterns } of FEATURE_PATTERNS) {
    if (patterns.some((p) => p.test(haystack))) {
      features.add(feature);
    }
  }

  for (const [feature, hints] of Object.entries(config.featureHints)) {
    if (hints.some((h) => haystack.includes(h.toLowerCase()))) {
      features.add(feature);
    }
  }

  return [...features];
}

export function featureNodeId(feature: string): string {
  return `feature_${feature.replace(/[^a-zA-Z0-9]+/g, "_")}`;
}
