import { describe, expect, test } from "bun:test";

import type { RequestReceiptStore } from "../../../realtime/server/request-receipts";
import {
  edgeUploadReceipt,
  requestReceiptEvidence,
  websocketReceiptEvidence,
} from "./request-receipt-evidence";

const ID = "9f6b5a32-3637-4d51-ba3f-2c63c2a9496b";
const RETRY_ID = "c36802d0-4807-43b4-9a19-8b48b99ee01f";
const INGRESS_ID = "bce30e4c-c54c-4229-9db5-0156d50a0e91";

function storeWith(entries: Record<string, string>): RequestReceiptStore {
  return {
    put: async () => undefined,
    get: async (key) => entries[key] ?? null,
  };
}

describe("requestReceiptEvidence", () => {
  test("joins an opaque redirect to its renderer status without retaining the location", async () => {
    const evidence = await requestReceiptEvidence(
      [{ requestId: ID, responseType: "opaqueredirect" }],
      storeWith({
        [`upstream-api-redirect:${ID}`]: JSON.stringify({
          outcome: "upstream-api-redirect",
          elapsedMs: 42,
          at: Date.now(),
          responseStatus: 307,
          redirectTarget: "same-origin-other",
          ingressRequestId: INGRESS_ID,
        }),
      }),
    );
    expect(evidence?.["upstreamRedirect"]).toEqual({
      status: 307,
      target: "same-origin-other",
      ingressRequestId: INGRESS_ID,
    });
  });

  test("keeps a completed handler separate from delivery and from a retry", async () => {
    const handler = {
      outcome: "api-handler-returned",
      handlerStage: "endpoint",
      handlerClientDisconnected: false,
      responseStatus: 200,
      elapsedMs: 42,
      at: Date.now(),
    };
    const store = storeWith({ [`handler:${RETRY_ID}`]: JSON.stringify(handler) });
    const evidence = await requestReceiptEvidence(
      [{
        requestId: ID,
        retryRequestId: RETRY_ID,
        endpoint: "vibe/agent/ai-stream/resume/GET",
      }],
      store,
    );
    expect(evidence).not.toHaveProperty("handlerReceiptStatus");
    expect(evidence?.["retryServerReceipt"]).toMatchObject({
      serverReceipt: "none-recorded",
      handlerReceiptStage: "endpoint",
      handlerReceiptStatus: 200,
      handlerReceiptClientDisconnected: false,
      handlerReceiptElapsedMs: 42,
      handlerReceiptAt: handler.at,
    });
  });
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
          upload: {
            failure: "stream-error",
            firstChunkAfterMs: 5,
            lastChunkBeforeFailureMs: 10,
          },
        }),
      }),
    );
    expect(evidence?.["serverReceipt"]).toBe("found");
    expect(evidence?.["serverReceiptOutcome"]).toBe("client-left-during-upload");
    expect(evidence?.["serverReceiptReceivedBytes"]).toBe(17_390_250);
    expect(evidence?.["serverReceiptUpload"]).toEqual({
      failure: "stream-error",
      firstChunkAfterMs: 5,
      lastChunkBeforeFailureMs: 10,
    });
  });

  test("joins a response copy by its edge ID when the browser request has no upload receipt", async () => {
    const evidence = await requestReceiptEvidence(
      [{ requestId: ID, retryRequestId: RETRY_ID, retryEdgeRequestId: INGRESS_ID }],
      storeWith({
        [INGRESS_ID]: JSON.stringify({
          outcome: "upstream-response-interrupted",
          elapsedMs: 200,
          responseStatus: 200,
          responseBytes: 512,
          at: Date.now(),
        }),
      }),
    );
    expect(evidence?.["responseServerReceipt"]).toBeUndefined();
    expect(evidence?.["retryServerReceipt"]).toMatchObject({
      serverReceipt: "none-recorded",
      responseServerReceipt: {
        edgeRequestId: INGRESS_ID,
        appReceipt: "found",
        appResponseStatus: 200,
        appResponseBytes: 512,
      },
    });
  });

  test("states absence and skips reports without a request id", async () => {
    expect(await requestReceiptEvidence([{ requestId: ID }], storeWith({}))).toEqual(
      { serverReceipt: "none-recorded" },
    );
    expect(await requestReceiptEvidence([{ other: 1 }], storeWith({}))).toBeNull();
  });

  test("finds the response receipt when only the app saw the ingress ID", async () => {
    const evidence = await requestReceiptEvidence(
      [{ requestId: ID, retryRequestId: RETRY_ID }],
      storeWith({
        [ID]: JSON.stringify({
          outcome: "client-left-before-response",
          ingressRequestId: INGRESS_ID,
          receivedBytes: 2628,
          elapsedMs: 200,
          at: Date.now(),
        }),
        [INGRESS_ID]: JSON.stringify({
          outcome: "client-left-during-response",
          responseStatus: 200,
          responseBytes: 512,
          elapsedMs: 250,
          at: Date.now(),
        }),
      }),
    );
    expect(evidence).toMatchObject({
      serverReceiptOutcome: "client-left-before-response",
      responseServerReceipt: {
        edgeRequestId: INGRESS_ID,
        appReceipt: "found",
        appResponseStatus: 200,
        appResponseBytes: 512,
      },
      retryServerReceipt: { serverReceipt: "none-recorded" },
    });
  });

  test("finds the initiating request receipt on a terminal retry report", async () => {
    const evidence = await requestReceiptEvidence(
      [{ requestId: RETRY_ID, retryOfRequestId: ID }],
      storeWith({
        [ID]: JSON.stringify({
          outcome: "client-left-before-response",
          ingressRequestId: INGRESS_ID,
          elapsedMs: 200,
          at: Date.now(),
        }),
        [INGRESS_ID]: JSON.stringify({
          outcome: "upstream-response-interrupted",
          responseStatus: 200,
          responseBytes: 512,
          elapsedMs: 250,
          at: Date.now(),
        }),
      }),
    );
    expect(evidence).toMatchObject({
      serverReceipt: "none-recorded",
      priorAttemptServerReceipt: {
        serverReceiptRequestId: ID,
        serverReceiptOutcome: "client-left-before-response",
        responseServerReceipt: {
          edgeRequestId: INGRESS_ID,
          appResponseBytes: 512,
        },
      },
    });
  });

  test("uses the proxy's exact ingress binding when the browser names another response", async () => {
    const response = {
      outcome: "upstream-response-interrupted",
      elapsedMs: 200,
      at: Date.now(),
    };
    const evidence = await requestReceiptEvidence(
      [{ requestId: ID, edgeRequestId: RETRY_ID }],
      storeWith({
        [ID]: JSON.stringify({
          ...response,
          outcome: "client-left-before-response",
          ingressRequestId: INGRESS_ID,
        }),
        [INGRESS_ID]: JSON.stringify({ ...response, responseBytes: 512 }),
        [RETRY_ID]: JSON.stringify({ ...response, responseBytes: 1024 }),
      }),
    );
    expect(evidence).toMatchObject({
      responseIngressIdMismatch: true,
      responseServerReceipt: {
        edgeRequestId: INGRESS_ID,
        appResponseBytes: 512,
      },
      browserResponseServerReceipt: {
        edgeRequestId: RETRY_ID,
        appResponseBytes: 1024,
      },
    });
  });

  test.each([true, false])(
    "keeps the original and retry outcomes distinct (original recorded=%s)",
    async (originalRecorded) => {
      const evidence = await requestReceiptEvidence(
        [{ requestId: ID, retryRequestId: RETRY_ID }],
        storeWith({
          ...(originalRecorded
            ? {
                [ID]: JSON.stringify({
                  outcome: "client-left-before-response",
                  elapsedMs: 200,
                  at: Date.now(),
                }),
              }
            : {}),
          [RETRY_ID]: JSON.stringify({
            outcome: "client-left-during-response",
            elapsedMs: 100,
            at: Date.now(),
          }),
        }),
      );
      expect(evidence?.["serverReceipt"]).toBe(
        originalRecorded ? "found" : "none-recorded",
      );
      expect(evidence?.["serverReceiptRequestId"]).toBe(
        originalRecorded ? ID : undefined,
      );
      expect(evidence?.["retryServerReceipt"]).toMatchObject({
        serverReceipt: "found",
        serverReceiptRequestId: RETRY_ID,
        serverReceiptOutcome: "client-left-during-response",
        serverReceiptResponse: { status: null, bytes: null, ttfbMs: null, appCompleted: null },
      });
    },
  );
});

describe("websocketReceiptEvidence", () => {
  test("joins the request that failed beside a mute new connection", async () => {
    const evidence = await websocketReceiptEvidence(
      [{ reconnectRequestId: RETRY_ID, httpFailedAfterReopenRequestId: ID }],
      storeWith({
        [ID]: JSON.stringify({
          outcome: "client-left-before-response",
          elapsedMs: 13_000,
          at: Date.now(),
        }),
      }),
    );
    expect(evidence?.["httpFailedAfterReopenReceipt"]).toMatchObject({
      serverReceiptRequestId: ID,
      serverReceiptOutcome: "client-left-before-response",
    });
  });

  test("joins a repeated frame POST after the stream has already received a response", async () => {
    const evidence = await websocketReceiptEvidence(
      [{ streamSend: { latestRetryPostRequestId: RETRY_ID } }],
      storeWith({
        [RETRY_ID]: JSON.stringify({
          outcome: "event-stream-post-admitted",
          elapsedMs: 0,
          at: Date.now(),
        }),
      }),
    );
    expect(evidence?.["eventStreamFramePostReceipts"]).toEqual([
      {
        requestId: RETRY_ID,
        outcome: "event-stream-post-admitted",
        status: null,
        elapsedMs: 0,
        ingressRequestId: null,
      },
    ]);
  });

  const streamSend = { startupPostRequestIds: [ID, INGRESS_ID] };
  test.each([streamSend, JSON.stringify(streamSend)])(
    "joins the first frame POST and its renewal independently (%p)",
    async (sendEvidence) => {
    const evidence = await websocketReceiptEvidence(
      [{
        reconnectRequestId: RETRY_ID,
        streamSend: sendEvidence,
      }],
      storeWith({
        [ID]: JSON.stringify({
          outcome: "event-stream-post-returned",
          elapsedMs: 52,
          at: Date.now(),
          responseStatus: 204,
        }),
      }),
    );
    expect(evidence?.["eventStreamFramePostReceipts"]).toEqual([
      { requestId: ID, outcome: "event-stream-post-returned", status: 204, elapsedMs: 52, ingressRequestId: null },
      { requestId: INGRESS_ID, outcome: "none-recorded", status: null, elapsedMs: null, ingressRequestId: null },
    ]);
    },
  );

  test("keeps hub progress separate from upgrade admission on the replacement socket", async () => {
    const progress = {
      stage: "closed",
      elapsedMs: 5300,
      pingWrite: "sent",
      heartbeatWrite: "queued",
      lastInboundFrame: null,
      pongCount: 0,
      closeCode: 1006,
    };
    const store = storeWith({
      [`ws:${RETRY_ID}`]: JSON.stringify({
        outcome: "websocket-retry-upgraded",
        elapsedMs: 22,
        at: Date.now(),
      }),
      [`ws-progress:${RETRY_ID}`]: JSON.stringify(progress),
    });
    const evidence = await websocketReceiptEvidence(
      [{ reconnectRequestId: RETRY_ID }],
      store,
    );
    expect(evidence?.["websocketServerReceipts"]).toEqual([
      expect.objectContaining({
        serverReceiptRequestId: RETRY_ID,
        serverReceiptOutcome: "websocket-retry-upgraded",
        serverSocketProgress: progress,
      }),
    ]);
  });

  test("joins the competing WebSocket upgrade for an event-stream race failure", async () => {
    const store = storeWith({
      [ID]: JSON.stringify({
        outcome: "client-left-before-response",
        elapsedMs: 200,
        at: Date.now(),
      }),
      [`ws:${RETRY_ID}`]: JSON.stringify({
        outcome: "websocket-upgrade-aborted",
        elapsedMs: 205,
        at: Date.now(),
      }),
    });
    const evidence = await websocketReceiptEvidence(
      [{ requestId: ID, upgradeRequestId: RETRY_ID }],
      store,
    );
    expect(evidence?.["websocketServerReceipts"]).toEqual([
      { serverReceipt: "none-recorded", serverReceiptRequestId: ID },
      expect.objectContaining({
        serverReceiptRequestId: RETRY_ID,
        serverReceiptOutcome: "websocket-upgrade-aborted",
      }),
    ]);
    expect(evidence?.["failedHandshakeReceiptOutcome"]).toBe("none-recorded");
  });

  test("finds a reconnect attempt even when the previous socket ID is absent", async () => {
    const store = storeWith({
      [`ws:${RETRY_ID}`]: JSON.stringify({
        outcome: "websocket-upgrade-aborted",
        elapsedMs: 200,
        at: Date.now(),
      }),
    });
    const evidence = await websocketReceiptEvidence(
      [{ retryHandshakes: [{ requestId: RETRY_ID }] }],
      store,
    );
    expect(evidence?.["websocketServerReceipts"]).toEqual([
      expect.objectContaining({
        serverReceiptRequestId: RETRY_ID,
        serverReceiptOutcome: "websocket-upgrade-aborted",
      }),
    ]);
  });

  test("finds ingress evidence for an earlier failed handshake", async () => {
    const reads: string[] = [];
    const store: RequestReceiptStore = {
      put: async () => undefined,
      get: async (key) => {
        reads.push(key);
        return key === `ws:${RETRY_ID}`
          ? JSON.stringify({
              outcome: "websocket-auth-aborted",
              elapsedMs: 200,
              at: Date.now(),
            })
          : null;
      },
    };
    const evidence = await websocketReceiptEvidence(
      [{
        requestId: ID,
        lastFailedHandshakeRequestId: INGRESS_ID,
        firstFailedRetry: { requestId: RETRY_ID },
        retryHandshakes: [null, { requestId: RETRY_ID }, { requestId: "invalid" }],
      }],
      store,
    );
    expect(reads).toEqual(
      [ID, INGRESS_ID, RETRY_ID].flatMap((id) => [`ws:${id}`, `ws-progress:${id}`]),
    );
    expect(evidence?.["websocketServerReceipts"]).toContainEqual(
      expect.objectContaining({
        serverReceiptRequestId: RETRY_ID,
        serverReceiptOutcome: "websocket-auth-aborted",
      }),
    );
  });

  test("joins only matching upgrade IDs and separates them from HTTP", async () => {
    const store = storeWith({
      [ID]: JSON.stringify({
        outcome: "client-left-before-response",
        elapsedMs: 200,
        at: Date.now(),
      }),
      [`ws:${RETRY_ID}`]: JSON.stringify({
        outcome: "websocket-upgrade-refused",
        ingressRequestId: INGRESS_ID,
        elapsedMs: 500,
        at: Date.now(),
        responseStatus: 426,
      }),
    });
    const evidence = await websocketReceiptEvidence(
      [
        {
          requestId: ID,
          lastFailedHandshakeRequestId: RETRY_ID,
          pendingHandshakeRequestId: RETRY_ID,
        },
      ],
      store,
    );
    expect(evidence?.["websocketServerReceipts"]).toEqual([
      { serverReceipt: "none-recorded", serverReceiptRequestId: ID },
      expect.objectContaining({
        serverReceipt: "found",
        serverReceiptRequestId: RETRY_ID,
        serverReceiptIngressRequestId: INGRESS_ID,
        serverReceiptOutcome: "websocket-upgrade-refused",
        serverReceiptResponse: { status: 426, bytes: null, ttfbMs: null, appCompleted: null },
      }),
    ]);
    expect(evidence?.["pendingHandshakeReceiptOutcome"]).toBe(
      "websocket-upgrade-refused",
    );
  });

  test("recognizes when the pending retry handshake already upgraded on our server", async () => {
    const store = storeWith({
      [`ws:${RETRY_ID}`]: JSON.stringify({
        outcome: "websocket-retry-upgraded",
        ingressRequestId: INGRESS_ID,
        elapsedMs: 23,
        at: Date.now(),
      }),
    });
    const metadata = [
      {
        requestId: ID,
        pendingHandshakeRequestId: RETRY_ID,
      },
    ];
    const evidence = await websocketReceiptEvidence(metadata, store);
    expect(evidence?.["pendingHandshakeReceiptOutcome"]).toBe(
      "websocket-retry-upgraded",
    );
  });
});

describe("edgeUploadReceipt", () => {
  const edgeReport = [
    {
      hostRuntimeReceipt: {
        edgeReceiptRequestId: ID,
        edgeIngressRequestId: INGRESS_ID,
        bytesRead: 17_390_250,
        contentLength: 17_681_374,
        elapsedMs: 20_775,
      },
    },
  ];

  test("stores the edge's record under the browser request id", async () => {
    const entries: Record<string, string> = {
      [INGRESS_ID]: JSON.stringify({
        outcome: "upstream-response-interrupted",
        elapsedMs: 200,
        responseStatus: 200,
        at: Date.now(),
      }),
    };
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
    expect(evidence?.["serverReceiptIngressRequestId"]).toBe(INGRESS_ID);
    expect(evidence?.["responseServerReceipt"]).toMatchObject({
      edgeRequestId: INGRESS_ID,
      appResponseOutcome: "upstream-response-interrupted",
    });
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
    expect(await requestReceiptEvidence([{ requestId: ID }], store)).toMatchObject({
      serverReceiptOutcome: "client-left-during-upload",
      serverReceiptReceivedBytes: 1,
      edgeUploadReceipt: {
        serverReceiptOutcome: "edge-upload-cut",
        serverReceiptReceivedBytes: 17_390_250,
      },
    });
    const empty: Record<string, string> = {};
    const emptyStore: RequestReceiptStore = {
      put: async (key, value) => {
        empty[key] = value;
      },
      get: async (key) => empty[key] ?? null,
    };
    await edgeUploadReceipt(
      [
        { hostRuntimeReceipt: { edgeReceiptRequestId: "nope", elapsedMs: 1 } },
        {
          hostRuntimeReceipt: {
            edgeReceiptRequestId: ID,
            bytesRead: 1024,
            contentLength: 1024,
            elapsedMs: 250,
          },
        },
      ],
      emptyStore,
    );
    expect(Object.keys(empty)).toEqual([]);
  });
});
