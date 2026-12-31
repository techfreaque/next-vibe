import "server-only";

import { sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { accountInRealUseSql } from "@/leads/analytics/automated-signups-sql";

import { usesForwardingMx } from "./disposable-mx";

/**
 * Hourly codes for a forwarding domain nobody here has used yet. One owner can
 * give such a domain any number of addresses, and every code spends the
 * hourly limit of our mailbox that all other people need.
 */
export const MAX_NEW_MAIL_DOMAIN_SENDS = 3;

const KNOWN_TTL_MS = 6 * 60 * 60 * 1000;
const UNKNOWN_TTL_MS = 60 * 1000;
const MAX_ENTRIES = 5000;
const answers = new Map<string, { known: boolean; expiresAt: number }>();

/** Whether an account on this domain paid or came back on another day. */
async function hasRealUsers(
  domain: string,
  reader: Pick<typeof db, "execute">,
): Promise<boolean> {
  const cached = answers.get(domain);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.known;
  }
  const result = await reader.execute<{ known: boolean }>(sql`
    SELECT EXISTS (
      SELECT 1 FROM users account
      WHERE lower(split_part(account.email, '@', 2)) = ${domain}
        AND ${sql.raw(accountInRealUseSql("account.id"))}
    ) AS known`);
  const known = result.rows[0]?.known ?? false;
  if (answers.size >= MAX_ENTRIES) {
    answers.clear();
  }
  answers.set(domain, {
    known,
    expiresAt: Date.now() + (known ? KNOWN_TTL_MS : UNKNOWN_TTL_MS),
  });
  return known;
}

/** Budget scope of a domain that has to earn trust first, otherwise null. */
export async function newMailDomainScope(
  domain: string,
  reader: Pick<typeof db, "execute">,
): Promise<string | null> {
  const normalized = domain.toLowerCase().replace(/\.$/, "");
  return (await usesForwardingMx(normalized)) &&
    !(await hasRealUsers(normalized, reader))
    ? `maildomain:${normalized}`
    : null;
}
