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

/** Whether the module replaces everything this importer takes from it. */
function replacesItselfFor(
  importer: EnvironmentModuleNode,
  mod: EnvironmentModuleNode,
): boolean {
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
  /** A tab could not take the update of a module that accepts itself. */
  refused: boolean,
): { scope: ReloadScope; updates: Update[] } {
  const changed = new Set(changedModules);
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
    if (mod.acceptedHmrExports) {
      addUpdate(mod, mod);
      entry?.boundaries.push(modulePath(mod.url));
    }
    for (const importer of mod.importers) {
      if (replacesItselfFor(importer, mod)) {
        continue;
      }
      if (importer.acceptedHmrDeps.has(mod)) {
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

/**
 * Why a tab has to reload: the import chain from the changed module to the
 * loaded one that nothing replaces, or null when the tab can keep its page.
 * A loaded module none of whose known importers was loaded counts as such:
 * the page itself asked for it.
 */
export function tabReloadChain(
  scope: ReloadScope,
  hasLoaded: (path: string) => boolean,
): string[] | null {
  const visited = new Set<number>();
  let replaced = false;
  const queue = scope.changed.map((index) => [index]);
  for (let chain = queue.shift(); chain; chain = queue.shift()) {
    const index = chain.at(-1) ?? -1;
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
      return chain.map((step) => scope.modules[step]?.path ?? "");
    }
    replaced ||= hasBoundary;
    for (const importer of importers) {
      queue.push([...chain, importer]);
    }
  }
  // Left over: nothing of it is loaded, or a loaded import cycle without a way out.
  return visited.size > 0 && !replaced
    ? [...visited].map((index) => scope.modules[index]?.path ?? "")
    : null;
}
