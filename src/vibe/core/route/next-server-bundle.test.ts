import "server-only";

import { join, relative } from "node:path";

import { Glob } from "bun";
import { expect, test } from "bun:test";
import { PHASE_PRODUCTION_BUILD } from "next/constants.js";

import getNextConfig from "../../../../next.config";
import packageJson from "../../../../package.json";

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
test("the pages and route handlers of the Next.js server resolve without generators or build tools", async () => {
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
  const result = await Bun.build({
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
        (file) =>
          /\.[cm]?[jt]sx?$/.test(file) && file !== relative(ROOT, ENTRY),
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
