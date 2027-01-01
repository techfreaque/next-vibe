/** A deleted file others still import, in a real Vite server with own files. */

import { afterAll, beforeEach, expect, it } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  unlinkSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { createServer, type ViteDevServer } from "vite";

import { ROOT_DIR } from "./constants";
import { devDeletedModules } from "./dev-deleted-modules";

const roots: string[] = [];
const servers: ViteDevServer[] = [];
let root: string;
let server: ViteDevServer;
let reports: string[];

const fileOf = (name: string): string => `${root}/src/${name}`;

/** `age` in seconds: the file systems' clock is too coarse for "just now". */
function save(name: string, code: string, age = 60): void {
  mkdirSync(dirname(fileOf(name)), { recursive: true });
  writeFileSync(fileOf(name), code);
  const time = Date.now() / 1000 - age;
  utimesSync(fileOf(name), time, time);
}

const load = async (
  name: string,
  env: "client" | "ssr" = "client",
): Promise<string> =>
  (await server.environments[env].transformRequest(`/src/${name}`))?.code ?? "";

/** What an edit elsewhere does: the module is built again from its source. */
function invalidate(...names: string[]): void {
  for (const env of Object.values(server.environments)) {
    for (const name of names) {
      env.moduleGraph.onFileChange(fileOf(name));
    }
  }
}

function remove(name: string): void {
  unlinkSync(fileOf(name));
  server.watcher.emit("unlink", fileOf(name));
}

/** Vite handles a watcher event in its own time. */
async function until(check: () => Promise<boolean>): Promise<void> {
  for (let attempt = 0; attempt < 100 && !(await check()); attempt++) {
    await Bun.sleep(20);
  }
  expect(await check()).toBe(true);
}

const fails = (name: string): Promise<boolean> =>
  load(name).then(
    () => false,
    () => true,
  );

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), "vibe-deleted-")).replaceAll("\\", "/");
  roots.push(root);
  reports = [];
  save("shared.ts", 'export const shared = "last good";');
  save("page.ts", 'import { shared } from "./shared"; export default shared;');
  save("alias.ts", 'import { shared } from "@/shared"; export default shared;');
  save("alone.ts", "export const alone = 1;");
  server = await createServer({
    root,
    configFile: false,
    logLevel: "silent",
    appType: "custom",
    cacheDir: `${root}/cache`,
    server: {
      middlewareMode: true,
      ws: false,
      watch: null,
      fs: { allow: [root, ROOT_DIR] },
    },
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: [{ find: /^@\//, replacement: `${root}/src/` }] },
    plugins: [
      devDeletedModules({
        sourcePrefix: `${root}/src/`,
        generatedPrefix: `${root}/src/generated/`,
        aliases: { "@/": [`${root}/src`] },
        report: (message) => reports.push(message),
      }),
    ],
  });
  servers.push(server);
});

afterAll(async () => {
  await Promise.all(servers.map((each) => each.close()));
  for (const each of roots) {
    rmSync(each, { recursive: true, force: true });
  }
});

it("keeps the last version for importers from before, in browser and server", async () => {
  await load("page.ts");
  await load("alias.ts");
  await load("page.ts", "ssr");
  await load("shared.ts");
  await load("shared.ts", "ssr");
  remove("shared.ts");
  expect(reports).toHaveLength(1);
  expect(reports[0]).toContain("src/shared.ts is gone, but 2 file(s)");
  expect(reports[0]).toContain("src/page.ts");

  invalidate("shared.ts", "page.ts", "alias.ts");
  expect(await load("page.ts")).toContain("/src/shared.ts");
  expect(await load("alias.ts")).toContain("/src/shared.ts");
  expect(await load("shared.ts")).toContain("last good");
  expect(await load("page.ts", "ssr")).toContain("/src/shared.ts");
  expect(await load("shared.ts", "ssr")).toContain("last good");
});

it("shows the error with the missing file once an importer is saved", async () => {
  await load("page.ts");
  await load("alias.ts");
  await load("shared.ts");
  remove("shared.ts");
  save("page.ts", 'import { shared } from "./shared"; export default [shared];', -5);
  invalidate("page.ts");
  let message = "";
  await load("page.ts").catch((error: Error) => {
    message = error.message;
  });
  expect(message).toContain("./shared");
  expect(message).toContain("page.ts");
  // The one nobody touched still works.
  invalidate("alias.ts");
  expect(await load("alias.ts")).toContain("/src/shared.ts");
});

it("lets the file go when nobody from before imports it", async () => {
  await load("page.ts");
  await load("shared.ts");
  remove("shared.ts");
  save("page.ts", "export default 3;", -5);
  server.watcher.emit("change", fileOf("page.ts"));
  expect(reports.at(-1)).toContain("was saved since");
  await until(async () => !(await load("page.ts")).includes("shared"));
  await until(() => fails("shared.ts"));
});

it("takes the new version when the file is back", async () => {
  await load("page.ts");
  await load("shared.ts");
  remove("shared.ts");
  save("shared.ts", 'export const shared = "new";');
  server.watcher.emit("add", fileOf("shared.ts"));
  expect(reports.at(-1)).toContain("is back");
  invalidate("shared.ts");
  expect(await load("shared.ts")).toContain("new");
});

it("leaves a file nobody imports to Vite", async () => {
  await load("alone.ts");
  remove("alone.ts");
  expect(reports).toEqual([]);
  await until(() => fails("alone.ts"));
});
