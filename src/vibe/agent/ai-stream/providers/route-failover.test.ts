/**
 * Mid-stream route failover (prod 2026-12-11, OpenUncensored GLM 5.3
 * Uncensored): OU dropped streams mid-reasoning and the turn ended with a
 * bubble holding only reasoning. A drop before any answer text or tool call
 * sends the request ONCE to the model's next NanoGPT route (never a replay on
 * OU); each provider is billed for what it served. Synthetic providers only,
 * no network.
 */

import { streamText, tool } from "ai";
import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import { OPENUNCENSORED_BASE_URL } from "../../models/model-prices/providers/openuncensored";
import { ApiProvider, upstreamCostToCredits } from "../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../models";
import { createOpenUncensored, takeOpenUncensoredCharge } from "./openuncensored";
import { clearRouteStalls, isRouteStalled } from "./route-stall-breaker";

const OU_ROUTE = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.GLM_5_3_UNCENSORED &&
    option.apiProvider === ApiProvider.OPENUNCENSORED,
);
const NANO_ROUTE = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.GLM_5_3_UNCENSORED &&
    option.apiProvider === ApiProvider.NANO_GPT,
);
const NANO_COST_USD = 0.0021;
const OU_API_ERROR = "[OpenUncensored] API Error";
const DROP_LOG =
  "[OpenUncensored] Stream dropped before any answer: failing over to the next route";

afterEach(() => clearRouteStalls());

function sse(...chunks: ReadonlyArray<object>): string {
  return chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("");
}

const REASONING = {
  choices: [{ index: 0, delta: { reasoning_content: "Thinking it through" } }],
};
const ANSWER = { choices: [{ index: 0, delta: { content: "Partial" } }] };

type OuDrop =
  | "interrupted"
  | "body-terminated"
  | "eof-before-finish"
  | "done-before-finish";

/** An OU stream that sends `chunks`, then drops the way `drop` says. */
function droppedOuBody(
  drop: OuDrop,
  chunks: ReadonlyArray<object>,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let sent = false;
  return new ReadableStream<Uint8Array>({
    pull(controller): void {
      // Erroring a stream discards what is still queued: send the output in
      // one read, drop on the next.
      if (!sent) {
        sent = true;
        controller.enqueue(encoder.encode(sse(...chunks)));
        return;
      }
      if (drop === "interrupted") {
        controller.enqueue(
          encoder.encode(sse({ error: { message: "Model stopped responding" } })),
        );
        controller.close();
      } else if (drop === "body-terminated") {
        controller.error(new TypeError("terminated"));
      } else {
        if (drop === "done-before-finish") {
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        }
        controller.close();
      }
    },
  });
}

const NANO_BODY = `${sse(
  { choices: [{ index: 0, delta: { reasoning_content: "Fresh plan" } }] },
  { choices: [{ index: 0, delta: { content: "Full answer" } }] },
  { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
  {
    choices: [],
    usage: { prompt_tokens: 40, completion_tokens: 12, cost: NANO_COST_USD },
    x_nanogpt_pricing: { costUsd: NANO_COST_USD, currency: "USD" },
  },
)}data: [DONE]\n\n`;

interface Harness {
  ouChatRequests: () => number;
  nanoBodies: () => string[];
  infoMessages: () => string[];
  infoCall: (message: string) => LoggerMetadata | undefined;
  errorMessages: () => string[];
  errorCall: (message: string) => LoggerMetadata | undefined;
  model: ReturnType<ReturnType<typeof createOpenUncensored>["chat"]>;
}

function setup(
  drop: OuDrop,
  chunks: ReadonlyArray<object>,
  ouErrorStatus?: number,
  /** Only the first N OU chat requests fail with ouErrorStatus. */
  ouFailingRequests = Number.POSITIVE_INFINITY,
): Harness {
  if (!OU_ROUTE || !NANO_ROUTE) {
    expect.unreachable("GLM 5.3 Uncensored needs an OpenUncensored and a NanoGPT route");
  }
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info");
  spyOn(logger, "warn").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  let ouChatRequests = 0;
  const nanoBodies: string[] = [];
  const handler = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = String(input);
    if (url.startsWith("https://api.nano-gpt.com/")) {
      nanoBodies.push(typeof init?.body === "string" ? init.body : "");
      return Promise.resolve(
        new Response(NANO_BODY, {
          headers: { "content-type": "text/event-stream", "x-request-id": "nano_fixture_1" },
        }),
      );
    }
    if (url === `${OPENUNCENSORED_BASE_URL}/chat/completions`) {
      ouChatRequests++;
      if (ouErrorStatus && ouChatRequests <= ouFailingRequests) {
        return Promise.resolve(
          new Response("", { status: ouErrorStatus, headers: { via: "1.1 edge" } }),
        );
      }
      return Promise.resolve(
        new Response(droppedOuBody(drop, chunks), {
          headers: {
            "content-type": "text/event-stream",
            "X-OU-Provider": "served-host",
            "x-request-id": `ou_fixture_${ouChatRequests}`,
          },
        }),
      );
    }
    return Promise.resolve(
      Response.json({
        id: OU_ROUTE.providerModel,
        providers: [
          {
            name: "served-host",
            status: "online",
            pricing: { input_per_mtok: 1, output_per_mtok: 2 },
          },
        ],
      }),
    );
  };
  const fetchImpl = Object.assign(handler, { preconnect: fetch.preconnect });
  const provider = createOpenUncensored(
    logger,
    fetchImpl,
    undefined,
    OU_ROUTE,
    fetchImpl,
    NANO_ROUTE,
  );
  return {
    ouChatRequests: () => ouChatRequests,
    nanoBodies: () => nanoBodies,
    infoMessages: () => info.mock.calls.map(([message]) => message),
    infoCall: (message) => info.mock.calls.find(([logged]) => logged === message)?.[1],
    errorMessages: () => error.mock.calls.map(([message]) => message),
    errorCall: (message) => error.mock.calls.find(([logged]) => logged === message)?.[1],
    model: provider.chat(OU_ROUTE.providerModel),
  };
}

async function drain(result: ReturnType<typeof streamText>): Promise<{
  text: string;
  reasoning: string;
  errors: number;
}> {
  let text = "";
  let reasoning = "";
  let errors = 0;
  try {
    for await (const part of result.fullStream) {
      if (part.type === "text-delta") {
        text += part.text;
      } else if (part.type === "reasoning-delta") {
        reasoning += part.text;
      } else if (part.type === "error") {
        errors++;
      }
    }
  } catch {
    // A body the upstream terminated ends the SDK stream itself.
    errors++;
  }
  return { text, reasoning, errors };
}

describe("OpenUncensored mid-stream route failover", () => {
  it.each([
    "interrupted",
    "body-terminated",
    "eof-before-finish",
    "done-before-finish",
  ] as const)(
    "a reasoning-only drop (%s) continues once on NanoGPT and bills each provider",
    async (drop) => {
      const harness = setup(drop, [REASONING]);
      const result = await drain(
        streamText({ model: harness.model, prompt: "fixture", maxRetries: 0 }),
      );

      expect(result.text).toBe("Full answer");
      expect(result.errors).toBe(0);
      // Exactly one failover, no replay on OpenUncensored.
      expect(harness.ouChatRequests()).toBe(1);
      expect(harness.nanoBodies()).toHaveLength(1);
      const nanoRequest = JSON.parse(harness.nanoBodies()[0] ?? "{}");
      expect(nanoRequest.model).toBe(NANO_ROUTE?.providerModel);
      expect(nanoRequest.routing).toBeUndefined();
      expect(nanoRequest.stream).toBe(true);

      // The drop is logged with the dropped route and its elapsed time.
      expect(harness.infoCall(DROP_LOG)).toMatchObject({
        stallKind: drop === "done-before-finish" ? "eof-before-finish" : drop,
        droppedRoute: "served-host",
        failoverRoute: `${ApiProvider.NANO_GPT}:${NANO_ROUTE?.providerModel}`,
        attemptElapsedMs: expect.any(Number),
        reasoningForwarded: true,
      });
      // The dropped route is still held for new turns.
      expect(isRouteStalled({ apiProvider: ApiProvider.OPENUNCENSORED, providerModel: OU_ROUTE?.providerModel ?? "" })).toBe(true);

      const charge = await takeOpenUncensoredCharge(harness.model, "chat-turn");
      // Row 1: what OpenUncensored streamed (reasoning) on its own tariff.
      expect(charge?.requestCount).toBe(1);
      expect(charge?.credits).toBeGreaterThan(0);
      expect(charge?.upstreamCost.providerRequests).toHaveLength(1);
      expect(charge?.upstreamCost.providerRequests?.[0]?.id).toBe("ou_fixture_1");
      // Row 2: what NanoGPT reported for the failover request.
      expect(charge?.failoverCharges).toHaveLength(1);
      const failover = charge?.failoverCharges?.[0];
      expect(failover).toMatchObject({
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: NANO_ROUTE?.providerModel,
        credits: upstreamCostToCredits(NANO_COST_USD, NANO_ROUTE),
        tokens: { inputTokens: 40, outputTokens: 12 },
        providerJob: { providerJobId: "nano_fixture_1" },
        upstreamCost: {
          upstreamCostUsd: NANO_COST_USD,
          fallbackCostUsd: 0,
          billingBasis: "upstream_cost",
          upstreamProvider: ApiProvider.NANO_GPT,
        },
      });
    },
  );

  it.each([
    "interrupted",
    "body-terminated",
    "eof-before-finish",
    "done-before-finish",
  ] as const)(
    "never fails over once answer text went out (%s)",
    async (drop) => {
      const harness = setup(drop, [REASONING, ANSWER]);
      await drain(streamText({ model: harness.model, prompt: "fixture", maxRetries: 0 }));

      expect(harness.nanoBodies()).toHaveLength(0);
      expect(harness.infoMessages()).not.toContain(DROP_LOG);
      const charge = await takeOpenUncensoredCharge(harness.model, "chat-turn");
      expect(charge?.failoverCharges).toEqual([]);
    },
  );

  it("never fails over once a tool call went out", async () => {
    const harness = setup("interrupted", [
      REASONING,
      {
        choices: [
          {
            index: 0,
            delta: {
              tool_calls: [
                {
                  index: 0,
                  id: "call_fixture",
                  type: "function",
                  function: { name: "lookup", arguments: "{}" },
                },
              ],
            },
            finish_reason: "tool_calls",
          },
        ],
      },
    ]);
    const result = streamText({
      model: harness.model,
      prompt: "fixture",
      maxRetries: 0,
      tools: { lookup: tool({ inputSchema: z.object({}) }) },
    });
    let toolCalls = 0;
    await (async (): Promise<void> => {
      for await (const part of result.fullStream) {
        if (part.type === "tool-call") {
          toolCalls++;
        }
      }
    })().catch(() => undefined);

    expect(toolCalls).toBe(1);
    expect(harness.nanoBodies()).toHaveLength(0);
    expect(harness.infoMessages()).not.toContain(DROP_LOG);
  });

  it("a request every SDK attempt of which failed goes once to NanoGPT", async () => {
    const harness = setup("interrupted", [], 503);
    const result = await drain(streamText({ model: harness.model, prompt: "fixture" }));

    expect(result.text).toBe("Full answer");
    expect(result.errors).toBe(0);
    // Three OU attempts (the SDK's default), then exactly one failover.
    expect(harness.ouChatRequests()).toBe(3);
    expect(harness.nanoBodies()).toHaveLength(1);
    expect(
      harness.infoCall(
        "[OpenUncensored] Every attempt failed before a response: failing over to the next route",
      ),
    ).toMatchObject({
      failoverRoute: `${ApiProvider.NANO_GPT}:${NANO_ROUTE?.providerModel}`,
      failedAttempts: 3,
      lastStatus: 503,
    });
    const charge = await takeOpenUncensoredCharge(harness.model, "chat-turn");
    expect(charge?.failoverCharges).toHaveLength(1);
    expect(charge?.failoverCharges?.[0]?.upstreamCost.upstreamCostUsd).toBe(NANO_COST_USD);
  }, 20_000);

  it("failed attempts the failover recovered stay one error row that names the route", async () => {
    // Prod 12-05..12-11 (fcEQJtMe empty-body 503s): a vendor failure stays an
    // error for the vendor report even when NanoGPT answered the turn.
    const harness = setup("interrupted", [], 503);
    await drain(streamText({ model: harness.model, prompt: "fixture" }));

    expect(harness.errorMessages().filter((m) => m === OU_API_ERROR)).toHaveLength(1);
    expect(harness.errorCall(OU_API_ERROR)).toMatchObject({
      status: 503,
      recovered: true,
      retryEvidence: {
        failedAttempts: 3,
        recoveredBy: "failover",
        recoveredRoute: `${ApiProvider.NANO_GPT}:${NANO_ROUTE?.providerModel}`,
      },
    });
    expect(harness.infoMessages()).not.toContain(
      OperationalOutcome.PROVIDER_ATTEMPT_RECOVERED_ON_RETRY,
    );
  }, 20_000);

  it("a key-check 429 the SDK retry recovered stays one error row marked recovered", async () => {
    const harness = setup("eof-before-finish", [ANSWER], 429, 1);
    await drain(streamText({ model: harness.model, prompt: "fixture" }));

    expect(harness.ouChatRequests()).toBeGreaterThanOrEqual(2);
    expect(harness.errorMessages().filter((m) => m === OU_API_ERROR)).toHaveLength(1);
    expect(harness.errorCall(OU_API_ERROR)).toMatchObject({
      status: 429,
      recovered: true,
      retryEvidence: { failedAttempts: 1, recoveredBy: "sdk-retry" },
    });
  }, 20_000);

  it("a failure the SDK never retries stays an error row", async () => {
    const harness = setup("interrupted", [], 400);
    await drain(streamText({ model: harness.model, prompt: "fixture" }));

    expect(harness.ouChatRequests()).toBe(1);
    expect(harness.errorCall(OU_API_ERROR)).toMatchObject({
      status: 400,
      recovered: false,
      retryEvidence: { ending: "not-retried" },
    });
  }, 20_000);

  it("a failed attempt the SDK still retries stays on OpenUncensored", async () => {
    const harness = setup("interrupted", [], 500);
    await drain(streamText({ model: harness.model, prompt: "fixture", maxRetries: 1 }));

    expect(harness.ouChatRequests()).toBe(2);
    expect(harness.nanoBodies()).toHaveLength(0);
  }, 20_000);
});
