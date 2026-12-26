import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { chatMessages, chatThreads, type ToolCall } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { getChatModelById } from "../../models";
import { ChatModelId } from "../../models-definitions";
import { fetchFailedAttemptCalls } from "./failed-attempt-calls";
import { buildMessageContext } from "./history";

describe("retry after a failed attempt", () => {
  const threadId = crypto.randomUUID();
  const parentId = crypto.randomUUID();
  const retryId = crypto.randomUUID();
  const prompt = "Report this bug for me.";

  const row = (
    role: (typeof chatMessages.$inferInsert)["role"],
    parent: string | null,
    extra: Partial<typeof chatMessages.$inferInsert> = {},
  ): typeof chatMessages.$inferInsert & { id: string } => ({
    id: crypto.randomUUID(),
    threadId,
    parentId: parent,
    role,
    content: "",
    ...extra,
  });
  const toolRow = (parent: string, call: Partial<ToolCall>) =>
    row(ChatMessageRole.TOOL, parent, {
      metadata: {
        toolCall: {
          toolCallId: crypto.randomUUID(),
          toolName: "execute-tool",
          args: {},
          status: "completed",
          ...call,
        },
      },
    });
  const wrapped = (toolName: string, subject: string) => ({
    args: { toolName, input: { subject } },
  });

  beforeAll(async () => {
    await db.insert(chatThreads).values({
      id: threadId,
      title: "failed attempt test",
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    const parent = row(ChatMessageRole.ASSISTANT, null, { id: parentId });
    const failed = row(ChatMessageRole.USER, parentId, { content: prompt });
    const sent = toolRow(failed.id, {
      ...wrapped("contact-form", "filed-once"),
      result: { success: true },
    });
    const cancelled = toolRow(sent.id, {
      ...wrapped("mail-send", "never-sent"),
      result: { success: false },
    });
    const failedCall = toolRow(cancelled.id, {
      ...wrapped("mail-send", "failed-call"),
      status: "failed",
    });
    const error = row(ChatMessageRole.ERROR, failedCall.id);
    const followUp = row(ChatMessageRole.USER, error.id, { content: "Hm." });
    const answered = row(ChatMessageRole.USER, parentId, { content: prompt });
    const other = row(ChatMessageRole.USER, parentId, { content: "Other." });
    const otherCall = toolRow(other.id, wrapped("mail-send", "other-prompt"));
    for (const value of [
      parent,
      failed,
      sent,
      cancelled,
      failedCall,
      error,
      followUp,
      toolRow(followUp.id, wrapped("mail-send", "later-turn")),
      answered,
      toolRow(answered.id, wrapped("generate-image", "answered-attempt")),
      other,
      otherCall,
      row(ChatMessageRole.ERROR, otherCall.id),
      row(ChatMessageRole.USER, parentId, { id: retryId, content: prompt }),
    ]) {
      await db.insert(chatMessages).values(value);
    }
  }, 60_000);

  afterAll(async () => {
    await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });

  it("lists only what the failed attempts at this prompt completed", async () => {
    const calls = await fetchFailedAttemptCalls({
      threadId,
      parentMessageId: parentId,
      content: prompt,
      userMessageId: retryId,
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.tool).toBe("contact-form");
    expect(calls[0]?.args).toContain("filed-once");
  });

  it.each([
    { operation: "retry", listed: true },
    { operation: "send", listed: false },
  ] as const)("$operation: note present = $listed", async ({ operation, listed }) => {
    const messages = await buildMessageContext({
      operation,
      threadId,
      parentMessageId: parentId,
      locale: defaultLocale,
      content: prompt,
      role: ChatMessageRole.USER,
      userId: undefined,
      isIncognito: false,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger: createEndpointLogger(false, defaultLocale),
      timezone: "UTC",
      userMessageId: retryId,
      upcomingAssistantMessageId: crypto.randomUUID(),
      upcomingAssistantMessageCreatedAt: new Date(),
      modelConfig: getChatModelById(ChatModelId.GLM_5_3_FLASH_UNCENSORED),
      trailingSystemMessage: "",
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    expect(JSON.stringify(messages).includes("filed-once")).toBe(listed);
  });
});
