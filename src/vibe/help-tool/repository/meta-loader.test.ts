import { describe, expect, it } from "bun:test";

import {
  ENDPOINTS_META_LOADERS,
  loadEndpointsMetaSequential,
  warmAllEndpointsMeta,
} from "./meta-loader";

describe("endpointsMeta boot warm-up", () => {
  it("yields an event-loop turn between synchronously-resolving chunk loaders", async () => {
    const events: string[] = [];
    const loaders = ["en", "de", "fr"].map(
      (locale) => () =>
        Promise.resolve().then(() => {
          events.push(`load:${locale}`);
          return { endpointsMeta: [] };
        }),
    );

    const loaded = await loadEndpointsMetaSequential(loaders, async () => {
      events.push("yield");
      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });
    });

    expect(loaded).toBe(3);
    expect(events).toEqual([
      "load:en",
      "yield",
      "load:de",
      "yield",
      "load:fr",
      "yield",
    ]);
  });

  it("lets a pending timer tick run between synchronously-resolving chunks", async () => {
    let timerFiredBetweenLoads = false;
    let loadsCompleted = 0;
    const timer = setTimeout(() => {
      if (loadsCompleted < 3) {
        timerFiredBetweenLoads = true;
      }
    }, 5);

    const loaders = [0, 1, 2].map(
      () => () =>
        Promise.resolve().then(() => {
          const until = performance.now() + 8;
          while (performance.now() < until) {
            // Simulate synchronous webpack require() work inside one chunk.
          }
          loadsCompleted++;
          return { endpointsMeta: [] };
        }),
    );

    const loaded = await loadEndpointsMetaSequential(loaders);
    clearTimeout(timer);

    expect(loaded).toBe(3);
    expect(timerFiredBetweenLoads).toBe(true);
  });

  it("warms every configured locale once and memoizes the result", async () => {
    const first = await warmAllEndpointsMeta();
    const second = await warmAllEndpointsMeta();
    const expected = Object.keys(ENDPOINTS_META_LOADERS).length;

    expect(first).toBe(expected);
    expect(second).toBe(expected);
  });
});
