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

import { OPENUNCENSORED_BASE_URL } from "../../../models/model-prices/providers/openuncensored";
import { ApiProvider, calculateCreditCost, upstreamCostToCredits } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { TurnTiming } from "../../repository/timing/turn-timing";
import { AIML_API_BASE_URL, createAimlApi } from "../aiml-api";
import {
  createNanoGPT,
  nanoGptRouteFailoversStarted,
  takeNanoGptRouteFailoverCharges,
} from "../nano-gpt/nano-gpt";
import {
  ATTEMPT_REPLACE_HEADER,
  attemptReplacedMarkerSchema,
  ROUTE_FAILOVER_RULE,
} from "../openrouter/replacement-attempts";
import { createOpenUncensored, takeOpenUncensoredCharge } from "../openuncensored/openuncensored";
import type { AbsorbedChargeRecorder } from "../../provider-costs/recorder";
import { RouteFailoverAttempts } from "./route-failover";
import { clearRouteStalls, isRouteStalled } from "./route-stall-breaker";
import {
  reportWireOutput,
  waitForProviderStream,
} from "../wire/stream-transport";
import { createVeniceAI } from "../venice-ai";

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
  "[OpenUncensored] Stream dropped: failing over to the next route";

it("settles a NanoGPT quote at its token tariff when OpenUncensored serves the fallback", async () => {
  expect(OU_ROUTE).toBeDefined();
  expect(NANO_ROUTE).toBeDefined();
  if (!OU_ROUTE || !NANO_ROUTE) {
    return;
  }
  const input = 40;
  const output = 12;
  const usd = 0.0017;
  const body = sse({
    choices: [{ index: 0, delta: { content: "Answer" }, finish_reason: "stop" }],
    usage: { prompt_tokens: input, completion_tokens: output, cost: usd },
  }) + "data: [DONE]\n\n";
  const attempts = new RouteFailoverAttempts(
    OU_ROUTE,
    () => Promise.resolve(new Response(body, {
      headers: { "content-type": "text/event-stream", "x-request-id": "ou_fixture" },
    })),
    createEndpointLogger(false, defaultLocale),
  );
  const response = await attempts.start("{}", undefined);
  await response.text();

  expect(attempts.finishedCredits("headless-turn")).toBe(upstreamCostToCredits(usd, OU_ROUTE));
  const [settled] = attempts.take("headless-turn", [], NANO_ROUTE);
  expect(settled?.credits).toBe(calculateCreditCost(NANO_ROUTE, input, output));
  expect(settled?.upstreamCost.upstreamCostUsd).toBe(usd);
});

it.each([200, 503])("uses the cheaper wire route first and retains recovery after HTTP %i", async (status) => {
  const routes = chatModelOptionsPool.filter(
    (route) => route.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
  );
  const shown = routes.find((route) => route.apiProvider === ApiProvider.NANO_GPT);
  const cheaper = routes.find((route) => route.apiProvider === ApiProvider.COMPUTE_CHEAP);
  const dearer = routes.find((route) => route.apiProvider === ApiProvider.OPENUNCENSORED);
  if (!shown || !cheaper || !dearer) {
    expect.unreachable("The three same-model routes must be in the catalog");
  }
  const receipt = 0.01983366;
  const calls: ApiProvider[] = [];
  const answer = (cost?: number): string =>
    sse({
      choices: [{ index: 0, delta: { content: "Answer" }, finish_reason: "stop" }],
      usage: { prompt_tokens: 58_714, completion_tokens: 347, cost },
    }) + "data: [DONE]\n\n";
  const attempts = new RouteFailoverAttempts(
    cheaper,
    () => {
      calls.push(cheaper.apiProvider);
      return Promise.resolve(new Response(status === 200 ? answer() : "", { status }));
    },
    createEndpointLogger(false, defaultLocale),
    undefined,
    [{
      route: dearer,
      send: () => {
        calls.push(dearer.apiProvider);
        return Promise.resolve(new Response(answer(receipt)));
      },
    }],
  );
  await (await attempts.start("{}", undefined)).text();
  const charges = attempts.take("chat-turn", [], shown);
  expect(charges).toHaveLength(1);
  if (status === 200) {
    expect(calls).toEqual([ApiProvider.COMPUTE_CHEAP]);
    expect(charges[0]?.credits).toBeLessThan(1.271674);
  } else {
    expect(calls).toEqual([ApiProvider.COMPUTE_CHEAP, ApiProvider.OPENUNCENSORED]);
    expect(charges[0]?.upstreamCost.upstreamCostUsd).toBe(receipt);
    expect(charges[0]?.credits).toBe(1.271674);
  }
});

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
  | "done-before-finish"
  /** Not a drop: a clean stop that answered nothing. */
  | "empty-stop";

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
      if (drop === "empty-stop") {
        controller.enqueue(
          encoder.encode(
            `${sse({
              choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
              usage: { prompt_tokens: 40, completion_tokens: 900 },
              ou: { cost_usd: 0.04 },
            })}data: [DONE]\n\n`,
          ),
        );
        controller.close();
      } else if (drop === "interrupted") {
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
  /** The end user each NanoGPT request named. */
  nanoEndUsers: () => (string | null)[];
  infoMessages: () => string[];
  infoCall: (message: string) => LoggerMetadata | undefined;
  errorMessages: () => string[];
  errorCall: (message: string) => LoggerMetadata | undefined;
  model: ReturnType<ReturnType<typeof createOpenUncensored>["chat"]>;
  /** Absorbed provider charges recorded (provider-cut requests). */
  absorbed: Parameters<AbsorbedChargeRecorder>[0][];
}

const END_USER_ID = "a".repeat(64);

function setup(
  drop: OuDrop,
  chunks: ReadonlyArray<object>,
  ouErrorStatus?: number | "reset",
  /** Only the first N OU chat requests fail with ouErrorStatus. */
  ouFailingRequests = Number.POSITIVE_INFINITY,
  nanoBody = NANO_BODY,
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
  const nanoEndUsers: (string | null)[] = [];
  const handler = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = String(input);
    if (url.startsWith("https://api.nano-gpt.com/")) {
      nanoBodies.push(typeof init?.body === "string" ? init.body : "");
      nanoEndUsers.push(new Headers(init?.headers).get("x-end-user-id"));
      return Promise.resolve(
        new Response(nanoBody, {
          headers: { "content-type": "text/event-stream", "x-request-id": "nano_fixture_1" },
        }),
      );
    }
    if (url === `${OPENUNCENSORED_BASE_URL}/chat/completions`) {
      ouChatRequests++;
      if (ouErrorStatus && ouChatRequests <= ouFailingRequests) {
        if (ouErrorStatus === "reset") {
          return Promise.reject(
            new TypeError("fetch failed", {
              cause: Object.assign(new Error("Connection reset"), {
                code: "ECONNRESET",
              }),
            }),
          );
        }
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
  const absorbed: Parameters<AbsorbedChargeRecorder>[0][] = [];
  const provider = createOpenUncensored(
    logger,
    fetchImpl,
    undefined,
    OU_ROUTE,
    fetchImpl,
    NANO_ROUTE,
    (charge) => {
      absorbed.push(charge);
      return Promise.resolve();
    },
    END_USER_ID,
  );
  return {
    absorbed,
    ouChatRequests: () => ouChatRequests,
    nanoBodies: () => nanoBodies,
    nanoEndUsers: () => nanoEndUsers,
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
      expect(harness.nanoEndUsers()).toEqual([END_USER_ID]);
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
      // OpenUncensored cut its request: the user pays nothing for it. It is
      // absorbed provider cost (one row, its streamed reasoning on its own
      // tariff) and stays off the turn's ledger row.
      expect(charge?.requestCount).toBe(0);
      expect(charge?.credits).toBe(0);
      expect(charge?.upstreamCost.providerRequests).toEqual([]);
      expect(charge?.providerJob.providerJobId).toBeUndefined();
      expect(harness.absorbed).toHaveLength(1);
      expect(harness.absorbed[0]).toMatchObject({
        apiProvider: ApiProvider.OPENUNCENSORED,
        providerJobId: "ou_fixture_1",
        costSource: "estimate",
      });
      expect(harness.absorbed[0]?.costUsd).toBeGreaterThan(0);
      // The only charge row: what NanoGPT reported for the failover request.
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

  it("leaves an empty answer to tool results off the debit once another route answers", async () => {
    // Prod 2026-12-28 C6jzFYQc: the replaced attempt was charged to the user
    // and the turn meter never counted it.
    const harness = setup("empty-stop", [REASONING]);
    const result = await drain(
      streamText({
        model: harness.model,
        messages: [
          { role: "user", content: "fixture" },
          {
            role: "assistant",
            content: [
              { type: "tool-call", toolCallId: "call_1", toolName: "read", input: {} },
            ],
          },
          {
            role: "tool",
            content: [
              {
                type: "tool-result",
                toolCallId: "call_1",
                toolName: "read",
                output: { type: "text", value: "done" },
              },
            ],
          },
        ],
        maxRetries: 0,
      }),
    );

    expect(result.text).toBe("Full answer");
    const charge = await takeOpenUncensoredCharge(harness.model, "chat-turn");
    expect(charge?.credits).toBe(0);
    expect(charge?.requestCount).toBe(0);
    expect(charge?.failoverCharges).toHaveLength(1);
    expect(harness.absorbed).toHaveLength(1);
    expect(harness.absorbed[0]).toMatchObject({
      providerJobId: "ou_fixture_1",
      costUsd: 0.04,
      absorptionReason: "empty-after-tools",
    });
  });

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

  it("uses the same model on NanoGPT when OpenUncensored resets before headers", async () => {
    const harness = setup("interrupted", [], "reset");
    const result = await drain(
      streamText({ model: harness.model, prompt: "fixture", maxRetries: 0 }),
    );

    expect(result).toMatchObject({ text: "Full answer", errors: 0 });
    expect(harness.ouChatRequests()).toBe(1);
    expect(harness.nanoBodies()).toHaveLength(1);
    expect(harness.nanoBodies()[0]).toContain(NANO_ROUTE?.providerModel ?? "");
    expect(harness.errorCall(OU_API_ERROR)).toMatchObject({
      status: null,
      upstreamErrorCode: "ECONNRESET",
      recovered: true,
      retryEvidence: { failedAttempts: 1, recoveredBy: "failover" },
    });
    const charge = await takeOpenUncensoredCharge(harness.model, "chat-turn");
    expect(charge?.credits).toBe(0);
    expect(charge?.failoverCharges).toHaveLength(1);
    expect(charge?.failoverCharges?.[0]?.upstreamCost.upstreamCostUsd).toBe(
      NANO_COST_USD,
    );
  });

  it.each([true, false])("preserves the original error when the HTTP failover completes: %s", async (complete) => {
    // Prod 12-05..12-11 (fcEQJtMe empty-body 503s): a vendor failure stays an
    // error for the vendor report even when NanoGPT answered the turn.
    const harness = setup(
      "interrupted",
      [],
      503,
      Number.POSITIVE_INFINITY,
      complete ? NANO_BODY : sse(ANSWER),
    );
    const response = await drain(streamText({ model: harness.model, prompt: "fixture" }));

    expect(response.errors).toBe(complete ? 0 : 1);
    expect(harness.errorMessages().filter((m) => m === OU_API_ERROR)).toHaveLength(1);
    expect(harness.errorCall(OU_API_ERROR)).toMatchObject({
      status: 503,
      recovered: complete,
      retryEvidence: {
        failedAttempts: 3,
        ending: complete ? "recovered" : "replacement-failed",
        replacementStartedBy: "failover",
        replacementReceipt: {
          providerRequestId: "nano_fixture_1",
          terminal: { kind: complete ? "completed" : "incomplete" },
        },
        ...(complete && {
          recoveredBy: "failover",
          recoveredRoute: `${ApiProvider.NANO_GPT}:${NANO_ROUTE?.providerModel}`,
        }),
      },
    });
    expect(harness.infoMessages()).not.toContain(
      OperationalOutcome.PROVIDER_ATTEMPT_RECOVERED_ON_RETRY,
    );
  }, 20_000);

  it("a key-check 429 followed by a truncated 200 stays one unrecovered error row", async () => {
    const harness = setup("eof-before-finish", [ANSWER], 429, 1);
    const result = await drain(streamText({ model: harness.model, prompt: "fixture" }));

    expect(result).toEqual({ text: "Partial", reasoning: "", errors: 1 });
    expect(harness.ouChatRequests()).toBe(2);
    expect(harness.errorMessages().filter((m) => m === OU_API_ERROR)).toHaveLength(1);
    expect(harness.errorCall(OU_API_ERROR)).toMatchObject({
      status: 429,
      recovered: false,
      retryEvidence: {
        failedAttempts: 1,
        ending: "replacement-failed",
        replacementStartedBy: "sdk-retry",
        replacementReceipt: {
          providerRequestId: "ou_fixture_2",
          terminal: { kind: "incomplete" },
        },
      },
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

/**
 * Prod 2026-12-12..14 (axs0zGB6, 99 rows): NanoGPT GLM 5.3 Uncensored ended
 * both attempts of a request with "the final tool call was malformed" after
 * answer text went out; the turn ended in an error bubble although the model
 * has an OpenUncensored route. That request now continues there.
 */
describe("NanoGPT mid-stream route failover (malformed tool call)", () => {
  const NANO_FAILED_COST_USD = 0.0004;
  const OU_COST_USD = 0.0017;
  const MALFORMED =
    "Partial response received, but the final tool call was malformed and was not executed.";
  const MALFORMED_LOG = "[NanoGPT] Upstream reported a malformed tool call";
  const FAILOVER_LOG =
    "[NanoGPT] Failing over after a malformed tool call before forwarding a tool call";

  /** `answer` null = reasoning only; undefined = nothing before the error. */
  function nanoAttempt(
    answer: string | null | undefined,
    receipt: boolean,
    code?: string,
    message = MALFORMED,
  ): string {
    return `${sse(
      ...(answer === undefined
        ? []
        : [{ choices: [{ index: 0, delta: { reasoning_content: "Planning a tool call" } }] }]),
      ...(typeof answer === "string"
        ? [{ choices: [{ index: 0, delta: { content: answer } }] }]
        : []),
      {
        error: { message, code },
        ...(receipt
          ? {
              usage: { prompt_tokens: 40, completion_tokens: 30 },
              x_nanogpt_pricing: { costUsd: NANO_FAILED_COST_USD, currency: "USD" },
            }
          : {}),
      },
    )}data: [DONE]\n\n`;
  }

  const OU_BODY = `${sse(
    { choices: [{ index: 0, delta: { content: "Full answer" } }] },
    { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
    {
      choices: [],
      usage: { prompt_tokens: 40, completion_tokens: 12, cost: OU_COST_USD },
    },
  )}data: [DONE]\n\n`;

  function nanoSetup(attempts: ReadonlyArray<string>): {
    nanoRequests: () => number;
    ouBodies: () => string[];
    infoCall: (message: string) => LoggerMetadata | undefined;
    errorCalls: (message: string) => LoggerMetadata[];
    model: ReturnType<ReturnType<typeof createNanoGPT>["chat"]>;
  } {
    if (!OU_ROUTE || !NANO_ROUTE) {
      expect.unreachable("GLM 5.3 Uncensored needs an OpenUncensored and a NanoGPT route");
    }
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info");
    spyOn(logger, "warn").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    let nanoRequests = 0;
    const ouBodies: string[] = [];
    const handler = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const url = String(input);
      if (url === `${OPENUNCENSORED_BASE_URL}/models/${OU_ROUTE.providerModel}`) {
        return Promise.resolve(Response.json({
          id: OU_ROUTE.providerModel,
          providers: [],
        }));
      }
      if (url === `${OPENUNCENSORED_BASE_URL}/chat/completions`) {
        ouBodies.push(typeof init?.body === "string" ? init.body : "");
        return Promise.resolve(
          new Response(OU_BODY, {
            headers: {
              "content-type": "text/event-stream",
              "X-OU-Provider": "served-host",
              "x-request-id": "ou_failover_fixture",
            },
          }),
        );
      }
      const body = attempts[nanoRequests] ?? attempts.at(-1) ?? "";
      nanoRequests++;
      return Promise.resolve(
        new Response(body, {
          headers: {
            "content-type": "text/event-stream",
            "x-request-id": `nano_malformed_${nanoRequests}`,
          },
        }),
      );
    };
    const fetchImpl = Object.assign(handler, { preconnect: fetch.preconnect });
    // Same wiring as ProviderFactory (repository/model-choice/infra.ts).
    const provider = createNanoGPT(logger, fetchImpl, undefined, NANO_ROUTE.id, {
      providerModel: NANO_ROUTE.providerModel,
      route: OU_ROUTE,
      send: createOpenUncensored(logger, fetchImpl, undefined, OU_ROUTE, fetchImpl)
        .chatCompletionRequest,
    });
    return {
      nanoRequests: () => nanoRequests,
      ouBodies: () => ouBodies,
      infoCall: (message) => info.mock.calls.find(([logged]) => logged === message)?.[1],
      errorCalls: (message) =>
        error.mock.calls.flatMap(([logged, metadata]) =>
          logged === message && metadata !== undefined ? [metadata] : [],
        ),
      model: provider.chat(NANO_ROUTE.providerModel),
    };
  }

  it("uses the alternate immediately after NanoGPT reports a timeout", async () => {
    const harness = nanoSetup([
      sse(
        { choices: [{ index: 0, delta: { reasoning_content: "Planning" } }] },
        { error: { message: "Request timed out", code: 504 } },
      ),
    ]);
    const result = await drain(
      streamText({ model: harness.model, prompt: "fixture", maxRetries: 0 }),
    );

    expect(result.errors).toBe(0);
    expect(result.text).toBe("Full answer");
    expect(harness.nanoRequests()).toBe(1);
    expect(harness.ouBodies()).toHaveLength(1);
    expect(
      harness.errorCalls("[NanoGPT] Upstream reported busy mid-stream"),
    ).toEqual([
      expect.objectContaining({
        upstreamFailureKind: "upstream-timeout",
        retrying: false,
        recovered: true,
      }),
    ]);
    expect(takeNanoGptRouteFailoverCharges(harness.model, "chat-turn")).toHaveLength(
      1,
    );
  });

  it("uses the alternate on an explicit malformed error before any tool delta", async () => {
    const harness = nanoSetup([nanoAttempt(null, true, "malformed_tool_call")]);
    const result = streamText({
      model: harness.model,
      prompt: "fixture",
      maxRetries: 0,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });

    expect(await result.text).toBe("Full answer");
    expect(harness.nanoRequests()).toBe(1);
    expect(harness.ouBodies()).toHaveLength(1);
    expect(harness.errorCalls(MALFORMED_LOG)).toEqual([
      expect.objectContaining({
        alreadyRetried: false,
        failingOver: true,
        recovered: true,
        retrying: false,
      }),
    ]);
    expect((await result.providerMetadata)?.[ApiProvider.NANO_GPT]).toMatchObject({
      usage: { cost: NANO_FAILED_COST_USD },
    });
    expect(takeNanoGptRouteFailoverCharges(harness.model, "chat-turn")).toHaveLength(1);
  });

  it("discards a buffered partial tool call when NanoGPT reports malformed input", async () => {
    const partial = sse({
      choices: [{
        index: 0,
        delta: {
          tool_calls: [{
            index: 0,
            id: "partial_call",
            type: "function",
            function: { name: "search", arguments: '{"q":' },
          }],
        },
      }],
    });
    const harness = nanoSetup([partial + nanoAttempt(undefined, true, "malformed_tool_call")]);
    const result = streamText({
      model: harness.model,
      prompt: "fixture",
      maxRetries: 0,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });

    expect(await result.text).toBe("Full answer");
    expect(await result.toolCalls).toEqual([]);
    expect(harness.nanoRequests()).toBe(1);
    expect(harness.ouBodies()).toHaveLength(1);
    expect(harness.errorCalls(MALFORMED_LOG)).toEqual([
      expect.objectContaining({ failingOver: true, recovered: true }),
    ]);
  });

  it("continues on OpenUncensored, replaces the forwarded answer and bills each provider", async () => {
    const harness = nanoSetup([
      nanoAttempt("Partial", true),
    ]);
    const result = streamText({
      model: harness.model,
      prompt: "fixture",
      maxRetries: 0,
      includeRawChunks: true,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });
    const markers: string[] = [];
    let textAfterMarker = "";
    let errors = 0;
    for await (const part of result.fullStream) {
      if (part.type === "raw") {
        const marker = attemptReplacedMarkerSchema.safeParse(part.rawValue);
        if (marker.success) {
          markers.push(JSON.stringify(part.rawValue));
          textAfterMarker = "";
        }
      } else if (part.type === "text-delta" && markers.length > 0) {
        textAfterMarker += part.text;
      } else if (part.type === "error") {
        errors++;
      }
    }

    expect(errors).toBe(0);
    expect(harness.nanoRequests()).toBe(1);
    expect(harness.ouBodies()).toHaveLength(1);
    expect(JSON.parse(harness.ouBodies()[0] ?? "{}").model).toBe(OU_ROUTE?.providerModel);
    // The next route's answer replaces the forwarded "Partial".
    expect(markers).toHaveLength(1);
    expect(markers[0]).toContain(ROUTE_FAILOVER_RULE);
    expect(textAfterMarker).toBe("Full answer");

    const failoverRoute = `${ApiProvider.OPENUNCENSORED}:${OU_ROUTE?.providerModel}`;
    expect(harness.infoCall(FAILOVER_LOG)).toMatchObject({
      stallKind: "malformed-tool-call",
      failoverRoute,
      answerForwarded: true,
    });
    // The malformed attempt stays an error row, recovered by the failover.
    const rows = harness.errorCalls(MALFORMED_LOG);
    expect(rows).toHaveLength(1);
    for (const row of rows) {
      expect(row).toMatchObject({ recovered: true });
    }
    expect(rows[0]).toMatchObject({
      alreadyRetried: false,
      failingOver: true,
      failoverBlockedBy: null,
    });
    // The NanoGPT route is still held for new turns.
    expect(isRouteStalled({ apiProvider: ApiProvider.NANO_GPT, providerModel: NANO_ROUTE?.providerModel ?? "" })).toBe(true);

    // Row 1 (the turn's own step): what NanoGPT reported for its attempt,
    // never the next route's usage.
    expect((await result.providerMetadata)?.[ApiProvider.NANO_GPT]).toMatchObject({
      routeFailover: failoverRoute,
      usage: { cost: NANO_FAILED_COST_USD },
    });
    // Row 2: the failover request on OpenUncensored's reported cost.
    const charges = takeNanoGptRouteFailoverCharges(harness.model, "chat-turn");
    expect(charges).toHaveLength(1);
    expect(charges[0]).toMatchObject({
      apiProvider: ApiProvider.OPENUNCENSORED,
      providerModel: OU_ROUTE?.providerModel,
      credits: upstreamCostToCredits(OU_COST_USD, OU_ROUTE),
      tokens: { inputTokens: 40, outputTokens: 12 },
      providerJob: { providerJobId: "ou_failover_fixture" },
      upstreamCost: {
        upstreamCostUsd: OU_COST_USD,
        fallbackCostUsd: 0,
        billingBasis: "upstream_cost",
        upstreamProvider: ApiProvider.OPENUNCENSORED,
      },
    });
    // Settled once; the started count (cut-off billing) is never reset.
    expect(takeNanoGptRouteFailoverCharges(harness.model, "chat-turn")).toEqual([]);
    expect(nanoGptRouteFailoversStarted(harness.model)).toBe(1);
  });

  it("never fails over after answer text when the consumer cannot replace it", async () => {
    const harness = nanoSetup([
      nanoAttempt("Partial", true),
    ]);
    const result = await drain(
      streamText({ model: harness.model, prompt: "fixture", maxRetries: 0 }),
    );

    expect(result.errors).toBe(1);
    expect(harness.nanoRequests()).toBe(1);
    expect(harness.ouBodies()).toHaveLength(0);
    expect(harness.infoCall(FAILOVER_LOG)).toBeUndefined();
    const rows = harness.errorCalls(MALFORMED_LOG);
    expect(rows).toHaveLength(1);
    for (const row of rows) {
      expect(row).toMatchObject({ recovered: false });
    }
    expect(rows[0]).toMatchObject({
      failingOver: false,
      failoverBlockedBy: "answer-text-forwarded",
    });
    expect(takeNanoGptRouteFailoverCharges(harness.model, "chat-turn")).toEqual([]);
  });

  it("fails over a reasoning-only attempt without the replace opt-in", async () => {
    const harness = nanoSetup([nanoAttempt(null, false)]);
    const result = await drain(
      streamText({ model: harness.model, prompt: "fixture", maxRetries: 0 }),
    );

    expect(result.errors).toBe(0);
    expect(result.text).toBe("Full answer");
    expect(harness.nanoRequests()).toBe(1);
    expect(harness.ouBodies()).toHaveLength(1);
    expect(takeNanoGptRouteFailoverCharges(harness.model, "chat-turn")).toHaveLength(1);
  });
});

describe("NanoGPT mid-stream route failover (busy)", () => {
  // Prod 2026-12-15 06:26 (ZA-rjoFRh9cyi_lK, GPT-6.1 Terra): NanoGPT answered
  // "Service temporarily unavailable" mid-answer, the busy retry streamed
  // 166 chars and answered busy again; the turn ended in a busy bubble while
  // the model had an AI/ML API route.
  const TERRA_NANO = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.GPT_6_1_TERRA &&
      option.apiProvider === ApiProvider.NANO_GPT,
  );
  const TERRA_AIML = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.GPT_6_1_TERRA &&
      option.apiProvider === ApiProvider.AIMLAPI,
  );
  const AIML_COST_USD = 0.0031;
  const BUSY_LOG = "[NanoGPT] Upstream reported busy mid-stream";
  const FAILOVER_LOG =
    "[NanoGPT] Upstream reported busy: failing over to the next route";

  function busyAttempt(answer: string): string {
    return sse(
      { choices: [{ index: 0, delta: { content: answer } }] },
      {
        error: {
          message: "Service temporarily unavailable. Please try again later.",
          code: "stream_truncated",
          status: 502,
        },
      },
    );
  }

  const AIML_BODY = `${sse(
    { choices: [{ index: 0, delta: { content: "Full answer" } }] },
    { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
    {
      choices: [],
      usage: { prompt_tokens: 50, completion_tokens: 9 },
      meta: { usage: { usd_spent: AIML_COST_USD } },
    },
  )}data: [DONE]\n\n`;

  it("continues on the AI/ML API route, replaces the forwarded answer and bills it there", async () => {
    if (!TERRA_NANO || !TERRA_AIML) {
      expect.unreachable("GPT-6.1 Terra needs a NanoGPT and an AI/ML API route");
    }
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info");
    spyOn(logger, "warn").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    let nanoRequests = 0;
    const aimlBodies: string[] = [];
    const handler = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      if (String(input) === `${AIML_API_BASE_URL}/chat/completions`) {
        aimlBodies.push(typeof init?.body === "string" ? init.body : "");
        return Promise.resolve(
          new Response(AIML_BODY, {
            headers: { "content-type": "text/event-stream", "x-request-id": "aiml_failover_fixture" },
          }),
        );
      }
      nanoRequests++;
      return Promise.resolve(
        new Response(busyAttempt(nanoRequests === 1 ? "First try" : "Second try"), {
          headers: {
            "content-type": "text/event-stream",
            "x-request-id": `nano_busy_${nanoRequests}`,
          },
        }),
      );
    };
    const fetchImpl = Object.assign(handler, { preconnect: fetch.preconnect });
    // Same wiring as ProviderFactory (repository/model-choice/infra.ts).
    const provider = createNanoGPT(logger, fetchImpl, undefined, TERRA_NANO.id, {
      providerModel: TERRA_NANO.providerModel,
      route: TERRA_AIML,
      send: createAimlApi(logger, fetchImpl).chatCompletionRequest,
    });
    const model = provider.chat(TERRA_NANO.providerModel);
    const result = streamText({
      model,
      prompt: "fixture",
      maxRetries: 0,
      includeRawChunks: true,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });
    const markers: string[] = [];
    let textAfterMarker = "";
    let errors = 0;
    for await (const part of result.fullStream) {
      if (part.type === "raw") {
        const marker = attemptReplacedMarkerSchema.safeParse(part.rawValue);
        if (marker.success) {
          markers.push(JSON.stringify(part.rawValue));
          textAfterMarker = "";
        }
      } else if (part.type === "text-delta" && markers.length > 0) {
        textAfterMarker += part.text;
      } else if (part.type === "error") {
        errors++;
      }
    }

    expect(errors).toBe(0);
    expect(nanoRequests).toBe(1);
    expect(aimlBodies).toHaveLength(1);
    expect(JSON.parse(aimlBodies[0] ?? "{}").model).toBe(TERRA_AIML.providerModel);
    // The next route's answer replaces "First try".
    expect(markers).toHaveLength(1);
    expect(markers[0]).toContain(ROUTE_FAILOVER_RULE);
    expect(textAfterMarker).toBe("Full answer");

    const failoverRoute = `${ApiProvider.AIMLAPI}:${TERRA_AIML.providerModel}`;
    expect(
      info.mock.calls.find(([logged]) => logged === FAILOVER_LOG)?.[1],
    ).toMatchObject({ stallKind: "busy", failoverRoute, answerForwarded: true });
    // The busy attempt stays an error row, recovered by the failover.
    const rows = error.mock.calls.flatMap(([logged, metadata]) =>
      logged === BUSY_LOG && metadata !== undefined ? [metadata] : [],
    );
    expect(rows).toHaveLength(1);
    for (const row of rows) {
      expect(row).toMatchObject({
        recovered: true,
        streamFailureEvidence: {
          bodyBytes: expect.any(Number),
          msSincePreviousWireEvent: expect.any(Number),
          msSinceLastOutput: expect.any(Number),
        },
      });
    }
    expect(rows[0]).toMatchObject({
      alreadyRetried: false,
      failingOver: true,
      failoverBlockedBy: null,
    });
    // The NanoGPT route stays held for new turns.
    expect(
      isRouteStalled({ apiProvider: ApiProvider.NANO_GPT, providerModel: TERRA_NANO.providerModel }),
    ).toBe(true);

    // The failover request is billed on AI/ML API's reported charge.
    const charges = takeNanoGptRouteFailoverCharges(model, "chat-turn");
    expect(charges).toHaveLength(1);
    expect(charges[0]).toMatchObject({
      apiProvider: ApiProvider.AIMLAPI,
      providerModel: TERRA_AIML.providerModel,
      credits: upstreamCostToCredits(AIML_COST_USD, TERRA_AIML),
      tokens: { inputTokens: 50, outputTokens: 9 },
      upstreamCost: {
        upstreamCostUsd: AIML_COST_USD,
        billingBasis: "upstream_cost",
        upstreamProvider: ApiProvider.AIMLAPI,
      },
    });
  });
});

describe("NanoGPT failover to Venice Claude 5.5", () => {
  for (const [id, requestedEffort] of [
    [ChatModelId.CLAUDE_SONNET_5_5, undefined],
    [ChatModelId.CLAUDE_OPUS_5_5, "high"],
  ] satisfies ReadonlyArray<readonly [ChatModelId, string | undefined]>) {
    it(`${id} preserves reasoning effort and native tools on the failover request`, async () => {
      const nano = chatModelOptionsPool.find(
        (option) => option.id === id && option.apiProvider === ApiProvider.NANO_GPT,
      );
      const venice = chatModelOptionsPool.find(
        (option) => option.id === id && option.apiProvider === ApiProvider.VENICE_AI,
      );
      if (!nano || !venice) {
        expect.unreachable("Claude 5.5 needs NanoGPT and Venice routes");
      }
      const logger = createEndpointLogger(false, defaultLocale);
      spyOn(logger, "warn").mockImplementation(() => undefined);
      spyOn(logger, "error").mockImplementation(() => undefined);
      const requests: { model: string; body: string }[] = [];
      const reportedCost = 0.0031;
      const intercept = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const body = typeof init?.body === "string" ? init.body : "{}";
        const model = String(input).includes("api.venice.ai") ? venice.providerModel : nano.providerModel;
        requests.push({ model, body });
        return Promise.resolve(new Response(
          model === venice.providerModel
            ? `${sse(
                REASONING,
                { choices: [{ index: 0, delta: { content: "Recovered answer" } }] },
                { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
                {
                  choices: [],
                  usage: { prompt_tokens: 50, completion_tokens: 9 },
                  cost: { usd: reportedCost },
                },
              )}data: [DONE]\n\n`
            : sse({ error: {
                message: "Service temporarily unavailable. Please try again later.",
                code: "stream_truncated", status: 502,
              } }),
          { headers: { "content-type": "text/event-stream" } },
        ));
      };
      const fetchImpl = Object.assign(intercept, { preconnect: fetch.preconnect });
      const model = createNanoGPT(logger, fetchImpl, undefined, nano.id, {
        providerModel: nano.providerModel,
        route: venice,
        send: createVeniceAI(logger, fetchImpl).chatCompletionRequest,
      }).chat(nano.providerModel);
      const result = streamText({
        model,
        prompt: "Fixture",
        tools: { check: tool({ inputSchema: z.object({}) }) },
        providerOptions: requestedEffort
          ? { openaiCompatible: { reasoningEffort: requestedEffort } }
          : undefined,
        maxRetries: 0,
        includeRawChunks: true,
        headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
      });
      expect(await result.text).toBe("Recovered answer");
      expect(await result.reasoningText).toBe("Thinking it through");
      expect(await result.warnings).toEqual([]);
      expect(requests.map(({ model: providerModel }) => providerModel)).toEqual([
        nano.providerModel, venice.providerModel,
      ]);
      for (const request of requests) {
        expect(JSON.parse(request.body)).toMatchObject({
          model: request.model,
          reasoning_effort: requestedEffort ?? "medium",
          tools: [{ type: "function", function: { name: "check" } }],
        });
      }
      expect(takeNanoGptRouteFailoverCharges(model, "chat-turn")).toMatchObject([
        {
          apiProvider: ApiProvider.VENICE_AI,
          credits: upstreamCostToCredits(reportedCost, venice),
          upstreamCost: { upstreamCostUsd: reportedCost, billingBasis: "upstream_cost" },
        },
      ]);
    });
  }
});

describe("RouteFailoverAttempts receipts", () => {
  it("keeps the transport output clock through the failover billing observer", async () => {
    if (!OU_ROUTE) {
      expect.unreachable("GLM 5.3 Uncensored needs an OpenUncensored route");
    }
    const logger = createEndpointLogger(false, defaultLocale);
    const timing = new TurnTiming(performance.now());
    timing.startStep(0);
    const transport = waitForProviderStream(
      Object.assign(async () => new Response("fixture"), {
        preconnect: fetch.preconnect,
      }),
      timing,
      ApiProvider.OPENUNCENSORED,
    );
    const attempts = new RouteFailoverAttempts(
      OU_ROUTE,
      (_model, body) =>
        transport("https://fixture.invalid/chat/completions", {
          method: "POST",
          body,
        }),
      logger,
    );
    const response = await attempts.start(
      JSON.stringify({ model: "fixture", stream: true, messages: [] }),
      undefined,
    );
    if (!response.body) {
      expect.unreachable("expected replacement response body");
    }
    reportWireOutput(response.body, "text");
    expect(await response.text()).toBe("fixture");
    expect(timing.snapshot().steps[0]?.attempts[0]).toMatchObject({
      apiProvider: ApiProvider.OPENUNCENSORED,
      firstOutputAtMs: expect.any(Number),
    });
  });

  it("stores the host OpenUncensored names on the failover charge", async () => {
    if (!OU_ROUTE) {
      expect.unreachable("GLM 5.3 Uncensored needs an OpenUncensored route");
    }
    const logger = createEndpointLogger(false, defaultLocale);
    spyOn(logger, "info").mockImplementation(() => undefined);
    const body = `${sse(
      { choices: [{ index: 0, delta: { content: "Done" } }] },
      {
        choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
        usage: { prompt_tokens: 40, completion_tokens: 5, cost: 0.001 },
        ou: { provider: "entrim", request_id: "ou_fixture" },
      },
    )}data: [DONE]\n\n`;
    const attempts = new RouteFailoverAttempts(
      OU_ROUTE,
      async () => new Response(body),
      logger,
    );
    const response = await attempts.start(
      JSON.stringify({ model: "x", stream: true }),
      undefined,
    );
    await response.text();
    expect(attempts.take("chat-turn")[0]?.upstreamCost).toMatchObject({
      upstreamProvider: "entrim",
      providerRequests: [{ host: "entrim" }],
    });
  });

  it("sums every upstream receipt of one failover request", async () => {
    if (!NANO_ROUTE || !OU_ROUTE) {
      expect.unreachable("GLM 5.3 Uncensored needs a NanoGPT route");
    }
    const logger = createEndpointLogger(false, defaultLocale);
    spyOn(logger, "info").mockImplementation(() => undefined);
    // A mid-stream retry on the next route: two receipts, both charged.
    const body = `${sse(
      { choices: [], nano_gpt_receipt_id: "nano_first" },
      {
        choices: [],
        usage: { prompt_tokens: 40, completion_tokens: 5, cost: 0.001 },
      },
      { choices: [], nano_gpt_receipt_id: "nano_second" },
      { choices: [{ index: 0, delta: { content: "Done" } }] },
      {
        choices: [],
        usage: { prompt_tokens: 40, completion_tokens: 12, cost: 0.002 },
      },
    )}data: [DONE]\n\n`;
    const attempts = new RouteFailoverAttempts(
      NANO_ROUTE,
      () =>
        Promise.resolve(
          new Response(body, {
            headers: { "content-type": "text/event-stream", "x-request-id": "nano_first" },
          }),
        ),
      logger,
    );
    const response = await attempts.start(JSON.stringify({ model: "x", stream: true }), undefined);
    await response.text();

    // The turn meter reads the same credits before the turn settles, with
    // no settle log and nothing taken (prod 2026-12-19 XBhT6seS).
    const info = spyOn(logger, "info");
    const uncapped = upstreamCostToCredits(0.003, NANO_ROUTE);
    expect(attempts.finishedCredits("chat-turn")).toBe(uncapped);
    const finished = attempts.finishedCredits("chat-turn", [], OU_ROUTE);
    expect(info).not.toHaveBeenCalled();
    expect(attempts.finishedCredits("chat-turn", [], OU_ROUTE)).toBe(finished);
    const [charge] = attempts.take("chat-turn", [], OU_ROUTE);
    expect(charge?.upstreamCost.upstreamCostUsd).toBeCloseTo(0.003, 10);
    expect(charge?.tokens).toEqual({ inputTokens: 80, outputTokens: 17 });
    expect(charge?.credits).toBe(calculateCreditCost(OU_ROUTE, 40, 12));
    expect(charge?.credits ?? Infinity).toBeLessThan(uncapped);
    expect(charge?.upstreamCost.shownPriceCarriedUsd).toBeCloseTo(
      0.003 * (1 - finished / uncapped),
      10,
    );
    expect(finished).toBe(charge?.credits ?? -1);
    expect(attempts.finishedCredits("chat-turn")).toBe(0);
  });

  // Owner decision 2026-12-15: a failover request the next route cut is no
  // charge row; it is stored once as absorbed provider cost.
  it.each([
    'data: {"error":\r\ndata: {"message":"Upstream busy","code":"busy"}}\r\n\r\n',
    sse({ choices: [{ index: 0, delta: {}, finish_reason: "error" }] }),
  ])("absorbs a failover request with terminal failure %j", async (failure) => {
    if (!OU_ROUTE) {
      expect.unreachable("GLM 5.3 Uncensored needs an OpenUncensored route");
    }
    const logger = createEndpointLogger(false, defaultLocale);
    spyOn(logger, "info").mockImplementation(() => undefined);
    const body = `${sse(
      { choices: [{ index: 0, delta: { content: "Partial" } }] },
    )}${failure}data: [DONE]\r\n\r\n`;
    const absorbed: Parameters<AbsorbedChargeRecorder>[0][] = [];
    const attempts = new RouteFailoverAttempts(
      OU_ROUTE,
      () =>
        Promise.resolve(
          new Response(body, {
            headers: { "content-type": "text/event-stream", "x-request-id": "ou_cut" },
          }),
        ),
      logger,
      (charge) => {
        absorbed.push(charge);
        return Promise.resolve();
      },
    );
    const response = await attempts.start(JSON.stringify({ model: "x", stream: true }), undefined);
    await response.text();

    expect(attempts.finishedCredits("chat-turn")).toBe(0);
    expect(attempts.take("chat-turn")).toEqual([]);
    expect(attempts.take("chat-turn")).toEqual([]);
    expect(absorbed).toHaveLength(1);
    expect(absorbed[0]).toMatchObject({
      apiProvider: ApiProvider.OPENUNCENSORED,
      providerJobId: "ou_cut",
      costSource: "estimate",
      finishReason: "error",
    });
    expect(absorbed[0]?.costUsd).toBeGreaterThan(0);
  });
});

it.each(["", "data: [DONE]\n\n"])("absorbs reported OpenUncensored replacement cost without a finish (%j)", async (ending) => {
  if (!OU_ROUTE) {
    expect.unreachable("GLM 5.3 Uncensored needs an OpenUncensored route");
  }
  const logger = createEndpointLogger(false, defaultLocale);
  const absorbed: Parameters<AbsorbedChargeRecorder>[0][] = [];
  const attempts = new RouteFailoverAttempts(
    OU_ROUTE,
    async () =>
      new Response(
        sse(
          { choices: [{ index: 0, delta: { content: "Partial" } }] },
          { choices: [], usage: { prompt_tokens: 40, completion_tokens: 5, cost: 0.001 } },
        ) + ending,
        {
          headers: { "content-type": "text/event-stream", "x-request-id": "ou_eof" },
        },
      ),
    logger,
    async (charge) => {
      absorbed.push(charge);
    },
  );
  const response = await attempts.start(JSON.stringify({ model: "x", stream: true }), undefined);
  await response.text();

  expect(attempts.take("chat-turn")).toEqual([]);
  expect(attempts.take("chat-turn")).toEqual([]);
  expect(absorbed).toEqual([
    expect.objectContaining({
      apiProvider: ApiProvider.OPENUNCENSORED,
      providerJobId: "ou_eof",
      endedBy: "body",
      finishReason: null,
    }),
  ]);
});

it("keeps the reported replacement cost when the socket resets before the SSE separator", async () => {
  if (!OU_ROUTE) {
    expect.unreachable("GLM 5.3 Uncensored needs an OpenUncensored route");
  }
  const absorbed: Parameters<AbsorbedChargeRecorder>[0][] = [];
  const attempts = new RouteFailoverAttempts(
    OU_ROUTE,
    async () => new Response(new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(sse({
          request_id: "ou_cut_after_usage",
          choices: [],
          usage: { prompt_tokens: 40, completion_tokens: 5, cost: 0.001 },
        }).trimEnd()));
      },
      pull(controller) {
        controller.error(new TypeError("fixture socket reset"));
      },
    }), {
      headers: {
        "content-type": "text/event-stream",
      },
    }),
    createEndpointLogger(false, defaultLocale),
    async (charge) => {
      absorbed.push(charge);
    },
  );
  const response = await attempts.start(
    JSON.stringify({ model: "fixture", stream: true }),
    undefined,
  );
  await expect(response.text()).rejects.toThrow("fixture socket reset");
  expect(attempts.take("compacting")).toEqual([]);
  expect(attempts.take("compacting")).toEqual([]);
  expect(absorbed).toEqual([
    expect.objectContaining({
      providerJobId: "ou_cut_after_usage",
      endedBy: "body-error",
      costSource: "provider-reported",
      costUsd: 0.001,
    }),
  ]);
});

it("absorbs the AI/ML API replacement bill for an empty stop after a tool result", async () => {
  const route = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.GPT_6_1_TERRA &&
      option.apiProvider === ApiProvider.AIMLAPI,
  );
  if (!route) {
    expect.unreachable("Terra needs an AI/ML API route");
  }
  const absorbed: Parameters<AbsorbedChargeRecorder>[0][] = [];
  const attempts = new RouteFailoverAttempts(
    route,
    async () =>
      new Response(
        sse(
          { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
          { choices: [], usage: { prompt_tokens: 10209, completion_tokens: 4 } },
        ) + "data: [DONE]\n\n",
        { headers: { "x-request-id": "aiml_empty_stop" } },
      ),
    createEndpointLogger(false, defaultLocale),
    async (charge) => {
      absorbed.push(charge);
    },
  );
  const response = await attempts.start(
    JSON.stringify({
      model: "fixture",
      stream: true,
      messages: [{ role: "tool", tool_call_id: "fixture", content: "result" }],
    }),
    undefined,
  );
  await response.text();

  expect(attempts.take("chat-turn")).toEqual([]);
  expect(attempts.take("chat-turn")).toEqual([]);
  expect(absorbed).toEqual([
    expect.objectContaining({
      apiProvider: ApiProvider.AIMLAPI,
      providerJobId: "aiml_empty_stop",
      finishReason: "stop",
      costSource: "estimate",
    }),
  ]);
  expect(absorbed[0]?.costUsd).toBeGreaterThan(0);
});

it("records actual Gab quota for a completed wire failover without a dollar charge", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const route = chatModelOptionsPool.find(
    (option) => option.apiProvider === ApiProvider.GAB_AI && option.id === ChatModelId.GPT_6_1_TERRA,
  );
  expect(route).toBeDefined();
  if (!route) {
    return;
  }
  const requests = new RouteFailoverAttempts(
    route,
    () => Promise.resolve(new Response(sse(
      { choices: [{ delta: { content: "Gab reply" }, finish_reason: "stop" }] },
      { choices: [], usage: { prompt_tokens: 40, completion_tokens: 12, credits_used: 0.275 } },
    ), { headers: { "content-type": "text/event-stream" } })),
    logger,
  );
  const response = await requests.start(JSON.stringify({ messages: [], stream: true }), undefined);
  expect(await response.text()).toContain("Gab reply");
  const [charge] = requests.take("chat-turn");
  expect(charge?.credits).toBeGreaterThan(0);
  expect(charge?.upstreamCost).toMatchObject({
    upstreamCostUsd: 0,
    fallbackCostUsd: 0,
    gabQuotaCredits: [0.275],
  });
});
