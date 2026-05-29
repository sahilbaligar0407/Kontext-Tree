import path from "node:path";
import type { ContextNode } from "../types/contextNode.js";
import type { BuildState, ScannedFile } from "../types/project.js";
import { createEmptyNode, nodeIdFromPath } from "../types/contextNode.js";
import { parseFile } from "../parser/parseFile.js";
import { hashFile } from "../scanner/hashFile.js";
import { shouldCollapseFolder } from "../scanner/ignoreRules.js";
import {
  featureNodeId,
  inferFeatures,
} from "../summarizer/featureHeuristics.js";
import { summarizeFile } from "../summarizer/summarizeFile.js";
import { summarizeFolder } from "../summarizer/summarizeFolder.js";
import { summarizeProject } from "../summarizer/summarizeProject.js";
import { linkParentChild } from "./treeTraversal.js";

const ROOT_ID = "node_project";

export async function buildContextTree(
  state: BuildState,
  scannedFiles: ScannedFile[],
): Promise<void> {
  state.nodes.clear();
  const root = createEmptyNode(ROOT_ID, "project", state.project.name);
  root.path = ".";
  state.nodes.set(ROOT_ID, root);

  const collapsedPaths = new Set<string>();

  for (const file of scannedFiles) {
    if (file.skipped) continue;
    await ensureFolderPath(state, file.relativePath, collapsedPaths);
    await addFileNode(state, file);
  }

  ensureFeatureNodes(state);
  bubbleSummaries(state);
  state.tree = {
    rootId: ROOT_ID,
    nodeCount: state.nodes.size,
  };
}

async function ensureFolderPath(
  state: BuildState,
  filePath: string,
  collapsedPaths: Set<string>,
): Promise<string> {
  const segments = filePath.split("/");
  segments.pop();
  let parentId = ROOT_ID;
  let currentPath = "";

  for (const segment of segments) {
    currentPath = currentPath ? `${currentPath}/${segment}` : segment;

    if (collapsedPaths.has(currentPath)) {
      parentId = nodeIdFromPath("collapsed", currentPath);
      continue;
    }

    if (shouldCollapseFolder(segment, state.config)) {
      const collapsedId = nodeIdFromPath("collapsed", currentPath);
      if (!state.nodes.has(collapsedId)) {
        const node = createEmptyNode(collapsedId, "collapsed_folder", segment);
        node.path = currentPath;
        node.summary = `Collapsed folder ${segment}. Large or generated dependency directory — file-level indexing skipped.`;
        node.importance = 0.1;
        node.metadata.collapsed = true;
        node.metadata.reason = "heavy_or_generated_folder";
        state.nodes.set(collapsedId, node);
        linkParentChild(state.nodes, parentId, collapsedId);
        state.stats.foldersCollapsed++;
      }
      collapsedPaths.add(currentPath);
      parentId = collapsedId;
      continue;
    }

    const folderId = nodeIdFromPath("folder", currentPath);
    if (!state.nodes.has(folderId)) {
      const node = createEmptyNode(folderId, "folder", segment);
      node.path = currentPath;
      node.importance = 0.4;
      state.nodes.set(folderId, node);
      linkParentChild(state.nodes, parentId, folderId);
    }
    parentId = folderId;
  }

  return parentId;
}

async function addFileNode(
  state: BuildState,
  file: ScannedFile,
): Promise<void> {
  const fileId = nodeIdFromPath("file", file.relativePath);
  const parentPath = path.posix.dirname(file.relativePath);
  const parentId =
    parentPath === "."
      ? ROOT_ID
      : state.nodes.has(nodeIdFromPath("collapsed", parentPath))
        ? nodeIdFromPath("collapsed", parentPath)
        : nodeIdFromPath("folder", parentPath);

  const parsed = await parseFile(
    file.absolutePath,
    file.relativePath,
    file.language,
  );

  const features = inferFeatures(file.relativePath, parsed, state.config);
  const node = createEmptyNode(fileId, file.nodeType, path.basename(file.relativePath));
  node.path = file.relativePath;
  node.language = file.language;
  node.importance = file.importance;
  node.imports = parsed.imports;
  node.exports = parsed.exports;
  node.symbols = parsed.symbols;
  node.routes = parsed.routes;
  node.dependencies = parsed.dependencies;
  node.tags = parsed.tags;
  node.relatedFeatures = features.map(featureNodeId);
  node.metadata.sizeBytes = file.sizeBytes;
  node.metadata.lastModified = file.lastModified;
  node.metadata.lastScanned = new Date().toISOString();

  if (!file.skipped) {
    node.hash = await hashFile(file.absolutePath);
    state.fileHashes[file.relativePath] = node.hash;
  }

  node.summary = summarizeFile(node);
  state.nodes.set(fileId, node);
  if (state.nodes.has(parentId)) {
    linkParentChild(state.nodes, parentId, fileId);
  } else {
    linkParentChild(state.nodes, ROOT_ID, fileId);
  }
}

function ensureFeatureNodes(state: BuildState): void {
  const featureFiles = new Map<string, string[]>();

  for (const node of state.nodes.values()) {
    if (node.type !== "file" && node.type !== "config") continue;
    for (const fid of node.relatedFeatures) {
      if (!featureFiles.has(fid)) featureFiles.set(fid, []);
      featureFiles.get(fid)!.push(node.id);
    }
  }

  for (const [fid, fileIds] of featureFiles) {
    const name = fid.replace("feature_", "").replace(/_/g, "-");
    if (!state.nodes.has(fid)) {
      const featureNode = createEmptyNode(fid, "feature", name);
      featureNode.summary = `Feature area: ${name}. Spans ${fileIds.length} related file(s).`;
      featureNode.importance = 0.85;
      featureNode.tags = ["feature", name];
      featureNode.children = [...fileIds];
      state.nodes.set(fid, featureNode);
      linkParentChild(state.nodes, ROOT_ID, fid);
    }
    for (const fileId of fileIds) {
      const fileNode = state.nodes.get(fileId);
      if (fileNode && !fileNode.relatedFiles.includes(fid)) {
        fileNode.relatedFiles.push(fid);
      }
    }
  }
}

function bubbleSummaries(state: BuildState): void {
  const folders = [...state.nodes.values()]
    .filter((n) => n.type === "folder")
    .sort((a, b) => (b.path?.length ?? 0) - (a.path?.length ?? 0));

  for (const folder of folders) {
    const children = folder.children
      .map((id) => state.nodes.get(id))
      .filter((n): n is ContextNode => !!n);
    folder.summary = summarizeFolder(folder, children);
    folder.importance = Math.min(
      1,
      0.3 + children.reduce((max, c) => Math.max(max, c.importance), 0) * 0.5,
    );
  }

  const root = state.nodes.get(ROOT_ID);
  if (root) {
    const topChildren = root.children
      .map((id) => state.nodes.get(id))
      .filter((n): n is ContextNode => !!n);
    root.summary = summarizeProject(state.project.name, topChildren);
  }
}

export function getRootId(): string {
  return ROOT_ID;
}
