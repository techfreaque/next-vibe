import { afterEach, beforeEach, expect, it } from "bun:test";
import { mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createServer } from "vite";

import { devUnwatchedSources } from "./dev-unwatched-sources";

let root = "";

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "unwatched-sources-"));
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

it("names only sources edited after the start that are loaded late", async () => {
  const before = join(root, "before.ts");
  const after = join(root, "after.ts");
  writeFileSync(before, "export const a = 1;");
  writeFileSync(after, "export const b = 1;");
  const startedAt = Date.now();
  utimesSync(before, new Date(startedAt - 60_000), new Date(startedAt - 60_000));
  utimesSync(after, new Date(startedAt + 60_000), new Date(startedAt + 60_000));

  const reported = Promise.withResolvers<string>();
  const server = await createServer({
    root,
    configFile: false,
    logLevel: "silent",
    server: { middlewareMode: true, watch: null, ws: false },
    plugins: [devUnwatchedSources(reported.resolve, startedAt)],
  });
  try {
    expect(await server.ssrLoadModule("/before.ts")).toMatchObject({ a: 1 });
    expect(await server.ssrLoadModule("/after.ts")).toMatchObject({ b: 1 });
    const message = await reported.promise;
    expect(message).toContain("Loaded 1 source file(s)");
    expect(message).toContain("after.ts");
    expect(message).not.toContain("before.ts");
  } finally {
    await server.close();
  }
});
