import { afterEach, expect, it, spyOn } from "bun:test";
import {
  generateText,
  jsonSchema,
  type ModelMessage,
  streamText,
  tool,
} from "ai";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { ApiProvider } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { clearRouteStalls } from "../../providers/routing/route-stall-breaker";
import { ProviderFactory } from "../model-choice/infra";
import { stepOutputTokenLimit } from "./output-token-limit";
import {
  ProviderRequestContextError,
  withProviderRequestBudget,
} from "./provider-request-budget";
import {
  estimateRequestInputTokens,
  estimateRequestSchemaTokens,
} from "../context/request-input";

const logger = createEndpointLogger(false, defaultLocale);
const context = rootlessToolExecutionContext();
const prompt = "Check inventory for the specified location.";

function mockProviderFetch(
  handler: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
) {
  return spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(handler, { preconnect: fetch.preconnect }),
  );
}

function lookupTools(descriptionRepeats: number) {
  return {
    lookup: tool({
      inputSchema: jsonSchema({
        type: "object",
        properties: {
          location: {
            type: "string",
            description: "A distinct location for inventory lookup. ".repeat(
              descriptionRepeats,
            ),
          },
        },
      }),
    }),
  };
}

function route(apiProvider: ApiProvider, providerModel: string) {
  const found = chatModelOptionsPool.find(
    (option) =>
      option.apiProvider === apiProvider &&
      option.providerModel === providerModel,
  );
  return (
    found ?? expect.unreachable(`Missing route ${apiProvider}/${providerModel}`)
  );
}

function completion(): Response {
  return Response.json({
    id: "fixture",
    model: "fixture",
    created: 1,
    choices: [
      {
        index: 0,
        message: { role: "assistant", content: "Found" },
        finish_reason: "stop",
      },
    ],
  });
}

const wireShape = z.looseObject({
  model: z.string(),
  max_tokens: z.number().optional(),
  max_completion_tokens: z.number().optional(),
  messages: z.array(z.looseObject({ role: z.string(), content: z.json() })),
  tools: z.array(z.json()).optional(),
});

afterEach(() => clearRouteStalls());

it("rewrites both root budgets without encoding the large message again", async () => {
  const providerRoute = route(ApiProvider.VENICE_AI, "claude-sonnet-5-5");
  const send = mockProviderFetch(() => Promise.resolve(completion()));
  const transport = withProviderRequestBudget(fetch, {
    ...providerRoute,
    maxOutputTokens: 512,
  });
  const media = JSON.stringify({
    type: "image_url",
    image_url: { url: `data:image/png;base64,${"YQ==".repeat(1_250_000)}` },
  });
  const messages = `[{"role":"user","content":[${media}],"metadata":{"max_tokens":1234,"label":"\\\"},["}}]`;
  const original = ` { "max_tokens" : 900, "messages" : ${messages},
    "model": "${providerRoute.providerModel}", "max_\\u0074okens": 800,
    "max_completion_tokens": {"legacy":[3,4]} }`;
  try {
    await transport("https://api.venice.ai/chat/completions", {
      method: "POST",
      body: original,
    });
    const sent = String(send.mock.lastCall?.[1]?.body);
    expect(sent).toContain(`"messages" : ${messages}`);
    const parsed = wireShape.parse(JSON.parse(sent));
    expect(parsed.max_tokens).toBe(512);
    expect(parsed.max_completion_tokens).toBe(512);
  } finally {
    send.mockRestore();
  }
});

it("accounts for Arya's injected instructions after SDK admission", async () => {
  const send = mockProviderFetch(() => Promise.resolve(completion()));
  const arya = route(ApiProvider.GAB_AI, "arya");
  const tools = lookupTools(20);
  const admitted = await estimateRequestInputTokens({
    messages: [{ role: "user", content: prompt }],
    tools,
    route: arya,
  });
  const run = (contextWindow: number) =>
    generateText({
      model: ProviderFactory.getProviderForModel(
        { ...arya, contextWindow },
        logger,
        context,
      ).chat(arya.providerModel),
      prompt,
      tools,
      maxOutputTokens: 512,
      maxRetries: 0,
    });
  try {
    expect((await run(32_768)).text).toBe("Found");
    const sent = wireShape.parse(
      JSON.parse(String(send.mock.lastCall?.[1]?.body)),
    );
    expect(sent.tools).toBeUndefined();
    expect(sent.messages[0]?.content).toContain("TOOL CALLING FORMAT");
    expect(sent.messages[0]?.content).toContain("Answer the latest user request.");
    expect(sent.messages.at(-1)).toMatchObject({ role: "user", content: prompt });
    const wirePrompt = sent.messages.map(({ content }): ModelMessage => ({
      role: "user",
      content: String(content),
    }));
    const projected = await estimateRequestInputTokens({
      messages: wirePrompt,
      route: arya,
    });
    expect(projected).toBeGreaterThan(admitted);

    await expect(run(admitted + 512)).rejects.toBeInstanceOf(
      ProviderRequestContextError,
    );
    expect(send).toHaveBeenCalledTimes(1);
  } finally {
    send.mockRestore();
  }
});

it("counts the actual native function schema and preserves a smaller client limit", async () => {
  const send = mockProviderFetch(() => Promise.resolve(completion()));
  const venice = route(ApiProvider.VENICE_AI, "claude-sonnet-5-5");
  const run = (
    contextWindow: number,
    offeredTools?: ReturnType<typeof lookupTools>,
  ) =>
    generateText({
      model: ProviderFactory.getProviderForModel(
        { ...venice, contextWindow },
        logger,
        context,
      ).chat(venice.providerModel),
      prompt,
      tools: offeredTools,
      maxOutputTokens: 128,
      maxRetries: 0,
    });
  try {
    const tools = lookupTools(120);
    await run(32_768, tools);
    const sent = wireShape.parse(
      JSON.parse(String(send.mock.lastCall?.[1]?.body)),
    );
    expect(JSON.stringify(sent.tools)).toContain("A distinct location");
    expect(sent.max_tokens ?? sent.max_completion_tokens).toBe(128);
    await expect(run(1_000, tools)).rejects.toBeInstanceOf(
      ProviderRequestContextError,
    );
    expect(send).toHaveBeenCalledTimes(1);
    await run(1_000);
    expect(send).toHaveBeenCalledTimes(2);
  } finally {
    send.mockRestore();
  }
});

it.each([8_192, 4_096])(
  "uses the %d-token NanoGPT window during automatic fallback",
  async (contextWindow) => {
    const primary =
      chatModelOptionsPool.find(
        (option) =>
          option.id === ChatModelId.GLM_5_3_UNCENSORED &&
          option.apiProvider === ApiProvider.OPENUNCENSORED,
      ) ?? expect.unreachable("Missing the OpenUncensored test route");
    const alternate =
      chatModelOptionsPool.find(
        (option) =>
          option.id === primary.id &&
          option.apiProvider === ApiProvider.NANO_GPT,
      ) ?? expect.unreachable("Missing the NanoGPT test route");
    const fallback = {
      ...alternate,
      // Both providers can use the same slug. Host attribution must win.
      providerModel: primary.providerModel,
      contextWindow,
      maxOutputTokens: 16_384,
    };
    const send = mockProviderFetch((input, init) => {
      if (init?.method !== "POST") {
        return Promise.resolve(
          Response.json({
            id: primary.providerModel,
            providers: [
              {
                name: "fixture",
                status: "online",
                pricing: { input_per_mtok: 1, output_per_mtok: 2 },
              },
            ],
          }),
        );
      }
      const nano = String(input).includes("api.nano-gpt.com");
      const stream = nano
        ? 'data: {"choices":[{"index":0,"delta":{"content":"Replacement"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n'
        : 'data: {"choices":[{"index":0,"delta":{"reasoning_content":"Thinking"}}]}\n\n';
      return Promise.resolve(
        new Response(stream, {
          headers: {
            "content-type": "text/event-stream",
            "x-ou-provider": "fixture",
          },
        }),
      );
    });
    const messages: Parameters<
      typeof estimateRequestInputTokens
    >[0]["messages"] = [
      { role: "user", content: "Inventory count. ".repeat(400) },
    ];
    try {
      const provider = ProviderFactory.getProviderForModel(
        primary,
        logger,
        context,
        undefined,
        "api",
        undefined,
        fallback,
      );
      const result = streamText({
        model: provider.chat(primary.providerModel),
        messages,
        tools: lookupTools(20),
        maxOutputTokens: 16_384,
        maxRetries: 0,
      });
      let text = "";
      for await (const part of result.fullStream) {
        if (part.type === "text-delta") {
          text += part.text;
        }
      }
      const posts = send.mock.calls.filter(
        ([, init]) => init?.method === "POST",
      );
      if (contextWindow === 4_096) {
        expect(posts).toHaveLength(1);
        expect(text).toBe("");
        return;
      }
      expect(text).toBe("Replacement");
      expect(posts).toHaveLength(2);
      expect(String(posts[1]?.[0])).toContain("api.nano-gpt.com");
      const sent = wireShape.parse(JSON.parse(String(posts[1]?.[1]?.body)));
      expect(JSON.stringify(sent.tools)).toContain("A distinct location");
      const inputTokens =
        (await estimateRequestInputTokens({ messages, route: fallback })) +
        estimateRequestSchemaTokens(JSON.stringify(sent.tools));
      expect(sent.max_tokens ?? sent.max_completion_tokens).toBe(
        stepOutputTokenLimit(fallback, inputTokens, 16_384),
      );
    } finally {
      send.mockRestore();
    }
  },
);
