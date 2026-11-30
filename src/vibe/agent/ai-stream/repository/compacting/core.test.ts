import type {
  LanguageModelV4StreamPart,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";
import { MockLanguageModelV4 } from "ai/test";
import { expect, it, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ChatModelId } from "../../models";
import { AbortReason, StreamAbortError } from "../core/constants";
import { ToolExecutionContextImpl } from "../core/stream";
import { runCompactingLLM } from "./core";

it.each([
  { deadlineFires: true, interruption: "compacting-deadline" },
  { deadlineFires: false, interruption: "outer-stream" },
])(
  "attributes a missing finish part to $interruption",
  async ({ deadlineFires, interruption }) => {
    const outer = new AbortController();
    const deadline = new AbortController();
    const originalTimeout = AbortSignal.timeout.bind(AbortSignal);
    const timeout = spyOn(AbortSignal, "timeout").mockImplementation((ms) =>
      ms === 600_000 ? deadline.signal : originalTimeout(ms),
    );
    const locale = "en-US";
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
    const emitDone = spyOn(ctx.dbWriter, "emitCompactingDone");
    const providerModel = new MockLanguageModelV4({
      doStream: async (): Promise<LanguageModelV4StreamResult> => ({
        stream: new ReadableStream<LanguageModelV4StreamPart>({
          start(controller): void {
            controller.enqueue({ type: "stream-start", warnings: [] });
          },
          pull(controller): void {
            if (deadlineFires) {
              deadline.abort(
                new DOMException("Fixture deadline", "TimeoutError"),
              );
            } else {
              outer.abort(new StreamAbortError(AbortReason.USER_CANCELLED));
            }
            controller.close();
          },
        }),
      }),
    });

    try {
      const result = await runCompactingLLM({
        compactingMessages: [{ role: "user", content: "Summarize the fixture." }],
        providerModel,
        model: ChatModelId.GLM_5_3_UNCENSORED,
        compactingMessageId: crypto.randomUUID(),
        threadId: crypto.randomUUID(),
        messagesToCompact: [],
        user: {
          isPublic: true,
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.PUBLIC],
        },
        abortSignal: outer.signal,
        ctx,
        logger,
      });

      expect(result).toMatchObject({
        status: "no-finish",
        interruption,
        compactedSummary: "",
        diagnostics: {
          model: ChatModelId.GLM_5_3_UNCENSORED,
          streamFailureEvidence: {
            timeoutMs: 600_000,
            summaryChars: 0,
          },
        },
      });
      expect(providerModel.doStreamCalls).toHaveLength(1);
      expect(emitDone).not.toHaveBeenCalled();
      expect(outer.signal.aborted).toBe(!deadlineFires);
    } finally {
      emitDone.mockRestore();
      timeout.mockRestore();
    }
  },
);
