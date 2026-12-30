import { afterEach, describe, expect, it } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createEndpointLogger } from "../../logger/server";
import { PREFERRED_DB_HOST_ENV } from "../utils/process-shutdown";
import { runGeneratorsInChildProcess } from "./child-process";

const logger = createEndpointLogger(false, "en-US");
const dirs: string[] = [];

function writeEntry(source: string): { entry: string; report: string } {
  const dir = mkdtempSync(join(tmpdir(), "vibe-generator-child-"));
  dirs.push(dir);
  const entry = join(dir, "entry.ts");
  const report = join(dir, "report.json");
  writeFileSync(
    entry,
    `const report = ${JSON.stringify(report)};\n${source}`,
  );
  return { entry, report };
}

afterEach(() => {
  for (const dir of dirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("runGeneratorsInChildProcess", () => {
  it("keeps the caller's event loop free while a generator blocks", async () => {
    const { entry, report } = writeEntry(`
      import { writeFileSync } from "node:fs";
      Bun.sleepSync(600);
      writeFileSync(report, JSON.stringify({
        args: process.argv.slice(2),
        preferredHost: process.env[${JSON.stringify(PREFERRED_DB_HOST_ENV)}] ?? null,
      }));
    `);
    const previous = process.env[PREFERRED_DB_HOST_ENV];
    process.env[PREFERRED_DB_HOST_ENV] = "1";
    let ticks = 0;
    const timer = setInterval(() => ticks++, 20);
    try {
      expect(
        await runGeneratorsInChildProcess({
          logger,
          only: new Set(["tasks", "email"]),
          force: false,
          viteOwnsRouteTree: true,
          signal: new AbortController().signal,
          entry,
        }),
      ).toBe(true);
    } finally {
      clearInterval(timer);
      if (previous === undefined) {
        delete process.env[PREFERRED_DB_HOST_ENV];
      } else {
        process.env[PREFERRED_DB_HOST_ENV] = previous;
      }
    }
    expect(ticks).toBeGreaterThan(10);
    expect(JSON.parse(readFileSync(report, "utf8"))).toEqual({
      args: ["--only=tasks,email", "--cached", "--vite-owns-route-tree"],
      preferredHost: null,
    });
  });

  it("ends the generators with the dev server", async () => {
    const { entry } = writeEntry("await Bun.sleep(60_000);");
    const controller = new AbortController();
    const run = runGeneratorsInChildProcess({
      logger,
      only: new Set(["tasks"]),
      force: true,
      viteOwnsRouteTree: false,
      signal: controller.signal,
      entry,
    });
    controller.abort();
    expect(await run).toBe(false);
  });
});
