/**
 * The route files of the active site: the ones in the page folders its config
 * lists. A file that only passes on another page is followed to that page, so
 * generators always get the file that holds the code.
 */

import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { siteDefinitionFile } from "../../env/site";
import { findFilesByName } from "../generators/shared/scanner";
import { toPosixPath } from "../generators/shared/utils";
import {
  APP_IMPORT_ROOT,
  getProjectRoot,
  getSiteId,
  getUiDir,
  ROOT_LAYOUT_DIR,
} from "../project-paths";
import { sitePageFolders } from "./site-config";

/** File names Next.js gives a meaning inside a route folder. */
export const SITE_SPECIAL_FILES = [
  "error.tsx",
  "global-error.tsx",
  "not-found.tsx",
  "loading.tsx",
  "template.tsx",
  "default.tsx",
] as const;

const SITE_ROUTE_FILES = [
  "page.tsx",
  "layout.tsx",
  ...SITE_SPECIAL_FILES,
] as const;

export type SiteRouteFileName = (typeof SITE_ROUTE_FILES)[number];

export interface SiteRouteFile {
  /** Route folder inside its page folder, "." for the start page. */
  dir: string;
  /** Absolute path of the file that gives the address. */
  siteFile: string;
  /** Absolute path of the file that holds the code. */
  file: string;
}

const REEXPORT =
  /export\s+(?:\*|\{\s*default\s*\})\s+from\s+["']([^"']+)["']\s*;?/g;

/** The one module a file passes on unchanged, undefined for an own file. */
function reexportedModule(source: string): string | undefined {
  const targets = new Set(
    [...source.matchAll(REEXPORT)].map((match) => match[1]),
  );
  const [target] = targets;
  const rest = source
    .replace(REEXPORT, "")
    .replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "")
    .trim();
  return targets.size === 1 && rest === "" ? target : undefined;
}

function resolveModule(
  specifier: string,
  fromFile: string,
): string | undefined {
  const base =
    APP_IMPORT_ROOT && specifier.startsWith(`${APP_IMPORT_ROOT.alias}/`)
      ? join(
          getProjectRoot(),
          APP_IMPORT_ROOT.dir,
          specifier.slice(APP_IMPORT_ROOT.alias.length + 1),
        )
      : resolve(dirname(fromFile), specifier);
  return [`${base}.tsx`, `${base}.ts`].find((file) => existsSync(file));
}

/** Follows re-exports to the file with the code. Undefined: a link is broken. */
export function followReexport(file: string): string | undefined {
  const seen = new Set<string>();
  let current: string | undefined = file;
  while (current !== undefined && !seen.has(current)) {
    seen.add(current);
    const next = reexportedModule(readFileSync(current, "utf8"));
    if (next === undefined) {
      return toPosixPath(current);
    }
    current = resolveModule(next, current);
  }
  return undefined;
}

/** The address a route folder stands for. Groups such as `(auth)` are no part. */
export function routeAddress(dir: string): string {
  return `/${dir
    .split("/")
    .filter((segment) => segment !== "." && !/^\(.+\)$/.test(segment))
    .join("/")}`;
}

/**
 * The site's own folder wins where a module folder has the same address. Two
 * module folders with one address are an error: nobody could tell which one
 * opens.
 */
export function siteRouteFiles(name: SiteRouteFileName): {
  files: SiteRouteFile[];
  errors: string[];
} {
  const root = getProjectRoot();
  const files = new Map<string, SiteRouteFile & { folder: string }>();
  const errors: string[] = [];
  const [ownFolder] = sitePageFolders();
  for (const folder of sitePageFolders()) {
    const folderDir = join(getUiDir(), folder);
    if (!existsSync(folderDir)) {
      continue;
    }
    for (const { fullPath } of findFilesByName(folderDir, name)) {
      const siteFile = toPosixPath(fullPath);
      const file = followReexport(fullPath);
      if (file === undefined) {
        errors.push(
          `${toPosixPath(relative(root, fullPath))}: the page it passes on does not exist`,
        );
        continue;
      }
      const dir = toPosixPath(relative(folderDir, dirname(fullPath))) || ".";
      // A layout belongs to its folder, a page to its address.
      const key = name === "page.tsx" ? routeAddress(dir) : dir;
      const other = files.get(key);
      if (other === undefined) {
        files.set(key, { dir, siteFile, file, folder });
      } else if (other.folder !== ownFolder || folder === ownFolder) {
        errors.push(
          `${key} is both in ${toPosixPath(relative(root, other.siteFile))} and in ${toPosixPath(relative(root, siteFile))}`,
        );
      }
    }
  }
  return {
    files: [...files.values()]
      .map(({ dir, siteFile, file }) => ({ dir, siteFile, file }))
      .toSorted((a, b) => a.dir.localeCompare(b.dir)),
    errors,
  };
}

/** Folder of the shell every page renders in: the site's `layout.tsx`. */
export function rootLayoutDir(): string {
  const root = siteRouteFiles("layout.tsx").files.find(
    ({ dir }) => dir === ".",
  );
  return root === undefined
    ? join(getProjectRoot(), ROOT_LAYOUT_DIR)
    : dirname(root.file);
}

/** Absolute path of the active site's config: every site generator reads it. */
export function activeConfigFile(): string {
  return join(getProjectRoot(), siteDefinitionFile(getSiteId()));
}

/** Everything that decides about routes: the config, the files, their targets. */
export function siteRouteInputs(): string[] {
  const inputs = SITE_ROUTE_FILES.flatMap((name) =>
    siteRouteFiles(name).files.flatMap(({ siteFile, file }) => [
      siteFile,
      file,
    ]),
  );
  return [...new Set([activeConfigFile(), ...inputs])].toSorted();
}

/** The generated import of a module below `src`, without its extension. */
export function appImportPath(file: string): string {
  const path = toPosixPath(relative(getProjectRoot(), file)).replace(
    /\.tsx?$/,
    "",
  );
  return APP_IMPORT_ROOT && path.startsWith(`${APP_IMPORT_ROOT.dir}/`)
    ? `${APP_IMPORT_ROOT.alias}/${path.slice(APP_IMPORT_ROOT.dir.length + 1)}`
    : path;
}
