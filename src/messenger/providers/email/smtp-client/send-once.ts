/**
 * Mails that may reach their reader only once, whichever process sends them.
 * The `emails` row is written before the SMTP submission and its id comes from
 * the caller's key, so a second sender finds the first one's record.
 */

import "server-only";

import { and, eq, inArray, isNotNull, isNull, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { v5 as uuidv5 } from "uuid";

import { type Email, emails, type NewEmail } from "../../../messages/db";
import { MessageStatus } from "../../../messages/enum";
import { classifySmtpSubmissionError } from "./submission";

/** The `emails` row of a mail that has a key. */
export const onceMailId = (key: string): string => uuidv5(key, uuidv5.URL);

/** No SMTP submission lasts this long: its process has ended. */
const SUBMISSION_ENDED_MS = 10 * 60 * 1000;

type SendOnceClaim =
  | { state: "claimed"; id: string }
  /** Another process is submitting this mail right now. */
  | { state: "busy" }
  /** Submitted before, waiting by itself, or its outcome was lost. */
  | { state: "closed"; messageId: string };

export async function claimSendOnce(
  key: string,
  row: NewEmail,
  logger: EndpointLogger,
): Promise<SendOnceClaim> {
  const id = onceMailId(key);
  const [claimed] = await db
    .insert(emails)
    .values({
      ...row,
      id,
      status: MessageStatus.PENDING,
      sentAt: null,
      messageId: null,
      createdAt: new Date(),
    })
    .onConflictDoNothing({ target: emails.id })
    .returning({ id: emails.id });
  if (claimed) {
    return { state: "claimed", id };
  }
  const [lost] = await db
    .update(emails)
    .set({
      status: MessageStatus.FAILED,
      error: "The sending process ended before the mail server's answer",
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(emails.id, id),
        eq(emails.status, MessageStatus.PENDING),
        isNull(emails.waitingMail),
        lt(emails.createdAt, new Date(Date.now() - SUBMISSION_ENDED_MS)),
      ),
    )
    .returning({ id: emails.id });
  if (lost) {
    logger.error("Mail left unconfirmed: its sending process ended", {
      emailId: id,
      template: row.templateId ?? row.templateName ?? null,
    });
  }
  const [stored] = await db
    .select({
      status: emails.status,
      messageId: emails.messageId,
      waitingMail: emails.waitingMail,
    })
    .from(emails)
    .where(eq(emails.id, id));
  if (stored?.waitingMail) {
    return { state: "closed", messageId: stored.waitingMail.messageId };
  }
  return !stored || stored.status === MessageStatus.PENDING
    ? { state: "busy" }
    : { state: "closed", messageId: stored.messageId ?? "" };
}

/** The mail server refused the mail or was never reached: it may be sent later. */
export async function releaseSendOnce(id: string): Promise<void> {
  await db
    .delete(emails)
    .where(and(eq(emails.id, id), eq(emails.status, MessageStatus.PENDING)));
}

export function mailWasNotSubmitted(error: Error): boolean {
  return (
    classifySmtpSubmissionError(error).kind === "definite" ||
    ("syscall" in error &&
      (error.syscall === "connect" || error.syscall === "getaddrinfo"))
  );
}

/** Nothing was handed over, and the mail server may take it later. */
export function mailIsRefusedForNow(error: Error): boolean {
  const submission = classifySmtpSubmissionError(error);
  return submission.kind === "definite"
    ? submission.retryable
    : mailWasNotSubmitted(error);
}

/** A prepared mail can be recovered. An SMTP attempt with a lost reply cannot. */
export interface RecoverableMail {
  key: string;
  resourceId: string;
  purpose: string;
  locale: string;
  retryId?: string;
  retryDefinite?: boolean;
}

export const unconfirmedMailCutoff = (): Date =>
  new Date(Date.now() - SUBMISSION_ENDED_MS);

export function recoverableMailGap(
  row: Pick<
    Email,
    "messageId" | "nextAttemptAt" | "sentAt" | "status" | "updatedAt"
  >,
): "retryable" | "uncertain" | null {
  if (
    row.sentAt ||
    // It goes out by itself (waiting/repository.ts).
    row.nextAttemptAt ||
    (row.status !== MessageStatus.PENDING &&
      row.status !== MessageStatus.FAILED)
  ) {
    return null;
  }
  if (row.updatedAt >= unconfirmedMailCutoff()) {
    return null;
  }
  return row.messageId === null ? "retryable" : "uncertain";
}

type RecoverableClaim =
  | { state: "ready"; rowId: string; retry: boolean }
  | { state: "accepted"; messageId: string }
  | { state: "unavailable" };

export async function recordRecoverableMail(
  mail: RecoverableMail,
  row: NewEmail,
  tx: Pick<typeof db, "insert"> = db,
): Promise<string | undefined> {
  const id = onceMailId(mail.key);
  const [inserted] = await tx
    .insert(emails)
    .values({
      ...row,
      id,
      messageId: null,
      sentAt: null,
      status: MessageStatus.PENDING,
      metadata: {
        ...row.metadata,
        recoverableResourceId: mail.resourceId,
        recoverablePurpose: mail.purpose,
        recoverableKey: mail.key,
      },
      locale: mail.locale,
    })
    .onConflictDoNothing({ target: emails.id })
    .returning({ id: emails.id });
  return inserted?.id;
}

export async function prepareRecoverableMail(
  mail: RecoverableMail,
  recipient: string,
): Promise<RecoverableClaim> {
  const id = onceMailId(mail.key);
  if (mail.retryId && mail.retryId !== id) {
    return { state: "unavailable" };
  }

  const [stored] = await db.select().from(emails).where(eq(emails.id, id));
  if (
    !stored ||
    stored.recipientEmail.toLowerCase() !== recipient.toLowerCase()
  ) {
    return { state: "unavailable" };
  }
  if (
    stored.messageId &&
    (stored.sentAt || stored.status === MessageStatus.BOUNCED)
  ) {
    return { state: "accepted", messageId: stored.messageId };
  }
  const retry = Boolean(
    mail.retryId ||
    (mail.retryDefinite && stored.status === MessageStatus.FAILED),
  );
  if (retry && recoverableMailGap(stored) === "retryable") {
    return { state: "ready", rowId: id, retry: true };
  }
  if (
    !retry &&
    stored.senderEmail === "" &&
    stored.status === MessageStatus.PENDING &&
    stored.messageId === null
  ) {
    return { state: "ready", rowId: id, retry: false };
  }
  return { state: "unavailable" };
}

/** Write the Message-ID before crossing the SMTP boundary. Only one caller can do so. */
export async function beginRecoverableSubmission(
  id: string,
  messageId: string,
  retry: boolean,
  row?: Pick<
    NewEmail,
    | "subject"
    | "senderEmail"
    | "senderName"
    | "accountId"
    | "bodyText"
    | "bodyHtml"
  >,
  envelopeId?: string,
  /** Only while it still waits: a replaced or expired mail stays unsent. */
  waiting = false,
): Promise<boolean> {
  const [claimed] = await db
    .update(emails)
    .set({
      ...row,
      messageId,
      status: MessageStatus.PENDING,
      updatedAt: new Date(),
      ...(envelopeId && {
        metadata: sql`(coalesce(${emails.metadata}::jsonb, '{}'::jsonb) || jsonb_build_object('smtpEnvelopeId', ${envelopeId}::text))::json`,
      }),
    })
    .where(
      and(
        eq(emails.id, id),
        isNull(emails.sentAt),
        isNull(emails.messageId),
        inArray(emails.status, [MessageStatus.PENDING, MessageStatus.FAILED]),
        retry ? lt(emails.updatedAt, unconfirmedMailCutoff()) : undefined,
        waiting ? isNotNull(emails.waitingMail) : undefined,
      ),
    )
    .returning({ id: emails.id });
  return claimed !== undefined;
}

export async function recordRecoverableRejection(
  id: string,
  messageId: string,
  error: string,
): Promise<void> {
  await db
    .update(emails)
    .set({
      status: MessageStatus.FAILED,
      messageId: null,
      error,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(emails.id, id),
        eq(emails.messageId, messageId),
        eq(emails.status, MessageStatus.PENDING),
        isNull(emails.sentAt),
      ),
    );
}
