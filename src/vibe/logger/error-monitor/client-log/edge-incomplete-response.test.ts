import { describe, expect, it } from "bun:test";

import {
  recordRequestReceipt,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import { edgeIncompleteResponseVerdict } from "./edge-incomplete-response";

function memoryStore(): RequestReceiptStore {
  const entries = new Map<string, string>();
  return {
    put: async (key, value) => {
      entries.set(key, value);
    },
    get: async (key) => entries.get(key) ?? null,
  };
}

const ID = "66666666-6666-4666-8666-666666666666";
const report = [{ hostRuntimeReceipt: { edgeRequestId: ID } }];

describe("edge incomplete-response verdict", () => {
  it("is null when the report names no request id", async () => {
    expect(await edgeIncompleteResponseVerdict([{ occurrences: 1 }])).toBeNull();
  });

  it("says no receipt was recorded when no app node saw the cancel", async () => {
    expect(await edgeIncompleteResponseVerdict(report, memoryStore())).toEqual({
      verdict: "no-receipt",
      evidence: { appReceipt: "none-recorded" },
    });
  });

  it("counts a response the renderer had finished as the client's departure", async () => {
    const store = memoryStore();
    await recordRequestReceipt(
      ID,
      {
        outcome: "client-left-during-response",
        receivedBytes: null,
        contentLength: null,
        elapsedMs: 80,
        at: Date.now(),
        appCompleted: true,
        responseStatus: 200,
        responseBytes: 4096,
        ttfbMs: 40,
      },
      store,
    );
    expect(await edgeIncompleteResponseVerdict(report, store)).toEqual({
      verdict: "app-completed",
    });
  });

  it("keeps a response the renderer had not finished, with status, bytes and TTFB", async () => {
    const store = memoryStore();
    await recordRequestReceipt(
      ID,
      {
        outcome: "client-left-during-response",
        receivedBytes: null,
        contentLength: null,
        elapsedMs: 3100,
        at: Date.now(),
        appCompleted: false,
        responseStatus: 200,
        responseBytes: 512,
        ttfbMs: 2900,
      },
      store,
    );
    expect(await edgeIncompleteResponseVerdict(report, store)).toEqual({
      verdict: "app-incomplete",
      evidence: {
        appReceipt: "found",
        appCompleted: false,
        appResponseStatus: 200,
        appResponseBytes: 512,
        appTtfbMs: 2900,
        appElapsedMs: 3100,
      },
    });
  });

  it("ignores a receipt of another outcome under the same id", async () => {
    const store = memoryStore();
    await recordRequestReceipt(
      ID,
      {
        outcome: "client-left-before-response",
        receivedBytes: null,
        contentLength: null,
        elapsedMs: 10,
        at: Date.now(),
      },
      store,
    );
    expect((await edgeIncompleteResponseVerdict(report, store))?.verdict).toBe(
      "no-receipt",
    );
  });
});
