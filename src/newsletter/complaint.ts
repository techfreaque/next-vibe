import "server-only";

import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { newsletterSubscriptions } from "./db";
import { NewsletterSubscriptionStatus } from "./enum";

/**
 * A mail provider reported our mail as spam for this address: it never gets
 * marketing mail again, and the running newsletter counts the complaint.
 */
export async function recordNewsletterComplaint(email: string): Promise<void> {
  const now = new Date();
  const updated = await db
    .update(newsletterSubscriptions)
    .set({ status: NewsletterSubscriptionStatus.COMPLAINED, updatedAt: now })
    .where(
      sql`lower(btrim(${newsletterSubscriptions.email})) = ${email.trim().toLowerCase()}`,
    )
    .returning({ id: newsletterSubscriptions.id });
  if (!updated.length) {
    await db
      .insert(newsletterSubscriptions)
      .values({
        email: email.trim().toLowerCase(),
        status: NewsletterSubscriptionStatus.COMPLAINED,
        marketingConsent: false,
        source: "complaint",
      })
      .onConflictDoNothing();
  }
}
