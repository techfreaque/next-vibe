/**
 * Thread Report Repository
 * Submit a report against a PUBLIC-feed or SHARED thread. Rate-limited per
 * lead and per IP; auto-hides (UNDER_REVIEW) at the threshold.
 */

import "server-only";

import {
  and,
  count,
  countDistinct,
  eq,
  gt,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";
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
import type { EndpointLogger } from "next-vibe/logger/types";
import type { NextRequest } from "next-vibe/ui/lib/request";

import {
  chatFolders,
  chatMessages,
  chatThreads,
  threadReports,
} from "../../../db";
import {
  ChatMessageRole,
  ThreadModerationStatus,
  ThreadStatus,
} from "../../../enum";
import {
  THREAD_AUTO_HIDE_REPORT_THRESHOLD,
  THREAD_AUTO_HIDE_SEVERE_THRESHOLD,
  THREAD_REPORT_MAX_PER_IP,
  THREAD_REPORT_MAX_PER_LEAD,
  THREAD_REPORT_WINDOW_MS,
} from "../../../moderation/constants";
import { hashReporterIp } from "../../../moderation/hash-ip";
import { dispatchSevereReportAlert } from "../../../moderation/report-alert";
import {
  isCsamReport,
  SEVERE_REPORT_REASONS,
} from "../../../moderation/report-reason";
import { canViewThread } from "../../../permissions/permissions";
import { requirePublicFolderConsent } from "../../../permissions/public-access";
import type {
  ThreadReportPostRequestOutput,
  ThreadReportPostResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class ThreadReportRepository {
  static async submitReport(
    urlPathParams: { threadId: string },
    data: ThreadReportPostRequestOutput,
    user: JwtPayloadType,
    request: NextRequest | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ThreadReportPostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const { threadId } = urlPathParams;
      const userId = user.isPublic ? undefined : user.id;
      const reporterKey = userId ?? user.leadId;

      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);

      if (
        !thread ||
        thread.status === ThreadStatus.DELETED ||
        (thread.rootFolderId !== DefaultFolderId.PUBLIC &&
          thread.rootFolderId !== DefaultFolderId.SHARED)
      ) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Only content the reporter can actually see can be reported
      let folder = null;
      if (thread.folderId) {
        [folder] = await db
          .select()
          .from(chatFolders)
          .where(eq(chatFolders.id, thread.folderId))
          .limit(1);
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

      if (!(await canViewThread(user, thread, folder, logger, locale))) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Thread owners can still flag individual messages for moderation.
      if (
        !data.messageId &&
        ((userId && thread.userId === userId) ||
          (!thread.userId && thread.leadId === user.leadId))
      ) {
        return fail({
          message: t("post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Rate limit per lead and per IP (rolling window)
      const ip = request
        ? request.headers.get("x-forwarded-for") ||
          request.headers.get("x-real-ip") ||
          undefined
        : undefined;
      const ipHash = ip ? hashReporterIp(ip) : null;
      const { reason } = data;
      const result = await db.transaction(async (tx) => {
        // Cap across concurrent reports from the same account, lead or network.
        const scopes = new Set([
          `reporter:${reporterKey}`,
          `lead:${user.leadId}`,
        ]);
        if (ipHash) {
          scopes.add(`ip:${ipHash}`);
        }
        for (const scope of [...scopes].toSorted()) {
          await tx.execute(
            sql`SELECT pg_advisory_xact_lock(hashtextextended(${`chat-report:${scope}`}, 0))`,
          );
        }
        const [current] = await tx
          .select({
            rootFolderId: chatThreads.rootFolderId,
            status: chatThreads.status,
            moderationStatus: chatThreads.moderationStatus,
          })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId))
          .for("no key update");
        if (
          !current ||
          current.status === ThreadStatus.DELETED ||
          current.rootFolderId !== thread.rootFolderId
        ) {
          return fail({
            message: t("post.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        if (data.messageId) {
          const [message] = await tx
            .select({ id: chatMessages.id })
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.id, data.messageId),
                eq(chatMessages.threadId, threadId),
                inArray(chatMessages.role, [
                  ChatMessageRole.USER,
                  ChatMessageRole.ASSISTANT,
                ]),
              ),
            )
            .limit(1);
          if (!message) {
            return fail({
              message: t("post.errors.notFound.title"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
        }

        const since = new Date(Date.now() - THREAD_REPORT_WINDOW_MS);
        const [{ recent }] = await tx
          .select({ recent: count() })
          .from(threadReports)
          .where(
            and(
              gt(threadReports.createdAt, since),
              or(
                eq(threadReports.reporterKey, reporterKey),
                eq(threadReports.reporterLeadId, user.leadId),
              ),
            ),
          );
        let ipRecent = 0;
        if (ipHash) {
          const [row] = await tx
            .select({ recent: count() })
            .from(threadReports)
            .where(
              and(
                eq(threadReports.ipHash, ipHash),
                gt(threadReports.createdAt, since),
              ),
            );
          ipRecent = row?.recent ?? 0;
        }
        if (
          recent >= THREAD_REPORT_MAX_PER_LEAD ||
          ipRecent >= THREAD_REPORT_MAX_PER_IP
        ) {
          return fail({
            message: t("post.errors.rateLimited.title"),
            errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
            expected: true,
          });
        }

        const [report] = await tx
          .insert(threadReports)
          .values({
            threadId,
            messageId: data.messageId ?? null,
            reporterKey,
            reporterUserId: userId ?? null,
            reporterLeadId: user.leadId,
            ipHash,
            reason,
            note: data.note?.trim() || null,
          })
          .onConflictDoNothing()
          .returning({ id: threadReports.id });
        if (!report) {
          return fail({
            message: t("post.errors.conflict.title"),
            errorType: ErrorResponseTypes.CONFLICT,
            expected: true,
          });
        }

        const openWhere = and(
          eq(threadReports.threadId, threadId),
          isNull(threadReports.resolvedAt),
        );
        const [{ open, reporters }] = await tx
          .select({
            open: count(),
            reporters: countDistinct(threadReports.reporterKey),
          })
          .from(threadReports)
          .where(openWhere);
        const [{ severe }] = await tx
          .select({ severe: countDistinct(threadReports.reporterKey) })
          .from(threadReports)
          .where(
            and(
              openWhere,
              inArray(threadReports.reason, SEVERE_REPORT_REASONS),
            ),
          );
        const shouldHide =
          current.moderationStatus === ThreadModerationStatus.VISIBLE &&
          (reporters >= THREAD_AUTO_HIDE_REPORT_THRESHOLD ||
            severe >= THREAD_AUTO_HIDE_SEVERE_THRESHOLD);

        await tx
          .update(chatThreads)
          .set({
            reportCount: open,
            ...(shouldHide
              ? { moderationStatus: ThreadModerationStatus.UNDER_REVIEW }
              : {}),
          })
          .where(eq(chatThreads.id, threadId));

        return success({
          id: report.id,
          reportCount: open,
          hidden:
            shouldHide ||
            current.moderationStatus !== ThreadModerationStatus.VISIBLE,
        });
      });
      if (!result.success) {
        return result;
      }

      if (isCsamReport(reason)) {
        await dispatchSevereReportAlert({
          reportId: result.data.id,
          threadId,
          rootFolderId: thread.rootFolderId,
          messageId: data.messageId,
          logger,
        });
      }
      return success({
        reported: true,
        reportCount: result.data.reportCount,
        hidden: result.data.hidden,
      });
    } catch (error) {
      logger.error(
        "ThreadReportRepository.submitReport failed",
        parseError(error),
      );
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
