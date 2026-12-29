/** A picture or sound made outside a turn, saved as question and answer. */

import "server-only";

import { desc, eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ChatModelId } from "../../../../../ai-stream/models";
import { chatMessages, chatThreads } from "../../../../db";
import { ChatMessageRole, ThreadStatusDB } from "../../../../enum";
import { scopedTranslation as chatScopedTranslation } from "../../../../i18n";
import { publishMediaChangeByThread } from "../../../media/list-invalidation";
import { ThreadsRepository } from "../../../repository";

/**
 * Persist a user prompt + assistant generatedMedia response to the thread.
 * Called by image-generation and music-generation repositories when threadId is provided.
 * Returns the IDs of both created messages.
 */
export async function createGeneratedMediaMessage(params: {
  threadId: string;
  userMessageId: string;
  assistantMessageId: string;
  prompt: string;
  model: ChatModelId;
  skill: string;
  generatedMedia: {
    type: "image" | "audio";
    url: string;
    creditCost: number;
  };
  userId: string | undefined;
  leadId?: string | null;
  rootFolderId: DefaultFolderId;
  subFolderId?: string | null;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<
  ResponseType<{ userMessageId: string; assistantMessageId: string }>
> {
  try {
    const now = new Date();

    // Ensure thread exists - for Mode A (image/audio) the client pre-creates the
    // thread optimistically but the DB row may not exist yet when we get here.
    const [existingThread] = await db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(eq(chatThreads.id, params.threadId))
      .limit(1);

    if (!existingThread) {
      const placement = await ThreadsRepository.validatePublicPlacement(
        params.rootFolderId,
        params.subFolderId,
        params.locale,
      );
      if (!placement.success) {
        return placement;
      }
      await db.insert(chatThreads).values({
        id: params.threadId,
        title: chatScopedTranslation.scopedT(params.locale).t("common.newChat"),
        rootFolderId: params.rootFolderId ?? DefaultFolderId.PRIVATE,
        folderId: params.subFolderId ?? null,
        userId: params.userId ?? null,
        leadId: params.leadId ?? null,
        status: ThreadStatusDB[0],
        createdAt: now,
        updatedAt: now,
      });
      params.logger.debug("Auto-created thread for generated media", {
        threadId: params.threadId,
      });
    }

    // Find the current leaf message (latest in thread) to use as parent
    const [lastMessage] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.threadId, params.threadId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(1);

    const parentId = lastMessage?.id ?? null;

    // Insert user message (the prompt)
    await db.insert(chatMessages).values({
      id: params.userMessageId,
      threadId: params.threadId,
      role: ChatMessageRole.USER,
      content: params.prompt,
      parentId,
      authorId: params.userId ?? null,
      isAI: false,
      createdAt: now,
    });

    // Insert assistant message (the generated media)
    await db.insert(chatMessages).values({
      id: params.assistantMessageId,
      threadId: params.threadId,
      role: ChatMessageRole.ASSISTANT,
      content: null,
      parentId: params.userMessageId,
      authorId: null,
      isAI: true,
      model: params.model,
      skill: params.skill,
      metadata: {
        generatedMedia: {
          type: params.generatedMedia.type,
          url: params.generatedMedia.url,
          prompt: params.prompt,
          modelId: params.model,
          creditCost: params.generatedMedia.creditCost,
          status: "complete" as const,
        },
      },
      createdAt: new Date(now.getTime() + 1), // 1ms after user message
    });

    // Update thread's updatedAt
    await db
      .update(chatThreads)
      .set({ updatedAt: now })
      .where(eq(chatThreads.id, params.threadId));

    await publishMediaChangeByThread(params.threadId, params.logger);
    params.logger.debug("Created generated media messages", {
      userMessageId: params.userMessageId,
      assistantMessageId: params.assistantMessageId,
      threadId: params.threadId,
      type: params.generatedMedia.type,
    });

    return success({
      userMessageId: params.userMessageId,
      assistantMessageId: params.assistantMessageId,
    });
  } catch (error) {
    params.logger.error(
      "Failed to persist generated media message",
      parseError(error),
    );
    // Non-fatal - return success anyway since generation succeeded
    return success({
      userMessageId: params.userMessageId,
      assistantMessageId: params.assistantMessageId,
    });
  }
}
