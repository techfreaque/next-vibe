/**
 * A side site's generated files take the place of the home site's.
 *
 * Code imports `@/generated/...`, which names the home site's folder. For a side
 * site (`env/side-site.ts`) the dev server and the CLI load the file of the same
 * name from its own folder, if it has one. Output that is the same for all sites
 * exists once and is shared.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import type { Plugin } from "vite";

import { sideSite } from "../../env/site";
import { getGeneratedDir, getSiteGeneratedDir } from "../project-paths";

/** Imports of generated files. The hand-kept router names its tree next to it. */
const GENERATED_IMPORT = /\/generated\/|\/routeTree\.gen$/;

function posix(path: string): string {
  return path.replaceAll("\\", "/");
}

/** The side site's file for a file in the home folder, undefined without one. */
export function sideGeneratedFile(file: string): string | undefined {
  const home = `${posix(getGeneratedDir())}/`;
  const path = posix(file);
  if (sideSite() === undefined || !path.startsWith(home)) {
    return undefined;
  }
  const own = posix(
    resolve(join(getSiteGeneratedDir(), path.slice(home.length))),
  );
  return existsSync(own) ? own : undefined;
}

/** Only the home site's output is committed: Git skips a side site's folder. */
export function keepSideGeneratedFilesOutOfGit(): void {
  if (sideSite() === undefined) {
    return;
  }
  const folder = resolve(getSiteGeneratedDir());
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, ".gitignore"), "*\n");
}

/** For the dev server and the bundler: an import resolves to the site's file. */
export function sideGeneratedVitePlugin(): Plugin {
  return {
    name: "vibe-side-site-generated",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (sideSite() === undefined || !GENERATED_IMPORT.test(source)) {
        return undefined;
      }
      const home = await this.resolve(source, importer, {
        ...options,
        skipSelf: true,
      });
      return home === null ? undefined : sideGeneratedFile(home.id);
    },
  };
}

/**
 * For the CLI: Bun resolves path aliases itself, so the file is swapped when it
 * loads. A module of the entry's own static import graph is loaded before this
 * runs, everything behind a command is not.
 */
export function redirectToSideGeneratedFiles(): void {
  if (sideSite() === undefined) {
    return;
  }
  Bun.plugin({
    name: "vibe-side-site-generated",
    setup(build) {
      build.onLoad(
        { filter: /[\\/]src[\\/]generated[\\/].+\.ts$/ },
        ({ path }) => {
          const own = sideGeneratedFile(path);
          return {
            contents:
              own === undefined
                ? readFileSync(path, "utf8")
                : `export * from ${JSON.stringify(own)};`,
            loader: "ts",
          };
        },
      );
    },
  });
}
