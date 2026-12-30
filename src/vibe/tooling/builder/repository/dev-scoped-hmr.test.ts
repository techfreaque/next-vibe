import { expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { createServer, type HotPayload, type Plugin } from "vite";

import { scopedDevDataHmr } from "./dev-scoped-hmr";

it.each([
  ["fixture/definition.ts", true],
  ["fixture/i18n/en/index.ts", true],
  ["fixture/i18n/de/index.ts", true],
  ["generated/routes/api-route-index.ts", false],
])(
  "keeps the update for %s scoped",
  async (sourceName, browserImportsFile) => {
    const root = mkdtempSync(join(tmpdir(), "vibe-scoped-hmr-"));
    const sourcePath = `/src/${sourceName}`;
    const sourceFile = join(root, sourcePath).replaceAll("\\", "/");
    const pageFile = join(root, "affected.ts");
    mkdirSync(dirname(sourceFile), { recursive: true });
    writeFileSync(sourceFile, 'export const content = "before";');
    writeFileSync(pageFile, `export { content } from "${sourcePath}";`);
    writeFileSync(join(root, "other.ts"), 'export const content = "unrelated";');

    const workerUpdates: number[] = [];
    const nitroBoundary: Plugin = {
      name: "test-nitro-hot-update",
      hotUpdate({ modules }) {
        if (this.environment.config.consumer === "server") {
          workerUpdates.push(modules.length);
        }
      },
    };
    const completed = Promise.withResolvers<void>();
    const server = await createServer({
      root,
      configFile: false,
      logLevel: "silent",
      server: {
        middlewareMode: true,
        ws: false,
        watch: null,
        async hotUpdateEnvironments({ environments }, update) {
          await Promise.all(Object.values(environments).map(update));
          completed.resolve();
        },
      },
      plugins: [scopedDevDataHmr(`${root.replaceAll("\\", "/")}/src/`), nitroBoundary],
    });
    try {
      if (browserImportsFile) {
        await server.transformRequest("/affected.ts");
        await server.transformRequest("/other.ts");
        const before = await server.transformRequest(sourcePath);
        expect(before?.code).toContain("import.meta.hot.accept");
      }
      const workerEnvironment = server.environments.ssr;
      await workerEnvironment.transformRequest(sourcePath);

      const browserMessages: HotPayload[] = [];
      server.environments.client.hot.send = (payload: HotPayload | string) => {
        if (typeof payload !== "string") {
          browserMessages.push(payload);
        }
      };
      writeFileSync(sourceFile, 'export const content = "after";');
      server.watcher.emit("change", sourceFile);
      await completed.promise;

      expect(browserMessages).toEqual(
        browserImportsFile
          ? [
              {
                type: "update",
                updates: [
                  expect.objectContaining({ path: sourcePath, acceptedPath: sourcePath }),
                ],
              },
            ]
          : [],
      );
      expect(workerUpdates).toEqual([0]);
      const after = await (browserImportsFile
        ? server.environments.client
        : workerEnvironment
      ).transformRequest(sourcePath);
      expect(after?.code).toContain('"after"');
    } finally {
      await server.close();
      rmSync(root, { recursive: true, force: true });
    }
  },
);
