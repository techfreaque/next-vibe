/**
 * Mails that may reach their reader only once, whichever process sends them.
 * The `emails` row is written before the SMTP submission and its id comes from
 * the caller's key, so a second sender finds the first one's record.
 */

import "server-only";

import { and, eq, lt } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { v5 as uuidv5 } from "uuid";

import { emails, type NewEmail } from "../../../messages/db";
import { MessageStatus } from "../../../messages/enum";
import { classifySmtpSubmissionError } from "./submission";

/** No SMTP submission lasts this long: its process has ended. */
const SUBMISSION_ENDED_MS = 10 * 60 * 1000;

type SendOnceClaim =
  | { state: "claimed"; id: string }
  /** Another process is submitting this mail right now. */
  | { state: "busy" }
  /** Submitted before, or its outcome was lost: never submitted again. */
  | { state: "closed"; messageId: string };

export async function claimSendOnce(
  key: string,
  row: NewEmail,
  logger: EndpointLogger,
): Promise<SendOnceClaim> {
  const id = uuidv5(key, uuidv5.URL);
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
    .select({ status: emails.status, messageId: emails.messageId })
    .from(emails)
    .where(eq(emails.id, id));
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
