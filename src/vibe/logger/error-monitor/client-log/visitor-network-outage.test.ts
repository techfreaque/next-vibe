import { afterEach, describe, expect, it, setSystemTime } from "bun:test";

import type { EdgeServedStore } from "../../../realtime/server/edge-served";
import {
  recordRequestReceipt,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import type { WidgetData } from "../../../core/utils/json";
import { checkVisitorNetworkOutage } from "./visitor-network-outage";

const CLOSED_AT = Date.UTC(2026, 11, 19, 14, 35, 25);
const REPORTED_AT = CLOSED_AT + 41_000;

/** Prod uFAUD0NKlji0i3rS 14:35: a 2g phone, its vote POST failed with no answer. */
function report(
  overrides: { [key: string]: WidgetData } = {},
): WidgetData[] {
  return [
    { locale: "en-GLOBAL" },
    {
      code: 4003,
      online: true,
      closedAtMs: CLOSED_AT,
      reportedAtMs: REPORTED_AT,
      handshakeContext: {
        connectionRttMs: 1900,
        connectionDownlinkMbps: 0.25,
        connectionEffectiveType: "2g",
        documentEdgeTimingNode: "s2",
      },
      browserTransportDetail: {
        precedingEdgeResponse: { node: "s2", status: 200, offsetMs: -8366 },
      },
      httpAcrossClose: {
        requestId: "1af9fba0-841b-447b-afa0-1d109a02c9af",
        startedBeforeCloseMs: 1125,
        settledAfterCloseMs: 20533,
        responded: false,
        edgeAnsweredSinceClose: false,
        heldForMs: 533,
      },
      ...overrides,
    },
  ];
}

function store(gapMinuteIndex: number | null): EdgeServedStore {
  return {
    add: () => Promise.resolve(),
    read: (_node, minutes) =>
      Promise.resolve(minutes.map((_, index) => (index === gapMinuteIndex ? 0 : 37))),
  };
}

const NO_COUNTS: EdgeServedStore = {
  add: () => Promise.resolve(),
  read: () => Promise.resolve(null),
};

/** An edge that served nothing in the minute holding `gapAt`. */
function gapAt(gapAtMs: number): EdgeServedStore {
  return {
    add: () => Promise.resolve(),
    read: (_node, minutes) =>
      Promise.resolve(
        minutes.map((minute) => (minute === Math.floor(gapAtMs / 60_000) ? 0 : 37)),
      ),
  };
}

afterEach(() => {
  setSystemTime();
});

describe("visitor network outage check", () => {
  it("reclassifies only with the client's failed HTTP, a weak link and our edge serving every minute", async () => {
    const check = await checkVisitorNetworkOutage(report(), store(null));
    expect(check.verdict).toBe("visitor-network");
    expect(check.evidence).toMatchObject({
      network: { rtt: 1900, downlink: 0.25, effectiveType: "2g" },
      edgeServed: {
        s2: {
          "2026-12-19T14:35:00.000Z": 37,
          "2026-12-19T14:36:00.000Z": 37,
        },
      },
    });
  });

  it("does not take a good link for a working line when nothing got through (prod 8YJqDpD3i5wDO2Mv 01-01)", async () => {
    const judge = async (
      reportAgeMs: number,
      edgeAnsweredSinceClose = false,
    ): Promise<string> => {
      const reportedAtMs = Date.now() - reportAgeMs;
      const check = await checkVisitorNetworkOutage(
        report({
          closedAtMs: reportedAtMs - 20_016,
          reportedAtMs,
          httpAcrossClose: null,
          httpAfterClose: {
            lastFailureRequestId: "2ad60f0f-6d94-4d98-90fe-b8b451e0a750",
            lastFailureAfterCloseMs: 14_779,
            edgeAnsweredSinceClose,
          },
          handshakeContext: {
            connectionRttMs: 200,
            connectionDownlinkMbps: 1.65,
            connectionEffectiveType: "4g",
            documentEdgeTimingNode: "s2",
          },
        }),
        store(null),
      );
      return String(check.evidence["reason"] ?? check.verdict);
    };
    expect(await judge(12_000)).toBe("visitor-network");
    // Silent for minutes after it: a block on our side looks like that.
    expect(await judge(600_000)).toBe("link-not-weak");
    // Something got through, so the browser measured this line.
    expect(await judge(12_000, true)).toBe("link-not-weak");
  });

  it("takes Chromium's placeholder for an unmeasured link as unknown, not as a good one", async () => {
    const link = (rtt: number): { [key: string]: WidgetData } => ({
      handshakeContext: {
        connectionRttMs: rtt,
        connectionDownlinkMbps: 10,
        connectionEffectiveType: "4g",
        documentEdgeTimingNode: "s2",
      },
    });
    expect(
      (await checkVisitorNetworkOutage(report(link(0)), store(null))).verdict,
    ).toBe("visitor-network");
    // Unknown is no excuse once the line has worked meanwhile.
    expect(
      await checkVisitorNetworkOutage(
        report({
          ...link(0),
          httpAfterClose: {
            lastFailureRequestId: "8e29bcce-f20f-4247-b928-56668b3afc92",
            edgeAnsweredSinceClose: true,
          },
        }),
        store(null),
      ),
    ).toMatchObject({ evidence: { reason: "line-worked-and-link-unknown" } });
    // A measured good link stays one.
    expect(
      await checkVisitorNetworkOutage(report(link(50)), store(null)),
    ).toMatchObject({ evidence: { reason: "link-not-weak" } });
  });

  it("keeps the error when our edge had a gap minute in the window", async () => {
    const check = await checkVisitorNetworkOutage(report(), store(1));
    expect(check).toMatchObject({
      verdict: "kept-error",
      evidence: { reason: "edge-gap-minute" },
    });
  });

  it("judges a page clock that runs ahead by the minutes of our clock (prod 76VcMk1v9iafeBT3)", async () => {
    // The page says 14:36:06, it is 14:35:56 here: 14:36 has not begun.
    setSystemTime(REPORTED_AT - 10_000);
    const check = await checkVisitorNetworkOutage(report(), gapAt(REPORTED_AT));
    expect(check).toMatchObject({
      verdict: "visitor-network",
      evidence: { edgeServed: { s2: { "2026-12-19T14:35:00.000Z": 37 } } },
    });
  });

  it("does not take a minute that has only just begun for a gap (prod 76VcMk1v9iafeBT3)", async () => {
    setSystemTime(REPORTED_AT);
    expect(
      (await checkVisitorNetworkOutage(report(), gapAt(REPORTED_AT))).verdict,
    ).toBe("visitor-network");
    // An outage that lies in that minute alone has no proof yet.
    expect(
      await checkVisitorNetworkOutage(
        report({ closedAtMs: REPORTED_AT - 5_000 }),
        gapAt(REPORTED_AT),
      ),
    ).toMatchObject({ evidence: { reason: "edge-served-unavailable" } });
  });

  it("keeps the error without counts (HA_NODE unset or no Redis)", async () => {
    expect(await checkVisitorNetworkOutage(report(), NO_COUNTS)).toMatchObject({
      verdict: "kept-error",
      evidence: { reason: "edge-served-unavailable", node: "s2" },
    });
  });

  it("keeps the error without the client's proof", async () => {
    const cases: Array<[{ [key: string]: WidgetData }, string]> = [
      [{ httpAcrossClose: null }, "no-http-failure-across-close"],
      [
        {
          httpAcrossClose: {
            responded: true,
            settledAfterCloseMs: 900,
            edgeAnsweredSinceClose: true,
          },
        },
        "no-http-failure-across-close",
      ],
      [
        {
          httpAcrossClose: {
            responded: null,
            settledAfterCloseMs: null,
            edgeAnsweredSinceClose: false,
          },
        },
        "no-http-failure-across-close",
      ],
      [
        {
          handshakeContext: {
            connectionRttMs: 50,
            connectionDownlinkMbps: 10,
            connectionEffectiveType: "4g",
            documentEdgeTimingNode: "s2",
          },
        },
        "link-not-weak",
      ],
      [
        {
          handshakeContext: { documentEdgeTimingNode: null },
          browserTransportDetail: null,
        },
        "edge-node-unknown",
      ],
    ];
    for (const [overrides, reason] of cases) {
      expect(
        await checkVisitorNetworkOutage(report(overrides), store(null)),
      ).toMatchObject({ verdict: "kept-error", evidence: { reason } });
    }
  });

  describe("a failed HTTP request after the close (prod uFAUD 12-19 17:54)", () => {
    const afterClose = {
      httpAcrossClose: null,
      httpAfterClose: {
        lastFailureRequestId: "7c2c608d-bdb0-4085-a98c-b3e53ab84c85",
        lastFailureAfterCloseMs: 38_855,
        edgeAnsweredSinceClose: false,
      },
    };

    it("is client proof, reclassified only with the edge counts too", async () => {
      expect(
        (await checkVisitorNetworkOutage(report(afterClose), store(null)))
          .verdict,
      ).toBe("visitor-network");
    });

    it("stays the error without the server's proof", async () => {
      expect(
        await checkVisitorNetworkOutage(report(afterClose), NO_COUNTS),
      ).toMatchObject({
        verdict: "kept-error",
        evidence: { reason: "edge-served-unavailable" },
      });
      expect(
        await checkVisitorNetworkOutage(report(afterClose), store(0)),
      ).toMatchObject({
        verdict: "kept-error",
        evidence: { reason: "edge-gap-minute" },
      });
    });

    it("is no proof when none failed, or when others got through on a link nobody measured", async () => {
      const answered = {
        ...afterClose.httpAfterClose,
        edgeAnsweredSinceClose: true,
      };
      const cases: Array<[{ [key: string]: WidgetData }, string]> = [
        [
          { httpAfterClose: { ...answered, lastFailureRequestId: null } },
          "no-http-failure-across-close",
        ],
        [
          {
            httpAfterClose: answered,
            handshakeContext: { documentEdgeTimingNode: "s2" },
          },
          "line-worked-and-link-unknown",
        ],
      ];
      for (const [overrides, reason] of cases) {
        expect(
          await checkVisitorNetworkOutage(
            report({ httpAcrossClose: null, ...overrides }),
            store(null),
          ),
        ).toMatchObject({ verdict: "kept-error", evidence: { reason } });
      }
      // The same on a line the browser itself measured as weak.
      expect(
        await checkVisitorNetworkOutage(
          report({ httpAcrossClose: null, httpAfterClose: answered }),
          store(null),
        ),
      ).toMatchObject({
        verdict: "visitor-network",
        evidence: { edgeAnswered: true },
      });
    });
  });

  it("accepts a browser that reports no link details (Safari)", async () => {
    const check = await checkVisitorNetworkOutage(
      report({ handshakeContext: { documentEdgeTimingNode: "s1" } }),
      store(null),
    );
    expect(check.verdict).toBe("visitor-network");
  });

  it("takes a realtime attempt over HTTP that waited and never arrived as a failed request (prod 1F-joI9ZgSwCMDDC)", async () => {
    const outage = (transport: string, durationMs: number): WidgetData[] =>
      report({
        handshakeContext: { documentEdgeTimingNode: "s2" },
        httpAcrossClose: null,
        retryHandshakes: [
          {
            requestId: "a8617041-0000-4000-8000-000000000001",
            transport,
            startedAtMs: CLOSED_AT + 6_100,
            durationMs,
          },
        ],
      });
    const verdict = async (metadata: WidgetData[]): Promise<string> =>
      (await checkVisitorNetworkOutage(metadata, store(null))).verdict;

    expect(await verdict(outage("event-stream", 15_003))).toBe(
      "visitor-network",
    );
    expect(await verdict(outage("long-poll", 15_003))).toBe("visitor-network");
    // An upgrade can be blocked alone, and a refusal at once is the browser's.
    expect(await verdict(outage("websocket", 15_003))).toBe("kept-error");
    expect(await verdict(outage("event-stream", 4))).toBe("kept-error");
  });

  it("takes a first answer after every failure as the end of the outage (prod 3thVegwKB6zS4A8T 12-30)", async () => {
    // Firefox: no link data, the attempts lost at 0.5 s to 15.5 s.
    const outage = (
      answeredAfterMs: number | null,
      lastFailureAfterMs = 9_736,
    ): WidgetData[] =>
      report({
        handshakeContext: { documentEdgeTimingNode: "s2" },
        httpAcrossClose: null,
        httpAfterClose: {
          lastFailureRequestId: "bd2db011-4048-45ca-92f2-339c79df7070",
          lastFailureAfterCloseMs: lastFailureAfterMs,
          edgeAnsweredSinceClose: true,
          edgeAnsweredAfterCloseMs: answeredAfterMs,
        },
        retryHandshakes: [
          {
            requestId: "50901b39-0000-4000-8000-000000000001",
            startedAtMs: CLOSED_AT + 500,
            durationMs: 15_001,
          },
        ],
      });
    const verdict = async (metadata: WidgetData[]): Promise<string> =>
      (await checkVisitorNetworkOutage(metadata, store(null))).verdict;

    expect(await verdict(outage(20_202))).toBe("visitor-network");
    // The line worked while an attempt was failing, or a request failed later.
    expect(await verdict(outage(9_000))).toBe("kept-error");
    expect(await verdict(outage(20_202, 20_500))).toBe("kept-error");
    // Older pages do not say when.
    expect(await verdict(outage(null))).toBe("kept-error");
    // Our edge still has to have served others all the time.
    expect(
      (await checkVisitorNetworkOutage(outage(20_202), gapAt(CLOSED_AT)))
        .verdict,
    ).toBe("kept-error");
  });

  it("counts an attempt that ran out within a round trip of the first answer (prod 8YJqDpD3i5wDO2Mv 01-01)", async () => {
    const judge = async (
      answeredAfterMs: number,
      reportAgeMs = 2_000,
    ): Promise<string> => {
      const reportedAtMs = Date.now() - reportAgeMs;
      const closedAtMs = reportedAtMs - 20_290;
      const check = await checkVisitorNetworkOutage(
        report({
          closedAtMs,
          reportedAtMs,
          handshakeContext: {
            connectionRttMs: 100,
            connectionDownlinkMbps: 1.6,
            connectionEffectiveType: "4g",
            documentEdgeTimingNode: "s2",
          },
          httpAcrossClose: {
            requestId: "cb8d5297-416c-41c0-8f7c-f08328deb1dd",
            responded: true,
            settledAfterCloseMs: 19_904,
            edgeAnsweredSinceClose: true,
          },
          httpAfterClose: {
            lastFailureRequestId: "81fe7409-2ec5-4304-8d07-93cd2419e806",
            lastFailureAfterCloseMs: 11_882,
            edgeAnsweredSinceClose: true,
            edgeAnsweredAfterCloseMs: answeredAfterMs,
          },
          retryHandshakes: [
            {
              requestId: "d51f5307-00d4-4d04-b021-10734ee5d68d",
              transport: "long-poll",
              startedAtMs: closedAtMs + 5_822,
              durationMs: 13_057,
            },
          ],
        }),
        store(null),
      );
      return String(check.evidence["reason"] ?? check.verdict);
    };
    expect(await judge(18_877)).toBe("visitor-network");
    // The line worked for longer than a round trip while the attempt waited.
    expect(await judge(18_700)).toBe("link-not-weak");
    // Silent for minutes after it: a block on our side looks like that.
    expect(await judge(18_877, 600_000)).toBe("link-not-weak");
  });

  it("counts a request that ran out as the line came back, on an iPhone that reports no link (prod 76VcMk1v9iafeBT3 01-01)", async () => {
    const judge = async (
      lastFailureAfterCloseMs: number,
      edge = store(null),
      edgeAnsweredNode: string | null = "s2",
    ): Promise<string> => {
      const reportedAtMs = Date.now() - 200;
      const closedAtMs = reportedAtMs - 46_474;
      const retry = (
        requestId: string,
        startedAfterMs: number,
        durationMs: number,
      ): { [key: string]: WidgetData } => ({
        requestId,
        startedAtMs: closedAtMs + startedAfterMs,
        durationMs,
      });
      const check = await checkVisitorNetworkOutage(
        report({
          code: 4004,
          closedAtMs,
          reportedAtMs,
          handshakeContext: { documentEdgeTimingNode: null },
          browserTransportDetail: null,
          httpAcrossClose: null,
          httpAfterClose: {
            lastFailureRequestId: "44792218-d240-43ec-84e5-981849f48d55",
            lastFailureAfterCloseMs,
            edgeAnsweredSinceClose: true,
            edgeAnsweredAfterCloseMs: 46_443,
            edgeAnsweredNode,
          },
          retryHandshakes: [
            retry("4100fcf1-49a5-4230-be1e-4d60c8509f0c", 219, 5_006),
            retry("3fd81544-380a-416c-b6bf-ac434641a6b5", 5_347, 6),
            retry("30d0a142-4d20-4905-ad4a-1990785ec7e7", 8_696, 15_002),
            retry("671326e1-de01-44af-9281-00519ae7a8b5", 24_161, 8),
          ],
        }),
        edge,
      );
      return String(check.evidence["reason"] ?? check.verdict);
    };
    expect(await judge(46_472)).toBe("visitor-network");
    // Lost long after our first answer: that line worked and broke again.
    expect(await judge(46_900)).toBe("line-worked-and-link-unknown");
    // We served nobody in a minute of it: that is ours.
    expect(await judge(46_472, store(0))).toBe("edge-gap-minute");
    expect(await judge(46_472, store(null), null)).toBe("edge-node-unknown");
  });

  it("sees a line that broke again after the new connection opened (prod qaTnZ_kQ_hOiOdeF 01-01)", async () => {
    const post = "63488ac3-5287-4218-bb6b-81a435a8d244";
    const judge = async (
      overrides: { [key: string]: WidgetData } = {},
      receipt: { [key: string]: WidgetData } = {},
      edge = store(null),
    ): Promise<string> => {
      const check = await checkVisitorNetworkOutage(
        report({
          reportedAtMs: CLOSED_AT + 3_840,
          handshakeContext: { documentEdgeTimingNode: "s1" },
          httpAcrossClose: {
            requestId: "269b6646-8aca-4a14-9925-11cd4104f55f",
            responded: true,
            settledAfterCloseMs: 761,
            edgeAnsweredSinceClose: true,
          },
          unacknowledgedChannels: 4,
          subscriptionVisibleWaitMs: 20_001,
          streamSend: { startupPostRequestIds: [post] },
          lastEdgeAnswerAfterReopenMs: 93,
          httpFailedAfterReopenMs: 18_270,
          httpFailedAfterReopenRequestId: "9c28f978-dca8-4cc2-9d73-3387346639ba",
          ...overrides,
        }),
        edge,
        {
          put: () => Promise.resolve(),
          get: (key) =>
            Promise.resolve(
              key.includes(post)
                ? JSON.stringify({
                    outcome: "event-stream-post-admitted",
                    at: CLOSED_AT + 4_000,
                    elapsedMs: 0,
                    receivedBytes: null,
                    contentLength: null,
                    ...receipt,
                  })
                : null,
            ),
        },
      );
      return String(check.evidence["reason"] ?? check.verdict);
    };
    expect(await judge()).toBe("visitor-network");
    // Our last answer came after the failure: the line worked.
    expect(await judge({ lastEdgeAnswerAfterReopenMs: 19_000 })).toBe(
      "no-http-failure-across-close",
    );
    // The whole post was here and the hub did not answer it: that is ours.
    expect(await judge({}, { bodyReadMs: 3 })).toBe("attempt-reached-server");
    // Our edge has to have served others until the time was over.
    expect(await judge({}, {}, gapAt(CLOSED_AT + 23_000 + 15_000))).toBe(
      "visitor-network",
    );
    expect(
      await judge(
        { subscriptionVisibleWaitMs: 60_000 },
        {},
        gapAt(CLOSED_AT + 60_000),
      ),
    ).toBe("edge-gap-minute");
  });

  it("parses JSON-stringified HTTP evidence and reads the degraded link from lastFailedHandshakeContext (prod NhUReZgdh_PnN18B 12-20 04:09Z)", async () => {
    const check = await checkVisitorNetworkOutage(
      report({
        handshakeContext: {
          connectionRttMs: 200,
          connectionDownlinkMbps: 2.35,
          connectionEffectiveType: "4g",
          documentEdgeTimingNode: "s2",
        },
        lastFailedHandshakeContext: {
          connectionRttMs: 1000,
          connectionDownlinkMbps: 1.45,
          connectionEffectiveType: "3g",
          documentEdgeTimingNode: "s2",
        },
        httpAcrossClose: JSON.stringify({
          requestId: "f625bdaa-afe7-45d3-8c6a-13da68fa9afa",
          startedBeforeCloseMs: 723,
          settledAfterCloseMs: 28_121,
          responded: false,
          edgeAnsweredSinceClose: false,
          heldForMs: 0,
        }),
        httpAfterClose: JSON.stringify({
          lastFailureRequestId: "ec742edc-50e6-41a8-90ab-ea57059d2139",
          lastFailureAfterCloseMs: 28_523,
          edgeAnsweredSinceClose: false,
        }),
      }),
      store(null),
    );
    expect(check.verdict).toBe("visitor-network");
    expect(check.evidence).toMatchObject({
      network: { rtt: 1000, downlink: 1.45, effectiveType: "3g" },
    });
  });

  it("reads the edge node from lastFailedHandshakeContext when handshakeContext is absent (fast reconnect exhausted)", async () => {
    const check = await checkVisitorNetworkOutage(
      report({
        handshakeContext: null,
        browserTransportDetail: null,
        lastFailedHandshakeContext: {
          connectionRttMs: 1200,
          connectionDownlinkMbps: 0.3,
          connectionEffectiveType: "3g",
          documentEdgeTimingNode: "s2",
        },
      }),
      store(null),
    );
    expect(check.verdict).toBe("visitor-network");
  });

  describe("an outage of 48 minutes (prod ah0xWjUkCzjp7TgO 12-27)", () => {
    const attempt = "c26f7a63-9721-486e-8a26-b35a11884a7e";
    const long = {
      reportedAtMs: CLOSED_AT + 48 * 60_000,
      retryHandshakes: [{ requestId: attempt, startedAtMs: CLOSED_AT + 400 }],
    };

    it("is judged by its proof, not by its length", async () => {
      expect(
        await checkVisitorNetworkOutage(report(long), store(null)),
      ).toMatchObject({
        verdict: "visitor-network",
        evidence: { attemptsNotReceived: 2 },
      });
      expect(
        await checkVisitorNetworkOutage(report(long), store(30)),
      ).toMatchObject({
        verdict: "kept-error",
        evidence: { reason: "edge-gap-minute" },
      });
    });

    it("stays the error when we answered one of its attempts late", async () => {
      const receipts = new Map<string, string>();
      const receiptStore: RequestReceiptStore = {
        put: (key, value) => {
          receipts.set(key, value);
          return Promise.resolve();
        },
        get: (key) => Promise.resolve(receipts.get(key) ?? null),
      };
      await recordRequestReceipt(
        attempt,
        {
          outcome: "event-stream-opened",
          receivedBytes: null,
          contentLength: null,
          elapsedMs: 5_200,
          at: CLOSED_AT + 5_700,
        },
        receiptStore,
        "websocket",
      );
      expect(
        await checkVisitorNetworkOutage(
          report(long),
          store(null),
          receiptStore,
        ),
      ).toMatchObject({
        verdict: "kept-error",
        evidence: {
          reason: "attempt-reached-server",
          arrived: { requestId: attempt, outcome: "event-stream-opened" },
        },
      });
    });

    it("counts an answer that was ready at once and never arrived on a weak link (prod 3thVegwKB6zS4A8T)", async () => {
      const receipts = new Map<string, string>();
      const receiptStore: RequestReceiptStore = {
        put: (key, value) => {
          receipts.set(key, value);
          return Promise.resolve();
        },
        get: (key) => Promise.resolve(receipts.get(key) ?? null),
      };
      await recordRequestReceipt(
        attempt,
        {
          outcome: "long-poll-opened",
          receivedBytes: null,
          contentLength: null,
          elapsedMs: 0,
          at: CLOSED_AT + 7_000,
        },
        receiptStore,
        "websocket",
      );
      // No request failed: one was answered after 25 s, so only the receipt
      // shows where the time went.
      const crawling = {
        ...long,
        httpAcrossClose: {
          requestId: "cffc85af-5903-4d30-bab3-8ee405068bc5",
          startedBeforeCloseMs: 8_219,
          settledAfterCloseMs: 17_424,
          responded: true,
          edgeAnsweredSinceClose: true,
        },
      };
      expect(
        await checkVisitorNetworkOutage(
          report(crawling),
          store(null),
          receiptStore,
        ),
      ).toMatchObject({
        verdict: "visitor-network",
        evidence: { attemptsAnsweredAtOnce: 1, edgeAnswered: true },
      });
      expect(
        await checkVisitorNetworkOutage(
          report({
            ...crawling,
            handshakeContext: {
              connectionRttMs: 50,
              connectionDownlinkMbps: 10,
              connectionEffectiveType: "4g",
              documentEdgeTimingNode: "s2",
            },
          }),
          store(null),
          receiptStore,
        ),
      ).toMatchObject({ evidence: { reason: "link-not-weak" } });
    });
  });

  describe("a line that shows its speed only by what reached us", () => {
    const late = "1470caea-42d0-4ae0-985a-e7c7bdd9d85f";
    const receiptsAt = async (
      requestId: string,
      at: number,
      elapsedMs = 29,
    ): Promise<RequestReceiptStore> => {
      const receipts = new Map<string, string>();
      const receiptStore: RequestReceiptStore = {
        put: (key, value) => {
          receipts.set(key, value);
          return Promise.resolve();
        },
        get: (key) => Promise.resolve(receipts.get(key) ?? null),
      };
      await recordRequestReceipt(
        requestId,
        {
          outcome: "websocket-retry-upgraded",
          receivedBytes: null,
          contentLength: null,
          elapsedMs,
          at,
        },
        receiptStore,
        "websocket",
      );
      return receiptStore;
    };

    it("takes 20 s on the way as proof where the browser has no link data (prod AtUmUIinIZ14q4I0)", async () => {
      // The page's clock is a day behind ours: only its own times compare.
      const reportedAt = Date.now() - 86_400_000;
      const firefox = report({
        closedAtMs: reportedAt - 60_000,
        reportedAtMs: reportedAt,
        handshakeContext: { documentEdgeTimingNode: "s1" },
        retryHandshakes: [
          { requestId: late, startedAtMs: reportedAt - 20_855 },
        ],
      });
      expect(
        await checkVisitorNetworkOutage(
          firefox,
          store(null),
          await receiptsAt(late, Date.now() - 896),
        ),
      ).toMatchObject({
        verdict: "visitor-network",
        evidence: { attemptsAnsweredAtOnce: 1 },
      });
      // It was with us within a second: the wait came after that.
      expect(
        await checkVisitorNetworkOutage(
          firefox,
          store(null),
          await receiptsAt(late, Date.now() - 20_000),
        ),
      ).toMatchObject({ evidence: { reason: "line-worked-and-link-unknown" } });
    });

    it("counts the attempt that got through after the deadline (prod uFAUD0NKlji0i3rS 12-28)", async () => {
      const recovered = {
        reconnectRequestId: late,
        httpAcrossClose: null,
        httpAfterClose: {
          lastFailureRequestId: null,
          edgeAnsweredSinceClose: true,
        },
      };
      expect(
        (
          await checkVisitorNetworkOutage(
            report(recovered),
            store(null),
            await receiptsAt(late, REPORTED_AT - 312, 18),
          )
        ).verdict,
      ).toBe("visitor-network");
      // Our hub took its time: ours to explain.
      expect(
        await checkVisitorNetworkOutage(
          report(recovered),
          store(null),
          await receiptsAt(late, REPORTED_AT - 312, 9_000),
        ),
      ).toMatchObject({ verdict: "kept-error" });
    });
  });

  describe("subscriptions that wait on a crawling line (prod qaTnZ_kQ_hOiOdeF, NBnaqMnnL8IChVd_)", () => {
    const stream = "14310cc9-2593-4cad-8e7b-ed934d424533";
    const post = "a4f72b38-d5ce-4ac8-a746-ba80296b71de";
    const waiting = {
      requestId: stream,
      httpAcrossClose: null,
      httpAfterClose: {
        lastFailureRequestId: null,
        lastFailureAfterCloseMs: null,
        edgeAnsweredSinceClose: true,
      },
      streamSend: { pendingPostMs: 15_000, startupPostRequestIds: [post] },
    };
    const judge = async (
      responseStatus: number,
      postAfterOpenMs: number,
      timing: { elapsedMs: number; bodyReadMs?: number } = { elapsedMs: 9 },
      drop: Parameters<typeof report>[0] = waiting,
    ): Promise<string> => {
      const receipts = new Map<string, string>();
      const receiptStore: RequestReceiptStore = {
        put: (key, value) => {
          receipts.set(key, value);
          return Promise.resolve();
        },
        get: (key) => Promise.resolve(receipts.get(key) ?? null),
      };
      const receipt = { receivedBytes: null, contentLength: null, elapsedMs: 9 };
      await recordRequestReceipt(
        stream,
        { ...receipt, outcome: "long-poll-opened", at: CLOSED_AT },
        receiptStore,
        "websocket",
      );
      await recordRequestReceipt(
        post,
        {
          ...receipt,
          outcome: "event-stream-post-returned",
          responseStatus,
          ...timing,
          at: CLOSED_AT + postAfterOpenMs,
        },
        receiptStore,
      );
      const check = await checkVisitorNetworkOutage(
        report(drop),
        store(null),
        receiptStore,
      );
      return String(check.evidence["reason"] ?? check.verdict);
    };

    it("is the line when the post was answered at once, or came after the stream's whole idle time", async () => {
      expect(await judge(204, 6_000)).toBe("visitor-network");
      expect(await judge(404, 36_000)).toBe("visitor-network");
    });

    it("reads the idle time of the stream that came back, not of the lost one (prod bNlX3a9dsYWpQRCc 01-01)", async () => {
      const reopened = {
        ...waiting,
        requestId: "c0ce552a-038f-4d9d-8ff1-7e5ebcf23bec",
        reconnectRequestId: stream,
        unacknowledgedChannels: 5,
      };
      expect(await judge(404, 36_000, undefined, reopened)).toBe(
        "visitor-network",
      );
      expect(await judge(404, 6_000, undefined, reopened)).not.toBe(
        "visitor-network",
      );
    });

    it("counts our time from the last byte of the post (prod xPSqYeOZ2wn_AlX0 12-31)", async () => {
      expect(
        await judge(204, 20_000, { elapsedMs: 18_897, bodyReadMs: 18_890 }),
      ).toBe("visitor-network");
      expect(
        await judge(204, 20_000, { elapsedMs: 18_897, bodyReadMs: 40 }),
      ).not.toBe("visitor-network");
    });

    it("does not take the opened connection itself for a lost attempt (prod yJKYRdxnkxheXjWa 12-30)", async () => {
      const reopened = "cf8c8b38-2a93-494e-b517-c5fc41157793";
      const receipt = JSON.stringify({
        outcome: "websocket-retry-upgraded",
        at: CLOSED_AT + 1_600,
        elapsedMs: 7,
        receivedBytes: null,
        contentLength: null,
      });
      const check = await checkVisitorNetworkOutage(
        report({
          httpAcrossClose: null,
          httpAfterClose: null,
          reconnectRequestId: reopened,
          unacknowledgedChannels: 2,
        }),
        store(null),
        {
          put: () => Promise.resolve(),
          get: (key) =>
            Promise.resolve(key === `ws:${reopened}` ? receipt : null),
        },
      );
      expect(check).toMatchObject({
        verdict: "kept-error",
        evidence: { reason: "no-http-failure-across-close" },
      });
    });

    it("stays ours when a live stream was not found, or the post was refused", async () => {
      expect(await judge(404, 6_000)).toBe("no-http-failure-across-close");
      expect(await judge(403, 6_000)).toBe("no-http-failure-across-close");
    });
  });

  /** Prod iIHsrs2ZhZxkFPH7 12-27: closed at the S2 swap, hidden until the wake. */
  const hiddenDrop = {
    httpAcrossClose: null,
    hiddenAtClose: true,
    handshakeContext: { documentEdgeTimingNode: "s2" },
    httpAfterClose: {
      lastFailureRequestId: "4cca4500-b11d-4209-8f9d-af2e86b04d2d",
      edgeAnsweredSinceClose: false,
    },
    firstFailedRetry: { startedAtMs: CLOSED_AT + 383_000 },
    retryHandshakes: [{ startedAtMs: CLOSED_AT + 387_000 }],
  };

  it("proves the edge only for the minutes a tab hidden at the close was trying", async () => {
    // The minute of the close (the swap) is a gap; the attempts began six minutes later.
    const check = await checkVisitorNetworkOutage(
      report({ ...hiddenDrop, reportedAtMs: CLOSED_AT + 480_000 }),
      gapAt(CLOSED_AT),
    );
    expect(check.verdict).toBe("visitor-network");
  });

  it("still keeps the error when the gap is inside the attempts of a hidden tab", async () => {
    const check = await checkVisitorNetworkOutage(
      report({ ...hiddenDrop, reportedAtMs: CLOSED_AT + 480_000 }),
      gapAt(CLOSED_AT + 390_000),
    );
    expect(check).toMatchObject({
      verdict: "kept-error",
      evidence: { reason: "edge-gap-minute" },
    });
  });

  it("starts at the last wake when the device slept (prod AtUmUIinIZ14q4I0)", async () => {
    const reportedAtMs = CLOSED_AT + 15 * 3_600_000;
    const lastWakeAtMs = reportedAtMs - 130_000;
    const slept = report({ reportedAtMs, lastWakeAtMs });
    expect(
      (await checkVisitorNetworkOutage(slept, gapAt(CLOSED_AT))).verdict,
    ).toBe("visitor-network");
    expect(
      await checkVisitorNetworkOutage(slept, gapAt(lastWakeAtMs + 60_000)),
    ).toMatchObject({ evidence: { reason: "edge-gap-minute" } });
  });

  it("starts at the close when the tab was visible", async () => {
    const check = await checkVisitorNetworkOutage(
      report({
        ...hiddenDrop,
        hiddenAtClose: false,
        reportedAtMs: CLOSED_AT + 480_000,
      }),
      gapAt(CLOSED_AT),
    );
    expect(check).toMatchObject({
      verdict: "kept-error",
      evidence: { reason: "edge-gap-minute" },
    });
  });
});
