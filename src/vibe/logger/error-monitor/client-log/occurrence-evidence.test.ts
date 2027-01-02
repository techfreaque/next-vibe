import { describe, expect, it } from "vitest";

import {
  OCCURRENCE_EVIDENCE_LOG_KEY,
  takeOccurrenceEvidence,
} from "../../db-persist";
import { clientOccurrenceEvidence } from "./occurrence-evidence";

const LOST_SEND = [
  { error: "Load failed", errorName: "TypeError" },
  {
    endpoint: "vibe/agent/ai-stream/stream/POST",
    durationMs: 12780,
    status: null,
    lostWriteSettledBy: "not-resendable",
    keepalive: false,
    fetchTimingCandidate: { transferSize: 1 },
  },
  {
    route: "/en-US/threads/private/:id",
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.3 Mobile/15E148 Safari/604.1",
  },
  { userId: "u-1", leadId: "l-1" },
];

describe("clientOccurrenceEvidence", () => {
  it("keeps what identifies the failure and no person", () => {
    const evidence = clientOccurrenceEvidence(LOST_SEND);
    expect(evidence).toEqual({
      route: "/en-US/threads/private/:id",
      endpoint: "vibe/agent/ai-stream/stream/POST",
      errorName: "TypeError",
      durationMs: 12780,
      keepalive: false,
      lostWriteSettledBy: "not-resendable",
      userAgent: "iPhone; CPU iPhone OS 18_7 like Mac OS X Safari/27.3",
    });
  });

  it("keeps why a player refused its file", () => {
    const player = {
      mediaErrorCode: 4,
      mediaErrorMessage: "DEMUXER_ERROR_NO_SUPPORTED_STREAMS",
      decodedBodySize: 0,
    };
    expect(clientOccurrenceEvidence([player])).toEqual(player);
  });

  it("names an embedded browser without its device string", () => {
    expect(
      clientOccurrenceEvidence([
        {
          userAgent:
            "Mozilla/5.0 (Linux; Android 16; en; Infinix X6891 Build/SP1A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.8154.107 HiBrowser/v3.00.12.02;lang=id;nation=ID UWS/ Mobile Safari/537.36",
        },
      ]),
    ).toEqual({ userAgent: "Linux; Android 16 Chrome/159 HiBrowser/3" });
  });

  it("reaches the row's evidence ring and stays out of its metadata", () => {
    const evidence = clientOccurrenceEvidence(LOST_SEND);
    const taken = takeOccurrenceEvidence([
      ...LOST_SEND,
      { [OCCURRENCE_EVIDENCE_LOG_KEY]: evidence },
    ]);
    expect(taken.evidence).toEqual(evidence);
    expect(JSON.stringify(taken.meta)).not.toContain(
      OCCURRENCE_EVIDENCE_LOG_KEY,
    );
  });

  it("adds nothing for a report without signals", () => {
    expect(clientOccurrenceEvidence([{ tabId: "t" }])).toBeNull();
  });

  it("keeps the report id and count, which tell a resent POST from a repeat", () => {
    expect(
      clientOccurrenceEvidence([{ reportId: "a1" }, { occurrences: 2 }]),
    ).toEqual({ reportId: "a1", occurrences: 2 });
  });

  it("keeps the host batch cause, size and original time without private fields", () => {
    const firstSeen = "2026-12-29T21:41:50.123456789Z";
    const lastSeen = "2026-12-29T21:42:04.007Z";
    for (const { signals, privateFields } of [
      {
        signals: { minioCause: "replication-failed" },
        privateFields: { objectKey: "private-name" },
      },
      {
        signals: { redisCause: "aof-rewrite-failed" },
        privateFields: { peerAddress: "192.0.2.2" },
      },
      {
        signals: {
          redisCause: "client-output-buffer-limit",
          redisRealtimeConnectionId: "00000000-0000-4000-8000-000000000001",
          redisOutputBufferBytes: 41_943_136,
          redisSubscriptions: 120,
          redisShardSubscriptions: 0,
        },
        privateFields: {
          redisPatternSubscriptions: -1,
          name: "private-client-name",
        },
      },
      {
        signals: {
          postgresApplication: "vibe-app",
          postgresSqlstate: "57014",
          postgresDiagnostic: "statement-timeout",
        },
        privateFields: { postgresBackendSamples: [{ backendPid: 1234 }] },
      },
    ]) {
      const batch = { reportedBy: "s1", firstSeen, lastSeen, occurrences: 6 };
      expect(
        clientOccurrenceEvidence([
          { ...batch, hostRuntimeReceipt: { ...signals, ...privateFields } },
          { reportedBy: "s2", occurrences: 1, hostRuntimeReceipt: { minioCause: "other" } },
        ]),
      ).toEqual({ ...batch, ...signals });
    }
    expect(
      clientOccurrenceEvidence([
        {
          hostRuntimeReceipt: {
            minioCause: "private/path",
            postgresSqlstate: "not a SQLSTATE",
          },
        },
      ]),
    ).toBeNull();
  });

  it("keeps the record deadline state before any response headers", () => {
    const deadlineEvidence = {
      failurePhase: "fetch",
      recordDeadlineState: "expired",
    };
    expect(clientOccurrenceEvidence([deadlineEvidence])).toEqual(deadlineEvidence);
  });

  it("keeps the time between a failed load and the page leaving", () => {
    const pageExit = {
      pagehideAfterFailureMs: 1_600,
      pagehidePersisted: false,
    };
    expect(clientOccurrenceEvidence([pageExit])).toEqual(pageExit);
  });

  it("preserves the document, socket retry and overlapping HTTP request IDs", () => {
    const documentEdgeRequestId = "00000000-0000-4000-8000-000000000001";
    const pendingHandshakeRequestId = "00000000-0000-4000-8000-000000000002";
    const lastHttpFailureRequestId = "00000000-0000-4000-8000-000000000003";
    const pendingHandshakeIngressRequestId =
      "00000000-0000-4000-8000-000000000005";
    expect(
      clientOccurrenceEvidence(
        [
          {
            handshakeContext: { documentEdgeRequestId },
            pendingHandshakeRequestId,
            httpAfterClose: { lastFailureRequestId: lastHttpFailureRequestId },
            requestId: "unvalidated client value",
            websocketServerReceipts: [
              {
                serverReceiptRequestId: pendingHandshakeRequestId,
                serverReceiptIngressRequestId: documentEdgeRequestId,
              },
            ],
          },
        ],
        {
          websocketServerReceipts: [
            {
              serverReceiptRequestId: lastHttpFailureRequestId,
              serverReceiptIngressRequestId: documentEdgeRequestId,
            },
            {
              serverReceiptRequestId: pendingHandshakeRequestId,
              serverReceiptIngressRequestId: pendingHandshakeIngressRequestId,
            },
          ],
        },
      ),
    ).toEqual({
      documentEdgeRequestId,
      pendingHandshakeRequestId,
      pendingHandshakeIngressRequestId,
      lastHttpFailureRequestId,
    });
  });

  it("retains the receiver outcome and body progress separately from handler status", () => {
    const serverReceiptIngressRequestId = "00000000-0000-4000-8000-000000000004";
    const upload = {
      serverReceiptIngressRequestId,
      serverReceiptOutcome: "client-left-during-upload",
      serverReceiptReceivedBytes: 40,
      serverReceiptContentLength: 80,
    };
    const refusal = {
      serverReceiptIngressRequestId,
      serverReceiptOutcome: "client-left-before-response",
      handlerReceiptStatus: 402,
    };
    expect(clientOccurrenceEvidence([refusal], upload)).toEqual(upload);
    expect(clientOccurrenceEvidence([upload], refusal)).toEqual(refusal);
    expect(clientOccurrenceEvidence([upload, refusal])).toBeNull();
  });

  it("names the report's own request, so a POST delivered twice shows (OFwxBfZl5s88rvMl)", () => {
    const reportId = "00000000-0000-4000-8000-000000000005";
    const badge = [{ resource: "/images/badges/a.svg", durationMs: 3852 }];
    expect(clientOccurrenceEvidence(badge, null, reportId)).toEqual({
      ...badge[0],
      reportRequestId: reportId,
    });
    expect(clientOccurrenceEvidence(badge, null, "not an id")).toEqual(badge[0]);
    expect(clientOccurrenceEvidence([], null, reportId)).toBeNull();
  });
});
