import { statSync } from "node:fs";
import { resolve } from "node:path";

import { parseSync, type Plugin, Visitor } from "vite";

import { ENV_KEYS } from "@/generated/env/keys";

import {
  transformDevSsrLocaleSource as transformSsrLocaleSource,
  transformViteClientLocaleSource,
} from "../../../core/i18n/core/client-locale-loader.cjs";

const MODULE_EXTENSIONS = [
  "",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  "/index.ts",
  "/index.tsx",
  "/index.js",
];

export function resolveTanstackAppAlias(
  id: string,
  srcDir: string,
): string | null {
  const suffixIndex = id.search(/[?#]/);
  const source = suffixIndex === -1 ? id : id.slice(0, suffixIndex);
  if (!source.startsWith("next-vibe/")) {
    return null;
  }

  const subpath = source.slice("next-vibe/".length);
  const isUi = subpath.startsWith("ui/");
  const relative = isUi ? subpath.slice("ui/".length) : subpath;
  const roots = isUi
    ? ["vibe/ui/tanstack", "vibe/ui/web", "vibe/ui"]
    : ["vibe", ""];
  const suffix = id.slice(source.length);
  for (const root of roots) {
    for (const extension of MODULE_EXTENSIONS) {
      const candidate = resolve(srcDir, root, relative + extension);
      if (statSync(candidate, { throwIfNoEntry: false })?.isFile()) {
        return candidate.replaceAll("\\", "/") + suffix;
      }
    }
  }
  return null;
}

export function transformTanstackProductionLocales(
  code: string,
  id: string,
  client: boolean,
): string {
  if (client) {
    return transformViteClientLocaleSource(code, id);
  }
  const path = id.replace(/\?.*$/, "");
  if (!/[\\/](?:i18n|layout-i18n|i18n[\\/]shared)[\\/]index\.ts$/.test(path)) {
    return code;
  }
  // The Nitro ESM artifact cannot require relative TS source at runtime. Give
  // the server graph static edges to the dictionaries while keeping t() sync.
  return transformSsrLocaleSource(code);
}

/** TanStack client routes render the page using data returned by a server function. */
export function stripTanstackClientPage(code: string, id: string): string {
  if (!code.includes("tanstackLoader")) {
    return code;
  }

  const { errors, program } = parseSync(id, code);
  if (errors.length > 0) {
    return code;
  }

  const serverExports = new Set([
    "tanstackLoader",
    "generateMetadata",
    "viewport",
  ]);
  const removed = new Set<(typeof program.body)[number]>();
  const references = new Map<(typeof program.body)[number], Set<string>>();
  for (const statement of program.body) {
    if (statement.type === "ExportDefaultDeclaration") {
      removed.add(statement);
      continue;
    }
    if (statement.type === "ExportNamedDeclaration") {
      const declaration = statement.declaration;
      if (
        (declaration?.type === "FunctionDeclaration" &&
          declaration.id &&
          serverExports.has(declaration.id.name)) ||
        (declaration?.type === "VariableDeclaration" &&
          declaration.declarations.every(
            ({ id: binding }) =>
              binding.type === "Identifier" && serverExports.has(binding.name),
          ))
      ) {
        removed.add(statement);
        continue;
      }
    }
    if (statement.type === "ImportDeclaration") {
      continue;
    }
    const names = new Set<string>();
    const collect = ({ name }: { name: string }): void => {
      names.add(name);
    };
    new Visitor({ Identifier: collect, JSXIdentifier: collect }).visit({
      ...program,
      body: [statement],
    });
    references.set(statement, names);
  }

  // Server exports often call private helpers that are the only consumers of
  // server-only imports. Walk those function dependencies before removing imports.
  let changed = true;
  while (changed) {
    changed = false;
    for (const statement of references.keys()) {
      if (statement.type !== "FunctionDeclaration" || !statement.id) {
        continue;
      }
      const name = statement.id.name;
      if (
        ![...references].some(
          ([other, names]) => other !== statement && names.has(name),
        )
      ) {
        references.delete(statement);
        removed.add(statement);
        changed = true;
      }
    }
  }

  const usedNames = new Set(
    [...references.values()].flatMap((names) => [...names]),
  );
  for (const statement of program.body) {
    if (
      statement.type === "ImportDeclaration" &&
      statement.specifiers.length > 0 &&
      statement.specifiers.every(({ local }) => !usedNames.has(local.name))
    ) {
      removed.add(statement);
    }
  }

  let result = code;
  for (const { start, end } of [...removed].toSorted(
    (a, b) => b.start - a.start,
  )) {
    result =
      result.slice(0, start) +
      result.slice(start, end).replace(/[^\r\n]/g, " ") +
      result.slice(end);
  }
  return result;
}

const META_PART_PREFIX = "virtual:vibe-endpoint-meta/";

/** Keep the graph editor's full tool catalog without a single oversized module. */
export function splitTanstackEndpointMeta(srcDir: string): Plugin {
  const modules = new Map<string, string>();
  return {
    name: "tanstack-endpoint-meta-chunks",
    enforce: "pre",
    applyToEnvironment(env) {
      return env.name === "client";
    },
    resolveId(id) {
      return id.startsWith(META_PART_PREFIX) ? `\0${id}` : undefined;
    },
    load(id) {
      return modules.get(id);
    },
    transform(code, id) {
      const base = `${srcDir}/generated/endpoints/meta/`;
      const filename = id.slice(base.length);
      if (!id.startsWith(base) || !/^[a-z]{2}\.ts$/.test(filename)) {
        return undefined;
      }

      const { program, errors } = parseSync(id, code);
      const declaration = program.body.find(
        (node) => node.type === "ExportNamedDeclaration",
      )?.declaration;
      const catalog =
        declaration?.type === "VariableDeclaration"
          ? declaration.declarations.find(
              ({ id: binding }) =>
                binding.type === "Identifier" &&
                binding.name === "endpointsMeta",
            )?.init
          : undefined;
      if (errors.length || catalog?.type !== "ArrayExpression") {
        return undefined;
      }

      let batch: string[] = [];
      const batches = [batch];
      let size = 0;
      for (const element of catalog.elements) {
        if (element?.type !== "ObjectExpression") {
          return undefined;
        }
        const source = code.slice(element.start, element.end);
        if (size + source.length > 300_000 && batch.length > 0) {
          batch = [];
          batches.push(batch);
          size = 0;
        }
        batch.push(source);
        size += source.length;
      }
      if (batches.length === 1) {
        return undefined;
      }

      const imports = batches.map((entries, index) => {
        const part = `${META_PART_PREFIX}${filename.slice(0, 2)}-${index}`;
        modules.set(`\0${part}`, `export default [${entries.join(",\n")}];`);
        return `import part${index} from ${JSON.stringify(part)};`;
      });
      const parts = Array.from(batches.keys(), (index) => `...part${index}`);
      return {
        code: `${imports.join("\n")}\nexport const endpointsMeta = [${parts.join(", ")}];`,
        map: null,
      };
    },
  };
}

export const tanstackEndpointMetaChunkGroup = {
  name: (id: string): string =>
    `endpoint-meta-${id.slice(1 + META_PART_PREFIX.length)}`,
  debugName: "endpoint-meta",
  test: (id: string): boolean => id.startsWith(`\0${META_PART_PREFIX}`),
  includeDependenciesRecursively: false,
};

/** Public keys the browser reads from its production instance at document load. */
export function tanstackRuntimePublicKeys(env: NodeJS.ProcessEnv): string[] {
  if (env["VIBE_BUILD_PLACEHOLDER_ENV"] !== "true") {
    return [];
  }
  return [...new Set([...ENV_KEYS.map(({ key }) => key), ...Object.keys(env)])]
    .filter((key) => /^NEXT_PUBLIC_[A-Z0-9_]+$/.test(key))
    .toSorted();
}

export function tanstackPublicDefines(
  env: NodeJS.ProcessEnv,
  options?: { nodeEnv: "development" | "production"; fallbackAppUrl: string },
): Record<string, string> {
  const defines: Record<string, string> = {
    "process.env.NODE_ENV": JSON.stringify(options?.nodeEnv ?? "production"),
  };
  const runtimeKeys = tanstackRuntimePublicKeys(env);
  if (runtimeKeys.length > 0) {
    for (const key of runtimeKeys) {
      defines[`process.env.${key}`] = `globalThis.__vibePublicEnv.${key}`;
    }
    return defines;
  }
  for (const [key, value] of Object.entries(env)) {
    if (key.startsWith("NEXT_PUBLIC_") && value !== undefined) {
      defines[`process.env.${key}`] = JSON.stringify(value);
    }
  }
  defines["process.env.NEXT_PUBLIC_APP_URL"] ??= JSON.stringify(
    options?.fallbackAppUrl ?? "http://localhost:3000",
  );
  return defines;
}

/**
 * Every module the client entry imports statically runs on every page, but
 * Rolldown gives each set of modules shared with a lazy route chunk its own
 * file: the story page fetched 229 entry dependencies as separate files (169 of
 * them ~600 B route definitions), 10x Next's request count. Keep that static
 * graph in one chunk; lazy route code still splits per route.
 */
export const tanstackInitialChunkGroup = {
  name: "app",
  tags: ["$initial" as const],
  priority: -10,
  includeDependenciesRecursively: false,
};
