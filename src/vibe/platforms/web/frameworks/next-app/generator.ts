import "server-only";

import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { basename, dirname, join, relative, sep } from "node:path";

import { z } from "zod";

import {
  getApiDir,
  getGeneratedDir,
  getNextAppDir,
  getSrcDir,
  NEXT_APP_DIR,
} from "../../../../core/project-paths";

import type { ApiSection } from "../../../../core/definition/endpoint-base";
import { endpointHttpPath } from "../../../../core/definition/http-address";
import {
  API_ROUTE_PATH_INPUT,
  getPublicApiRoutePath,
} from "../../../../core/generators/shared/api-route-path";
import { hasCustomDirective } from "../../../../core/generators/shared/custom-directive";
import {
  collectRootEndpoints,
  ROOT_ENDPOINTS_INPUT,
} from "../../../../core/generators/shared/root-endpoints";
import type { GeneratorDefinition } from "../../../../core/generators/shared/shared-inputs";
import {
  toPosixPath,
  writeFileIfChanged,
} from "../../../../core/generators/shared/utils";
import {
  outsideSiteTest,
  SITE_SPECIAL_FILES,
  siteFolderProblem,
  type SiteRouteFile,
  siteRouteFiles,
  siteRouteInputs,
  unusedSharedPages,
} from "../../../../core/site/route-files";
import { parseError } from "../../../../core/utils/parse-error";
import {
  filterPlatformMarkers,
  PlatformMarker,
  UserRole,
} from "../../../../identity/roles/enum";

const RolesHolderSchema = z.object({
  allowedRoles: z.array(z.enum(UserRole)),
});

const PROJECT_ROOT = process.cwd();
const API_DIR = getApiDir();
// Directories inside src/ that contain framework/system code — not user API routes.
const SRC_DIR = getSrcDir();
const API_EXCLUDE_DIRS = new Set([
  join(SRC_DIR, "_old"),
  getGeneratedDir(),
  join(PROJECT_ROOT, NEXT_APP_DIR),
  join(SRC_DIR, "env"),
  join(SRC_DIR, "i18n"),
]);
const OUT_ROOT = getNextAppDir();
const OUT_UI = join(OUT_ROOT, "[locale]");
const OUT_API = join(OUT_ROOT, endpointHttpPath({ path: [] }, "[locale]"));

// Special files Next.js only accepts as client modules.
const CLIENT_REQUIRED = new Set(["error.tsx", "global-error.tsx"]);

// Returns true when a route should be excluded from the Next.js generated app.
// Reads allowedRoles from the evaluated definitionModules map (populated by the
// generator context after importing every definition.ts). Null entry (failed
// import) is treated as not-excluded to avoid silently dropping routes.
function isWebExcluded(
  routePath: string,
  definitionModules: Map<string, ApiSection | null>,
): boolean {
  // routePath may arrive OS-native (backslash on Windows) from the local
  // findFiles()/cleanupStaleShells() walkers below, but definitionModules
  // keys are always POSIX (see shared-inputs.ts) — normalize first or the
  // replace() below silently no-ops and every PRODUCTION_OFF/WEB_OFF
  // endpoint falls through to the "unknown key -> not excluded" default.
  const defPath = toPosixPath(routePath).replace(
    /\/route\.ts$/,
    "/definition.ts",
  );
  const def = definitionModules.get(defPath);
  // Unknown key → not in scan scope → treat as not excluded.
  if (def === undefined || def === null) {
    return false;
  }
  for (const method of Object.values(def)) {
    const parsedRoles = RolesHolderSchema.safeParse(method);
    if (!parsedRoles.success) {
      continue;
    }
    const markers = filterPlatformMarkers(parsedRoles.data.allowedRoles);
    if (
      markers.includes(PlatformMarker.WEB_OFF) ||
      markers.includes(PlatformMarker.PRODUCTION_OFF)
    ) {
      return true;
    }
  }
  return false;
}

function sourceAlias(absSrc: string, outPath: string): string {
  const rel = relative(
    dirname(outPath),
    absSrc.replace(/\.tsx?$/, ""),
  ).replaceAll("\\", "/");
  return rel.startsWith(".") ? rel : `./${rel}`;
}

function findFiles(
  dir: string,
  target: string,
  out: string[] = [],
  excludeDirs?: Set<string>,
): string[] {
  if (!existsSync(dir)) {
    return out;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (
        entry.name === "node_modules" ||
        entry.name.startsWith(".") ||
        excludeDirs?.has(full)
      ) {
        continue;
      }
      findFiles(full, target, out, excludeDirs);
    } else if (entry.name === target) {
      out.push(full);
    }
  }
  return out;
}

function hasHttpExports(file: string): boolean {
  let src: string;
  try {
    src = readFileSync(file, "utf8");
  } catch {
    return false;
  }
  return /export\s+(?:const\s+\{[^}]*|\s*(?:async\s+)?function\s+)(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/.test(
    src,
  );
}

const HTTP_METHOD_NAMES = new Set([
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
]);

function exportedHttpMethods(file: string): Set<string> {
  const found = new Set<string>();
  let src: string;
  try {
    src = readFileSync(file, "utf8");
  } catch {
    return found;
  }
  for (const m of src.matchAll(/export\s+const\s+\{([^}]*)\}/g)) {
    for (const name of (m[1] ?? "").split(",")) {
      const trimmed = name.trim();
      if (HTTP_METHOD_NAMES.has(trimmed)) {
        found.add(trimmed);
      }
    }
  }
  for (const m of src.matchAll(
    /export\s+(?:async\s+function|function|const)\s+(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/g,
  )) {
    if (m[1]) {
      found.add(m[1]);
    }
  }
  return found;
}

/**
 * An endpoint read without a POST beside it. Its private fields arrive in the
 * body of a POST (core/definition/private-read.ts), so the route answers POST
 * with the GET handler, which refuses every other POST.
 */
function readsWithoutPost(file: string, methods: Set<string>): boolean {
  return (
    methods.has("GET") &&
    !methods.has("POST") &&
    /export\s+const\s+\{[^}]*\bGET\b[^}]*\}\s*=\s*endpointsHandler\(/.test(
      readFileSync(file, "utf8"),
    )
  );
}

/**
 * The definition's platform markers are THE source of truth for "is this
 * endpoint on the web": tool lists, the /tools page and the permission
 * registry all read them. This generator additionally skips any route.ts that
 * does not export a method's HTTP handler. When the two disagree, the endpoint
 * is listed on the web but its API route is missing from the build (404 on
 * prod). Returns the web-enabled definition methods the route does not export.
 */
function findMissingWebExports(
  routePath: string,
  definitionModules: Map<string, ApiSection | null>,
): string[] {
  if (hasCustomDirective(routePath)) {
    return [];
  }
  const def = definitionModules.get(
    toPosixPath(routePath).replace(/\/route\.ts$/, "/definition.ts"),
  );
  if (def === undefined || def === null) {
    return [];
  }
  if (isWebExcluded(routePath, definitionModules)) {
    return [];
  }
  const exported = exportedHttpMethods(routePath);
  return Object.keys(def).filter(
    (method) => HTTP_METHOD_NAMES.has(method) && !exported.has(method),
  );
}

/**
 * Returns whether the shell is generator-owned (false only when a "use custom"
 * directive means we must preserve the file) — NOT whether bytes hit the disk.
 * The write itself is content-conditional: these shells land under `src/app/**`
 * which `getApiDir()` (= `src/`) scans as `route.ts` INPUT, so rewriting
 * identical bytes would bump mtime and re-dirty the gen-cache every run.
 */
function writeIfNotCustom(outPath: string, content: string): boolean {
  if (existsSync(outPath) && hasCustomDirective(outPath)) {
    return false;
  }
  writeFileIfChanged(outPath, content);
  return true;
}

type ShellKind = "page" | "layout" | "route" | "special";

function shell(
  srcAbs: string,
  outPath: string,
  kind: ShellKind,
  fileName?: string,
  rootMounted = false,
): string {
  const srcRel = relative(PROJECT_ROOT, srcAbs).replaceAll("\\", "/");
  const alias = sourceAlias(srcAbs, outPath);
  const header = `// AUTO-GENERATED from ${srcRel}. Add "use custom" to this file to preserve customizations.`;
  if (kind === "route") {
    return [
      header,
      `export * from "${alias}";`,
      ...(rootMounted ? ['export const dynamic = "force-dynamic";'] : []),
      ...(readsWithoutPost(srcAbs, exportedHttpMethods(srcAbs))
        ? [`export { GET as POST } from "${alias}";`]
        : []),
      ``,
    ].join("\n");
  }
  const needsUseClient =
    kind === "special" &&
    fileName !== undefined &&
    CLIENT_REQUIRED.has(fileName);
  const lines: string[] = [];
  if (needsUseClient) {
    lines.push(`"use client";`);
  }
  lines.push(
    header,
    `export { default } from "${alias}";`,
    `export * from "${alias}";`,
    ``,
  );
  return lines.join("\n");
}

interface ShellSource {
  srcFile: string;
  outPath: string;
}

/** The shell of a route sits where the site has the file. */
function pageShells(files: readonly SiteRouteFile[]): ShellSource[] {
  return files.map(({ dir, siteFile, file }) => ({
    srcFile: file,
    outPath: join(OUT_UI, dir, basename(siteFile)),
  }));
}

function apiShells(
  srcFiles: readonly string[],
  outRoot: string,
): ShellSource[] {
  return srcFiles.map((srcFile) => ({
    srcFile,
    outPath: join(outRoot, getPublicApiRoutePath(relative(API_DIR, srcFile))),
  }));
}

function emit(
  shells: readonly ShellSource[],
  kind: ShellKind,
  created: string[],
  skipped: string[],
  errors: { file: string; error: string }[],
  filter?: (f: string) => boolean,
): void {
  for (const { srcFile, outPath } of shells) {
    if (hasCustomDirective(srcFile)) {
      skipped.push(relative(PROJECT_ROOT, srcFile));
      continue;
    }
    if (filter && !filter(srcFile)) {
      skipped.push(relative(PROJECT_ROOT, srcFile));
      continue;
    }
    const rootMounted =
      kind === "route" && !outPath.startsWith(`${OUT_API}${sep}`);
    try {
      if (
        writeIfNotCustom(
          outPath,
          shell(srcFile, outPath, kind, basename(outPath), rootMounted),
        )
      ) {
        created.push(relative(PROJECT_ROOT, outPath));
      } else {
        skipped.push(relative(PROJECT_ROOT, outPath));
      }
    } catch (error) {
      errors.push({
        file: relative(PROJECT_ROOT, srcFile),
        error: parseError(error).message,
      });
    }
  }
}

// Remove AUTO-GENERATED shells whose source file no longer exists or is excluded.
function cleanupStaleShells(
  outRoot: string,
  removed: string[],
  isStale: (outPath: string) => boolean,
): void {
  if (!existsSync(outRoot)) {
    return;
  }
  for (const entry of readdirSync(outRoot, { withFileTypes: true })) {
    const fullOut = join(outRoot, entry.name);
    if (entry.isDirectory()) {
      cleanupStaleShells(fullOut, removed, isStale);
      continue;
    }
    if (!entry.name.endsWith(".tsx") && !entry.name.endsWith(".ts")) {
      continue;
    }
    let isDir = false;
    try {
      isDir = statSync(fullOut).isDirectory();
    } catch {
      continue;
    }
    if (isDir) {
      continue;
    }
    try {
      const content = readFileSync(fullOut, "utf8");
      if (
        !content.startsWith("// AUTO-GENERATED") ||
        hasCustomDirective(fullOut)
      ) {
        continue;
      }
    } catch {
      continue;
    }
    if (isStale(fullOut)) {
      try {
        rmSync(fullOut);
        removed.push(relative(PROJECT_ROOT, fullOut));
      } catch {
        /* ignore */
      }
    }
  }
}

const API_ROUTE_INDEX_FILE = join(
  getGeneratedDir(),
  "routes",
  "api-route-index.ts",
);

/**
 * Every public API route path under `/api/<locale>/` with the HTTP methods its
 * route.ts exports. The middleware reads it to answer a credentialless request
 * for a path or method that no route serves with 404/405 instead of an
 * identity refusal. Deliberately a superset of the Next shells (WEB_OFF and
 * PRODUCTION_OFF routes stay listed): the dev server still serves them, and a
 * listed route only keeps the stricter identity path. The `[...notFound]`
 * catch-all is no registered route.
 */
function emitApiRouteIndex(
  apiRouteFiles: string[],
  rootPaths: readonly string[],
  created: string[],
  skipped: string[],
): void {
  const entries = apiRouteFiles
    .map((file) => {
      const methods = exportedHttpMethods(file);
      if (readsWithoutPost(file, methods)) {
        methods.add("POST");
      }
      return {
        route: getPublicApiRoutePath(
          toPosixPath(relative(API_DIR, dirname(file))),
        ),
        methods: [...methods].toSorted(),
      };
    })
    .filter(
      (entry) => entry.methods.length > 0 && !entry.route.startsWith("[..."),
    )
    .toSorted((a, b) => a.route.localeCompare(b.route));
  const content = [
    `/**`,
    ` * AUTO-GENERATED FILE - DO NOT EDIT`,
    ` * Generated by next-app (src/vibe/platforms/web/frameworks/next-app/generator.ts)`,
    ` *`,
    ` * API routes: ${String(entries.length)}`,
    ` * Public API route path after /api/<locale>/ -> exported HTTP methods.`,
    ` */`,
    ``,
    `/* eslint-disable prettier/prettier */`,
    ``,
    `export const API_ROUTE_INDEX: ReadonlyArray<readonly [string, string]> = [`,
    ...entries.map(
      (entry) =>
        `  [${JSON.stringify(entry.route)}, ${JSON.stringify(entry.methods.join(","))}],`,
    ),
    `];`,
    ``,
    `export const ROOT_ENDPOINT_PATHS: readonly string[] = ${JSON.stringify(rootPaths)};`,
    ``,
  ].join("\n");
  if (writeFileIfChanged(API_ROUTE_INDEX_FILE, content)) {
    created.push(relative(PROJECT_ROOT, API_ROUTE_INDEX_FILE));
  } else {
    skipped.push(relative(PROJECT_ROOT, API_ROUTE_INDEX_FILE));
  }
}

// Emit the proxy.ts re-export at the generated app root.
function emitProxyShell(
  created: string[],
  skipped: string[],
  errors: { file: string; error: string }[],
): void {
  const srcFile = join(SRC_DIR, "proxy.ts");
  if (!existsSync(srcFile)) {
    return;
  }
  const outPath = join(OUT_ROOT, "proxy.ts");
  const srcRel = relative(PROJECT_ROOT, srcFile).replaceAll("\\", "/");
  const alias = sourceAlias(srcFile, outPath);
  const content = [
    `// AUTO-GENERATED from ${srcRel}. Add "use custom" to this file to preserve customizations.`,
    `export * from "${alias}";`,
    ``,
  ].join("\n");
  try {
    if (writeIfNotCustom(outPath, content)) {
      created.push(relative(PROJECT_ROOT, outPath));
    } else {
      skipped.push(relative(PROJECT_ROOT, outPath));
    }
  } catch (error) {
    errors.push({ file: srcRel, error: parseError(error).message });
  }
}

export const generator: GeneratorDefinition = {
  key: "next-app",
  phase: "default",
  needs: { definitionModules: true },
  cacheKey: "next-app",
  perSite: true,
  // The route shells live under src/app (a whole tree, no single artefact);
  // the API route index is written on every successful run.
  output: API_ROUTE_INDEX_FILE,
  findInputs(live) {
    return [
      API_ROUTE_PATH_INPUT,
      ...(live
        ? [...live.routeFiles, ...live.definitionFiles]
        : [
            ...findFiles(API_DIR, "route.ts"),
            ...findFiles(API_DIR, "definition.ts"),
          ]),
      ROOT_ENDPOINTS_INPUT,
      ...siteRouteInputs(),
    ].toSorted();
  },
  async generate(ctx) {
    const root = collectRootEndpoints(ctx.computed.definitionModules);
    if (root.errors.length) {
      return {
        summary: "Invalid root endpoints",
        failed: root.errors.join("\n"),
      };
    }
    const created: string[] = [];
    const skipped: string[] = [];
    const removed: string[] = [];
    const errors: { file: string; error: string }[] = [];

    // — UI: page.tsx, layout.tsx, and all special Next.js file types —
    const siteProblem = siteFolderProblem();
    const pages = siteRouteFiles("page.tsx");
    const layouts = siteRouteFiles("layout.tsx");
    const specials = SITE_SPECIAL_FILES.map((name) => siteRouteFiles(name));
    const siteErrors = [pages, layouts, ...specials].flatMap(
      (found) => found.errors,
    );
    if (siteProblem !== undefined || siteErrors.length > 0) {
      return {
        summary: "next-app shells (the site cannot be read)",
        failed: [siteProblem ?? [], siteErrors].flat().join("; "),
      };
    }
    const pageSources = pageShells(pages.files);
    const layoutSources = pageShells(layouts.files);
    const specialSources = pageShells(specials.flatMap(({ files }) => files));
    emit(pageSources, "page", created, skipped, errors);
    emit(layoutSources, "layout", created, skipped, errors);
    emit(specialSources, "special", created, skipped, errors);

    // — API: route.ts shells, skipping WEB_OFF / PRODUCTION_OFF endpoints —
    const isOutsideSite = outsideSiteTest();
    const apiRouteFiles = findFiles(
      API_DIR,
      "route.ts",
      [],
      API_EXCLUDE_DIRS,
    ).filter(
      (file) => !isOutsideSite(toPosixPath(relative(PROJECT_ROOT, file))),
    );
    // Fail closed on marker/export drift: a web-enabled endpoint whose route.ts
    // omits the HTTP export would be listed on the web yet 404 in the build.
    const exportDrift = apiRouteFiles.flatMap((f) => {
      const missing = findMissingWebExports(f, ctx.computed.definitionModules);
      return missing.length > 0
        ? [`${relative(PROJECT_ROOT, f)} (${missing.join(", ")})`]
        : [];
    });
    if (exportDrift.length > 0) {
      return {
        summary: `next-app shells (${String(exportDrift.length)} routes missing HTTP exports)`,
        failed: `Web-enabled endpoints whose route.ts does not export the HTTP handler. Export the method (e.g. \`export const { GET, tools } = endpointsHandler(...)\`) or add UserRole.WEB_OFF to the definition: ${exportDrift.join("; ")}`,
      };
    }
    const localizedRoutes = apiRouteFiles.filter(
      (file) => !root.routes.has(toPosixPath(file)),
    );
    const isWebRoute = (file: string): boolean =>
      hasHttpExports(file) &&
      !isWebExcluded(file, ctx.computed.definitionModules);
    emit(
      apiShells(localizedRoutes, OUT_API),
      "route",
      created,
      skipped,
      errors,
      isWebRoute,
    );
    emit(
      apiShells(
        apiRouteFiles.filter((file) => root.routes.has(toPosixPath(file))),
        OUT_ROOT,
      ),
      "route",
      created,
      skipped,
      errors,
      isWebRoute,
    );

    // — Bare /api and /api/[locale] JSON 404 shells —
    // `[...notFound]` matches 1+ segments after `/api/[locale]`; without a
    // sibling `route.ts` at `/api/[locale]` and `/api`, authenticated requests
    // to `/api/en-US` or `/api` fall through to Next.js's HTML 404 page and
    // trigger `[Proxy] Upstream returned an HTTP failure` (`html-api-not-found`).
    const apiNotFoundSrc = join(API_DIR, "[...notFound]", "route.ts");
    const hasApiNotFoundSrc = existsSync(apiNotFoundSrc);
    if (hasApiNotFoundSrc) {
      for (const outPath of [
        join(OUT_API, "route.ts"),
        join(OUT_ROOT, "api", "route.ts"),
      ]) {
        try {
          if (
            writeIfNotCustom(outPath, shell(apiNotFoundSrc, outPath, "route"))
          ) {
            created.push(relative(PROJECT_ROOT, outPath));
          } else {
            skipped.push(relative(PROJECT_ROOT, outPath));
          }
        } catch (error) {
          errors.push({
            file: relative(PROJECT_ROOT, apiNotFoundSrc),
            error: parseError(error).message,
          });
        }
      }
    }

    // — API route index for the middleware's unregistered-route answer —
    emitApiRouteIndex(
      localizedRoutes,
      [...root.routes.values()].toSorted(),
      created,
      skipped,
    );

    // — proxy.ts at app root —
    emitProxyShell(created, skipped, errors);

    const rootShells = new Set(
      [...root.routes]
        .filter(([file]) => isWebRoute(file))
        .map(([, address]) => join(OUT_ROOT, address, "route.ts")),
    );
    for (const entry of existsSync(OUT_ROOT)
      ? readdirSync(OUT_ROOT, { withFileTypes: true })
      : []) {
      if (
        entry.isDirectory() &&
        entry.name !== "api" &&
        entry.name !== "[locale]"
      ) {
        cleanupStaleShells(
          join(OUT_ROOT, entry.name),
          removed,
          (file) => file.endsWith("/route.ts") && !rootShells.has(file),
        );
      }
    }

    // — Stale shell cleanup —
    const uiShells = new Set(
      [...pageSources, ...layoutSources, ...specialSources].map(
        ({ outPath }) => outPath,
      ),
    );
    cleanupStaleShells(OUT_UI, removed, (outPath) => !uiShells.has(outPath));
    // Also clean API stale shells — remove both missing-source and excluded shells.
    const apiSourceByPublicPath = new Map(
      localizedRoutes.map((srcPath) => [
        getPublicApiRoutePath(relative(API_DIR, srcPath)),
        srcPath,
      ]),
    );
    cleanupStaleShells(OUT_API, removed, (outPath) => {
      const rel = toPosixPath(relative(OUT_API, outPath));
      if (hasApiNotFoundSrc && rel === "route.ts") {
        return false;
      }
      const srcPath = apiSourceByPublicPath.get(rel);
      return !srcPath || isWebExcluded(srcPath, ctx.computed.definitionModules);
    });

    if (errors.length > 0) {
      return {
        summary: `next-app shells (${String(created.length)} created, ${String(removed.length)} removed, ${String(errors.length)} errors)`,
        failed: errors.map((e) => `${e.file}: ${e.error}`).join("; "),
      };
    }
    const unused = unusedSharedPages();
    return {
      summary: `next-app shells (${String(created.length)} created, ${String(skipped.length)} skipped, ${String(removed.length)} removed)${unused.length > 0 ? `; shared pages not on this site: ${unused.join(", ")}` : ""}`,
      counts: {
        created: created.length,
        skipped: skipped.length,
        removed: removed.length,
      },
    };
  },
};
