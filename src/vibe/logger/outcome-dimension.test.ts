import { describe, expect, it } from "bun:test";

import {
  isClientOperationalOutcome,
  OperationalOutcome,
} from "./operational-outcomes";
import {
  busyDimension,
  type DimensionedOutcomeKey,
  dimensionedOutcomeKey,
  endpointOfDimension,
  outcomeDimensionForSample,
  parseDimensionedOutcome,
  readLostConnection,
  refusedDimension,
  searchSourceDimension,
} from "./outcome-dimension";
import { PAGE_BUSY_REASONS } from "./page-busy";

const PROMPTED = OperationalOutcome.STALE_TAB_UPDATE_PROMPTED;

describe("outcome dimension", () => {
  it("counts site refusals by verified status or bounded cause", () => {
    const outcome = OperationalOutcome.FETCH_SITE_REFUSAL;
    const first = outcomeDimensionForSample(outcome, {
      failureKind: "http-404",
      targetHost: "one.example",
    });
    const second = outcomeDimensionForSample(outcome, {
      failureKind: "http-404",
      targetHost: "two.example",
    });
    expect(first).toBe("http-404");
    expect(second).toBe(first);
    expect(dimensionedOutcomeKey(outcome, second ?? "")).toBe(
      `${outcome} [http-404]`,
    );
    expect(dimensionedOutcomeKey(outcome, "http-403")).toBe(
      `${outcome} [http-403]`,
    );
    expect(dimensionedOutcomeKey(outcome, "robots-server-error")).toBe(
      `${outcome} [robots-server-error]`,
    );
    expect(dimensionedOutcomeKey(outcome, "http-200")).toBeNull();
    expect(dimensionedOutcomeKey(outcome, "one.example")).toBeNull();
  });

  it("writes busy reasons from the enum, deduplicated, in enum order", () => {
    expect(busyDimension([])).toBe("busy: none");
    expect(busyDimension(["recording", "request", "recording"])).toBe(
      "busy: request+recording",
    );
    expect(busyDimension(["typed-secret", "ai-stream"])).toBe(
      "busy: ai-stream",
    );
  });

  it("builds keys only for the stale-tab outcomes", () => {
    expect(dimensionedOutcomeKey(PROMPTED, "busy: media-playing")).toBe(
      `${PROMPTED} [busy: media-playing]`,
    );
    expect(
      dimensionedOutcomeKey(OperationalOutcome.STALE_TAB_RELOADED, "busy: none"),
    ).toBe(`${OperationalOutcome.STALE_TAB_RELOADED} [busy: none]`);
    expect(
      dimensionedOutcomeKey(OperationalOutcome.DOM_ADJUSTED, "busy: none"),
    ).toBeNull();
  });

  it("names a refused caller by client family and reason only", () => {
    const outcome = OperationalOutcome.FOREIGN_DOCUMENT_SCRIPT_REJECTED;
    const dimension = refusedDimension({
      userAgentFamily: "chrome-mobile",
      userId: null,
      reportedPageBuildId: null,
      requestContext: {
        origin: "opaque",
        referer: null,
        fetchSite: "cross-site",
        fetchMode: "cors",
      },
    });
    expect(dimensionedOutcomeKey(outcome, dimension)).toBe(
      `${outcome} [refused: chrome-mobile, foreign-document]`,
    );
    for (const wrong of ["refused: someone, http-tool", "refused: chrome", "busy: none"]) {
      expect(dimensionedOutcomeKey(outcome, wrong)).toBeNull();
    }
  });

  it("rejects anything that is not exactly an enum combination", () => {
    for (const dimension of [
      "busy: media-playing+ai-stream",
      "busy: request+request",
      "busy: typed-secret",
      "busy: ",
      "busy: none+request",
      "user: someone",
    ]) {
      expect(dimensionedOutcomeKey(PROMPTED, dimension)).toBeNull();
    }
  });

  it("counts telemetry separately from endpoint calls after a page loses its cookies", () => {
    const outcome = OperationalOutcome.API_SESSION_COOKIES_CLEARED;
    const outcomeDimension = "refused: chrome-mobile, own-page";
    for (const [method, telemetryEndpoint, purpose] of [
      ["POST", "analytics/web-vitals", "telemetry"],
      ["GET", null, "endpoint-read"],
      ["HEAD", null, "endpoint-read"],
      ["POST", null, "endpoint-write"],
    ] as const) {
      const dimension = outcomeDimensionForSample(outcome, {
        outcomeDimension,
        method,
        telemetryEndpoint,
      });
      expect(dimensionedOutcomeKey(outcome, dimension ?? "")).toBe(
        `${outcome} [${outcomeDimension}, ${purpose}]`,
      );
    }
    expect(dimensionedOutcomeKey(outcome, outcomeDimension)).toBe(
      `${outcome} [${outcomeDimension}]`,
    );
    expect(
      dimensionedOutcomeKey(outcome, `${outcomeDimension}, /private`),
    ).toBeNull();
    expect(
      dimensionedOutcomeKey(
        OperationalOutcome.CREDENTIALLESS_SCRIPT_READ,
        `${outcomeDimension}, telemetry`,
      ),
    ).toBeNull();
  });

  it("keeps the busy key space bounded at 64 per outcome", () => {
    const keys = new Set<string>();
    for (let mask = 0; mask < 1 << PAGE_BUSY_REASONS.length; mask++) {
      const reasons = PAGE_BUSY_REASONS.filter((_, i) => mask & (1 << i));
      const key = dimensionedOutcomeKey(PROMPTED, busyDimension(reasons));
      expect(key).not.toBeNull();
      keys.add(key ?? "");
    }
    expect(keys.size).toBe(64);
  });

  it("counts subscription recovery separately by recorded interruption and replacement transport", () => {
    const outcome = OperationalOutcome.WS_REPLAY_RESTORED;
    for (const [sample, cause, transport] of [
      [
        { plannedRestart: true, reconnectHandshakeMs: 200, realtimeTransport: "websocket" },
        "planned restart",
        "websocket",
      ],
      [
        { plannedRestart: false, reconnectHandshakeMs: 500, realtimeTransport: "event-stream" },
        "interrupted connection",
        "event-stream",
      ],
      [
        { realtimeTransport: "websocket" },
        "no recorded interruption",
        "websocket",
      ],
    ] as const) {
      const dimension = outcomeDimensionForSample(outcome, sample);
      expect(dimension).toBe(`recovery: ${cause}, ${transport}`);
      const key = dimensionedOutcomeKey(outcome, dimension ?? "");
      expect(key).toBe(`${outcome} [${dimension}]`);
      expect(parseDimensionedOutcome(key ?? "", isClientOperationalOutcome)).toBe(key);
    }
    expect(outcomeDimensionForSample(outcome, { realtimeTransport: "/private" })).toBeUndefined();
    expect(
      parseDimensionedOutcome(
        `${outcome} [recovery: unknown, websocket]`,
        isClientOperationalOutcome,
      ),
    ).toBeNull();
  });

  it("counts a lost connection by its cause, device and turn", () => {
    const outcome = OperationalOutcome.WS_REPLAY_RESTORED;
    const sample = {
      reconnectHandshakeMs: 500,
      realtimeTransport: "websocket",
      dropCause: "silent-drop",
      device: "phone",
      firstInterruption: false,
    };
    const read = (dimension: string | undefined): ReturnType<typeof readLostConnection> =>
      readLostConnection(dimensionedOutcomeKey(outcome, dimension ?? "") ?? "");
    const dimension = outcomeDimensionForSample(outcome, sample);
    expect(dimension).toBe(
      "recovery: interrupted connection, websocket, silent-drop, phone, again",
    );
    expect(read(dimension)).toEqual({ cause: "silent-drop", first: false });
    // A page from before this breakdown, and one that reopened on purpose.
    expect(read("recovery: interrupted connection, websocket")).toEqual({
      cause: null,
      first: true,
    });
    expect(read("recovery: planned restart, websocket")).toEqual({
      cause: "server-restart",
      first: true,
    });
    expect(read("recovery: no recorded interruption, websocket")).toBeNull();
    for (const forged of [`${dimension}, /private`, dimension?.replace("silent-drop", "x")]) {
      expect(dimensionedOutcomeKey(outcome, forged ?? "")).toBeNull();
    }
  });

  it("names the endpoint whose answer an old page could not read, and nothing else", () => {
    const outcome = OperationalOutcome.HTTP_RESPONSE_BUILD_SKEW;
    const endpoint = "vibe/agent/chat/threads/[threadId]/messages/GET";
    const dimension = outcomeDimensionForSample(outcome, { endpoint });
    const key = dimensionedOutcomeKey(outcome, dimension ?? "");
    expect(key).toBe(`${outcome} [endpoint: ${endpoint}]`);
    expect(parseDimensionedOutcome(key ?? "", isClientOperationalOutcome)).toBe(key);
    expect(endpointOfDimension(dimension ?? "")).toBe(endpoint);
    expect(outcomeDimensionForSample(outcome, {})).toBeUndefined();
    for (const wrong of [
      "endpoint: user/someone@example.com/GET",
      "endpoint: user/profile",
      "endpoint: user/profile/GET?email=x",
      `endpoint: ${"long/".repeat(13)}GET`,
      "busy: none",
    ]) {
      expect(dimensionedOutcomeKey(outcome, wrong)).toBeNull();
    }
  });

  it("counts a search source by result and takes no other name", () => {
    const asked = OperationalOutcome.SEARCH_SOURCE_ASKED;
    expect(
      dimensionedOutcomeKey(asked, searchSourceDimension("mojeek", "left-behind")),
    ).toBe(`${asked} [source: mojeek, left-behind]`);
    expect(
      dimensionedOutcomeKey(asked, searchSourceDimension("my query", "delivered")),
    ).toBeNull();
  });

  it("accepts on the server only the keys the client builds", () => {
    const key: DimensionedOutcomeKey = `${PROMPTED} [busy: request+ai-stream]`;
    expect(parseDimensionedOutcome(key, isClientOperationalOutcome)).toBe(key);
    expect(
      parseDimensionedOutcome(
        `${PROMPTED} [busy: ai-stream+request]`,
        isClientOperationalOutcome,
      ),
    ).toBeNull();
    expect(
      parseDimensionedOutcome(
        `${OperationalOutcome.DOM_ADJUSTED} [busy: none]`,
        isClientOperationalOutcome,
      ),
    ).toBeNull();
    expect(
      parseDimensionedOutcome("Made up [busy: none]", isClientOperationalOutcome),
    ).toBeNull();
    expect(
      parseDimensionedOutcome(PROMPTED, isClientOperationalOutcome),
    ).toBeNull();
  });
});
