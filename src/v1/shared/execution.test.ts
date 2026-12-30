import { expect, it, mock, spyOn } from "bun:test";
import {
  ChatModelId,
  chatModelOptionsPool,
} from "next-vibe/agent/ai-stream/models";
import { createNanoGPT } from "next-vibe/agent/ai-stream/providers/nano-gpt/nano-gpt";
import { createOpenUncensored } from "next-vibe/agent/ai-stream/providers/openuncensored/openuncensored";
import { markProviderRequestFailureLogged } from "next-vibe/agent/ai-stream/providers/wire/provider-failure-receipt";
import {
  clearRouteStalls,
  recordProviderAccountHold,
} from "next-vibe/agent/ai-stream/providers/routing/route-stall-breaker";
import {
  AbortReason,
  StreamAbortError,
} from "next-vibe/agent/ai-stream/repository/run-state/constants";
import { ProviderFactory } from "next-vibe/agent/ai-stream/repository/model-choice/infra";
import { readStepUpstreamCost } from "next-vibe/agent/ai-stream/repository/billing/token-accumulator";
import { OPENUNCENSORED_BASE_URL } from "next-vibe/agent/models/model-prices/providers/openuncensored";
import {
  ApiProvider,
  calculateTokenCostUsd,
  listedCostToCredits,
  upstreamCostToCredits,
} from "next-vibe/agent/models/models";
import { UncensoredConsentRepository } from "next-vibe/agent/models/uncensored-consent/repository";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail, success } from "next-vibe/core/route/response.schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  HANDLED_OUTCOME_HEADER,
  HANDLED_OUTCOME_PROVIDER_ACCOUNT_HOLD,
} from "next-vibe/realtime/core/proxy-timing";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CreditRepository } from "@/credits/repository";

import { scopedTranslation } from "../i18n";
import {
  billCutOffCall,
  prepareV1Call,
  runV1Generate,
  runV1Stream,
  type V1Call,
  v1CallDeliveredOutput,
  type V1CallInput,
  type V1StreamEncoder,
} from "./execution";
import {
  aiSdkRunner,
  type InferenceRunner,
  type InferenceStreamEvent,
} from "./inference";
import { toolOutput } from "./model-messages";
import { openAiErrorResponse } from "./openai";

it("keeps one provider error group for a receipted NanoGPT stream failure", async () => {
  const model = chatModelOptionsPool.find(
    (route) => route.id === ChatModelId.KIMI_K3_1_PRO_OBLITERATUS &&
      route.apiProvider === ApiProvider.NANO_GPT,
  );
  if (!model) {
    expect.unreachable("missing NanoGPT Kimi fixture route");
  }
  const logger = {
    ...createEndpointLogger(false, defaultLocale),
    error: mock<EndpointLogger["error"]>(),
    info: mock<EndpointLogger["info"]>(),
  };
  const upstream = mock(async () => Response.json({
    error: { message: "Invalid messages fixture", type: "invalid_request_error", code: "invalid_parameter", param: "messages" },
  }, { status: 400, headers: { "x-request-id": "req_fixture_v1_rejected" } }));
  const providerFactory = spyOn(ProviderFactory, "getProviderForModel").mockReturnValue(
    createNanoGPT(logger, Object.assign(upstream, { preconnect: fetch.preconnect }), undefined, model.id),
  );
  try {
    const bill = mock<V1Call["bill"]>().mockResolvedValue({
      inputTokens: 0, outputTokens: 0, cachedInputTokens: 0, reasoningTokens: 0, credits: 0,
    });
    const result = await runV1Stream({
      model,
      inference: {
        model, logger, messages: [{ role: "user", content: "Fixture" }],
        toolExecutionContext: rootlessToolExecutionContext(),
        temperature: undefined, topP: undefined, maxOutputTokens: undefined,
        stopSequences: undefined, abortSignal: undefined, tools: undefined, toolChoice: undefined,
      },
      logger,
      estimatedInputTokens: 1,
      logTag: "v1/fixture",
      bill,
      billCutOff: mock<V1Call["billCutOff"]>(),
    }, aiSdkRunner, {
      start: () => "",
      event: () => "",
      finish: () => "",
      fail: () => "failed",
      heartbeat: () => "",
    }, { renderError: openAiErrorResponse, t: scopedTranslation.scopedT(defaultLocale).t });

    expect(await result.response.text()).toBe("failed");
    expect(upstream).toHaveBeenCalledTimes(1);
    expect(bill.mock.calls[0]?.[5]).toMatchObject({ providerCut: true });
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith("[NanoGPT] API Error", expect.objectContaining({
      providerRequestId: "req_fixture_v1_rejected",
    }));
    expect(logger.info).toHaveBeenCalledWith(
      "[v1/fixture] Stream failed (supplier receipt recorded)",
      expect.objectContaining({ streamFailureEvidence: expect.objectContaining({
        providerRequestId: "req_fixture_v1_rejected", upstreamFailureClass: "upstream_http_400", creditsBilled: 0,
      }) }),
    );
  } finally {
    providerFactory.mockRestore();
  }
});

it("keeps one provider error group for a mid-stream failure already receipted by request ID", async () => {
  const model = chatModelOptionsPool.find(
    (route) =>
      route.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED &&
      route.apiProvider === ApiProvider.NANO_GPT,
  );
  if (!model) {
    expect.unreachable("missing NanoGPT DeepSeek fixture route");
  }
  const logger = {
    ...createEndpointLogger(false, defaultLocale),
    error: mock<EndpointLogger["error"]>(),
    info: mock<EndpointLogger["info"]>(),
  };
  const requestId = "req_fixture_v1_midstream_busy";
  markProviderRequestFailureLogged(requestId);
  const bill = mock<V1Call["bill"]>().mockResolvedValue({
    inputTokens: 0,
    outputTokens: 0,
    cachedInputTokens: 0,
    reasoningTokens: 0,
    credits: 0,
  });
  const runner: InferenceRunner = {
    generate: () => {
      throw new Error("unexpected generate");
    },
    async *stream(): AsyncIterable<InferenceStreamEvent> {
      yield { type: "text", text: "Partial answer" };
      yield {
        type: "error",
        message: "Request timed out. Please try again later.",
        errorClass: "upstream_stream_busy",
      };
      yield {
        type: "finish",
        finishReason: "stop",
        usage: undefined,
        providerMetadata: undefined,
        providerJobId: requestId,
      };
    },
  };
  const result = await runV1Stream(
    {
      model,
      inference: {
        model,
        logger,
        messages: [{ role: "user", content: "Fixture" }],
        toolExecutionContext: rootlessToolExecutionContext(),
        temperature: undefined,
        topP: undefined,
        maxOutputTokens: undefined,
        stopSequences: undefined,
        abortSignal: undefined,
        tools: undefined,
        toolChoice: undefined,
      },
      logger,
      estimatedInputTokens: 1,
      logTag: "v1/fixture",
      bill,
      billCutOff: mock<V1Call["billCutOff"]>(),
    },
    runner,
    {
      start: () => "",
      event: () => "",
      finish: () => "",
      fail: () => "failed",
      heartbeat: () => "",
    },
    {
      renderError: openAiErrorResponse,
      t: scopedTranslation.scopedT(defaultLocale).t,
    },
  );

  expect(await result.response.text()).toBe("failed");
  expect(logger.error).not.toHaveBeenCalled();
  expect(logger.info).toHaveBeenCalledWith(
    "[v1/fixture] Stream failed (supplier receipt recorded)",
    expect.objectContaining({
      streamFailureEvidence: expect.objectContaining({
        providerRequestId: requestId,
        upstreamFailureClass: "upstream_stream_busy",
        failureSource: "error-event",
        providerCut: true,
        creditsBilled: 0,
      }),
    }),
  );
});

it.each([false, true])(
  "settles a partial OpenUncensored stream error (stalled: %s)",
  async (stalled) => {
    const model = chatModelOptionsPool.find(
      (route) =>
        route.id === ChatModelId.GLM_5_3_UNCENSORED &&
        route.apiProvider === ApiProvider.OPENUNCENSORED,
    );
    if (!model) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const logger = {
      ...createEndpointLogger(false, defaultLocale),
      error: mock<EndpointLogger["error"]>(),
      warn: mock<EndpointLogger["warn"]>(),
    };
    const upstream = [
      'data: {"id":"req_partial_fixture","choices":[{"index":0,"delta":{"content":"Partial answer"}}]}',
      'data: {"error":{"message":"stream stalled (ReadTimeout)"}}',
    ].join("\n\n");
    const upstreamAborted = mock(() => undefined);
    const provider = createOpenUncensored(
      logger,
      Object.assign(
        (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
          expect(String(input)).toBe(`${OPENUNCENSORED_BASE_URL}/chat/completions`);
          let cancelled = false;
          const body = new ReadableStream<Uint8Array>({
            start(controller): void {
              const encoder = new TextEncoder();
              controller.enqueue(encoder.encode(`${upstream}\n\n`));
              if (!stalled) {
                controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                controller.close();
                return;
              }
              init?.signal?.addEventListener(
                "abort",
                () => {
                  upstreamAborted();
                  if (!cancelled) {
                    controller.enqueue(
                      encoder.encode(
                        'data: {"choices":[],"usage":{"prompt_tokens":300,"completion_tokens":200}}\n\ndata: [DONE]\n\n',
                      ),
                    );
                    controller.close();
                  }
                },
                { once: true },
              );
            },
            cancel(): void {
              cancelled = true;
            },
          });
          return Promise.resolve(
            new Response(body, {
              headers: {
                "content-type": "text/event-stream",
                "x-request-id": "req_partial_fixture",
              },
            }),
          );
        },
        { preconnect: fetch.preconnect },
      ),
      undefined,
      model,
      Object.assign(
        async () => Response.json({ id: model.providerModel, providers: [] }),
        { preconnect: fetch.preconnect },
      ),
    );
    const providerFactory = spyOn(
      ProviderFactory,
      "getProviderForModel",
    ).mockReturnValue(provider);
    try {
      const bill = mock<V1Call["bill"]>().mockResolvedValue({
        inputTokens: 3,
        outputTokens: 4,
        cachedInputTokens: 0,
        reasoningTokens: 0,
        credits: 0,
      });
      const renderFailure = mock<V1StreamEncoder["fail"]>().mockReturnValue(
        "failed",
      );
      const finish = mock<V1StreamEncoder["finish"]>();
      const output = await runV1Stream(
        {
          model,
          inference: {
            model,
            messages: [{ role: "user", content: "Please reply." }],
            logger,
            toolExecutionContext: rootlessToolExecutionContext(),
            temperature: undefined,
            topP: undefined,
            maxOutputTokens: undefined,
            stopSequences: undefined,
            abortSignal: undefined,
            tools: undefined,
            toolChoice: undefined,
          },
          estimatedInputTokens: 3,
          logger,
          logTag: "v1/fixture",
          bill,
          billCutOff: mock<V1Call["billCutOff"]>(),
        },
        aiSdkRunner,
        {
          start: () => "",
          event: (event) => (event.type === "text" ? event.text : ""),
          finish,
          fail: renderFailure,
          heartbeat: () => "",
        },
        {
          renderError: openAiErrorResponse,
          t: scopedTranslation.scopedT(defaultLocale).t,
        },
      );

      expect(await output.response.text()).toBe("Partial answerfailed");
      expect(renderFailure).toHaveBeenCalledWith(
        expect.stringContaining("ReadTimeout"),
        undefined,
        { totals: expect.objectContaining({ credits: 0 }) },
      );
      expect(finish).not.toHaveBeenCalled();
      expect(bill).toHaveBeenCalledTimes(1);
      expect(bill.mock.calls[0]?.[5]).toMatchObject({ providerCut: true });
      if (stalled) {
        expect(upstreamAborted).toHaveBeenCalledTimes(1);
        expect(bill).toHaveBeenCalledWith(
          undefined,
          14,
          undefined,
          undefined,
          undefined,
          expect.objectContaining({ source: "v1/fixture", clientDisconnected: false, failureSource: "error-event" }),
        );
        expect(logger.error).toHaveBeenCalledWith(
          "[v1/fixture] Stream failed",
          expect.objectContaining({
            streamFailureEvidence: expect.objectContaining({
              terminalUsageDrain: "timed-out",
              aborted: false,
            }),
          }),
        );
      } else {
        expect(upstreamAborted).not.toHaveBeenCalled();
        expect(bill.mock.calls[0]?.[3]).toBe("req_partial_fixture");
        expect(bill.mock.calls[0]?.[0]).toMatchObject({ outputTokens: 4 });
        expect(
          readStepUpstreamCost(bill.mock.calls[0]?.[2]).reportedUsage,
        ).toMatchObject({
          usageComplete: false,
          estimatedOutput: true,
          estimatedCost: expect.any(Number),
          streamFailureEvidence: { endKind: "read-timeout" },
        });
      }
    } finally {
      providerFactory.mockRestore();
    }
  },
);

it("never bills a /v1 call that delivered nothing", () => {
  // Provider error or client abort before the first token, empty completion.
  expect(v1CallDeliveredOutput(0, undefined)).toBe(false);
  expect(v1CallDeliveredOutput(0, { imageOutputTokens: 0 })).toBe(false);
  // Text, reasoning or tool-call characters reached the client.
  expect(v1CallDeliveredOutput(14, undefined)).toBe(true);
  expect(v1CallDeliveredOutput(0, { imageOutputTokens: 1_120 })).toBe(true);
});

it("rejects image input for a text-only route before consent and billing", async () => {
  const textOnly = chatModelOptionsPool.find(
    (route) =>
      route.id === ChatModelId.DEEPSEEK_V4_1_FLASH_CSF &&
      route.apiProvider === ApiProvider.NANO_GPT,
  );
  const vision = chatModelOptionsPool.find((route) =>
    route.inputs.includes("image"),
  );
  if (!textOnly || !vision) {
    expect.unreachable("missing text-only or vision route fixture");
  }
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const logger = {
    ...createEndpointLogger(false, defaultLocale),
    warn: mock<EndpointLogger["warn"]>(),
    info: mock<EndpointLogger["info"]>(),
  };
  const gate = spyOn(UncensoredConsentRepository, "gate").mockResolvedValue(
    fail({
      message: t("openai.invalidKey"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    }),
  );
  const input: V1CallInput = {
    payer: {
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      isPublic: false,
      roles: [UserRole.CUSTOMER],
    },
    model: textOnly,
    messages: [{ role: "user", content: [{ type: "image", image: "YQ==" }] }],
    tools: [],
    toolChoice: undefined,
    temperature: undefined,
    topP: undefined,
    maxOutputTokens: undefined,
    stopSequences: undefined,
    request: undefined,
    locale: defaultLocale,
    logger,
    t,
    toolExecutionContext: rootlessToolExecutionContext(),
    logTag: "v1/fixture",
  };
  try {
    expect(await prepareV1Call(input)).toMatchObject({
      ok: false,
      error: {
        status: 400,
        type: "invalid_request_error",
        code: "images_not_supported",
        param: "model",
        message: t("openai.imagesUnsupportedByModel"),
      },
    });
    // A picture a tool returned is the same input (prod 2026-12-30: an agent
    // sent one to GLM-5.3 38 times and the provider refused each request).
    const fromTool: V1CallInput["messages"] = [
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId: "call_view",
            toolName: "view_image",
            output: toolOutput([{ imageUrl: "data:image/png;base64,YQ==" }], false),
          },
        ],
      },
    ];
    expect(await prepareV1Call({ ...input, messages: fromTool })).toMatchObject({
      ok: false,
      error: { status: 400, code: "images_not_supported" },
    });
    expect(gate).not.toHaveBeenCalled();
    expect(logger.info).toHaveBeenCalledWith(
      OperationalOutcome.V1_IMAGE_INPUT_UNSUPPORTED,
      {
        logTag: "v1/fixture",
        model: textOnly.id,
        apiProvider: ApiProvider.NANO_GPT,
      },
    );
    expect(logger.warn).not.toHaveBeenCalled();
    expect(await prepareV1Call({ ...input, model: vision })).toMatchObject({
      ok: false,
      error: { status: 403 },
    });
    expect(gate).toHaveBeenCalledTimes(1);
  } finally {
    gate.mockRestore();
  }
});

it("refuses an oversized serialized tool schema before API credit preflight", async () => {
  const model = chatModelOptionsPool.find(
    (route) => route.apiProvider === ApiProvider.NANO_GPT && route.supportsTools,
  );
  if (!model) {
    expect.unreachable("missing tool-compatible route fixture");
  }
  const gate = spyOn(UncensoredConsentRepository, "gate").mockResolvedValue(success());
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    const result = await prepareV1Call({
      payer: {
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        isPublic: false,
        roles: [UserRole.CUSTOMER],
      },
      model: { ...model, contextWindow: 8_192 },
      messages: [{ role: "system", content: "Use the supplied tool." }, { role: "user", content: "Hello." }],
      tools: [{ name: "report", description: "Report", parameters: { type: "string", description: "argument ".repeat(4_000) } }],
      toolChoice: undefined,
      temperature: undefined,
      topP: undefined,
      maxOutputTokens: 32,
      stopSequences: undefined,
      request: undefined,
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      t,
      toolExecutionContext: rootlessToolExecutionContext(),
      logTag: "v1/fixture",
    });
    expect(result).toMatchObject({ ok: false, error: { status: 400, code: "context_length_exceeded" } });
  } finally {
    gate.mockRestore();
  }
});

it.each(["already-aborted", "request-signal", "response-body"])(
  "attributes a /v1 disconnect from %s and completes once",
  async (source) => {
    const model = chatModelOptionsPool[0];
    if (!model) {
      expect.unreachable("missing model fixture");
    }
    const caller = new AbortController();
    if (source === "already-aborted") {
      caller.abort();
    }
    const logged = Promise.withResolvers<void>();
    const logger = {
      ...createEndpointLogger(false, defaultLocale),
      error: mock<EndpointLogger["error"]>(() => logged.resolve()),
    };
    const seenReason = mock<
      (
        reason: AbortReason | undefined,
        source: StreamAbortError["cancelSource"],
      ) => void
    >();
    const stream: InferenceRunner["stream"] = async function* (request) {
      const { abortSignal } = request;
      if (!abortSignal) {
        expect.unreachable("missing provider signal");
      }
      if (!abortSignal.aborted) {
        yield { type: "text", text: "partial" };
        await new Promise<void>((resolve) => {
          if (abortSignal.aborted) {
            resolve();
          } else {
            abortSignal.addEventListener("abort", () => resolve(), {
              once: true,
            });
          }
        });
      }
      const reason = abortSignal.reason;
      seenReason(
        reason instanceof StreamAbortError ? reason.reason : undefined,
        reason instanceof StreamAbortError ? reason.cancelSource : undefined,
      );
      yield { type: "error", message: "fixture disconnected" };
    };
    const bill = mock<V1Call["bill"]>().mockResolvedValue({
      inputTokens: 0,
      outputTokens: 0,
      cachedInputTokens: 0,
      reasoningTokens: 0,
      credits: 0,
    });
    const onDone = mock();
    const output = await runV1Stream(
      {
        model,
        inference: {
          model,
          messages: [],
          logger,
          toolExecutionContext: rootlessToolExecutionContext(),
          temperature: undefined,
          topP: undefined,
          maxOutputTokens: undefined,
          stopSequences: undefined,
          abortSignal: caller.signal,
          tools: undefined,
          toolChoice: undefined,
        },
        estimatedInputTokens: 0,
        logger,
        logTag: "v1/fixture",
        bill,
        billCutOff: mock<V1Call["billCutOff"]>(),
      },
      { ...aiSdkRunner, stream },
      {
        start: () => "",
        event: (event) => (event.type === "text" ? event.text : ""),
        finish: () => "",
        fail: () => "",
        heartbeat: () => "",
      },
      {
        renderError: openAiErrorResponse,
        t: scopedTranslation.scopedT(defaultLocale).t,
        onDone,
      },
    );

    if (source === "already-aborted") {
      await output.response.text();
    } else {
      const reader = output.response.body?.getReader();
      if (!reader) {
        expect.unreachable("missing streaming response body");
      }
      try {
        expect((await reader.read()).done).toBe(false);
        if (source === "response-body") {
          await reader.cancel();
        } else {
          caller.abort();
          expect((await reader.read()).done).toBe(true);
        }
      } finally {
        reader.releaseLock();
      }
    }
    await logged.promise;
    expect(seenReason).toHaveBeenCalledWith(
      AbortReason.CLIENT_DISCONNECTED,
      source === "already-aborted" ? "request-signal" : source,
    );
    expect(bill).toHaveBeenCalledTimes(1);
    expect(bill.mock.calls[0]?.[5]).toMatchObject({
      source: "v1/fixture",
      clientDisconnected: true,
      providerCut: false,
      disconnectSource: source === "already-aborted" ? "request-signal" : source,
    });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith(
      "[v1/fixture] Stream failed",
      expect.objectContaining({
        streamFailureEvidence: expect.objectContaining({
          aborted: true,
          disconnectSource:
            source === "already-aborted" ? "request-signal" : source,
        }),
      }),
    );
  },
);

it("counts pre-output upstream content-filter refusals on /v1 streams without logging an error", async () => {
  const model = chatModelOptionsPool.find(
    (route) => route.apiProvider === ApiProvider.OPENROUTER,
  );
  if (!model) {
    expect.unreachable("missing OpenRouter chat model route");
  }
  const error = mock<EndpointLogger["error"]>();
  const info = mock<EndpointLogger["info"]>();
  const logger = {
    ...createEndpointLogger(false, defaultLocale),
    error,
    info,
  };
  const bill = mock<V1Call["bill"]>().mockResolvedValue({
    inputTokens: 50,
    outputTokens: 0,
    cachedInputTokens: 0,
    reasoningTokens: 0,
    credits: 0.05,
  });
  const renderFailure = mock<V1StreamEncoder["fail"]>().mockImplementation(
    (message) => `error:${message}`,
  );
  const encoder: V1StreamEncoder = {
    start: () => "",
    heartbeat: () => "",
    event: (event) => (event.type === "text" ? event.text : ""),
    finish: () => "done",
    fail: renderFailure,
  };
  const refusalMessage =
    "This content was flagged for possible cybersecurity risk.";
  const runner: InferenceRunner = {
    generate: () => Promise.reject(new Error("unused")),
    stream: async function* (): AsyncGenerator<InferenceStreamEvent> {
      yield {
        type: "error",
        message: refusalMessage,
        errorClass: "upstream_AIStreamProviderError",
      };
      yield {
        type: "finish",
        finishReason: "stop",
        providerJobId: "gen-content-filter-fixture",
        providerMetadata: undefined,
        usage: {
          inputTokens: 50,
          outputTokens: 0,
          cachedInputTokens: 0,
          reasoningTokens: 0,
        },
      };
    },
  };
  const output = await runV1Stream(
    {
      model,
      inference: {
        model,
        messages: [{ role: "user", content: "fixture" }],
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        temperature: undefined,
        topP: undefined,
        maxOutputTokens: 128,
        stopSequences: undefined,
        abortSignal: undefined,
        tools: undefined,
        toolChoice: undefined,
      },
      estimatedInputTokens: 50,
      logger,
      logTag: "v1/chat/completions",
      bill,
      billCutOff: mock<V1Call["billCutOff"]>(),
    },
    runner,
    encoder,
    {
      renderError: openAiErrorResponse,
      t: scopedTranslation.scopedT(defaultLocale).t,
    },
  );

  const { t } = scopedTranslation.scopedT(defaultLocale);
  expect(await output.response.text()).toBe(
    `error:${t("openai.upstreamContentFiltered")}`,
  );
  expect(bill).toHaveBeenCalledTimes(1);
  expect(bill).toHaveBeenCalledWith(
    expect.objectContaining({ inputTokens: 50 }),
    0,
    undefined,
    "gen-content-filter-fixture",
    true,
  );
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.V1_CONTENT_FILTER_REFUSED,
    expect.objectContaining({
      logTag: "v1/chat/completions",
      model: model.id,
      apiProvider: ApiProvider.OPENROUTER,
      usageReported: true,
      providerRequestId: "gen-content-filter-fixture",
    }),
  );
});

it("answers a /v1 call on a held provider account with 503 and never calls upstream", async () => {
  const model = chatModelOptionsPool.find(
    (route) => route.apiProvider === ApiProvider.NANO_GPT,
  );
  if (!model) {
    expect.unreachable("missing NanoGPT chat model route");
  }
  clearRouteStalls();
  recordProviderAccountHold(ApiProvider.NANO_GPT, {
    reason: "spend-cap",
    until: Date.now() + 3_600_000,
    refusal: {
      status: 429,
      statusText: "Too Many Requests",
      body: '{"error":{"code":"api_key_usd_limit"}}',
      contentType: "application/json",
    },
  });
  const error = mock<EndpointLogger["error"]>();
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  const logger = {
    ...createEndpointLogger(false, defaultLocale),
    error,
    warn,
    info,
  };
  const stream = mock<InferenceRunner["stream"]>();
  const generate = mock<InferenceRunner["generate"]>();
  const runner: InferenceRunner = { generate, stream };
  const bill = mock<V1Call["bill"]>();
  const call: V1Call = {
    model,
    inference: {
      model,
      messages: [{ role: "user", content: "fixture" }],
      logger,
      toolExecutionContext: rootlessToolExecutionContext(),
      temperature: undefined,
      topP: undefined,
      maxOutputTokens: 128,
      stopSequences: undefined,
      abortSignal: undefined,
      tools: undefined,
      toolChoice: undefined,
    },
    estimatedInputTokens: 3,
    logger,
    logTag: "v1/fixture",
    bill,
    billCutOff: mock<V1Call["billCutOff"]>(),
  };
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    const generated = await runV1Generate(call, runner, t);
    expect(generated.ok).toBe(false);
    if (!generated.ok) {
      expect(generated.error.status).toBe(503);
      expect(generated.error.code).toBe("model_overloaded");
      expect(Number(generated.error.headers["Retry-After"])).toBeGreaterThan(
        3_500,
      );
      expect(generated.error.headers[HANDLED_OUTCOME_HEADER]).toBe(
        HANDLED_OUTCOME_PROVIDER_ACCOUNT_HOLD,
      );
    }
    const onDone = mock(() => undefined);
    const streamed = await runV1Stream(
      call,
      runner,
      {
        start: () => "",
        heartbeat: () => "",
        event: () => "",
        finish: () => "",
        fail: () => "",
      },
      { renderError: openAiErrorResponse, t, onDone },
    );
    expect(streamed.response.status).toBe(503);
    expect(streamed.response.headers.get(HANDLED_OUTCOME_HEADER)).toBe(
      HANDLED_OUTCOME_PROVIDER_ACCOUNT_HOLD,
    );
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(generate).not.toHaveBeenCalled();
    expect(stream).not.toHaveBeenCalled();
    expect(bill).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL,
      expect.objectContaining({ holdReason: "spend-cap" }),
    );
  } finally {
    clearRouteStalls();
  }
});

it("hands the provider a client-disconnect reason when a /v1 caller hangs up and logs no error", async () => {
  const model = chatModelOptionsPool.find(
    (route) => route.apiProvider === ApiProvider.VENICE_AI,
  );
  if (!model) {
    expect.unreachable("missing Venice chat model route");
  }
  clearRouteStalls();
  const error = mock<EndpointLogger["error"]>();
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  const logger = {
    ...createEndpointLogger(false, defaultLocale),
    error,
    warn,
    info,
  };
  const hangUp = new AbortController();
  let reasonSeenByProvider: Error | undefined;
  const generate = mock<InferenceRunner["generate"]>(async (request) => {
    // The caller hangs up while the provider call is in flight.
    hangUp.abort(new DOMException("The request was aborted", "AbortError"));
    reasonSeenByProvider = request.abortSignal?.reason;
    throw new Error("ResponseAborted");
  });
  const stream = mock<InferenceRunner["stream"]>();
  const bill = mock<V1Call["bill"]>();
  const call: V1Call = {
    model,
    inference: {
      model,
      messages: [{ role: "user", content: "fixture" }],
      logger,
      toolExecutionContext: rootlessToolExecutionContext(),
      temperature: undefined,
      topP: undefined,
      maxOutputTokens: 128,
      stopSequences: undefined,
      abortSignal: hangUp.signal,
      tools: undefined,
      toolChoice: undefined,
    },
    estimatedInputTokens: 3,
    logger,
    logTag: "v1/fixture",
    bill,
    billCutOff: mock<V1Call["billCutOff"]>(),
  };
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const generated = await runV1Generate(call, { generate, stream }, t);
  expect(generated.ok).toBe(false);
  expect(reasonSeenByProvider).toBeInstanceOf(StreamAbortError);
  expect(
    reasonSeenByProvider instanceof StreamAbortError &&
      reasonSeenByProvider.reason,
  ).toBe(AbortReason.CLIENT_DISCONNECTED);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.V1_CALLER_DISCONNECTED,
    expect.objectContaining({ source: "v1/fixture" }),
  );
  expect(error).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
});

it.each([
  { provider: ApiProvider.OPENUNCENSORED, stop: "hang-up" },
  { provider: ApiProvider.VENICE_AI, stop: "hang-up" },
  { provider: ApiProvider.OPENUNCENSORED, stop: "ban" },
  { provider: ApiProvider.NANO_GPT, stop: "ban" },
] as const)(
  "bills a non-streaming /v1 $stop on $provider exactly once, like a cut-off step",
  async ({ provider, stop }) => {
    const model = chatModelOptionsPool.find(
      (route) => route.apiProvider === provider,
    );
    if (!model) {
      expect.unreachable(`missing ${provider} chat model route`);
    }
    clearRouteStalls();
    const logger = {
      ...createEndpointLogger(false, defaultLocale),
      error: mock<EndpointLogger["error"]>(),
      info: mock<EndpointLogger["info"]>(),
    };
    const caller = new AbortController();
    const ban = new AbortController();
    const generate = mock<InferenceRunner["generate"]>(async () => {
      if (stop === "hang-up") {
        caller.abort();
      } else {
        ban.abort();
      }
      throw new Error("ResponseAborted");
    });
    const totals = {
      inputTokens: 3,
      outputTokens: 0,
      cachedInputTokens: 0,
      reasoningTokens: 0,
      credits: 0.2,
    };
    const bill = mock<V1Call["bill"]>().mockResolvedValue(totals);
    const billCutOff = mock<V1Call["billCutOff"]>().mockResolvedValue(totals);
    const call: V1Call = {
      model,
      inference: {
        model,
        messages: [{ role: "user", content: "fixture" }],
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        temperature: undefined,
        topP: undefined,
        maxOutputTokens: 128,
        stopSequences: undefined,
        // As runV1GenerateForAccount wires it: caller signal + ban watch.
        abortSignal: AbortSignal.any([caller.signal, ban.signal]),
        tools: undefined,
        toolChoice: undefined,
      },
      requestSignal: caller.signal,
      estimatedInputTokens: 3,
      logger,
      logTag: "v1/fixture",
      bill,
      billCutOff,
    };
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const generated = await runV1Generate(
      call,
      { generate, stream: mock<InferenceRunner["stream"]>() },
      t,
    );
    expect(generated.ok).toBe(false);
    if (stop === "hang-up") {
      // Reported partial cost (OU) or the cut-off estimate: one charge.
      expect(billCutOff).toHaveBeenCalledTimes(1);
      expect(bill).not.toHaveBeenCalled();
    } else {
      // Ban abort keeps its billing: OU settles what ran, others nothing.
      expect(billCutOff).not.toHaveBeenCalled();
      expect(bill).toHaveBeenCalledTimes(
        provider === ApiProvider.OPENUNCENSORED ? 1 : 0,
      );
    }
  },
);

it.each([ApiProvider.NANO_GPT, ApiProvider.OPENROUTER])(
  "bills the whole completion %s finishes after a non-streaming /v1 caller hangs up",
  async (provider) => {
    const model = chatModelOptionsPool.find(
      (route) => route.apiProvider === provider,
    );
    if (!model) {
      expect.unreachable(`missing ${provider} chat model route`);
    }
    clearRouteStalls();
    const info = mock<EndpointLogger["info"]>();
    const logger = { ...createEndpointLogger(false, defaultLocale), info };
    const caller = new AbortController();
    const usage = {
      inputTokens: 71,
      outputTokens: 4_800,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
      reasoningTokens: 0,
    };
    let stoppedProvider: boolean | undefined;
    const generate = mock<InferenceRunner["generate"]>(async (request) => {
      caller.abort();
      stoppedProvider = request.abortSignal?.aborted;
      return {
        text: "fixture answer",
        parts: [{ type: "text", text: "fixture answer" }],
        toolCalls: [],
        finishReason: "stop",
        usage,
        providerMetadata: undefined,
        providerJobId: "fixture-receipt",
      };
    });
    const totals = { ...usage, credits: 0.31 };
    const bill = mock<V1Call["bill"]>().mockResolvedValue(totals);
    const billCutOff = mock<V1Call["billCutOff"]>().mockResolvedValue(totals);
    const call: V1Call = {
      model,
      inference: {
        model,
        messages: [{ role: "user", content: "fixture" }],
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
        temperature: undefined,
        topP: undefined,
        maxOutputTokens: 8_000,
        stopSequences: undefined,
        abortSignal: caller.signal,
        tools: undefined,
        toolChoice: undefined,
      },
      requestSignal: caller.signal,
      estimatedInputTokens: 71,
      logger,
      logTag: "v1/fixture",
      bill,
      billCutOff,
    };
    const { t } = scopedTranslation.scopedT(defaultLocale);
    await runV1Generate(
      call,
      { generate, stream: mock<InferenceRunner["stream"]>() },
      t,
    );
    expect(stoppedProvider).toBe(false);
    expect(billCutOff).not.toHaveBeenCalled();
    expect(bill).toHaveBeenCalledTimes(1);
    expect(bill.mock.calls[0]?.[0]).toEqual(usage);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.V1_CALLER_DISCONNECTED,
      expect.objectContaining({ source: "v1/fixture" }),
    );
  },
);

it("names a running NanoGPT /v1 stream so a hang-up can read its receipt", async () => {
  const model = chatModelOptionsPool.find(
    (route) => route.apiProvider === ApiProvider.NANO_GPT,
  );
  if (!model) {
    expect.unreachable("missing NanoGPT chat model route");
  }
  const logger = createEndpointLogger(false, defaultLocale);
  const upstream = mock(
    async () =>
      new Response(
        'data: {"id":"chat-1","choices":[{"index":0,"delta":{"content":"hi"},"finish_reason":null}]}\n\ndata: [DONE]\n\n',
        {
          headers: {
            "content-type": "text/event-stream",
            "x-request-id": "req_fixture_v1_running",
          },
        },
      ),
  );
  const factory = spyOn(ProviderFactory, "getProviderForModel").mockReturnValue(
    createNanoGPT(
      logger,
      Object.assign(upstream, { preconnect: fetch.preconnect }),
      undefined,
      model.id,
    ),
  );
  const ids: string[] = [];
  try {
    for await (const event of aiSdkRunner.stream({
      model,
      messages: [{ role: "user", content: "fixture" }],
      logger,
      toolExecutionContext: rootlessToolExecutionContext(),
      temperature: undefined,
      topP: undefined,
      maxOutputTokens: 128,
      stopSequences: undefined,
      abortSignal: undefined,
      tools: undefined,
      toolChoice: undefined,
      onProviderRequestId: (id) => ids.push(id),
    })) {
      if (event.type === "text") {
        expect(ids).toEqual(["req_fixture_v1_running"]);
      }
    }
    expect(ids).toEqual(["req_fixture_v1_running"]);
  } finally {
    factory.mockRestore();
  }
});

it.each([
  { settled: "receipt", costUsd: 0.001 },
  { settled: "estimate", costUsd: null },
])(
  "charges a /v1 stream the caller left once, from its $settled",
  async ({ costUsd }) => {
    const model = chatModelOptionsPool.find(
      (route) =>
        route.apiProvider === ApiProvider.NANO_GPT &&
        typeof route.creditCost === "function",
    );
    if (!model) {
      expect.unreachable("missing NanoGPT chat model route");
    }
    const deduct = spyOn(
      CreditRepository,
      "deductCreditsForModelUsage",
    ).mockResolvedValue(
      fail({
        message: scopedTranslation.scopedT(defaultLocale).t(
          "openai.insufficientCredits",
          { cost: "1", balance: "0" },
        ),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    );
    try {
      await billCutOffCall({
        request: undefined,
        requestStartedAt: Date.now(),
        user: {
          isPublic: false,
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          roles: [UserRole.CUSTOMER],
        },
        model,
        shownPrice: model,
        estimatedInputTokens: 10_000,
        outputChars: 700,
        providerRequestId: "req_fixture_v1_running",
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        logTag: "v1/fixture",
        costLookup: async () =>
          costUsd === null
            ? {
                kind: "unavailable",
                reason: "no-api-key",
                generationId: null,
                attempts: 0,
                elapsedMs: 0,
                lastFailure: null,
                responseStatuses: [],
              }
            : {
                kind: "reconciled",
                costUsd,
                generationId: "req_fixture_v1_running",
                upstreamProvider: null,
                nativePromptTokens: null,
                nativeCompletionTokens: null,
                providerCancelled: null,
                attempts: 1,
                elapsedMs: 80,
              },
      });
      expect(deduct).toHaveBeenCalledTimes(1);
      const [, credits, , , , , upstreamCost, , , providerJob] =
        deduct.mock.calls[0] ?? [];
      expect(providerJob).toEqual({ providerJobId: "req_fixture_v1_running" });
      if (costUsd === null) {
        // 8,000 tokens is the typical count of a 10,000 token estimate.
        expect(credits).toBeLessThan(
          listedCostToCredits(calculateTokenCostUsd(model, 8_000, 200), model),
        );
        expect(upstreamCost?.billingBasis).toBe("token_price");
      } else {
        expect(credits).toBeCloseTo(upstreamCostToCredits(costUsd, model), 9);
        expect(upstreamCost).toMatchObject({
          upstreamCostUsd: costUsd,
          billingBasis: "upstream_cost",
        });
      }
    } finally {
      deduct.mockRestore();
    }
  },
);
