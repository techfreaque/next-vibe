import { describe, expect, it } from "bun:test";

import type { SharedExpiryKv } from "../../realtime/shared-expiry-store";
import { createIncomingCallClaims } from "./incoming-call-claims";

/** One Redis shared by both "nodes" (SET NX with TTL semantics). */
function fakeRedis(): SharedExpiryKv {
  const rows = new Map<string, { value: string; until: number }>();
  const live = (key: string): string | null => {
    const row = rows.get(key);
    if (!row || row.until <= Date.now()) {
      rows.delete(key);
      return null;
    }
    return row.value;
  };
  return {
    get: async (key) => live(key),
    setWithTtl: async (key, value, ttlMs) => {
      rows.set(key, { value, until: Date.now() + ttlMs });
    },
    setIfAbsent: async (key, value, ttlMs) => {
      if (live(key) !== null) {
        return false;
      }
      rows.set(key, { value, until: Date.now() + ttlMs });
      return true;
    },
    delete: async (key) => {
      rows.delete(key);
    },
  };
}

describe("incoming peer call claims", () => {
  it("runs a call redelivered to the other node once", async () => {
    const redis = fakeRedis();
    const nodeA = createIncomingCallClaims(() => redis, {
      keepSettled: () => true,
    });
    const nodeB = createIncomingCallClaims(() => redis, {
      keepSettled: () => true,
    });
    const userId = crypto.randomUUID();
    const callId = "call-1";

    const [a, b] = await Promise.all([
      nodeA.claim(userId, callId),
      nodeB.claim(userId, callId),
    ]);
    expect([a, b].filter(Boolean)).toHaveLength(1);

    // Finished on one node: a late redelivery on the other is still skipped.
    await (a ? nodeA : nodeB).settle(userId, callId);
    expect(await nodeB.claim(userId, callId)).toBe(false);
    expect(await nodeA.claim(userId, callId)).toBe(false);
  });

  it("keeps accounts apart and frees a call that never ran", async () => {
    const redis = fakeRedis();
    const nodeA = createIncomingCallClaims(() => redis, {
      keepSettled: () => true,
    });
    const nodeB = createIncomingCallClaims(() => redis, {
      keepSettled: () => true,
    });
    expect(await nodeA.claim("user-a", "call-2")).toBe(true);
    expect(await nodeB.claim("user-b", "call-2")).toBe(true);

    await nodeA.release("user-a", "call-2");
    expect(await nodeB.claim("user-a", "call-2")).toBe(true);
  });

  it("drops settled fixture ids so a test rerun runs again", async () => {
    const redis = fakeRedis();
    const node = createIncomingCallClaims(() => redis, {
      keepSettled: () => false,
    });
    expect(await node.claim("user-a", "fixture-call")).toBe(true);
    await node.settle("user-a", "fixture-call");
    expect(await node.claim("user-a", "fixture-call")).toBe(true);
  });

  it("guards one process when the instance runs without Redis", async () => {
    const node = createIncomingCallClaims(() => undefined, {
      keepSettled: () => true,
    });
    expect(await node.claim("user-a", "call-3")).toBe(true);
    expect(await node.claim("user-a", "call-3")).toBe(false);
  });
});
