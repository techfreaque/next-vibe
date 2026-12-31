import "server-only";

import { and, eq, gte, inArray, isNull, lte } from "drizzle-orm";
import { db } from "next-vibe/database";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { MessageChannel } from "@/messenger/accounts/enum";
import { emails } from "@/messenger/messages/db";
import {
  normalizeRecipientAddress,
  recordRecipientDeliveryFailure,
} from "@/messenger/messages/recipient-delivery";
import { SignupBounceReason } from "@/user/public/signup/bounce-reason";
import {
  type DeliveryReport,
  isRecipientDeliveryFailure,
} from "@/user/public/signup/bounces/delivery-report";
import {
  caseFoldedEmailSql,
  reportedRecipientSql,
} from "@/user/public/signup/email-guard";

import { lifecycleSends } from "./db";

export async function recordLifecycleDeliveryReport(
  report: DeliveryReport,
  receivedAt: Date,
  mailboxAddress: string,
  logger: EndpointLogger,
): Promise<number> {
  const sender = normalizeRecipientAddress(mailboxAddress);
  const originalSender =
    report.sender && normalizeRecipientAddress(report.sender);
  if (originalSender && originalSender !== sender) {
    return 0;
  }
  const processingStartedAt = Date.now();
  let marked = 0;
  const { envelopeMessageId, messageId, reportedAt, sentAt, subject } = report;
  for (const failure of report.failures) {
    // The outbound ledger records sender blocks against the dispatched
    // message. A lifecycle failure marks the address for suppression.
    if (!isRecipientDeliveryFailure(failure)) {
      continue;
    }
    const { recipient } = failure;
    const ids = [envelopeMessageId, messageId].flatMap((value) =>
      value ? [value, value.slice(1, -1)] : [],
    );
    const matchMethod = ids.length ? "message-id" : "unique-subject-and-date";
    if (!ids.length) {
      if (
        !sentAt ||
        !subject ||
        originalSender !== sender ||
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
            isNull(emails.uid),
            eq(caseFoldedEmailSql(emails.senderEmail), sender),
            reportedRecipientSql(emails.recipientEmail, recipient),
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

    const updated = await db.transaction(async (tx) => {
      // Some reports include both an envelope ID and an original message ID.
      // If they point to different sends for the recipient, attribution is
      // ambiguous even when one send already has a recorded failure.
      const candidates = await tx
        .select({ id: lifecycleSends.id, email: lifecycleSends.email })
        .from(lifecycleSends)
        .where(
          and(
            reportedRecipientSql(lifecycleSends.email, recipient),
            inArray(lifecycleSends.messageId, ids),
            lte(lifecycleSends.createdAt, new Date(receivedAt.getTime() + 999)),
          ),
        )
        .limit(2);
      if (candidates.length > 1) {
        logger.error("lifecycle.delivery.failed", {
          matchMethod,
          attribution: "conflicting-send-ids",
          reason: failure.reason,
          smtpDelayed: failure.delayed === true,
        });
        return [];
      }
      const [candidate] = candidates;
      if (!candidate) {
        return [];
      }
      const sends = await tx
        .update(lifecycleSends)
        .set({ deliveryFailedAt: receivedAt })
        .where(
          and(
            eq(lifecycleSends.id, candidate.id),
            isNull(lifecycleSends.deliveryFailedAt),
          ),
        )
        .returning({
          id: lifecycleSends.id,
          createdAt: lifecycleSends.createdAt,
          sentAt: lifecycleSends.sentAt,
          step: lifecycleSends.step,
        });
      if (sends.length > 0) {
        await recordRecipientDeliveryFailure(
          candidate.email,
          receivedAt,
          tx,
          logger,
          {
            source: "lifecycle-report",
            reason: failure.reason,
            temporary: failure.temporary === true,
            delayed: failure.delayed === true,
            matchMethod:
              matchMethod === "message-id" ? "message-id" : "subject-and-date",
          },
        );
      }
      return sends;
    });
    for (const { id, createdAt, sentAt: acceptedAt, step } of updated) {
      const reportLagMs =
        reportedAt && receivedAt.getTime() - reportedAt.getTime();
      // isRecipientDeliveryFailure above let only recipient failures through
      // (no such mailbox, mailbox full); sender blocks stay errors in the
      // outbound ledger. This send is marked failed and the address
      // suppressed: that is the whole handling (prod 2026-12-17: four rows,
      // three full mailboxes and one missing mailbox).
      logger.info(OperationalOutcome.LIFECYCLE_RECIPIENT_BOUNCED, {
        sendId: id,
        step,
        matchMethod,
        smtpAcceptanceRecorded: acceptedAt !== null,
        acceptedToMailboxMs: acceptedAt
          ? receivedAt.getTime() - acceptedAt.getTime()
          : null,
        reason: failure.reason,
        smtpDelayed: failure.delayed === true,
        temporary:
          failure.temporary ||
          failure.reason === SignupBounceReason.MAILBOX_FULL,
        reportDelayMs: Math.max(0, receivedAt.getTime() - createdAt.getTime()),
        reportDateToMailboxMs:
          reportLagMs !== undefined && reportLagMs >= 0 ? reportLagMs : null,
        reportDateInFuture: reportLagMs !== undefined && reportLagMs < 0,
        mailboxWaitMs: Math.max(0, processingStartedAt - receivedAt.getTime()),
        recordDelayMs: Date.now() - processingStartedAt,
      });
    }
    marked += updated.length;
  }
  return marked;
}
