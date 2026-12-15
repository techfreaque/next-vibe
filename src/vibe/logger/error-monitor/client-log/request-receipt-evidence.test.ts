import { describe, expect, test } from "bun:test";

import type { RequestReceiptStore } from "../../../realtime/server/request-receipts";
import { edgeUploadReceipt, requestReceiptEvidence } from "./request-receipt-evidence";

const ID = "9f6b5a32-3637-4d51-ba3f-2c63c2a9496b";

function storeWith(entries: Record<string, string>): RequestReceiptStore {
  return {
    put: async () => undefined,
    get: async (key) => entries[key] ?? null,
  };
}

describe("requestReceiptEvidence", () => {
  test("says where the upload died", async () => {
    const evidence = await requestReceiptEvidence(
      [{ requestId: ID }],
      storeWith({
        [ID]: JSON.stringify({
          outcome: "client-left-during-upload",
          receivedBytes: 17_390_250,
          contentLength: 17_681_374,
          elapsedMs: 20_774,
          at: Date.now(),
        }),
      }),
    );
    expect(evidence?.["serverReceipt"]).toBe("found");
    expect(evidence?.["serverReceiptOutcome"]).toBe("client-left-during-upload");
    expect(evidence?.["serverReceiptReceivedBytes"]).toBe(17_390_250);
  });

  test("states absence and skips reports without a request id", async () => {
    expect(await requestReceiptEvidence([{ requestId: ID }], storeWith({}))).toEqual(
      { serverReceipt: "none-recorded" },
    );
    expect(await requestReceiptEvidence([{ other: 1 }], storeWith({}))).toBeNull();
  });
});

describe("edgeUploadReceipt", () => {
  const edgeReport = [
    {
      hostRuntimeReceipt: {
        edgeReceiptRequestId: ID,
        bytesRead: 17_390_250,
        contentLength: 17_681_374,
        elapsedMs: 20_775,
      },
    },
  ];

  test("stores the edge's record under the browser request id", async () => {
    const entries: Record<string, string> = {};
    const store: RequestReceiptStore = {
      put: async (key, value) => {
        entries[key] = value;
      },
      get: async (key) => entries[key] ?? null,
    };
    await edgeUploadReceipt(edgeReport, store);
    const evidence = await requestReceiptEvidence([{ requestId: ID }], store);
    expect(evidence?.["serverReceiptOutcome"]).toBe("edge-upload-cut");
    expect(evidence?.["serverReceiptReceivedBytes"]).toBe(17_390_250);
  });

  test("keeps an app receipt and ignores malformed reports", async () => {
    const entries: Record<string, string> = {
      [ID]: JSON.stringify({
        outcome: "client-left-during-upload",
        receivedBytes: 1,
        contentLength: 2,
        elapsedMs: 3,
        at: 4,
      }),
    };
    const store: RequestReceiptStore = {
      put: async (key, value) => {
        entries[key] = value;
      },
      get: async (key) => entries[key] ?? null,
    };
    await edgeUploadReceipt(edgeReport, store);
    expect(JSON.parse(entries[ID] ?? "{}").outcome).toBe(
      "client-left-during-upload",
    );
    const empty: Record<string, string> = {};
    const emptyStore: RequestReceiptStore = {
      put: async (key, value) => {
        empty[key] = value;
      },
      get: async (key) => empty[key] ?? null,
    };
    await edgeUploadReceipt(
      [{ hostRuntimeReceipt: { edgeReceiptRequestId: "nope", elapsedMs: 1 } }],
      emptyStore,
    );
    expect(Object.keys(empty)).toEqual([]);
  });
});
