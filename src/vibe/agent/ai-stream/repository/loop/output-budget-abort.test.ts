/**
 * A host that ignores max_tokens keeps writing past the wallet cap (prod
 * 2026-12-11: GLM 5.3 Uncensored on OpenUncensored host heabsy wrote 6,818
 * output tokens under a 5,682-token cap; the wallet paid 4.8 of 5.5 credits).
 * The stream guard stops the step at the cap like a user stop. Synthetic
 * provider stream, no network.
 */

import { afterEach, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { ThreadStreamingState } from "../../../chat/enum";
import { ChatModelId, getChatModelById } from "../../models";
import { createNanoGPT } from "../../providers/nano-gpt";
import { scopedTranslation } from "../../stream/i18n";
import {
  AbortReason,
  isStreamAbort,
  StreamErrorType,
} from "../core/constants";
import { STREAMED_CHARS_PER_OUTPUT_TOKEN } from "../core/output-cost-cap";
import * as stream from "../core/stream";
import { StreamLoop } from "./loop";
import { estimateCutOffStepCost } from "./token-accumulator";

const locale = "en-US";
const { t } = scopedTranslation.scopedT(locale);

// Model defaults use the local catalog without a database lookup.
mock.module("next-vibe/remote-connection/inference-state", () => ({
  getInstanceInferenceState: async (): Promise<{
    hasSystem: boolean;
    forceSystem: boolean;
  }> => ({ hasSystem: false, forceSystem: false }),
  invalidateInstanceInferenceState: (): void => undefined,
}));

afterEach(() => mock.restore());

// 100 characters per chunk, far more than any small wallet can pay for.
const CHUNK = "The host keeps writing because it never counted this text. ".padEnd(
  100,
  "x",
);
const LOOP_CHUNKS = 20_000;
const WALLET_CREDITS = 6;

function sse(content: string): string {
  return `data: ${JSON.stringify({
    id: "overrun-fixture",
    choices: [{ index: 0, delta: { content }, finish_reason: null }],
  })}\n\n`;
}

function setup(
  creditBalance = WALLET_CREDITS,
  chunks = LOOP_CHUNKS,
): {
  loop: StreamLoop;
  ctx: stream.ToolExecutionContextImpl;
  pulled: () => number;
  requestSignal: () => AbortSignal | undefined;
} {
  const logger = createEndpointLogger(false, locale);
  const model = ChatModelId.GROK_4_7;
  const threadId = crypto.randomUUID();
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
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<stream.ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext,
  });
  spyOn(stream, "clearStreamingState").mockResolvedValue({
    state: ThreadStreamingState.IDLE,
    updatedAt: new Date(),
  });
  spyOn(CreditRepository, "reserveModelRequest").mockImplementation(
    async ({ desired }) =>
      success({
        holdId: crypto.randomUUID(),
        granted: desired,
        available: desired,
        spendable: desired,
        reserved: 0,
      }),
  );
  spyOn(CreditRepository, "releaseCreditHolds").mockResolvedValue(undefined);
  spyOn(CreditRepository, "shrinkCreditHold").mockResolvedValue(undefined);

  // The provider ignores max_tokens and streams 2M characters; the stream is
  // pulled lazily so the test sees how far it got before the abort.
  let pulledChunks = 0;
  let signal: AbortSignal | undefined;
  const encoder = new TextEncoder();
  const replay = mock(
    async (_url: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      signal = init?.signal ?? undefined;
      const body = new ReadableStream<Uint8Array>({
        pull(controller): void {
          if (signal?.aborted) {
            controller.error(signal.reason);
            return;
          }
          if (pulledChunks < chunks) {
            controller.enqueue(encoder.encode(sse(CHUNK)));
          } else {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  id: "overrun-fixture",
                  choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
                  usage: { prompt_tokens: 50, completion_tokens: 500_000 },
                })}\n\ndata: [DONE]\n\n`,
              ),
            );
            controller.close();
          }
          pulledChunks += 1;
        },
      });
      return new Response(body, {
        headers: { "content-type": "text/event-stream" },
      });
    },
  );
  const provider = createNanoGPT(
    logger,
    Object.assign(replay, { preconnect: fetch.preconnect }),
  );
  const loop = new StreamLoop({
    provider,
    modelConfig: getChatModelById(model),
    messages: [{ role: "user", content: "Write a long story." }],
    streamAbortController: stream.AbortControllerSetup.setupAbortController(),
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
    locale,
    logger,
    t,
    toolExecutionContext,
    creditBalance,
    modelCost: 1,
    midStreamCompactingThreshold: 0,
    midStreamCompactingParams: {
      model,
      skill: "fixture",
      threadId,
      isIncognito: true,
      userId: undefined,
      user,
      providerModel: provider.chat("fixture"),
      t,
    },
  });
  return {
    loop,
    ctx,
    pulled: () => pulledChunks,
    requestSignal: () => signal,
  };
}

it("stops a capped step whose host writes past max_tokens", async () => {
  const { loop, ctx, pulled, requestSignal } = setup();
  const notice = spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(
    undefined,
  );
  const done = spyOn(ctx.dbWriter, "emitContentDoneRaw");
  const deduction = spyOn(
    ctx.dbWriter,
    "deductAndEmitCredits",
  ).mockResolvedValue(undefined);
  const warnings = spyOn(loop.p.logger, "warn");

  await loop.run();

  // The wallet capped the step and the guard aborted the request at the cap.
  expect(ctx.creditBudgetCapped).toBe(true);
  const cap = ctx.creditBudgetOutputTokens ?? 0;
  expect(cap).toBeGreaterThan(0);
  const signal = requestSignal();
  expect(signal?.aborted).toBe(true);
  const reason: Error | undefined = signal?.reason;
  expect(
    reason instanceof Error && isStreamAbort(reason) ? reason.reason : null,
  ).toBe(AbortReason.OUTPUT_BUDGET);
  const capChunks = Math.ceil(
    (cap * STREAMED_CHARS_PER_OUTPUT_TOKEN) / CHUNK.length,
  );
  expect(pulled()).toBeLessThan(capChunks + 20);
  expect(pulled()).toBeGreaterThanOrEqual(capChunks);

  // The answer so far is kept and ends at the output limit.
  const [finished] = done.mock.calls.map(([event]) => event);
  expect(finished?.finishReason).toBe("length");
  expect(finished?.content.length).toBeGreaterThan(0);

  // The output-limit notice, no stream error.
  expect(notice.mock.calls.map(([event]) => event.errorType)).toEqual([
    StreamErrorType.TURN_OUTPUT_LIMIT,
  ]);
  expect(notice.mock.calls[0]?.[0].content).toBe(t("info.turnOutputLimit"));
  expect(
    warnings.mock.calls
      .map(([message]) => message)
      .filter((message) => message.includes("Interruption shown to chat")),
  ).toEqual([]);

  // One cut-off charge for what streamed up to the cap, not for the 500k
  // tokens the host would have written.
  expect(deduction).toHaveBeenCalledTimes(1);
  const charged = deduction.mock.calls[0]?.[0].amount ?? 0;
  expect(charged).toBeGreaterThan(0);
  const fullRun = estimateCutOffStepCost(
    getChatModelById(ChatModelId.GROK_4_7),
    50,
    500_000,
    0,
  ).credits;
  expect(charged).toBeLessThan(fullRun / 50);
});

it("leaves an uncapped step alone", async () => {
  // 20,000 characters: well inside what the wallet pays for.
  const { loop, ctx, requestSignal } = setup(100_000, 200);
  spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);

  await loop.run();

  expect(ctx.creditBudgetCapped).toBe(false);
  const reason: Error | undefined = requestSignal()?.reason;
  expect(
    reason instanceof Error && isStreamAbort(reason) ? reason.reason : null,
  ).not.toBe(AbortReason.OUTPUT_BUDGET);
});
