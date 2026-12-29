import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import { pauseChecks, takeCheckTurn, type TurnDeps } from "./turn";

describe("turns of vibe check", () => {
  let root = "";
  let waits: string[] = [];
  let free = 40;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "check-turn-"));
    waits = [];
    free = 40;
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });
  const take = (
    deps: Partial<TurnDeps> = {},
    signal = new AbortController().signal,
  ): Promise<() => void> =>
    takeCheckTurn(root, signal, (reason) => waits.push(reason), {
      memory: () => ({ total: 48, available: free }),
      pollMs: 10,
      ...deps,
    });
  const waited = async (reason: string): Promise<void> => {
    while (!waits.some((wait) => wait.includes(reason))) {
      await Bun.sleep(5);
    }
  };

  it("runs as many checks as the machine holds, the next one after them", async () => {
    const [first] = [await take(), await take()];
    const third = take();
    await waited("2 other checks are running");
    const fourth = take();
    await waited("other checks are ahead");
    first();
    (await third)();
    await fourth;
    expect(waits).toHaveLength(2);
  });

  it("waits for a release check or image build, not for one that died", async () => {
    const resume = pauseChecks(root);
    const check = take();
    await waited("release check or image build");
    resume();
    (await check)();
    writeFileSync(join(root, ".tmp", "check-pause"), "999999999");
    await take();
    expect(waits).toHaveLength(1);
  });

  it("waits for memory, but not for ever", async () => {
    free = 2;
    const check = take();
    await waited("only 2 GB of memory are free");
    free = 10;
    (await check)();
    free = 2;
    await take({ memoryWaitMs: 50 });
    expect(waits).toHaveLength(2);
  });

  it("stops to wait when the check is cancelled", async () => {
    pauseChecks(root);
    const cancel = new AbortController();
    const check = take({}, cancel.signal);
    await waited("release check or image build");
    cancel.abort();
    await check;
  });
});
