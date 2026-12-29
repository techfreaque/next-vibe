/**
 * The OpenAI `refusal` field (`delta.refusal` / `message.refusal`) on the
 * AI/ML API and NanoGPT routes: the SDK drops it, shared/refusal-field.ts
 * surfaces it as a content-filter finish, so a refusal before any output
 * fails over once to the model's next route and otherwise ends as the
 * content-filter bubble. Hand-written fixtures only, no network.
 */

import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
  LanguageModelV4StreamPart,
} from "@ai-sdk/provider";
import { describe, expect, it, mock, spyOn } from "bun:test";
import { generateText, streamText } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { classifyAimlApiRouteRefusal, createAimlApi } from "../aiml-api";
import {
  classifyRouteRefusalPart,
  type RouteRefusalOutcome,
  withContentRefusalFailover,
} from "./content-refusal-failover";
import { createNanoGPT } from "../nano-gpt/nano-gpt";
import { clearRouteStalls } from "./route-stall-breaker";
import { surfaceStreamedRefusal } from "../wire/refusal-field";

const REFUSAL = "I'm sorry, but I can't help with that.";

const chunk = {
  id: "refusal-fixture",
  object: "chat.completion.chunk",
  created: 1,
  model: "fixture-model",
};

/** A stream whose only payload is `delta.refusal` chunks, then `stop`. */
function refusalOnlyStream(): Response {
  const events = [
    {
      ...chunk,
      choices: [{ index: 0, delta: { role: "assistant", refusal: "" } }],
    },
    {
      ...chunk,
      choices: [{ index: 0, delta: { refusal: "I'm sorry, but " } }],
    },
    {
      ...chunk,
      choices: [{ index: 0, delta: { refusal: "I can't help with that." } }],
    },
    { ...chunk, choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
    {
      ...chunk,
      choices: [],
      usage: { prompt_tokens: 20, completion_tokens: 4, total_tokens: 24 },
    },
  ];
  return new Response(
    `${events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("")}data: [DONE]\n\n`,
    { headers: { "content-type": "text/event-stream" } },
  );
}

/** A non-streamed answer with `message.refusal` and no content. */
function refusalCompletion(): Response {
  return Response.json({
    id: "refusal-body",
    object: "chat.completion",
    created: 1,
    model: "fixture-model",
    choices: [
      {
        index: 0,
        message: { role: "assistant", content: null, refusal: REFUSAL },
        finish_reason: "stop",
      },
    ],
    usage: { prompt_tokens: 20, completion_tokens: 4, total_tokens: 24 },
  });
}

/** The next route: answers "ok" (stream and generate). */
function nextRoute(): LanguageModelV4 & { calls: number } {
  const usage = {
    inputTokens: {
      total: 1,
      noCache: 1,
      cacheRead: undefined,
      cacheWrite: undefined,
    },
    outputTokens: { total: 1, text: 1, reasoning: undefined },
  };
  const route = {
    calls: 0,
    specificationVersion: "v4" as const,
    provider: "next",
    modelId: "next",
    supportedUrls: {},
    doGenerate: (): ReturnType<LanguageModelV4["doGenerate"]> => {
      route.calls += 1;
      return Promise.resolve({
        content: [{ type: "text", text: "ok" }],
        finishReason: { unified: "stop", raw: "stop" },
        usage,
        warnings: [],
      });
    },
    doStream: (): ReturnType<LanguageModelV4["doStream"]> => {
      route.calls += 1;
      return Promise.resolve({
        stream: new ReadableStream<LanguageModelV4StreamPart>({
          start(controller): void {
            controller.enqueue({ type: "text-start", id: "n" });
            controller.enqueue({ type: "text-delta", id: "n", delta: "ok" });
            controller.enqueue({ type: "text-end", id: "n" });
            controller.enqueue({
              type: "finish",
              finishReason: { unified: "stop", raw: "stop" },
              usage,
            });
            controller.close();
          },
        }),
      });
    },
  };
  return route;
}

const options: LanguageModelV4CallOptions = {
  prompt: [{ role: "user", content: [{ type: "text", text: "hi" }] }],
};

type Route = "AI/ML API" | "NanoGPT";

function routeModel(
  route: Route,
  reporter: ReturnType<typeof createEndpointLogger>,
  respond: () => Response,
): LanguageModelV4 {
  const fetchFixture = Object.assign(
    mock(() => Promise.resolve(respond())),
    { preconnect: fetch.preconnect },
  );
  return route === "AI/ML API"
    ? createAimlApi(reporter, fetchFixture).chat("openai/gpt-fixture")
    : createNanoGPT(reporter, fetchFixture).chat("openai/gpt-fixture");
}

function withFailover(
  route: Route,
  primary: LanguageModelV4,
  next: LanguageModelV4 | undefined,
  outcomes: RouteRefusalOutcome[],
): LanguageModelV4 {
  return withContentRefusalFailover(
    primary,
    () =>
      Promise.resolve(
        next ? { model: next, onFailover: (): void => undefined } : undefined,
      ),
    (outcome) => {
      outcomes.push(outcome);
    },
    route === "AI/ML API" ? classifyAimlApiRouteRefusal : undefined,
    classifyRouteRefusalPart,
  );
}

function quietReporter(): {
  reporter: ReturnType<typeof createEndpointLogger>;
  infoMessages: string[];
} {
  const reporter = createEndpointLogger(false, defaultLocale);
  const infoMessages: string[] = [];
  spyOn(reporter, "info").mockImplementation((message: string) => {
    infoMessages.push(message);
  });
  spyOn(reporter, "error").mockImplementation(() => undefined);
  spyOn(reporter, "warn").mockImplementation(() => undefined);
  return { reporter, infoMessages };
}

describe.each<Route>(["AI/ML API", "NanoGPT"])("%s refusal field", (route) => {
  it("a stream of only delta.refusal chunks ends content-filter, not an empty stop", async () => {
    clearRouteStalls();
    const { reporter, infoMessages } = quietReporter();
    const result = streamText({
      model: routeModel(route, reporter, refusalOnlyStream),
      prompt: "hi",
      maxRetries: 0,
    });
    expect(await result.text).toBe("");
    expect(await result.finishReason).toBe("content-filter");
    expect(infoMessages).toContain(
      OperationalOutcome.PROVIDER_CONTENT_POLICY_REFUSAL,
    );
  });

  it("a delta.refusal stream before any output fails over once to the next route", async () => {
    clearRouteStalls();
    const { reporter } = quietReporter();
    const next = nextRoute();
    const outcomes: RouteRefusalOutcome[] = [];
    const wrapped = withFailover(
      route,
      routeModel(route, reporter, refusalOnlyStream),
      next,
      outcomes,
    );
    const result = streamText({ model: wrapped, prompt: "hi", maxRetries: 0 });
    expect(await result.text).toBe("ok");
    expect(next.calls).toBe(1);
    expect(outcomes.map(({ kind, ending }) => [kind, ending])).toEqual([
      ["content-policy", "recovered"],
    ]);
  });

  it("a delta.refusal stream with no other route keeps the content-filter finish", async () => {
    clearRouteStalls();
    const { reporter } = quietReporter();
    const outcomes: RouteRefusalOutcome[] = [];
    const wrapped = withFailover(
      route,
      routeModel(route, reporter, refusalOnlyStream),
      undefined,
      outcomes,
    );
    const result = streamText({ model: wrapped, prompt: "hi", maxRetries: 0 });
    expect(await result.finishReason).toBe("content-filter");
    expect(outcomes.map(({ ending }) => ending)).toEqual(["no-other-route"]);
  });

  it("a non-streamed message.refusal ends content-filter and logs the refusal", async () => {
    clearRouteStalls();
    const { reporter, infoMessages } = quietReporter();
    const generated = await generateText({
      model: routeModel(route, reporter, refusalCompletion),
      prompt: "hi",
      maxRetries: 0,
    });
    expect(generated.text).toBe("");
    expect(generated.finishReason).toBe("content-filter");
    expect(infoMessages).toContain(
      OperationalOutcome.PROVIDER_CONTENT_POLICY_REFUSAL,
    );
  });

  it("a non-streamed message.refusal fails over once to the next route", async () => {
    clearRouteStalls();
    const { reporter } = quietReporter();
    const next = nextRoute();
    const outcomes: RouteRefusalOutcome[] = [];
    const wrapped = withFailover(
      route,
      routeModel(route, reporter, refusalCompletion),
      next,
      outcomes,
    );
    const generated = await generateText({
      model: wrapped,
      prompt: "hi",
      maxRetries: 0,
    });
    expect(generated.text).toBe("ok");
    expect(next.calls).toBe(1);
    expect(outcomes.map(({ kind, ending }) => [kind, ending])).toEqual([
      ["content-policy", "recovered"],
    ]);
  });
});

describe("surfaceStreamedRefusal", () => {
  const read = async (text: string): Promise<string> => {
    const { reporter } = quietReporter();
    return await new Response(
      surfaceStreamedRefusal(new Response(text).body ?? new ReadableStream(), {
        logger: reporter,
        provider: "fixture",
        model: null,
      }),
    ).text();
  };

  it("passes a stream without a refusal through byte for byte", async () => {
    const text = `data: ${JSON.stringify({
      choices: [{ index: 0, delta: { content: "Hi" }, finish_reason: "stop" }],
    })}\r\n\r\ndata: [DONE]\r\n\r\n`;
    expect(await read(text)).toBe(text);
  });

  it("keeps text written before a refusal and marks the finish content_filter", async () => {
    const out = await read(
      [
        { choices: [{ index: 0, delta: { content: "Partial" } }] },
        { choices: [{ index: 0, delta: { refusal: "No." } }] },
        { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
      ]
        .map((event) => `data: ${JSON.stringify(event)}\n\n`)
        .join(""),
    );
    expect(out).toContain('"content":"Partial"');
    expect(out).toContain('"refusal":"No."');
    expect(out).toContain('"finish_reason":"content_filter"');
    expect(out).not.toContain('"finish_reason":"stop"');
  });

  it("adds the content_filter finish a refused stream never sent", async () => {
    const out = await read(
      `data: ${JSON.stringify({
        choices: [{ index: 0, delta: { refusal: "No." } }],
      })}\n\ndata: [DONE]\n\n`,
    );
    expect(out.indexOf('"finish_reason":"content_filter"')).toBeLessThan(
      out.indexOf("[DONE]"),
    );
  });

  it("maps finish_reason refusal with no delta.refusal to content_filter (prod V3on1p)", async () => {
    clearRouteStalls();
    const { reporter, infoMessages } = quietReporter();
    const refusalFinishStream = (): Response =>
      new Response(
        [
          { choices: [{ index: 0, delta: {}, finish_reason: "refusal" }] },
        ]
          .map((event) => `data: ${JSON.stringify(event)}\n\n`)
          .join("")
          .concat("data: [DONE]\n\n"),
        { status: 200, headers: { "content-type": "text/event-stream" } },
      );
    const result = streamText({
      model: routeModel("NanoGPT", reporter, refusalFinishStream),
      prompt: "hi",
      maxRetries: 0,
    });
    expect(await result.text).toBe("");
    expect(await result.finishReason).toBe("content-filter");
    expect(infoMessages).toContain(
      OperationalOutcome.PROVIDER_CONTENT_POLICY_REFUSAL,
    );
  });

  it("maps non-streamed finish_reason refusal with no message.refusal to content_filter", async () => {
    clearRouteStalls();
    const { reporter, infoMessages } = quietReporter();
    const refusalFinishCompletion = (): Response =>
      Response.json({
        choices: [
          {
            index: 0,
            message: { role: "assistant", content: null },
            finish_reason: "refusal",
          },
        ],
        usage: { prompt_tokens: 4, completion_tokens: 0, total_tokens: 4 },
      });
    const generated = await generateText({
      model: routeModel("NanoGPT", reporter, refusalFinishCompletion),
      prompt: "hi",
      maxRetries: 0,
    });
    expect(generated.text).toBe("");
    expect(generated.finishReason).toBe("content-filter");
    expect(infoMessages).toContain(
      OperationalOutcome.PROVIDER_CONTENT_POLICY_REFUSAL,
    );
  });
});
