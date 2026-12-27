import { describe, expect, it } from "bun:test";

import {
  mediaContentKey,
  PREPARED_MEDIA_CACHE_MAX_BYTES,
  PreparedMediaCache,
} from "./prepared-media-cache";

describe("PreparedMediaCache", () => {
  it("prepares one file once for parallel and later callers", async () => {
    const cache = new PreparedMediaCache<string>();
    let runs = 0;
    const release = Promise.withResolvers<{ value: string; size: number }>();
    const prepare = (): Promise<{ value: string; size: number }> => {
      runs += 1;
      return release.promise;
    };
    const first = cache.get("a", prepare);
    const second = cache.get("a", prepare);
    release.resolve({ value: "small", size: 5 });
    expect(await Promise.all([first, second])).toEqual(["small", "small"]);
    expect(await cache.get("a", prepare)).toBe("small");
    expect(runs).toBe(1);
  });

  it("lets a waiting caller prepare the file itself when the first run was cancelled", async () => {
    const cache = new PreparedMediaCache<string>();
    const release = Promise.withResolvers<null>();
    const first = cache.get("a", () => release.promise);
    const second = cache.get("a", async () => ({ value: "own", size: 3 }));
    release.resolve(null);
    expect(await first).toBeNull();
    expect(await second).toBe("own");
  });

  it("forgets a failed run", async () => {
    const cache = new PreparedMediaCache<string>();
    const failing = cache.get("a", () => Promise.reject(new Error("broken")));
    await expect(failing).rejects.toThrow("broken");
    expect(await cache.get("a", async () => ({ value: "ok", size: 2 }))).toBe(
      "ok",
    );
  });

  it("drops the least recently used file at the byte limit", async () => {
    const cache = new PreparedMediaCache<string>();
    const half = PREPARED_MEDIA_CACHE_MAX_BYTES / 2;
    let runs = 0;
    const load = (key: string): Promise<string | null> =>
      cache.get(key, async () => {
        runs += 1;
        return { value: key, size: half };
      });
    await load("a");
    await load("b");
    await load("a");
    await load("c");
    expect(runs).toBe(3);
    await load("a");
    expect(runs).toBe(3);
    await load("b");
    expect(runs).toBe(4);
  });

  it("evicts metadata-only entries even when they use no encoded bytes", async () => {
    const cache = new PreparedMediaCache<string>();
    const metadata = async (): Promise<{ value: string; size: number }> => ({
      value: "over limit",
      size: 0,
    });
    for (let index = 0; index <= 512; index += 1) {
      await cache.get(`video-${String(index)}`, metadata);
    }
    const reload = async (): Promise<{ value: string; size: number }> => ({
      value: "reloaded",
      size: 0,
    });
    expect(await cache.get("video-512", reload)).toBe("over limit");
    expect(await cache.get("video-0", reload)).toBe("reloaded");
  });

  it("keys by content and type", () => {
    const bytes = Buffer.from("x");
    expect(mediaContentKey(bytes, "image/png")).toBe(
      mediaContentKey(Buffer.from("x"), "image/png"),
    );
    expect(mediaContentKey(bytes, "image/png")).not.toBe(
      mediaContentKey(bytes, "image/webp"),
    );
    expect(mediaContentKey(bytes, "image/png")).not.toBe(
      mediaContentKey(Buffer.from("y"), "image/png"),
    );
  });
});
