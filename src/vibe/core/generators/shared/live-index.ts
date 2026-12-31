/**
 * Live Index - In-memory file index for the smart dev watcher
 *
 * Maintained by the dev watcher across the lifetime of the dev server.
 * Surgically updated on each file change - no rescan needed.
 * Passed to generators so they skip their own discovery scans.
 */

import "server-only";

import { existsSync, readFileSync, statSync } from "node:fs";
import { relative } from "node:path";

import { siteDefinitionFile } from "../../../env/site";
import { getApiDir, getSiteId, getUiDir } from "../../project-paths";
import {
  findSiteFiles,
  isEndpointFile,
  isOnSite,
} from "../../site/endpoint-files";
import { siteRouteFiles } from "../../site/route-files";
import { sitePageFolders } from "../../site/site-config";
import { findFilesRecursively, toPosixPath } from "./utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Which generator group a changed file belongs to
 */
interface FileClass {
  /** definition.ts or route.ts - affects endpoint generators */
  endpoints?: boolean;
  /** route-client.ts - affects client-routes generator */
  clientRoutes?: boolean;
  /** task.ts or task-runner.ts - affects task-index generator */
  taskIndex?: boolean;
  /** seeds.ts - affects seeds generator */
  seeds?: boolean;
  /** email.tsx / *.email.tsx - affects email-templates generator */
  emailTemplates?: boolean;
  /** indicators.ts - affects indicator-index generator */
  indicatorIndex?: boolean;
  /** graph-seeds.ts - affects graph-seeds-index generator */
  graphSeedsIndex?: boolean;
  /** system-prompt.ts - affects prompt-fragments generator */
  promptFragments?: boolean;
  /** skill.ts anywhere in api/ - affects skills-index generator */
  skillsIndex?: boolean;
  /** category.ts - affects category-index generator */
  categoryIndex?: boolean;
  /** page.tsx or layout.tsx - affects tanstack-routes, next-app, native-indexes generators */
  platformRoutes?: boolean;
}

/** Dirty flags - which generator groups need to run */
interface DirtyFlags {
  endpoints: boolean;
  apiRouteRegistration: boolean;
  pageRouteMembership: boolean;
  clientRoutes: boolean;
  taskIndex: boolean;
  seeds: boolean;
  emailTemplates: boolean;
  indicatorIndex: boolean;
  graphSeedsIndex: boolean;
  promptFragments: boolean;
  skillsIndex: boolean;
  categoryIndex: boolean;
  /** page.tsx / layout.tsx changed — tanstack-routes, next-app, native-indexes need re-run */
  platformRoutes: boolean;
}

/**
 * Live in-memory index maintained by the dev watcher.
 * All Sets contain absolute paths.
 *
 * Must remain structurally assignable to `GeneratorInputIndex` (shared-inputs.ts),
 * which is the shape generators' `findInputs` actually consumes — the orchestrator
 * passes this straight into it, so dropping or renaming a file-set field below
 * breaks that call site at compile time. Deliberately NOT declared as
 * `extends GeneratorInputIndex`: that contract exposes ReadonlySet to consumers,
 * while the watcher mutates these sets in place. The dependency direction is
 * one-way (shared-inputs knows nothing about this module) so the generator
 * contract stays watcher-free and a fork with no watcher can drop this file.
 */
export interface LiveIndex {
  // --- Endpoint generators (endpoints-index, endpoint, route-handlers) ---
  definitionFiles: Set<string>;
  routeFiles: Set<string>;

  // --- Client-routes generator ---
  clientRouteFiles: Set<string>;

  // --- Task-index generator ---
  taskFiles: Set<string>;
  taskRunnerFiles: Set<string>;

  // --- Seeds generator ---
  seedFiles: Set<string>;

  // --- Email-templates generator ---
  emailFiles: Set<string>;

  // --- Indicator-index generator ---
  indicatorFiles: Set<string>;

  // --- Graph-seeds-index generator ---
  graphSeedFiles: Set<string>;

  // --- Prompt-fragments generator ---
  promptFragmentFiles: Set<string>;

  // --- Skills-index generator ---
  defaultSkillFiles: Set<string>;

  // --- Category-index generator ---
  categoryFiles: Set<string>;

  // --- Platform surface generators (tanstack-routes, next-app, native-indexes) ---
  pageFiles: Set<string>;
  layoutFiles: Set<string>;

  /**
   * Per-definition HTTP method cache.
   * key = absolute path to definition.ts
   * value = sorted array of method names e.g. ["GET", "POST"]
   */
  methodCache: Map<string, string[]>;
  routeMethodCache: Map<string, string>;

  /** Which generators need to run */
  dirty: DirtyFlags;
}

// ---------------------------------------------------------------------------
// HTTP method extraction (text-based, no dynamic import)
// ---------------------------------------------------------------------------

const HTTP_METHODS = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
] as const;

/**
 * Extract exported HTTP method names from a definition.ts file using regex.
 * Returns sorted array so comparisons are deterministic.
 *
 * Looks for patterns like:
 *   export const { GET, POST, tools } = endpointsHandler({...})
 *   or top-level keys in an object export: GET: { ... }, POST: { ... }
 */
function extractMethodsFromFile(absPath: string): string[] {
  if (!existsSync(absPath)) {
    return [];
  }

  let content: string;
  try {
    content = readFileSync(absPath, "utf-8");
  } catch {
    return [];
  }

  const found = new Set<string>();

  for (const method of HTTP_METHODS) {
    // Match:  GET: {  or  GET:{  or  [Methods.GET]:  or  export ... GET ...
    const patterns = [
      // Object key pattern: `GET:` or `GET :` at start of line or after comma/brace
      new RegExp(`(?:^|[,{\\s])${method}\\s*:`, "m"),
      // Export destructure: `export const { GET, POST`
      new RegExp(`\\bexport\\s+const\\s+\\{[^}]*\\b${method}\\b`, "m"),
      new RegExp(
        `\\bexport\\s+(?:const|(?:async\\s+)?function)\\s+${method}\\b`,
      ),
      // Methods enum: Methods.GET
      new RegExp(`Methods\\.${method}\\b`),
    ];

    if (patterns.some((re) => re.test(content))) {
      found.add(method);
    }
  }

  return [...found].toSorted();
}

// ---------------------------------------------------------------------------
// File classification
// ---------------------------------------------------------------------------

/**
 * Given a relative or absolute filename (as reported by fs.watch),
 * return which generator groups it affects - or null if irrelevant.
 */
/** Generated, temp, dependency and hidden paths never feed a generator. */
function isIgnoredWatchPath(normalized: string): boolean {
  return (
    normalized.startsWith("app/") ||
    normalized.includes("node_modules") ||
    normalized.includes(".git") ||
    normalized.includes(".next") ||
    normalized.includes("generated") ||
    normalized.includes(".tmp") ||
    normalized.includes("~") ||
    normalized.startsWith(".")
  );
}

function isSiteConfig(path: string): boolean {
  return `src/${path}`.endsWith(siteDefinitionFile(getSiteId()));
}

export function classifyFile(filename: string): FileClass | null {
  const normalized = toPosixPath(filename);
  if (isIgnoredWatchPath(normalized)) {
    return null;
  }

  const base = normalized.split("/").at(-1) ?? normalized;

  if (isSiteConfig(normalized)) {
    return { endpoints: true, platformRoutes: true };
  }
  if (base === "definition.ts") {
    return { endpoints: true };
  }
  if (base === "route.ts") {
    return { endpoints: true };
  }
  if (base === "route-client.ts") {
    return { clientRoutes: true };
  }
  if (base === "task.ts") {
    return { taskIndex: true };
  }
  if (base === "task-runner.ts") {
    return { taskIndex: true };
  }
  if (base === "seeds.ts") {
    return { seeds: true };
  }
  if (base === "email.tsx" || base.endsWith(".email.tsx")) {
    return { emailTemplates: true };
  }
  if (base === "indicators.ts") {
    return { indicatorIndex: true };
  }
  if (base === "graph-seeds.ts") {
    return { graphSeedsIndex: true };
  }
  if (base === "system-prompt.ts") {
    return { promptFragments: true };
  }

  // skill.ts and its skill.prompt.ts anywhere in api/ (default-skills or module-level)
  if (base === "skill.ts" || base === "skill.prompt.ts") {
    return { skillsIndex: true };
  }

  if (base === "category.ts") {
    return { categoryIndex: true };
  }

  if (base === "page.tsx" || base === "layout.tsx") {
    return { platformRoutes: true };
  }

  return null;
}

// ---------------------------------------------------------------------------
// Build (initial full scan)
// ---------------------------------------------------------------------------

function siteFiles(name: "page.tsx" | "layout.tsx"): Set<string> {
  return new Set(siteRouteFiles(name).files.map(({ siteFile }) => siteFile));
}

/**
 * Perform an initial full scan and return a populated LiveIndex.
 * Called once on dev server startup.
 */
export function buildLiveIndex(): LiveIndex {
  const apiDir = getApiDir();

  const definitionFiles = new Set(findSiteFiles("definition.ts"));
  const routeFiles = new Set(findSiteFiles("route.ts"));
  const clientRouteFiles = new Set(findSiteFiles("route-client.ts"));
  const taskFiles = new Set(findSiteFiles("task.ts"));
  const taskRunnerFiles = new Set(findSiteFiles("task-runner.ts"));
  const seedFiles = new Set(findFilesRecursively(apiDir, "seeds.ts"));

  const emailTsxFiles = findFilesRecursively(apiDir, "email.tsx");
  // findFilesRecursively returns POSIX-style paths, so "/email.tsx" matches
  // on every platform.
  const emailDotTsxFiles = findFilesRecursively(apiDir, ".email.tsx").filter(
    (f) => !f.endsWith("/email.tsx"),
  );
  const emailFiles = new Set([...emailTsxFiles, ...emailDotTsxFiles]);

  const indicatorFiles = new Set(findFilesRecursively(apiDir, "indicators.ts"));
  const graphSeedFiles = new Set(
    findFilesRecursively(apiDir, "graph-seeds.ts"),
  );
  const promptFragmentFiles = new Set(
    findFilesRecursively(apiDir, "system-prompt.ts"),
  );
  const defaultSkillFiles = new Set(findFilesRecursively(apiDir, "skill.ts"));
  const categoryFiles = new Set(findFilesRecursively(apiDir, "category.ts"));

  const pageFiles = siteFiles("page.tsx");
  const layoutFiles = siteFiles("layout.tsx");

  // Build method cache for all definition files
  const methodCache = new Map<string, string[]>();
  for (const defFile of definitionFiles) {
    methodCache.set(defFile, extractMethodsFromFile(defFile));
  }

  const routeMethodCache = new Map(
    [...routeFiles].map((file) => [
      file,
      extractMethodsFromFile(file).join(","),
    ]),
  );

  const dirty: DirtyFlags = {
    endpoints: true,
    apiRouteRegistration: false,
    pageRouteMembership: false,
    clientRoutes: true,
    taskIndex: true,
    seeds: true,
    emailTemplates: true,
    indicatorIndex: true,
    graphSeedsIndex: true,
    promptFragments: true,
    skillsIndex: true,
    categoryIndex: true,
    platformRoutes: true,
  };

  return {
    definitionFiles,
    routeFiles,
    clientRouteFiles,
    taskFiles,
    taskRunnerFiles,
    seedFiles,
    emailFiles,
    indicatorFiles,
    graphSeedFiles,
    promptFragmentFiles,
    defaultSkillFiles,
    categoryFiles,
    pageFiles,
    layoutFiles,
    methodCache,
    routeMethodCache,
    dirty,
  };
}

// ---------------------------------------------------------------------------
// Update (surgical per-file-change update)
// ---------------------------------------------------------------------------

/**
 * Surgically update the live index when a file changes.
 * Sets the appropriate dirty flags.
 *
 * @param index - The current live index (mutated in place)
 * @param eventType - "rename" (create/delete) or "change" (modify)
 * @param absPath - Absolute path to the changed file
 */
export function updateLiveIndex(
  index: LiveIndex,
  eventType: "rename" | "change",
  absPath: string,
): void {
  // Normalize so the index stays POSIX-style on every platform — matches
  // what findFilesRecursively produces for the initial scan.
  const normalized = toPosixPath(absPath);
  const base = normalized.split("/").at(-1) ?? "";
  const fileExists = existsSync(normalized);

  if (isSiteConfig(normalized)) {
    // Another list of folders and modules: every file set can differ.
    Object.assign(index, buildLiveIndex());
    index.dirty.apiRouteRegistration = true;
    index.dirty.pageRouteMembership = true;
    return;
  }

  if (isEndpointFile(base) && !isOnSite(normalized)) {
    return;
  }

  if (base === "definition.ts") {
    if (eventType === "rename") {
      if (fileExists) {
        index.definitionFiles.add(normalized);
      } else {
        index.definitionFiles.delete(normalized);
        index.methodCache.delete(normalized);
      }
    }
    // For both rename and change, refresh method cache
    if (fileExists) {
      const prevMethods = index.methodCache.get(normalized) ?? [];
      const newMethods = extractMethodsFromFile(normalized);
      index.methodCache.set(normalized, newMethods);
      // Only dirty if methods actually changed (or file was added/removed)
      if (
        eventType === "rename" ||
        prevMethods.join(",") !== newMethods.join(",")
      ) {
        index.dirty.endpoints = true;
      }
    } else {
      index.dirty.endpoints = true;
    }
    return;
  }

  if (base === "route.ts") {
    const previousMethods = index.routeMethodCache.get(normalized);
    const methods = fileExists
      ? extractMethodsFromFile(normalized).join(",")
      : undefined;
    if (previousMethods !== methods) {
      index.dirty.apiRouteRegistration = true;
    }
    if (methods !== undefined) {
      index.routeMethodCache.set(normalized, methods);
      index.routeFiles.add(normalized);
    } else {
      index.routeMethodCache.delete(normalized);
      index.routeFiles.delete(normalized);
    }
    index.dirty.endpoints = true;
    return;
  }

  if (base === "route-client.ts") {
    if (fileExists) {
      index.clientRouteFiles.add(normalized);
    } else {
      index.clientRouteFiles.delete(normalized);
    }
    index.dirty.clientRoutes = true;
    return;
  }

  if (base === "task.ts") {
    if (fileExists) {
      index.taskFiles.add(normalized);
    } else {
      index.taskFiles.delete(normalized);
    }
    index.dirty.taskIndex = true;
    return;
  }

  if (base === "task-runner.ts") {
    if (fileExists) {
      index.taskRunnerFiles.add(normalized);
    } else {
      index.taskRunnerFiles.delete(normalized);
    }
    index.dirty.taskIndex = true;
    return;
  }

  if (base === "seeds.ts") {
    if (fileExists) {
      index.seedFiles.add(normalized);
    } else {
      index.seedFiles.delete(normalized);
    }
    index.dirty.seeds = true;
    return;
  }

  if (base === "email.tsx" || base.endsWith(".email.tsx")) {
    if (fileExists) {
      index.emailFiles.add(normalized);
    } else {
      index.emailFiles.delete(normalized);
    }
    index.dirty.emailTemplates = true;
    return;
  }

  if (base === "indicators.ts") {
    if (fileExists) {
      index.indicatorFiles.add(normalized);
    } else {
      index.indicatorFiles.delete(normalized);
    }
    index.dirty.indicatorIndex = true;
    return;
  }

  if (base === "graph-seeds.ts") {
    if (fileExists) {
      index.graphSeedFiles.add(normalized);
    } else {
      index.graphSeedFiles.delete(normalized);
    }
    index.dirty.graphSeedsIndex = true;
    return;
  }

  if (base === "system-prompt.ts") {
    if (fileExists) {
      index.promptFragmentFiles.add(normalized);
    } else {
      index.promptFragmentFiles.delete(normalized);
    }
    index.dirty.promptFragments = true;
    return;
  }

  if (base === "skill.prompt.ts") {
    index.dirty.skillsIndex = true;
    return;
  }

  if (base === "skill.ts") {
    if (fileExists) {
      index.defaultSkillFiles.add(normalized);
    } else {
      index.defaultSkillFiles.delete(normalized);
    }
    index.dirty.skillsIndex = true;
    return;
  }

  if (base === "category.ts") {
    if (fileExists) {
      index.categoryFiles.add(normalized);
    } else {
      index.categoryFiles.delete(normalized);
    }
    index.dirty.categoryIndex = true;
    return;
  }

  if (base === "page.tsx" || base === "layout.tsx") {
    const folder = toPosixPath(relative(getUiDir(), normalized)).split("/")[0];
    if (folder !== undefined && sitePageFolders().includes(folder)) {
      const files = base === "page.tsx" ? index.pageFiles : index.layoutFiles;
      if (files.has(normalized) !== fileExists) {
        index.dirty.pageRouteMembership = true;
      }
      if (fileExists) {
        files.add(normalized);
      } else {
        files.delete(normalized);
      }
      index.dirty.platformRoutes = true;
    } else if (normalized.startsWith(`${toPosixPath(getUiDir())}/`)) {
      // The generated route is built from what a shared page exports.
      index.dirty.platformRoutes = true;
    }
  }
}

/**
 * Reset all dirty flags after generators have run
 */
export function clearDirtyFlags(index: LiveIndex): void {
  index.dirty.endpoints = false;
  index.dirty.apiRouteRegistration = false;
  index.dirty.pageRouteMembership = false;
  index.dirty.clientRoutes = false;
  index.dirty.taskIndex = false;
  index.dirty.seeds = false;
  index.dirty.emailTemplates = false;
  index.dirty.indicatorIndex = false;
  index.dirty.graphSeedsIndex = false;
  index.dirty.promptFragments = false;
  index.dirty.skillsIndex = false;
  index.dirty.categoryIndex = false;
  index.dirty.platformRoutes = false;
}

/**
 * A directory that appeared (created, moved or copied in): fs.watch reports
 * one "rename" for the directory itself and none for the files inside it, so
 * a new feature folder with its own task.ts or definition.ts was never
 * indexed. Indexes every generator input file below it. Returns whether the
 * path was a directory.
 */
export function addDirectoryToLiveIndex(
  index: LiveIndex,
  watchRelativePath: string,
  absPath: string,
): boolean {
  if (isIgnoredWatchPath(toPosixPath(watchRelativePath))) {
    return false;
  }
  const normalized = toPosixPath(absPath);
  let isDirectory = false;
  try {
    isDirectory = statSync(normalized).isDirectory();
  } catch {
    return false;
  }
  if (!isDirectory) {
    return false;
  }
  for (const file of findFilesRecursively(
    normalized,
    (name) => classifyFile(name) !== null,
  )) {
    updateLiveIndex(index, "rename", file);
  }
  return true;
}

/** Directory removal can arrive without events for its routes and layouts. */
export function removeDirectoryRoutesFromLiveIndex(
  index: LiveIndex,
  watchRelativePath: string,
  absPath: string,
): void {
  if (
    isIgnoredWatchPath(toPosixPath(watchRelativePath)) ||
    existsSync(absPath)
  ) {
    return;
  }
  const prefix = `${toPosixPath(absPath)}/`;
  for (const routes of [index.routeFiles, index.pageFiles, index.layoutFiles]) {
    for (const route of routes) {
      if (route.startsWith(prefix)) {
        updateLiveIndex(index, "rename", route);
      }
    }
  }
}
