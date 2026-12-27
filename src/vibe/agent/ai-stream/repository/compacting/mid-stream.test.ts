import type { ModelMessage } from "ai";
import { APICallError } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { ChatModelId, getChatModelById } from "../../models";
import { markProviderFailureLogged } from "../../providers/shared/provider-failure-receipt";
import { scopedTranslation as aiStreamScopedTranslation } from "../../stream/i18n";
import { AbortReason, isStreamAbort } from "../core/constants";
import { ToolExecutionContextImpl } from "../core/stream";
import { estimateModelMessageTokens } from "../core/token-estimator";
import * as core from "./core";
import { MidStreamCompactingHandler } from "./mid-stream";
import { describeSummaryShape } from "./summary-shape";

const locale = "en-US";
const THRESHOLD = 4_000;

/** A task prompt followed by ten tool steps with sizeable results. */
function toolTurn(): ModelMessage[] {
  const steps = Array.from({ length: 10 }, (_, index): ModelMessage[] => {
    const toolCallId = `call-${index}`;
    return [
      {
        role: "assistant",
        content: [
          {
            type: "tool-call",
            toolCallId,
            toolName: "execute-tool",
            input: {},
          },
        ],
      },
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId,
            toolName: "execute-tool",
            output: { type: "text", value: `result ${index} `.repeat(180) },
          },
        ],
      },
    ];
  });
  return [
    { role: "system", content: "You are a helpful assistant." },
    { role: "user", content: "Read the files and summarize them." },
    ...steps.flat(),
  ];
}

/** The rows behind toolTurn(). */
function toolTurnRows(): ChatMessage[] {
  const now = new Date();
  const row = (
    role: ChatMessageRole,
    parentId: string | null,
    metadata: ChatMessage["metadata"],
  ): ChatMessage => ({
    id: crypto.randomUUID(),
    threadId: "00000000-0000-4000-8000-000000000001",
    role,
    content: null,
    parentId,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: role !== ChatMessageRole.USER,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata,
    upvotes: 0,
    downvotes: 0,
    createdAt: now,
    updatedAt: now,
  });
  const rows = [row(ChatMessageRole.USER, null, null)];
  for (let index = 0; index < 10; index++) {
    rows.push(
      row(ChatMessageRole.TOOL, rows.at(-1)?.id ?? null, {
        toolCall: {
          toolCallId: `call-${index}`,
          toolName: "execute-tool",
          args: {},
        },
      }),
    );
  }
  return rows;
}

function setup(): {
  ctx: ToolExecutionContextImpl;
  logger: ReturnType<typeof createEndpointLogger>;
  emitFailed: ReturnType<typeof spyOn>;
} {
  const logger = createEndpointLogger(false, locale);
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
  // The stored rows of toolTurn(): the summary hangs off the newest one.
  const rows = toolTurnRows();
  ctx.currentParentId = rows.at(-1)?.id ?? null;
  ctx.readIncognitoRows = (): ChatMessage[] => rows;
  spyOn(ctx.dbWriter, "emitCompactingMessageCreated").mockResolvedValue(
    undefined,
  );
  const emitFailed = spyOn(
    ctx.dbWriter,
    "emitCompactingFailed",
  ).mockResolvedValue(undefined);
  return { ctx, logger, emitFailed };
}

afterEach(() => mock.restore());

// Prod 2026-12-18 05:44 oR_Oja7877vSGev7 + gK1J_cmFrszoS2Xu: NanoGPT reset
// the socket 936 ms into the summary body; the summary was only an
// optimisation (the prompt fit the model), yet the user's turn ended.
it.each([
  ["fits", 200_000, true],
  ["fits above the compaction cap", THRESHOLD, true],
  ["over the model window", THRESHOLD, false],
] as const)(
  "a summary the provider cut: original context %s",
  async (label, hardCapTokens, fits) => {
    const { ctx, logger, emitFailed } = setup();
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const reset = markProviderFailureLogged(
      Object.assign(new TypeError("ECONNRESET: The socket connection was closed"), {
        code: "ECONNRESET",
      }),
    );
    const failure = new APICallError({
      message: "Failed to process successful response",
      url: "https://provider.example/v1/chat/completions",
      requestBodyValues: {},
      statusCode: 200,
      cause: reset,
    });
    const run = spyOn(core, "runCompactingLLM").mockResolvedValue({
      status: "exception",
      error: failure,
    });
    const stepMessages = toolTurn();
    const promptTokens = estimateModelMessageTokens(stepMessages);
    if (label === "fits above the compaction cap") {
      expect(promptTokens).toBeGreaterThan(hardCapTokens);
    }
    const modelConfig = getChatModelById(ChatModelId.META_MUSE_EMBER_1_1);
    const streamAbortController = new AbortController();

    const result = await MidStreamCompactingHandler.compact({
      stepMessages,
      threshold: THRESHOLD,
      promptTokens,
      hardCapTokens,
      ctx,
      model: ChatModelId.META_MUSE_EMBER_1_1,
      modelConfig: fits ? modelConfig : { ...modelConfig, contextWindow: 1_000 },
      remainingCredits: 1_000,
      skill: "",
      threadId: crypto.randomUUID(),
      isIncognito: true,
      userId: undefined,
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      providerModel: new MockLanguageModelV4(),
      abortSignal: streamAbortController.signal,
      streamAbortController,
      logger,
      t: aiStreamScopedTranslation.scopedT(locale).t,
    });

    expect(run).toHaveBeenCalledTimes(1);
    expect(result).toBeNull();
    expect(emitFailed).toHaveBeenCalledTimes(1);
    if (fits) {
      // The step runs on the original messages; the provider's body-read
      // receipt stays the event's only error row.
      expect(streamAbortController.signal.aborted).toBe(false);
      expect(error).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[MidStreamCompacting] Summary failed - continuing with the original context",
        expect.objectContaining({
          providerFailureLogged: true,
          streamFailureEvidence: expect.objectContaining({
            originalContextFits: true,
          }),
        }),
      );
    } else {
      // Over the cap the prompt does not fit without the summary.
      const reason: Error | null =
        streamAbortController.signal.reason instanceof Error
          ? streamAbortController.signal.reason
          : null;
      expect(reason !== null && isStreamAbort(reason)).toBe(true);
      expect(reason).toMatchObject({
        reason: AbortReason.CONTEXT_WINDOW_GUARD,
      });
      expect(error).toHaveBeenCalledWith(
        "[MidStreamCompacting] Compacting failed",
        failure,
        expect.objectContaining({
          streamFailureEvidence: expect.objectContaining({
            originalContextFits: false,
          }),
        }),
      );
    }
  },
);

// A summary that never arrived (no text output, or an interrupted stream)
// ends the turn only when the prompt does not fit without it.
it.each([
  ["no text output", "fits", 200_000],
  ["no text output", "over the hard cap", 1_000],
  ["an interrupted summary stream", "fits", 200_000],
  ["an interrupted summary stream", "over the hard cap", 1_000],
] as const)(
  "%s: original context %s",
  async (kind, _label, hardCapTokens) => {
    const { ctx, logger, emitFailed } = setup();
    spyOn(logger, "warn").mockImplementation(() => undefined);
    spyOn(logger, "error").mockImplementation(() => undefined);
    const modelConfig = getChatModelById(ChatModelId.META_MUSE_EMBER_1_1);
    const servingModelConfig = hardCapTokens <= THRESHOLD
      ? { ...modelConfig, contextWindow: 1_000 }
      : modelConfig;
    spyOn(core, "runCompactingLLM").mockResolvedValue(
      kind === "no text output"
        ? {
            status: "empty",
            inputTokens: 9_000,
            outputTokens: 0,
            reasoningTokens: null,
            reasoningChars: 0,
            finishReason: "stop",
            apiProvider: modelConfig.apiProvider,
            providerModel: modelConfig.providerModel,
            toolCallCount: 0,
          }
        : {
            status: "no-finish",
            compactedSummary: "Partial summ",
            interruption: "stream-abort",
            diagnostics: {
              model: ChatModelId.META_MUSE_EMBER_1_1,
              apiProvider: modelConfig.apiProvider,
              providerModel: modelConfig.providerModel,
              streamFailureEvidence: {
                compactingMessageId: crypto.randomUUID(),
                elapsedMs: 900,
                lastPartType: "abort",
                sdkProvider: null,
                sdkModelId: modelConfig.providerModel,
                reasoningDeltaCount: 0,
                reasoningChars: 0,
                summaryChars: 12,
                summaryShape: describeSummaryShape("Partial summ"),
              },
            },
          },
    );
    const stepMessages = toolTurn();
    const streamAbortController = new AbortController();
    const result = await MidStreamCompactingHandler.compact({
      stepMessages,
      threshold: THRESHOLD,
      promptTokens: estimateModelMessageTokens(stepMessages),
      hardCapTokens,
      ctx,
      model: ChatModelId.META_MUSE_EMBER_1_1,
      modelConfig: servingModelConfig,
      remainingCredits: 1_000,
      skill: "",
      threadId: crypto.randomUUID(),
      isIncognito: true,
      userId: undefined,
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      providerModel: new MockLanguageModelV4(),
      abortSignal: streamAbortController.signal,
      streamAbortController,
      logger,
      t: aiStreamScopedTranslation.scopedT(locale).t,
    });
    expect(result).toBeNull();
    expect(emitFailed).toHaveBeenCalledTimes(1);
    expect(streamAbortController.signal.aborted).toBe(
      hardCapTokens <= THRESHOLD,
    );
  },
);

it("provides only the replaced turns for artifact retention", async () => {
  const { ctx, logger } = setup();
  const modelConfig = getChatModelById(ChatModelId.META_MUSE_EMBER_1_1);
  const oldCode: ModelMessage = { role: "assistant", content: "```ts\nconst revision = 1;\n```" };
  const request: ModelMessage = { role: "user", content: "Update the earlier source." };
  const recentCode: ModelMessage = { role: "assistant", content: "```ts\nconst revision = 2;\n```" };
  const stepMessages = [oldCode, request, ...toolTurn().slice(2), recentCode];
  const run = spyOn(core, "runCompactingLLM").mockResolvedValue({
    status: "done",
    compactedSummary: "Recovered artifact reference.",
  });
  const streamAbortController = new AbortController();
  const result = await MidStreamCompactingHandler.compact({
    stepMessages,
    threshold: THRESHOLD,
    promptTokens: estimateModelMessageTokens(stepMessages),
    hardCapTokens: 200_000,
    ctx,
    model: modelConfig.id,
    modelConfig,
    remainingCredits: 1_000,
    skill: "",
    threadId: crypto.randomUUID(),
    isIncognito: true,
    userId: undefined,
    user: {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    providerModel: new MockLanguageModelV4(),
    abortSignal: streamAbortController.signal,
    streamAbortController,
    logger,
    t: aiStreamScopedTranslation.scopedT(locale).t,
  });
  const artifacts = run.mock.calls[0]?.[0].artifactMessages;
  expect(artifacts).toContain(oldCode);
  expect(artifacts).not.toContain(request);
  expect(artifacts).not.toContain(recentCode);
  expect(result?.messages).toContain(request);
  expect(result?.messages).toContain(recentCode);
});
