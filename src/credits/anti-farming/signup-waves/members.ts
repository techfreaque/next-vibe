/**
 * Who belongs to an automated signup wave, for everything that writes to new
 * accounts. Such an account gets the mails it asks for (codes, resets) and no
 * other: no welcome, no list mail, no journey, no newsletter.
 *
 * An account that paid or was used on two days has left its wave and gets every
 * mail again, and so has every account of a wave that a person undid.
 */

import "server-only";

import { and, eq, exists, inArray, type SQL, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  automatedSignupsSql,
  signupCrowdSql,
} from "@/leads/analytics/automated-signups-sql";
import { caseFoldedEmailSql } from "@/user/public/signup/email-guard";

import { freePoolClaims } from "../db";
import { protectionEnv } from "../env";
import { waveClaimsIn } from "../personal-links";

/** SQL condition: the row of `users` is marked as a wave account. */
export function isWaveMember(): SQL {
  return exists(
    db
      .select({ id: freePoolClaims.id })
      .from(freePoolClaims)
      .where(
        and(
          waveClaimsIn(new Date()),
          eq(freePoolClaims.poolKey, sql`'user:' || ${users.id}`),
        ),
      ),
  );
}

/** Addresses of wave accounts, among these (trimmed, lower case) or all. */
export async function waveMemberEmails(
  addresses?: readonly string[],
): Promise<string[]> {
  if (addresses?.length === 0) {
    return [];
  }
  const address = caseFoldedEmailSql(users.email);
  const rows = await db
    .select({ address: sql<string>`${address}` })
    .from(users)
    .where(and(addresses && inArray(address, [...addresses]), isWaveMember()));
  return rows.map((row) => row.address);
}

/** The mails of one signup ask within seconds of each other. */
const ANSWER_TTL_MS = 60_000;
const MAX_ANSWERS = 1000;
const answers = new Map<
  string,
  { inWave: Promise<boolean>; expiresAt: number }
>();

/**
 * Whether this account, created a moment ago, is part of a wave. The job marks
 * members every quarter of an hour, the mails of a signup go out at once.
 * An error counts as no: a person must not miss a mail over it.
 */
export function signedUpInWave(
  userId: string,
  logger: EndpointLogger,
): Promise<boolean> {
  const known = answers.get(userId);
  if (known && known.expiresAt > Date.now()) {
    return known.inWave;
  }
  if (answers.size >= MAX_ANSWERS) {
    answers.clear();
  }
  const inWave = findInWave(userId, logger);
  answers.set(userId, { inWave, expiresAt: Date.now() + ANSWER_TTL_MS });
  return inWave;
}

async function findInWave(
  userId: string,
  logger: EndpointLogger,
): Promise<boolean> {
  if (protectionEnv.FREE_RELATED_POOL_MODE !== "enforce") {
    return false;
  }
  try {
    const [account] = await db
      .select({ id: users.id, createdAt: users.createdAt })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!account) {
      return false;
    }
    const { rows: crowd } = await db.execute<{ crowd: boolean }>(
      sql`SELECT crowd FROM (${sql.raw(signupCrowdSql(`'${account.id}'`))}) signups`,
    );
    if (!crowd[0]?.crowd) {
      return false;
    }
    // Dates lose the microseconds of the row, so look at its millisecond.
    const at = account.createdAt.toISOString();
    const { rows } = await db.execute<{ found: boolean }>(
      sql`SELECT EXISTS (SELECT 1 FROM (${sql.raw(
        automatedSignupsSql(
          `timestamp '${at}'`,
          `(timestamp '${at}' + interval '1 millisecond')`,
        ),
      )}) wave WHERE wave.user_id = ${account.id}) AS found`,
    );
    return rows[0]?.found;
  } catch (error) {
    logger.error("Signup wave check failed", parseError(error), { userId });
    return false;
  }
}
