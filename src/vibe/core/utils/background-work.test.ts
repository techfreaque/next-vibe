import { setImmediate as nextTurn } from "node:timers/promises";

import { describe, expect, it } from "bun:test";

import { drainBackgroundWork, trackBackgroundWork } from "./background-work";

describe("background work", () => {
  it("drains tracked work, including work started while draining", async () => {
    const done: string[] = [];
    const finishFirst = Promise.withResolvers<void>();
    const secondTracked = Promise.withResolvers<void>();
    const finishSecond = Promise.withResolvers<void>();
    trackBackgroundWork(
      (async (): Promise<void> => {
        await finishFirst.promise;
        done.push("first");
        trackBackgroundWork(
          (async (): Promise<void> => {
            await finishSecond.promise;
            done.push("second");
          })(),
        );
        secondTracked.resolve();
      })(),
    );
    let drained = false;
    const drain = drainBackgroundWork(2_000).then((result) => {
      drained = true;
      return result;
    });
    finishFirst.resolve();
    await secondTracked.promise;
    try {
      await nextTurn();
      expect(drained).toBe(false);
    } finally {
      finishSecond.resolve();
    }
    expect(await drain).toBe(true);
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
