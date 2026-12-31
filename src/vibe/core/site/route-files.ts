/**
 * The route files of the active site, read from its folder
 * (`src/_pages/(<VIBE_SITE>)`). A route is an own file or a re-export of a shared
 * page. Generators get the file that holds the code, so a re-export costs
 * nothing in the build and its exports can be read from the source.
 */

import "server-only";

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import {
  APP_IMPORT_ROOT,
  getProjectRoot,
  getSiteDir,
  getUiDir,
  ROOT_LAYOUT_DIR,
} from "../project-paths";

import {
  SITE_ENV_KEY,
  siteDefinitionFile,
  siteSourceDir,
} from "../../env/site";
import { findFilesByName } from "../generators/shared/scanner";
import { toPosixPath } from "../generators/shared/utils";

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
  /** Route folder inside the site, "." for the start page. */
  dir: string;
  /** Absolute path of the file in the site folder. */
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

/** Every site of this checkout: the groups in the pages folder with a `site.ts`. */
function siteIds(): string[] {
  const pages = getUiDir();
  return existsSync(pages)
    ? readdirSync(pages)
        .map((name) => /^\((.+)\)$/.exec(name)?.[1])
        .filter(
          (id) =>
            id !== undefined &&
            existsSync(join(getProjectRoot(), siteDefinitionFile(id))),
        )
        .toSorted()
    : [];
}

/** Why no route may be generated, undefined when the site is there. */
export function siteFolderProblem(): string | undefined {
  const dir = getSiteDir();
  const missing = ["site.ts", "page.tsx"].filter(
    (name) => !existsSync(join(dir, name)),
  );
  return missing.length === 0
    ? undefined
    : `${toPosixPath(relative(getProjectRoot(), dir))} has no ${missing.join(" and no ")}. Set ${SITE_ENV_KEY} to one of: ${siteIds().join(", ")}`;
}

export function siteRouteFiles(name: SiteRouteFileName): {
  files: SiteRouteFile[];
  errors: string[];
} {
  const siteDir = getSiteDir();
  const files: SiteRouteFile[] = [];
  const errors: string[] = [];
  if (!existsSync(siteDir)) {
    return { files, errors };
  }
  for (const { fullPath } of findFilesByName(siteDir, name)) {
    const file = followReexport(fullPath);
    if (file === undefined) {
      errors.push(
        `${toPosixPath(relative(getProjectRoot(), fullPath))}: the page it passes on does not exist`,
      );
      continue;
    }
    files.push({
      dir: toPosixPath(relative(siteDir, dirname(fullPath))) || ".",
      siteFile: toPosixPath(fullPath),
      file,
    });
  }
  return {
    files: files.toSorted((a, b) => a.siteFile.localeCompare(b.siteFile)),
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

/** Shared pages without an address on this site, for the agent to offer. */
export function unusedSharedPages(): string[] {
  const used = new Set(
    siteRouteFiles("page.tsx").files.map(({ file }) => file),
  );
  const shared = getUiDir();
  const sites = new Set(siteIds().map((id) => `(${id})`));
  return existsSync(shared)
    ? findFilesByName(shared, "page.tsx")
        .filter(({ fullPath }) => !used.has(toPosixPath(fullPath)))
        .map(({ fullPath }) => toPosixPath(relative(shared, dirname(fullPath))))
        .filter((dir) => !sites.has(dir.split("/")[0] ?? ""))
        .toSorted()
    : [];
}

/**
 * Folders and files that belong to other sites or to shared pages this site
 * leaves out, relative to the project root. Typecheck, lint, tests and the
 * translation check start without them. What the site imports from there is
 * still read, because imports pull it in.
 */
export function pathsOutsideSite(): string[] {
  const root = getProjectRoot();
  if (siteFolderProblem() !== undefined) {
    return [];
  }
  const pages = getUiDir();
  const sites = siteIds().map((id) => join(root, siteSourceDir(id)));
  const outside = sites.filter((dir) => dir !== getSiteDir());
  const used = new Set(
    SITE_ROUTE_FILES.flatMap((name) =>
      siteRouteFiles(name).files.map(({ file }) => file),
    ),
  );
  const isRoute = (name: string): boolean =>
    SITE_ROUTE_FILES.some((routeFile) => routeFile === name);
  /** Collects what is outside below `dir`. Says whether it has routes at all. */
  const visit = (dir: string): "used" | "unused" | "no routes" => {
    const entries = readdirSync(dir, { withFileTypes: true });
    const own = entries.filter(({ name }) => isRoute(name));
    const unused = own
      .map(({ name }) => join(dir, name))
      .filter((file) => !used.has(toPosixPath(file)));
    const children = entries
      .filter((entry) => entry.isDirectory())
      .map(({ name }) => ({
        path: join(dir, name),
        state: visit(join(dir, name)),
      }));
    const unusedChildren = children.filter(({ state }) => state === "unused");
    if (
      own.length > unused.length ||
      children.some(({ state }) => state === "used")
    ) {
      outside.push(...unused, ...unusedChildren.map(({ path }) => path));
      return "used";
    }
    return own.length + unusedChildren.length > 0 ? "unused" : "no routes";
  };
  for (const entry of readdirSync(pages, { withFileTypes: true })) {
    const path = join(pages, entry.name);
    if (
      entry.isDirectory() &&
      !sites.includes(path) &&
      visit(path) === "unused"
    ) {
      outside.push(path);
    }
  }
  return outside.map((path) => toPosixPath(relative(root, path))).toSorted();
}

/** Tells whether a path from the project root is outside the active site. */
export function outsideSiteTest(): (path: string) => boolean {
  const outside = pathsOutsideSite();
  return (path) =>
    outside.some((entry) => path === entry || path.startsWith(`${entry}/`));
}

/** Everything that decides about routes: the site's files and their targets. */
export function siteRouteInputs(): string[] {
  const inputs = SITE_ROUTE_FILES.flatMap((name) =>
    siteRouteFiles(name).files.flatMap(({ siteFile, file }) => [
      siteFile,
      file,
    ]),
  );
  return [...new Set(inputs)].toSorted();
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
