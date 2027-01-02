import type {
  LanguageModelV4CallOptions,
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
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { ToolExecutionContextImpl } from "../run-state/stream";
import { runCompactingLLM } from "./core";
import {
  planCompactingStages,
  STAGED_SUMMARY_PREFIX,
} from "./staged-summary";

const reserveHold = spyOn(CreditRepository, "reserveModelRequest");
const releaseHolds = spyOn(CreditRepository, "releaseCreditHolds");
beforeEach(() => {
  reserveHold.mockImplementation(async (params) =>
    success({
      holdId: "staged-hold-fixture",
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

/** One token per message, a window of `window` tokens. */
const planWith = (
  messages: ModelMessage[],
  window: number,
  maxStages?: number,
): ReturnType<typeof planCompactingStages> =>
  planCompactingStages({
    messages,
    estimate: (list) => list.length,
    fits: (input, output) => input + output <= window,
    stageSummaryTokens: 1,
    finalSummaryTokens: 1,
    stageInstruction: { role: "user", content: "summarize" },
    maxStages,
  });

const user = (text: string): ModelMessage => ({ role: "user", content: text });
const instruction: ModelMessage[] = [
  { role: "system", content: "provenance" },
  user("instructions"),
];

describe("planCompactingStages", () => {
  it("keeps the request whole and folds the oldest history first", () => {
    const history = Array.from({ length: 6 }, (_, i) => user(`m${i}`));
    const plan = planWith([...history, ...instruction], 5);
    expect(plan?.tail).toEqual(instruction);
    // Stage 1: 3 messages + instruction + 1 output. Stage 2 carries the
    // summary: 2 messages. The final input: summary + 1 message + tail.
    expect(plan?.stages).toEqual([history.slice(0, 3), history.slice(3, 5)]);
    expect(plan?.rest).toEqual(history.slice(5));
  });

  it("never splits a tool call from its results", () => {
    const call: ModelMessage = {
      role: "assistant",
      content: [{
        type: "tool-call",
        toolCallId: "c1",
        toolName: "search",
        input: {},
      }],
    };
    const result: ModelMessage = {
      role: "tool",
      content: [{
        type: "tool-result",
        toolCallId: "c1",
        toolName: "search",
        output: { type: "text", value: "found" },
      }],
    };
    const history = [user("a"), user("b"), call, result, user("c"), user("d")];
    const plan = planWith([...history, ...instruction], 5);
    for (const stage of plan?.stages ?? []) {
      expect(stage.includes(call)).toBe(stage.includes(result));
    }
    expect(plan?.stages[0]).toEqual([user("a"), user("b")]);
  });

  it("refuses a plan over the stage bound before anything runs", () => {
    const history = Array.from({ length: 40 }, (_, i) => user(`m${i}`));
    expect(planWith([...history, ...instruction], 5, 3)).toBeNull();
  });

  it("refuses when one unit alone is larger than a stage", () => {
    expect(planWith([user("a"), ...instruction], 2)).toBeNull();
  });
});

/** One compaction on UncensoredLM (64K) against a summarizer that counts. */
async function summarizeOnUncensoredLm(history: ModelMessage[]) {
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
  const emitDone = spyOn(
    ctx.dbWriter,
    "emitCompactingDone",
  ).mockResolvedValue(undefined);
  const emitDelta = spyOn(ctx.dbWriter, "emitCompactingDelta");
  const stageCharges = spyOn(
    ctx.dbWriter,
    "deductAndEmitCredits",
  ).mockResolvedValue(undefined);
  let call = 0;
  const prompts: LanguageModelV4CallOptions["prompt"][] = [];
  const providerModel = new MockLanguageModelV4({
    doStream: async (options): Promise<LanguageModelV4StreamResult> => {
      prompts.push(options.prompt);
      call++;
      const text = `Summary ${call}.`;
      return {
        stream: new ReadableStream<LanguageModelV4StreamPart>({
          start(controller): void {
            controller.enqueue({ type: "stream-start", warnings: [] });
            controller.enqueue({ type: "text-start", id: "s" });
            controller.enqueue({ type: "text-delta", id: "s", delta: text });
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
                  total: 10,
                  text: undefined,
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
  const modelConfig = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.UNCENSORED_LM_V1_2 &&
      option.apiProvider === ApiProvider.UNCENSORED_AI,
  );
  if (!modelConfig) {
    expect.unreachable("The UncensoredLM fixture route is missing");
  }
  const result = await runCompactingLLM({
    compactingMessages: [...history, user("Summarize the conversation.")],
    providerModel,
    modelConfig,
    remainingCredits: 1_000,
    model: ChatModelId.UNCENSORED_LM_V1_2,
    compactingMessageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    isIncognito: true,
    messagesToCompact: [],
    user: {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    abortSignal: new AbortController().signal,
    ctx,
    logger,
  });

  return { result, calls: call, prompts, stageCharges, emitDone, emitDelta };
}

describe("runCompactingLLM over history larger than the window", () => {
  it("summarizes in stages with the same model and writes one summary", async () => {
    // Ten texts of ~11k estimated tokens each against a 64K window (prod
    // 2026-12-19 EZmFj9tEvwmChH6l: a Kimi K3.1 thread moved to UncensoredLM).
    const history = Array.from(
      { length: 10 },
      (_, i): ModelMessage => user(`message ${i} ${"fixture ".repeat(5_000)}`),
    );
    const { result, calls, prompts, stageCharges, emitDone, emitDelta } =
      await summarizeOnUncensoredLm(history);

    expect(result).toMatchObject({ status: "done" });
    expect(calls).toBeGreaterThan(1);
    // Every stage is billed under its own key; the final summary once.
    expect(stageCharges).toHaveBeenCalledTimes(calls - 1);
    const keys = stageCharges.mock.calls.map(([charge]) =>
      charge.type === "model" ? charge.meterChargeKey : undefined,
    );
    expect(new Set(keys).size).toBe(calls - 1);
    expect(emitDone).toHaveBeenCalledTimes(1);
    // Only the final summary streams to the client.
    expect(emitDelta).toHaveBeenCalledTimes(1);
    expect(emitDelta.mock.calls[0]?.[1]).toBe(`Summary ${calls}.`);
    // Each later request carries the previous stage's summary first.
    const firstText = (prompt: LanguageModelV4CallOptions["prompt"]): string => {
      const first = prompt[0];
      return first?.role === "system" ? first.content : "";
    };
    expect(firstText(prompts[1] ?? [])).toBe(`${STAGED_SUMMARY_PREFIX}Summary 1.`);
    expect(firstText(prompts.at(-1) ?? [])).toBe(
      `${STAGED_SUMMARY_PREFIX}Summary ${calls - 1}.`,
    );
    // The final request keeps the newest history and the instruction.
    expect(JSON.stringify(prompts.at(-1))).toContain("message 9 ");
    expect(JSON.stringify(prompts.at(-1))).toContain("Summarize the conversation.");
  });

  it("fits one turn that carries several large documents", async () => {
    // Prod 2027-01-02 (wh-5FzY-3L7jX1qn): six PDFs on one message. Each text
    // was within the per-text cap, together they were larger than a stage.
    const documents = Array.from({ length: 6 }, (_, i) => ({
      type: "text" as const,
      text: `[File: ${i}.pdf] ${"fixture ".repeat(15_000)} [End of file ${i}]`,
    }));
    const { result, prompts } = await summarizeOnUncensoredLm([
      {
        role: "user",
        content: [{ type: "text", text: "Compare these." }, ...documents],
      },
      user("And the second one?"),
      user("Summarize the conversation."),
    ]);

    expect(result).toMatchObject({ status: "done" });
    const sent = JSON.stringify(prompts);
    expect(sent).toContain("Compare these.");
    for (let i = 0; i < documents.length; i++) {
      expect(sent).toContain(`[File: ${i}.pdf]`);
      expect(sent).toContain(`[End of file ${i}]`);
    }
  });
});
