import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createServer, type ViteDevServer } from "vite";

import { devModuleVersions, isHotUpdate } from "./dev-module-versions";

let root: string;
let server: ViteDevServer;
let origin: string;

interface Answer {
  text: string;
  cache: string | null;
}

async function load(path: string): Promise<Answer> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- a local Vite server
  const response = await fetch(`${origin}${path}`);
  return {
    text: await response.text(),
    cache: response.headers.get("cache-control"),
  };
}

function importOf(answer: Answer, name: string): string {
  const url = new RegExp(`"(/${name}[^"]*)"`).exec(answer.text)?.[1];
  expect(url).toBeDefined();
  return url ?? "";
}

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "dev-module-versions-"));
  writeFileSync(join(root, "page.ts"), 'import "./router"; import "./other";');
  writeFileSync(
    join(root, "router.ts"),
    'import "./list"; if (import.meta.hot) { import.meta.hot.accept("./list", () => {}); }',
  );
  writeFileSync(join(root, "list.ts"), 'export { row } from "./row";');
  writeFileSync(join(root, "row.ts"), "export const row = 1;");
  writeFileSync(join(root, "other.ts"), "export const other = 1;");
  server = await createServer({
    root,
    configFile: false,
    appType: "custom",
    logLevel: "silent",
    optimizeDeps: { noDiscovery: true },
    plugins: [devModuleVersions()],
    server: { port: 0, host: "127.0.0.1", watch: null, hmr: false },
  });
  await server.listen();
  origin = (server.resolvedUrls?.local[0] ?? "").replace(/\/$/, "");
});

afterAll(async () => {
  await server.close();
  rmSync(root, { recursive: true, force: true });
});

test("a browser keeps a module until it or something it imports changes", async () => {
  const page = await load("/page.ts");
  // The address in the document has no version: always ask for it.
  expect(page.cache).toBe("no-cache");
  const router = importOf(page, "router.ts");
  const list = importOf(await load(router), "list.ts");
  const other = importOf(page, "other.ts");
  const loaded = await load(list);
  expect(loaded.cache).toContain("immutable");
  const row = importOf(loaded, "row.ts");
  expect((await load(row)).text).toContain("row = 1");

  await Bun.sleep(5);
  writeFileSync(join(root, "row.ts"), "export const row = 2;");
  server.environments.client.moduleGraph.onFileChange(join(root, "row.ts"));

  const changed = await load("/page.ts");
  expect(importOf(changed, "other.ts")).toBe(other);
  const newRouter = importOf(changed, "router.ts");
  expect(newRouter).not.toBe(router);
  const newList = importOf(await load(newRouter), "list.ts");
  expect(newList).not.toBe(list);
  const newRow = importOf(await load(newList), "row.ts");
  expect(newRow).not.toBe(row);
  expect((await load(newRow)).text).toContain("row = 2");
});

test("tells a hot update from a module of the page load", () => {
  expect(isHotUpdate("/src/a.ts", 2000)).toBe(false);
  expect(isHotUpdate("/src/a.ts?t=1000", 2000)).toBe(false);
  expect(isHotUpdate("/src/a.ts?import&t=3000", 2000)).toBe(true);
});
