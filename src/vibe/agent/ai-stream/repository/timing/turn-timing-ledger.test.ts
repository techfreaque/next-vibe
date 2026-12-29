/**
 * Incognito turns store no message, so their request timing (route per
 * attempt, first output) travels on the turn's credit ledger row. It carries
 * numbers, ids and provider names only: never the prompt or the answer.
 */

import { type GenerateTextEndEvent, streamText } from "ai";
import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId, rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ThreadStreamingState } from "../../../chat/enum";
import { ApiProvider } from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import { createNanoGPT } from "../../providers/nano-gpt/nano-gpt";
import { waitForProviderStream } from "../../providers/wire/stream-transport";
import { scopedTranslation } from "../../stream/i18n";
import * as stream from "../run-state/stream";
import { TurnTiming } from "./turn-timing";
import { ledgerTurnTimingSchema } from "./turn-timing-schema";
import { complete } from "../loop/finalize";
import { bookReplayedStep } from "../loop/finished-step.fixture";
import { StreamLoop } from "../loop/loop";

afterEach(() => mock.restore());

const PROMPT = "private-prompt-marker-7f3a";
const ANSWER = "private-answer-marker-9c1d";

it("an incognito turn stores its route and first-output timing on the ledger row, with no content", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  spyOn(logger, "warn").mockImplementation(() => undefined);
  spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const threadId = crypto.randomUUID();
  const model = ChatModelId.GROK_4_7;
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
    wsEmit: (): EmitResult => ({ delivered: false, relayed: false, dropped: true }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext,
  });
  spyOn(stream, "clearStreamingState").mockResolvedValue({
    state: ThreadStreamingState.IDLE,
    updatedAt: new Date(),
  });
  spyOn(ctx.dbWriter, "emitContentDone").mockResolvedValue(undefined);
  spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(undefined);
  const deduct = spyOn(ctx.dbWriter, "deductAndEmitCredits").mockResolvedValue(undefined);

  const chunk = {
    id: "ledger-timing-fixture",
    choices: [{ index: 0, delta: { content: ANSWER }, finish_reason: "stop" }],
    usage: { prompt_tokens: 12, completion_tokens: 4, total_tokens: 16 },
  };
  const replay = Object.assign(
    async (): Promise<Response> =>
      new Response(`data: ${JSON.stringify(chunk)}\n\ndata: [DONE]\n\n`, {
        headers: { "content-type": "text/event-stream", "x-request-id": "nano-req-1" },
      }),
    { preconnect: fetch.preconnect },
  );
  const timing = new TurnTiming(performance.now());
  const endBridge = timing.phase("attachmentBridge");
  timing.recordAttachmentBridgeCall({
    source: "attachment",
    modality: "audio",
    bridgeModel: null,
    elapsedMs: 180,
    providerMs: 150,
    sttMs: 100,
    outcome: "described",
    failReason: "private diagnostic",
  });
  endBridge();
  const endPrompt = timing.phase("systemPrompt");
  timing.recordSystemPromptStage("cortex:message-embed-wait", 30);
  timing.recordSystemPromptStage("cortex:vector-search", 45);
  endPrompt();
  timing.startStep(0);
  const provider = createNanoGPT(
    logger,
    waitForProviderStream(replay, timing, ApiProvider.NANO_GPT),
  );
  const providerModel = provider.chat("glm-fixture-wire-model");
  const loop = new StreamLoop({
    provider,
    modelConfig: {
      ...getChatModelById(model),
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "glm-fixture-wire-model",
    },
    messages: [],
    streamAbortController: new AbortController(),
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
    modelCost: 1,
    midStreamCompactingThreshold: 1,
    midStreamCompactingParams: {
      model,
      skill: "fixture",
      threadId,
      isIncognito: true,
      userId: undefined,
      user,
      providerModel,
      t,
    },
    timing,
  });
  ctx.turnHasAnswerText = true;
  ctx.currentAssistantContent = ANSWER;
  ctx.currentAssistantMessageId = crypto.randomUUID();
  ctx.lastAssistantMessageId = ctx.currentAssistantMessageId;

  let completion: GenerateTextEndEvent | undefined;
  const result = streamText({
    model: providerModel,
    prompt: PROMPT,
    onStepEnd: (step): Promise<void> => bookReplayedStep(loop, step),
    onEnd: (event): void => {
      completion = event;
    },
  });
  for await (const part of result.fullStream) {
    expect(part.type).not.toBe("error");
    if (part.type === "text-delta") {
      timing.observePublish("content-delta")?.();
    }
  }
  expect(completion).toBeDefined();
  await complete(loop, result, completion);

  const modelCharge = deduct.mock.calls
    .map(([params]) => params)
    .find((params) => params.type === "model" && params.settlesTurnHolds);
  expect(modelCharge?.type).toBe("model");
  const turnTiming =
    modelCharge?.type === "model" ? modelCharge.upstreamCost?.turnTiming : undefined;
  expect(ledgerTurnTimingSchema.safeParse(turnTiming).success).toBe(true);
  expect(turnTiming?.firstDeltaPublishedAtMs).toBeNumber();
  expect(turnTiming?.firstDeltaPublishedAtMs).toBe(
    timing.snapshot().firstDeltaPublishedAtMs,
  );
  expect(turnTiming?.attempts).toEqual([
    expect.objectContaining({
      step: 0,
      apiProvider: ApiProvider.NANO_GPT,
      providerModel: "glm-fixture-wire-model",
      providerRequestId: "nano-req-1",
      httpStatus: 200,
      headersAtMs: expect.any(Number),
      firstByteAtMs: expect.any(Number),
      firstOutputAtMs: expect.any(Number),
    }),
  ]);
  expect(turnTiming?.attachmentPreparation?.helpers).toEqual([
    {
      source: "attachment",
      modality: "audio",
      elapsedMs: 180,
      descriptionProviderMs: 50,
      transcriptionProviderMs: 100,
    },
  ]);
  expect(turnTiming?.messageEmbedWaitMs).toBe(30);
  expect(turnTiming?.vectorSearchMs).toBe(15);
  // Numbers, ids and provider names only.
  const stored = JSON.stringify(turnTiming);
  expect(stored).not.toContain(PROMPT);
  expect(stored).not.toContain(ANSWER);
  expect(stored).not.toContain("private diagnostic");
  const allowedKeys = new Set([
    "version",
    "totalMs",
    "firstTextEmittedAtMs",
    "firstDeltaPublishedAtMs",
    "firstMeaningfulPartAtMs",
    // The pre-call check's two token counts (repository/index.ts).
    "promptEstimate",
    // Pre-stream phase durations: numbers only.
    "phases",
    "attachmentPreparation",
    "messageEmbedWaitMs",
    "vectorSearchMs",
    "attempts",
  ]);
  expect(turnTiming?.phases).toBeDefined();
  for (const value of Object.values(turnTiming?.phases ?? {})) {
    expect(value === undefined || typeof value === "number").toBe(true);
  }
  expect(Object.keys(turnTiming ?? {}).filter((key) => !allowedKeys.has(key))).toEqual([]);
  for (const attempt of turnTiming?.attempts ?? []) {
    for (const [key, value] of Object.entries(attempt)) {
      expect(
        value === undefined || typeof value === "number" || typeof value === "string",
        key,
      ).toBe(true);
    }
  }
});
