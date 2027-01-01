/**
 * Lets a browser keep the modules that have not changed.
 *
 * Vite writes the time of the last change into the address of a changed module
 * and of everything that imports it. Modules without a change have no such
 * version, so each page load asked for all of them again: over a thousand
 * answers "not changed" through the six connections that all tabs share. Here
 * every module starts with the version "since the server runs", and an address
 * with a version stays valid until the address changes.
 */

import type { Connect, Plugin } from "vite";

const VERSION = /[?&]t=(\d+)/;
/** The page itself imports it without a version, and two copies break it. */
const REACT_REFRESH = "/@react-refresh";
const KEEP = "private, max-age=604800, immutable";

/** Whether a module was requested by a hot update, not by the page load. */
export function isHotUpdate(
  url: string,
  pageStartedAt = performance.timeOrigin,
): boolean {
  const version = VERSION.exec(url)?.[1];
  return version !== undefined && Number(version) > pageStartedAt;
}

const keepVersioned: Connect.NextHandleFunction = (req, res, next) => {
  if (req.url && VERSION.test(req.url)) {
    const setHeader = res.setHeader.bind(res);
    res.setHeader = (name, value): typeof res =>
      setHeader(
        name,
        name === "Cache-Control" && value === "no-cache" ? KEEP : value,
      );
  }
  next();
};

export function devModuleVersions(): Plugin {
  return {
    name: "vibe-dev-module-versions",
    apply: "serve",
    configureServer(server): void {
      const graph = server.environments.client.moduleGraph;
      const startedAt = Date.now();
      const modules = graph.idToModuleMap;
      const add = modules.set.bind(modules);
      modules.set = (id, mod): typeof modules => {
        if (mod.lastHMRTimestamp === 0 && id !== REACT_REFRESH) {
          mod.lastHMRTimestamp = startedAt;
        }
        return add(id, mod);
      };
      // Vite renews the version only for changes it sends as a hot update, and
      // not in a module that accepts the changed one: that would go on naming
      // the address of the old code.
      const invalidate = graph.invalidateModule.bind(graph);
      graph.invalidateModule = (
        mod,
        seen = new Set(),
        timestamp = Date.now(),
        isHmr = false,
        soft,
      ): void => {
        invalidate(
          mod,
          seen,
          timestamp,
          isHmr || mod.id !== REACT_REFRESH,
          soft,
        );
        for (const importer of mod.importers) {
          if (importer.acceptedHmrDeps.has(mod) && !seen.has(importer)) {
            graph.invalidateModule(importer, seen, timestamp, true, true);
          }
        }
      };
      // Before every middleware that answers.
      server.middlewares.stack.unshift({
        route: "",
        handle: keepVersioned,
      });
    },
  };
}
