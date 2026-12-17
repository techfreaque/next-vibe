import "server-only";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { recipientDeliveryFailures } from "./db";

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
    logger?.warn("Recipient email delivery suppressed", {
      domain: /@([a-z0-9][a-z0-9.-]*)$/i.exec(normalized)?.[1] ?? null,
    });
  }
}

/** Limit synchronous suppression to recipient replies, excluding sender-policy failures. */
export function isSmtpRecipientFailure(error: Error): boolean {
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
  return (
    /\b[45]\.2\.2\b/.test(response) ||
    (error.responseCode >= 500 &&
      error.command === "RCPT TO" &&
      !/\b(?:[45]\.7\.\d+|S3150)\b/i.test(response))
  );
}
