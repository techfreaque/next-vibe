import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import { createEndpointLogger } from "../../logger/server";
import { takeExportLane } from "./export-lane";

describe("release export lane", () => {
  const logger = createEndpointLogger(false, "en-US");
  let root = "";

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "export-lane-"));
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });
  const take = async (
    browserTests: boolean,
    waitSeconds?: number,
  ): Promise<() => void> => {
    const lane = await takeExportLane(root, browserTests, logger, waitSeconds);
    expect(lane).not.toHaveProperty("error");
    return "release" in lane ? lane.release : (): void => undefined;
  };

  it("asks the browser tests for the export and takes it once they end", async () => {
    const endBrowserTests = await take(true);
    const build = take(false);
    while (!existsSync(join(root, "context.wanted"))) {
      await Bun.sleep(10);
    }
    endBrowserTests();
    (await build)();
    expect(existsSync(join(root, "context.wanted"))).toBe(false);
  });

  it("refuses at once while a build holds it, also for the browser tests", async () => {
    const release = await take(false);
    for (const browserTests of [false, true]) {
      expect(await takeExportLane(root, browserTests, logger)).toEqual({
        error: "The release export lane is busy",
      });
    }
    expect(existsSync(join(root, "context.wanted"))).toBe(false);
    release();
  });

  it("does not let a second browser run push the first one out", async () => {
    const release = await take(true);
    expect(await takeExportLane(root, true, logger)).toHaveProperty("error");
    expect(existsSync(join(root, "context.wanted"))).toBe(false);
    release();
  });
});
