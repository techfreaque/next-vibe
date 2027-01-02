import "server-only";

import { join, relative } from "node:path";

import { Glob } from "bun";
import { expect, test } from "bun:test";
import { PHASE_PRODUCTION_BUILD } from "next/constants.js";

import getNextConfig from "../../../../next.config";
import packageJson from "../../../../package.json";
import { registries } from "./next-server-registry-loader.cjs";

const ROOT = join(import.meta.dir, "../../../..");
const ROUTES = join(ROOT, "src/generated/routes");
const ENTRY = join(ROOT, "next-server-entry.ts");

/** What only a developer's machine runs: generators, seeds and the builder. */
const BUILD_CODE =
  /^src\/(?:.*\/)?(?:generator|seeds)\.ts$|^src\/vibe\/core\/generators\/repository\.ts$|^src\/vibe\/tooling\/builder\/repository\//;

/**
 * Webpack removes a createRequire imported from "node:module" when it cannot
 * read the argument, and every call of the result then fails at run time.
 * `process.getBuiltinModule("node:module").createRequire` stays as it is.
 */
function droppedRequire(source: string): boolean {
  const code = source.replaceAll(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
  return [
    ...code.matchAll(
      /(?:^|;)\s*import\s*(?!type\b)([^;"']*?)\s*from\s*["'](?:node:)?module["']/gm,
    ),
  ].some(([, names = ""]) => {
    const named = /\bcreateRequire(?:\s+as\s+([\w$]+))?/.exec(names);
    const whole = /^(?:\*\s+as\s+)?([\w$]+)/.exec(names)?.[1];
    const callee = named
      ? (named[1] ?? "createRequire")
      : whole && `${whole}\\.createRequire`;
    return (
      callee !== undefined &&
      new RegExp(
        `(?<![\\w$.])${callee}\\(\\s*(?!import\\.meta\\.url\\s*\\)|["'])`,
      ).test(code)
    );
  });
}

test("finds each form of createRequire that webpack drops", () => {
  const call = '(join(process.cwd(), "package.json"));';
  expect(
    [
      `import { createRequire } from "node:module";\nconst r = createRequire${call}`,
      `import { createRequire as load } from "module";\nconst r = load${call}`,
      `import * as nodeModule from "node:module";\nconst r = nodeModule.createRequire${call}`,
      `import nodeModule from "module";\nconst r = nodeModule.createRequire${call}`,
    ].map(droppedRequire),
  ).toEqual([true, true, true, true]);
  expect(
    [
      `import { createRequire } from "node:module";\nconst r = createRequire(import.meta.url);`,
      `import { createRequire } from "module";\nconst r = createRequire("/");`,
      `const r = process.getBuiltinModule("node:module").createRequire${call}`,
    ].map(droppedRequire),
  ).toEqual([false, false, false]);
});

// The Next.js build takes twenty minutes to report an import it cannot resolve.
// This bundles the same pages and route tables with the same exceptions in seconds.
async function bundleServer(): Promise<Bun.BuildOutput> {
  const external = (
    getNextConfig(PHASE_PRODUCTION_BUILD).serverExternalPackages ?? []
  ).flatMap((name) => [name, `${name}/*`]);
  // One entry for all: Bun writes a whole bundle per entry.
  const entries = [
    join(ROUTES, "handlers.ts"),
    ...new Glob("src/app/**/*.{ts,tsx}").scanSync({
      cwd: ROOT,
      absolute: true,
    }),
  ];
  return Bun.build({
    entrypoints: [ENTRY],
    files: {
      [ENTRY]: entries.map((file) => `import(${JSON.stringify(file)});`).join("\n"),
    },
    target: "bun",
    metafile: true,
    throw: false,
    external: ["next", "next/*", "server-only", "*.css", ...external],
    plugins: [
      {
        name: "next-route-tables",
        setup(build): void {
          build.onResolve({ filter: /^\.\/handlers-dev$/ }, () => ({
            path: join(ROUTES, "handlers-next-fallback.ts"),
          }));
          build.onLoad(
            { filter: /[\\/]routes[\\/]handlers\.ts$/ },
            async ({ path }) => ({
              loader: "ts",
              contents: (await Bun.file(path).text()).replaceAll(
                /import\(\/\* webpackIgnore: true \*\/[^)]*\)/g,
                "Promise.reject()",
              ),
            }),
          );
        },
      },
    ],
  });
}

const bundle = bundleServer();

const isCode = (file: string): boolean => /\.[cm]?[jt]sx?$/.test(file);

test("the pages and route handlers of the Next.js server resolve without generators or build tools", async () => {
  const result = await bundle;
  expect(
    result.logs
      .filter((log) => log.level === "error")
      .map((log) => `${log.message} in ${log.position?.file ?? "?"}`),
  ).toEqual([]);

  const files = Object.keys(result.metafile?.inputs ?? {}).map((file) =>
    relative(ROOT, join(ROOT, file)),
  );
  expect(files.length).toBeGreaterThan(1000);
  expect(files.filter((file) => BUILD_CODE.test(file))).toEqual([]);

  const sources = await Promise.all(
    files
      .filter(
        (file) => isCode(file) && file !== relative(ROOT, ENTRY),
      )
      .map(async (file) => ({
        file,
        dropped: droppedRequire(await Bun.file(join(ROOT, file)).text()),
      })),
  );
  expect(
    sources.filter(({ dropped }) => dropped).map(({ file }) => file),
  ).toEqual([]);

  const developmentPackages = Object.keys(packageJson.devDependencies);
  expect(
    developmentPackages.filter((name) =>
      files.some((file) => file.startsWith(`node_modules/${name}/`)),
    ),
  ).toEqual([]);
}, 60_000);

/** A route that reaches more of all definitions than this has found a way around the bridge. */
const MAX_DEFINITION_SHARE = 0.25;

// Each API route is compiled with everything it reaches. Twice one import let
// nearly all of them reach every definition, and the build ran out of memory
// or died after half an hour (2026-12-27, 2026-12-30 to 2027-01-02).
test("no API route of the Next.js server reaches all tool definitions", async () => {
  const inputs = (await bundle).metafile?.inputs ?? {};
  const files = Object.keys(inputs);
  const idOf = new Map(files.map((file, id) => [file, id]));
  const bridged = new Set(
    Object.values(registries).map(({ file }) => relative(ROOT, file)),
  );
  // The compiler leaves the server's graph at each client module.
  const edges = await Promise.all(
    files.map(async (file) => {
      const source =
        file.startsWith("src/") && isCode(file)
          ? await Bun.file(join(ROOT, file)).text()
          : "";
      return bridged.has(file) ||
        /^(?:\s|\/\/.*\n|\/\*[^*]*\*+(?:[^/*][^*]*\*+)*\/)*["']use client["']/.test(
          source,
        )
        ? []
        : (inputs[file]?.imports ?? []).flatMap(({ path }) => {
            const id = idOf.get(path);
            return id === undefined ? [] : [id];
          });
    }),
  );
  const isDefinition = files.map((file) =>
    /^src\/.*\/definition\.tsx?$/.test(file),
  );
  const limit =
    isDefinition.filter(Boolean).length * MAX_DEFINITION_SHARE;
  const routes = files.filter((file) =>
    /^src\/app\/.*\/route\.tsx?$/.test(file),
  );
  expect(routes.length).toBeGreaterThan(1000);
  expect(limit).toBeGreaterThan(200);

  const chains = new Map<string, number>();
  for (const route of routes) {
    const start = idOf.get(route) ?? 0;
    const importer = new Int32Array(files.length).fill(-1);
    importer[start] = start;
    const queue = [start];
    const brought = new Map<number, number>();
    let definitions = 0;
    for (const id of queue) {
      for (const next of edges[id] ?? []) {
        if (importer[next] !== -1) {
          continue;
        }
        importer[next] = id;
        queue.push(next);
        if (isDefinition[next]) {
          definitions++;
          brought.set(id, (brought.get(id) ?? 0) + 1);
        }
      }
    }
    if (definitions <= limit) {
      continue;
    }
    const [hub = start] =
      [...brought].toSorted(([, a], [, b]) => b - a)[0] ?? [];
    const chain = [hub];
    while (chain[0] !== start) {
      chain.unshift(importer[chain[0] ?? start] ?? start);
    }
    // The route's own file differs each time, the shared end is the cause.
    const shown = chain
      .slice(-5)
      .map((id) => files[id])
      .join("\n  imports ");
    chains.set(shown, (chains.get(shown) ?? 0) + 1);
  }
  const report = [...chains]
    .toSorted(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(
      ([chain, count]) =>
        `${count} API routes reach more than ${Math.floor(limit)} definitions through\n  ${chain}\n` +
        "Cut the last import: move what needs it into a file that only its own route loads, " +
        "or add the registry to next-server-registry-loader.cjs.",
    );
  expect(report).toEqual([]);
}, 60_000);

test("the bridge exports what each registry exports", async () => {
  const transpiler = new Bun.Transpiler({ loader: "ts" });
  for (const { file, exports } of Object.values(registries)) {
    const names = transpiler.scan(await Bun.file(file).text()).exports;
    expect(transpiler.scan(`export { ${exports} } from "x";`).exports).toEqual(
      names,
    );
  }
});
