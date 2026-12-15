import { beforeEach, describe, expect, test } from "bun:test";

import {
  readRequestReceipt,
  recordRequestReceipt,
  resetRequestReceiptsForTest,
  type RequestReceiptStore,
} from "./request-receipts";

const ID = "9f6b5a32-3637-4d51-ba3f-2c63c2a9496b";

function memoryStore(): RequestReceiptStore {
  const map = new Map<string, string>();
  return {
    put: async (key, value) => {
      map.set(key, value);
    },
    get: async (key) => map.get(key) ?? null,
  };
}

describe("request receipts", () => {
  beforeEach(() => resetRequestReceiptsForTest());

  test("round-trips an upload cut mid-body", async () => {
    const store = memoryStore();
    await recordRequestReceipt(
      ID,
      {
        outcome: "client-left-during-upload",
        receivedBytes: 17_390_250,
        contentLength: 17_681_374,
        elapsedMs: 20_774,
        at: 1,
      },
      store,
    );
    expect(await readRequestReceipt(ID, store)).toEqual({
      outcome: "client-left-during-upload",
      receivedBytes: 17_390_250,
      contentLength: 17_681_374,
      elapsedMs: 20_774,
      at: 1,
      appCompleted: null,
      responseStatus: null,
      responseBytes: null,
      ttfbMs: null,
    });
  });

  test("returns null without a receipt, for bad ids and for foreign values", async () => {
    const store = memoryStore();
    expect(await readRequestReceipt(ID, store)).toBeNull();
    await recordRequestReceipt(
      "not-an-id",
      {
        outcome: "client-left-before-response",
        receivedBytes: null,
        contentLength: null,
        elapsedMs: 1,
        at: 1,
      },
      store,
    );
    expect(await readRequestReceipt("not-an-id", store)).toBeNull();
    await store.put(ID, '{"outcome":"other","elapsedMs":1,"at":1}', 1000);
    expect(await readRequestReceipt(ID, store)).toBeNull();
    await store.put(ID, "{broken", 1000);
    expect(await readRequestReceipt(ID, store)).toBeNull();
  });

  test("the default store keeps receipts in this process without Redis", async () => {
    await recordRequestReceipt(ID, {
      outcome: "client-left-before-response",
      receivedBytes: 10,
      contentLength: 10,
      elapsedMs: 598,
      at: Date.now(),
    });
    expect((await readRequestReceipt(ID))?.outcome).toBe(
      "client-left-before-response",
    );
  });
});
