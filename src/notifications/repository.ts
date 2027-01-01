import "server-only";

import { and, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { publishAccountCollectionChange } from "next-vibe/realtime/core/account-collection-publisher";

import { NotificationRecordRepository } from "./[notificationId]/repository";
import { NOTIFICATIONS_COLLECTION } from "./constants";
import { type NotificationMetadata, notifications } from "./db";
import {
  notificationGroupTypes,
  NotificationType,
  type NotificationTypeValue,
} from "./enum";
import { type NotificationsT, scopedTranslation } from "./i18n";
import type definition from "./list/definition";
import type { NotificationsListGetResponseOutput } from "./list/definition";
import type { NotificationsReadPostResponseOutput } from "./read/definition";
import type { NotificationsUnreadCountGetResponseOutput } from "./unread-count/definition";

/** What an event source hands over. Copy is rendered here, in the user's locale. */
export interface NotifyParams {
  userId: string;
  type: typeof NotificationTypeValue;
  /** Template params: `name` (subject), `amount` (credits or days), `date` (when the thing behind it happened), `note` (what somebody wrote to the reader) */
  params: { name?: string; amount?: number; date?: Date; note?: string };
  /** In-app href without locale prefix */
  link: string | null;
  /** Stable id of the thing that happened; same key = same notification */
  dedupeKey: string;
  metadata?: NotificationMetadata;
}

function resolveCopy(
  type: typeof NotificationTypeValue,
  t: NotificationsT,
  params: NotifyParams["params"],
  locale: string,
): { title: string; body: string | null } {
  const vars = {
    name: params.name ?? t("templates.fallbackTaskName"),
    amount: params.amount ?? 0,
    date: params.date
      ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
          params.date,
        )
      : "",
    note: params.note ?? "",
  };
  switch (type) {
    case NotificationType.TASK_COMPLETE:
      return {
        title: t("templates.taskComplete.title", vars),
        body: t("templates.taskComplete.body"),
      };
    case NotificationType.TASK_FAILED:
      return {
        title: t("templates.taskFailed.title", vars),
        body: t("templates.taskFailed.body"),
      };
    case NotificationType.EARNING:
      return {
        title: t("templates.earning.title", vars),
        body: t("templates.earning.body", vars),
      };
    case NotificationType.DREAMER_RESULT:
      return {
        title: t("templates.dreamerResult.title", vars),
        body: t("templates.dreamerResult.body"),
      };
    case NotificationType.CREDIT_LOW:
      return {
        title: t("templates.creditLow.title"),
        body: t("templates.creditLow.body", vars),
      };
    case NotificationType.SYSTEM:
      return { title: t("templates.system.title", vars), body: null };
    case NotificationType.CONTRACT_NOTICE:
      return {
        title: t("templates.contractNotice.title", vars),
        body: t("templates.contractNotice.body", vars),
      };
    case NotificationType.WAITS_FOR_APPROVAL:
      return {
        title: t("templates.waitsForApproval.title", vars),
        body: t("templates.waitsForApproval.body"),
      };
    case NotificationType.PAYMENT_RUN_APPROVAL:
      return {
        title: t("templates.paymentRunApproval.title", vars),
        body: t("templates.paymentRunApproval.body"),
      };
    case NotificationType.PAYMENT_RUN_RETURNED:
      return {
        title: t("templates.paymentRunReturned.title", vars),
        body: t("templates.paymentRunReturned.body", vars).trim(),
      };
    case NotificationType.CONTRACT_ENDING:
    default:
      return {
        title: t("templates.contractEnding.title", vars),
        body: t("templates.contractEnding.body", vars),
      };
  }
}

export class NotificationsRepository {
  /**
   * Persist one notification for one user. Idempotent per (userId, dedupeKey):
   * resolves true when created, false for a repeat. Never throws -
   * a failed notification must not break the event that triggered it.
   */
  static async notify(
    params: NotifyParams,
    logger: EndpointLogger,
  ): Promise<boolean> {
    try {
      const [recipient] = await db
        .select({ locale: users.locale })
        .from(users)
        .where(eq(users.id, params.userId))
        .limit(1);
      if (!recipient) {
        return false;
      }
      const { t } = scopedTranslation.scopedT(recipient.locale);
      const copy = resolveCopy(params.type, t, params.params, recipient.locale);
      const inserted = await db
        .insert(notifications)
        .values({
          userId: params.userId,
          type: params.type,
          title: copy.title,
          body: copy.body,
          link: params.link,
          dedupeKey: params.dedupeKey,
          metadata: params.metadata ?? {},
        })
        .onConflictDoNothing()
        .returning({ id: notifications.id });
      if (inserted.length === 0) {
        return false;
      }
      publishAccountCollectionChange(
        params.userId,
        NOTIFICATIONS_COLLECTION,
        logger,
      );
      return true;
    } catch (error) {
      logger.error("Failed to create notification", parseError(error), {
        userId: params.userId,
        type: params.type,
      });
      return false;
    }
  }

  static async list(
    data: typeof definition.GET.types.RequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: NotificationsT,
  ): Promise<ResponseType<NotificationsListGetResponseOutput>> {
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const { page, limit } = data.paginationInfo;
    const search = data.search
      ? `%${data.search.replace(/[\\%_]/g, "\\$&")}%`
      : undefined;
    const owner = eq(notifications.userId, user.id);
    const filter = and(
      search
        ? or(
            ilike(notifications.title, search),
            ilike(notifications.body, search),
          )
        : undefined,
      data.status ? eq(notifications.read, data.status === "read") : undefined,
      data.group
        ? inArray(notifications.type, notificationGroupTypes[data.group])
        : undefined,
    );
    try {
      const rows = await db
        .select(NotificationRecordRepository.columns)
        .from(notifications)
        .where(and(owner, filter))
        .orderBy(
          notifications.read,
          desc(notifications.createdAt),
          desc(notifications.id),
        )
        .limit(limit)
        .offset((page - 1) * limit);
      const [totals] = await db
        .select({
          total: filter
            ? sql<number>`count(*) filter (where ${filter})`.mapWith(Number)
            : count(),
          unread:
            sql<number>`count(*) filter (where ${notifications.read} = false)`.mapWith(
              Number,
            ),
        })
        .from(notifications)
        .where(owner);
      const totalCount = totals?.total ?? 0;
      return success({
        notifications: rows,
        unreadCount: totals?.unread ?? 0,
        currentPage: page,
        pageSizeApplied: limit,
        paginationInfo: {
          totalCount,
          pageCount: Math.max(1, Math.ceil(totalCount / limit)),
        },
      });
    } catch (error) {
      logger.error("Failed to list notifications", parseError(error));
      return fail({
        message: t("errors.serverError.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async unreadCount(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: NotificationsT,
  ): Promise<ResponseType<NotificationsUnreadCountGetResponseOutput>> {
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    try {
      const [row] = await db
        .select({ unread: count() })
        .from(notifications)
        .where(
          and(eq(notifications.userId, user.id), eq(notifications.read, false)),
        );
      return success({ unreadCount: row?.unread ?? 0 });
    } catch (error) {
      logger.error("Failed to count notifications", parseError(error));
      return fail({
        message: t("errors.serverError.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * What a notification asked for is decided: nobody has to look at it any
   * more. Never throws, like `notify`.
   */
  static async settle(link: string, logger: EndpointLogger): Promise<void> {
    try {
      const settled = await db
        .update(notifications)
        .set({ read: true })
        .where(and(eq(notifications.link, link), eq(notifications.read, false)))
        .returning({ userId: notifications.userId });
      for (const userId of new Set(settled.map((row) => row.userId))) {
        publishAccountCollectionChange(
          userId,
          NOTIFICATIONS_COLLECTION,
          logger,
        );
      }
    } catch (error) {
      logger.error("Failed to settle notifications", parseError(error), {
        link,
      });
    }
  }

  /** Mark one (own) notification, or all of the user's, as read. */
  static async markRead(
    data: { id?: string | undefined; all?: boolean | undefined },
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: NotificationsT,
  ): Promise<ResponseType<NotificationsReadPostResponseOutput>> {
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    if (!data.id && !data.all) {
      return fail({
        message: t("errors.idOrAllRequired"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const scope = data.all
        ? and(eq(notifications.userId, user.id), eq(notifications.read, false))
        : and(
            eq(notifications.userId, user.id),
            eq(notifications.id, data.id ?? ""),
            eq(notifications.read, false),
          );
      const updated = await db
        .update(notifications)
        .set({ read: true })
        .where(scope)
        .returning({ id: notifications.id });
      if (updated.length > 0) {
        publishAccountCollectionChange(
          user.id,
          NOTIFICATIONS_COLLECTION,
          logger,
        );
      }
      return success({ updatedCount: updated.length });
    } catch (error) {
      logger.error("Failed to mark notifications read", parseError(error));
      return fail({
        message: t("errors.serverError.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
