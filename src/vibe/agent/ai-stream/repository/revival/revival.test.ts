import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { chatMessages, chatThreads, type ToolCall } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { ChatModelId, getChatModelById } from "../../models";
import { scopedTranslation } from "../../stream/i18n";
import { ToolExecutionContextImpl } from "../run-state/stream";
import { AiStreamRepository } from "../index";
import { handleWakeUpRevivalBatch, injectPendingWakeUpResults } from "./revival";

const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const owner: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};

beforeAll(async () => {
  await db.insert(users).values({
    id: owner.id,
    email: `wake-up-${owner.id}@example.test`,
    password: "unused",
    privateName: "Wake-up test",
    publicName: "Wake-up test",
    locale: defaultLocale,
  });
});

afterAll(async () => {
  await db.delete(users).where(eq(users.id, owner.id));
});

it("remembers the stored branch parent of a live wake-up result", async () => {
  const threadId = crypto.randomUUID();
  const toolMessageId = crypto.randomUUID();
  const leafId = crypto.randomUUID();
  const model = ChatModelId.GLM_5_3_UNCENSORED;
  const toolCall: ToolCall = {
    toolCallId: "background-task",
    toolName: "example",
    args: {},
  };
  const toolExecutionContext = rootlessToolExecutionContext();
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: leafId,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: false,
    logger,
    creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
    locale: defaultLocale,
    wsEmit: () => ({ delivered: false, relayed: false, dropped: true }),
    emitTitle: () => undefined,
    streamRunId: undefined,
    toolExecutionContext,
  });
  try {
    await db.insert(chatThreads).values({
      id: threadId,
      title: "Live wake-up fixture",
      userId: owner.id,
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    await db.insert(chatMessages).values([
      { id: toolMessageId, threadId, role: ChatMessageRole.TOOL },
      { id: leafId, threadId, parentId: toolMessageId, role: ChatMessageRole.ASSISTANT },
    ]);

    await injectPendingWakeUpResults({
      messages: [],
      payloads: [{
        toolMessageId,
        authorId: owner.id,
        originalSequenceId: null,
        originalToolCall: toolCall,
        wakeUpResult: { ok: true },
        wakeUpStatus: "completed",
        resolvedModel: model,
        resolvedSkill: "default",
        leafMessageId: toolMessageId,
        favoriteId: undefined,
      }],
      ctx,
      toolExecutionContext,
      threadId,
      modelConfig: getChatModelById(model),
      user: owner,
      logger,
    });

    const [deferred] = await db.select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.parentId, leafId));
    expect(deferred).toBeDefined();
    expect(ctx.currentParentId).toBe(deferred?.id);
    expect(ctx.dbWriter.runMessages.get(deferred?.id ?? "")).toEqual({
      kind: "deferred-tool",
      parentId: leafId,
      landed: true,
    });
  } finally {
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  }
});

it("answers a finished background image with a turn of its own, whatever ended the turn before", async () => {
  const threadId = crypto.randomUUID();
  const toolMessageId = crypto.randomUUID();
  const toolCall: ToolCall = {
    toolCallId: "background-image",
    toolName: "generate_image",
    args: {},
    status: "completed",
  };
  const create = spyOn(AiStreamRepository, "createAiStream").mockResolvedValue(
    fail({
      message: t("errors.streamError"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    }),
  );
  try {
    await db.insert(chatThreads).values({
      id: threadId,
      title: "Wake-up fixture",
      userId: owner.id,
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    await db.insert(chatMessages).values({
      id: toolMessageId,
      threadId,
      authorId: owner.id,
      role: ChatMessageRole.TOOL,
      metadata: { toolCall },
    });

    await handleWakeUpRevivalBatch({
      payloads: [
        {
          toolMessageId,
          authorId: owner.id,
          originalSequenceId: null,
          originalToolCall: toolCall,
          wakeUpResult: { imageUrl: "/image.png" },
          wakeUpStatus: "completed",
          resolvedModel: ChatModelId.UNCENSORED_LM_V1_2,
          resolvedSkill: "default",
          leafMessageId: undefined,
          favoriteId: undefined,
        },
      ],
      threadId,
      rootFolderId: DefaultFolderId.PRIVATE,
      subAgentDepth: 0,
      user: owner,
      locale: defaultLocale,
      logger,
      aiStreamT: t,
    });

    const [deferred] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.parentId, toolMessageId));
    expect(create).toHaveBeenCalledTimes(1);
    const revival = create.mock.calls[0]?.[0];
    expect(revival?.explicitParentMessageId).toBe(deferred?.id);
    expect(revival?.parentAbortSignal).toBeUndefined();
  } finally {
    create.mockRestore();
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  }
});
