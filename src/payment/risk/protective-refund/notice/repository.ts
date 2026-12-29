import "server-only";

import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { documentPage } from "@/finance/document-list";
import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";

import { protectiveRefundCases, protectiveRefundPayments } from "../db";
import { sendProtectiveRefundNotice } from "../send-mail";
import type {
  NoticeListRequest,
  NoticeListResponse,
  NoticeSettleRequest,
  NoticeSettleResponse,
} from "./definition";
import { NoticeAction } from "./enum";
import type { RefundNoticeT } from "./i18n";
import { listNoticeProblems, noticeMails } from "./problems";

type Case = Pick<
  typeof protectiveRefundCases.$inferSelect,
  "id" | "completedAt" | "mailClaimedAt" | "mailSentAt"
>;
/** The mail left us and did not come back. */
const REACHED = [
  MessageStatus.SENT,
  MessageStatus.DELIVERED,
  MessageStatus.OPENED,
  MessageStatus.CLICKED,
];
type SettleResult = ResponseType<NoticeSettleResponse>;

/** The case still carries the marker we read: nobody sent or settled it since. */
const unchanged = (current: Case): ReturnType<typeof and> =>
  and(
    eq(protectiveRefundCases.id, current.id),
    current.mailClaimedAt
      ? eq(protectiveRefundCases.mailClaimedAt, current.mailClaimedAt)
      : isNull(protectiveRefundCases.mailClaimedAt),
    current.mailSentAt
      ? eq(protectiveRefundCases.mailSentAt, current.mailSentAt)
      : isNull(protectiveRefundCases.mailSentAt),
  );

export class RefundNoticeRepository {
  static async list(
    data: NoticeListRequest,
    logger: EndpointLogger,
    t: RefundNoticeT,
  ): Promise<ResponseType<NoticeListResponse>> {
    try {
      const problems = await listNoticeProblems();
      const matched = data.reason
        ? problems.filter((row) => row.reason === data.reason)
        : problems;
      const pageSize = data.pageSize ?? 20;
      const page = documentPage(matched.length, data.page ?? 1, pageSize);
      const offset = (page.currentPage - 1) * pageSize;
      return success({
        ...page,
        total: matched.length,
        cases: matched
          .slice(offset, offset + pageSize)
          .map(({ caseId, reason, since }) => ({
            caseId,
            reason,
            since: since.toISOString(),
          })),
      });
    } catch (error) {
      logger.error("Listing refund notices failed", parseError(error));
      return fail({
        message: t("errors.failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async settle(
    input: NoticeSettleRequest,
    logger: EndpointLogger,
    t: RefundNoticeT,
  ): Promise<SettleResult> {
    try {
      const [problem] = await listNoticeProblems(new Date(), input.caseId);
      const [current] = await db
        .select({
          id: protectiveRefundCases.id,
          completedAt: protectiveRefundCases.completedAt,
          mailClaimedAt: protectiveRefundCases.mailClaimedAt,
          mailSentAt: protectiveRefundCases.mailSentAt,
        })
        .from(protectiveRefundCases)
        .where(eq(protectiveRefundCases.id, input.caseId))
        .limit(1);
      if (!problem || !current) {
        return fail({
          message: t("errors.missing"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return input.action === NoticeAction.RECORD
        ? await RefundNoticeRepository.record(
            current,
            problem.userId,
            input.messageId,
            t,
          )
        : await RefundNoticeRepository.resend(
            current,
            problem.userId,
            logger,
            t,
          );
    } catch (error) {
      logger.error("Settling a refund notice failed", parseError(error));
      return fail({
        message: t("errors.failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * The mail itself is the proof: it must be on record for this customer and
   * not have bounced. The case takes over its time, so a later bounce of that
   * mail opens the case again.
   */
  private static async record(
    current: Case,
    userId: string,
    messageId: string | undefined,
    t: RefundNoticeT,
  ): Promise<SettleResult> {
    const id = messageId?.replaceAll(/^<|>$/gu, "");
    const [mail] = id
      ? await db
          .select({ createdAt: emails.createdAt })
          .from(emails)
          .innerJoin(
            users,
            sql`lower(${users.email}) = lower(${emails.recipientEmail})`,
          )
          .where(
            and(
              eq(users.id, userId),
              sql`${emails.messageId} in (${id}, ${`<${id}>`})`,
              inArray(emails.status, REACHED),
            ),
          )
          .limit(1)
      : [];
    if (!mail) {
      return fail({
        message: t("errors.noMail"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const [settled] = await db
      .update(protectiveRefundCases)
      .set({ mailClaimedAt: mail.createdAt, mailSentAt: mail.createdAt })
      .where(unchanged(current))
      .returning({ id: protectiveRefundCases.id });
    return settled
      ? success({ settled: true })
      : fail({
          message: t("errors.conflict"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
  }

  /** Releases the old attempt, then sends through the normal one-time claim. */
  private static async resend(
    current: Case,
    userId: string,
    logger: EndpointLogger,
    t: RefundNoticeT,
  ): Promise<SettleResult> {
    const payments = await db
      .select({
        status: protectiveRefundPayments.status,
        amountMinor: protectiveRefundPayments.confirmedAmountMinor,
        currency: protectiveRefundPayments.confirmedCurrency,
      })
      .from(protectiveRefundPayments)
      .where(eq(protectiveRefundPayments.caseId, current.id));
    const refunds = payments.flatMap(({ status, amountMinor, currency }) =>
      status === "refunded" && amountMinor && currency
        ? [{ amountMinor, currency }]
        : [],
    );
    // The standard text says every payment was refunded by us.
    if (!current.completedAt || refunds.length !== payments.length) {
      return fail({
        message: t("errors.ownText"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    // An unconfirmed attempt that is on record as sent did reach the relay.
    const [delivered] = await db
      .select({ id: protectiveRefundCases.id })
      .from(protectiveRefundCases)
      .innerJoin(users, eq(users.id, protectiveRefundCases.userId))
      .where(
        and(
          eq(protectiveRefundCases.id, current.id),
          noticeMails(inArray(emails.status, REACHED)),
        ),
      )
      .limit(1);
    if (delivered) {
      return fail({
        message: t("errors.alreadySent"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const [released] = await db
      .update(protectiveRefundCases)
      .set({ mailClaimedAt: null, mailSentAt: null })
      .where(unchanged(current))
      .returning({ id: protectiveRefundCases.id });
    if (!released) {
      return fail({
        message: t("errors.conflict"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const notice = await sendProtectiveRefundNotice(
      current.id,
      userId,
      refunds,
      logger,
    );
    return notice === "unconfirmed"
      ? fail({
          message: t("errors.unconfirmed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        })
      : // "pending": the mail pace held it; the resume task sends it next.
        success({ settled: notice === "sent" });
  }
}
