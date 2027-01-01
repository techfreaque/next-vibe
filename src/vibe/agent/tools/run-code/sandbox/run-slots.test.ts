import { describe, expect, it } from "bun:test";

import { RunSlots } from "./run-slots";

const LONG_MS = 20;

const slots = (): RunSlots =>
  new RunSlots({ concurrentRuns: 1, longRuns: 1, longRunAfterMs: LONG_MS });

const pause = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/** Starts a run and tells whether it got a place yet. */
function ask(
  line: RunSlots,
  signal?: AbortSignal,
): { running: () => boolean; release: () => void; position: number | null } {
  const run = {
    place: null as (() => void) | null,
    position: null as number | null,
  };
  void line
    .acquire((position) => {
      run.position = position;
    }, signal)
    .then((place) => {
      run.place = place;
      return place;
    });
  return {
    running: () => run.place !== null,
    release: () => run.place?.(),
    get position() {
      return run.position;
    },
  };
}

describe("run_code slots", () => {
  it("runs one after the other, in order", async () => {
    const line = slots();
    const first = ask(line);
    const second = ask(line);
    const third = ask(line);
    await pause(0);
    expect([first.running(), second.running(), third.running()]).toEqual([
      true,
      false,
      false,
    ]);
    expect([second.position, third.position]).toEqual([1, 2]);
    first.release();
    // Nobody gets in between the release and the next run's start.
    const late = ask(line);
    await pause(0);
    expect([second.running(), third.running(), late.running()]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it("lets short runs pass a long one, and holds a second long one back", async () => {
    const line = slots();
    const long = ask(line);
    const short = ask(line);
    await pause(LONG_MS * 2);
    expect(short.running()).toBe(true);
    short.release();

    const secondLong = ask(line);
    const waiting = ask(line);
    await pause(LONG_MS * 2);
    expect(secondLong.running()).toBe(true);
    // Two at most: the place for long runs is taken.
    expect(waiting.running()).toBe(false);
    long.release();
    await pause(0);
    expect(waiting.running()).toBe(true);

    secondLong.release();
    secondLong.release();
    waiting.release();
    const one = ask(line);
    const two = ask(line);
    await pause(0);
    expect([one.running(), two.running()]).toEqual([true, false]);
  });

  it("drops a waiting run whose caller leaves", async () => {
    const line = slots();
    const first = ask(line);
    const caller = new AbortController();
    const left = ask(line, caller.signal);
    const next = ask(line);
    await pause(0);
    caller.abort();
    expect(line.waiting).toBe(1);
    first.release();
    await pause(0);
    expect([left.running(), next.running()]).toEqual([false, true]);
  });
});
