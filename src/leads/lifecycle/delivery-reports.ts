import "server-only";

import { and, eq, gte, inArray, isNull, lte, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { MessageChannel } from "@/messenger/accounts/enum";
import { emails } from "@/messenger/messages/db";
import { SignupBounceReason } from "@/user/public/signup/bounce-reason";
import type { DeliveryReport } from "@/user/public/signup/bounces/delivery-report";

import { lifecycleSends } from "./db";

export async function recordLifecycleDeliveryReport(
  report: DeliveryReport,
  receivedAt: Date,
  mailboxAddress: string,
  logger: EndpointLogger,
): Promise<number> {
  if (report.sender && report.sender !== mailboxAddress) {
    return 0;
  }
  let marked = 0;
  const { lifecycleEnvelopeId, messageId, sentAt, subject } = report;
  for (const failure of report.failures) {
    const ids = [lifecycleEnvelopeId, messageId].flatMap((value) =>
      value ? [value, value.slice(1, -1)] : [],
    );
    if (!ids.length) {
      if (
        !sentAt ||
        !subject ||
        report.sender !== mailboxAddress ||
        sentAt > receivedAt
      ) {
        continue;
      }
      // Older reports may return only the sender, subject and Date headers.
      // Identify a unique outgoing message before attributing it to a journey.
      const candidates = await db
        .select({ messageId: emails.messageId })
        .from(emails)
        .where(
          and(
            eq(emails.channel, MessageChannel.EMAIL),
            eq(sql`lower(${emails.senderEmail})`, mailboxAddress),
            eq(sql`lower(${emails.recipientEmail})`, failure.recipient),
            eq(emails.subject, subject),
            gte(emails.sentAt, new Date(sentAt.getTime() - 45_000)),
            lte(emails.sentAt, new Date(sentAt.getTime() + 999)),
          ),
        )
        .limit(2);
      if (candidates.length !== 1 || !candidates[0]?.messageId) {
        continue;
      }
      ids.push(candidates[0].messageId);
    }

    const updated = await db
      .update(lifecycleSends)
      .set({ deliveryFailedAt: receivedAt })
      .where(
        and(
          eq(lifecycleSends.email, failure.recipient),
          inArray(lifecycleSends.messageId, ids),
          lte(lifecycleSends.createdAt, new Date(receivedAt.getTime() + 999)),
          isNull(lifecycleSends.deliveryFailedAt),
        ),
      )
      .returning({ id: lifecycleSends.id });
    for (const { id } of updated) {
      logger.error("lifecycle.delivery.failed", {
        sendId: id,
        reason: failure.reason,
        temporary:
          failure.temporary ||
          failure.reason === SignupBounceReason.MAILBOX_FULL,
      });
    }
    marked += updated.length;
  }
  return marked;
}
