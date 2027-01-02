import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatThreads, chatThreadVotes } from "../../../db";
import { isOtherAccountsPrivateThread } from "../../../permissions/permissions";
import { requirePublicFolderConsent } from "../../../permissions/public-access";
import {
  isOwnDeletedPrivateThread,
  lookupThreadDeletion,
  refererThreadRootFolder,
  threadGoneFlag,
} from "../messages/thread-deletion";
import { threadReadAccess } from "../read-access";
import type { ThreadVote, ThreadVoteDirection } from "./definition";
import type { ThreadVoteT } from "./i18n";

export class ThreadVoteRepository {
  static async accessVote(
    threadId: string,
    user: JwtPayloadType,
    t: ThreadVoteT,
    logger: EndpointLogger,
    locale: CountryLanguage,
    referer: string | null,
    direction?: ThreadVoteDirection,
  ): Promise<ResponseType<ThreadVote>> {
    const makeNotFound = (
      denialCode: string,
      evidence?: Record<string, string | boolean | null>,
    ): ReturnType<typeof fail> =>
      withRouteFailureSource(
        fail({
          message: t("threadVote.notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        denialCode,
        evidence,
      );
    try {
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);
      if (!thread) {
        // Same rule as the message list: a tombstoned thread is gone for
        // good, and its owner's stale tab (the chat header's vote read)
        // asking again is an outcome. The input names no root folder, so
        // the page that asked supplies it.
        const deletionEvidence = await lookupThreadDeletion(threadId);
        const failure = withRouteFailureSource(
          fail({
            message: t("threadVote.notFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
            gone: threadGoneFlag(deletionEvidence),
          }),
          "handler-result",
          "thread-vote-thread-not-found",
          { ...deletionEvidence },
        );
        const refererRootFolder = refererThreadRootFolder(referer, threadId);
        if (
          isOwnDeletedPrivateThread(deletionEvidence, user, refererRootFolder)
        ) {
          logger.info(OperationalOutcome.OWN_DELETED_THREAD_REQUESTED, {
            operation: direction === undefined ? "read-votes" : "vote",
            refusalDetail: {
              requestedRootFolder: refererRootFolder,
              threadId,
              ...deletionEvidence,
            },
          });
          markHttpRefusalReported(failure);
        }
        return failure;
      }
      const consent = await requirePublicFolderConsent(
        thread.rootFolderId,
        user,
        logger,
        locale,
        thread.userId,
      );
      if (!consent.success) {
        return consent;
      }
      if (thread.rootFolderId === DefaultFolderId.INCOGNITO) {
        return withRouteFailureSource(
          fail({
            message: t("post.errors.forbidden.incognitoNotAllowed"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "thread-vote-incognito-forbidden",
        );
      }
      const access = await threadReadAccess(thread, user, logger, locale);
      if (!access || (access === "link" && direction !== undefined)) {
        const failure = makeNotFound("thread-vote-thread-read-access", {
          rootFolder: thread.rootFolderId,
          hasOwner: thread.userId !== null,
        });
        if (isOtherAccountsPrivateThread(user, thread)) {
          logger.info(OperationalOutcome.PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED, {
            operation: direction === undefined ? "read-votes" : "vote",
            rootFolder: thread.rootFolderId,
            actor: user.isPublic ? "guest" : "authenticated",
          });
          markHttpRefusalReported(failure);
        }
        return failure;
      }

      const userId = user.isPublic ? null : user.id;
      const summary = {
        upvotes: sql<number>`count(*) filter (where ${chatThreadVotes.vote} = 'up')::int`,
        downvotes: sql<number>`count(*) filter (where ${chatThreadVotes.vote} = 'down')::int`,
        userVote: sql<
          ThreadVote["userVote"]
        >`coalesce(max(${chatThreadVotes.vote}) filter (where ${chatThreadVotes.userId} = ${userId}), 'none')`,
      };
      const threadScope = eq(chatThreadVotes.threadId, threadId);

      if (direction === undefined) {
        const [status] = await db
          .select(summary)
          .from(chatThreadVotes)
          .where(threadScope);
        return success(status);
      }
      if (!userId) {
        return withRouteFailureSource(
          fail({
            message: t("threadVote.signIn"),
            errorType: ErrorResponseTypes.UNAUTHORIZED,
          }),
          "handler-result",
          "thread-vote-auth-required",
        );
      }

      return await db.transaction(async (tx) => {
        // Serialize votes on the same thread so the returned counts include this write.
        const [locked] = await tx
          .select({ id: chatThreads.id })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId))
          .for("no key update");
        if (!locked) {
          return makeNotFound("thread-vote-thread-not-found");
        }
        if (direction === "remove") {
          await tx
            .delete(chatThreadVotes)
            .where(and(threadScope, eq(chatThreadVotes.userId, userId)));
        } else {
          await tx
            .insert(chatThreadVotes)
            .values({ threadId, userId, vote: direction })
            .onConflictDoUpdate({
              target: [chatThreadVotes.threadId, chatThreadVotes.userId],
              set: { vote: direction, updatedAt: new Date() },
            });
        }
        const [status] = await tx
          .select(summary)
          .from(chatThreadVotes)
          .where(threadScope);
        return success(status);
      });
    } catch (error) {
      logger.error("Failed to access thread votes", {
        threadId,
        error: parseError(error),
      });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
