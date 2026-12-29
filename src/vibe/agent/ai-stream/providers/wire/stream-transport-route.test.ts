/**
 * Every timed provider attempt names the route that served it. A failover
 * turn sends through one timed fetch to several APIs (NanoGPT, then
 * OpenUncensored), so the request URL decides the provider per attempt.
 */

import { expect, it } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { OPENUNCENSORED_BASE_URL } from "../../../models/model-prices/providers/openuncensored";
import { ApiProvider } from "../../../models/models";
import { TurnTiming } from "../../repository/timing/turn-timing";
import {
  ledgerTurnTimingSchema,
  turnTimingSchema,
} from "../../repository/timing/turn-timing-schema";
import {
  gatedFetch,
  ProviderConcurrencyGate,
} from "./provider-concurrency-gate";
import { reportWireOutput, waitForProviderStream } from "./stream-transport";

const encoder = new TextEncoder();

function replay(requestId: string | null, status: number): typeof globalThis.fetch {
  return Object.assign(
    async (): Promise<Response> =>
      new Response(status === 200 ? encoder.encode("data: {}\n\n") : "busy", {
        status,
        headers: {
          "content-type": "text/event-stream",
          ...(requestId ? { "x-request-id": requestId } : {}),
        },
      }),
    { preconnect: fetch.preconnect },
  );
}

async function send(
  fetchImpl: typeof globalThis.fetch,
  url: string,
  model: string,
  output: boolean,
): Promise<void> {
  const response = await fetchImpl(url, {
    method: "POST",
    body: JSON.stringify({ stream: true, model, messages: [] }),
  });
  if (response.body && output) {
    reportWireOutput(response.body, "text");
  }
  await response.text();
}

it("records provider, wire model and request id per attempt across a route failover", async () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  // The turn's own route is NanoGPT; its failover client shares the timed fetch.
  let call = 0;
  const fetchImpl = waitForProviderStream(
    Object.assign(
      (input: RequestInfo | URL, init?: BunFetchRequestInit): Promise<Response> =>
        call++ === 0
          ? replay("nano-req-1", 503)(input, init)
          : replay("ou-req-2", 200)(input, init),
      { preconnect: fetch.preconnect },
    ),
    timing,
    ApiProvider.NANO_GPT,
  );
  await send(fetchImpl, "https://api.nano-gpt.com/api/v1/chat/completions", "glm-nano-wire", false);
  await send(fetchImpl, `${OPENUNCENSORED_BASE_URL}/chat/completions`, "glm-ou-wire", true);

  const snapshot = timing.snapshot();
  expect(turnTimingSchema.safeParse(snapshot).success).toBe(true);
  expect(snapshot.steps[0]?.attempts).toEqual([
    expect.objectContaining({
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "glm-nano-wire",
      httpStatus: 503,
    }),
    expect.objectContaining({
      apiProvider: ApiProvider.OPENUNCENSORED,
      providerModel: "glm-ou-wire",
      httpStatus: 200,
      firstOutputAtMs: expect.any(Number),
    }),
  ]);
  expect(snapshot.steps[0]?.attempts[0]?.firstOutputAtMs).toBeUndefined();

  const ledger = timing.ledgerSummary();
  expect(ledgerTurnTimingSchema.safeParse(ledger).success).toBe(true);
  expect(
    ledger.attempts.map((attempt) => [attempt.step, attempt.apiProvider, attempt.providerRequestId]),
  ).toEqual([
    [0, ApiProvider.NANO_GPT, "nano-req-1"],
    [0, ApiProvider.OPENUNCENSORED, "ou-req-2"],
  ]);
  // Users read message metadata: the provider's request id stays off it.
  expect(JSON.stringify(snapshot)).not.toContain("req-");
});

it("falls back to the factory's provider for a host it does not know", async () => {
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const fetchImpl = waitForProviderStream(replay(null, 200), timing, ApiProvider.UNCENSORED_AI);
  await send(fetchImpl, "https://functions.example.test/v1/chat", "uncensored-wire", false);
  expect(timing.snapshot().steps[0]?.attempts[0]).toMatchObject({
    apiProvider: ApiProvider.UNCENSORED_AI,
    providerModel: "uncensored-wire",
  });
  expect(timing.ledgerSummary().attempts[0]?.providerRequestId).toBeUndefined();
});

it("reads older stored timing without the route fields and drops a malformed one alone", () => {
  const stored = {
    version: 1,
    totalMs: 900,
    phases: {},
    steps: [
      {
        index: 0,
        startedAtMs: 10,
        attempts: [{ sentAtMs: 12, headersAtMs: 300 }, { sentAtMs: 400, apiProvider: 7 }],
      },
    ],
  };
  const parsed = turnTimingSchema.safeParse(stored);
  expect(parsed.success).toBe(true);
  expect(parsed.data?.steps[0]?.attempts[1]).toEqual({ sentAtMs: 400, apiProvider: undefined });
});

it("sees wire output the stream processor reports on a concurrency-gated body", async () => {
  // Prod 2026-12-19 4P9fw0YCjAbCr5SP: uncensored.ai requests go through the
  // provider gate, whose body wrapper hid every text frame from the timing.
  const timing = new TurnTiming(performance.now());
  timing.startStep(0);
  const timed = waitForProviderStream(
    replay("ua-req-1", 200),
    timing,
    ApiProvider.UNCENSORED_AI,
  );
  const sendGated = gatedFetch(
    timed,
    new ProviderConcurrencyGate({ provider: "fixture", maxQueued: 1 }),
    async () => false,
    createEndpointLogger(false, "en-GLOBAL"),
  );
  const gated = Object.assign(
    (input: RequestInfo | URL, init?: RequestInit): Promise<Response> =>
      sendGated(input, init, "uncensored-lm"),
    { preconnect: fetch.preconnect },
  );
  await send(gated, "https://uncensored.fixture/v1/chat/completions", "uncensored-lm", true);
  expect(timing.snapshot().steps[0]?.attempts).toEqual([
    expect.objectContaining({
      apiProvider: ApiProvider.UNCENSORED_AI,
      firstOutputAtMs: expect.any(Number),
    }),
  ]);
});
