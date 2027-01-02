import { describe, expect, it } from "bun:test";

import {
  recordRequestReceipt,
  type RequestReceiptOutcome,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import {
  browserResponseBodyReceiptEvidence,
  edgeIncompleteResponseEvidence,
  resourceResponseReceiptEvidence,
} from "./edge-incomplete-response";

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

describe("browser response body receipt", () => {
  it("uses the edge ID from the failed body read to report the renderer outcome", async () => {
    const store = memoryStore();
    await recordRequestReceipt(
      ID,
      {
        outcome: "upstream-response-interrupted",
        receivedBytes: null,
        contentLength: null,
        elapsedMs: 29_800,
        at: Date.now(),
        responseStatus: 200,
        responseBytes: 512,
      },
      store,
    );
    expect(
      await browserResponseBodyReceiptEvidence(
        [{ phase: "body", status: 200, edgeRequestId: ID }],
        store,
      ),
    ).toMatchObject({
      edgeRequestId: ID,
      appReceipt: "found",
      appResponseOutcome: "upstream-response-interrupted",
      appResponseStatus: 200,
      appResponseBytes: 512,
    });
  });

  it("requires a body read and a valid ingress ID", async () => {
    expect(
      await browserResponseBodyReceiptEvidence([
        { phase: "fetch", edgeRequestId: ID },
        { phase: "body", edgeRequestId: "invalid" },
      ]),
    ).toBeNull();
  });
});

describe("edge incomplete-response verdict", () => {
  it("is null when the report names no request id", async () => {
    expect(await edgeIncompleteResponseEvidence([{ occurrences: 1 }])).toBeNull();
  });

  it("says no receipt was recorded when no app node saw the cancel", async () => {
    expect(await edgeIncompleteResponseEvidence(report, memoryStore())).toEqual({
      appReceipt: "none-recorded",
    });
  });

  it("keeps a completed renderer response as evidence of only the app hop", async () => {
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
    expect(await edgeIncompleteResponseEvidence(report, store)).toEqual({
      appReceipt: "found",
      appResponseOutcome: "client-left-during-response",
      appCompleted: true,
      appResponseStatus: 200,
      appResponseBytes: 4096,
      appTtfbMs: 40,
      appElapsedMs: 80,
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
    expect(await edgeIncompleteResponseEvidence(report, store)).toEqual({
      appReceipt: "found",
      appResponseOutcome: "client-left-during-response",
      appCompleted: false,
      appResponseStatus: 200,
      appResponseBytes: 512,
      appTtfbMs: 2900,
      appElapsedMs: 3100,
    });
  });

  it.each(["client-left-during-response", "upstream-response-interrupted"] satisfies readonly RequestReceiptOutcome[])(
    "stores %s even when response completion is unknown",
    async (outcome) => {
      const store = memoryStore();
      await recordRequestReceipt(
        ID,
        {
          outcome,
          receivedBytes: null,
          contentLength: null,
          elapsedMs: 250,
          at: Date.now(),
          responseStatus: 206,
        },
        store,
      );
      expect(await edgeIncompleteResponseEvidence(report, store)).toMatchObject({
        appReceipt: "found",
        appResponseOutcome: outcome,
        appCompleted: null,
        appResponseStatus: 206,
      });
    },
  );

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
    expect(await edgeIncompleteResponseEvidence(report, store)).toEqual({
      appReceipt: "none-recorded",
    });
  });
});

describe("image response receipt", () => {
  const image = { source: "window.error.resource", tag: "img" };
  const failedTransferAtRecheck = {
    edgeRequestId: ID,
    resourceTimingInitiator: "img",
    resourceTimingCandidateCount: 1,
  };

  it("joins an attachment lookup refusal to the exact failed media response", async () => {
    const store = memoryStore();
    await recordRequestReceipt(
      ID,
      {
        outcome: "attachment-lookup-refused",
        attachmentLookupDenial: "attachment-thread-deleted",
        receivedBytes: null,
        contentLength: null,
        elapsedMs: 42,
        at: Date.now(),
      },
      store,
      "attachment-lookup",
    );
    const tags: ("img" | "video")[] = ["img", "video"];
    for (const tag of tags) {
      const report = {
        ...image,
        tag,
        resourceLoadContext: {
          failedTransferAtRecheck: {
            ...failedTransferAtRecheck,
            resourceTimingInitiator: tag,
            responseStatus: 404,
          },
        },
      };
      expect(await resourceResponseReceiptEvidence([report], tag, store))
        .toMatchObject({
          edgeRequestId: ID,
          attachmentLookupDenial: "attachment-thread-deleted",
        });
      expect(await resourceResponseReceiptEvidence([{
        ...report,
        resourceLoadContext: {
          failedTransferAtRecheck: {
            ...report.resourceLoadContext.failedTransferAtRecheck,
            responseStatus: 200,
          },
        },
      }], tag, store)).not.toHaveProperty("attachmentLookupDenial");
    }
  });

  it("reads the refusal when the browser reports no status", async () => {
    const store = memoryStore();
    await recordRequestReceipt(
      ID,
      {
        outcome: "attachment-lookup-refused",
        attachmentLookupDenial: "attachment-thread-deleted",
        receivedBytes: null,
        contentLength: null,
        elapsedMs: 42,
        at: Date.now(),
      },
      store,
      "attachment-lookup",
    );
    expect(
      await resourceResponseReceiptEvidence(
        [
          {
            ...image,
            resourceLoadContext: {
              failedTransferAtRecheck: {
                ...failedTransferAtRecheck,
                responseStatus: null,
              },
            },
          },
        ],
        "img",
        store,
      ),
    ).toMatchObject({ attachmentLookupDenial: "attachment-thread-deleted" });
  });

  it("uses the failure-window timing when the edge ID arrived after the image error", async () => {
    const store = memoryStore();
    await recordRequestReceipt(ID, {
      outcome: "upstream-response-interrupted",
      receivedBytes: null,
      contentLength: null,
      responseStatus: 200,
      responseBytes: 792,
      elapsedMs: 42,
      at: Date.now(),
    }, store);
    expect(await resourceResponseReceiptEvidence([{
      ...image,
      resourceLoadContext: { failedTransferAtRecheck },
    }], "img", store)).toMatchObject({
      edgeRequestId: ID,
      appReceipt: "found",
      appResponseBytes: 792,
    });
  });

  it("drops the original association if a second transfer appears in the recheck", async () => {
    expect(
      await resourceResponseReceiptEvidence(
        [{
          ...image,
          ...failedTransferAtRecheck,
          resourceTimingAgeMs: 20,
          resourceLoadContext: {
            failedTransferAtRecheck: { resourceTimingCandidateCount: 2 },
          },
        }],
        "img",
        memoryStore(),
      ),
    ).toBeNull();
  });

  it("does not use a conflicting or unrelated transfer", async () => {
    const store = memoryStore();
    expect(await resourceResponseReceiptEvidence([{
      ...image,
      edgeRequestId: "77777777-7777-4777-8777-777777777777",
      resourceTimingInitiator: "img",
      resourceTimingCandidateCount: 1,
      resourceTimingAgeMs: 20,
      resourceLoadContext: { failedTransferAtRecheck },
    }], "img", store)).toBeNull();
    expect(await resourceResponseReceiptEvidence([{
      ...image,
      resourceLoadContext: {
        failedTransferAtRecheck: { ...failedTransferAtRecheck, resourceTimingInitiator: "fetch" },
      },
    }], "img", store)).toBeNull();
  });

  it("joins an older page's distinct retry without treating a preload as that retry", async () => {
    const retryId = "77777777-7777-4777-8777-777777777777";
    const store = memoryStore();
    await recordRequestReceipt(retryId, {
      outcome: "upstream-response-interrupted",
      receivedBytes: null,
      contentLength: null,
      responseStatus: 200,
      responseBytes: 96,
      elapsedMs: 42,
      at: Date.now(),
    }, store);
    const report = (resourceTimingInitiator: string, originalAmbiguous = false) => [{
      ...image,
      resourceLoadContext: JSON.stringify({
        failedTransferAtRecheck: originalAmbiguous
          ? { ...failedTransferAtRecheck, resourceTimingCandidateCount: 2 }
          : failedTransferAtRecheck,
        imageRetry: {
          transfer: {
            ...failedTransferAtRecheck,
            edgeRequestId: retryId,
            resourceTimingInitiator,
          },
        },
      }),
    }];
    expect(await resourceResponseReceiptEvidence(report("img"), "img", store)).toMatchObject({
      edgeRequestId: ID,
      appReceipt: "none-recorded",
      retryResponseReceipt: { edgeRequestId: retryId, appResponseBytes: 96 },
    });
    expect(await resourceResponseReceiptEvidence(report("link"), "img", store)).toMatchObject({
      edgeRequestId: ID,
    });
    expect(await resourceResponseReceiptEvidence(report("link"), "img", store)).not.toHaveProperty("retryResponseReceipt");
    expect(await resourceResponseReceiptEvidence(report("img", true), "img", store)).toEqual({
      retryResponseReceipt: expect.objectContaining({ edgeRequestId: retryId, appResponseBytes: 96 }),
    });
  });
});

it("joins only the script transfer receipt for a script element", async () => {
  const script = { source: "window.error.resource", tag: "script" };
  const store = memoryStore();
  await recordRequestReceipt(ID, {
    outcome: "upstream-response-interrupted",
    receivedBytes: null,
    contentLength: null,
    responseStatus: 200,
    responseBytes: 96,
    elapsedMs: 42,
    at: Date.now(),
  }, store);
  const report = (resourceTimingInitiator: string) => [{
    ...script,
    resourceLoadContext: {
      failedTransferAtRecheck: {
        edgeRequestId: ID,
        resourceTimingInitiator,
        resourceTimingCandidateCount: 1,
      },
    },
  }];
  expect(await resourceResponseReceiptEvidence(report("script"), "script", store)).toMatchObject({
    edgeRequestId: ID,
    appResponseBytes: 96,
  });
  expect(await resourceResponseReceiptEvidence(report("fetch"), "script", store)).toBeNull();
});
