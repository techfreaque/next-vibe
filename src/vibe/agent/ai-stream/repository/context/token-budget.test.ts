import { jsonSchema, type ModelMessage, tool } from "ai";
import { describe, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { getChatModelById } from "../../models";
import { ChatModelId } from "../../models-definitions";
import { estimateRequestInputTokens } from "./request-input";
import { buildCurrentUserChatMessage, buildMessageContext } from "./history";
import {
  decidePreStreamCompacting,
  planContextTruncation,
  promptFitsContextWindow,
  RESERVED_OUTPUT_TOKENS,
  shouldTriggerCompacting,
  truncateToContextWindow,
} from "./token-budget";

function text(role: "user" | "assistant", chars: number): ModelMessage {
  return { role, content: "x".repeat(chars) };
}

it("keeps a confirmed tool result with its original user request above the pre-stream compacting trigger", async () => {
  const threadId = crypto.randomUUID();
  const earlierRequest = buildCurrentUserChatMessage({
    id: crypto.randomUUID(),
    threadId,
    parentId: null,
    role: ChatMessageRole.USER,
    content: "Earlier notes about the test garden. ".repeat(1_000),
    metadata: null,
    authorId: null,
  });
  const earlierReply = {
    ...earlierRequest,
    id: crypto.randomUUID(),
    parentId: earlierRequest.id,
    role: ChatMessageRole.ASSISTANT,
    content: "Earlier notes saved.",
  };
  const userRequest = {
    ...earlierRequest,
    id: crypto.randomUUID(),
    parentId: earlierReply.id,
    content: "Record the test garden inspection and tell me its receipt.",
  };
  const confirmedTool: ChatMessage = {
    ...userRequest,
    id: crypto.randomUUID(),
    parentId: userRequest.id,
    role: ChatMessageRole.TOOL,
    content: null,
    isAI: true,
    metadata: {
      toolCall: {
        toolName: "record-inspection",
        toolCallId: "inspection-1",
        args: {},
        status: "completed",
        isConfirmed: true,
        result: { receipt: "garden-inspection-42" },
      },
    },
  };
  const context = {
    threadId,
    parentMessageId: confirmedTool.id,
    messageHistory: [earlierRequest, earlierReply, userRequest, confirmedTool],
    isIncognito: true,
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    timezone: "UTC",
    rootFolderId: DefaultFolderId.INCOGNITO,
    modelConfig: getChatModelById(ChatModelId.META_MUSE_EMBER_1_1),
    toolExecutionContext: rootlessToolExecutionContext(),
  };
  const budget = {
    ...context,
    currentUserMessageId: null,
    systemPrompt: "",
    tools: undefined,
    compactTrigger: 1_000,
  };
  expect((await shouldTriggerCompacting(budget)).shouldCompact).toBe(true);
  expect(
    (await shouldTriggerCompacting({ ...budget, continuingExistingTurn: true }))
      .shouldCompact,
  ).toBe(false);

  const messages = await buildMessageContext({
    ...context,
    operation: "send",
    role: ChatMessageRole.USER,
    content: "",
    userId: undefined,
    hasToolConfirmations: true,
    userMessageId: null,
    upcomingAssistantMessageId: crypto.randomUUID(),
    upcomingAssistantMessageCreatedAt: new Date(),
    trailingSystemMessage: "",
  });
  const plan = await planContextTruncation(
    messages,
    2_000,
    "",
    undefined,
    context.modelConfig.id,
    500,
    context.modelConfig,
    true,
  );
  expect(plan.report?.stillOverLimit).toBe(false);
  expect(plan.messages.filter(({ role }) => role !== "system")).toMatchObject([
    { role: "user", content: [{ type: "text", text: userRequest.content }] },
    { role: "assistant", content: [{ toolCallId: "inspection-1" }] },
    {
      role: "tool",
      content: [{ toolCallId: "inspection-1", output: { value: { receipt: "garden-inspection-42" } } }],
    },
  ]);
});

describe("truncateToContextWindow", () => {
  it("drops older history to make room for an asynchronously serialized tool schema", async () => {
    const latest = text("user", 500);
    const plan = await planContextTruncation(
      [text("user", 4_000), latest],
      6_000,
      "Follow the schema.",
      {
        report: tool({ inputSchema: jsonSchema(async () => ({
          type: "string", description: "word ".repeat(450),
        })) }),
      },
      "fixture",
    );
    expect(plan.messages).toEqual([latest]);
    expect(plan.report?.stillOverLimit).toBe(false);
  });

  it("counts a fitting truncation as an info outcome, not a warning", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn");
    const info = spyOn(logger, "info");
    const messages = [
      text("user", 35_000),
      text("assistant", 35_000),
      text("user", 3_500),
    ];
    const result = await truncateToContextWindow(
      messages,
      12_000,
      logger,
      "",
      undefined,
      "test-model",
    );
    expect(result).toHaveLength(1);
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledTimes(1);
    expect(info.mock.calls[0]?.[0]).toBe(
      OperationalOutcome.CONTEXT_OLDER_MESSAGES_DROPPED,
    );
    expect(info.mock.calls[0]?.[1]).toMatchObject({
      droppedCount: 2,
      stillOverLimit: false,
    });
  });

  it("names the over-budget outcome when the protected message alone is too big", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn");
    const userMessage: ModelMessage = {
      role: "user",
      content: [
        { type: "text", text: "Summarize this." },
        { type: "text", text: "x".repeat(350_000) },
      ],
    };
    const result = await truncateToContextWindow(
      [userMessage],
      32_768,
      logger,
      "",
      undefined,
      "test-model",
    );
    expect(result).toEqual([userMessage]);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toBe(
      "[Truncation] Protected messages still exceed the context window",
    );
    expect(warn.mock.calls[0]?.[1]).toMatchObject({
      droppedCount: 0,
      stillOverLimit: true,
      refusalDetail: {
        latestUserIsLargest: true,
        latestUserTextChars: 350_015,
        latestUserTextPartCount: 2,
      },
    });
  });
});

describe("planContextTruncation", () => {
  it("returns the overflow report for the refusal row instead of logging it", async () => {
    // Prod 2026-12-15 02:37: one plain-text paste of 229,374 chars, only
    // system messages and that user turn left, nothing droppable.
    const messages: ModelMessage[] = [
      { role: "system", content: "Context." },
      { role: "system", content: "Memories." },
      { role: "system", content: "Date." },
      text("user", 229_374),
    ];
    const plan = await planContextTruncation(
      messages,
      65_536,
      "s".repeat(15_084),
      undefined,
      "uncensored-lm-v1.2",
    );
    expect(plan.messages).toHaveLength(4);
    expect(plan.report?.stillOverLimit).toBe(true);
    expect(plan.report?.message).toBe(
      "[Truncation] Protected messages still exceed the context window",
    );
    expect(plan.report?.detail).toMatchObject({
      droppedCount: 0,
      protectedCount: 4,
      refusalDetail: {
        latestUserIsLargest: true,
        latestUserTextChars: 229_374,
      },
    });
  });

  it("reports nothing when the prompt already fits", async () => {
    const messages = [text("user", 4_000)];
    const plan = await planContextTruncation(messages, 65_536, "", undefined, "m");
    expect(plan.messages).toBe(messages);
    expect(plan.report).toBeNull();
  });
});

describe("promptFitsContextWindow", () => {
  const spanish =
    "El zorro marrón salta sobre el perro perezoso mientras el granjero mira. ¿Qué pasará mañana? ";
  const english =
    "The quick brown fox jumps over the lazy dog while the farmer watches. ";

  it("refuses the prod 12-08 UncensoredLM prompt the provider rejected by one token", async () => {
    // Parasail: 61,441 prompt tokens + 4,096 requested output = 65,537 on a
    // 65,536 window (151,688 chars of Spanish, 9,466-char system message,
    // 16,393-char system prompt, one tool).
    const user = spanish
      .repeat(Math.ceil(151_688 / spanish.length))
      .slice(0, 151_688);
    const promptTokens = await estimateRequestInputTokens({
      messages: [
        { role: "system", content: english.repeat(140).slice(0, 9_466) },
        { role: "user", content: [{ type: "text", text: user }] },
      ],
      systemPrompt: english.repeat(240).slice(0, 16_393),
    });
    expect(promptTokens).toBeGreaterThanOrEqual(61_441);
    expect(promptTokens).toBeLessThan(65_536);
    expect(promptFitsContextWindow(promptTokens, 65_536)).toBe(false);
  });

  it("counts the reserved output against the window", () => {
    expect(RESERVED_OUTPUT_TOKENS).toBe(4096);
    expect(promptFitsContextWindow(65_536 - 4096, 65_536)).toBe(true);
    expect(promptFitsContextWindow(65_536 - 4095, 65_536)).toBe(false);
  });

  it("lets an English prompt well inside the window through", async () => {
    const promptTokens = await estimateRequestInputTokens({
      messages: [{ role: "user", content: english.repeat(2_000) }],
      systemPrompt: english.repeat(200),
    });
    expect(promptFitsContextWindow(promptTokens, 65_536)).toBe(true);
  });
});

describe("decidePreStreamCompacting", () => {
  const base = {
    messagesToCompactCount: 12,
    priorSummaryTokens: 0,
    effectiveTrigger: 30_000,
    contextWindow: 200_000,
    compactingDisabled: false,
  };

  it("skips a summary that cannot free a real share (prod 2026-12-19 ppUNMVzoFQKiG50p)", () => {
    // glm-5.3-uncensored: 15.5k of system prompt, tools and the new message
    // stay; the 15.5k history became a 2.7k summary after 33 s of waiting.
    const decision = decidePreStreamCompacting({
      ...base,
      totalTokens: 31_000,
      summarizableTokens: 15_500,
    });
    expect(decision.shouldCompact).toBe(false);
    expect(decision.plan?.compact).toBe(false);
    if (decision.plan?.compact === false) {
      expect(decision.plan.reason).toBe("frees-too-little");
      // The thread compacts once the history alone is worth a summary.
      expect(decision.plan.nextTriggerTokens).toBe(37_000);
    }
  });

  it("compacts once the history is most of the prompt", () => {
    const decision = decidePreStreamCompacting({
      ...base,
      totalTokens: 40_000,
      summarizableTokens: 30_000,
    });
    expect(decision.shouldCompact).toBe(true);
  });

  it("stays under the trigger and with nothing to summarize", () => {
    expect(
      decidePreStreamCompacting({
        ...base,
        totalTokens: 29_000,
        summarizableTokens: 25_000,
      }).shouldCompact,
    ).toBe(false);
    expect(
      decidePreStreamCompacting({
        ...base,
        messagesToCompactCount: 0,
        totalTokens: 190_000,
        summarizableTokens: 0,
      }).shouldCompact,
    ).toBe(false);
  });

  it("compacts over a slow route's cap only when that gets back under it", () => {
    const decide = (summarizableTokens: number): boolean =>
      decidePreStreamCompacting({
        ...base,
        effectiveTrigger: 24_000,
        slowRouteCapTokens: 24_000,
        totalTokens: 30_000,
        summarizableTokens,
      }).shouldCompact;
    expect(decide(9_000)).toBe(true);
    expect(decide(8_000)).toBe(false);
  });

  it("can prepare a useful summary before the next message crosses the cap", () => {
    const branch = {
      ...base,
      effectiveTrigger: 24_000,
      slowRouteCapTokens: 24_000,
      totalTokens: 23_000,
      summarizableTokens: 16_000,
    };
    expect(decidePreStreamCompacting(branch).shouldCompact).toBe(false);
    expect(
      decidePreStreamCompacting({ ...branch, nextUserTokens: 2_000 }),
    ).toMatchObject({ shouldCompact: true, isEmergencyCompact: false });
    expect(
      decidePreStreamCompacting({
        ...branch,
        summarizableTokens: 4_000,
        nextUserTokens: 2_000,
      }).shouldCompact,
    ).toBe(false);
  });

  it("always compacts at 85% of the context window, never when disabled", () => {
    expect(
      decidePreStreamCompacting({
        ...base,
        totalTokens: 175_000,
        summarizableTokens: 5_000,
      }),
    ).toMatchObject({ shouldCompact: true, isEmergencyCompact: true });
    expect(
      decidePreStreamCompacting({
        ...base,
        effectiveTrigger: Number.MAX_SAFE_INTEGER,
        compactingDisabled: true,
        totalTokens: 190_000,
        summarizableTokens: 150_000,
      }).shouldCompact,
    ).toBe(false);
  });
});
