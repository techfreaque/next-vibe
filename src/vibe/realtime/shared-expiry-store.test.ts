/**
 * Shared expiry keys survive the process that learned them (prod
 * mW-EEw416SCSk-3U: a direct-first host learned in memory was forgotten at
 * every deploy; prod YAsJZxK6li3wvahr: one node's AI/ML API block).
 */

import { describe, expect, it } from "bun:test";

import {
  createSharedExpiryStore,
  type SharedExpiryKv,
} from "./shared-expiry-store";

function fakeRedis(): SharedExpiryKv & { down: boolean } {
  const values = new Map<string, string>();
  const fake = {
    down: false,
    get: (key: string): Promise<string | null> =>
      fake.down
        ? Promise.reject(new Error("redis down"))
        : Promise.resolve(values.get(key) ?? null),
    setWithTtl: (key: string, value: string): Promise<void> => {
      if (fake.down) {
        return Promise.reject(new Error("redis down"));
      }
      values.set(key, value);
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

const now = Date.parse("2026-12-19T12:06:19Z");
const day = 24 * 60 * 60 * 1000;

describe("shared expiry store", () => {
  it("a key learned before a deploy is known to the next process and the other node", async () => {
    const redis = fakeRedis();
    const before = createSharedExpiryStore("t:", () => redis);
    await before.record("docs.stripe.com", now + day, now);
    const afterDeploy = createSharedExpiryStore("t:", () => redis);
    expect(await afterDeploy.until("docs.stripe.com", now + 1000)).toBe(
      now + day,
    );
    expect(await afterDeploy.until("other.example", now)).toBeUndefined();
  });

  it("forget removes the key on every node", async () => {
    const redis = fakeRedis();
    const nodeA = createSharedExpiryStore("t:", () => redis);
    const nodeB = createSharedExpiryStore("t:", () => redis);
    await nodeA.record("host", now + day, now);
    await nodeB.forget("host");
    const fresh = createSharedExpiryStore("t:", () => redis);
    expect(await fresh.until("host", now)).toBeUndefined();
  });

  it("expires and ignores past times", async () => {
    const redis = fakeRedis();
    const store = createSharedExpiryStore("t:", () => redis);
    await store.record("past", now - 1, now);
    expect(await store.until("past", now)).toBeUndefined();
    await store.record("host", now + day, now);
    expect(await store.until("host", now + day + 1)).toBeUndefined();
  });

  it("keeps the process copy without Redis or while it is down", async () => {
    const redis = fakeRedis();
    redis.down = true;
    const store = createSharedExpiryStore("t:", () => redis);
    await store.record("host", now + day, now);
    expect(await store.until("host", now)).toBe(now + day);
    const noRedis = createSharedExpiryStore("t:", () => undefined);
    await noRedis.record("host", now + day, now);
    expect(await noRedis.until("host", now)).toBe(now + day);
  });

  it("claim succeeds once across nodes and falls back to the process", async () => {
    const redis = fakeRedis();
    const nodeA = createSharedExpiryStore("c:", () => redis);
    const nodeB = createSharedExpiryStore("c:", () => redis);
    expect(await nodeA.claim("send", now + 1000, now)).toBe(true);
    expect(await nodeB.claim("send", now + 1000, now)).toBe(false);
    redis.down = true;
    const local = createSharedExpiryStore("c:", () => redis);
    expect(await local.claim("other", now + 1000, now)).toBe(true);
    expect(await local.claim("other", now + 1000, now + 1)).toBe(false);
    expect(await local.claim("other", now + 3000, now + 1001)).toBe(true);
  });
});
