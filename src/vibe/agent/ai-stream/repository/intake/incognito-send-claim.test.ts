import { beforeEach, describe, expect, it } from "bun:test";

import { DefaultFolderId } from "../../../../core/execution-context";
import {
  isDuplicateIncognitoSend,
  resetIncognitoSendClaimsForTest,
  type SendClaimStore,
} from "./incognito-send-claim";

const send = {
  operation: "send",
  rootFolderId: DefaultFolderId.INCOGNITO,
  threadId: "t1",
  userMessageId: "m1",
};

/** One Redis shared by every node: SET NX semantics with expiry. */
function sharedRedis(clock: { now: number }): SendClaimStore {
  const keys = new Map<string, number>();
  return {
    async claim(key, ttlMs) {
      const expiresAt = keys.get(key);
      if (expiresAt !== undefined && expiresAt > clock.now) {
        return false;
      }
      keys.set(key, clock.now + ttlMs);
      return true;
    },
  };
}

describe("isDuplicateIncognitoSend", () => {
  beforeEach(resetIncognitoSendClaimsForTest);

  it("accepts the first copy and flags the second", async () => {
    const store = sharedRedis({ now: 0 });
    expect(await isDuplicateIncognitoSend(send, "u1", store)).toBe(false);
    expect(await isDuplicateIncognitoSend(send, "u1", store)).toBe(true);
  });

  it("flags a copy that lands on the other node", async () => {
    const redis = sharedRedis({ now: 0 });
    // Two nodes, each with its own handle onto the same Redis.
    const nodeA: SendClaimStore = { claim: (k, t) => redis.claim(k, t) };
    const nodeB: SendClaimStore = { claim: (k, t) => redis.claim(k, t) };
    expect(await isDuplicateIncognitoSend(send, "u1", nodeA)).toBe(false);
    expect(await isDuplicateIncognitoSend(send, "u1", nodeB)).toBe(true);
  });

  it("claims regenerated and edited messages, never an approval or AI answer", async () => {
    const store = sharedRedis({ now: 0 });
    for (const operation of ["retry", "edit"]) {
      const data = { ...send, operation, userMessageId: operation };
      expect(await isDuplicateIncognitoSend(data, "u1", store)).toBe(false);
      expect(await isDuplicateIncognitoSend(data, "u1", store)).toBe(true);
    }
    const answer = { ...send, operation: "answer-as-ai" };
    expect(await isDuplicateIncognitoSend(answer, "u1", store)).toBe(false);
    expect(await isDuplicateIncognitoSend(answer, "u1", store)).toBe(false);
  });

  it("keeps owners and messages apart", async () => {
    const store = sharedRedis({ now: 0 });
    expect(await isDuplicateIncognitoSend(send, "u1", store)).toBe(false);
    expect(await isDuplicateIncognitoSend(send, "u2", store)).toBe(false);
    expect(
      await isDuplicateIncognitoSend(
        { ...send, userMessageId: "m2" },
        "u1",
        store,
      ),
    ).toBe(false);
  });

  it("forgets a claim after the window", async () => {
    const clock = { now: 0 };
    const store = sharedRedis(clock);
    expect(await isDuplicateIncognitoSend(send, "u1", store)).toBe(false);
    clock.now = 11 * 60 * 1000;
    expect(await isDuplicateIncognitoSend(send, "u1", store)).toBe(false);
  });

  it("ignores stored-folder sends", async () => {
    const store = sharedRedis({ now: 0 });
    const stored = { ...send, rootFolderId: DefaultFolderId.PRIVATE };
    expect(await isDuplicateIncognitoSend(stored, "u1", store)).toBe(false);
    expect(await isDuplicateIncognitoSend(stored, "u1", store)).toBe(false);
  });

  it("falls back to this process without Redis", async () => {
    expect(await isDuplicateIncognitoSend(send, "u1")).toBe(false);
    expect(await isDuplicateIncognitoSend(send, "u1")).toBe(true);
  });
});
