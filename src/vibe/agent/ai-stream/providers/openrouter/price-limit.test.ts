import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  afterEach,
  describe,
  expect,
  it,
  setSystemTime,
  spyOn,
} from "bun:test";

import { bindProviderRequestBody } from "../wire/stream-transport";
import {
  applyPriceLimit,
  clearRestingLimits,
  HOST_PRICE_LIMIT_FACTOR,
  LIMIT_REST_MS,
  withGoneEndpointFallback,
  withPriceLimitFallback,
} from "./price-limit";
import {
  applyPriceRouting,
  clearGoneCatalogEndpoints,
  getOpenRouterCatalogEndpoint,
  GONE_ENDPOINT_REST_MS,
  isJsonRecord,
  type JsonRecord,
  parseJsonValue,
} from "./routing";

const logger = createEndpointLogger(false, defaultLocale);
const PRICE = { inputTokenCost: 0.2, outputTokenCost: 16 };
const LIMIT = { prompt: 0.2, completion: 16 };
const DEAR = {
  prompt: 0.2 * HOST_PRICE_LIMIT_FACTOR,
  completion: 16 * HOST_PRICE_LIMIT_FACTOR,
};

afterEach(() => {
  clearRestingLimits();
  clearGoneCatalogEndpoints();
  setSystemTime();
});

function limited(provider?: JsonRecord): JsonRecord {
  const body: JsonRecord = {
    model: "moonshotai/kimi-k3",
    messages: [],
    ...(provider && { provider }),
  };
  applyPriceRouting(body);
  applyPriceLimit(body, PRICE);
  return body;
}

async function send(
  answers: Response[],
  body = limited(),
  signal?: AbortSignal,
): Promise<{ response: Response; sent: (JsonRecord | null)[] }> {
  const sent: (JsonRecord | null)[] = [];
  const fetchImpl = Object.assign(
    (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      expect(input).toBe("https://openrouter.test");
      const wire = parseJsonValue(String(init?.body));
      const provider = isJsonRecord(wire) ? wire["provider"] : undefined;
      sent.push(isJsonRecord(provider) ? provider : null);
      return Promise.resolve(
        answers[sent.length - 1] ?? new Response("none", { status: 500 }),
      );
    },
    { preconnect: (): void => undefined },
  );
  const response = await withPriceLimitFallback(fetchImpl, {
    logger,
    serialize: (value) => JSON.stringify(value),
  })(
    "https://openrouter.test",
    bindProviderRequestBody({ signal }, JSON.stringify(body), body),
  );
  return { response, sent };
}

describe("OpenRouter price limit", () => {
  it("names the limit next to the price order", () => {
    expect(limited()["provider"]).toEqual({
      sort: "price",
      allow_fallbacks: true,
      max_price: LIMIT,
      preferred_max_latency: { p90: 20 },
    });
  });

  it("leaves a pinned host and a model without a token price alone", () => {
    expect(limited({ only: ["wafer/us"] })["provider"]).not.toHaveProperty(
      "max_price",
    );
    const body: JsonRecord = { model: "x", messages: [], provider: {} };
    applyPriceLimit(body, {});
    expect(body["provider"]).toEqual({});
  });

  it("keeps the first answer when a host served it", async () => {
    const { response, sent } = await send([new Response("cheap")]);
    expect(await response.text()).toBe("cheap");
    expect(sent).toHaveLength(1);
  });

  it.each([404, 429, 502, 503])(
    "asks dearer hosts only after a %d at the shown price, then any host",
    async (status) => {
      const body = limited({ ignore: ["Wafer"] });
      const refused = (): Response => new Response("refused", { status });
      const second = await send([refused(), new Response("dear")], body);
      expect(await second.response.text()).toBe("dear");
      expect(second.sent.map((p) => p?.["max_price"])).toEqual([LIMIT, DEAR]);

      const third = await send([refused(), refused(), new Response("any")], body);
      expect(await third.response.text()).toBe("any");
      expect(third.sent).toHaveLength(3);
      // The host that failed before stays skipped.
      expect(third.sent[2]).toEqual({
        ignore: ["Wafer"],
        sort: "price",
        allow_fallbacks: true,
      });
    },
  );

  it("does not repeat a request the model or the account refused", async () => {
    for (const status of [400, 401, 403]) {
      const { response, sent } = await send([
        new Response("no", { status }),
        new Response("never"),
      ]);
      expect(response.status).toBe(status);
      expect(await response.text()).toBe("no");
      expect(sent).toHaveLength(1);
    }
  });

  it("drops a limit, never the length, while the balance does not cover it", async () => {
    // A long answer costs what the balance has; a limit sets aside its price.
    let balance = 10;
    let cheapHostFull = false;
    const sent: { limit: string; maxTokens: JsonRecord[string] }[] = [];
    const hosts = Object.assign(
      (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        expect(input).toBe("https://openrouter.test");
        const wire = parseJsonValue(String(init?.body));
        if (!isJsonRecord(wire) || !isJsonRecord(wire["provider"])) {
          expect.unreachable("the request names its provider");
        }
        const max = wire["provider"]["max_price"];
        const limit = !isJsonRecord(max)
          ? "free"
          : max["prompt"] === LIMIT.prompt
            ? "shown"
            : "dear";
        sent.push({ limit, maxTokens: wire["max_tokens"] ?? null });
        if (balance < { shown: 8, dear: 20, free: 10 }[limit]) {
          return Promise.resolve(new Response("can only", { status: 402 }));
        }
        return Promise.resolve(
          limit === "shown" && cheapHostFull
            ? new Response("full", { status: 429 })
            : new Response("answer"),
        );
      },
      { preconnect: (): void => undefined },
    );
    const step = async (provider?: JsonRecord): Promise<string> => {
      sent.length = 0;
      const body = { ...limited(provider), max_tokens: 943_718 };
      // Each step builds its own client: the memory is not in the wrapper.
      const response = await withPriceLimitFallback(hosts, {
        logger,
        serialize: (value) => JSON.stringify(value),
      })(
        "https://openrouter.test",
        bindProviderRequestBody({}, JSON.stringify(body), body),
      );
      return `${response.status} ${sent.map((s) => s.limit).join(" ")}`;
    };
    expect(await step()).toBe("200 shown");
    // The wider limit is not covered: it rests, the shown price is still asked.
    cheapHostFull = true;
    expect(await step()).toBe("200 shown dear free");
    expect(sent.map(({ maxTokens }) => maxTokens)).toEqual([
      943_718, 943_718, 943_718,
    ]);
    expect(await step({ ignore: ["Wafer"] })).toBe("200 shown free");
    // Not even the shown price is covered: every limit rests.
    cheapHostFull = false;
    balance = 5;
    expect(await step()).toBe("402 shown free");
    expect(await step()).toBe("402 free");
    // Topped up: the limits are back after the rest.
    balance = 50;
    expect(await step()).toBe("200 free");
    setSystemTime(new Date(Date.now() + LIMIT_REST_MS + 1));
    cheapHostFull = true;
    expect(await step()).toBe("200 shown dear");
  });

  it("does not send again for someone who stopped the answer", async () => {
    const { sent } = await send(
      [new Response("busy", { status: 429 }), new Response("never")],
      limited(),
      AbortSignal.abort(),
    );
    expect(sent).toHaveLength(1);
  });

  // Some hosts double their price above 200K tokens.
  it("answers a long prompt in the dearer price step, every time", async () => {
    const wires: string[] = [];
    const hosts = Object.assign(
      (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        expect(input).toBe("https://openrouter.test");
        const wire = String(init?.body);
        wires.push(wire);
        return Promise.resolve(
          wire.includes('"max_price"')
            ? new Response("No endpoints found that satisfy the max price", {
                status: 404,
              })
            : new Response("long answer"),
        );
      },
      { preconnect: (): void => undefined },
    );
    const send = withPriceLimitFallback(hosts, {
      logger,
      serialize: (value) => JSON.stringify(value),
    });
    const content = "word ".repeat(250_000);
    for (let turn = 1; turn <= 3; turn += 1) {
      const body = limited();
      body["messages"] = [{ role: "user", content }];
      const response = await send(
        "https://openrouter.test",
        bindProviderRequestBody({}, JSON.stringify(body), body),
      );
      expect(await response.text()).toBe("long answer");
      expect(wires).toHaveLength(turn * 3);
      // The whole prompt goes out again, only the limit is gone.
      expect(wires.at(-1)?.includes(content)).toBe(true);
    }
  });

  it("Stop ends whichever of the two requests is running", async () => {
    for (const stopDuring of [1, 2]) {
      const stop = new AbortController();
      let calls = 0;
      const hosts = Object.assign(
        (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        expect(input).toBe("https://openrouter.test");
          calls += 1;
          if (calls < stopDuring) {
            return Promise.resolve(new Response("busy", { status: 429 }));
          }
          const { promise, reject } = Promise.withResolvers<Response>();
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("stopped", "AbortError"));
          });
          queueMicrotask(() => stop.abort());
          return promise;
        },
        { preconnect: (): void => undefined },
      );
      const body = limited();
      const answer = withPriceLimitFallback(hosts, {
        logger,
        serialize: (value) => JSON.stringify(value),
      })(
        "https://openrouter.test",
        bindProviderRequestBody(
          { signal: stop.signal },
          JSON.stringify(body),
          body,
        ),
      );
      await expect(answer).rejects.toThrow("stopped");
      expect(calls).toBe(stopDuring);
    }
  });
});

describe("a pinned host that is gone", () => {
  const model = "deepseek/deepseek-v4-pro";
  const pin = getOpenRouterCatalogEndpoint(model) ?? "no pin";
  const refusal = (step: string): Response =>
    Response.json(
      {
        error: {
          code: 404,
          message: "No allowed providers are available for the selected model.",
          metadata: { failed_routing_step: step },
        },
      },
      { status: 404 },
    );

  async function ask(
    answers: Response[],
  ): Promise<{ status: number; sent: (JsonRecord | null)[] }> {
    const sent: (JsonRecord | null)[] = [];
    const hosts = Object.assign(
      (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        expect(input).toBe("https://openrouter.test");
        const wire = parseJsonValue(String(init?.body));
        const provider = isJsonRecord(wire) ? wire["provider"] : undefined;
        sent.push(isJsonRecord(provider) ? provider : null);
        return Promise.resolve(answers[sent.length - 1] ?? new Response("answer"));
      },
      { preconnect: (): void => undefined },
    );
    const serialize = (value: JsonRecord): string => JSON.stringify(value);
    const body: JsonRecord = { model, messages: [] };
    applyPriceRouting(body);
    applyPriceLimit(body, PRICE);
    const response = await withGoneEndpointFallback(
      withPriceLimitFallback(hosts, { logger, serialize }),
      { logger, price: PRICE, serialize },
    )(
      "https://openrouter.test",
      bindProviderRequestBody({}, JSON.stringify(body), body),
    );
    return { status: response.status, sent };
  }

  const free = {
    sort: "price",
    allow_fallbacks: true,
    max_price: LIMIT,
    preferred_max_latency: { p90: 20 },
  };
  const pinned = { only: [pin], allow_fallbacks: true };

  it("is answered by another host under the price limit, and one error names it", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      expect(await ask([refusal("Filter by Allowed Providers")])).toEqual({
        status: 200,
        sent: [pinned, free],
      });
      // The next request does not ask the lost host first.
      expect(await ask([])).toEqual({ status: 200, sent: [free] });
      expect(error).toHaveBeenCalledTimes(1);
      expect(error.mock.calls[0]?.[1]).toMatchObject({ model, endpoint: pin });
      setSystemTime(new Date(Date.now() + GONE_ENDPOINT_REST_MS + 1000));
      expect(await ask([])).toEqual({ status: 200, sent: [pinned] });
    } finally {
      error.mockRestore();
    }
  });

  it("keeps the pin after any other refusal", async () => {
    for (const answer of [
      refusal("Filter by Tool Support"),
      new Response("not found", { status: 404 }),
      new Response("busy", { status: 429 }),
    ]) {
      const { status } = answer;
      expect(await ask([answer])).toEqual({ status, sent: [pinned] });
    }
    expect((await ask([])).sent).toEqual([pinned]);
  });
});
