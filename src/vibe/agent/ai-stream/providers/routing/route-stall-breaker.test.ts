/**
 * GLM 5.3 Uncensored moves among its configured routes when the route's
 * upstream stalls. The trigger is the
 * evidenced stall the tool-call buffer sees on the wire (prod 2026-12-03..05:
 * OpenUncensored "terminated" bodies after 90-151 s of silence and
 * "stream stalled" error parts), never a timer of ours. Busy answers and our
 * own aborts never open a hold.
 */

import { afterEach, describe, expect, it, mock } from "bun:test";
import type { JSONValue } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import { ApiProvider } from "../../../models/models";
import { ChatModelId, getChatModelForUser } from "../../models";
import { AbortReason, StreamAbortError } from "../../repository/run-state/constants";
import {
  activeProviderAccountHold,
  clearRouteStalls,
  isHeldOnlyByRecoveredFailures,
  isRouteStalled,
  MAX_ESCALATED_ROUTE_STALL_HOLD_MS,
  PROVIDER_BALANCE_REPROBE_MS,
  PROVIDER_HOLD_EPISODE_MS,
  recordProviderAccountHold,
  recordRouteAnswer,
  recordRouteStall,
  ROUTE_STALL_HOLD_MS,
  type RouteStallEvidence,
  bindRouteStallRequester,
  ROUTE_WIDE_STALL_KINDS,
  routeStallRequester,
} from "./route-stall-breaker";
import { withBufferedToolCalls } from "../wire/tool-call-delta-buffer";

const logger = createEndpointLogger(false, defaultLocale);
const encoder = new TextEncoder();

const publicUser: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

const availability: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: false,
  veniceAI: true,
  nanoGPT: true,
  openUncensored: true,
  scrappey: false,
  openAiImages: false,
  openAiStt: false,
  replicate: false,
  falAi: false,
  modelsLab: false,
  edenAiStt: false,
  deepgram: false,
  openAiTts: false,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};

function sse(events: readonly string[]): Response {
  return new Response(
    new ReadableStream<Uint8Array>({
      start(controller): void {
        for (const event of events) {
          controller.enqueue(encoder.encode(event));
        }
        controller.close();
      },
    }),
    { status: 200, headers: { "content-type": "text/event-stream" } },
  );
}

/** A body whose upstream sends some output, then terminates the socket. */
function terminatedSse(events: readonly string[]): Response {
  return new Response(
    new ReadableStream<Uint8Array>({
      start(controller): void {
        for (const event of events) {
          controller.enqueue(encoder.encode(event));
        }
        controller.error(new TypeError("terminated"));
      },
    }),
    { status: 200, headers: { "content-type": "text/event-stream" } },
  );
}

function data(payload: Record<string, JSONValue>): string {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

const partial = data({
  id: "gen-1",
  choices: [{ index: 0, delta: { content: "Partial." }, finish_reason: null }],
});
const stalled = data({ error: { message: "stream stalled (ReadTimeout)" } });
const busy = data({ error: { message: "Provider overloaded, please retry" } });
const timedOut = data({ error: { message: "Request timed out" } });
const openUncensoredGlm = {
  apiProvider: ApiProvider.OPENUNCENSORED,
  providerModel: "glm-5.3-uncensored",
};

function glmRoute(): { apiProvider: ApiProvider; providerModel: string } {
  const route = getChatModelForUser(
    ChatModelId.GLM_5_3_UNCENSORED,
    publicUser,
    availability,
    (option) => isRouteStalled(option),
  );
  return { apiProvider: route.apiProvider, providerModel: route.providerModel };
}

/** Pipe one OpenUncensored attempt through the buffer like the provider does. */
async function streamOpenUncensored(
  upstream: Response,
): Promise<RouteStallEvidence[]> {
  const seen: RouteStallEvidence[] = [];
  await withBufferedToolCalls(upstream, {
    provider: "OpenUncensored",
    requiresTerminalEvent: true,
    logger,
    onUpstreamStall: (evidence) => {
      seen.push(evidence);
      recordRouteStall(
        ApiProvider.OPENUNCENSORED,
        "glm-5.3-uncensored",
        evidence,
      );
    },
  })
    .text()
    .catch(() => "");
  return seen;
}

afterEach(() => {
  clearRouteStalls();
});

describe("GLM 5.3 Uncensored route failover on an evidenced stall", () => {
  it("returns to OpenUncensored, never to another build, when NanoGPT fails too", () => {
    // OpenUncensored leads since 1c38cfddec; NanoGPT GLM is the first fallback.
    expect(glmRoute()).toEqual(openUncensoredGlm);
    recordRouteStall(ApiProvider.NANO_GPT, "z-ai/glm-5.3-uncensored", {
      kind: "malformed-before-output",
    });
    recordRouteStall(ApiProvider.OPENUNCENSORED, "glm-5.3-uncensored", {
      kind: "interrupted",
    });
    expect(glmRoute()).toEqual(openUncensoredGlm);
  });

  it("fails over to NanoGPT after OpenUncensored reports a stalled stream", async () => {
    const seen = await streamOpenUncensored(sse([partial, stalled]));
    expect(seen.map((evidence) => evidence.kind)).toEqual(["interrupted"]);
    expect(glmRoute()).toEqual({
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "z-ai/glm-5.3-uncensored",
    });
  });

  it("fails over when the OpenUncensored body is terminated upstream", async () => {
    const seen = await streamOpenUncensored(terminatedSse([partial]));
    expect(seen.map((evidence) => evidence.kind)).toEqual(["body-terminated"]);
    expect(glmRoute().apiProvider).toBe(ApiProvider.NANO_GPT);
  });

  it("fails over when the stream ends before its terminal event", async () => {
    const seen = await streamOpenUncensored(sse([partial]));
    expect(seen.map((evidence) => evidence.kind)).toEqual([
      "eof-before-finish",
    ]);
    expect(glmRoute().apiProvider).toBe(ApiProvider.NANO_GPT);
  });

  it("fails over after an in-band upstream timeout part mid-stream", async () => {
    const seen = await streamOpenUncensored(sse([partial, timedOut]));
    expect(seen.map((evidence) => evidence.kind)).toEqual(["upstream-timeout"]);
    expect(glmRoute().apiProvider).toBe(ApiProvider.NANO_GPT);
  });

  it("keeps the first route when every route stalled", () => {
    const routes = [
      [ApiProvider.OPENUNCENSORED, "glm-5.3-uncensored"],
      [ApiProvider.NANO_GPT, "z-ai/glm-5.3-uncensored"],
    ] as const;
    for (const [apiProvider, providerModel] of routes) {
      recordRouteStall(apiProvider, providerModel, { kind: "interrupted" });
    }
    expect(glmRoute()).toEqual(openUncensoredGlm);
  });

  it("re-admits NanoGPT once the hold after its last stall passed", () => {
    const now = Date.now();
    recordRouteStall(ApiProvider.OPENUNCENSORED, "glm-5.3-uncensored", {
      kind: "interrupted",
    });
    recordRouteStall(
      ApiProvider.NANO_GPT,
      "z-ai/glm-5.3-uncensored",
      { kind: "interrupted" },
      now - ROUTE_STALL_HOLD_MS - 1,
    );
    expect(glmRoute().apiProvider).toBe(ApiProvider.NANO_GPT);
  });

  it("fails over once the busy retry answered busy as well", async () => {
    // Prod 2026-12-07 22:34-22:49: both attempts of six requests in a row
    // answered "service temporarily unavailable".
    const unavailable = data({
      error: {
        message:
          "The requested service is temporarily unavailable. Please try again later.",
      },
    });
    const resend = mock(async () => sse([unavailable]));
    const seen: RouteStallEvidence[] = [];
    await withBufferedToolCalls(sse([unavailable]), {
      provider: "OpenUncensored",
      requiresTerminalEvent: true,
      logger,
      retry: {
        resend,
        replaceVisible: true,
        signal: new AbortController().signal,
      },
      onUpstreamStall: (evidence) => {
        seen.push(evidence);
        recordRouteStall(
          ApiProvider.OPENUNCENSORED,
          "glm-5.3-uncensored",
          evidence,
        );
      },
    })
      .text()
      .catch(() => "");
    expect(resend).toHaveBeenCalledTimes(1);
    expect(seen.map((evidence) => evidence.kind)).toEqual(["busy-on-retry"]);
    expect(glmRoute().apiProvider).toBe(ApiProvider.NANO_GPT);
  });

  it("fails over once the malformed-tool-call re-send was malformed as well", async () => {
    const malformed = data({
      error: {
        message:
          "Partial response received, but the final tool call was malformed and was not executed.",
      },
    });
    const resend = mock(async () => sse([malformed]));
    const seen: RouteStallEvidence[] = [];
    await withBufferedToolCalls(sse([malformed]), {
      provider: "NanoGPT",
      requiresTerminalEvent: true,
      logger,
      retry: {
        resend,
        replaceVisible: true,
        signal: new AbortController().signal,
      },
      onUpstreamStall: (evidence) => {
        seen.push(evidence);
      },
    })
      .text()
      .catch(() => "");
    expect(resend).toHaveBeenCalledTimes(1);
    // The re-send decides: only its own failure holds the route.
    expect(seen.map((evidence) => evidence.kind)).toEqual([
      "malformed-on-retry",
    ]);
  });

  it("keeps the route when the busy retry answered", async () => {
    const resend = mock(async () =>
      sse([
        partial,
        data({
          id: "gen-2",
          choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
        }),
        "data: [DONE]\n\n",
      ]),
    );
    const seen: RouteStallEvidence[] = [];
    await withBufferedToolCalls(sse([busy]), {
      provider: "OpenUncensored",
      requiresTerminalEvent: true,
      logger,
      retry: {
        resend,
        replaceVisible: true,
        signal: new AbortController().signal,
      },
      onUpstreamStall: (evidence) => {
        seen.push(evidence);
      },
    })
      .text()
      .catch(() => "");
    expect(resend).toHaveBeenCalledTimes(1);
    expect(seen).toEqual([]);
    expect(isRouteStalled(openUncensoredGlm)).toBe(false);
  });

  it("never opens a hold for a busy answer or a user stop", async () => {
    expect(await streamOpenUncensored(sse([busy]))).toEqual([]);

    const controller = new AbortController();
    controller.abort(new StreamAbortError(AbortReason.USER_CANCELLED));
    const resend = mock(async () => sse([]));
    const seen: RouteStallEvidence[] = [];
    await withBufferedToolCalls(terminatedSse([partial]), {
      provider: "OpenUncensored",
      requiresTerminalEvent: true,
      logger,
      retry: { resend, replaceVisible: true, signal: controller.signal },
      onUpstreamStall: (evidence) => {
        seen.push(evidence);
      },
    })
      .text()
      .catch(() => "");
    expect(seen).toEqual([]);
    expect(isRouteStalled(openUncensoredGlm)).toBe(false);
  });
  it("holds every route of a provider whose account refuses, one episode", () => {
    clearRouteStalls();
    const now = Date.now();
    const refusal = {
      status: 402,
      statusText: "Payment Required",
      body: '{"code":"insufficient_balance"}',
      contentType: "application/json",
    };
    const first = recordProviderAccountHold(
      ApiProvider.NANO_GPT,
      {
        reason: "insufficient-balance",
        until: now + PROVIDER_BALANCE_REPROBE_MS,
        refusal,
      },
      now,
    );
    expect(first.opened).toBe(true);
    expect(
      isRouteStalled(
        { apiProvider: ApiProvider.NANO_GPT, providerModel: "any-model" },
        now + 1,
      ),
    ).toBe(true);
    expect(
      isRouteStalled(
        { apiProvider: ApiProvider.OPENUNCENSORED, providerModel: "any-model" },
        now + 1,
      ),
    ).toBe(false);
    // The re-probe fails again a few minutes later: same episode, no warn.
    const reprobe = now + PROVIDER_BALANCE_REPROBE_MS + 5_000;
    expect(
      activeProviderAccountHold(ApiProvider.NANO_GPT, reprobe),
    ).toBeUndefined();
    const again = recordProviderAccountHold(
      ApiProvider.NANO_GPT,
      {
        reason: "insufficient-balance",
        until: reprobe + PROVIDER_BALANCE_REPROBE_MS,
        refusal,
      },
      reprobe,
    );
    expect(again.opened).toBe(false);
    expect(again.hold.episodeStartedAt).toBe(now);
    // A new day's refusal after a quiet hour is a new episode.
    const later =
      reprobe + PROVIDER_HOLD_EPISODE_MS + PROVIDER_BALANCE_REPROBE_MS;
    expect(
      recordProviderAccountHold(
        ApiProvider.NANO_GPT,
        { reason: "insufficient-balance", until: later + 60_000, refusal },
        later,
      ).opened,
    ).toBe(true);
    clearRouteStalls();
  });

  it("escalates repeated upstream-overloaded holds within the stall window to the full hold", () => {
    clearRouteStalls();
    const route = {
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "xiaomi/mimo-v2.6-flash-abliterated",
    };
    const t0 = 1_000_000;
    const first = recordRouteStall(
      route.apiProvider,
      route.providerModel,
      { kind: "upstream-overloaded", holdMs: 60_000 },
      t0,
    );
    expect(first.holdMs).toBe(60_000);
    expect(isRouteStalled(route, t0 + 30_000)).toBe(true);
    expect(isRouteStalled(route, t0 + 60_001)).toBe(false);

    // Re-probe immediately hits overload again: escalate to ROUTE_STALL_HOLD_MS.
    const second = recordRouteStall(
      route.apiProvider,
      route.providerModel,
      { kind: "upstream-overloaded", holdMs: 60_000 },
      t0 + 65_000,
    );
    expect(second.stalls).toBe(2);
    expect(second.holdMs).toBe(ROUTE_STALL_HOLD_MS);
    expect(isRouteStalled(route, t0 + 65_000 + 120_000)).toBe(true);
    expect(isRouteStalled(route, t0 + 65_000 + ROUTE_STALL_HOLD_MS + 1)).toBe(
      false,
    );
    clearRouteStalls();
  });

  it("doubles route stall hold on failed re-probes up to MAX_ESCALATED_ROUTE_STALL_HOLD_MS", () => {
    clearRouteStalls();
    const route = {
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "z-ai/glm-5.3-uncensored",
    };
    const t0 = 2_000_000;
    const first = recordRouteStall(
      route.apiProvider,
      route.providerModel,
      { kind: "malformed-before-output" },
      t0,
    );
    expect(first.holdMs).toBe(ROUTE_STALL_HOLD_MS);

    // Hold expires and immediate re-probe fails -> doubles to 30 min.
    const t1 = t0 + ROUTE_STALL_HOLD_MS + 5_000;
    expect(isRouteStalled(route, t1)).toBe(false);
    const second = recordRouteStall(
      route.apiProvider,
      route.providerModel,
      { kind: "malformed-before-output" },
      t1,
    );
    expect(second.holdMs).toBe(ROUTE_STALL_HOLD_MS * 2);
    expect(second.stalls).toBe(2);

    // Second re-probe fails -> doubles to 60 min cap.
    const t2 = t1 + ROUTE_STALL_HOLD_MS * 2 + 5_000;
    expect(isRouteStalled(route, t2)).toBe(false);
    const third = recordRouteStall(
      route.apiProvider,
      route.providerModel,
      { kind: "busy-on-retry" },
      t2,
    );
    expect(third.holdMs).toBe(MAX_ESCALATED_ROUTE_STALL_HOLD_MS);

    // After a long healthy period past the retention window, resets to base hold.
    const t3 = t2 + MAX_ESCALATED_ROUTE_STALL_HOLD_MS + ROUTE_STALL_HOLD_MS + 1;
    expect(isRouteStalled(route, t3)).toBe(false);
    const fresh = recordRouteStall(
      route.apiProvider,
      route.providerModel,
      { kind: "malformed-before-output" },
      t3,
    );
    expect(fresh.holdMs).toBe(ROUTE_STALL_HOLD_MS);
    expect(fresh.stalls).toBe(1);
    clearRouteStalls();
  });

  it("holds a route when a malformed-tool-call retry ends in busy", async () => {
    clearRouteStalls();
    const seen: RouteStallEvidence[] = [];
    const malformedChunk = data({
      error: {
        code: "malformed_tool_call",
        message:
          "Partial response received, but the final tool call was malformed.",
      },
    });
    const busyChunk = data({
      error: {
        message: "Service temporarily unavailable. Please try again later.",
      },
    });
    const stream = withBufferedToolCalls(sse([partial, malformedChunk]), {
      provider: "NanoGPT",
      providerModel: "z-ai/glm-5.3-uncensored",
      logger,
      onUpstreamStall: (evidence) => {
        seen.push(evidence);
      },
      retry: {
        replaceVisible: true,
        resend: async () => sse([busyChunk]),
      },
    });
    await stream.text();
    expect(seen.map((e) => e.kind)).toContain("busy-on-retry");
    clearRouteStalls();
  });
});

describe("request-scoped failures never hold a route for everyone (prod 2026-12-14 19:41)", () => {
  const terra = {
    apiProvider: ApiProvider.NANO_GPT,
    providerModel: "openai/gpt-6.1-terra",
  };

  it("holds the route only for the requester until a second requester fails", () => {
    clearRouteStalls();
    const now = 1_000_000;
    const first = recordRouteStall(
      terra.apiProvider,
      terra.providerModel,
      { kind: "upstream-empty-after-retries", requester: "thread-a" },
      now,
    );
    expect(first.scope).toBe("requester");
    expect(isRouteStalled(terra, now + 1)).toBe(false);
    expect(isRouteStalled(terra, now + 1, "thread-b")).toBe(false);
    expect(isRouteStalled(terra, now + 1, "thread-a")).toBe(true);

    // The same thread failing again is still one requester.
    recordRouteStall(
      terra.apiProvider,
      terra.providerModel,
      { kind: "provider-terms-refused", requester: "thread-a" },
      now + 10,
    );
    expect(isRouteStalled(terra, now + 11)).toBe(false);

    // A second, different thread inside the window: route-wide evidence.
    const second = recordRouteStall(
      terra.apiProvider,
      terra.providerModel,
      { kind: "eof-before-finish", requester: "thread-b" },
      now + 20,
    );
    expect(second.scope).toBe("route");
    expect(isRouteStalled(terra, now + 21)).toBe(true);
    clearRouteStalls();
  });

  it("ends a requester's hold once the route answers their later request", () => {
    clearRouteStalls();
    const now = 1_500_000;
    const { apiProvider, providerModel } = terra;
    const fail = (requester: string): void => {
      recordRouteStall(
        apiProvider,
        providerModel,
        { kind: "malformed-on-retry", requester },
        now,
      );
    };
    fail("thread-a");
    // This answer was already running when the other request failed.
    recordRouteAnswer(apiProvider, providerModel, "thread-a", 500, now + 100);
    expect(isRouteStalled(terra, now + 101, "thread-a")).toBe(true);
    recordRouteAnswer(apiProvider, providerModel, "thread-b", 50, now + 200);
    expect(isRouteStalled(terra, now + 201, "thread-a")).toBe(true);
    recordRouteAnswer(apiProvider, providerModel, "thread-a", 50, now + 200);
    expect(isRouteStalled(terra, now + 201, "thread-a")).toBe(false);
    clearRouteStalls();
  });

  it("does not hold a route for everyone while it answers others", () => {
    clearRouteStalls();
    const minute = 60_000;
    const { apiProvider, providerModel } = terra;
    const fail = (
      requester: string,
      at: number,
      kind: RouteStallEvidence["kind"] = "body-terminated",
    ): string =>
      recordRouteStall(apiProvider, providerModel, { kind, requester }, at)
        .scope;
    // Two chats fail 5 minutes apart, a third one is answered in between.
    expect(fail("thread-a", minute, "malformed-on-retry")).toBe("requester");
    recordRouteAnswer(apiProvider, providerModel, "thread-c", 50, 2 * minute);
    expect(fail("thread-b", 6 * minute)).toBe("requester");
    expect(isRouteStalled(terra, 6 * minute + 1, "thread-c")).toBe(false);
    expect(isRouteStalled(terra, 6 * minute + 1, "thread-a")).toBe(true);

    // No answer since thread-b failed: now it is the route.
    expect(fail("thread-d", 7 * minute)).toBe("route");
    // An answer that was already running proves nothing, a later one does.
    recordRouteAnswer(
      apiProvider,
      providerModel,
      "thread-c",
      2 * minute,
      8 * minute,
    );
    expect(isRouteStalled(terra, 8 * minute, "thread-c")).toBe(true);
    recordRouteAnswer(apiProvider, providerModel, undefined, 50, 9 * minute);
    expect(isRouteStalled(terra, 9 * minute, "thread-c")).toBe(false);
    expect(isRouteStalled(terra, 9 * minute, "thread-d")).toBe(true);

    // What the vendor states about the route outlives one answer.
    expect(fail("thread-a", 10 * minute, "upstream-overloaded")).toBe("route");
    recordRouteAnswer(apiProvider, providerModel, "thread-c", 50, 11 * minute);
    expect(isRouteStalled(terra, 11 * minute, "thread-c")).toBe(true);
    clearRouteStalls();
  });

  it("reports an answer of the route, never one of the next route", async () => {
    const answer = [
      partial,
      data({
        id: "gen-2",
        choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
      }),
      "data: [DONE]\n\n",
    ];
    const onRouteAnswer = mock((elapsedMs: number) => elapsedMs);
    const read = (first: string[]): Promise<string> =>
      withBufferedToolCalls(sse(first), {
        provider: "NanoGPT",
        requiresTerminalEvent: true,
        logger,
        failover: { route: "next:route", start: async () => sse(answer) },
        onRouteAnswer,
      }).text();
    await read([busy]);
    expect(onRouteAnswer).toHaveBeenCalledTimes(0);
    await read(answer);
    expect(onRouteAnswer).toHaveBeenCalledTimes(1);
  });

  it("forgets a requester's failure after the hold window", () => {
    clearRouteStalls();
    const now = 2_000_000;
    recordRouteStall(
      terra.apiProvider,
      terra.providerModel,
      { kind: "interrupted", requester: "thread-a" },
      now,
    );
    const later = now + ROUTE_STALL_HOLD_MS;
    expect(isRouteStalled(terra, later, "thread-a")).toBe(false);
    recordRouteStall(
      terra.apiProvider,
      terra.providerModel,
      { kind: "interrupted", requester: "thread-b" },
      later,
    );
    expect(isRouteStalled(terra, later + 1)).toBe(false);
    clearRouteStalls();
  });

  it("holds at once on route-wide evidence (overload, plan, key, front proxy)", () => {
    for (const kind of ROUTE_WIDE_STALL_KINDS) {
      clearRouteStalls();
      const record = recordRouteStall(
        terra.apiProvider,
        terra.providerModel,
        { kind, requester: "thread-a" },
        3_000_000,
      );
      expect(record.scope).toBe("route");
      expect(isRouteStalled(terra, 3_000_001)).toBe(true);
    }
    clearRouteStalls();
  });

  it("names the requester bound to a request's logger", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    expect(routeStallRequester(logger)).toBeUndefined();
    bindRouteStallRequester(logger, "thread-a");
    expect(routeStallRequester(logger)).toBe("thread-a");
  });
});


it("keeps the existing vendor hold when an in-flight request ends with a shorter refusal", () => {
  const { apiProvider, providerModel } = openUncensoredGlm;
  const now = 100_000;
  recordRouteStall(apiProvider, providerModel, {
    kind: "upstream-overloaded",
    holdMs: MAX_ESCALATED_ROUTE_STALL_HOLD_MS * 2,
  }, now);
  recordRouteStall(apiProvider, providerModel, {
    kind: "upstream-overloaded",
    holdMs: 60_000,
  }, now + 30_000);
  const end = now + MAX_ESCALATED_ROUTE_STALL_HOLD_MS * 2;
  expect(isRouteStalled(openUncensoredGlm, end - 1)).toBe(true);
  expect(isRouteStalled(openUncensoredGlm, end)).toBe(false);
});

describe("failures the turn recovers from (prod 2026-12-31)", () => {
  const flash = {
    apiProvider: ApiProvider.NANO_GPT,
    providerModel: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
  };

  it("names a hold for malformed tool calls, for a thread and for all", () => {
    clearRouteStalls();
    const now = 1_000_000;
    const fail = (requester: string, at: number): void => {
      recordRouteStall(
        flash.apiProvider,
        flash.providerModel,
        { kind: "malformed-on-retry", requester },
        at,
      );
    };
    expect(isHeldOnlyByRecoveredFailures(flash, now, "thread-a")).toBe(false);
    fail("thread-a", now);
    expect(isHeldOnlyByRecoveredFailures(flash, now + 1, "thread-a")).toBe(true);
    fail("thread-b", now + 2);
    expect(isHeldOnlyByRecoveredFailures(flash, now + 3, "thread-c")).toBe(true);
    clearRouteStalls();
  });

  it("keeps the hold of a route that broke off or is overloaded", () => {
    clearRouteStalls();
    const now = 1_000_000;
    recordRouteStall(
      flash.apiProvider,
      flash.providerModel,
      { kind: "eof-before-finish", requester: "thread-a" },
      now,
    );
    expect(isHeldOnlyByRecoveredFailures(flash, now + 1, "thread-a")).toBe(
      false,
    );
    clearRouteStalls();
    recordRouteStall(
      flash.apiProvider,
      flash.providerModel,
      { kind: "upstream-overloaded", requester: "thread-a" },
      now,
    );
    expect(isHeldOnlyByRecoveredFailures(flash, now + 1, "thread-a")).toBe(
      false,
    );
    clearRouteStalls();
  });
});
