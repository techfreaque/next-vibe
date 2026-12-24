import "server-only";

import { and, desc, eq, gt, gte, like, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import {
  CARD_TESTING_MIN_FAILURES,
  CARD_TESTING_WINDOW_HOURS,
} from "../attempt-activity";
import { WHOP_PAYMENT_PREFIX, whopPaymentData } from "../provider-evidence";
import {
  SAVED_CARD_WATCH_MAX_EMAILS,
  SAVED_CARD_WATCH_WINDOW_HOURS,
} from "./policy";

const checks = sql`(${whopPaymentData}->'verification_checks')`;

/**
 * Emails of accounts that signed up inside the watch window and paid with a
 * typed-in card whose address check failed (fully or partly) without 3DS.
 * Both the address the buyer used at Whop and our account email: the
 * saved-card rule matches Whop's `customer_email`.
 */
export async function loadSavedCardWatchEmails(
  now: Date = new Date(),
): Promise<string[]> {
  const [avsEmails, testingEmails] = await Promise.all([
    loadAvsWatchEmails(now),
    loadCardTestingWatchEmails(now),
  ]);
  return [...new Set([...avsEmails, ...testingEmails])]
    .toSorted()
    .slice(0, SAVED_CARD_WATCH_MAX_EMAILS);
}

/**
 * Accounts with at least CARD_TESTING_MIN_FAILURES failed Whop card attempts
 * inside the card-testing window. The next payment they authorize is held,
 * so a card-testing run that finally succeeds is voided (no fees) when the
 * score is CLEAR instead of being captured and refunded afterwards.
 */
async function loadCardTestingWatchEmails(now: Date): Promise<string[]> {
  const since = new Date(now.getTime() - CARD_TESTING_WINDOW_HOURS * 3600_000);
  const rows = await db
    .select({ email: sql<string>`lower(${users.email})` })
    .from(paymentTransactions)
    .innerJoin(users, eq(users.id, paymentTransactions.userId))
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.status, PaymentStatus.FAILED),
        gte(paymentTransactions.createdAt, since),
      ),
    )
    .groupBy(users.email)
    .having(sql`count(*) >= ${CARD_TESTING_MIN_FAILURES}`)
    .limit(SAVED_CARD_WATCH_MAX_EMAILS);
  return rows.flatMap((row) => (row.email.includes("@") ? [row.email] : []));
}

async function loadAvsWatchEmails(now: Date): Promise<string[]> {
  const since = new Date(
    now.getTime() - SAVED_CARD_WATCH_WINDOW_HOURS * 3600_000,
  );
  const rows = await db
    .select({
      whopEmail: sql<
        string | null
      >`lower(${whopPaymentData}->>'customer_email')`,
      accountEmail: sql<string>`lower(${users.email})`,
    })
    .from(paymentWebhooks)
    .innerJoin(
      paymentTransactions,
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(
          paymentTransactions.providerPaymentIntentId,
          sql`substr(${paymentWebhooks.providerEventId}, ${WHOP_PAYMENT_PREFIX.length + 1})`,
        ),
      ),
    )
    .innerJoin(users, eq(users.id, paymentTransactions.userId))
    .where(
      and(
        like(paymentWebhooks.providerEventId, `${WHOP_PAYMENT_PREFIX}%`),
        eq(paymentWebhooks.eventType, "checkout.session.completed"),
        gt(users.createdAt, since),
        sql`${whopPaymentData}->>'payment_method_type' = 'card'`,
        sql`coalesce((${whopPaymentData}->>'three_ds_verified')::boolean, false) = false`,
        sql`'FAIL' in (upper(${checks}->>'address_line1'), upper(${checks}->>'zip_code'))`,
      ),
    )
    .orderBy(desc(paymentWebhooks.createdAt))
    .limit(SAVED_CARD_WATCH_MAX_EMAILS);
  const emails = new Set<string>();
  for (const row of rows) {
    for (const email of [row.whopEmail, row.accountEmail]) {
      if (
        email &&
        email.includes("@") &&
        emails.size < SAVED_CARD_WATCH_MAX_EMAILS
      ) {
        emails.add(email);
      }
    }
  }
  return [...emails].toSorted();
}
