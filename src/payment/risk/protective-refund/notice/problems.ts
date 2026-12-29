import "server-only";

import {
  and,
  asc,
  eq,
  exists,
  gte,
  isNotNull,
  isNull,
  lt,
  lte,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";

import { protectiveRefundCases, protectiveRefundPayments } from "../db";
import { NoticeProblem, type NoticeProblemValue } from "./enum";

const MINUTE = 60_000;
/** An SMTP attempt takes seconds; a claim this old has no sender any more. */
const ABANDONED_AFTER = 15 * MINUTE;
/** The resume task sends a deferred notice every 30 minutes. */
const NOT_SENT_AFTER = 2 * 60 * MINUTE;
/** Refunds waiting for provider balance or an issuer alert finish in a day. */
const UNFINISHED_AFTER = 24 * 60 * MINUTE;

export interface NoticeProblemCase {
  caseId: string;
  userId: string;
  reason: typeof NoticeProblemValue;
  since: Date;
}

/** Mail rows written for this case's notice: the attempt starts at the claim. */
export function noticeMails(...conditions: (SQL | undefined)[]): SQL {
  return exists(
    db
      .select({ id: emails.id })
      .from(emails)
      .where(
        and(
          sql`lower(${emails.recipientEmail}) = lower(${users.email})`,
          gte(
            emails.createdAt,
            sql`(${protectiveRefundCases.mailClaimedAt} AT TIME ZONE 'UTC') - interval '1 minute'`,
          ),
          lte(
            emails.createdAt,
            sql`(coalesce(${protectiveRefundCases.mailSentAt}, ${protectiveRefundCases.mailClaimedAt}) AT TIME ZONE 'UTC') + interval '1 minute'`,
          ),
          ...conditions,
        ),
      ),
  );
}

/** Refunded customers whose notice bounced, was abandoned or never went out. */
export async function listNoticeProblems(
  now = new Date(),
  requestedCaseId?: string,
): Promise<NoticeProblemCase[]> {
  const before = (ms: number): Date => new Date(now.getTime() - ms);
  const abandoned = and(
    isNull(protectiveRefundCases.mailSentAt),
    lt(protectiveRefundCases.mailClaimedAt, before(ABANDONED_AFTER)),
  );
  const bounced = and(
    isNotNull(protectiveRefundCases.mailSentAt),
    noticeMails(eq(emails.status, MessageStatus.BOUNCED)),
  );
  const unclaimed = and(
    isNull(protectiveRefundCases.mailSentAt),
    isNull(protectiveRefundCases.mailClaimedAt),
  );
  const notSent = and(
    unclaimed,
    lt(protectiveRefundCases.completedAt, before(NOT_SENT_AFTER)),
  );
  const unfinished = and(
    unclaimed,
    isNull(protectiveRefundCases.completedAt),
    lt(protectiveRefundCases.createdAt, before(UNFINISHED_AFTER)),
    exists(
      db
        .select({ id: protectiveRefundPayments.paymentId })
        .from(protectiveRefundPayments)
        .where(
          and(
            eq(protectiveRefundPayments.caseId, protectiveRefundCases.id),
            eq(protectiveRefundPayments.status, "refunded"),
          ),
        ),
    ),
  );
  const rows = await db
    .select({
      caseId: protectiveRefundCases.id,
      userId: users.id,
      since: protectiveRefundCases.createdAt,
      claimedAt: protectiveRefundCases.mailClaimedAt,
      sentAt: protectiveRefundCases.mailSentAt,
      completedAt: protectiveRefundCases.completedAt,
    })
    .from(protectiveRefundCases)
    .innerJoin(users, eq(users.id, protectiveRefundCases.userId))
    .where(
      and(
        requestedCaseId
          ? eq(protectiveRefundCases.id, requestedCaseId)
          : undefined,
        or(abandoned, bounced, notSent, unfinished),
      ),
    )
    .orderBy(
      asc(protectiveRefundCases.createdAt),
      asc(protectiveRefundCases.id),
    );
  return rows.map(
    ({ caseId, userId, since, claimedAt, sentAt, completedAt }) => ({
      caseId,
      userId,
      since,
      reason: sentAt
        ? NoticeProblem.BOUNCED
        : claimedAt
          ? NoticeProblem.ABANDONED
          : completedAt
            ? NoticeProblem.NOT_SENT
            : NoticeProblem.UNFINISHED,
    }),
  );
}
