/**
 * Who pays for a summary nobody received (unpaid-summary.ts). Prod 2026-12-20:
 * OpenUncensored charged stopped summaries to the person, UncensoredLM and
 * AI/ML API left no cost row at all.
 */

import { setImmediate as nextTurn } from "node:timers/promises";

import type {
  LanguageModelV4StreamPart,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";
import type { ModelMessage } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { ApiProvider } from "../../../models/models";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
} from "../../models";
import * as recorder from "../../provider-costs/recorder";
import { createOpenUncensored } from "../../providers/openuncensored/openuncensored";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import * as credits from "../messages/db-writer/credits";
import { ToolExecutionContextImpl } from "../run-state/stream";
import { runCompactingLLM } from "./core";
import { absorbSummaryCharge } from "./unpaid-summary";

const locale = "en-US";
const logger = createEndpointLogger(false, locale);

const reserveHold = spyOn(CreditRepository, "reserveModelRequest");
const releaseHolds = spyOn(CreditRepository, "releaseCreditHolds");
const absorbed = spyOn(recorder, "recordAbsorbedProviderCharge");
const debit = spyOn(credits, "deductAndEmitCredits");
beforeEach(() => {
  reserveHold.mockImplementation(async (params) =>
    success({
      holdId: "unpaid-hold-fixture",
      granted: params.desired,
      available: params.desired,
      spendable: params.desired,
      reserved: 0,
    }),
  );
  releaseHolds.mockResolvedValue(undefined);
  absorbed.mockClear().mockResolvedValue(undefined);
  debit.mockClear().mockResolvedValue(1);
});
afterAll(() => {
  for (const spy of [reserveHold, releaseHolds, absorbed, debit]) {
    spy.mockRestore();
  }
});

function route(id: ChatModelId, apiProvider: ApiProvider): ChatModelOption {
  const found = chatModelOptionsPool.find(
    (option) => option.id === id && option.apiProvider === apiProvider,
  );
  return found ?? expect.unreachable(`missing ${apiProvider} route of ${id}`);
}

const GLM = route(ChatModelId.GLM_5_3_UNCENSORED, ApiProvider.OPENUNCENSORED);

function context(): {
  ctx: ToolExecutionContextImpl;
  stageDebits: ReturnType<typeof spyOn>;
  done: ReturnType<typeof spyOn>;
} {
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  return {
    ctx,
    stageDebits: spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(
      undefined,
    ),
    done: spyOn(ctx.dbWriter, "emitCompactingDone").mockResolvedValue(
      undefined,
    ),
  };
}

function summarize(
  modelConfig: ChatModelOption,
  providerModel: Parameters<typeof runCompactingLLM>[0]["providerModel"],
  ctx: ToolExecutionContextImpl,
  abortSignal: AbortSignal = new AbortController().signal,
  compactingMessages: ModelMessage[] = [
    { role: "user", content: "Summarize this thread." },
  ],
): ReturnType<typeof runCompactingLLM> {
  return runCompactingLLM({
    compactingMessages,
    providerModel,
    modelConfig,
    remainingCredits: 1_000,
    model: modelConfig.id,
    compactingMessageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    isIncognito: true,
    messagesToCompact: [],
    user: {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    abortSignal,
    ctx,
    logger,
  });
}

const catalog = Object.assign(
  async (): Promise<Response> =>
    Response.json({
      id: GLM.providerModel,
      providers: [
        {
          name: "pinned-fixture",
          status: "online",
          pricing: {
            input_per_mtok: 0.39,
            output_per_mtok: 1.32,
            cache_read_per_mtok: 0.15,
          },
        },
      ],
    }),
  { preconnect: fetch.preconnect },
);

/** An OpenUncensored answer; `onOpen` stops the reader after the first event. */
function openUncensored(
  events: string[],
  onOpen?: () => void,
): Parameters<typeof runCompactingLLM>[0]["providerModel"] {
  const chat = Object.assign(
    async (
      ...[, init]: [RequestInfo | URL, RequestInit?]
    ): Promise<Response> =>
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller): void {
            const encoder = new TextEncoder();
            for (const event of events) {
              controller.enqueue(encoder.encode(`data: ${event}\n\n`));
            }
            if (!onOpen) {
              controller.close();
              return;
            }
            init?.signal?.addEventListener(
              "abort",
              () => controller.error(init.signal?.reason),
              { once: true },
            );
          },
          // Pull runs after the queued SSE frames have reached the reader.
          pull: () => nextTurn().then(onOpen),
        }),
        { headers: { "content-type": "text/event-stream" } },
      ),
    { preconnect: fetch.preconnect },
  );
  return createOpenUncensored(logger, chat, undefined, GLM, catalog).chat(
    GLM.providerModel,
  );
}

const thinking = JSON.stringify({
  id: "req",
  model: GLM.providerModel,
  provider: "pinned-fixture",
  choices: [{ index: 0, delta: { reasoning_content: "Let me read. " } }],
});
const text = JSON.stringify({
  id: "req",
  model: GLM.providerModel,
  provider: "pinned-fixture",
  choices: [{ index: 0, delta: { content: "The summary." } }],
});
const finish = JSON.stringify({
  id: "req",
  model: GLM.providerModel,
  provider: "pinned-fixture",
  choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
  usage: {
    prompt_tokens: 40_000,
    completion_tokens: 900,
    total_tokens: 40_900,
  },
});

/** Accepts the request, thinks, then waits for the stop. */
function thinkingModel(stop: AbortController): MockLanguageModelV4 {
  return new MockLanguageModelV4({
    doStream: async (): Promise<LanguageModelV4StreamResult> => ({
      stream: new ReadableStream<LanguageModelV4StreamPart>({
        start(controller): void {
          controller.enqueue({ type: "stream-start", warnings: [] });
          controller.enqueue({ type: "reasoning-start", id: "r" });
          controller.enqueue({
            type: "reasoning-delta",
            id: "r",
            delta: "Let me read. ".repeat(50),
          });
        },
        // Keep the stream open and stop once the reader takes its queued parts.
        pull: () => nextTurn().then(() => {
          stop.abort(new StreamAbortError(AbortReason.USER_CANCELLED));
        }),
      }),
    }),
  });
}

describe("a summary nobody received", () => {
  it("charges a stopped OpenUncensored summary to us, not to the person", async () => {
    const stop = new AbortController();
    const { ctx, done } = context();
    const outcome = await summarize(
      GLM,
      openUncensored([thinking], () =>
        stop.abort(new StreamAbortError(AbortReason.USER_CANCELLED)),
      ),
      ctx,
      stop.signal,
    );
    expect(outcome).toMatchObject({ status: "no-finish" });
    expect(debit).not.toHaveBeenCalled();
    expect(done).not.toHaveBeenCalled();
    expect(absorbed).toHaveBeenCalledTimes(1);
    expect(absorbed.mock.calls[0]?.[0]).toMatchObject({
      apiProvider: ApiProvider.OPENUNCENSORED,
      endedBy: "cancelled",
      costSource: "estimate",
    });
    expect(absorbed.mock.calls[0]?.[0].costUsd).toBeGreaterThan(0);
  });

  it("charges an empty OpenUncensored summary to us", async () => {
    const { ctx } = context();
    const outcome = await summarize(
      GLM,
      openUncensored([thinking, finish, "[DONE]"]),
      ctx,
    );
    expect(outcome).toMatchObject({ status: "empty" });
    expect(debit).not.toHaveBeenCalled();
    expect(absorbed).toHaveBeenCalledTimes(1);
  });

  it("still charges a finished OpenUncensored summary to the person once", async () => {
    const { ctx, done } = context();
    const outcome = await summarize(
      GLM,
      openUncensored([thinking, text, finish, "[DONE]"]),
      ctx,
    );
    expect(outcome).toMatchObject({ status: "done" });
    expect(debit).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledTimes(1);
    expect(absorbed).not.toHaveBeenCalled();
  });

  it.each([
    // No attempt recorder of their own: the row is written here.
    [ChatModelId.UNCENSORED_LM_V1_2, ApiProvider.UNCENSORED_AI, 1],
    [ChatModelId.CLAUDE_SONNET_5_5, ApiProvider.AIMLAPI, 1],
    // Their fetch layer records every cut request: a second row would count twice.
    [ChatModelId.KIMI_K3, ApiProvider.OPENROUTER, 0],
    [ChatModelId.GLM_5_3_UNCENSORED, ApiProvider.NANO_GPT, 0],
    [ChatModelId.ABLITERATED_LARGE_FLASH_V2, ApiProvider.VENICE_AI, 0],
  ] as const)(
    "records a stopped %s summary on %s once",
    async (id, api, rows) => {
      const stop = new AbortController();
      const { ctx, done } = context();
      const outcome = await summarize(
        route(id, api),
        thinkingModel(stop),
        ctx,
        stop.signal,
      );
      expect(outcome).toMatchObject({ status: "no-finish" });
      expect(done).not.toHaveBeenCalled();
      expect(debit).not.toHaveBeenCalled();
      expect(absorbed).toHaveBeenCalledTimes(rows);
      if (rows > 0) {
        expect(absorbed.mock.calls[0]?.[0]).toMatchObject({
          apiProvider: api,
          endedBy: "cancelled",
        });
        expect(absorbed.mock.calls[0]?.[0].costUsd).toBeGreaterThan(0);
      }
    },
  );

  it("records nothing for a request the provider never accepted", async () => {
    const { ctx } = context();
    const outcome = await summarize(
      route(ChatModelId.UNCENSORED_LM_V1_2, ApiProvider.UNCENSORED_AI),
      new MockLanguageModelV4({
        doStream: async (): Promise<LanguageModelV4StreamResult> =>
          Promise.reject(new Error("connection refused")),
      }),
      ctx,
    );
    expect(outcome.status === "done").toBe(false);
    expect(absorbed).not.toHaveBeenCalled();
  });

  it("never charges the stages of a summary that did not come", async () => {
    const modelConfig = route(
      ChatModelId.UNCENSORED_LM_V1_2,
      ApiProvider.UNCENSORED_AI,
    );
    const stop = new AbortController();
    const { ctx, stageDebits, done } = context();
    let call = 0;
    const model = new MockLanguageModelV4({
      doStream: async (options): Promise<LanguageModelV4StreamResult> => {
        call++;
        if (call > 1) {
          return thinkingModel(stop).doStream(options);
        }
        return {
          stream: new ReadableStream<LanguageModelV4StreamPart>({
            start(controller): void {
              controller.enqueue({ type: "stream-start", warnings: [] });
              controller.enqueue({ type: "text-start", id: "s" });
              controller.enqueue({
                type: "text-delta",
                id: "s",
                delta: "First part.",
              });
              controller.enqueue({ type: "text-end", id: "s" });
              controller.enqueue({
                type: "finish",
                finishReason: { unified: "stop", raw: "stop" },
                usage: {
                  inputTokens: {
                    total: 1000,
                    noCache: 1000,
                    cacheRead: undefined,
                    cacheWrite: undefined,
                  },
                  outputTokens: {
                    total: 100,
                    text: 100,
                    reasoning: undefined,
                  },
                },
              });
              controller.close();
            },
          }),
        };
      },
    });
    const part = "word ".repeat(Math.floor(modelConfig.contextWindow / 8));
    const history: ModelMessage[] = Array.from({ length: 16 }, (_, index) => ({
      role: index % 2 === 0 ? "user" : "assistant",
      content: `message ${index} ${part}`,
    }));
    const outcome = await summarize(modelConfig, model, ctx, stop.signal, [
      ...history,
      { role: "user", content: "Summarize the conversation." },
    ]);
    expect(call).toBe(2);
    expect(outcome.status === "done").toBe(false);
    expect(stageDebits).not.toHaveBeenCalled();
    expect(done).not.toHaveBeenCalled();
    // The finished stage and the stopped one.
    expect(absorbed).toHaveBeenCalledTimes(2);
  });

  it("books an unused background summary on a provider without attempt rows", async () => {
    const messageId = crypto.randomUUID();
    const charge = {
      upstreamCost: {
        upstreamCostUsd: 0.02,
        fallbackCostUsd: 0,
        upstreamProvider: null,
        billingBasis: "upstream_cost" as const,
      },
      providerJob: { providerJobId: "job-fixture" },
    };
    const booking = {
      messageId,
      startedAt: new Date(),
      absorptionReason: "background-summary-unused" as const,
    };
    await absorbSummaryCharge(
      {
        ...charge,
        model: ChatModelId.CLAUDE_SONNET_5_5,
        apiProvider: ApiProvider.AIMLAPI,
      },
      booking,
      logger,
    );
    // NanoGPT already recorded the finished request.
    await absorbSummaryCharge(
      {
        ...charge,
        model: ChatModelId.GLM_5_3_UNCENSORED,
        apiProvider: ApiProvider.NANO_GPT,
      },
      booking,
      logger,
    );
    expect(absorbed).toHaveBeenCalledTimes(1);
    expect(absorbed.mock.calls[0]?.[0]).toMatchObject({
      apiProvider: ApiProvider.AIMLAPI,
      messageId,
      costUsd: 0.02,
      providerJobId: "job-fixture",
      absorptionReason: "background-summary-unused",
    });
  });
});
