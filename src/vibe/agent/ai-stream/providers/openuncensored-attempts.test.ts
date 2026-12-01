import { generateText, streamText } from "ai";
import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider, upstreamCostToCredits } from "../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../models";
import { GARBLED_REPLACE_HEADER } from "./openrouter/garbled-guard";
import {
  createOpenUncensored,
  takeOpenUncensoredCharge,
} from "./openuncensored";
import { OpenUncensoredAttempts } from "./openuncensored-attempts";
import { createStreamTimeoutFetch } from "./shared/stream-timeout-guard";

const logger = createEndpointLogger(false, defaultLocale);
const BILLING_ROUTE = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.GLM_5_3_UNCENSORED &&
    option.apiProvider === ApiProvider.OPENUNCENSORED,
);

function fakeFetch(
  respond: (url: string) => Response,
): typeof globalThis.fetch {
  return Object.assign(
    (input: RequestInfo | URL) => Promise.resolve(respond(String(input))),
    { preconnect: fetch.preconnect },
  );
}

function sse(id: string, lines: string[]): Response {
  return new Response(`${lines.join("\n\n")}\n\n`, {
    headers: {
      "content-type": "text/event-stream",
      "x-ou-provider": "openuncensored",
      "x-request-id": id,
    },
  });
}

function catalog(): Response {
  return Response.json({
    id: "glm-5.3-uncensored",
    providers: [
      {
        name: "uncensuredai",
        status: "online",
        pricing: {
          input_per_mtok: 0.39,
          output_per_mtok: 1.32,
          cache_read_per_mtok: 0.15,
        },
      },
    ],
  });
}

describe("OpenUncensored attempt settlement", () => {
  it("counts split UTF-8 output and preserves valid receipt fields beside malformed choices", async () => {
    const body =
      'data: {"choices":[null,{"delta":{"content":"café"}}]}\r\n\r\n' +
      'data: {"usage":{"prompt_tokens":12},"ou":{"request_id":"fragmented"}}\n\n' +
      'data: {"usage":{"completion_tokens":3,"total_tokens":1e999},"choices":[0]}\n\n' +
      "data: [DONE]\n\n";
    const bytes = new TextEncoder().encode(body);
    const split = bytes.indexOf(0xc3) + 1;
    const attempts = new OpenUncensoredAttempts();
    const fetchImpl = attempts.wrap(
      fakeFetch(
        () =>
          new Response(
            new ReadableStream<Uint8Array>({
              start(controller): void {
                controller.enqueue(bytes.subarray(0, split));
                controller.enqueue(bytes.subarray(split));
                controller.close();
              },
            }),
            { headers: { "content-type": "text/event-stream" } },
          ),
      ),
    );
    const response = await fetchImpl("https://example.test/stream", {
      method: "POST",
    });
    expect(await response.text()).toBe(body);
    const receipts = attempts.take();
    expect(receipts).toMatchObject([
      {
        requestId: "fragmented",
        outputBytes: 5,
        usage: { prompt_tokens: 12, completion_tokens: 3 },
        endedBy: "body",
      },
    ]);
    expect(receipts[0]?.usage).toEqual({
      prompt_tokens: 12,
      completion_tokens: 3,
    });
  });

  const prompt = "Saved fixture for request accounting";
  const finished = [
    'data: {"choices":[{"index":0,"delta":{"content":"hi"},"finish_reason":"stop"}]}',
    'data: {"choices":[],"usage":{"prompt_tokens":12,"prompt_tokens_details":{"cached_tokens":4}}}',
    'data: {"choices":[],"usage":{"completion_tokens":3}}',
    "data: [DONE]",
  ];

  it("adds a replaced busy attempt and merged usage from its successful retry", async () => {
    let attempts = 0;
    const model = createOpenUncensored(
      logger,
      fakeFetch((url) => {
        if (url.includes("/models/")) {
          return catalog();
        }
        attempts++;
        return attempts === 1
          ? sse("req_busy", [
              'data: {"choices":[{"index":0,"delta":{"reasoning":"thinking"}}]}',
              'data: {"error":{"message":"stream stalled (ReadTimeout)"}}',
            ])
          : sse("req_retry", finished);
      }),
      undefined,
      BILLING_ROUTE,
    ).chat("glm-5.3-uncensored");

    const result = streamText({
      model,
      prompt,
      headers: { [GARBLED_REPLACE_HEADER]: "1" },
    });
    expect(await result.text).toBe("hi");
    const charge = await takeOpenUncensoredCharge(model, "chat-turn");
    const measured = (8 * 0.39 + 4 * 0.15 + 3 * 1.32) / 1_000_000;
    expect(charge?.requestCount).toBe(2);
    expect(charge?.providerJob.providerJobIds).toEqual([
      "req_busy",
      "req_retry",
    ]);
    expect(charge?.upstreamCost.billingBasis).toBe("mixed");
    expect(charge?.upstreamCost.upstreamCostUsd).toBeCloseTo(measured, 12);
    expect(charge?.upstreamCost.fallbackCostUsd).toBeGreaterThan(0);
    expect(charge?.tokenUsage.cachedInputTokens).toBe(4);
    expect(charge?.credits).toBe(
      upstreamCostToCredits(
        measured + (charge?.upstreamCost.fallbackCostUsd ?? 0),
      ),
    );
    expect((await takeOpenUncensoredCharge(model, "chat-turn"))?.credits).toBe(
      0,
    );
  });

  it("estimates the prompt when an accepted request is cancelled before output", async () => {
    const abort = new AbortController();
    const model = createOpenUncensored(
      logger,
      fakeFetch((url) =>
        url.includes("/models/")
          ? catalog()
          : new Response(
              new ReadableStream<Uint8Array>({
                start(controller): void {
                  abort.signal.addEventListener(
                    "abort",
                    () => controller.close(),
                    { once: true },
                  );
                },
              }),
              {
                headers: {
                  "content-type": "text/event-stream",
                  "x-request-id": "req_cancelled",
                },
              },
            ),
      ),
      undefined,
      BILLING_ROUTE,
    ).chat("glm-5.3-uncensored");
    const result = await model.doStream({
      prompt: [{ role: "user", content: [{ type: "text", text: prompt }] }],
      abortSignal: abort.signal,
    });
    abort.abort();
    await result.stream.cancel();

    const charge = await takeOpenUncensoredCharge(model, "chat-turn");
    expect(charge?.providerJob.providerJobId).toBe("req_cancelled");
    expect(charge?.upstreamCost.billingBasis).toBe("token_price");
    expect(charge?.upstreamCost.fallbackCostUsd).toBeGreaterThan(0);
  });

  it("records the request replaced by the first-token timeout guard", async () => {
    let attempts = 0;
    const model = createOpenUncensored(
      logger,
      fakeFetch((url) => {
        if (url.includes("/models/")) {
          return catalog();
        }
        attempts++;
        return attempts === 1
          ? new Response(new ReadableStream<Uint8Array>(), {
              headers: {
                "content-type": "text/event-stream",
                "x-request-id": "req_wait",
              },
            })
          : sse("req_recovered", finished);
      }),
      undefined,
      BILLING_ROUTE,
      (observed) =>
        createStreamTimeoutFetch(observed, {
          provider: ApiProvider.OPENUNCENSORED,
          timeouts: { firstTokenMs: 50, stallMs: 1000, retryFirstToken: true },
          logger,
          onTimeout: () => undefined,
        }),
    ).chat("glm-5.3-uncensored");

    expect(await streamText({ model, prompt }).text).toBe("hi");
    const charge = await takeOpenUncensoredCharge(model, "chat-turn");
    expect(charge?.providerJob.providerJobIds).toEqual([
      "req_wait",
      "req_recovered",
    ]);
    expect(charge?.upstreamCost.billingBasis).toBe("mixed");
    expect(charge?.upstreamCost.providerRequests).toMatchObject([
      { id: "req_wait", attempt: 1, endedBy: "cancelled" },
      { id: "req_recovered", attempt: 2, billingBasis: "host-tariff" },
    ]);
  });

  it("uses the invoice for a failed non-stream request and skips a rejected retry", async () => {
    let attempts = 0;
    const model = createOpenUncensored(
      logger,
      fakeFetch(() => {
        attempts++;
        return attempts === 1
          ? Response.json(
              {
                error: { message: "provider failed" },
                ou: { request_id: "req_failed", cost_usd: 0.012 },
              },
              { status: 500 },
            )
          : Response.json(
              { error: { message: "invalid request" } },
              {
                status: 400,
                headers: { "x-request-id": "req_rejected" },
              },
            );
      }),
      undefined,
      BILLING_ROUTE,
    ).chat("glm-5.3-uncensored");

    await expect(
      generateText({ model, prompt, maxRetries: 1 }),
    ).rejects.toBeDefined();
    const charge = await takeOpenUncensoredCharge(model, "v1");
    expect(charge?.requestCount).toBe(2);
    expect(charge?.providerJob.providerJobIds).toEqual([
      "req_failed",
      "req_rejected",
    ]);
    expect(charge?.upstreamCost.upstreamCostUsd).toBe(0.012);
    expect(charge?.upstreamCost.fallbackCostUsd).toBe(0);
    expect(charge?.credits).toBe(upstreamCostToCredits(0.012));
  });
});
