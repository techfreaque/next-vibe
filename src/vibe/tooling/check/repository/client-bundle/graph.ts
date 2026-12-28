/**
 * Client bundle server-only boundary: the import-graph walk.
 *
 * Next.js fails the production build when a module that imports "server-only"
 * is reachable from the client bundle. That build takes 13-25 minutes, so the
 * error used to surface long after `vibe check --full` had passed: the
 * per-file `no-server-only-in-client` oxlint rule only follows the static
 * imports of the file it lints, and never the lazy `import()` calls through
 * which the generated endpoint registry pulls every definition into the
 * client (r1217e: page-client.tsx -> generated/endpoints/endpoint.ts ->
 * fetch-url-content/definition.ts -> public-url.ts -> core/env.ts).
 *
 * This walk sees what the bundler sees:
 * - roots: every `"use client"` module, every shared endpoint module
 *   (definition.ts, widget.tsx, hooks.ts(x), *.client.ts(x)) and the generated
 *   endpoint registry;
 * - edges: value imports, re-exports, `import()` with a literal specifier and
 *   `require()`. Imports whose bindings are only used as types are dropped,
 *   as SWC drops them;
 * - not followed: modules the Next webpack config null-loads (*.native.*,
 *   *.cli.*, any native/ directory) and `"use server"` modules (the client
 *   only gets action references to those);
 * - violation: a reachable module with `import "server-only"`, or one that
 *   imports a Node builtin. next.config.ts turns `node:` imports into a plain
 *   `require()`, also for the client: the build stays green and the page fails
 *   in the browser when the chunk loads (2026-12-26: ops/deploy/definition.ts
 *   -> image-push/rollback.ts -> migrate/journal.ts -> node:fs);
 * - newer functions: what these modules call and older supported browsers do
 *   not have (./newer-functions.ts).
 *
 * Packages are not entered: a dependency that needs Node itself is not found.
 *
 * The framework uses Bun's native import scanner. The standalone npm
 * executable uses esbuild's emitted import metadata on Node.
 */

import { readdirSync, readFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { join, relative, resolve as resolvePath, sep } from "node:path";

import { type ESTree, parseSync, Visitor } from "vite";

import {
  clearServerOnlyRuleCaches,
  isClientModuleFilename,
  resolveModuleSpecifier,
} from "../oxlint/plugins/restricted-syntax/src/index";
import { findNewerFunctions, type NewerFunctionUse } from "./newer-functions";

export const SERVER_ONLY_SPECIFIER = "server-only";

/** Bare builtin names Next.js replaces with a browser version. */
const BROWSER_POLYFILLED = new Set([
  "assert",
  "buffer",
  "constants",
  "crypto",
  "domain",
  "events",
  "http",
  "https",
  "os",
  "path",
  "process",
  "punycode",
  "querystring",
  "stream",
  "string_decoder",
  "sys",
  "timers",
  "tty",
  "url",
  "util",
  "vm",
  "zlib",
]);

/** A Node module the browser does not have. */
export function isNodeOnlySpecifier(specifier: string): boolean {
  return isBuiltin(specifier) && !BROWSER_POLYFILLED.has(specifier);
}

/** The generated lazy registry: every definition is one `import()` away. */
const ENDPOINT_REGISTRY_FILE = "src/generated/endpoints/endpoint.ts";

/** Mirrors the client-side null-loader rules in next.config.ts. */
const NULL_LOADED_RE =
  /(?:\.native\.(?:tsx?|jsx?)$|\.cli\.(?:tsx?|jsx?)$|\/native\/|\/src\/app-native\/)/;

const SOURCE_FILE_RE = /\.(?:tsx?|jsx?|mts|cts|mjs|cjs)$/;
const SKIPPED_FILE_RE = /(?:\.d\.ts|\.test\.tsx?|\.spec\.tsx?)$/;
const SKIPPED_DIRS = new Set(["node_modules", ".git", ".next", ".tmp"]);
const YIELD_EVERY = 250;

export interface ServerOnlyViolation {
  /** Module that imports a server-only module (where the fix usually goes). */
  importer: string;
  /** The module containing `import "server-only"`, or the Node builtin. */
  serverOnlyModule: string;
  /** 1-based line of the import in `importer`, when found. */
  line?: number;
  /** Specifier as written in `importer`. */
  specifier: string;
  /** Client root -> ... -> importer -> serverOnlyModule, project-relative. */
  trace: string[];
  clientReference?: string;
}

export type ServerOnlyGraphResult =
  | {
      status: "done";
      violations: ServerOnlyViolation[];
      newerFunctions: (NewerFunctionUse & { file: string })[];
      rootCount: number;
      moduleCount: number;
    }
  | { status: "aborted" };

interface ModuleInfo {
  serverOnly: boolean;
  useServer: boolean;
  /** Node builtins this module imports. */
  nodeOnly: string[];
  /** Resolved project files this module pulls into the bundle. */
  edges: { target: string; specifier: string }[];
}

/**
 * Scan emitted imports so bindings used only as types stay out of the graph.
 */
async function createScanner(): Promise<
  (source: string, file: string) => string[] | Promise<string[]>
> {
  if (typeof Bun === "undefined") {
    const { build } = await import("esbuild");
    return async (source, file) => {
      const { metafile } = await build({
        stdin: {
          contents: source,
          loader: /\.[cm]?ts$/.test(file) ? "ts" : "tsx",
        },
        // A single-file transform leaves nonliteral imports alone and lets
        // the graph resolve literal specifiers itself.
        bundle: false,
        format: "esm",
        platform: "neutral",
        metafile: true,
        write: false,
        treeShaking: false,
        logLevel: "silent",
      });
      return Object.values(metafile.outputs).flatMap(({ imports }) =>
        imports.map(({ path }) => path),
      );
    };
  }
  const tsx = new Bun.Transpiler({ loader: "tsx", trimUnusedImports: true });
  const ts = new Bun.Transpiler({ loader: "ts", trimUnusedImports: true });
  return (source, file) => {
    try {
      return (/\.[cm]?ts$/.test(file) ? ts : tsx)
        .scanImports(source)
        .map(({ path }) => path);
    } catch {
      // The typecheck leg reports source that Bun cannot parse.
      return [];
    }
  };
}

/**
 * The directive prologue: leading string-literal statements, after comments.
 * Next only honours `"use client"` / `"use server"` there.
 */
export function readDirectives(source: string): string[] {
  const directives: string[] = [];
  let pos = 0;
  const len = source.length;
  while (pos < len) {
    const ch = source[pos];
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n" || ch === ";") {
      pos++;
      continue;
    }
    if (ch === "﻿") {
      pos++;
      continue;
    }
    if (source.startsWith("//", pos)) {
      const end = source.indexOf("\n", pos);
      pos = end === -1 ? len : end + 1;
      continue;
    }
    if (source.startsWith("/*", pos)) {
      const end = source.indexOf("*/", pos + 2);
      pos = end === -1 ? len : end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const end = source.indexOf(ch, pos + 1);
      if (end === -1) {
        break;
      }
      directives.push(source.slice(pos + 1, end));
      pos = end + 1;
      continue;
    }
    break;
  }
  return directives;
}

function toPosix(path: string): string {
  return sep === "/" ? path : path.replaceAll(sep, "/");
}

function listSourceFiles(dir: string, out: string[]): void {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) {
        listSourceFiles(join(dir, entry.name), out);
      }
    } else if (
      entry.isFile() &&
      SOURCE_FILE_RE.test(entry.name) &&
      !SKIPPED_FILE_RE.test(entry.name)
    ) {
      out.push(join(dir, entry.name));
    }
  }
}

function isNullLoaded(file: string): boolean {
  return NULL_LOADED_RE.test(toPosix(file));
}

function findImportLine(source: string, specifier: string): number | undefined {
  for (const quote of ['"', "'", "`"]) {
    const index = source.indexOf(`${quote}${specifier}${quote}`);
    if (index !== -1) {
      let line = 1;
      for (let i = 0; i < index; i++) {
        if (source.charCodeAt(i) === 10) {
          line++;
        }
      }
      return line;
    }
  }
  return undefined;
}

/** Follow BFS parent pointers back to the root that reached `file`. */
function pathTo(parent: Map<string, string | null>, file: string): string[] {
  const chain: string[] = [];
  let current: string | null | undefined = file;
  while (current) {
    chain.push(current);
    current = parent.get(current);
  }
  return chain.toReversed();
}

/** True when `file` is one of the scope paths or inside one of them. */
function inScope(file: string, scope: string[]): boolean {
  return scope.some(
    (path) =>
      file === path || file.startsWith(path.endsWith("/") ? path : `${path}/`),
  );
}

interface ClientValueUse {
  name: string;
  specifier: string;
  offset: number;
  boundary: string[];
}

/** Client references can cross the server boundary as component types. */
function clientValueUses(
  file: string,
  source: string,
  resolveReference: (specifier: string, name: string) => string[] | undefined,
): ClientValueUse[] {
  const { program, errors } = parseSync(file, source);
  if (errors.length > 0) {
    return [];
  }
  const bindings = new Map<
    string,
    { specifier: string; boundary: string[]; namespace: boolean }
  >();
  const reactFactories = new Set<string>();
  const reactNamespaces = new Set<string>();
  const ignored: { start: number; end: number }[] = [];
  for (const statement of program.body) {
    if (
      statement.type !== "ImportDeclaration" ||
      statement.importKind === "type"
    ) {
      continue;
    }
    const specifier = statement.source.value;
    for (const binding of statement.specifiers) {
      if (binding.type === "ImportSpecifier" && binding.importKind === "type") {
        continue;
      }
      const name = binding.local.name;
      if (specifier === "react") {
        if (binding.type !== "ImportSpecifier") {
          reactNamespaces.add(name);
        } else if (
          binding.imported.type === "Identifier" &&
          binding.imported.name === "createElement"
        ) {
          reactFactories.add(name);
        }
      }
      const namespace = binding.type === "ImportNamespaceSpecifier";
      const exported = namespace
        ? "*"
        : binding.type === "ImportSpecifier"
          ? binding.imported.type === "Identifier"
            ? binding.imported.name
            : binding.imported.value
          : "default";
      const boundary = resolveReference(specifier, exported);
      if (boundary) {
        bindings.set(name, { specifier, boundary, namespace });
      }
    }
  }
  if (bindings.size === 0) {
    return [];
  }
  const uses = new Map<string, ClientValueUse>();
  const report = (name: string, offset: number): void => {
    const binding = bindings.get(name);
    if (
      binding &&
      !uses.has(name) &&
      !ignored.some(({ start, end }) => offset >= start && offset < end)
    ) {
      uses.set(name, {
        specifier: binding.specifier,
        boundary: binding.boundary,
        name,
        offset,
      });
    }
  };
  const permit = (node: { start: number; end: number }): void => {
    ignored.push(node);
  };
  const permitTag = ({
    name,
  }: ESTree.JSXOpeningElement | ESTree.JSXClosingElement): void => {
    if (name.type === "JSXIdentifier" && !bindings.get(name.name)?.namespace) {
      permit(name);
    } else if (
      name.type === "JSXMemberExpression" &&
      name.object.type === "JSXIdentifier" &&
      bindings.get(name.object.name)?.namespace
    ) {
      permit(name);
    }
  };
  new Visitor({
    ImportDeclaration: permit,
    ExportNamedDeclaration(node): void {
      if (node.exportKind === "type" || !node.declaration) {
        permit(node);
      }
    },
    VariableDeclarator({ id, init }): void {
      if (id.type !== "Identifier" || init?.type !== "Identifier") {
        return;
      }
      const binding = bindings.get(init.name);
      if (binding && !bindings.has(id.name)) {
        bindings.set(id.name, binding);
        permit(id);
        permit(init);
      }
    },
    TSTypeQuery: permit,
    TSTypeReference: permit,
    TSInterfaceHeritage: permit,
    JSXOpeningElement: permitTag,
    JSXClosingElement: permitTag,
    JSXAttribute({ value }): void {
      // Flight can serialize a client reference as a prop. The callback or
      // component will run inside the client receiving it.
      if (
        value?.type === "JSXExpressionContainer" &&
        value.expression.type === "Identifier"
      ) {
        permit(value.expression);
      }
    },
    JSXMemberExpression(node): void {
      permit(node.property);
    },
    MemberExpression(node): void {
      if (!node.computed) {
        permit(node.property);
      }
    },
    Property(node): void {
      if (!node.computed && !node.shorthand) {
        permit(node.key);
      }
    },
    CallExpression({ callee, arguments: args }): void {
      if (
        (callee.type === "Identifier" && reactFactories.has(callee.name)) ||
        (callee.type === "MemberExpression" &&
          !callee.computed &&
          callee.object.type === "Identifier" &&
          reactNamespaces.has(callee.object.name) &&
          callee.property.type === "Identifier" &&
          callee.property.name === "createElement")
      ) {
        const [component] = args;
        if (
          component?.type === "Identifier" &&
          !bindings.get(component.name)?.namespace
        ) {
          permit(component);
        }
      }
    },
    Identifier({ name, start }): void {
      report(name, start);
    },
    JSXIdentifier({ name, start }): void {
      report(name, start);
    },
  }).visit(program);
  return [...uses.values()];
}

/**
 * Walk the client graph of the project at `projectRoot` and return every edge
 * from a client-reachable module into a server-only module.
 *
 * `scope` (absolute paths, files or directories) limits the report to
 * violations a touched file takes part in: the touched file is on a client
 * path that ends at the violation (as root, intermediate, importer or the
 * server-only module itself). Without a scope every violation is reported.
 */
export async function findClientServerOnlyViolations(
  projectRoot: string,
  scope?: string[],
  signal?: AbortSignal,
): Promise<ServerOnlyGraphResult> {
  const scan = await createScanner();
  // The resolver caches across calls; a long-lived process (dev server, MCP)
  // must see files added since the last run.
  clearServerOnlyRuleCaches();

  const root = resolvePath(projectRoot);
  const srcDir = join(root, "src");
  const files: string[] = [];
  listSourceFiles(srcDir, files);

  const sources = new Map<string, string>();
  const readSource = (file: string): string | null => {
    const cached = sources.get(file);
    if (cached !== undefined) {
      return cached;
    }
    try {
      const source = readFileSync(file, "utf8");
      sources.set(file, source);
      return source;
    } catch {
      return null;
    }
  };

  const modules = new Map<string, ModuleInfo>();
  const loadModule = async (file: string): Promise<ModuleInfo> => {
    const cached = modules.get(file);
    if (cached) {
      return cached;
    }
    const info: ModuleInfo = {
      serverOnly: false,
      useServer: false,
      nodeOnly: [],
      edges: [],
    };
    modules.set(file, info);
    const source = readSource(file);
    if (source === null) {
      return info;
    }
    info.useServer = readDirectives(source).includes("use server");
    for (const specifier of await scan(source, file)) {
      if (specifier === SERVER_ONLY_SPECIFIER) {
        info.serverOnly = true;
        continue;
      }
      const target = resolveModuleSpecifier(specifier, file);
      if (target && !isNullLoaded(target)) {
        info.edges.push({ target, specifier });
      } else if (!target && isNodeOnlySpecifier(specifier)) {
        info.nodeOnly.push(specifier);
      }
    }
    return info;
  };

  // The walk is synchronous CPU work (~2 s on this repo). Hand the event loop
  // back regularly so the other check legs and the progress frames keep
  // moving when this runs inside a server process.
  let sinceYield = 0;
  const breathe = async (): Promise<boolean> => {
    if (++sinceYield < YIELD_EVERY) {
      return signal?.aborted !== true;
    }
    sinceYield = 0;
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0);
    });
    return signal?.aborted !== true;
  };

  // ── Roots ────────────────────────────────────────────────────────────────
  const roots: string[] = [];
  const clientBoundaries = new Set<string>();
  const serverRoots: string[] = [];
  for (const file of files) {
    if (!(await breathe())) {
      return { status: "aborted" };
    }
    if (isNullLoaded(file)) {
      continue;
    }
    const rel = toPosix(relative(root, file));
    if (rel === ENDPOINT_REGISTRY_FILE || isClientModuleFilename(rel)) {
      roots.push(file);
    }
    let head: string;
    try {
      head = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (readDirectives(head).includes("use client")) {
      clientBoundaries.add(file);
      if (roots.at(-1) !== file) {
        roots.push(file);
      }
    } else if (
      /^src\/(?:app|_pages)\/(?:.*\/)?(?:page|layout|template|loading|not-found)\.[jt]sx?$/.test(
        rel,
      )
    ) {
      serverRoots.push(file);
    }
  }

  // ── Multi-source BFS: parent pointers give the shortest trace per module ──
  const bfs = async (
    starts: string[],
    server = false,
  ): Promise<Map<string, string | null> | null> => {
    const parent = new Map<string, string | null>();
    const queue: string[] = [];
    for (const start of starts) {
      if (!parent.has(start)) {
        parent.set(start, null);
        queue.push(start);
      }
    }
    for (let head = 0; head < queue.length; head++) {
      if (!(await breathe())) {
        return null;
      }
      const file = queue[head];
      const info = await loadModule(file);
      if (
        server ? clientBoundaries.has(file) : info.serverOnly || info.useServer
      ) {
        continue;
      }
      for (const edge of info.edges) {
        if (!parent.has(edge.target)) {
          parent.set(edge.target, file);
          queue.push(edge.target);
        }
      }
    }
    return parent;
  };

  const fromRoots = await bfs(roots);
  if (!fromRoots) {
    return { status: "aborted" };
  }

  // Scoped: a second walk from the touched files that are client-reachable.
  const absScope = scope?.map((path) => resolvePath(root, path));
  const touched = absScope
    ? [...fromRoots.keys()].filter((file) => inScope(file, absScope))
    : undefined;
  const fromTouched = touched ? await bfs(touched) : undefined;
  if (fromTouched === null) {
    return { status: "aborted" };
  }

  /**
   * Client root -> ... -> importer, through a touched file when scoped. Null
   * when no touched file takes part.
   */
  const traceTo = (importer: string, target?: string): string[] | null => {
    if (!fromTouched || !absScope) {
      return pathTo(fromRoots, importer);
    }
    if (fromTouched.has(importer)) {
      // root -> touched file, then touched file -> importer.
      const tail = pathTo(fromTouched, importer);
      return [...pathTo(fromRoots, tail[0]).slice(0, -1), ...tail];
    }
    return target && inScope(target, absScope)
      ? pathTo(fromRoots, importer)
      : null;
  };

  const violations: ServerOnlyViolation[] = [];
  const newerFunctions: (NewerFunctionUse & { file: string })[] = [];
  for (const [importer, parentFile] of fromRoots) {
    const info = await loadModule(importer);
    if (info.serverOnly && parentFile === null) {
      // A client root that imports "server-only" itself.
      if (!absScope || inScope(importer, absScope)) {
        const rel = toPosix(relative(root, importer));
        violations.push({
          importer: rel,
          serverOnlyModule: rel,
          line: findImportLine(
            readSource(importer) ?? "",
            SERVER_ONLY_SPECIFIER,
          ),
          specifier: SERVER_ONLY_SPECIFIER,
          trace: [rel],
        });
      }
      continue;
    }
    if (info.serverOnly || info.useServer) {
      continue;
    }
    if (!absScope || inScope(importer, absScope)) {
      const file = toPosix(relative(root, importer));
      for (const use of findNewerFunctions(readSource(importer) ?? "")) {
        newerFunctions.push({ file, ...use });
      }
    }
    for (const specifier of info.nodeOnly) {
      const chain = traceTo(importer);
      if (chain) {
        violations.push({
          importer: toPosix(relative(root, importer)),
          serverOnlyModule: specifier,
          line: findImportLine(readSource(importer) ?? "", specifier),
          specifier,
          trace: [
            ...chain.map((file) => toPosix(relative(root, file))),
            specifier,
          ],
        });
      }
    }
    for (const edge of info.edges) {
      const target = await loadModule(edge.target);
      if (!target.serverOnly) {
        continue;
      }
      const chain = traceTo(importer, edge.target);
      if (!chain) {
        continue;
      }
      const importerSource = readSource(importer) ?? "";
      violations.push({
        importer: toPosix(relative(root, importer)),
        serverOnlyModule: toPosix(relative(root, edge.target)),
        line: findImportLine(importerSource, edge.specifier),
        specifier: edge.specifier,
        trace: [...chain, edge.target].map((file) =>
          toPosix(relative(root, file)),
        ),
      });
    }
  }

  violations.sort(
    (a, b) =>
      a.importer.localeCompare(b.importer) ||
      a.serverOnlyModule.localeCompare(b.serverOnlyModule),
  );

  const serverPaths = await bfs(serverRoots, true);
  if (!serverPaths) {
    return { status: "aborted" };
  }
  const reexports = new Map<string, ESTree.Program["body"]>();
  const exportedBoundary = (
    file: string,
    name: string,
    visited: Set<string>,
  ): string[] | undefined => {
    if (clientBoundaries.has(file)) {
      return [file];
    }
    const key = `${file}#${name}`;
    if (name === "*" || visited.has(key)) {
      return undefined;
    }
    visited.add(key);
    let statements = reexports.get(file);
    if (!statements) {
      const source = readSource(file);
      statements =
        source && /\bexport\s*(?:\{|\*)/.test(source)
          ? parseSync(file, source).program.body
          : [];
      reexports.set(file, statements);
    }
    for (const statement of statements) {
      if (
        (statement.type !== "ExportNamedDeclaration" &&
          statement.type !== "ExportAllDeclaration") ||
        statement.exportKind === "type" ||
        !statement.source
      ) {
        continue;
      }
      const target = resolveModuleSpecifier(statement.source.value, file);
      if (!target || isNullLoaded(target)) {
        continue;
      }
      if (statement.type === "ExportAllDeclaration") {
        if (!statement.exported && name !== "default") {
          const boundary = exportedBoundary(target, name, visited);
          if (boundary) {
            return [file, ...boundary];
          }
        }
        continue;
      }
      for (const specifier of statement.specifiers) {
        const exported =
          specifier.exported.type === "Identifier"
            ? specifier.exported.name
            : specifier.exported.value;
        if (specifier.exportKind !== "type" && exported === name) {
          const local =
            specifier.local.type === "Identifier"
              ? specifier.local.name
              : specifier.local.value;
          const boundary = exportedBoundary(target, local, visited);
          return boundary && [file, ...boundary];
        }
      }
    }
    return undefined;
  };
  for (const importer of serverPaths.keys()) {
    if (!(await breathe())) {
      return { status: "aborted" };
    }
    if (clientBoundaries.has(importer)) {
      continue;
    }
    const { edges } = await loadModule(importer);
    // Inspect only modules that could reach a client export directly or via
    // a barrel. Most of the server graph has no such imports.
    const candidates = new Map(
      edges
        .filter(
          ({ target }) =>
            clientBoundaries.has(target) ||
            /\bexport\s*(?:\{|\*)/.test(readSource(target) ?? ""),
        )
        .map(({ specifier, target }) => [specifier, target]),
    );
    if (candidates.size === 0) {
      continue;
    }
    const chain = pathTo(serverPaths, importer);
    const source = readSource(importer) ?? "";
    const uses = clientValueUses(importer, source, (specifier, name) => {
      const target = candidates.get(specifier);
      return target ? exportedBoundary(target, name, new Set()) : undefined;
    });
    for (const { specifier, name, offset, boundary } of uses) {
      const trace = [...chain, ...boundary];
      const target = trace[trace.length - 1];
      if (absScope && !trace.some((file) => inScope(file, absScope))) {
        continue;
      }
      violations.push({
        importer: toPosix(relative(root, importer)),
        serverOnlyModule: toPosix(relative(root, target)),
        line: source.slice(0, offset).split("\n").length,
        specifier,
        trace: trace.map((file) => toPosix(relative(root, file))),
        clientReference: name,
      });
    }
  }

  return {
    status: "done",
    violations,
    newerFunctions,
    rootCount: roots.length,
    moduleCount: fromRoots.size,
  };
}
