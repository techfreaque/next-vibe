/**
 * App mail the mail server or our own pace refuses for now. It stays on its
 * `emails` row and is sent by itself (task-runner.ts). Bulk mail does not wait
 * here: its jobs choose their readers again on every run.
 *
 * Never twice: `beginRecoverableSubmission` writes the Message-ID onto the row
 * before the SMTP submission, for one sender only. A definite refusal takes it
 * off again. A row that keeps it without a sent date has an unknown outcome and
 * is closed, not repeated.
 */

import "server-only";

import { randomUUID } from "node:crypto";

import {
  and,
  asc,
  eq,
  isNotNull,
  isNull,
  lt,
  lte,
  type SQL,
  sql,
} from "drizzle-orm";
import { db } from "next-vibe/database";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { emails, type NewEmail } from "../../../../messages/db";
import { MessageStatus } from "../../../../messages/enum";
import type { SmtpSendParams } from "../repository";
import { onceMailId, unconfirmedMailCutoff } from "../send-once";
import { GIVE_UP_AFTER_MS, REPORT_AFTER_MS } from "./limits";
import type { WaitingMail } from "./mail";

const MINUTE_MS = 60_000;
/** Another process may take a mail after this, if its sender ended. */
const LEASE_MS = 5 * MINUTE_MS;
const LONGEST_PAUSE_MS = 5 * MINUTE_MS;
/** A code with less time left than this helps nobody. */
const SHORTEST_USE_MS = MINUTE_MS;

const NOT_WAITING = { waitingMail: null, nextAttemptAt: null } as const;

export interface ClaimedMail {
  id: string;
  kind: string;
  attempts: number;
  mail: WaitingMail;
}

/** Waits and is not being handed to the mail server right now. */
const unsent = (id: string): SQL | undefined =>
  and(
    eq(emails.id, id),
    isNotNull(emails.waitingMail),
    isNull(emails.messageId),
    isNull(emails.sentAt),
  );

/** The pause before the next attempt: 1, 2, 4, then 5 minutes. */
export function waitingPause(attempts: number, retryAfterMs: number): number {
  return retryAfterMs || Math.min(MINUTE_MS * 2 ** attempts, LONGEST_PAUSE_MS);
}

/** Names the mail in the log: never its reader, subject or text. */
const kindOf = (row: Pick<NewEmail, "templateId" | "type">): string =>
  row.templateId ?? row.type;

/**
 * Keep a refused mail. Returns the Message-ID it will carry, or undefined when
 * another process is already sending it.
 */
export async function keepMail(
  params: Omit<SmtpSendParams, "accountOverride" | "waitingId">,
  row: NewEmail,
  retryAfterMs: number,
  logger: EndpointLogger,
): Promise<string | undefined> {
  const {
    attachments = [],
    deliveryReportMessageId,
    onceKey,
    recoverableMail,
    validUntil,
    ...kept
  } = params;
  const now = new Date();
  const messageId =
    deliveryReportMessageId ??
    `<delivery-${randomUUID()}@${row.senderEmail.split("@").at(-1)}>`;
  const waiting = {
    status: MessageStatus.PENDING,
    nextAttemptAt: new Date(now.getTime() + waitingPause(0, retryAfterMs)),
    updatedAt: now,
    waitingMail: {
      params: kept,
      attachments: attachments.map((file) => ({
        ...file,
        content: file.content.toString("base64"),
      })),
      messageId,
      since: now.toISOString(),
      ...(validUntil && { validUntil: validUntil.toISOString() }),
    },
  } satisfies Partial<NewEmail>;

  const key = recoverableMail?.key ?? onceKey;
  const id = key ? onceMailId(key) : randomUUID();
  const stored = recoverableMail
    ? await db
        .update(emails)
        .set(waiting)
        .where(
          and(
            eq(emails.id, id),
            isNull(emails.waitingMail),
            isNull(emails.messageId),
            isNull(emails.sentAt),
          ),
        )
        .returning({ id: emails.id })
    : await db
        .insert(emails)
        .values({ ...row, ...waiting, id, messageId: null, sentAt: null })
        .onConflictDoNothing({ target: emails.id })
        .returning({ id: emails.id });
  if (stored.length > 0) {
    logger.info(OperationalOutcome.MAIL_WAITS, {
      kind: kindOf(row),
      emailId: id,
    });
    return messageId;
  }
  const [other] = await db
    .select({ waitingMail: emails.waitingMail })
    .from(emails)
    .where(eq(emails.id, id));
  return other?.waitingMail?.messageId;
}

/** A new code ends the older ones, so their mails are not sent any more. */
export async function dropReplacedMails(
  recipient: string,
  templateId: string,
  logger: EndpointLogger,
): Promise<void> {
  const dropped = await db
    .update(emails)
    .set({
      ...NOT_WAITING,
      status: MessageStatus.FAILED,
      error: "Replaced by a newer mail",
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(emails.recipientEmail, recipient),
        eq(emails.templateId, templateId),
        isNotNull(emails.waitingMail),
        isNull(emails.messageId),
        isNull(emails.sentAt),
      ),
    )
    .returning({ id: emails.id });
  for (const { id } of dropped) {
    logger.info(OperationalOutcome.MAIL_REPLACED, {
      kind: templateId,
      emailId: id,
    });
  }
}

/** The next mail that is due, those that run out first. One process gets it. */
async function claimDueMail(now: Date): Promise<ClaimedMail | undefined> {
  return await db.transaction(async (tx) => {
    const [next] = await tx
      .select()
      .from(emails)
      .where(
        and(
          lte(emails.nextAttemptAt, now),
          isNotNull(emails.waitingMail),
          isNull(emails.messageId),
          isNull(emails.sentAt),
        ),
      )
      .orderBy(
        sql`${emails.waitingMail}->>'validUntil' asc nulls last`,
        asc(emails.nextAttemptAt),
      )
      .limit(1)
      .for("update", { skipLocked: true });
    if (!next?.waitingMail) {
      return undefined;
    }
    await tx
      .update(emails)
      .set({ nextAttemptAt: new Date(now.getTime() + LEASE_MS) })
      .where(eq(emails.id, next.id));
    return {
      id: next.id,
      kind: kindOf(next),
      attempts: Number(next.retryCount ?? 0),
      mail: next.waitingMail,
    };
  });
}

/** It is not sent any more. False: it was sent or closed meanwhile. */
async function closeMail(id: string, error: string): Promise<boolean> {
  const closed = await db
    .update(emails)
    .set({
      ...NOT_WAITING,
      status: MessageStatus.FAILED,
      error,
      updatedAt: new Date(),
    })
    .where(unsent(id))
    .returning({ id: emails.id });
  return closed.length > 0;
}

/**
 * Submissions whose answer got lost: the mail server may have the mail, so it
 * is not sent again. With an id this process has just made the attempt itself;
 * without one, its process must have ended long ago.
 */
async function closeUnconfirmed(
  logger: EndpointLogger,
  id?: string,
): Promise<void> {
  const lost = await db
    .update(emails)
    .set({
      ...NOT_WAITING,
      status: MessageStatus.FAILED,
      error: "The mail server's answer was lost",
      updatedAt: new Date(),
    })
    .where(
      and(
        isNotNull(emails.nextAttemptAt),
        isNotNull(emails.messageId),
        isNull(emails.sentAt),
        id ? eq(emails.id, id) : lt(emails.updatedAt, unconfirmedMailCutoff()),
      ),
    )
    .returning();
  for (const row of lost) {
    logger.error("Waiting mail may not have arrived: the answer was lost", {
      kind: kindOf(row),
      emailId: row.id,
    });
  }
}

async function waitOn(
  { id, kind, attempts, mail }: ClaimedMail,
  error: string,
  retryAfterMs: number,
  logger: EndpointLogger,
): Promise<void> {
  const now = new Date();
  const waitedMs = now.getTime() - Date.parse(mail.since);
  const overdue = waitedMs >= REPORT_AFTER_MS && !mail.reported;
  const [waiting] = await db
    .update(emails)
    .set({
      status: MessageStatus.PENDING,
      error,
      retryCount: String(attempts + 1),
      nextAttemptAt: new Date(
        now.getTime() + waitingPause(attempts + 1, retryAfterMs),
      ),
      updatedAt: now,
      ...(overdue && { waitingMail: { ...mail, reported: true } }),
    })
    .where(unsent(id))
    .returning({ id: emails.id });
  if (waiting && overdue) {
    logger.error("App mail still waits for the mail server", {
      kind,
      emailId: id,
      attempts: attempts + 1,
      waitingMinutes: Math.round(waitedMs / MINUTE_MS),
    });
  }
}

/** What came of one attempt to send a waiting mail. */
export type WaitingAttempt =
  /** Sent, or another process has it. */
  | { state: "done" }
  /** Nothing was handed over. `byServer`: the mail server itself said no. */
  | { state: "later"; error: string; retryAfterMs: number; byServer: boolean }
  /** The mail server or a rule of ours refuses this mail for good. */
  | { state: "refused"; error: string }
  /** Handed over, and the answer got lost. */
  | { state: "unconfirmed" };

/** Send everything that is due. Both servers may run this at the same time. */
export async function sendDueMails(
  attempt: (claimed: ClaimedMail) => Promise<WaitingAttempt>,
  logger: EndpointLogger,
  signal: AbortSignal,
): Promise<void> {
  await closeUnconfirmed(logger);
  while (!signal.aborted) {
    const now = Date.now();
    const claimed = await claimDueMail(new Date(now));
    if (!claimed) {
      return;
    }
    const { id, kind, mail } = claimed;
    const expired =
      mail.validUntil !== undefined &&
      Date.parse(mail.validUntil) - now < SHORTEST_USE_MS;
    if (expired || now - Date.parse(mail.since) > GIVE_UP_AFTER_MS) {
      const reason = expired
        ? "Its code or link ran out while it waited"
        : "The mail server did not take it for a day";
      if (await closeMail(id, reason)) {
        logger.error("App mail was not sent in time", {
          kind,
          emailId: id,
          reason,
          attempts: claimed.attempts,
        });
      }
      continue;
    }
    const result = await attempt(claimed);
    if (result.state === "refused") {
      if (await closeMail(id, result.error)) {
        logger.error("Waiting mail was refused for good", {
          kind,
          emailId: id,
        });
      }
      continue;
    }
    if (result.state === "unconfirmed") {
      await closeUnconfirmed(logger, id);
      continue;
    }
    if (result.state === "later") {
      await waitOn(claimed, result.error, result.retryAfterMs, logger);
      if (result.byServer) {
        // The next mail would meet the same answer.
        return;
      }
    }
  }
}
