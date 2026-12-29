/**
 * The AI/ML API end-user block is shared across HA nodes (prod
 * YAsJZxK6li3wvahr: the node that had not seen the 403 sent one more doomed
 * request).
 */

import { describe, expect, it } from "bun:test";

import {
  createEndUserBlockStore,
  type EndUserBlockKv,
} from "./aimlapi-end-user-block";

function fakeRedis(): EndUserBlockKv & {
  ttls: Map<string, number>;
  down: boolean;
} {
  const values = new Map<string, string>();
  const ttls = new Map<string, number>();
  const fake = {
    ttls,
    down: false,
    get: (key: string): Promise<string | null> =>
      fake.down
        ? Promise.reject(new Error("redis down"))
        : Promise.resolve(values.get(key) ?? null),
    setWithTtl: (key: string, value: string, ttlMs: number): Promise<void> => {
      if (fake.down) {
        return Promise.reject(new Error("redis down"));
      }
      values.set(key, value);
      ttls.set(key, ttlMs);
      return Promise.resolve();
    },
    setIfAbsent: (key: string, value: string): Promise<boolean> => {
      if (fake.down) {
        return Promise.reject(new Error("redis down"));
      }
      if (values.has(key)) {
        return Promise.resolve(false);
      }
      values.set(key, value);
      return Promise.resolve(true);
    },
    delete: (key: string): Promise<void> => {
      values.delete(key);
      return Promise.resolve();
    },
  };
  return fake;
}

const now = Date.parse("2026-12-15T10:53:19Z");
const until = Date.parse("2026-12-15T16:48:35Z");

describe("AI/ML API end-user block store", () => {
  it("a block recorded on one node short-circuits the other node", async () => {
    const redis = fakeRedis();
    const nodeA = createEndUserBlockStore(() => redis);
    const nodeB = createEndUserBlockStore(() => redis);

    expect(await nodeB.blockedUntil("hashed-user", now)).toBeUndefined();
    await nodeA.record("hashed-user", until, now);

    expect(await nodeB.blockedUntil("hashed-user", now + 1000)).toBe(until);
    expect(await nodeB.blockedUntil("other-user", now + 1000)).toBeUndefined();
    // The Redis key expires exactly at the provider's until-time.
    expect(redis.ttls.get("aimlapi:end-user-block:hashed-user")).toBe(
      until - now,
    );
  });

  it("a lapsed block no longer refuses", async () => {
    const redis = fakeRedis();
    const store = createEndUserBlockStore(() => redis);
    await store.record("hashed-user", until, now);
    expect(await store.blockedUntil("hashed-user", until + 1)).toBeUndefined();
  });

  it("ignores an until-time already in the past", async () => {
    const redis = fakeRedis();
    const store = createEndUserBlockStore(() => redis);
    await store.record("hashed-user", now - 1, now);
    expect(redis.ttls.size).toBe(0);
    expect(await store.blockedUntil("hashed-user", now)).toBeUndefined();
  });

  it("keeps the process-local block while Redis is unreachable or absent", async () => {
    const redis = fakeRedis();
    redis.down = true;
    const store = createEndUserBlockStore(() => redis);
    await store.record("hashed-user", until, now);
    expect(await store.blockedUntil("hashed-user", now + 1000)).toBe(until);

    const noRedis = createEndUserBlockStore(() => undefined);
    await noRedis.record("hashed-user", until, now);
    expect(await noRedis.blockedUntil("hashed-user", now + 1000)).toBe(until);
  });
});
