import { describe, expect, it } from "bun:test";

import { Glob } from "bun";

import { combineAbortSignals, linkAbortSignals } from "./combine-abort-signals";

/** Rounds of the leak check: enough to tell "all kept" from GC noise. */
const CALLS = 60;

/** The contract both functions must meet, checked against the platform. */
describe.each([
  [
    "AbortSignal.any",
    (signals: AbortSignal[]): AbortSignal => AbortSignal.any(signals),
  ],
  ["combineAbortSignals", combineAbortSignals],
])("%s", (...[, combine]) => {
  it("aborts once, with the reason of the first source", () => {
    const first = new AbortController();
    const second = new AbortController();
    const combined = combine([first.signal, second.signal]);
    let calls = 0;
    combined.addEventListener("abort", () => {
      calls += 1;
    });
    expect(combined.aborted).toBe(false);
    const reason = new Error("stopped by the user");
    second.abort(reason);
    first.abort(new Error("later"));
    expect(combined.aborted).toBe(true);
    expect(combined.reason).toBe(reason);
    expect(calls).toBe(1);
  });

  it("is aborted from the start by the first source that already is", () => {
    const reason = new Error("too late");
    const combined = combine([
      new AbortController().signal,
      AbortSignal.abort(reason),
      AbortSignal.abort(new Error("not this one")),
    ]);
    let calls = 0;
    combined.addEventListener("abort", () => {
      calls += 1;
    });
    expect(combined.aborted).toBe(true);
    expect(combined.reason).toBe(reason);
    expect(calls).toBe(0);
  });

  it("does not call a listener that was removed before the abort", () => {
    const source = new AbortController();
    const combined = combine([source.signal]);
    let calls = 0;
    const listener = (): void => {
      calls += 1;
    };
    combined.addEventListener("abort", listener);
    combined.removeEventListener("abort", listener);
    source.abort();
    expect(combined.aborted).toBe(true);
    expect(calls).toBe(0);
  });

  it("gives the default reason of an abort without one", () => {
    const source = new AbortController();
    const combined = combine([source.signal]);
    source.abort();
    expect(combined.reason).toMatchObject({ name: "AbortError" });
  });

  it("aborts through a chain of combined signals", () => {
    const turn = new AbortController();
    const reason = new Error("stopped by the user");
    const nested = combine([
      combine([turn.signal, new AbortController().signal]),
      new AbortController().signal,
    ]);
    turn.abort(reason);
    expect(nested.reason).toBe(reason);
  });

  it.each(["controller", "timeout"])(
    "is aborted for everything that continues after a %s abort",
    async (kind) => {
      const controller = new AbortController();
      const source =
        kind === "timeout" ? AbortSignal.timeout(10) : controller.signal;
      const seen: boolean[] = [];
      const early = new Promise<void>((resolve) => {
        source.addEventListener("abort", () => resolve(), { once: true });
      });
      const combined = combine([source]);
      const late = new Promise<void>((resolve) => {
        source.addEventListener("abort", () => resolve(), { once: true });
      });
      const checks = [early, late].map(async (reached) => {
        await reached;
        seen.push(combined.aborted && combined.reason === source.reason);
      });
      if (kind === "controller") {
        controller.abort();
      }
      await Promise.all(checks);
      expect(seen).toEqual([true, true]);
    },
  );

  it("keeps a timeout apart from a user stop", async () => {
    const user = new AbortController();
    const timedOut = combine([user.signal, AbortSignal.timeout(20)]);
    await new Promise((resolve) => {
      timedOut.addEventListener("abort", resolve, { once: true });
    });
    expect(timedOut.reason).toMatchObject({ name: "TimeoutError" });
    expect(user.signal.aborted).toBe(false);

    const stop = new Error("user cancelled");
    const stopped = combine([user.signal, AbortSignal.timeout(20)]);
    user.abort(stop);
    await Bun.sleep(40);
    expect(stopped.reason).toBe(stop);
  });
});

describe("combineAbortSignals", () => {
  it("follows a timeout and stops a running fetch", async () => {
    using server = Bun.serve({
      port: 0,
      fetch: () => new Response(new ReadableStream({ start: () => undefined })),
    });
    const signal = combineAbortSignals([
      new AbortController().signal,
      AbortSignal.timeout(50),
    ]);
    const outcome = await fetch(server.url, { signal })
      .then((response) => response.text())
      .then(
        () => "completed",
        () => "stopped",
      );
    expect(outcome).toBe("stopped");
    expect(signal.reason).toMatchObject({ name: "TimeoutError" });
  });

  it("frees a finished call whose listener was never removed", async () => {
    const freed = { count: 0 };
    const registry = new FinalizationRegistry<number>(() => {
      freed.count += 1;
    });
    const call = (id: number): void => {
      const turn = new AbortController();
      const own = new AbortController();
      // Like a turn: what the listener reaches includes the turn's own signal.
      const context = {
        abortSignal: turn.signal,
        messages: Array.from({ length: 1000 }, () => id),
      };
      registry.register(context, id);
      combineAbortSignals([turn.signal, own.signal]).addEventListener(
        "abort",
        () => context.messages.pop(),
        { once: true },
      );
    };
    for (let id = 0; id < CALLS; id++) {
      call(id);
    }
    for (let round = 0; round < 20 && freed.count < CALLS / 2; round++) {
      Bun.gc(true);
      await Bun.sleep(10);
    }
    expect(freed.count).toBeGreaterThan(CALLS / 2);
  });

  it("frees finished work under a source that never ends, once released", async () => {
    const processWide = new AbortController();
    const freed = { count: 0 };
    const registry = new FinalizationRegistry<number>(() => {
      freed.count += 1;
    });
    const run = (id: number): void => {
      const context = {
        abortSignal: processWide.signal,
        messages: Array.from({ length: 1000 }, () => id),
      };
      registry.register(context, id);
      const link = linkAbortSignals([processWide.signal]);
      link.signal.addEventListener("abort", () => context.messages.pop());
      link.release();
    };
    for (let id = 0; id < CALLS; id++) {
      run(id);
    }
    for (let round = 0; round < 20 && freed.count < CALLS / 2; round++) {
      Bun.gc(true);
      await Bun.sleep(10);
    }
    expect(freed.count).toBeGreaterThan(CALLS / 2);
    expect(processWide.signal.aborted).toBe(false);
  });

  it("leaves released work alone when a source aborts later", () => {
    const source = new AbortController();
    const link = linkAbortSignals([source.signal]);
    link.release();
    link.release();
    source.abort();
    expect(link.signal.aborted).toBe(false);
  });

  it("is what the source uses instead of AbortSignal.any", async () => {
    const root = new URL("../../../", import.meta.url).pathname;
    const offenders: string[] = [];
    for await (const file of new Glob("**/*.{ts,tsx}").scan(root)) {
      if (file.includes(".test.") || file.startsWith("generated/")) {
        continue;
      }
      const text = await Bun.file(root + file).text();
      if (/AbortSignal\.any\(/.test(text)) {
        offenders.push(file);
      }
    }
    expect(offenders).toEqual([]);
  });
});
