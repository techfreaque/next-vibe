import "server-only";

import { and, asc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ticketMailSyncEnv } from "@/contact/tickets/mail-sync/env";
import {
  resolveSupportMailbox,
  type SupportMailbox,
  supportMailboxes,
} from "@/contact/tickets/mail-sync/mailboxes";

import { emails } from "../messages/db";
import { MessageStatus } from "../messages/enum";
import { isMailSinkActive } from "../providers/email/mail-sink";
import type { SystemMailboxConfig } from "./config";
import { systemMailboxReplyReservations } from "./db";
import type { SystemMailboxT } from "./i18n";
import { findSentReply, markInboxAnswered } from "./imap-ops";

export interface ReplyOverride {
  allowSecondReply?: boolean | undefined;
  secondReplyReason?: string | undefined;
}

export interface ReplyTarget {
  id: string;
  /** A real mail parent, as opposed to a requester message created in-app. */
  messageId?: string | undefined;
  inboundUid?: { uid: number; uidValidity: number } | undefined;
  previous?: { subject: string; date: Date } | undefined;
}

function replyMailboxes(config: SystemMailboxConfig | null): SupportMailbox[] {
  return supportMailboxes(
    config,
    resolveSupportMailbox(ticketMailSyncEnv, config?.imap.host),
  );
}

export function validateReplyOverride(
  override: ReplyOverride,
  t: SystemMailboxT,
): ResponseType<void> {
  const reason = override.secondReplyReason?.trim();
  return override.allowSecondReply && (!reason || reason.length > 1000)
    ? withRouteFailureSource(
        fail({
          message: t("errors.secondReplyReasonRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        reason
          ? "mail-second-reply-reason-too-long"
          : "mail-second-reply-reason-missing",
      )
    : success(undefined);
}

function duplicate(
  t: SystemMailboxT,
  earlier: { subject: string; date: Date },
  source: "reservation" | "sent-record" | "sent-mailbox" | "ticket-history",
  unconfirmed = false,
): ErrorResponseType {
  return withRouteFailureSource(
    fail({
      message: t(
        unconfirmed ? "errors.replyReserved" : "errors.replyAlreadySent",
        { subject: earlier.subject, time: earlier.date.toISOString() },
      ),
      errorType: ErrorResponseTypes.CONFLICT,
      expected: !unconfirmed,
    }),
    "handler-result",
    unconfirmed ? "mail-reply-delivery-unconfirmed" : "mail-reply-already-sent",
    { source },
  );
}

/** All support and mailbox transports use this reservation before delivery. */
export async function reserveReply(
  target: ReplyTarget,
  config: SystemMailboxConfig | null,
  subject: string,
  date: Date,
  override: ReplyOverride,
  logger: EndpointLogger,
  t: SystemMailboxT,
): Promise<ResponseType<void>> {
  const validated = validateReplyOverride(override, t);
  if (!validated.success) {
    return validated;
  }
  const reservations = systemMailboxReplyReservations;
  try {
    if (!override.allowSecondReply) {
      const [existing] = await db
        .select()
        .from(reservations)
        .where(eq(reservations.parentId, target.id));
      if (existing) {
        return duplicate(
          t,
          { subject: existing.subject, date: existing.sentAt ?? existing.date },
          "reservation",
          !existing.sentAt,
        );
      }
      if (target.messageId) {
        const [recorded] = await db
          .select({ subject: emails.subject, date: emails.sentAt })
          .from(emails)
          .where(
            and(
              eq(emails.inReplyTo, target.messageId),
              inArray(emails.status, [
                MessageStatus.SENT,
                MessageStatus.DELIVERED,
                MessageStatus.OPENED,
                MessageStatus.CLICKED,
                MessageStatus.BOUNCED,
                MessageStatus.UNSUBSCRIBED,
              ]),
              isNotNull(emails.sentAt),
            ),
          )
          .orderBy(asc(emails.sentAt))
          .limit(1);
        if (recorded?.date) {
          return duplicate(
            t,
            { subject: recorded.subject, date: recorded.date },
            "sent-record",
          );
        }
        if (!isMailSinkActive()) {
          for (const mailbox of replyMailboxes(config)) {
            const sent = await findSentReply(mailbox.imap, target.messageId);
            if (sent) {
              return duplicate(t, sent, "sent-mailbox");
            }
          }
        }
      }
      if (target.previous) {
        return duplicate(t, target.previous, "ticket-history");
      }
    }

    const [claimed] = await db
      .insert(reservations)
      .values({ parentId: target.id, subject, date })
      .onConflictDoNothing()
      .returning({ parentId: reservations.parentId });
    if (override.allowSecondReply) {
      logger.info("Deliberate mailbox reply override", {
        parentId: target.id,
        reason: override.secondReplyReason?.trim(),
      });
      return success(undefined);
    }
    if (claimed) {
      return success(undefined);
    }
    const [winner] = await db
      .select()
      .from(reservations)
      .where(eq(reservations.parentId, target.id));
    return winner
      ? duplicate(
          t,
          { subject: winner.subject, date: winner.sentAt ?? winner.date },
          "reservation",
          !winner.sentAt,
        )
      : fail({
          message: t("errors.replyCheckFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
  } catch (error) {
    logger.error("Mailbox reply reservation failed", parseError(error));
    return fail({
      message: t("errors.replyCheckFailed"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}

/** SMTP acceptance is final. Persistence or flag errors cannot permit a retry. */
export async function recordReplyDelivered(
  target: ReplyTarget,
  config: SystemMailboxConfig | null,
  subject: string,
  date: Date,
  logger: EndpointLogger,
): Promise<void> {
  const reservations = systemMailboxReplyReservations;
  try {
    await db
      .update(reservations)
      .set({ sentAt: date, subject })
      .where(
        and(eq(reservations.parentId, target.id), isNull(reservations.sentAt)),
      );
  } catch (error) {
    logger.error(
      "Mailbox reply acceptance could not be recorded",
      parseError(error),
    );
  }
  if (isMailSinkActive()) {
    return;
  }
  for (const mailbox of replyMailboxes(config)) {
    const inbound =
      mailbox.address === config?.address.toLowerCase()
        ? target.inboundUid
        : undefined;
    if (!target.messageId && !inbound) {
      continue;
    }
    try {
      await markInboxAnswered(mailbox.imap, target.messageId, inbound);
    } catch (error) {
      logger.error(
        "Delivered mailbox reply could not mark inbox answered",
        parseError(error),
      );
    }
  }
}
