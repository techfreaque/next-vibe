/**
 * Says when a dev server without a file watcher runs two versions of the tree.
 *
 * With `--watch=false` a module keeps the code it was first loaded with, but
 * modules load on first use, hours after the start. One that is first needed
 * after an edit comes in with the new code beside importers and imports from
 * before it. 2026-12-27: a new error type was added after Hermes had started;
 * the next tool call loaded a file that reads it, and every tool call then
 * answered 500 with "undefined is not an object", which named neither the
 * cause nor the way out.
 */

import { statSync } from "node:fs";

import type { Plugin } from "vite";

/** One line per burst of loads: a first request can pull in hundreds of files. */
const REPORT_DELAY_MS = 1000;
const NAMED_FILES = 5;

export function devUnwatchedSources(
  report: (message: string) => void,
  startedAt: number = Date.now(),
): Plugin {
  const changed: string[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  return {
    name: "dev-unwatched-sources",
    apply: "serve",
    enforce: "pre",
    load(id): null {
      const file = id.split("?", 1)[0] ?? id;
      if (!file.startsWith("/") || file.includes("/node_modules/")) {
        return null;
      }
      const modifiedAt = statSync(file, { throwIfNoEntry: false })?.mtimeMs;
      if (modifiedAt === undefined || modifiedAt <= startedAt) {
        return null;
      }
      changed.push(file);
      timer ??= setTimeout(() => {
        timer = undefined;
        const files = changed.splice(0);
        const more = files.length - NAMED_FILES;
        report(
          `Loaded ${String(files.length)} source file(s) edited after this server started without a file watcher. They now run beside modules from before the edit, so requests can fail with "undefined is not an object". Restart this server to run one version. Files: ${files
            .slice(0, NAMED_FILES)
            .join(", ")}${more > 0 ? ` and ${String(more)} more` : ""}`,
        );
      }, REPORT_DELAY_MS);
      return null;
    },
  };
}
