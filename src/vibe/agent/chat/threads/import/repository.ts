/**
 * Chat History Import Repository
 * Turns a ChatGPT or Claude conversations.json into private threads the
 * caller owns, inside one "Imported from <source>" folder.
 *
 * Free: no credits, no AI calls, no embeddings. Ids are deterministic per
 * user + conversation, so a re-import skips what already exists.
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { markHttpRefusalReported } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatFolders, chatMessages, chatThreads } from "../../db";
import {
  ChatMessageRole,
  ThreadStatus,
  ThreadStreamingState,
} from "../../enum";
import { createFolderContentsEmitter } from "../../folder-contents/[rootFolderId]/emitter";
import { getStorageAdapter } from "../../storage";
import { scopedTranslation as uploadTranslation } from "../../uploads/i18n";
import { ChatUploadsRepository } from "../../uploads/repository";
import {
  CHAT_IMPORT_MAX_CONVERSATIONS,
  CHAT_IMPORT_MAX_MIB,
} from "./constants";
import type {
  ChatImportPostRequestOutput,
  ChatImportPostResponseOutput,
} from "./definition";
import { ChatImportSource } from "./enum";
import type { ChatImportT } from "./i18n";
import type { ChatImportSourceValue, ParsedConversation } from "./parser";
import { stableImportUuid } from "./parser";
import { readImportWorker } from "./read-worker";
import {
  ATTACHMENT_NAME_PLACEHOLDER,
  type ImportWorkerInput,
} from "./worker-protocol";

/** One import at a time per user (a big file takes a while). */
const inFlight = new Set<string>();

/** Message rows per INSERT statement. */
const MESSAGE_INSERT_CHUNK = 100;
const MESSAGE_INSERT_CHUNK_BYTES = 512 * 1024;

/** Display name of the source app (brand names, same in every locale). */
const SOURCE_NAMES: Record<ChatImportSourceValue, string> = {
  [ChatImportSource.CHATGPT]: "ChatGPT",
  [ChatImportSource.CLAUDE]: "Claude",
};

interface ImportFolder {
  id: string;
  created: boolean;
  row: typeof chatFolders.$inferSelect;
}

interface ImportedThreadItem {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

export class ChatImportRepository {
  static async importChats(
    data: ChatImportPostRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: ChatImportT,
  ): Promise<ResponseType<ChatImportPostResponseOutput>> {
    if (user.isPublic) {
      return fail({
        message: t("post.errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const userId = user.id;

    if (inFlight.has(userId)) {
      return fail({
        message: t("post.errors.conflict.description"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    inFlight.add(userId);
    try {
      const labels = {
        image: t("post.placeholders.image"),
        attachmentTemplate: t("post.placeholders.attachment", {
          name: ATTACHMENT_NAME_PLACEHOLDER,
        }),
        attachmentUnnamed: t("post.placeholders.attachmentUnnamed"),
        truncated: t("post.placeholders.truncated"),
      };
      if (data.uploadToken && data.parts && !data.conversations) {
        const { t: uploadT } = uploadTranslation.scopedT(locale);
        return await ChatUploadsRepository.consumeImport(
          { uploadToken: data.uploadToken, parts: data.parts },
          user,
          logger,
          uploadT,
          async (metadata) => {
            const archive = await getStorageAdapter().readFileBytes(
              metadata.id,
              metadata.threadId,
            );
            if (!archive || archive.bytes.byteLength !== metadata.size) {
              logger.error("Chat import could not read its uploaded archive", {
                expectedBytes: metadata.size,
              });
              return ChatImportRepository.failed(t);
            }
            return await ChatImportRepository.persistWorker(
              { bytes: archive.bytes, labels },
              user,
              locale,
              logger,
              t,
              userId,
            );
          },
        );
      }
      if (data.conversations && !data.uploadToken && !data.parts) {
        return await ChatImportRepository.persistWorker(
          { text: data.conversations, labels },
          user,
          locale,
          logger,
          t,
          userId,
        );
      }
      return fail({
        message: t("post.conversations.validation.required"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    } catch (error) {
      logger.error("Chat import failed", parseError(error));
      return ChatImportRepository.failed(t);
    } finally {
      inFlight.delete(userId);
    }
  }

  private static failed(t: ChatImportT): ErrorResponseType {
    return fail({
      message: t("post.errors.server.description"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  private static async persistWorker(
    input: ImportWorkerInput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ChatImportT,
    userId: string,
  ): Promise<ResponseType<ChatImportPostResponseOutput>> {
    let source: ChatImportSourceValue | undefined;
    let folder: ImportFolder | null = null;
    let conversation: ParsedConversation | null = null;
    let imported = 0;
    let messages = 0;
    let duplicates = 0;
    let remaining = 0;
    let completed = false;
    const createdItems: ImportedThreadItem[] = [];
    const failedChatNames: string[] = [];
    for await (const event of readImportWorker(input)) {
      switch (event.type) {
        case "invalid-file": {
          const { failure } = event;
          const refusal = fail({
            message:
              failure.reason === "tooLarge"
                ? t("post.errors.tooLarge", { limit: CHAT_IMPORT_MAX_MIB })
                : t(`post.errors.${failure.reason}`),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
          if ("shape" in failure) {
            if (failure.shape.looksLikeExport) {
              logger.warn("Chat import could not read a conversation export", {
                itemCount: failure.shape.itemCount,
              });
            } else {
              logger.info(OperationalOutcome.CHAT_IMPORT_NOTHING_FOUND, {
                itemCount: failure.shape.itemCount,
              });
            }
            markHttpRefusalReported(refusal);
          }
          return refusal;
        }
        case "worker-failed":
          logger.error("Chat import parsing worker stopped");
          return ChatImportRepository.failed(t);
        case "ready":
          source = event.source;
          for (const { title, position } of event.skipped) {
            failedChatNames.push(
              title || t("post.result.unnamed", { position }),
            );
          }
          folder = await ChatImportRepository.ensureFolder({
            userId,
            source,
            name: t("post.folderName", { source: SOURCE_NAMES[source] }),
          });
          if (!folder) {
            logger.error("Chat import: folder missing after insert conflict", {
              source,
            });
            return ChatImportRepository.failed(t);
          }
          // Announce the folder before any threads are committed inside it.
          ChatImportRepository.emitSidebarUpdates({
            user,
            logger,
            folder,
            items: [],
          });
          folder.created = false;
          break;
        case "conversation":
          conversation = { ...event.details, messages: [] };
          break;
        case "messages":
          conversation?.messages.push(...event.messages);
          break;
        case "conversation-end": {
          if (!conversation || !source || !folder) {
            logger.error(
              "Chat import received a conversation without its worker header",
            );
            return ChatImportRepository.failed(t);
          }
          const id = stableImportUuid(userId, source, conversation.sourceId);
          if (imported >= CHAT_IMPORT_MAX_CONVERSATIONS) {
            const exists = await db.$count(chatThreads, eq(chatThreads.id, id));
            if (exists) {
              duplicates++;
            } else {
              remaining++;
            }
            conversation = null;
            break;
          }
          const result = await ChatImportRepository.insertConversation({
            threadId: id,
            conversation,
            folderId: folder.id,
            userId,
            untitled: t("post.untitled"),
          }).catch((error: Error) => {
            logger.error("Chat import: conversation insert failed", {
              errorType: error.name,
              threadId: id,
            });
            return null;
          });
          if (!result) {
            failedChatNames.push(conversation.title || t("post.untitled"));
          } else if (result.inserted) {
            imported++;
            messages += conversation.messages.length;
            createdItems.push({
              id,
              title: result.title,
              createdAt: conversation.createdAt,
              updatedAt: conversation.updatedAt,
            });
          } else {
            duplicates++;
          }
          conversation = null;
          break;
        }
        case "done":
          completed = true;
          break;
      }
    }
    if (!source || !folder || !completed) {
      logger.error("Chat import worker ended before completing the import");
      return ChatImportRepository.failed(t);
    }
    ChatImportRepository.emitSidebarUpdates({
      user,
      logger,
      folder,
      items: createdItems,
    });
    logger.info("Chat history imported", {
      source,
      imported,
      duplicates,
      messages,
      failed: failedChatNames.length,
      remaining,
    });
    return success({
      source,
      imported,
      duplicates,
      messages,
      failed: failedChatNames.length,
      failedChatNames: failedChatNames.join("\n"),
      remaining,
      folderId: folder.id,
      folderUrl: `/${locale}/threads/${DefaultFolderId.PRIVATE}/${folder.id}`,
    });
  }

  private static async ensureFolder(params: {
    userId: string;
    source: ChatImportSourceValue;
    name: string;
  }): Promise<ImportFolder | null> {
    const id = stableImportUuid(params.userId, params.source, "folder");
    const [inserted] = await db
      .insert(chatFolders)
      .values({
        id,
        userId: params.userId,
        rootFolderId: DefaultFolderId.PRIVATE,
        name: params.name,
        icon: "upload",
        parentId: null,
        expanded: true,
        sortOrder: 0,
      })
      .onConflictDoNothing({ target: chatFolders.id })
      .returning();
    if (inserted) {
      return { id, created: true, row: inserted };
    }
    const [row] = await db
      .select()
      .from(chatFolders)
      .where(and(eq(chatFolders.id, id), eq(chatFolders.userId, params.userId)))
      .limit(1);
    // The user id is part of the hash, so the row is this user's folder.
    return row ? { id, created: false, row } : null;
  }

  /** One thread + its message chain, atomically. */
  private static async insertConversation(params: {
    threadId: string;
    conversation: ParsedConversation;
    folderId: string;
    userId: string;
    untitled: string;
  }): Promise<{ inserted: boolean; title: string }> {
    const { threadId, conversation, userId } = params;
    const title = conversation.title || params.untitled;

    return await db.transaction(async (tx) => {
      const [thread] = await tx
        .insert(chatThreads)
        .values({
          id: threadId,
          userId,
          title,
          rootFolderId: DefaultFolderId.PRIVATE,
          folderId: params.folderId,
          status: ThreadStatus.ACTIVE,
          createdAt: conversation.createdAt,
          updatedAt: conversation.updatedAt,
        })
        .onConflictDoNothing({ target: chatThreads.id })
        .returning({ id: chatThreads.id });
      if (!thread) {
        return { inserted: false, title };
      }

      // Linear parent chain, original timestamps. Assistant rows carry no
      // model id: we did not run these answers.
      let parentId: string | null = null;
      let rows: Array<typeof chatMessages.$inferInsert> = [];
      let rowBytes = 0;
      for (const message of conversation.messages) {
        const messageBytes = Buffer.byteLength(message.content, "utf8");
        if (
          rows.length >= MESSAGE_INSERT_CHUNK ||
          (rows.length > 0 &&
            rowBytes + messageBytes > MESSAGE_INSERT_CHUNK_BYTES)
        ) {
          await tx.insert(chatMessages).values(rows);
          rows = [];
          rowBytes = 0;
        }
        const id = randomUUID();
        const isAssistant = message.role === "assistant";
        rows.push({
          id,
          threadId,
          role: isAssistant ? ChatMessageRole.ASSISTANT : ChatMessageRole.USER,
          content: message.content,
          parentId,
          authorId: isAssistant ? null : userId,
          isAI: isAssistant,
          model: null,
          createdAt: message.createdAt,
          updatedAt: message.createdAt,
        });
        parentId = id;
        rowBytes += messageBytes;
      }
      if (rows.length > 0) {
        await tx.insert(chatMessages).values(rows);
      }
      return { inserted: true, title };
    });
  }

  /** Live sidebar update for open tabs: the folder (when new) and its threads. */
  private static emitSidebarUpdates(params: {
    user: JwtPayloadType;
    logger: EndpointLogger;
    folder: ImportFolder;
    items: ImportedThreadItem[];
  }): void {
    const { user, logger, folder } = params;
    const row = folder.row;
    if (folder.created) {
      createFolderContentsEmitter(logger, user, DefaultFolderId.PRIVATE, {
        subFolderId: null,
      })("folder-created", {
        responseData: {
          items: [
            {
              id: row.id,
              type: "folder" as const,
              name: row.name,
              icon: row.icon,
              color: row.color,
              parentId: row.parentId,
              sortOrder: row.sortOrder,
              rootFolderId: row.rootFolderId,
              createdAt: row.createdAt,
              updatedAt: row.updatedAt,
              expanded: row.expanded,
              pinned: row.pinned,
              // The caller's own private folder: full control.
              canManage: true,
              canCreateThread: true,
              canModerate: true,
              canDelete: true,
              canManagePermissions: true,
              rolesView: row.rolesView ?? [],
              rolesManage: row.rolesManage ?? [],
              rolesCreateThread: row.rolesCreateThread ?? [],
              rolesPost: row.rolesPost ?? [],
              rolesModerate: row.rolesModerate ?? [],
              rolesAdmin: row.rolesAdmin ?? [],
            },
          ],
        },
      });
    }
    if (params.items.length === 0) {
      return;
    }
    createFolderContentsEmitter(logger, user, DefaultFolderId.PRIVATE, {
      subFolderId: folder.id,
    })("thread-created", {
      responseData: {
        items: params.items.map((item) => ({
          id: item.id,
          type: "thread" as const,
          title: item.title,
          rootFolderId: DefaultFolderId.PRIVATE,
          folderId: folder.id,
          status: ThreadStatus.ACTIVE,
          streamingState: ThreadStreamingState.IDLE,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        })),
      },
    });
  }
}
