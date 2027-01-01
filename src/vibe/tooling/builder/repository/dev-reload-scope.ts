/**
 * Which browser tabs a changed module concerns.
 *
 * Vite and Nitro answer a change without an accept boundary with a reload
 * message to every open tab. Only the tab knows what it loaded, and only the
 * server knows who imports the change. The server therefore sends the part of
 * the import graph the change runs through, and each tab walks it along the
 * modules it has loaded (dev-tab-updates.ts).
 */

import type { EnvironmentModuleNode, ErrorPayload, Update } from "vite";

/** HMR event in place of a `full-reload` that names the changed files. */
export const SCOPED_RELOAD_EVENT = "vibe:scoped-reload";

/** HMR event in place of an `error` message that names its module. */
export const SCOPED_ERROR_EVENT = "vibe:scoped-error";

export interface ReloadScopeModule {
  /** URL path without query, as a browser requests the module. */
  path: string;
  /** Indexes of importers that do not accept an update of this module. */
  importers: number[];
  /** Paths of the modules that do. */
  boundaries: string[];
}

export interface ReloadScope {
  modules: ReloadScopeModule[];
  /** Indexes of the changed modules. */
  changed: number[];
}

export interface ScopedErrorPayload {
  paths: string[];
  err: ErrorPayload["err"];
}

declare module "vite/types/customEvent.d.ts" {
  interface CustomEventMap {
    [SCOPED_RELOAD_EVENT]: ReloadScope;
    [SCOPED_ERROR_EVENT]: ScopedErrorPayload;
  }
}

export function modulePath(url: string): string {
  return url.split("?", 1)[0] ?? url;
}

/** Same rule as Vite's `propagateUpdate`, for one importer. */
function acceptsUpdate(
  importer: EnvironmentModuleNode,
  mod: EnvironmentModuleNode,
): boolean {
  if (importer.acceptedHmrDeps.has(mod)) {
    return true;
  }
  const bindings = mod.id ? importer.importedBindings?.get(mod.id) : undefined;
  const accepted = mod.acceptedHmrExports;
  return Boolean(
    bindings && accepted && [...bindings].every((name) => accepted.has(name)),
  );
}

/**
 * Describe a change for the tabs and collect the updates of every accept
 * boundary on the way. Vite stops at the first chain without one, so its own
 * list would leave out boundaries that other tabs need.
 */
export function describeReload(
  changedModules: Iterable<EnvironmentModuleNode>,
  timestamp: number,
): { scope: ReloadScope; updates: Update[] } {
  const changed = new Set(changedModules);
  // A module that accepts itself only leads to a reload when a tab refused
  // its update, or when it changed together with others.
  const refused = [...changed].every((mod) => mod.isSelfAccepting);
  const modules: ReloadScopeModule[] = [];
  const indexes = new Map<EnvironmentModuleNode, number>();
  const queue: EnvironmentModuleNode[] = [];
  const updates = new Map<string, Update>();

  const addUpdate = (
    boundary: EnvironmentModuleNode,
    accepted: EnvironmentModuleNode,
  ): void => {
    updates.set(`${boundary.url}\n${accepted.url}`, {
      type: boundary.type === "css" ? "css-update" : "js-update",
      path: boundary.url,
      acceptedPath: accepted.url,
      timestamp,
      explicitImportRequired:
        boundary.type !== "css" &&
        /\.(?!(?:[cm]?[jt]sx?|css)$)\w+$/.test(modulePath(accepted.url)),
      isWithinCircularImport: false,
    });
  };
  const indexOf = (mod: EnvironmentModuleNode): number => {
    const known = indexes.get(mod);
    if (known !== undefined) {
      return known;
    }
    const index = modules.length;
    indexes.set(mod, index);
    modules.push({ path: modulePath(mod.url), importers: [], boundaries: [] });
    queue.push(mod);
    return index;
  };

  const changedIndexes: number[] = [];
  for (const mod of changed) {
    if (mod.isSelfAccepting && !refused) {
      addUpdate(mod, mod);
    } else {
      changedIndexes.push(indexOf(mod));
    }
  }
  for (let mod = queue.shift(); mod; mod = queue.shift()) {
    const entry = modules[indexOf(mod)];
    for (const importer of mod.importers) {
      if (acceptsUpdate(importer, mod)) {
        addUpdate(importer, mod);
        entry?.boundaries.push(modulePath(importer.url));
      } else if (
        importer.isSelfAccepting &&
        !(refused && changed.has(importer))
      ) {
        addUpdate(importer, importer);
        entry?.boundaries.push(modulePath(importer.url));
      } else {
        entry?.importers.push(indexOf(importer));
      }
    }
  }
  return {
    scope: { modules, changed: changedIndexes },
    updates: [...updates.values()],
  };
}

/** The shortest import chain that reaches a page without a boundary. */
export function unacceptedChain(scope: ReloadScope): string[] {
  const queue = scope.changed.map((index) => [index]);
  const visited = new Set(scope.changed);
  for (let chain = queue.shift(); chain; chain = queue.shift()) {
    const importers = scope.modules[chain.at(-1) ?? -1]?.importers ?? [];
    if (importers.length === 0) {
      return chain.map((index) => scope.modules[index]?.path ?? "");
    }
    for (const importer of importers) {
      if (!visited.has(importer)) {
        visited.add(importer);
        queue.push([...chain, importer]);
      }
    }
  }
  return [];
}

/**
 * Whether a tab runs code of the change that no boundary in this tab replaces.
 * A loaded module none of whose known importers was loaded counts as such:
 * the page itself asked for it.
 */
export function tabNeedsReload(
  scope: ReloadScope,
  hasLoaded: (path: string) => boolean,
): boolean {
  const visited = new Set<number>();
  let replaced = false;
  const queue = [...scope.changed];
  for (let index = queue.pop(); index !== undefined; index = queue.pop()) {
    const mod = scope.modules[index];
    if (!mod || visited.has(index) || !hasLoaded(mod.path)) {
      continue;
    }
    visited.add(index);
    const importers = mod.importers.filter((importer) => {
      const path = scope.modules[importer]?.path;
      return path !== undefined && hasLoaded(path);
    });
    const hasBoundary = mod.boundaries.some(hasLoaded);
    if (importers.length === 0 && !hasBoundary) {
      return true;
    }
    replaced ||= hasBoundary;
    queue.push(...importers);
  }
  // Left over: nothing of it is loaded, or a loaded import cycle without a way out.
  return visited.size > 0 && !replaced;
}
