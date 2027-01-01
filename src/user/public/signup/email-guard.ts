/**
 * Signup email identity lookups.
 * - findUserByEmail: the uniqueness rule. One address (case-folded) = one
 *   account; aliases of that inbox (gmail dots, +tags) may sign up.
 * - findAliasAccounts: other accounts on the same inbox. They are related
 *   accounts and share one free-credit pool (credits/anti-farming/related-pool.ts),
 *   never a signup block.
 * normalizedEmailSql mirrors normalizeEmailForUniqueness (email-identity.ts).
 */

import "server-only";

import {
  and,
  type AnyColumn,
  asc,
  eq,
  gte,
  inArray,
  not,
  type SQL,
  sql,
} from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import {
  emailDomain,
  GMAIL_CANONICAL_DOMAIN,
  GMAIL_DOMAINS,
  normalizeEmailForUniqueness,
} from "./email-identity";

/** SQL twin of normalizeEmailForUniqueness over users.email (or another email column) */
export function normalizedEmailSql(
  column: AnyColumn = users.email,
): SQL<string> {
  const e = sql`lower(btrim(${column}))`;
  const local = sql`split_part(split_part(${e}, '@', 1), '+', 1)`;
  const domain = sql`substr(${e}, strpos(${e}, '@') + 1)`;
  return sql<string>`(CASE
    WHEN strpos(${e}, '@') = 0 THEN ${e}
    WHEN ${domain} IN ('gmail.com', 'googlemail.com') THEN replace(${local}, '.', '') || '@gmail.com'
    ELSE ${local} || '@' || ${domain}
  END)`;
}

/** The uniqueness key: the address case-folded and trimmed */
export function caseFoldedEmailSql(
  column: AnyColumn = users.email,
): SQL<string> {
  return sql<string>`lower(btrim(${column}))`;
}

/**
 * The row holds the address a delivery report names. Google reports a
 * googlemail.com recipient as gmail.com (prod 2026-12-31), so both domains
 * count as one. Dots and plus tags are reported as mailed and stay exact.
 */
export function reportedRecipientSql(
  column: AnyColumn,
  recipient: string,
): SQL {
  const address = recipient.trim().toLowerCase();
  const at = address.lastIndexOf("@");
  const forms = GMAIL_DOMAINS.includes(address.slice(at + 1))
    ? GMAIL_DOMAINS.map((domain) => `${address.slice(0, at)}@${domain}`)
    : [address];
  return inArray(caseFoldedEmailSql(column), forms);
}

/** Domains that can hold an alias of this address (uses users_email_domain_created_idx) */
function inboxDomainFilter(email: string): SQL | undefined {
  const domain = emailDomain(email);
  if (!domain) {
    return undefined;
  }
  const normalizedDomain = normalizeEmailForUniqueness(email).split("@")[1];
  const domains =
    normalizedDomain === GMAIL_CANONICAL_DOMAIN ? [...GMAIL_DOMAINS] : [domain];
  return inArray(sql`lower(split_part(${users.email}, '@', 2))`, domains);
}

/**
 * The account registered under exactly this address (case-folded), or null.
 * excludeUserId skips the caller's own account (email change).
 */
export async function findUserByEmail(
  email: string,
  excludeUserId: string | null,
): Promise<{ id: string; email: string } | null> {
  const match = and(
    inboxDomainFilter(email),
    eq(caseFoldedEmailSql(), email.trim().toLowerCase()),
  );
  const [row] = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(excludeUserId ? and(match, not(eq(users.id, excludeUserId))) : match)
    .limit(1);
  return row ?? null;
}

/**
 * Other accounts on the same inbox (normalized email), oldest first.
 * excludeUserId skips the account being resolved.
 */
export async function findAliasAccounts(
  email: string,
  excludeUserId: string | null,
  reader: Pick<typeof db, "select"> = db,
): Promise<Array<{ id: string; createdAt: Date }>> {
  const match = and(
    inboxDomainFilter(email),
    eq(normalizedEmailSql(), normalizeEmailForUniqueness(email)),
  );
  return await reader
    .select({ id: users.id, createdAt: users.createdAt })
    .from(users)
    .where(excludeUserId ? and(match, not(eq(users.id, excludeUserId))) : match)
    .orderBy(asc(users.createdAt), asc(users.id));
}

/** An account on the same inbox was created, with a confirmed address, since then. */
export async function inboxConfirmedSince(
  reader: Pick<typeof db, "select">,
  email: string,
  since: Date,
): Promise<boolean> {
  const [row] = await reader
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        inboxDomainFilter(email),
        gte(users.createdAt, since),
        eq(users.emailVerified, true),
        eq(normalizedEmailSql(), normalizeEmailForUniqueness(email)),
      ),
    )
    .limit(1);
  return row !== undefined;
}
