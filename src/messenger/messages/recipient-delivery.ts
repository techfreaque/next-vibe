import "server-only";

import { db } from "next-vibe/database";

import { recipientDeliveryFailures } from "./db";

export function normalizeRecipientAddress(email: string): string {
  return email.trim().toLowerCase();
}

/** The first matched failure suppresses subsequent automated mail for the address. */
export async function recordRecipientDeliveryFailure(
  email: string,
  receivedAt: Date,
): Promise<void> {
  await db
    .insert(recipientDeliveryFailures)
    .values({
      email: normalizeRecipientAddress(email),
      firstFailedAt: receivedAt,
    })
    .onConflictDoNothing();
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
    (error.command === "RCPT TO" && !/\b[45]\.7\.\d+\b/.test(response))
  );
}
