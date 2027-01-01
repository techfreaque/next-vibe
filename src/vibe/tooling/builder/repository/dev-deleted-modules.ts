/**
 * Keeps a page alive when a file disappears that others still import.
 *
 * One deleted or moved file answered every page with a 500, because the import
 * of a shared module failed. Here its last version stays in use for importers
 * that were not saved since, and the log names them. Saving an importer that
 * still asks for the file shows Vite's own error, which names both. The file
 * is let go when it is back or nobody from before the deletion imports it.
 */

import { statSync } from "node:fs";
import { dirname, resolve } from "node:path";

import type { Plugin, ViteDevServer } from "vite";

const SOURCE_FILE = /\.[cm]?[jt]sx?$/;
const NAMED_IMPORTERS = 5;

interface DeletedModulesOptions {
  /** Ends with a slash. */
  sourcePrefix: string;
  /** Written by a generator, which removes its files on purpose. */
  generatedPrefix: string;
  /** Folders an import path can mean, by its prefix (`@/`, `next-vibe/`). */
  aliases: Readonly<Record<string, readonly string[]>>;
  report: (message: string) => void;
}

const clean = (id: string): string =>
  (id.split("?", 1)[0] ?? id).replaceAll("\\", "/");

const savedAt = (file: string): number | undefined =>
  statSync(file, { throwIfNoEntry: false })?.mtimeMs;

export function devDeletedModules(options: DeletedModulesOptions): Plugin {
  const sources = new Map<string, string>();
  const deletedAt = new Map<string, number>();
  let server: ViteDevServer | undefined;

  const isGuarded = (file: string): boolean =>
    file.startsWith(options.sourcePrefix) &&
    !file.startsWith(options.generatedPrefix) &&
    SOURCE_FILE.test(file);

  /** Files that import this one and have not been saved since it went away. */
  const importersFromBefore = (file: string, since: number): string[] => {
    const importers = new Set<string>();
    for (const env of Object.values(server?.environments ?? {})) {
      for (const mod of env.moduleGraph.getModulesByFile(file) ?? []) {
        for (const importer of mod.importers) {
          const path = importer.file && clean(importer.file);
          const saved = path && path !== file ? savedAt(path) : undefined;
          if (path && saved !== undefined && saved <= since) {
            importers.add(path);
          }
        }
      }
    }
    return [...importers];
  };

  const shorten = (file: string): string =>
    `src/${file.slice(options.sourcePrefix.length)}`;

  const findDeleted = (id: string, importer: string): string | undefined => {
    const path = clean(id);
    const alias = Object.keys(options.aliases).find((prefix) =>
      path.startsWith(prefix),
    );
    const bases = alias
      ? (options.aliases[alias] ?? []).map((folder) =>
          resolve(folder, path.slice(alias.length)),
        )
      : path.startsWith(".")
        ? [resolve(dirname(clean(importer)), path)]
        : [path];
    return bases
      .map((base) => base.replaceAll("\\", "/"))
      .flatMap((base) =>
        [...deletedAt.keys()].filter(
          (file) =>
            file === base ||
            file.replace(SOURCE_FILE, "") === base ||
            file.replace(SOURCE_FILE, "") === `${base}/index`,
        ),
      )[0];
  };

  return {
    name: "vibe-dev-deleted-modules",
    apply: "serve",
    enforce: "pre",
    configureServer: {
      order: "pre",
      handler(srv): void {
        server = srv;
        const { watcher } = srv;
        // Vite's own, which would tell every importer that the file is gone.
        const viteListeners = watcher.listeners("unlink");
        watcher.removeAllListeners("unlink");
        const letGo = (file: string): void => {
          deletedAt.delete(file);
          sources.delete(file);
          for (const listener of viteListeners) {
            Reflect.apply(listener, watcher, [file]);
          }
        };
        watcher.on("unlink", (path) => {
          const file = clean(path);
          const now = Date.now();
          const importers =
            isGuarded(file) && sources.has(file)
              ? importersFromBefore(file, now)
              : [];
          if (importers.length === 0) {
            letGo(file);
            return;
          }
          deletedAt.set(file, now);
          const more = importers.length - NAMED_IMPORTERS;
          options.report(
            `[deleted file] ${shorten(file)} is gone, but ${String(importers.length)} file(s) still import it: ${importers
              .slice(0, NAMED_IMPORTERS)
              .map(shorten)
              .join(
                ", ",
              )}${more > 0 ? ` and ${String(more)} more` : ""}. They keep its last version until they are saved. Bring the file back or remove the imports.`,
          );
        });
        watcher.on("add", (path) => {
          const file = clean(path);
          if (deletedAt.delete(file)) {
            options.report(`[deleted file] ${shorten(file)} is back.`);
            // To Vite it never went away, so this is a new version of it.
            watcher.emit("change", path);
          }
        });
        watcher.on("change", () => {
          for (const [file, since] of deletedAt) {
            if (importersFromBefore(file, since).length === 0) {
              options.report(
                `[deleted file] every file that imported ${shorten(file)} was saved since. Its last version is gone.`,
              );
              letGo(file);
            }
          }
        });
      },
    },
    resolveId: {
      order: "pre",
      async handler(id, importer, resolveOptions) {
        if (deletedAt.size === 0 || !importer) {
          return null;
        }
        const file = findDeleted(id, importer);
        const since = file && deletedAt.get(file);
        const saved = savedAt(clean(importer));
        if (!file || !since || saved === undefined || saved > since) {
          return null;
        }
        // Another file can answer the same import now, such as a moved one.
        const other = await this.resolve(id, importer, {
          ...resolveOptions,
          skipSelf: true,
        });
        return other ?? file;
      },
    },
    load(id): string | null {
      const file = clean(id);
      return deletedAt.has(file) ? (sources.get(file) ?? null) : null;
    },
    transform: {
      order: "pre",
      handler(code, id): null {
        const file = clean(id);
        if (!id.includes("?") && isGuarded(file) && !deletedAt.has(file)) {
          sources.set(file, code);
        }
        return null;
      },
    },
  };
}
