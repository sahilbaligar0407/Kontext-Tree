import { Project } from "ts-morph";
import type { ParsedFileMeta } from "../types/project.js";

const ROUTE_PATTERNS = [
  /(?:app|router)\.(?:get|post|put|patch|delete|use)\s*\(\s*['"`]([^'"`]+)['"`]/g,
  /path:\s*['"`]([^'"`]+)['"`]/g,
  /<Route[^>]+path=['"`]([^'"`]+)['"`]/g,
];

export function parseTypeScript(filePath: string): ParsedFileMeta {
  const project = new Project({
    useInMemoryFileSystem: false,
    skipAddingFilesFromTsConfig: true,
  });

  let sourceFile;
  try {
    sourceFile = project.addSourceFileAtPath(filePath);
  } catch {
    return {
      imports: [],
      exports: [],
      symbols: [],
      routes: [],
      tags: [],
      dependencies: [],
    };
  }

  const imports: string[] = [];
  const exports: string[] = [];
  const symbols: string[] = [];
  const routes: string[] = [];
  const tags: string[] = [];
  const dependencies: string[] = [];

  for (const imp of sourceFile.getImportDeclarations()) {
    const spec = imp.getModuleSpecifierValue();
    imports.push(spec);
    dependencies.push(spec);
  }

  for (const [name, decls] of sourceFile.getExportedDeclarations()) {
    exports.push(name);
    for (const decl of decls) {
      const symName = decl.getSymbol()?.getName();
      if (symName) symbols.push(symName);
    }
  }

  for (const fn of sourceFile.getFunctions()) {
    const name = fn.getName();
    if (name) symbols.push(name);
  }

  for (const cls of sourceFile.getClasses()) {
    const name = cls.getName();
    if (name) symbols.push(name);
  }

  for (const iface of sourceFile.getInterfaces()) {
    symbols.push(iface.getName());
  }

  for (const typeAlias of sourceFile.getTypeAliases()) {
    symbols.push(typeAlias.getName());
  }

  const varDecls = sourceFile.getVariableDeclarations();
  for (const v of varDecls) {
    const name = v.getName();
    if (name.startsWith("use") && name.length > 3) {
      symbols.push(name);
      tags.push("hook");
    } else if (name && /^[A-Z]/.test(name)) {
      symbols.push(name);
      tags.push("component");
    }
  }

  const content = sourceFile.getFullText();
  for (const pattern of ROUTE_PATTERNS) {
    let m;
    while ((m = pattern.exec(content)) !== null) {
      routes.push(m[1]);
    }
  }

  const lowerPath = filePath.toLowerCase();
  if (lowerPath.endsWith(".tsx") || lowerPath.endsWith(".jsx")) {
    tags.push("react");
  }
  if (lowerPath.includes("page")) tags.push("page");
  if (lowerPath.includes("route")) tags.push("route", "api");
  if (lowerPath.includes("hook")) tags.push("hook");
  if (lowerPath.includes("middleware")) tags.push("middleware");

  return {
    imports: [...new Set(imports)],
    exports: [...new Set(exports)],
    symbols: [...new Set(symbols)],
    routes: [...new Set(routes)],
    tags: [...new Set(tags)],
    dependencies: [...new Set(dependencies)],
  };
}
