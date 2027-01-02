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
  const take = async (browserTests: boolean): Promise<() => void> => {
    const lane = await takeExportLane(root, browserTests, logger);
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

  it("lets a second release wait until the first one ends", async () => {
    const release = await take(false);
    let taken = false;
    const second = take(false).then((end) => {
      taken = true;
      return end;
    });
    await Bun.sleep(200);
    expect(taken).toBe(false);
    expect(existsSync(join(root, "context.wanted"))).toBe(false);
    release();
    (await second)();
    expect(taken).toBe(true);
  });

  it("refuses the browser tests at once while a release holds it", async () => {
    const release = await take(false);
    expect(await takeExportLane(root, true, logger)).toEqual({
      error: "The release export lane is busy",
    });
    release();
  });

  it("does not let a second browser run push the first one out", async () => {
    const release = await take(true);
    expect(await takeExportLane(root, true, logger)).toHaveProperty("error");
    expect(existsSync(join(root, "context.wanted"))).toBe(false);
    release();
  });
});
