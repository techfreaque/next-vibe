import "server-only";

import { and, eq, gte, lt, not, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { isWaveMember } from "@/credits/anti-farming/signup-waves/members";

import { newsletterSubscriptions, platformNewsletterSubscription } from "../db";

/**
 * People who ticked the newsletter at signup and confirmed their address, and
 * how many of them ended up with a confirmed subscription. Every step in
 * between that loses people shows here. Automated and banned accounts are out.
 */
export async function readSignupNewsletterShare(
  from: Date,
  to: Date,
): Promise<{ ticked: number; joined: number }> {
  const [row] = await db
    .select({
      ticked: sql<number>`count(DISTINCT ${users.id})::int`,
      joined: sql<number>`count(DISTINCT ${users.id}) FILTER (WHERE ${newsletterSubscriptions.confirmedAt} IS NOT NULL)::int`,
    })
    .from(users)
    .leftJoin(
      newsletterSubscriptions,
      and(
        platformNewsletterSubscription,
        eq(newsletterSubscriptions.userId, users.id),
      ),
    )
    .where(
      and(
        gte(users.createdAt, from),
        lt(users.createdAt, to),
        eq(users.marketingConsent, true),
        eq(users.emailVerified, true),
        eq(users.isBanned, false),
        not(isWaveMember()),
      ),
    );
  return row ?? { ticked: 0, joined: 0 };
}
