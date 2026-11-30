import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";
import { z } from "zod";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ThreadStreamingState } from "../../../chat/enum";
import { ApiProvider } from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import { createNanoGPT } from "../../providers/nano-gpt";
import { createStreamTimeoutFetch } from "../../providers/shared/stream-timeout-guard";
import { scopedTranslation } from "../../stream/i18n";
import { StreamErrorType } from "../core/constants";
import * as stream from "../core/stream";
import { SLOW_TURN_TOTAL_MS } from "./finalize";
import { StreamLoop } from "./loop";
import {
  resolveOuterFirstPartMs,
  resolveProviderStreamTimeouts,
} from "./watchdog";

const encoder = new TextEncoder();

function sseText(content: string): Uint8Array {
  return encoder.encode(
    `data: ${JSON.stringify({
      id: "gen-timeout-test",
      choices: [{ index: 0, delta: { content }, finish_reason: null }],
    })}\n\n`,
  );
}

function sseFinish(): Uint8Array {
  return encoder.encode(
    `data: ${JSON.stringify({
      id: "gen-timeout-test",
      choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
      usage: { prompt_tokens: 10, completion_tokens: 4, total_tokens: 14 },
    })}\n\ndata: [DONE]\n\n`,
  );
}

const warnMetaSchema = z.record(z.string(), z.json().optional());

interface WarnEntry {
  readonly message: string;
  readonly meta?: z.infer<typeof warnMetaSchema>;
}

function makeLoopHarness(params: {
  rawFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  firstTokenMs: number;
  stallMs: number;
  model?: ChatModelId;
}): {
  loop: StreamLoop;
  ctx: stream.ToolExecutionContextImpl;
  logger: ReturnType<typeof createEndpointLogger>;
  emitErrorSpy: ReturnType<typeof spyOn>;
  clearStateSpy: ReturnType<typeof spyOn>;
  warnCalls: WarnEntry[];
  infoCalls: WarnEntry[];
  t: ReturnType<typeof scopedTranslation.scopedT>["t"];
} {
  const logger = createEndpointLogger(false, defaultLocale);
  const warnCalls: WarnEntry[] = [];
  const origWarn = logger.warn.bind(logger);
  spyOn(logger, "warn").mockImplementation((message, ...rest): void => {
    const parsed = warnMetaSchema.safeParse(rest[0]);
    warnCalls.push({
      message,
      meta: parsed.success ? parsed.data : undefined,
    });
    origWarn(message, ...rest);
  });
  const infoCalls: WarnEntry[] = [];
  const origInfo = logger.info.bind(logger);
  spyOn(logger, "info").mockImplementation((message, ...rest): void => {
    const parsed = warnMetaSchema.safeParse(rest[0]);
    infoCalls.push({
      message,
      meta: parsed.success ? parsed.data : undefined,
    });
    origInfo(message, ...rest);
  });
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const threadId = crypto.randomUUID();
  const model = params.model ?? ChatModelId.GLM_5_3_UNCENSORED;
  const modelConfig = getChatModelById(model);
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  const toolExecutionContext = rootlessToolExecutionContext();
  toolExecutionContext.threadId = threadId;
  toolExecutionContext.rootFolderId = DefaultFolderId.INCOGNITO;
  const ctx = new stream.ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
    locale: defaultLocale,
    wsEmit: (): EmitResult => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext,
  });
  const clearStateSpy = spyOn(stream, "clearStreamingState").mockResolvedValue({
    state: ThreadStreamingState.IDLE,
    updatedAt: new Date(),
  });
  const emitErrorSpy = spyOn(
    ctx.dbWriter,
    "emitErrorMessage",
  ).mockResolvedValue(undefined);
  spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);

  const streamAbortController = new AbortController();
  const guardedFetch = createStreamTimeoutFetch(
    Object.assign(params.rawFetch, { preconnect: fetch.preconnect }),
    {
      provider: modelConfig.apiProvider,
      model: modelConfig.providerModel,
      timeouts: {
        firstTokenMs: params.firstTokenMs,
        stallMs: params.stallMs,
        retryFirstToken: true,
      },
      logger,
      onTimeout: (timeoutErr): void => {
        if (!streamAbortController.signal.aborted) {
          streamAbortController.abort(timeoutErr);
        }
      },
    },
  );
  const provider = createNanoGPT(logger, guardedFetch);
  const loop = new StreamLoop({
    provider,
    modelConfig,
    messages: [{ role: "user", content: "hello" }],
    streamAbortController,
    systemPrompt: "",
    tools: undefined,
    toolsConfig: new Map(),
    activeToolNames: null,
    ctx,
    threadId,
    model,
    skill: "fixture",
    isIncognito: true,
    userId: undefined,
    emittedToolResultIds: undefined,
    ttsHandler: null,
    user,
    locale: defaultLocale,
    logger,
    t,
    toolExecutionContext,
    creditBalance: 100,
    modelCost: 0,
    midStreamCompactingThreshold: 0,
    midStreamCompactingParams: {
      model,
      skill: "fixture",
      threadId,
      isIncognito: true,
      userId: undefined,
      user,
      providerModel: provider.chat(modelConfig.providerModel),
      t,
    },
  });

  return {
    loop,
    ctx,
    logger,
    emitErrorSpy,
    clearStateSpy,
    warnCalls,
    infoCalls,
    t,
  };
}

afterEach(() => mock.restore());

describe("resolveProviderStreamTimeouts", () => {
  it("gives direct text providers a retried 90s first token and OpenRouter 240s without retry", () => {
    const ou = resolveProviderStreamTimeouts({
      apiProvider: ApiProvider.OPENUNCENSORED,
      outputs: ["text"],
    });
    const or = resolveProviderStreamTimeouts({
      apiProvider: ApiProvider.OPENROUTER,
      outputs: ["text"],
    });
    expect(ou).toEqual({
      firstTokenMs: 90_000,
      stallMs: 120_000,
      retryFirstToken: true,
    });
    expect(or).toEqual({
      firstTokenMs: 240_000,
      stallMs: 120_000,
      retryFirstToken: false,
    });
  });

  it("never retries media output and keeps the outer watchdog above the fetch window", () => {
    const image = resolveProviderStreamTimeouts({
      apiProvider: ApiProvider.OPENROUTER,
      outputs: ["text", "image"],
    });
    expect(image.retryFirstToken).toBe(false);
    expect(image.firstTokenMs).toBe(300_000);

    const ou = resolveProviderStreamTimeouts({
      apiProvider: ApiProvider.OPENUNCENSORED,
      outputs: ["text"],
    });
    expect(
      resolveOuterFirstPartMs({
        apiProvider: ApiProvider.OPENUNCENSORED,
        outputs: ["text"],
      }),
    ).toBeGreaterThan(ou.firstTokenMs * 2);
    expect(
      resolveOuterFirstPartMs({
        apiProvider: ApiProvider.OPENROUTER,
        outputs: ["text"],
      }),
    ).toBeGreaterThan(240_000);
    expect(
      resolveOuterFirstPartMs({
        apiProvider: ApiProvider.CLAUDE_CODE,
        outputs: ["text"],
      }),
    ).toBe(180_000);
  });
});

describe("StreamLoop timeout and slow-turn handling", () => {
  it("recovers transparently when attempt 1 hits first-token timeout and retry succeeds", async () => {
    let attempts = 0;
    const harness = makeLoopHarness({
      firstTokenMs: 35,
      stallMs: 80,
      rawFetch: async (_input, init) => {
        attempts += 1;
        if (attempts === 1) {
          return new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () =>
              reject(init.signal?.reason),
            );
          });
        }
        return new Response(
          new ReadableStream<Uint8Array>({
            start(controller): void {
              controller.enqueue(sseText("Hello after retry"));
              controller.enqueue(sseFinish());
              controller.close();
            },
          }),
          { status: 200, headers: { "content-type": "text/event-stream" } },
        );
      },
    });

    await harness.loop.run();

    expect(attempts).toBe(2);
    expect(harness.ctx.dbWriter.lastAssistantContent).toBe("Hello after retry");
    expect(harness.emitErrorSpy).not.toHaveBeenCalled();
    expect(harness.clearStateSpy).toHaveBeenCalled();
  });

  it("emits TIMEOUT_ERROR and analytics log when first-token timeout exhausts retry", async () => {
    let attempts = 0;
    const harness = makeLoopHarness({
      firstTokenMs: 30,
      stallMs: 80,
      rawFetch: async (_input, init) => {
        attempts += 1;
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(init.signal?.reason),
          );
        });
      },
    });

    await harness.loop.run();

    expect(attempts).toBe(2);
    expect(harness.emitErrorSpy).toHaveBeenCalledTimes(1);
    const errorCall = harness.emitErrorSpy.mock.calls[0]?.[0];
    expect(errorCall?.errorType).toBe(StreamErrorType.TIMEOUT_ERROR);
    expect(errorCall?.content).toBe(
      harness.t("errors.providerFirstTokenTimeout", {
        model: getChatModelById(ChatModelId.GLM_5_3_UNCENSORED).name,
      }),
    );
    expect(
      harness.warnCalls.some(
        (call) => call.message === "[AI Stream] Provider timeout ended turn",
      ),
    ).toBe(true);
    expect(harness.clearStateSpy).toHaveBeenCalled();
  });

  it("saves partial text and emits TIMEOUT_ERROR when stream stalls mid-answer", async () => {
    let attempts = 0;
    const harness = makeLoopHarness({
      firstTokenMs: 120,
      stallMs: 40,
      rawFetch: async (_input, init) => {
        attempts += 1;
        return new Response(
          new ReadableStream<Uint8Array>({
            start(controller): void {
              controller.enqueue(sseText("Partial answer saved."));
              init?.signal?.addEventListener("abort", () => {
                controller.error(init.signal?.reason);
              });
            },
          }),
          { status: 200, headers: { "content-type": "text/event-stream" } },
        );
      },
    });
    const contentDoneSpy = spyOn(harness.ctx.dbWriter, "emitContentDoneRaw");

    await harness.loop.run();

    expect(attempts).toBe(1);
    expect(contentDoneSpy).toHaveBeenCalledWith(
      expect.objectContaining({ content: "Partial answer saved." }),
    );
    expect(harness.emitErrorSpy).toHaveBeenCalledTimes(1);
    const errorCall = harness.emitErrorSpy.mock.calls[0]?.[0];
    expect(errorCall?.errorType).toBe(StreamErrorType.TIMEOUT_ERROR);
    expect(errorCall?.content).toBe(
      harness.t("errors.providerStallTimeoutPartial", {
        model: getChatModelById(ChatModelId.GLM_5_3_UNCENSORED).name,
      }),
    );
    const timeoutLog = harness.warnCalls.find(
      (call) => call.message === "[AI Stream] Provider timeout ended turn",
    );
    expect(timeoutLog).toBeDefined();
    expect(timeoutLog?.meta).toMatchObject({
      timeoutKind: "stall",
      model: ChatModelId.GLM_5_3_UNCENSORED,
      partialOutputChars: "Partial answer saved.".length,
    });
  });

  it("logs slow completed turns with provider, model and timing breakdown", async () => {
    const harness = makeLoopHarness({
      firstTokenMs: 200,
      stallMs: 200,
      rawFetch: async () => {
        // Backdate requestStartTime once the stream starts so complete() sees > 60s.
        harness.ctx.requestStartTime = Date.now() - (SLOW_TURN_TOTAL_MS + 500);
        return new Response(
          new ReadableStream<Uint8Array>({
            start(controller): void {
              controller.enqueue(sseText("Slow but finished."));
              controller.enqueue(sseFinish());
              controller.close();
            },
          }),
          { status: 200, headers: { "content-type": "text/event-stream" } },
        );
      },
    });

    await harness.loop.run();

    const slowLog = harness.infoCalls.find(
      (call) => call.message === "[AI Stream] Slow turn completed",
    );
    expect(
      harness.warnCalls.some(
        (call) => call.message === "[AI Stream] Slow turn completed",
      ),
    ).toBe(false);
    expect(slowLog).toBeDefined();
    expect(slowLog?.meta).toMatchObject({
      model: ChatModelId.GLM_5_3_UNCENSORED,
      apiProvider: getChatModelById(ChatModelId.GLM_5_3_UNCENSORED).apiProvider,
      providerModel: getChatModelById(ChatModelId.GLM_5_3_UNCENSORED)
        .providerModel,
    });
    expect(slowLog?.meta?.["totalDurationMs"]).toBeGreaterThanOrEqual(
      SLOW_TURN_TOTAL_MS,
    );
  });
});
