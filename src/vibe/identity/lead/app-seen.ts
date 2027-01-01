/**
 * Whether our app ever ran for a visitor, seen from the server: the page opened
 * its socket, or its code called an endpoint. A script that only loads the
 * document and posts a form does neither. No tracking request is involved, so
 * an ad blocker or a private window changes nothing.
 */

import "server-only";

import { eq, sql } from "drizzle-orm";

import { trackBackgroundWork } from "../../core/utils/background-work";
import { parseError } from "../../core/utils/parse-error";
import { db } from "../../database";
import { databaseFailureDiagnostics } from "../../database/error-diagnostics";
import type { EndpointLogger } from "../../logger/types";
import { leads } from "./db";

/** Beyond this the memory starts over, and visitors are written again. */
const MAX_REMEMBERED = 100_000;
/** Visitors this process already recorded. */
const recorded = new Set<string>();

/**
 * Calls a script makes to get an account, its free credits and use it. They
 * prove nothing; our pages open their socket and make others first.
 */
const SCRIPTED_PATH =
  /^(?:(?:user\/public\/(?:signup|login)|user\/private\/me|newsletter\/credit-bonus|vibe\/agent\/ai-stream|v1)(?:\/|$)|credits$)/;

/** A code was asked for before the app ever ran for the visitor. */
const UNOPENED_SIGNUP = "signupBeforeAppAt";

/**
 * SQL text: the account signed up without our app ever running for its visitor.
 * It ends as soon as the app runs on any device of the account. `userId` is a
 * SQL expression, never user input.
 */
export function signedUpWithoutAppSql(userId: string): string {
  return `EXISTS (
    SELECT 1 FROM user_lead_links link JOIN leads visitor ON visitor.id = link.lead_id
    WHERE link.user_id = ${userId}
    HAVING bool_or(visitor.metadata ? '${UNOPENED_SIGNUP}')
      AND NOT bool_or(visitor.metadata ? 'appSeenAt' OR visitor.last_engagement_at IS NOT NULL)
  )`;
}

/** Whether the app ever ran for this visitor, this very request included. */
export async function appRanFor(leadId: string): Promise<boolean> {
  if (recorded.has(leadId)) {
    return true;
  }
  const [visitor] = await db
    .select({
      ran: sql<boolean>`coalesce(${leads.metadata} ? 'appSeenAt', false)
        OR ${leads.lastEngagementAt} IS NOT NULL`,
    })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  return visitor?.ran ?? false;
}

/** Remember that this visitor asked for a sign-up code before the app ran. */
export async function markUnopenedSignup(leadId: string): Promise<void> {
  await db.execute(sql`
    UPDATE ${leads} SET metadata = coalesce(metadata, '{}'::jsonb) ||
      jsonb_build_object(${UNOPENED_SIGNUP}::text, ${new Date().toISOString()}::text)
    WHERE id = ${leadId}::uuid AND NOT coalesce(metadata ? ${UNOPENED_SIGNUP}, false)`);
}

/** An account can get a visitor of its own: the mark follows it there. */
export async function carryUnopenedSignup(
  from: string,
  to: string,
): Promise<void> {
  await db.execute(sql`
    UPDATE ${leads} target SET metadata = coalesce(target.metadata, '{}'::jsonb) ||
      jsonb_build_object(${UNOPENED_SIGNUP}::text, source.metadata->>${UNOPENED_SIGNUP})
    FROM ${leads} source
    WHERE source.id = ${from}::uuid AND target.id = ${to}::uuid AND source.id <> target.id
      AND source.metadata ? ${UNOPENED_SIGNUP} AND NOT source.metadata ? 'appSeenAt'
      AND source.last_engagement_at IS NULL`);
}

async function record(leadId: string, logger: EndpointLogger): Promise<void> {
  if (recorded.has(leadId)) {
    return;
  }
  if (recorded.size >= MAX_REMEMBERED) {
    recorded.clear();
  }
  recorded.add(leadId);
  try {
    // `updated_at` stays: it says when a person last did something.
    await db.execute(sql`
      UPDATE ${leads} SET metadata = coalesce(metadata, '{}'::jsonb) ||
        jsonb_build_object('appSeenAt', ${new Date().toISOString()}::text)
      WHERE id = ${leadId}::uuid AND NOT coalesce(metadata ? 'appSeenAt', false)`);
  } catch (error) {
    recorded.delete(leadId);
    logger.warn(
      "Could not record that the app ran, the visitor's next request tries again",
      databaseFailureDiagnostics(parseError(error)),
    );
  }
}

/** The page opened its socket. */
export function appOpenedSocket(leadId: string, logger: EndpointLogger): void {
  trackBackgroundWork(record(leadId, logger));
}

/** Any endpoint a script does not need. Documents and server renders do not count. */
export function appCalledEndpoint(
  leadId: string,
  path: readonly string[],
  logger: EndpointLogger,
): void {
  if (!recorded.has(leadId) && !SCRIPTED_PATH.test(path.join("/"))) {
    trackBackgroundWork(record(leadId, logger));
  }
}
