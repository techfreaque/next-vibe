/** One page of a thread, as the viewer may see it. */

import "server-only";

import { and, asc, desc, eq, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  foreignScriptRejectionOutcome,
  presentedLeadDiagnosticTag,
} from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  PAGE_BUILD_HEADER_NAME,
  readPageBuildId,
} from "next-vibe/logger/page-build-header";
import { userAgentFamily } from "next-vibe/logger/request-diagnostics";
import {
  httpCallerForLogger,
  markHttpRefusalReported,
  reportRefusal,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import {
  isAgentPlatform,
  isCliPlatform,
  Platform,
} from "next-vibe/platforms/platforms";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { CronTaskStatus } from "next-vibe/tasks/enum";

import { normalizeWaitingExecuteToolCall } from "../../../../../ai-stream/repository/tools/execute-tool-args";
import { SkillsRepository } from "../../../../../skills/repository";
import {
  CHAT_MESSAGE_COLUMNS,
  chatMessages,
  chatThreads,
} from "../../../../db";
import { ThreadStreamingState } from "../../../../enum";
import { readStoredToolCall } from "../../../../message-schema";
import {
  getPublicMessageModerationRole,
  isOtherAccountsPrivateThread,
} from "../../../../permissions/permissions";
import { requirePublicFolderConsent } from "../../../../permissions/public-access";
import { scopedTranslation as threadTranslation } from "../../i18n";
import { hidesThread, threadReadAccess } from "../../read-access";
import { withAttachmentRemovalText } from "../attachment-moderation";
import { withCompactVerdicts } from "../compact-verdicts";
import type { MessageListResponseOutput } from "../definition";
import type { MessagesT } from "../i18n";
import { messagePageBoundary } from "../page-cursor";
import {
  markOlderHistory,
  type MessagePageRequest,
  messagePageSize,
} from "../pagination";
import { splitReasoning } from "../reasoning-content";
import {
  isOwnDeletedPrivateThread,
  lookupThreadDeletion,
  threadGoneFlag,
} from "../thread-deletion";
import { toolCallForReaders } from "../tool-calls-for-readers";
import { redactMessageForViewer } from "../usage-visibility";

/**
 * List a chronological page of messages in a thread
 */
export async function listMessages(
  data: MessagePageRequest & {
    threadId: string;
    rootFolderId?: DefaultFolderId;
  },
  user: JwtPayloadType,
  t: MessagesT,
  logger: EndpointLogger,
  locale: CountryLanguage,
  caller?: { platform: Platform; request?: Pick<Request, "headers"> },
): Promise<ResponseType<MessageListResponseOutput>> {
  try {
    // A model's tool call (execute-tool -> thread-messages) gets this refusal
    // back as its tool result and carries on (prod 12-08 02:01: a guest model
    // asked for an incognito thread's history, which only the browser holds).
    // Browser and API callers stay warnings: for them it is a client bug.
    const refusalLog =
      caller?.platform === Platform.AI
        ? (reason: string, metadata: Record<string, LoggerMetadata>): void =>
            logger.info(OperationalOutcome.MODEL_THREAD_READ_REFUSED, {
              reason,
              ...metadata,
            })
        : (reason: string, metadata: Record<string, LoggerMetadata>): void =>
            logger.warn(reason, metadata);
    if (data.rootFolderId === DefaultFolderId.INCOGNITO) {
      const headers = caller?.request?.headers;
      const httpCaller = httpCallerForLogger(logger);
      const presentedLeadTag = presentedLeadDiagnosticTag(httpCaller);
      // The warning flags our own client asking the server for incognito
      // history. A caller that is provably not our client (a Chrome user
      // agent with no fetch metadata and no page build header, curl) got
      // the same 403 and is counted like other chat denials (prod
      // G_VwTHDTiccVIsmw 2026-12-19 06:19: a bearer guest GET with no
      // Origin, Referer, Sec-Fetch-* or build header).
      const scriptedOutcome = foreignScriptRejectionOutcome(httpCaller);
      (scriptedOutcome === null
        ? refusalLog
        : (reason: string, metadata: Record<string, LoggerMetadata>): void =>
            logger.info(scriptedOutcome, { reason, ...metadata }))(
        "[Chat] Incognito message list reached the server route",
        {
          operation: "list-messages",
          actor: user.isPublic ? "guest" : "authenticated",
          refusalDetail: {
            platform: caller?.platform ?? null,
            hasHttpRequest: headers !== undefined,
            reportedPageBuildId: readPageBuildId(
              headers?.get(PAGE_BUILD_HEADER_NAME) ?? null,
            ),
            userAgentFamily: userAgentFamily(
              headers?.get("user-agent") ?? null,
            ),
            ...(presentedLeadTag && { presentedLeadTag }),
          },
        },
      );
      return withRouteFailureSource(
        fail({
          message: t("get.errors.forbidden.incognitoNotAllowed"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "chat-incognito-message-list",
        { source: "request-folder" },
      );
    }

    logger.debug("Listing messages", {
      threadId: data.threadId,
      userId: user.id,
      isPublic: user.isPublic,
    });

    // Get thread (without user filter to allow public access)
    const [thread] = await db
      .select()
      .from(chatThreads)
      .where(eq(chatThreads.id, data.threadId))
      .limit(1);

    if (!thread) {
      // The thread delete transaction records this tombstone. A failed
      // diagnostic lookup still returns the original 404.
      const deletionEvidence = await lookupThreadDeletion(data.threadId);
      const ownDeleted = isOwnDeletedPrivateThread(
        deletionEvidence,
        user,
        data.rootFolderId,
      );
      const refusalDetail = {
        requestedRootFolder: data.rootFolderId ?? null,
        threadId: data.threadId,
        platform: caller?.platform ?? null,
        reportedPageBuildId: readPageBuildId(
          caller?.request?.headers.get(PAGE_BUILD_HEADER_NAME) ?? null,
        ),
        // Who asks for a thread that never existed here (no tombstone): a
        // browser, a CLI/relay caller or a model.
        hasHttpRequest: caller?.request !== undefined,
        userAgentFamily: userAgentFamily(
          caller?.request?.headers.get("user-agent") ?? null,
        ),
        fetchSite:
          httpCallerForLogger(logger)?.requestContext?.fetchSite ?? null,
        // An address opened in a tab is a document, a call by a page or an
        // extension is not (prod K4LG7XX232rUITQz 2026-12-31: site "none").
        fetchMode:
          httpCallerForLogger(logger)?.requestContext?.fetchMode ?? null,
        fetchDestination:
          httpCallerForLogger(logger)?.requestContext?.fetchDestination ?? null,
        ...deletionEvidence,
      };
      const failure = withRouteFailureSource(
        fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
          gone: threadGoneFlag(deletionEvidence),
        }),
        "handler-result",
        "chat-list-thread-missing",
        { ...deletionEvidence },
      );
      if (ownDeleted) {
        return reportRefusal(
          logger,
          "info",
          OperationalOutcome.OWN_DELETED_THREAD_REQUESTED,
          { operation: "list-messages", refusalDetail },
          failure,
        );
      }
      const request = caller?.request;
      const referrer = URL.parse(request?.headers.get("referer") ?? "");
      const sameOrigin =
        referrer !== null &&
        referrer.origin === URL.parse(coreEnv.NEXT_PUBLIC_APP_URL)?.origin;
      const referringThread = sameOrigin
        ? referrer.pathname.match(
            /^\/(?:[a-z]{2}-(?:[A-Z]{2}|GLOBAL)\/)?threads\/[^/]+\/([0-9a-f-]{36})\/?$/i,
          )?.[1]
        : undefined;
      // Foreign scripts probing nonexistent thread ids (prod
      // K4LG7XX232rUITQz 2026-12-23: script UA, no referer, no page build
      // header) are counted under their script outcome; our clients and
      // API-key callers keep the warning.
      const scriptedOutcome = foreignScriptRejectionOutcome(
        httpCallerForLogger(logger),
      );
      const missing = "[Chat] Thread missing for message request";
      const countedAs =
        scriptedOutcome ??
        (caller?.platform === Platform.AI
          ? OperationalOutcome.MODEL_THREAD_READ_REFUSED
          : // Browsers send "none" only for an address the person or an
            // extension opened, never for a call of a page.
            refusalDetail.fetchSite === "none" &&
              !request?.headers.has("referer")
            ? OperationalOutcome.UNKNOWN_THREAD_ADDRESS_OPENED
            : null);
      return reportRefusal(
        logger,
        countedAs === null ? "warn" : "info",
        countedAs ?? missing,
        {
          ...(countedAs !== null && { reason: missing }),
          operation: "list-messages",
          actor: user.isPublic ? "guest" : "authenticated",
          refusalDetail: {
            ...refusalDetail,
            refererThreadMatch: referringThread
              ? referringThread.toLowerCase() === data.threadId.toLowerCase()
              : null,
            refererPresent: request?.headers.has("referer") ?? false,
          },
        },
        failure,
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

    // Reject incognito threads - they should never be accessed on server
    if (thread.rootFolderId === DefaultFolderId.INCOGNITO) {
      return withRouteFailureSource(
        fail({
          message: t("get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "chat-incognito-message-list",
        { source: "stored-folder" },
      );
    }

    const access = await threadReadAccess(
      thread,
      user,
      logger,
      locale,
      "list-messages",
    );
    if (!access) {
      const failure = withRouteFailureSource(
        hidesThread(thread, user)
          ? fail({
              message: t("get.errors.notFound.title"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            })
          : fail({
              message: threadTranslation
                .scopedT(locale)
                .t("get.errors.forbidden.accessRecovery"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            }),
        "handler-result",
        "chat-thread-read-access",
        { rootFolder: thread.rootFolderId, hasOwner: thread.userId !== null },
      );
      if (isOtherAccountsPrivateThread(user, thread)) {
        // threadReadAccess already recorded PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED
        // at info; mark reported so the HTTP wrapper does not emit a duplicate
        // 403 warning (prod mb0GDk-wd3MfnW9w).
        markHttpRefusalReported(failure);
      }
      return failure;
    }

    const limit = messagePageSize(data.limit);
    const order = data.after ? asc : desc;
    const rows = await db
      .select(CHAT_MESSAGE_COLUMNS)
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, data.threadId),
          messagePageBoundary(data.threadId, data.before, "before"),
          messagePageBoundary(data.threadId, data.after, "after"),
        ),
      )
      .orderBy(order(chatMessages.createdAt), order(chatMessages.id))
      .limit(limit + 1);
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const rawMessages = data.after ? page : page.toReversed();
    const nextBefore =
      !data.after && hasMore ? (rawMessages[0]?.id ?? null) : null;
    const nextAfter =
      data.after && hasMore ? (rawMessages.at(-1)?.id ?? null) : null;

    // Every message view resolves `skill` with a skill-get to show its name.
    // Old rows can point at skills that were removed since (March forum
    // bots: gaming-bot, politics-bot, ...) or at another user's private
    // skill, which 404s once per message. Drop references this viewer can't
    // resolve; the DB row keeps its value.
    const resolvableSkills = await SkillsRepository.filterResolvableSkillIds(
      rawMessages.flatMap((m) => (m.skill ? [m.skill] : [])),
      user,
    );
    // Pages take the stored form apart themselves; models and scripts do not.
    const readsAsText =
      caller &&
      (isAgentPlatform(caller.platform) || isCliPlatform(caller.platform));
    const readable = rawMessages.map((rawMessage) => {
      const message = redactMessageForViewer(
        rawMessage,
        thread,
        user,
        toolCallForReaders,
      );
      const { metadata } = message;
      const skill =
        message.skill && !resolvableSkills.has(message.skill)
          ? null
          : message.skill;
      const storedToolCall = metadata?.toolCall;
      const toolCall = storedToolCall
        ? normalizeWaitingExecuteToolCall(readStoredToolCall(storedToolCall))
        : undefined;
      const stored = readsAsText
        ? withAttachmentRemovalText(message.content, metadata, locale)
        : message.content;
      const split =
        readsAsText && stored?.includes("<think>")
          ? splitReasoning(stored)
          : null;
      const content = split ? split.answer || null : stored;
      if (
        content === message.content &&
        skill === message.skill &&
        toolCall === storedToolCall
      ) {
        return message;
      }
      return {
        ...message,
        content,
        ...(split?.reasoning && { reasoning: split.reasoning }),
        skill,
        metadata:
          toolCall !== storedToolCall ? { ...metadata, toolCall } : metadata,
      };
    });

    const messages = readsAsText
      ? readable
      : await withCompactVerdicts(readable, { locale, user, logger });

    // Get pending/running background tasks for this thread.
    // Revival context lives in the parked resume-stream task's taskInput (not typed columns).
    // Their names are the owner's, so a reader by share link gets none.
    const rawBackgroundTasks =
      access === "link"
        ? []
        : await db
            .select({
              id: cronTasks.id,
              displayName: cronTasks.displayName,
              taskInput: cronTasks.taskInput,
            })
            .from(cronTasks)
            .where(
              sql`${cronTasks.taskInput}->>'threadId' = ${data.threadId}
          AND ${cronTasks.lastExecutionStatus} IN (${CronTaskStatus.PENDING}, ${CronTaskStatus.RUNNING}, ${CronTaskStatus.SCHEDULED})`,
            );

    const backgroundTasks = rawBackgroundTasks.map((task) => {
      const toolMsgId =
        task.taskInput &&
        typeof task.taskInput === "object" &&
        "wakeUpToolMessageId" in task.taskInput
          ? ((task.taskInput as { wakeUpToolMessageId?: string })
              .wakeUpToolMessageId ?? null)
          : null;
      return {
        id: task.id,
        displayName: task.displayName,
        toolCallId: toolMsgId,
      };
    });

    logger.debug("Messages retrieved", {
      threadId: data.threadId,
      count: messages.length,
      backgroundTaskCount: backgroundTasks.length,
    });

    // Return messages directly - let type system handle transformations
    // Use the DB streamingState so clients reconnecting mid-stream see the real state
    // instead of always "idle" (which hides active sub-agent streams after page refresh).
    const dbStreamingState = thread.streamingState;
    // Only expose "idle" or "streaming" from the GET endpoint.
    // "aborting" is a transient server-side state that maps to "streaming" for the client.
    // "waiting" stays as-is since it means a background task is in flight.
    const effectiveStreamingState =
      dbStreamingState === ThreadStreamingState.ABORTING
        ? ThreadStreamingState.STREAMING
        : dbStreamingState;

    return success({
      canModerateMessages: !!(await getPublicMessageModerationRole(
        user,
        thread,
        logger,
        locale,
      )),
      streamingState: effectiveStreamingState,
      streamingRunId: thread.streamingRunId,
      messages: markOlderHistory(
        messages,
        !data.before && !data.after && hasMore,
      ),
      backgroundTasks,
      nextBefore,
      nextAfter,
    });
  } catch (error) {
    logger.error("Error listing messages", parseError(error));
    return fail({
      message: t("get.errors.server.detail", {
        error: parseError(error).message,
      }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
