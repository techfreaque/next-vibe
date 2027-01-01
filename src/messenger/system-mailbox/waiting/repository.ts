import "server-only";

import { and, asc, desc, eq, gt, isNull, lte } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  GIVE_UP_AFTER_MS,
  REPORT_AFTER_MS,
} from "../../providers/email/smtp-client/waiting/limits";
import type { ComposedMessage } from "../compose";
import type { SystemMailboxConfig } from "../config";
import { systemMailboxWaitingMails } from "../db";
import type { ReplyTarget } from "../reply-guard";

/** Longer than any SMTP attempt: a claim this old lost its process. */
const CLAIM_LOST_MS = 15 * 60_000;

export interface MailToSend {
  message: ComposedMessage;
  fromName: string;
  /** Someone wrote to us and this answers them: goes out before other mails. */
  isAnswer: boolean;
  replyTarget?: ReplyTarget | undefined;
  userId: string | undefined;
}

/** A quarter of the hourly limit stays free for answers to people. */
export function hourlyRoom(
  { rateLimitPerHour }: Pick<SystemMailboxConfig, "rateLimitPerHour">,
  isAnswer: boolean,
): number {
  return isAnswer
    ? rateLimitPerHour
    : rateLimitPerHour - Math.ceil(rateLimitPerHour / 4);
}

export async function keepWaiting(mail: MailToSend): Promise<void> {
  const { message, fromName, isAnswer, replyTarget, userId } = mail;
  await db.insert(systemMailboxWaitingMails).values({
    messageId: message.messageId,
    inReplyTo: message.inReplyTo,
    sender: message.from,
    fromName,
    recipient: message.to,
    subject: message.subject,
    raw: message.raw.toString("base64"),
    isAnswer,
    replyTarget,
    userId,
  });
}

/** The next mail to send, answers first, then by age. One process gets it. */
export async function claimWaitingMail(
  onlyAnswers: boolean,
  now: Date,
): Promise<MailToSend | null> {
  const waiting = systemMailboxWaitingMails;
  return await db.transaction(async (tx) => {
    const [next] = await tx
      .select()
      .from(waiting)
      .where(
        and(
          isNull(waiting.claimedAt),
          onlyAnswers ? eq(waiting.isAnswer, true) : undefined,
        ),
      )
      .orderBy(desc(waiting.isAnswer), asc(waiting.waitingSince))
      .limit(1)
      .for("update", { skipLocked: true });
    if (!next) {
      return null;
    }
    await tx
      .update(waiting)
      .set({ claimedAt: now })
      .where(eq(waiting.messageId, next.messageId));
    return {
      message: {
        raw: Buffer.from(next.raw, "base64"),
        messageId: next.messageId,
        inReplyTo: next.inReplyTo ?? undefined,
        from: next.sender,
        to: next.recipient,
        subject: next.subject,
      },
      fromName: next.fromName,
      isAnswer: next.isAnswer,
      replyTarget: next.replyTarget ?? undefined,
      userId: next.userId ?? undefined,
    };
  });
}

/**
 * The mail server refused it for now: the claim is given back, so the next run
 * tries again. False after a day: it is given up. The log names a long wait.
 */
export async function waitAgain(
  { message, isAnswer }: MailToSend,
  now: Date,
  logger: EndpointLogger,
): Promise<boolean> {
  const [waiting] = await db
    .update(systemMailboxWaitingMails)
    .set({ claimedAt: null })
    .where(
      and(
        eq(systemMailboxWaitingMails.messageId, message.messageId),
        gt(
          systemMailboxWaitingMails.waitingSince,
          new Date(now.getTime() - GIVE_UP_AFTER_MS),
        ),
      ),
    )
    .returning({ since: systemMailboxWaitingMails.waitingSince });
  const waitedMs = waiting && now.getTime() - waiting.since.getTime();
  if (waitedMs === undefined || waitedMs >= REPORT_AFTER_MS) {
    logger.error(
      waiting
        ? "Mailbox mail still waits for the mail server"
        : "Mailbox mail was not sent in time",
      { kind: isAnswer ? "answer" : "mail", messageId: message.messageId },
    );
  }
  return waiting !== undefined;
}

/** Sent or refused by the server: it waits no longer. */
export async function removeWaitingMail(messageId: string): Promise<void> {
  await db
    .delete(systemMailboxWaitingMails)
    .where(eq(systemMailboxWaitingMails.messageId, messageId));
}

/**
 * A process that ended while it sent leaves a claim. Whether the server took
 * the mail is unknown, so it is not sent again: the log names it.
 */
export async function reportLostClaims(
  now: Date,
  logger: EndpointLogger,
): Promise<void> {
  const lost = await db
    .delete(systemMailboxWaitingMails)
    .where(
      lte(
        systemMailboxWaitingMails.claimedAt,
        new Date(now.getTime() - CLAIM_LOST_MS),
      ),
    )
    .returning({ messageId: systemMailboxWaitingMails.messageId });
  for (const { messageId } of lost) {
    logger.error("Waiting mail lost its sender, delivery unknown", {
      messageId,
    });
  }
}
