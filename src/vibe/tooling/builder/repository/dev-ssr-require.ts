/**
 * Dev-only `require()` for SSR modules (injected by the `cjs-require-polyfill`
 * Vite plugin in vite-compiler.ts — never used in builds).
 *
 * Scoped i18n loads non-English locales lazily: `de: () => require("./de")`.
 * On SSR that runs through Node/Bun's native require, whose cache lives OUTSIDE
 * Vite's module graph: HMR re-evaluates the i18n index, but `require("./de")`
 * kept returning the pre-edit object until the dev server restarted.
 *
 * When any non-English locale file changes, `ssr-clear-on-hmr` in
 * `vite-compiler.ts` maps it to the Vite-tracked scope entries (`en/index.ts`
 * and `index.ts`) so the scope (and any parent scopes aggregating it) gets
 * re-evaluated with a fresh `createDevSsrRequire()`. On its first call for a
 * specifier, this wrapper evicts stale native `require.cache` entries for that
 * locale (including cross-scope imports within the same language) and any
 * edited `/src/` modules so the fresh module is read from disk — once per
 * re-evaluation, zero per-call overhead.
 */

import { statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname } from "node:path";

const NON_ENGLISH_LOCALE_FILE_PATTERN =
  /^(.+\/(?:i18n|layout-i18n|i18n\/shared))\/(de|pl|fr|it|es|sk|hi|pt|id)(?:\/.*)?\.tsx?$/;

export interface DevSsrLocaleTargets {
  scopeDir: string;
  language: string;
  enEntry: string;
  scopeEntry: string;
}

/**
 * Map a non-English locale file path (e.g. `.../i18n/de/index.ts`) to its
 * Vite-tracked scope entries (`en/index.ts` and `index.ts`) so dev SSR HMR
 * invalidates both the scope and any parent scopes aggregating it.
 *
 * Kept pure ESM/TS here (no `.cjs` imports) because `dev-ssr-require.ts` is
 * evaluated directly inside Vite's ESM `ModuleRunner` on SSR.
 */
export function getDevSsrLocaleTargets(
  filePath: string,
): DevSsrLocaleTargets | null {
  const normalized = filePath.replaceAll("\\", "/").replace(/\?.*$/, "");
  const match = NON_ENGLISH_LOCALE_FILE_PATTERN.exec(normalized);
  if (!match) {
    return null;
  }
  const scopeDir = match[1];
  const language = match[2];
  if (!scopeDir || !language) {
    return null;
  }
  return {
    scopeDir,
    language,
    enEntry: `${scopeDir}/en/index.ts`,
    scopeEntry: `${scopeDir}/index.ts`,
  };
}

const cachedProjectMtimes = new Map<string, number>();

function normalizePath(path: string): string {
  return path.replaceAll("\\", "/");
}

function isProjectSource(path: string): boolean {
  const normalized = normalizePath(path);
  return normalized.includes("/src/") && !normalized.includes("/node_modules/");
}

function readMtimeMs(path: string): number | undefined {
  return statSync(path, { throwIfNoEntry: false })?.mtimeMs;
}

function evictStaleRequireCache(
  cache: NodeJS.Require["cache"],
  resolved: string,
): void {
  const normalizedResolved = normalizePath(resolved);
  const localeTarget = getDevSsrLocaleTargets(normalizedResolved);
  const folder = localeTarget ? `${normalizePath(dirname(resolved))}/` : null;

  for (const key of Object.keys(cache)) {
    const normalizedKey = normalizePath(key);
    let shouldDelete = false;

    if (normalizedKey === normalizedResolved) {
      shouldDelete = true;
    } else if (folder && normalizedKey.startsWith(folder)) {
      shouldDelete = true;
    } else if (localeTarget && isProjectSource(normalizedKey)) {
      // Cross-scope locale aggregation (e.g. stream/i18n/de -> models/i18n/de)
      // imports another scope's file for the same language: evict cached files
      // of that language so parent scopes pick up edits to child dictionaries.
      const keyLocaleTarget = getDevSsrLocaleTargets(normalizedKey);
      if (keyLocaleTarget?.language === localeTarget.language) {
        shouldDelete = true;
      }
    }

    if (!shouldDelete && isProjectSource(normalizedKey)) {
      // Also evict any non-locale /src/ helper (e.g. regions.ts) whose mtime changed.
      const currentMtime = readMtimeMs(key);
      const previousMtime = cachedProjectMtimes.get(normalizedKey);
      if (
        previousMtime !== undefined &&
        (currentMtime === undefined || currentMtime !== previousMtime)
      ) {
        shouldDelete = true;
      }
    }

    if (shouldDelete) {
      // oxlint-disable-next-line typescript/no-dynamic-delete -- require cache is keyed by path
      delete cache[key];
      cachedProjectMtimes.delete(normalizedKey);
    }
  }
}

function recordProjectMtimes(cache: NodeJS.Require["cache"]): void {
  for (const key of Object.keys(cache)) {
    const normalizedKey = normalizePath(key);
    if (!isProjectSource(normalizedKey)) {
      continue;
    }
    if (!cachedProjectMtimes.has(normalizedKey)) {
      const mtime = readMtimeMs(key);
      if (mtime !== undefined) {
        cachedProjectMtimes.set(normalizedKey, mtime);
      }
    }
  }
}

export function createDevSsrRequire(fromFile: string): NodeJS.Require {
  const cleanFromFile = fromFile.replace(/\?.*$/, "");
  const nativeRequire = createRequire(cleanFromFile);
  const fresh = new Set<string>();
  const devRequire = (specifier: string): ReturnType<NodeJS.Require> => {
    if (!fresh.has(specifier)) {
      let resolved: string | undefined;
      try {
        resolved = nativeRequire.resolve(specifier);
      } catch {
        return nativeRequire(specifier);
      }
      if (isProjectSource(resolved)) {
        evictStaleRequireCache(nativeRequire.cache, resolved);
      }
      const loaded = nativeRequire(specifier);
      if (isProjectSource(resolved)) {
        recordProjectMtimes(nativeRequire.cache);
      }
      fresh.add(specifier);
      return loaded;
    }
    return nativeRequire(specifier);
  };
  return Object.assign(devRequire, {
    resolve: nativeRequire.resolve,
    cache: nativeRequire.cache,
    extensions: nativeRequire.extensions,
    main: nativeRequire.main,
  });
}

export interface SsrLocaleHmrResolution<TMod> {
  modules: TMod[];
  triggeredByFiles: string[];
}

/**
 * Resolve Vite SSR moduleGraph targets for an edited file.
 * Regular files resolve to their own moduleGraph entries.
 * Non-English locale files (loaded via dev-ssr-require outside Vite's SSR
 * graph) map to their Vite-tracked sibling `en/index.ts` (which also carries
 * parent-aggregation edges) and/or `index.ts` scope module.
 */
export function resolveSsrHmrTargets<TMod>(
  sourceFile: string,
  getModulesByFile: (file: string) => Set<TMod> | undefined,
): SsrLocaleHmrResolution<TMod> {
  const direct = getModulesByFile(sourceFile);
  if (direct?.size) {
    return {
      modules: [...direct],
      triggeredByFiles: [sourceFile],
    };
  }

  const localeTarget = getDevSsrLocaleTargets(sourceFile);
  if (!localeTarget) {
    return { modules: [], triggeredByFiles: [] };
  }

  const enModules = getModulesByFile(localeTarget.enEntry);
  const scopeModules = getModulesByFile(localeTarget.scopeEntry);
  const modules: TMod[] = [];
  const seen = new Set<TMod>();
  const triggeredByFiles: string[] = [];

  if (enModules?.size) {
    triggeredByFiles.push(localeTarget.enEntry);
    for (const mod of enModules) {
      if (!seen.has(mod)) {
        seen.add(mod);
        modules.push(mod);
      }
    }
  }

  if (scopeModules?.size) {
    if (triggeredByFiles.length === 0) {
      triggeredByFiles.push(localeTarget.scopeEntry);
    }
    for (const mod of scopeModules) {
      if (!seen.has(mod)) {
        seen.add(mod);
        modules.push(mod);
      }
    }
  }

  return { modules, triggeredByFiles };
}
