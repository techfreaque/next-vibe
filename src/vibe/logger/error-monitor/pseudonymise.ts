/**
 * Error log pseudonymisation on account deletion.
 *
 * Error rows are kept for diagnosis (180-day retention, see
 * cleanup/repository.ts), but once an account is deleted they must no longer
 * point at it. Every occurrence of the account id (error_logs message, stack
 * trace and metadata; error_log_daily user id lists) is replaced by ONE random
 * pseudonym per deletion: per-day "affected users" counts stay correct, and
 * the pseudonym links to nothing (it is never stored anywhere else).
 */

import "server-only";

import { randomBytes } from "node:crypto";

import { sql } from "drizzle-orm";

import type { db } from "../../database";
import { errorLogDaily, errorLogs } from "./db";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** `deleted-` + 12 hex chars: visibly not an account id, never a uuid. */
export function createDeletedUserPseudonym(): string {
  return `deleted-${randomBytes(6).toString("hex")}`;
}

export interface ErrorLogPseudonymiseResult {
  pseudonym: string;
  errorLogRows: number;
  dailyRows: number;
}

/**
 * Replace `userId` in every error log row. Runs inside the account-deletion
 * transaction so the account and its log traces go together.
 */
export async function pseudonymiseUserInErrorLogs(
  database: Pick<typeof db, "update">,
  userId: string,
  pseudonym: string = createDeletedUserPseudonym(),
): Promise<ErrorLogPseudonymiseResult> {
  // Only a real uuid is replaced: a malformed id could match unrelated text.
  if (!UUID_PATTERN.test(userId)) {
    return { pseudonym, errorLogRows: 0, dailyRows: 0 };
  }
  // Ids are logged lowercase (uuid columns); match case-insensitively anyway
  // (uuid hex and dashes carry no regex metacharacters).
  const pattern = userId;
  const like = `%${userId.toLowerCase()}%`;

  const logRows = await database
    .update(errorLogs)
    .set({
      message: sql`regexp_replace(${errorLogs.message}, ${pattern}, ${pseudonym}, 'gi')`,
      stackTrace: sql`regexp_replace(${errorLogs.stackTrace}, ${pattern}, ${pseudonym}, 'gi')`,
      metadata: sql`regexp_replace(${errorLogs.metadata}::text, ${pattern}, ${pseudonym}, 'gi')::jsonb`,
    })
    .where(
      sql`(lower(${errorLogs.message}) LIKE ${like}
        OR lower(${errorLogs.stackTrace}) LIKE ${like}
        OR lower(${errorLogs.metadata}::text) LIKE ${like})`,
    )
    .returning({ id: errorLogs.id });

  const dailyRows = await database
    .update(errorLogDaily)
    .set({
      userIds: sql`(
        SELECT COALESCE(jsonb_agg(DISTINCT CASE WHEN lower(v) = ${userId.toLowerCase()} THEN ${pseudonym} ELSE v END), '[]'::jsonb)
        FROM jsonb_array_elements_text(${errorLogDaily.userIds}) v
      )`,
    })
    .where(
      sql`EXISTS (SELECT 1 FROM jsonb_array_elements_text(${errorLogDaily.userIds}) v WHERE lower(v) = ${userId.toLowerCase()})`,
    )
    .returning({ fingerprint: errorLogDaily.fingerprint });

  return {
    pseudonym,
    errorLogRows: logRows.length,
    dailyRows: dailyRows.length,
  };
}
