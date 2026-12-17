import "server-only";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { recipientDeliveryFailures } from "./db";

export type RecipientDeliveryEvidence =
  | { source: "smtp-reply"; responseCode: number }
  | {
      source: "lifecycle-report" | "signup-report" | "outbound-report";
      reason: string;
      temporary: boolean;
      delayed: boolean;
      matchMethod: "message-id" | "subject-and-date" | "challenge-id";
    };

export function normalizeRecipientAddress(email: string): string {
  return email.trim().toLowerCase();
}

export async function hasRecipientDeliveryFailure(
  email: string,
  reader: Pick<typeof db, "select"> = db,
): Promise<boolean> {
  const [failure] = await reader
    .select({ firstFailedAt: recipientDeliveryFailures.firstFailedAt })
    .from(recipientDeliveryFailures)
    .where(
      eq(recipientDeliveryFailures.email, normalizeRecipientAddress(email)),
    )
    .limit(1);
  return failure !== undefined;
}

/** The first matched failure suppresses subsequent automated mail for the address. */
export async function recordRecipientDeliveryFailure(
  email: string,
  receivedAt: Date,
  tx?: DbTransaction,
  logger?: EndpointLogger,
  evidence?: RecipientDeliveryEvidence,
): Promise<void> {
  const normalized = normalizeRecipientAddress(email);
  const [inserted] = await (tx ?? db)
    .insert(recipientDeliveryFailures)
    .values({
      email: normalized,
      firstFailedAt: receivedAt,
    })
    .onConflictDoNothing()
    .returning({ firstFailedAt: recipientDeliveryFailures.firstFailedAt });
  if (inserted) {
    // The suppression is the handling: a mistyped or abandoned address is
    // the recipient's state, not a fault (prod 2026-12-17: gamil.com,
    // gmil.com, a full mailbox, six warn rows, one per domain).
    logger?.info(OperationalOutcome.RECIPIENT_DELIVERY_SUPPRESSED, {
      domain: /@([a-z0-9][a-z0-9.-]*)$/i.exec(normalized)?.[1] ?? null,
      ...evidence,
    });
  }
}

/** Limit synchronous suppression to recipient replies, excluding sender-policy failures. */
export function isSmtpRecipientFailure(
  error: Error,
): error is Error & { responseCode: number } {
  if (
    !("responseCode" in error) ||
    typeof error.responseCode !== "number" ||
    error.responseCode < 400 ||
    error.responseCode >= 600 ||
    !("command" in error)
  ) {
    return false;
  }
  const response =
    "response" in error && typeof error.response === "string"
      ? error.response
      : "";
  if (/\b(?:[45]\.7\.\d+|S3150)\b/i.test(response)) {
    return false;
  }
  // RCPT TO can fail for relay policy, an invalid command sequence, or a size
  // limit. A permanent SMTP reply alone does not establish a bad address.
  return (
    (error.command !== "MAIL FROM" && /\b[45]\.2\.2\b/.test(response)) ||
    (error.responseCode >= 500 &&
      error.command === "RCPT TO" &&
      /\b5\.1\.(?:1|3|6|10)\b|\buser unknown\b|\b(?:recipient|mailbox|account).{0,70}(?:not found|does not exist|doesn.t exist)\b/i.test(
        response,
      ))
  );
}
