import { expect, it, mock, spyOn } from "bun:test";
import { generateText, isStepCount, jsonSchema, type ModelMessage, streamText, tool } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { inlineRecursiveRefs } from "next-vibe/platforms/ai/tool-json-schema";

import { ApiProvider } from "../../models/models";
import { readStepUpstreamCost } from "../repository/billing/token-accumulator";
import { AbortReason, StreamAbortError } from "../repository/run-state/constants";
import { clearProviderModelHold, isRouteStalled } from "./routing/route-stall-breaker";
import { RESPONSE_SHAPE_METADATA_KEY } from "./wire/streaming-tool-call-processor";
import {
  openAiRequestBodySchema,
  TOOL_FORMAT_REMINDER,
} from "./wire/tool-calling-prompt-engineering";
import { createVeniceAI } from "./venice-ai";

const logger = createEndpointLogger(false, defaultLocale);
const modelName = "glm-5-3-flash-uncensored";

it("attributes a native stream body abort to the caller's Stop", async () => {
  const caller = new AbortController();
  const failure = new DOMException("user_cancelled", "AbortError");
  const info = mock<typeof logger.info>(() => undefined);
  const warn = mock<typeof logger.warn>(() => undefined);
  const fetchFixture = mock((_input: RequestInfo | URL, init?: RequestInit) =>
    Promise.resolve(new Response(
      new ReadableStream<Uint8Array>({
        start(controller): void {
          controller.enqueue(new TextEncoder().encode(
            `data: ${JSON.stringify({
              id: "venice-cancel-fixture",
              object: "chat.completion.chunk",
              created: 1,
              model: modelName,
              choices: [{ index: 0, delta: { content: "Partial" }, finish_reason: null }],
            })}\n\n`,
          ));
          init?.signal?.addEventListener("abort", () => controller.error(failure), {
            once: true,
          });
        },
      }),
      { headers: { "content-type": "text/event-stream" } },
    )),
  );
  const provider = createVeniceAI(
    { ...logger, info, warn },
    Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
  );
  const { stream } = await provider.chat(modelName).doStream({
    prompt: [{ role: "user", content: [{ type: "text", text: "Fixture" }] }],
    abortSignal: caller.signal,
  });
  const reader = stream.getReader();
  let part = await reader.read();
  while (!part.done && part.value.type !== "text-delta") {
    part = await reader.read();
  }
  expect(part.value).toMatchObject({ type: "text-delta", delta: "Partial" });
  caller.abort(new StreamAbortError(AbortReason.USER_CANCELLED, undefined, "cancel-request"));
  const drain = async (): Promise<void> => {
    while (!(await reader.read()).done) {
      // The SDK may have queued another event before the body abort.
    }
  };
  await expect(drain()).rejects.toBe(failure);
  expect(info).toHaveBeenCalledWith(
    "[Venice.ai] User cancelled upstream response body read",
    expect.objectContaining({
      retrying: false,
      streamFailureEvidence: expect.objectContaining({
        callerSignalAborted: true,
        abortReason: AbortReason.USER_CANCELLED,
      }),
    }),
  );
  expect(warn).not.toHaveBeenCalled();
  expect(fetchFixture).toHaveBeenCalledTimes(1);
});

it.each([
  ["natively", modelName, true],
  ["in the prompt", "venice-uncensored-1-2", false],
])("sends whole tool schemas %s and keeps the Venice cost receipt", async (_label, testModel, native) => {
  const schema = inlineRecursiveRefs({
    type: "object",
    properties: { values: { $ref: "#/definitions/KeyedValues" } },
    definitions: {
      KeyedValues: {
        type: "object",
        propertyNames: { pattern: "^item-" },
        additionalProperties: { type: "string" },
      },
    },
  });
  let sent = "";
  const fetchFixture = mock((_input: RequestInfo | URL, init?: RequestInit) => {
    sent = typeof init?.body === "string" ? init.body : "";
    const chunk = {
      id: "venice-tool-schema-fixture",
      object: "chat.completion.chunk",
      created: 1,
      model: testModel,
    };
    const events = [
      {
        ...chunk,
        choices: [{ index: 0, delta: { content: "Hello" }, finish_reason: "stop" }],
      },
      {
        ...chunk,
        choices: [],
        usage: { prompt_tokens: 14, completion_tokens: 1, total_tokens: 15 },
        cost: { usd: 0.0001208, diem: 0 },
      },
    ];
    const response = `${events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("")}data: [DONE]\n\n`;
    return Promise.resolve(
      new Response(response, { headers: { "content-type": "text/event-stream" } }),
    );
  });
  const provider = createVeniceAI(
    logger,
    Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
  );
  const result = streamText({
    model: provider.chat(testModel),
    prompt: "Say hi",
    maxRetries: 0,
    tools: { lookup: tool({ inputSchema: jsonSchema(schema) }) },
  });

  expect(await result.text).toBe("Hello");
  expect(fetchFixture).toHaveBeenCalledTimes(1);
  expect(sent).toContain("propertyNames");
  expect(sent).toContain("^item-");
  expect(sent).not.toContain("KeyedValues");
  const body = openAiRequestBodySchema.parse(JSON.parse(sent));
  expect(body.tools?.map((entry) => entry.function.name)).toEqual(
    native ? ["lookup"] : undefined,
  );
  expect(JSON.stringify(body.messages).includes("lookup")).toBe(!native);
  expect(readStepUpstreamCost(await result.providerMetadata).costUsd).toBe(
    0.0001208,
  );
});

it("GLM 5.3 Flash calls a tool natively and gets the call and its result back in native form (T-226)", async () => {
  const bodies: string[] = [];
  const chunk = {
    id: "venice-native-call",
    object: "chat.completion.chunk",
    created: 1,
    model: modelName,
  };
  const usage = {
    ...chunk,
    choices: [],
    usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
    cost: { usd: 0.0001, diem: 0 },
  };
  const steps = [
    [
      {
        ...chunk,
        choices: [
          { index: 0, delta: { reasoning_content: "I should look it up." }, finish_reason: null },
        ],
      },
      {
        ...chunk,
        choices: [
          {
            index: 0,
            delta: {
              content: "I look it up.",
              tool_calls: [
                {
                  index: 0,
                  id: "call_1",
                  type: "function",
                  function: { name: "lookup", arguments: '{"key":"a"}' },
                },
              ],
            },
            finish_reason: null,
          },
        ],
      },
      { ...chunk, choices: [{ index: 0, delta: {}, finish_reason: "tool_calls" }] },
      usage,
    ],
    [
      { ...chunk, choices: [{ index: 0, delta: { content: "Found." }, finish_reason: "stop" }] },
      usage,
    ],
  ];
  const fetchFixture = mock((_input: RequestInfo | URL, init?: RequestInit) => {
    bodies.push(typeof init?.body === "string" ? init.body : "");
    const events = steps[bodies.length - 1] ?? [];
    return Promise.resolve(
      new Response(
        `${events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("")}data: [DONE]\n\n`,
        { headers: { "content-type": "text/event-stream" } },
      ),
    );
  });
  const provider = createVeniceAI(
    logger,
    Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
  );
  const calls: string[] = [];
  const result = streamText({
    model: provider.chat(modelName),
    allowSystemInMessages: true,
    messages: [
      { role: "system", content: "Rules" },
      { role: "user", content: "Look up a" },
      { role: "system", content: "Turn note" },
    ],
    maxRetries: 0,
    stopWhen: isStepCount(2),
    tools: {
      lookup: tool({
        inputSchema: jsonSchema<{ key: string }>({
          type: "object",
          properties: { key: { type: "string" } },
          required: ["key"],
        }),
        execute: ({ key }) => {
          calls.push(key);
          return `value of ${key}`;
        },
      }),
    },
  });

  expect(await result.text).toBe("Found.");
  expect(calls).toEqual(["a"]);
  expect(bodies).toHaveLength(2);
  const [first, second] = bodies.map((body) =>
    openAiRequestBodySchema.parse(JSON.parse(body)),
  );
  expect(first?.tools?.[0]?.function.name).toBe("lookup");
  // The chat template still has to end on the user's turn.
  expect(first?.messages.map(({ role }) => role)).toEqual([
    "system",
    "system",
    "user",
  ]);
  const assistant = second?.messages.find(({ role }) => role === "assistant");
  expect(assistant?.tool_calls?.[0]).toMatchObject({
    id: "call_1",
    function: { name: "lookup", arguments: '{"key":"a"}' },
  });
  expect(second?.messages.at(-1)).toMatchObject({
    role: "tool",
    tool_call_id: "call_1",
  });
  expect(JSON.stringify(bodies)).not.toContain(TOOL_FORMAT_REMINDER);
  for (const step of await result.steps) {
    expect(readStepUpstreamCost(step.providerMetadata).costUsd).toBe(0.0001);
  }
});

it("counts a Venice 422 content-policy refusal as an operational outcome and returns it to the caller", async () => {
  const reporter = createEndpointLogger(false, defaultLocale);
  const error = spyOn(reporter, "error").mockImplementation(() => undefined);
  const info = spyOn(reporter, "info").mockImplementation(() => undefined);
  const body = JSON.stringify({
    error: "Your prompt violates the content policy of Venice.ai or the model provider",
    retryable: false,
    venice_request_id: "venice-policy-fixture",
    inference_request_id: "inference-policy-fixture",
  });
  const fetchFixture = mock(() =>
    Promise.resolve(
      new Response(body, {
        status: 422,
        statusText: "Unprocessable Entity",
        headers: { "content-type": "application/json" },
      }),
    ),
  );
  const provider = createVeniceAI(
    reporter,
    Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
  );

  await expect(
    generateText({
      model: provider.chat("venice-uncensored-1-2"),
      prompt: "Offline fixture",
      maxRetries: 0,
    }),
  ).rejects.toMatchObject({ statusCode: 422, responseBody: body });
  expect(fetchFixture).toHaveBeenCalledTimes(1);
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.PROVIDER_CONTENT_POLICY_REFUSAL,
    expect.objectContaining({
      provider: "Venice.ai",
      status: 422,
      model: "venice-uncensored-1-2",
      providerRequestId: "venice-policy-fixture",
      inferenceRequestId: "inference-policy-fixture",
    }),
  );
});

it("preserves Venice model overload and returns it without retrying", async () => {
  const body = JSON.stringify({
    error: "The model is currently overloaded. Please try again later.",
    venice_request_id: "00000000-0000-4000-8000-000000000001",
  });
  const reporter = createEndpointLogger(false, defaultLocale);
  const error = spyOn(reporter, "error").mockImplementation(() => undefined);
  const fetchFixture = mock(() =>
    Promise.resolve(new Response(body, {
      status: 429,
      headers: { "content-type": "application/json", "retry-after": "30" },
    })),
  );
  const provider = createVeniceAI(
    reporter,
    Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
  );
  await expect(generateText({
    model: provider.chat("gemma-4-uncensored"),
    prompt: "Offline fixture",
  })).rejects.toMatchObject({
    isRetryable: false,
    statusCode: 429,
    responseBody: body,
    responseHeaders: { "retry-after": "30" },
    data: { error: { code: "model_overloaded" } },
  });
  expect(fetchFixture).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[Venice.ai] API Error",
    expect.objectContaining({
      occurrenceEvidence: {
        model: "gemma-4-uncensored",
        providerRequestId: "00000000-0000-4000-8000-000000000001",
        status: 429,
        upstreamErrorCode: "model_overloaded",
        retryAfterMs: 30_000,
      },
    }),
  );
});

it("honors Venice's model Retry-After across provider instances", async () => {
  const reporter = createEndpointLogger(false, defaultLocale);
  const error = spyOn(reporter, "error").mockImplementation(() => undefined);
  const body = JSON.stringify({
    error: "The model is currently overloaded. Please try again later.",
    venice_request_id: "00000000-0000-4000-8000-000000000003",
  });
  const fetchFixture = mock(() =>
    Promise.resolve(new Response(body, {
      status: 429,
      headers: { "content-type": "application/json", "retry-after": "30" },
    })),
  );
  const mockedFetch = Object.assign(fetchFixture, { preconnect: fetch.preconnect });
  const now = Date.now();
  const clock = spyOn(Date, "now").mockReturnValue(now);
  const request = (model: string) => generateText({
    model: createVeniceAI(reporter, mockedFetch).chat(model),
    prompt: "Offline fixture",
  });
  const route = {
    apiProvider: ApiProvider.VENICE_AI,
    providerModel: "venice-overload-fixture",
  };
  try {
    await expect(request("venice-overload-fixture")).rejects.toMatchObject({
      statusCode: 429,
      responseHeaders: { "retry-after": "30" },
    });
    expect(isRouteStalled(route)).toBe(true);
    clock.mockReturnValue(now + 12_000);
    await expect(request("venice-overload-fixture")).rejects.toMatchObject({
      statusCode: 429,
      responseHeaders: { "retry-after": "18" },
    });
    expect(fetchFixture).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(1);

    await expect(request("venice-other-route-fixture")).rejects.toMatchObject({
      statusCode: 429,
    });
    clock.mockReturnValue(now + 30_000);
    expect(isRouteStalled(route)).toBe(false);
    await expect(request("venice-overload-fixture")).rejects.toMatchObject({
      statusCode: 429,
      responseHeaders: { "retry-after": "30" },
    });
    expect(fetchFixture).toHaveBeenCalledTimes(3);
    expect(error).toHaveBeenCalledTimes(3);
  } finally {
    clock.mockRestore();
    clearProviderModelHold(route.apiProvider, route.providerModel);
    clearProviderModelHold(route.apiProvider, "venice-other-route-fixture");
  }
});

it.each([
  { model: "venice-uncensored-role-play", nativeTools: false, hasTrailingSystem: false },
  { model: "venice-uncensored-role-play", nativeTools: false, hasTrailingSystem: true },
  // Listed with function calling, but it only calls tools named in its prompt.
  { model: "venice-uncensored-1-2", nativeTools: false, hasTrailingSystem: true },
  { model: "qwen-3-6-plus", nativeTools: true, hasTrailingSystem: false },
  { model: "qwen-3-6-plus", nativeTools: true, hasTrailingSystem: true },
  { model: "obliteratus-kimi-k3-1-pro", nativeTools: true, hasTrailingSystem: true },
  { model: "glm-5-3-flash-uncensored", nativeTools: true, hasTrailingSystem: true },
  { model: "abliteration-abliterated-model-large-flash-v2", nativeTools: true, hasTrailingSystem: true },
  // Bench 2027-01-01: with the tools in the prompt the first lost its calls,
  // the second wrote them as text.
  { model: "kimi-k3-2-flash", nativeTools: true, hasTrailingSystem: true },
  { model: "deepseek-v4-1-flash-1214-unrestricted", nativeTools: true, hasTrailingSystem: true },
])("streams reasoning and positions trailing system messages (%j)", async ({ model, nativeTools, hasTrailingSystem }) => {
  const chunk = {
    id: "venice-reasoning-fixture",
    object: "chat.completion.chunk",
    created: 1,
    model,
  };
  const events = [
    {
      ...chunk,
      choices: [{ index: 0, delta: { reasoning_content: "Step 1. " }, finish_reason: null }],
    },
    {
      ...chunk,
      choices: [{ index: 0, delta: { reasoning_content: "Step 2." }, finish_reason: null }],
    },
    {
      ...chunk,
      choices: [{ index: 0, delta: { content: "Answer" }, finish_reason: null }],
    },
    {
      ...chunk,
      choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
    },
    {
      ...chunk,
      choices: [],
      usage: { prompt_tokens: 10, completion_tokens: 8, total_tokens: 18 },
      cost: { usd: 0.00025, diem: 0 },
    },
  ];
  const response = `${events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("")}data: [DONE]\n\n`;
  let sent = "";
  const fetchFixture = mock((_input: RequestInfo | URL, init?: RequestInit) => {
    sent = typeof init?.body === "string" ? init.body : "";
    return Promise.resolve(
      new Response(response, { headers: { "content-type": "text/event-stream" } }),
    );
  });
  const provider = createVeniceAI(
    logger,
    Object.assign(fetchFixture, { preconnect: fetch.preconnect }),
  );
  const messages: ModelMessage[] = [
    { role: "user", content: "Think then answer" },
  ];
  const hasToolResult = model !== "venice-uncensored-1-2";
  if (hasToolResult) {
    messages.push(
      {
        role: "assistant",
        content: [{ type: "tool-call", toolCallId: "fixture-call", toolName: "lookup", input: {} }],
      },
      {
        role: "tool",
        content: [{
          type: "tool-result",
          toolCallId: "fixture-call",
          toolName: "lookup",
          output: { type: "text", value: "Fixture result" },
        }],
      },
    );
  }
  if (hasTrailingSystem) {
    messages.push(
      { role: "system", content: "Fixture context." },
      { role: "system", content: "More fixture context." },
    );
  }
  const result = streamText({
    model: provider.chat(model),
    messages,
    allowSystemInMessages: true,
    tools: {
      lookup: tool({ inputSchema: jsonSchema({ type: "object" }) }),
    },
    maxRetries: 0,
  });

  const reasoningDeltas: string[] = [];
  const textDeltas: string[] = [];
  for await (const part of result.fullStream) {
    if (part.type === "reasoning-delta") {
      reasoningDeltas.push(part.text);
    } else if (part.type === "text-delta") {
      textDeltas.push(part.text);
    }
  }
  expect(reasoningDeltas.join("")).toBe("Step 1. Step 2.");
  expect(textDeltas.join("")).toBe("Answer");
  const metadata = await result.providerMetadata;
  expect(readStepUpstreamCost(metadata).costUsd).toBe(0.00025);
  // Only the prompt-tool parser records the shape of the raw answer.
  if (!nativeTools) {
    expect(metadata?.[RESPONSE_SHAPE_METADATA_KEY]).toMatchObject({
      requestToolResultCount: hasToolResult ? 1 : 0,
      requestUserMessageCount: 1,
      requestLastRole: hasTrailingSystem ? "system" : "tool",
      wireLastRole: "user",
      wireLastConversationRole: "user",
      wireTrailingSystemMessageCount: 0,
      requestToolsEnabled: true,
    });
  }
  const wire = openAiRequestBodySchema.parse(JSON.parse(sent));
  expect(wire.tools?.length ?? 0).toBe(nativeTools ? 1 : 0);
  expect(wire.messages.at(-1)?.role).not.toBe("system");
  const toolIndex = wire.messages.findIndex(({ role }) => role === "tool");
  if (toolIndex >= 0) {
    expect(wire.messages[toolIndex - 1]?.tool_calls).toHaveLength(1);
  }
  const messagesWithReminder = wire.messages.filter(({ content }) =>
    JSON.stringify(content).includes(TOOL_FORMAT_REMINDER),
  );
  expect(messagesWithReminder.map(({ role }) => role)).toEqual(
    nativeTools ? [] : ["system"],
  );
  if (hasTrailingSystem) {
    expect(sent).toContain("Fixture context.");
    expect(sent).toContain("More fixture context.");
  }
});
