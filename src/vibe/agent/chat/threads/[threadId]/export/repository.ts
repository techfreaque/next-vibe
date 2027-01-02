/**
 * Thread Export Repository (server)
 * Builds the export of a stored thread for a caller who may view it.
 * Also used by the contact form to attach a thread to a support request.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { linkLongExport } from "next-vibe/core/route/export-link";
import {
  encodeJsonExport,
  exportSection,
  streamExport,
} from "next-vibe/core/route/export-stream";
import {
  createStreamingResponse,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  type StreamingResponse,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, type Platform } from "next-vibe/platforms/platforms";

import { TOOL_RESULT_MAX_CHARS } from "../../../../ai-stream/repository/context/tool-result-bound";
import { CHAT_MESSAGE_COLUMNS, chatMessages, chatThreads } from "../../../db";
import { isForeignOwnerOnlyResource } from "../../../permissions/permissions";
import { requirePublicFolderConsent } from "../../../permissions/public-access";
import { toolCallForReaders } from "../messages/tool-calls-for-readers";
import { redactMessageForViewer } from "../messages/usage-visibility";
import { hidesThread, threadReadAccess } from "../read-access";
import type {
  ThreadExportRequestOutput,
  ThreadExportResponseOutput,
} from "./definition";
import {
  buildThreadExportResponse,
  threadExportMarkdownLabels,
  threadExportPath,
} from "./export-response";
import {
  buildThreadExport,
  buildThreadExportHeader,
  buildThreadExportMessage,
  type ThreadExportDocument,
  threadExportFileBaseName,
  type ThreadExportHeader,
  threadExportMarkdownHeader,
  type ThreadExportMarkdownLabels,
  threadExportMarkdownMessage,
  type ThreadExportMessage,
} from "./format";
import { scopedTranslation } from "./i18n";

export class ThreadExportRepository {
  /**
   * Export document of a stored thread. Fails with NOT_FOUND / FORBIDDEN
   * exactly like reading the thread would.
   */
  static async buildExportDocument(params: {
    threadId: string;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    maxFieldChars?: number;
    forSupport?: boolean;
  }): Promise<ResponseType<ThreadExportDocument>> {
    const { threadId, user, locale, logger, maxFieldChars } = params;
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const found = await ThreadExportRepository.findThread(params);
      if (!found.success) {
        return found;
      }
      const thread = found.data;
      const messages = await db
        .select(CHAT_MESSAGE_COLUMNS)
        .from(chatMessages)
        .where(eq(chatMessages.threadId, threadId))
        .orderBy(chatMessages.createdAt);

      logger.debug("Thread export built", {
        threadId,
        messageCount: messages.length,
      });

      return success(
        buildThreadExport(
          thread,
          messages.map((message) =>
            redactMessageForViewer(message, thread, user, toolCallForReaders),
          ),
          {
            maxFieldChars,
          },
        ),
      );
    } catch (error) {
      logger.error("Thread export failed", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async findThread(params: {
    threadId: string;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    forSupport?: boolean;
  }): Promise<ResponseType<typeof chatThreads.$inferSelect>> {
    const { threadId, user, locale, logger } = params;
    const { t } = scopedTranslation.scopedT(locale);
    const [thread] = await db
      .select()
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId))
      .limit(1);
    if (!thread || thread.rootFolderId === DefaultFolderId.INCOGNITO) {
      return withRouteFailureSource(
        fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        thread
          ? "thread-export-incognito-not-stored"
          : "thread-export-thread-not-found",
      );
    }

    const publicAccess = await requirePublicFolderConsent(
      thread.rootFolderId,
      user,
      logger,
      locale,
      thread.userId,
    );
    if (!publicAccess.success) {
      return publicAccess;
    }

    // Staff access to private chats does not let a staff member share them on the owner's behalf.
    if (
      params.forSupport &&
      ((thread.rootFolderId === DefaultFolderId.PRIVATE &&
        (thread.userId !== null
          ? user.isPublic || thread.userId !== user.id
          : thread.leadId !== user.leadId)) ||
        isForeignOwnerOnlyResource(user, thread))
    ) {
      return fail({
        message: t("get.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    const access = await threadReadAccess(thread, user, logger, locale);
    // A reader by share link keeps a copy, but hands nobody the owner's chat.
    if (!access || (params.forSupport && access === "link")) {
      return hidesThread(thread, user)
        ? fail({
            message: t("get.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          })
        : fail({
            message: t("get.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
    }

    return success(thread);
  }

  static async exportResponse(params: {
    threadId: string;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    download: ThreadExportRequestOutput["download"];
    format: ThreadExportRequestOutput["format"];
    platform: Platform;
  }): Promise<ResponseType<ThreadExportResponseOutput> | StreamingResponse> {
    if (!params.download) {
      const exported = await ThreadExportRepository.exportThread(params);
      return exported.success && isAgentPlatform(params.platform)
        ? success(
            linkLongExport(
              exported.data,
              threadExportPath(params.threadId),
              params.locale,
              TOOL_RESULT_MAX_CHARS,
            ),
          )
        : exported;
    }
    const { t } = scopedTranslation.scopedT(params.locale);
    try {
      const found = await ThreadExportRepository.findThread(params);
      if (!found.success) {
        return found;
      }
      const thread = found.data;
      const count = await db.$count(
        chatMessages,
        eq(chatMessages.threadId, thread.id),
      );
      const header = buildThreadExportHeader(thread, count);
      const filename = threadExportFileBaseName(header);
      const readMessages = (): AsyncGenerator<ThreadExportMessage> =>
        ThreadExportRepository.readMessages(thread, params.user);
      const json = params.download === "json";
      const contents = json
        ? encodeJsonExport(header, {
            messages: exportSection(readMessages, async () => count),
          })
        : ThreadExportRepository.writeMarkdown(
            header,
            readMessages(),
            threadExportMarkdownLabels(t),
          );
      const body = streamExport(contents, (error) => {
        params.logger.error("Thread export stream failed", parseError(error));
      });
      return createStreamingResponse(
        new Response(body, {
          headers: {
            "Content-Type": json
              ? "application/json"
              : "text/markdown; charset=utf-8",
            "Content-Disposition": `attachment; filename="${filename}.${json ? "json" : "md"}"`,
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
          },
        }),
      );
    } catch (error) {
      params.logger.error("Thread export failed", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async *readMessages(
    thread: typeof chatThreads.$inferSelect,
    user: JwtPayloadType,
  ): AsyncGenerator<ThreadExportMessage> {
    const pageSize = 100;
    let cursor: { id: string; rawCreatedAt: string } | undefined;
    while (true) {
      const after = cursor
        ? sql`
        (${chatMessages.createdAt}, ${chatMessages.id}) >
        (${cursor.rawCreatedAt}::timestamp, ${cursor.id}::uuid)
      `
        : undefined;
      const messages = await db
        .select({
          ...CHAT_MESSAGE_COLUMNS,
          rawCreatedAt: sql<string>`${chatMessages.createdAt}::text`,
        })
        .from(chatMessages)
        .where(and(eq(chatMessages.threadId, thread.id), after))
        .orderBy(chatMessages.createdAt, chatMessages.id)
        .limit(pageSize);
      for (const { rawCreatedAt, ...message } of messages) {
        cursor = { id: message.id, rawCreatedAt };
        yield buildThreadExportMessage(
          redactMessageForViewer(message, thread, user, toolCallForReaders),
        );
      }
      if (!cursor || messages.length < pageSize) {
        return;
      }
    }
  }

  private static async *writeMarkdown(
    header: ThreadExportHeader,
    messages: AsyncIterable<ThreadExportMessage>,
    labels: ThreadExportMarkdownLabels,
  ): AsyncGenerator<string> {
    let section = threadExportMarkdownHeader(header, labels);
    for await (const message of messages) {
      yield `${section}\n`;
      section = threadExportMarkdownMessage(message, labels);
    }
    yield `${section.trimEnd()}\n`;
  }

  static async exportThread(params: {
    threadId: string;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    format?: ThreadExportRequestOutput["format"];
  }): Promise<ResponseType<ThreadExportResponseOutput>> {
    const { t } = scopedTranslation.scopedT(params.locale);
    const doc = await ThreadExportRepository.buildExportDocument(params);
    if (!doc.success) {
      return doc;
    }
    return success(buildThreadExportResponse(doc.data, t, params.format));
  }
}
