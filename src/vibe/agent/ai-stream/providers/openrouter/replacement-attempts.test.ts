/**
 * OpenRouter fetch layer: output passes through as it arrives, and an attempt
 * is replaced on another host only when its response body fails.
 */

import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { streamText } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { describe, expect, it, spyOn } from "bun:test";

import { withVerifiedEndpointDispatch, applyExpectedCostRouting } from "./expected-cost";
import { withPriceLimitFallback } from "./price-limit";
import { ROUTE_STALL_HOLD_MS } from "../routing/route-stall-breaker";
import {
  type FetchFn,
  fetchWithReplacement,
  parseSseEvent,
  ATTEMPT_REPLACE_HEADER,
  attemptReplacedMarkerSchema,
} from "./replacement-attempts";
import {
  applyPriceRouting,
  clearOpenRouterHostStalls,
  fitOpenRouterAffordableMaxTokens,
  ignoredOpenRouterHosts,
  type JsonRecord,
  recordOpenRouterHostStall,
} from "./routing";

const logger = createEndpointLogger(false, defaultLocale);
const encoder = new TextEncoder();

function chunk(
  provider: string,
  delta: { content?: string; reasoning?: string },
): string {
  return `data: ${JSON.stringify({
    id: `gen-${provider}`,
    provider,
    model: "deepseek/deepseek-v4.1-flash-1214",
    choices: [{ index: 0, delta }],
  })}\n\n`;
}

function finish(provider: string): string {
  return (
    `data: ${JSON.stringify({
      id: `gen-${provider}`,
      provider,
      choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
      usage: {
        prompt_tokens: 10,
        completion_tokens: 5,
        total_tokens: 15,
        cost: 0.0001,
      },
    })}\n\n` + "data: [DONE]\n\n"
  );
}

function sse(events: string[]): Response {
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

function interruptedSse(events: string[]): Response {
  const chunks = events.values();
  return new Response(
    new ReadableStream<Uint8Array>({
      pull(controller): void {
        const next = chunks.next();
        if (next.done) {
          controller.error(new Error("fixture upstream body interrupted"));
          return;
        }
        controller.enqueue(encoder.encode(next.value));
      },
    }),
    { headers: { "content-type": "text/event-stream" } },
  );
}

/** Words → content chunks of a few chars, like a real stream. */
function words(provider: string, text: string): string[] {
  return (text.match(/[\s\S]{1,6}/gu) ?? []).map((part) =>
    chunk(provider, { content: part }),
  );
}

const CLEAN_ANSWER =
  "Quantum computers use qubits, which can hold a superposition of 0 and 1. This lets some problems, like factoring and simulating molecules, run much faster than on classical machines. ".repeat(
    2,
  );
const DSML =
  '<｜DSML｜ calls>\n<｜DSML｜ invoke name="execute-tool">\n<｜DSML｜ parameter name="toolName" string="true">rename-thread</｜DSML｜ parameter>';

interface Recorded {
  readonly bodies: JsonRecord[];
  readonly headers: Headers[];
}

function fakeFetch(responses: (() => Response)[]): FetchFn & Recorded {
  const bodies: JsonRecord[] = [];
  const headers: Headers[] = [];
  let call = 0;
  const fn = async (
    _url: string | Request | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    bodies.push(JSON.parse(String(init?.body)));
    headers.push(new Headers(init?.headers));
    const next = responses[call++];
    if (!next) {
      return new Response("no more responses", { status: 500 });
    }
    return next();
  };
  return Object.assign(fn, { bodies, headers });
}

function chatBody(stream = true): JsonRecord {
  const body: JsonRecord = {
    model: "deepseek/deepseek-v4.1-flash-1214",
    stream,
    messages: [{ role: "user", content: "Explain quantum computing briefly." }],
  };
  applyPriceRouting(body);
  return body;
}

async function run(
  fetchImpl: FetchFn,
  replaceAfterRelease: boolean,
  body = chatBody(),
): Promise<string> {
  const res = await fetchWithReplacement(
    "https://openrouter.ai/api/v1/chat/completions",
    { method: "POST" },
    body,
    {
      fetchImpl,
      logger,
      serialize: (b) => JSON.stringify(b),
      replaceAfterRelease,
    },
  );
  return res.text();
}

describe("price routing", () => {
  it("adds sort=price with fallbacks", () => {
    expect(chatBody()["provider"]).toEqual({
      sort: "price",
      allow_fallbacks: true,
    });
  });
  it("restricts catalog pricing to the endpoint quoted by the scanner", () => {
    const body: JsonRecord = { model: "z-ai/glm-5.2", messages: [] };
    applyPriceRouting(body);
    expect(body["provider"]).toEqual({
      only: ["wafer/us"],
      allow_fallbacks: true,
    });
  });
  it("keeps a pinned provider order", () => {
    const body: JsonRecord = {
      model: "x-ai/grok-4.7",
      messages: [],
      provider: { order: ["deepinfra"], allow_fallbacks: false },
    };
    applyPriceRouting(body);
    expect(body["provider"]).toEqual({
      order: ["deepinfra"],
      allow_fallbacks: false,
    });
  });

  it("pins MiniMax M3.1 Flash to Venice so ModelRun cannot serve the request", () => {
    const body = {
      model: "minimax/minimax-m3.1-flash",
      provider: { order: ["modelrun/fp4"] },
    };
    applyPriceRouting(body);
    expect(body.provider).toMatchObject({ only: ["venice"] });
  });

  it("routes x-ai/grok-4.7 past Google and holds dynamically stalled hosts for the stall window", () => {
    clearOpenRouterHostStalls();
    const grok: JsonRecord = { model: "x-ai/grok-4.7", messages: [] };
    applyPriceRouting(grok);
    expect(grok["provider"]).toEqual({
      sort: "price",
      allow_fallbacks: true,
      ignore: ["Google"],
    });
    // The pinned Qwen4 host takes no video: a clip goes to the others.
    const clip: JsonRecord = {
      model: "qwen/qwen4-35b-a3b",
      messages: [{ role: "user", content: [{ type: "video_url" }] }],
    };
    applyPriceRouting(clip);
    expect(clip["provider"]).toEqual({
      sort: "price",
      allow_fallbacks: true,
      ignore: ["Alibaba"],
    });
    const text: JsonRecord = { model: "qwen/qwen4-35b-a3b", messages: [] };
    applyPriceRouting(text);
    expect(text["provider"]).toMatchObject({ only: ["darkbloom/int4"] });

    const now = Date.now();
    recordOpenRouterHostStall("deepseek/deepseek-v4.1-flash-1214", "FlakyHost", now);
    expect(
      ignoredOpenRouterHosts("deepseek/deepseek-v4.1-flash-1214", now + 1000),
    ).toEqual(["FlakyHost"]);
    const deepseek: JsonRecord = {
      model: "deepseek/deepseek-v4.1-flash-1214",
      messages: [],
    };
    applyPriceRouting(deepseek);
    expect(deepseek["provider"]).toEqual({
      sort: "price",
      allow_fallbacks: true,
      ignore: ["FlakyHost"],
    });
    expect(
      ignoredOpenRouterHosts(
        "deepseek/deepseek-v4.1-flash-1214",
        now + ROUTE_STALL_HOLD_MS + 1,
      ),
    ).toEqual([]);
    clearOpenRouterHostStalls();
  });
});

describe("replacement attempts: streaming", () => {
  it("broken-looking text passes through byte for byte, one request", async () => {
    const events = [
      ...words("Wafer", CLEAN_ANSWER),
      ...words("Wafer", DSML),
      ...words("Wafer", "Done. ".repeat(500)),
      finish("Wafer"),
    ];
    const fetchImpl = fakeFetch([() => sse(events)]);
    expect(await run(fetchImpl, true)).toBe(events.join(""));
    expect(fetchImpl.bodies.length).toBe(1);
  });

});

describe("replacement attempts: non-streaming (/v1 generate)", () => {
  it("returns the answer unchanged whatever it says", async () => {
    const body = JSON.stringify({
      id: "gen-1",
      provider: "Wafer",
      choices: [
        { index: 0, message: { role: "assistant", content: `Ok. ${DSML}` } },
      ],
    });
    const fetchImpl = fakeFetch([() => new Response(body)]);
    expect(await run(fetchImpl, false, chatBody(false))).toBe(body);
    expect(fetchImpl.bodies.length).toBe(1);
  });
});

describe("replacement attempts through the real OpenRouter provider", () => {
  it("retries an interrupted HTTP 200 stream on a different host", async () => {
    const upstream = fakeFetch([
      () => interruptedSse(words("BadHost", CLEAN_ANSWER)),
      () => sse([chunk("Wafer", { content: "Recovered answer." }), finish("Wafer")]),
    ]);
    const text = await run(upstream, true);
    expect(text).toContain('"rule":"upstream-body-read"');
    expect(text).toContain("Recovered answer.");
    expect(upstream.bodies[1]?.["provider"]).toEqual({
      sort: "price",
      allow_fallbacks: true,
      ignore: ["BadHost"],
    });
  });

  it("leaves an interrupted stream visible without retrying an emitted tool call", async () => {
    const tool = 'data: {"provider":"BadHost","choices":[{"delta":{"tool_calls":[{}]}}]}\n\n';
    const upstream = fakeFetch([() => interruptedSse([tool])]);
    await expect(run(upstream, true)).rejects.toThrow("fixture upstream body interrupted");
    expect(upstream.bodies).toHaveLength(1);
  });

  it("reports an interrupted body without excluding its only configured host", async () => {
    const body = chatBody();
    body["provider"] = { only: ["venice"], allow_fallbacks: true };
    const fetchImpl = fakeFetch([
      () => interruptedSse(words("Venice", CLEAN_ANSWER)),
    ]);
    await expect(run(fetchImpl, true, body)).rejects.toThrow(
      "fixture upstream body interrupted",
    );
    expect(fetchImpl.bodies).toHaveLength(1);
  });

  it("SDK sees the retry; the marker arrives as a raw part", async () => {
    const good = [...words("Wafer", "Fresh clean answer."), finish("Wafer")];
    const upstream = fakeFetch([
      () => interruptedSse(words("BadHost", CLEAN_ANSWER)),
      () => sse(good),
    ]);

    const provider = createOpenRouter({
      apiKey: "test",
      fetch: Object.assign(async (url: string | URL | Request, init?: RequestInit) => {
        const headers = new Headers(init?.headers);
        const replace = headers.get(ATTEMPT_REPLACE_HEADER) === "1";
        headers.delete(ATTEMPT_REPLACE_HEADER);
        const body: JsonRecord = JSON.parse(String(init?.body));
        applyPriceRouting(body);
        return fetchWithReplacement(url, { ...init, headers }, body, {
          fetchImpl: upstream,
          logger,
          serialize: (b) => JSON.stringify(b),
          replaceAfterRelease: replace,
        });
      }, { preconnect: fetch.preconnect }),
    });
    const result = streamText({
      model: provider.chat("deepseek/deepseek-v4.1-flash-1214"),
      prompt: "Explain quantum computing briefly.",
      includeRawChunks: true,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });

    let text = "";
    let textAfterMarker = "";
    let markers = 0;
    let errors = 0;
    for await (const part of result.fullStream) {
      if (part.type === "raw") {
        if (attemptReplacedMarkerSchema.safeParse(part.rawValue).success) {
          markers++;
        }
      } else if (part.type === "text-delta") {
        text += part.text;
        if (markers > 0) {
          textAfterMarker += part.text;
        }
      } else if (part.type === "error") {
        errors++;
      }
    }
    expect(errors).toBe(0);
    expect(markers).toBe(1);
    expect(textAfterMarker).toBe("Fresh clean answer.");
    // The opt-in header never leaves the wrapper.
    expect(upstream.headers[0]?.get(ATTEMPT_REPLACE_HEADER)).toBeNull();
    expect(upstream.bodies[0]?.["provider"]).toEqual({
      sort: "price",
      allow_fallbacks: true,
    });
    const usage = await result.usage;
    expect(usage.outputTokens).toBe(5);
  });
});

describe("OpenRouter affordable max_tokens retry", () => {
  it("fits max_tokens inside the provider-stated affordable budget and rejects tiny budgets", () => {
    const body: JsonRecord = {
      model: "moonshotai/kimi-k3",
      max_tokens: 943718,
      messages: [{ role: "user", content: "hi" }],
    };
    const fitted = fitOpenRouterAffordableMaxTokens(
      body,
      "This request requires more credits, or fewer max_tokens. You requested up to 889413 tokens, but can only afford 593838.",
    );
    expect(fitted).not.toBeNull();
    expect(fitted?.nextMaxTokens).toBe(Math.floor(593838 * 0.95));
    expect(fitted?.body["max_tokens"]).toBe(Math.floor(593838 * 0.95));

    expect(
      fitOpenRouterAffordableMaxTokens(
        body,
        "This request requires more credits, or fewer max_tokens. You requested up to 889413 tokens, but can only afford 500.",
      ),
    ).toBeNull();
  });

  it("retries once on HTTP 402 with the affordable max_tokens and streams the recovery", async () => {
    const fetchImpl = fakeFetch([
      () =>
        new Response(
          JSON.stringify({
            error: {
              code: 402,
              message:
                "This request requires more credits, or fewer max_tokens. You requested up to 889413 tokens, but can only afford 593838.",
            },
          }),
          { status: 402, headers: { "content-type": "application/json" } },
        ),
      () =>
        sse([
          chunk("GoodHost", { content: "Recovered cleanly." }),
          finish("GoodHost"),
        ]),
    ]);
    const response = await fetchWithReplacement(
      "https://openrouter.ai/api/v1/chat/completions",
      { method: "POST" },
      {
        model: "moonshotai/kimi-k3",
        stream: true,
        max_tokens: 943718,
        messages: [{ role: "user", content: "hi" }],
      },
      {
        fetchImpl,
        logger,
        serialize: (b) => JSON.stringify(b),
        replaceAfterRelease: false,
      },
    );
    expect(response.status).toBe(200);
    expect(fetchImpl.bodies).toHaveLength(2);
    expect(fetchImpl.bodies[1]?.["max_tokens"]).toBe(Math.floor(593838 * 0.95));
    expect(await response.text()).toContain("Recovered cleanly.");
  });

  it("reports an answer that ended at the length the balance allowed", async () => {
    const error = spyOn(logger, "error");
    const fetchImpl = fakeFetch([
      () =>
        new Response(
          "You requested up to 943718 tokens, but can only afford 30000.",
          { status: 402 },
        ),
      () =>
        sse([
          chunk("GoodHost", { content: "Half an" }),
          finish("GoodHost").replace('"stop"', '"length"'),
        ]),
    ]);
    const response = await fetchWithReplacement(
      "https://openrouter.ai/api/v1/chat/completions",
      { method: "POST" },
      {
        model: "moonshotai/kimi-k3",
        stream: true,
        max_tokens: 943_718,
        messages: [],
      },
      {
        fetchImpl,
        logger,
        serialize: (b) => JSON.stringify(b),
        replaceAfterRelease: false,
      },
    );
    expect(await response.text()).toContain("Half an");
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0]?.[0]).toContain("cut short");
    error.mockRestore();
  });

  it("retries once on an in-band SSE 402 error frame before any output", async () => {
    const fetchImpl = fakeFetch([
      () =>
        sse([
          `data: ${JSON.stringify({
            error: {
              code: 402,
              message:
                "This request requires more credits, or fewer max_tokens. You requested up to 889413 tokens, but can only afford 593838.",
            },
          })}\n\n`,
        ]),
      () =>
        sse([
          chunk("GoodHost", { content: "Recovered from SSE 402." }),
          finish("GoodHost"),
        ]),
    ]);
    const response = await fetchWithReplacement(
      "https://openrouter.ai/api/v1/chat/completions",
      { method: "POST" },
      {
        model: "moonshotai/kimi-k3",
        stream: true,
        max_tokens: 943718,
        messages: [{ role: "user", content: "hi" }],
      },
      {
        fetchImpl,
        logger,
        serialize: (b) => JSON.stringify(b),
        replaceAfterRelease: false,
      },
    );
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Recovered from SSE 402.");
    expect(fetchImpl.bodies).toHaveLength(2);
    expect(fetchImpl.bodies[1]?.["max_tokens"]).toBe(Math.floor(593838 * 0.95));
  });

  it("passes through HTTP 402 unchanged when the affordable budget is too small", async () => {
    const fetchImpl = fakeFetch([
      () =>
        new Response(
          JSON.stringify({
            error: {
              code: 402,
              message:
                "This request requires more credits, or fewer max_tokens. You requested up to 889413 tokens, but can only afford 256.",
            },
          }),
          { status: 402, headers: { "content-type": "application/json" } },
        ),
    ]);
    const response = await fetchWithReplacement(
      "https://openrouter.ai/api/v1/chat/completions",
      { method: "POST" },
      {
        model: "moonshotai/kimi-k3",
        stream: true,
        max_tokens: 943718,
        messages: [{ role: "user", content: "hi" }],
      },
      {
        fetchImpl,
        logger,
        serialize: (b) => JSON.stringify(b),
        replaceAfterRelease: false,
      },
    );
    expect(fetchImpl.bodies).toHaveLength(1);
    expect(response.status).toBe(402);
    expect(await response.text()).toContain("can only afford 256");
  });
});

describe("event-loop fairness", () => {
  it("lets timers run while it works through a large buffered burst", async () => {
    // Thousands of events already buffered: without slicing, every read
    // resolves by microtask and the whole burst runs as one task
    // (prod 5UNrcYvCAyAOhAvx). The clock moves one millisecond per reading,
    // so the burst outlasts a slice on a machine of any speed.
    const events = [
      ...words("Chutes", CLEAN_ANSWER.repeat(120)),
      finish("Chutes"),
    ];
    let clock = 0;
    const now = spyOn(performance, "now").mockImplementation(() => clock++);
    let otherWorkRan = false;
    let ranDuringBurst = false;
    const otherWork = setImmediate(() => {
      otherWorkRan = true;
    });
    try {
      const text = await run(fakeFetch([() => sse(events)]), false);
      ranDuringBurst = otherWorkRan;
      expect(text).toContain("[DONE]");
    } finally {
      clearImmediate(otherWork);
      now.mockRestore();
    }
    expect(ranDuringBurst).toBe(true);
  });
});


describe("verified endpoint capacity recovery", () => {
  const model = "moonshotai/kimi-k3";
  const datedModel = "moonshotai/kimi-k3-20260715";
  const price = { inputTokenCost: 0.192, outputTokenCost: 16 };

  it("continues visible text on the other exact endpoint and forwards only one settlement", async () => {
    const first = "The inventory contains two";
    const continuation = " desks and a lamp.";
    const body: JsonRecord = {
      model, stream: true, messages: [{ role: "user", content: "Summarize the inventory. ".repeat(450) }],
    };
    const route = applyExpectedCostRouting(body, price, undefined, logger);
    if (!route) {
      expect.unreachable("test requires a verified endpoint ladder");
      return;
    }
    const fake = fakeFetch([
      () => sse([chunk("Wafer", { content: first }), `data: ${JSON.stringify({
        provider: "Wafer",
        error: { message: "no capacity available for this model right now" },
        choices: [{ index: 0, delta: {}, finish_reason: "error" }],
      })}

`]),
      () => sse([...words("Wafer", first), chunk("Wafer", { content: continuation }), finish("Wafer")]),
    ]);
    const serialize = (value: JsonRecord): string => JSON.stringify(value);
    const dispatch = withVerifiedEndpointDispatch(
      Object.assign(fake, { preconnect: (): void => undefined }),
      serialize,
      route, logger,
    );
    try {
      const result = await run(withPriceLimitFallback(dispatch, { logger, serialize }), false, body);
      expect(result.split("\n\n").map((event) => parseSseEvent(event).text).join("")).toBe(first + continuation);
      expect(result).not.toContain("no capacity");
      expect(result.match(/"usage":/g)).toHaveLength(1);
      expect(fake.bodies).toHaveLength(2);
      expect(fake.bodies[0]).toMatchObject({ model: datedModel, provider: { only: ["wafer/fast"] } });
      expect(fake.bodies[1]).toMatchObject({ model: datedModel, provider: { only: ["wafer/us"] } });
      expect(fake.bodies[1]?.["messages"]).toEqual([
        { role: "user", content: "Summarize the inventory. ".repeat(450) },
        { role: "assistant", content: first },
        { role: "user", content: expect.stringContaining("Give only the continuation") },
      ]);
      const following: JsonRecord = { model, stream: true, messages: [{ role: "user", content: "Summarize the inventory. ".repeat(450) }] };
      applyExpectedCostRouting(following, price, undefined, logger);
      expect(following["provider"]).toMatchObject({ only: ["wafer/us", "particle-ai/mxfp4"] });
    } finally {
      clearOpenRouterHostStalls();
    }
  });

  it("moves past a verified endpoint that refuses capacity before sending text", async () => {
    const body: JsonRecord = { model, stream: true, messages: [{ role: "user", content: "summarize the inventory and available items ".repeat(300) }] };
    const route = applyExpectedCostRouting(body, price, undefined, logger);
    if (!route) {
      expect.unreachable("test requires a verified endpoint ladder");
      return;
    }
    const fake = fakeFetch([
      () => Response.json({ error: { message: "Provider capacity exhausted" } }, { status: 503 }),
      () => sse([chunk("Wafer", { content: "Ready." }), finish("Wafer")]),
    ]);
    const serialize = (value: JsonRecord): string => JSON.stringify(value);
    try {
      const result = await run(withVerifiedEndpointDispatch(
        Object.assign(fake, { preconnect: (): void => undefined }),
        serialize,
        route, logger,
      ), false, body);
      expect(result).toContain("Ready.");
      expect(fake.bodies[0]?.["provider"]).toMatchObject({ only: ["wafer/fast"] });
      expect(fake.bodies[1]?.["provider"]).toMatchObject({ only: ["wafer/us"] });
      expect(ignoredOpenRouterHosts(datedModel)).toContain("wafer/fast");
    } finally {
      clearOpenRouterHostStalls();
    }
  });
});

it("fits a large reservation before proceeding to a dearer host", async () => {
  const request = (): JsonRecord => ({
    model: "moonshotai/kimi-k3", stream: true, messages: [{ role: "user", content: "summarize the inventory and available items ".repeat(300) }], max_tokens: 80_000,
  });
  const price = { inputTokenCost: 0.192, outputTokenCost: 16 };
  const body = request();
  const route = applyExpectedCostRouting(body, price, undefined, logger);
  if (!route) {
    expect.unreachable("test requires verified endpoints");
    return;
  }
  const fake = fakeFetch([
    () => Response.json({
      error: { message: "You requested up to 80000 tokens, but can only afford 50000." },
    }, { status: 402 }),
    () => sse([chunk("Wafer", { content: "Ready." }), finish("Wafer")]),
  ]);
  const serialize = (value: JsonRecord): string => JSON.stringify(value);
  await run(withVerifiedEndpointDispatch(
    Object.assign(fake, { preconnect: (): void => undefined }),
    serialize,
    route, logger,
  ), false, body);
  expect(fake.bodies).toHaveLength(2);
  expect(fake.bodies[0]).toMatchObject({
    max_tokens: 80_000,
    provider: { only: ["wafer/fast"], max_price: { prompt: 0.153, completion: 16 } },
  });
  expect(fake.bodies[1]).toMatchObject({
    max_tokens: 47_500,
    provider: { only: ["wafer/fast"], max_price: { prompt: 0.153, completion: 16 } },
  });
});

it("uses the verified independent host when both Wafer endpoints report no capacity", async () => {
  const body: JsonRecord = { model: "moonshotai/kimi-k3", stream: true, messages: [{ role: "user", content: "summarize the inventory and available items ".repeat(300) }] };
  const route = applyExpectedCostRouting(
    body, { inputTokenCost: 0.192, outputTokenCost: 16 }, undefined, logger,
  );
  if (!route) {
    expect.unreachable("test requires verified endpoints");
    return;
  }
  const overloaded = (): Response =>
    Response.json({ error: { message: "no capacity available for this model right now" } }, { status: 503 });
  const fake = fakeFetch([
    overloaded, overloaded,
    () => sse([chunk("Particle AI", { content: "Ready." }), finish("Particle AI")]),
  ]);
  const serialize = (value: JsonRecord): string => JSON.stringify(value);
  try {
    const dispatch = withVerifiedEndpointDispatch(
      Object.assign(fake, { preconnect: (): void => undefined }), serialize, route, logger,
    );
    const result = await run(withPriceLimitFallback(dispatch, { logger, serialize }), false, body);
    expect(result).toContain("Ready.");
    expect(fake.bodies).toHaveLength(3);
    expect(fake.bodies[2]?.["provider"]).toMatchObject({
      only: ["particle-ai/mxfp4"], quantizations: ["mxfp4"],
    });
  } finally {
    clearOpenRouterHostStalls();
  }
});
