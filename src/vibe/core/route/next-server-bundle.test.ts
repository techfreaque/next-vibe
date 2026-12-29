import "server-only";

import { join, relative } from "node:path";

import { expect, test } from "bun:test";
import { PHASE_PRODUCTION_BUILD } from "next/constants.js";

import getNextConfig from "../../../../next.config";
import packageJson from "../../../../package.json";

const ROOT = join(import.meta.dir, "../../../..");
const ROUTES = join(ROOT, "src/generated/routes");

/** What only a developer's machine runs: generators, seeds and the builder. */
const BUILD_CODE =
  /^src\/(?:.*\/)?(?:generator|seeds)\.ts$|^src\/vibe\/core\/generators\/repository\.ts$|^src\/vibe\/tooling\/builder\/repository\//;

// The Next.js build takes twenty minutes to report an import it cannot resolve.
// This bundles the same route tables with the same exceptions in seconds.
test("the route handlers of the Next.js server resolve without generators or build tools", async () => {
  const external = (
    getNextConfig(PHASE_PRODUCTION_BUILD).serverExternalPackages ?? []
  ).flatMap((name) => [name, `${name}/*`]);
  const result = await Bun.build({
    entrypoints: [join(ROUTES, "handlers.ts")],
    target: "bun",
    metafile: true,
    throw: false,
    external: ["next", "next/*", "server-only", ...external],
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

  const developmentPackages = Object.keys(packageJson.devDependencies);
  expect(
    developmentPackages.filter((name) =>
      files.some((file) => file.startsWith(`node_modules/${name}/`)),
    ),
  ).toEqual([]);
}, 60_000);
