/**
 * Platform users as contacts. A registered user account already is a contact
 * of the company that sells the platform (the company with active payment
 * accounting offers): the Contacts app reads the users table directly, never
 * a copied contact_partners row. Paying is a fact of payment_transactions,
 * the subscription state comes from the subscriptions table.
 */

import "server-only";

import { and, eq, inArray, type SQL, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import type { db } from "next-vibe/database";

import { paymentAccountingOffers } from "@/payment/accounting/db";
import { paymentTransactions } from "@/payment/db";
import { PaymentStatus } from "@/payment/enum";
import { subscriptions } from "@/subscription/db";
import { SubscriptionStatus } from "@/subscription/enum";

import { PartnerSubscription } from "../../enum";

type Reader = Pick<typeof db, "select" | "selectDistinct">;

/** Of these companies, the ones that sell the platform (active offers). */
export async function platformSellerCompanyIds(
  reader: Reader,
  companyIds: readonly string[],
): Promise<string[]> {
  if (companyIds.length === 0) {
    return [];
  }
  const rows = await reader
    .selectDistinct({ companyId: paymentAccountingOffers.companyId })
    .from(paymentAccountingOffers)
    .where(
      and(
        inArray(paymentAccountingOffers.companyId, [...companyIds]),
        eq(paymentAccountingOffers.active, true),
      ),
    );
  return rows.map((row) => row.companyId).toSorted();
}

/** True when the account ever completed a payment (refunded ones count). */
export function userPaidSql(userId: AnyPgColumn | SQL): SQL<boolean> {
  return sql<boolean>`exists (
    select 1 from ${paymentTransactions}
    where ${paymentTransactions.userId} = ${userId}
      and ${paymentTransactions.status} in (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED})
  )`;
}

const LIVE_STATUSES = sql`(${SubscriptionStatus.ACTIVE}, ${SubscriptionStatus.TRIALING}, ${SubscriptionStatus.PAST_DUE})`;

/**
 * Subscription state of the account: running, canceled (ended or ending at
 * the period end) or none. Null when there is no account.
 */
export function userSubscriptionSql(
  userId: AnyPgColumn | SQL,
): SQL<string | null> {
  return sql<
    string | null
  >`case when ${userId} is null then null else coalesce((
    select case
      when ${subscriptions.status} in ${LIVE_STATUSES}
        and not ${subscriptions.cancelAtPeriodEnd}
        and ${subscriptions.cancelAt} is null
      then ${PartnerSubscription.ACTIVE}
      when ${subscriptions.status} in ${LIVE_STATUSES}
        or ${subscriptions.status} = ${SubscriptionStatus.CANCELED}
      then ${PartnerSubscription.CANCELED}
      else ${PartnerSubscription.NONE}
    end
    from ${subscriptions}
    where ${subscriptions.userId} = ${userId}
    limit 1
  ), ${PartnerSubscription.NONE}) end`;
}
