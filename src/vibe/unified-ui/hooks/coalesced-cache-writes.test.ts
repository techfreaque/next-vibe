import { afterEach, beforeEach, describe, expect, it, jest, spyOn } from "bun:test";

import { success } from "../../core/route/response.schema";
import {
  COALESCED_WRITE_MAX_DELAY_MS,
  type CachedEndpointResponse,
  type CacheWriteUpdater,
  enqueueCacheWrite,
  flushCacheWrites,
  pendingCacheWriteCount,
} from "./coalesced-cache-writes";
import { queryClient } from "./store";

function appendContent(delta: string): CacheWriteUpdater {
  return (existing) => {
    if (!existing?.success) {
      return existing;
    }
    const data = existing.data;
    const content =
      typeof data === "object" && data !== null && "content" in data
        ? String(data.content)
        : "";
    return success({ content: content + delta });
  };
}

function readContent(key: string): string | undefined {
  const cached = queryClient.getQueryData<CachedEndpointResponse>([key]);
  if (!cached?.success) {
    return undefined;
  }
  const data = cached.data;
  return typeof data === "object" && data !== null && "content" in data
    ? String(data.content)
    : undefined;
}

function countCacheWrites(key: string): () => number {
  let writes = 0;
  queryClient.getQueryCache().subscribe((event) => {
    if (
      event.type === "updated" &&
      event.action.type === "success" &&
      event.query.queryKey[0] === key
    ) {
      writes++;
    }
  });
  return () => writes;
}

describe("coalesced cache writes", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    flushCacheWrites();
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("applies a burst of stream deltas as one cache write, in order", () => {
    const key = "coalesced-test-burst";
    queryClient.setQueryData([key], success({ content: "" }));
    const writes = countCacheWrites(key);

    for (const delta of ["Hel", "lo", ", ", "world"]) {
      enqueueCacheWrite(key, appendContent(delta));
    }
    expect(pendingCacheWriteCount(key)).toBe(4);
    expect(readContent(key)).toBe("");

    jest.advanceTimersByTime(COALESCED_WRITE_MAX_DELAY_MS);

    expect(readContent(key)).toBe("Hello, world");
    expect(writes()).toBe(1);
    expect(pendingCacheWriteCount(key)).toBe(0);
  });

  it("rests longer after a write that took long to draw", () => {
    const key = "coalesced-test-rest";
    queryClient.setQueryData([key], success({ content: "" }));
    let now = performance.now() + 60_000;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    const stopDrawing = queryClient.getQueryCache().subscribe((event) => {
      if (event.type === "updated" && event.query.queryKey[0] === key) {
        now += 40;
      }
    });
    try {
      enqueueCacheWrite(key, appendContent("a"));
      jest.advanceTimersByTime(COALESCED_WRITE_MAX_DELAY_MS);
      expect(readContent(key)).toBe("a");
      jest.advanceTimersByTime(1);

      enqueueCacheWrite(key, appendContent("b"));
      jest.advanceTimersByTime(70);
      expect(readContent(key)).toBe("a");
      now += 200;
      jest.advanceTimersByTime(200);
      expect(readContent(key)).toBe("ab");
    } finally {
      stopDrawing();
      clock.mockRestore();
    }
  });

  it("flushes one key on demand before an immediate write", () => {
    const key = "coalesced-test-flush";
    const other = "coalesced-test-other";
    queryClient.setQueryData([key], success({ content: "a" }));
    queryClient.setQueryData([other], success({ content: "x" }));

    enqueueCacheWrite(key, appendContent("b"));
    enqueueCacheWrite(other, appendContent("y"));
    flushCacheWrites(key);
    // The immediate write (an event with onEvent) lands after the queued one.
    queryClient.setQueryData([key], appendContent("c"));

    expect(readContent(key)).toBe("abc");
    expect(readContent(other)).toBe("x");
    expect(pendingCacheWriteCount(other)).toBe(1);
    flushCacheWrites();
    expect(readContent(other)).toBe("xy");
  });
});
