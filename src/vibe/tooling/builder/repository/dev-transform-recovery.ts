/**
 * Recover the importers of a module whose transform failed.
 *
 * A file that fails to compile never gets a node in a module runner's
 * evaluated graph: `fetchModule` throws before the runner calls
 * `ensureModule`. Its importer does get a node, and that node keeps the
 * rejected evaluation promise, which the runner replays on every later
 * import. Nitro's dev worker scopes a reload to the evaluated modules of the
 * changed file plus their importers, so fixing the broken file matched
 * nothing in the worker and the importer served the stale parse error until
 * a dev restart.
 *
 * The host module graph still has the edge (import analysis of the importer
 * recorded it), so the fix names those importer files in the reload. In the
 * browser the same failure on a first load leaves the importer unregistered,
 * so its HMR update is dropped: the server announces the fixed module and only
 * the tabs whose page load failed on it reload (dev-failed-module-reload.ts).
 */

import type { DevEnvironment, EnvironmentModuleNode } from "vite";

/** Matches the `t=<timestamp>` query Vite adds to HMR re-imports. */
export const HMR_TIMESTAMP_QUERY = /[?&]t=\d+/;

/** HMR event announcing that a module which failed to compile compiles again. */
export const FAILED_MODULE_FIXED_EVENT = "vibe:failed-module-fixed";

export interface FailedModuleFixedPayload {
  /** Module URL paths without query, as the browser requested them. */
  paths: string[];
}

declare module "vite/types/customEvent.d.ts" {
  interface CustomEventMap {
    [FAILED_MODULE_FIXED_EVENT]: FailedModuleFixedPayload;
  }
}

interface FailedTransform {
  /** The failure happened outside an HMR re-import (page load, navigation). */
  firstLoad: boolean;
}

export interface TransformRecoveryTarget {
  /** Files that import the recovered file and must be re-evaluated. */
  importerFiles: string[];
  /** A browser page imported it outside HMR: its update would be dropped. */
  reloadPage: boolean;
  /** URL paths (no query) of the file's modules, as a browser requests them. */
  modulePaths: string[];
}

export interface DevTransformRecovery {
  /** Record failed transforms of this environment. Idempotent per environment. */
  track: (env: DevEnvironment) => void;
  /** Mark a transform failure for `file` (posix path) in `envName`. */
  recordFailure: (envName: string, file: string, url: string) => void;
  /**
   * Called on a change of `file`. Returns null when its last transform did
   * not fail, otherwise what has to be reloaded and forgets the failure.
   */
  take: (
    envName: string,
    file: string,
    getModulesByFile: (file: string) => Set<EnvironmentModuleNode> | undefined,
  ) => TransformRecoveryTarget | null;
}

export function createDevTransformRecovery(): DevTransformRecovery {
  const failures = new Map<string, Map<string, FailedTransform>>();
  const tracked = new WeakSet<DevEnvironment>();

  const recordFailure = (envName: string, file: string, url: string): void => {
    let envFailures = failures.get(envName);
    if (!envFailures) {
      envFailures = new Map();
      failures.set(envName, envFailures);
    }
    const firstLoad = !HMR_TIMESTAMP_QUERY.test(url);
    const previous = envFailures.get(file);
    envFailures.set(file, {
      firstLoad: firstLoad || previous?.firstLoad === true,
    });
  };

  return {
    recordFailure,
    track(env): void {
      if (tracked.has(env)) {
        return;
      }
      tracked.add(env);
      const transformRequest = env.transformRequest.bind(env);
      const recordFromUrl = async (url: string): Promise<void> => {
        // Vite creates the node before it transforms, so the failed file
        // is in the graph even though the transform never finished. The lookup
        // resolves the URL again and can reject for the same reason as the
        // transform (unresolvable, or the server closed): no node, no record.
        const mod = await env.moduleGraph
          .getModuleByUrl(url)
          .catch(() => undefined);
        if (mod?.file) {
          recordFailure(env.name, mod.file.replaceAll("\\", "/"), url);
        }
      };
      env.transformRequest = (
        url,
      ): ReturnType<DevEnvironment["transformRequest"]> => {
        const result = transformRequest(url);
        // The caller still receives the rejection; this branch only records it.
        result.catch(() => {
          void recordFromUrl(url);
        });
        return result;
      };
    },
    take(envName, file, getModulesByFile): TransformRecoveryTarget | null {
      const envFailures = failures.get(envName);
      const failure = envFailures?.get(file);
      if (!envFailures || !failure) {
        return null;
      }
      envFailures.delete(file);
      const importerFiles = new Set<string>();
      const modulePaths = new Set<string>();
      for (const mod of getModulesByFile(file) ?? []) {
        modulePaths.add(mod.url.split("?", 1)[0]);
        for (const importer of mod.importers) {
          const importerFile = importer.file?.replaceAll("\\", "/");
          if (importerFile && importerFile !== file) {
            importerFiles.add(importerFile);
          }
        }
      }
      return {
        importerFiles: [...importerFiles],
        reloadPage: failure.firstLoad,
        modulePaths: [...modulePaths],
      };
    },
  };
}
