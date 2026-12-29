import type {
  LanguageModelV4StreamPart,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";
import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeEach, describe, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { ChatMessageRole } from "../../../chat/enum";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { scopedTranslation as aiStreamScopedTranslation } from "../../stream/i18n";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import { ToolExecutionContextImpl } from "../run-state/stream";
import { CompactingHandler } from "./pre-stream";

function createAbortedModel(
  outer: AbortController,
  abortReason: AbortReason,
): MockLanguageModelV4 {
  return new MockLanguageModelV4({
    doStream: async (): Promise<LanguageModelV4StreamResult> => ({
      stream: new ReadableStream<LanguageModelV4StreamPart>({
        start(controller): void {
          controller.enqueue({ type: "stream-start", warnings: [] });
        },
        pull(controller): void {
          outer.abort(
            new StreamAbortError(abortReason, undefined, "local-request"),
          );
          controller.close();
        },
      }),
    }),
  });
}

/** Compaction reserves a pool-wide credit hold; the fixtures' leads have no wallet row. */
const reserveHold = spyOn(CreditRepository, "reserveModelRequest");
const releaseHolds = spyOn(CreditRepository, "releaseCreditHolds");
beforeEach(() => {
  reserveHold.mockImplementation(async (params) =>
    success({
      holdId: "compaction-hold-fixture",
      granted: params.desired,
      available: params.desired,
      spendable: params.desired,
      reserved: 0,
    }),
  );
  releaseHolds.mockResolvedValue(undefined);
});
afterAll(() => {
  reserveHold.mockRestore();
  releaseHolds.mockRestore();
});

describe("CompactingHandler.executeCompacting outer-stream interruption", () => {
  // Stop and a newer request that replaced the run (prod 2026-12-19
  // 7p5Jg4zj: "superseded" 19 s into the summary) both end the run on the
  // person's side.
  for (const endReason of [
    AbortReason.USER_CANCELLED,
    AbortReason.SUPERSEDED,
  ]) {
    it(`counts summarization ended by the caller (${endReason}) at info without warning`, async () => {
      const locale = "en-US";
      const logger = createEndpointLogger(false, locale);
      const infoSpy = spyOn(logger, "info").mockImplementation(() => undefined);
      const warnSpy = spyOn(logger, "warn").mockImplementation(() => undefined);
      const errorSpy = spyOn(logger, "error").mockImplementation(
        () => undefined,
      );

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
      const emitCreated = spyOn(
        ctx.dbWriter,
        "emitCompactingMessageCreated",
      ).mockResolvedValue(undefined);
      const emitFailed = spyOn(
        ctx.dbWriter,
        "emitCompactingFailed",
      ).mockResolvedValue(undefined);
      const outer = new AbortController();
      const model = chatModelOptionsPool.find(
        (option) => option.id === ChatModelId.GLM_5_3_UNCENSORED,
      );
      if (!model) {
        throw new Error("GLM_5_3_UNCENSORED fixture missing");
      }

      try {
        const result = await CompactingHandler.executeCompacting({
          messagesToCompact: [
            {
              id: crypto.randomUUID(),
              threadId: crypto.randomUUID(),
              role: ChatMessageRole.USER,
              content: "Earlier user message",
              parentId: null,
              sequenceId: null,
              authorId: null,
              authorName: null,
              isAI: false,
              model: null,
              skill: null,
              errorType: null,
              errorMessage: null,
              errorCode: null,
              metadata: {},
              upvotes: 0,
              downvotes: 0,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ],
          branchMessages: [],
          currentUserMessage: null,
          threadId: crypto.randomUUID(),
          parentId: null,
          sequenceId: crypto.randomUUID(),
          ctx,
          isIncognito: true,
          userId: undefined,
          user: {
            isPublic: true,
            leadId: crypto.randomUUID(),
            roles: [UserPermissionRole.PUBLIC],
          },
          model: model.id,
          modelConfig: model,
          creditBalance: 50,
          triggerTokens: 32_000,
          promptTokens: 40_000,
          skill: null,
          providerModel: createAbortedModel(outer, endReason),
          abortSignal: outer.signal,
          logger,
          timezone: "UTC",
          rootFolderId: DefaultFolderId.INCOGNITO,
          compactingMessageCreatedAt: new Date(),
          preFilledHistoryMessages: [
            { role: "user", content: "Earlier user message" },
          ],
          t: aiStreamScopedTranslation.scopedT(locale).t,
          toolExecutionContext: rootlessToolExecutionContext(),
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.failureCause).toBe("outer-stream");
        }
        expect(emitFailed).toHaveBeenCalledTimes(1);
        expect(infoSpy).toHaveBeenCalledWith(
          OperationalOutcome.COMPACTING_USER_CANCELLED,
          expect.objectContaining({
            abortReason: endReason,
            cancelSource: "local-request",
          }),
        );
        expect(warnSpy).not.toHaveBeenCalled();
        expect(errorSpy).not.toHaveBeenCalled();
      } finally {
        emitCreated.mockRestore();
        emitFailed.mockRestore();
        infoSpy.mockRestore();
        warnSpy.mockRestore();
        errorSpy.mockRestore();
      }
    });
  }

  it("keeps a warning when a non-user parent abort interrupts summarization", async () => {
    const locale = "en-US";
    const logger = createEndpointLogger(false, locale);
    const infoSpy = spyOn(logger, "info").mockImplementation(() => undefined);
    const warnSpy = spyOn(logger, "warn").mockImplementation(() => undefined);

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
    const emitCreated = spyOn(
      ctx.dbWriter,
      "emitCompactingMessageCreated",
    ).mockResolvedValue(undefined);
    const emitFailed = spyOn(
      ctx.dbWriter,
      "emitCompactingFailed",
    ).mockResolvedValue(undefined);
    const outer = new AbortController();
    const model = chatModelOptionsPool.find(
      (option) => option.id === ChatModelId.GLM_5_3_UNCENSORED,
    );
    if (!model) {
      throw new Error("GLM_5_3_UNCENSORED fixture missing");
    }

    try {
      const result = await CompactingHandler.executeCompacting({
        messagesToCompact: [
          {
            id: crypto.randomUUID(),
            threadId: crypto.randomUUID(),
            role: ChatMessageRole.USER,
            content: "Earlier user message",
            parentId: null,
            sequenceId: null,
            authorId: null,
            authorName: null,
            isAI: false,
            model: null,
            skill: null,
            errorType: null,
            errorMessage: null,
            errorCode: null,
            metadata: {},
            upvotes: 0,
            downvotes: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        branchMessages: [],
        currentUserMessage: null,
        threadId: crypto.randomUUID(),
        parentId: null,
        sequenceId: crypto.randomUUID(),
        ctx,
        isIncognito: true,
        userId: undefined,
        user: {
          isPublic: true,
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.PUBLIC],
        },
        model: model.id,
        modelConfig: model,
        creditBalance: 50,
        triggerTokens: 32_000,
        promptTokens: 40_000,
        skill: null,
        providerModel: createAbortedModel(outer, AbortReason.SERVER_SHUTDOWN),
        abortSignal: outer.signal,
        logger,
        timezone: "UTC",
        rootFolderId: DefaultFolderId.INCOGNITO,
        compactingMessageCreatedAt: new Date(),
        preFilledHistoryMessages: [
          { role: "user", content: "Earlier user message" },
        ],
        t: aiStreamScopedTranslation.scopedT(locale).t,
        toolExecutionContext: rootlessToolExecutionContext(),
      });

      expect(result.success).toBe(false);
      expect(emitFailed).toHaveBeenCalledTimes(1);
      expect(warnSpy).toHaveBeenCalledWith(
        "[Compacting] Parent stream interrupted summarization",
        expect.objectContaining({
          abortReason: AbortReason.SERVER_SHUTDOWN,
        }),
      );
      expect(infoSpy).not.toHaveBeenCalledWith(
        OperationalOutcome.COMPACTING_USER_CANCELLED,
        expect.anything(),
      );
    } finally {
      emitCreated.mockRestore();
      emitFailed.mockRestore();
      infoSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
