import { describe, expect, it } from "bun:test";

import { drainBackgroundWork, trackBackgroundWork } from "./background-work";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

describe("background work", () => {
  it("drains tracked work, including work started while draining", async () => {
    const done: string[] = [];
    trackBackgroundWork(
      (async (): Promise<void> => {
        await delay(20);
        done.push("first");
        trackBackgroundWork(
          (async (): Promise<void> => {
            await delay(20);
            done.push("second");
          })(),
        );
      })(),
    );
    expect(await drainBackgroundWork(2_000)).toBe(true);
    expect(done).toEqual(["first", "second"]);
  });

  it("swallows rejections so one failure never blocks the exit", async () => {
    trackBackgroundWork(Promise.reject(new Error("sync failed")));
    expect(await drainBackgroundWork(1_000)).toBe(true);
  });

  it("gives up after the timeout and reports what is left", async () => {
    let release = (): void => undefined;
    trackBackgroundWork(
      new Promise<void>((resolve) => {
        release = resolve;
      }),
    );
    expect(await drainBackgroundWork(30)).toBe(false);
    release();
    expect(await drainBackgroundWork(1_000)).toBe(true);
  });
});
