/**
 * The route files of the active site: the ones in the page folders its config
 * lists, and the shell that lies directly in the pages folder.
 */

import "server-only";

import { existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";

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
import { isAllowedOnSite, sitePageFolders } from "./site-config";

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
  /** Absolute path. */
  file: string;
}

/** What lies in no group: root layout, error and not-found page of every site. */
const SHELL = "";

/** The address a route folder stands for. Groups such as `(auth)` are no part. */
export function routeAddress(dir: string): string {
  return `/${dir
    .split("/")
    .filter((segment) => segment !== "." && !/^\(.+\)$/.test(segment))
    .join("/")}`;
}

/**
 * The site's own folder wins where a module folder has the same address, and
 * the shell stands back behind both. Two module folders with one address are an
 * error: nobody could tell which one opens.
 */
export function siteRouteFiles(name: SiteRouteFileName): {
  files: SiteRouteFile[];
  errors: string[];
} {
  const root = getProjectRoot();
  const files = new Map<string, SiteRouteFile & { folder: string }>();
  const errors: string[] = [];
  const [ownFolder] = sitePageFolders();
  for (const folder of [...sitePageFolders(), SHELL]) {
    const folderDir = join(getUiDir(), folder);
    if (!existsSync(folderDir)) {
      continue;
    }
    for (const { fullPath } of findFilesByName(folderDir, name)) {
      const file = toPosixPath(fullPath);
      const dir = toPosixPath(relative(folderDir, dirname(fullPath))) || ".";
      if (folder === SHELL && dir.startsWith("(")) {
        continue;
      }
      // A layout belongs to its folder, a page to its address.
      const key = name === "page.tsx" ? routeAddress(dir) : dir;
      const other = files.get(key);
      if (other === undefined) {
        files.set(key, { dir, file, folder });
      } else if (
        folder !== SHELL &&
        (other.folder !== ownFolder || folder === ownFolder)
      ) {
        errors.push(
          `${key} is both in ${toPosixPath(relative(root, other.file))} and in ${toPosixPath(relative(root, file))}`,
        );
      }
    }
  }
  // A layout whose pages are not built would still answer, as an empty page.
  const pageDirs =
    name === "page.tsx"
      ? []
      : siteRouteFiles("page.tsx").files.map((page) => page.dir);
  const isUsed = (dir: string): boolean =>
    name === "page.tsx"
      ? isAllowedOnSite(routeAddress(dir))
      : dir === "." ||
        pageDirs.some((page) => page === dir || page.startsWith(`${dir}/`));
  return {
    files: [...files.values()]
      .filter(({ dir, folder }) => folder === SHELL || isUsed(dir))
      .map(({ dir, file }) => ({ dir, file }))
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

/** Everything that decides about routes: the config and the files. */
export function siteRouteInputs(): string[] {
  const inputs = SITE_ROUTE_FILES.flatMap((name) =>
    siteRouteFiles(name).files.map(({ file }) => file),
  );
  return [activeConfigFile(), ...inputs].toSorted();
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
