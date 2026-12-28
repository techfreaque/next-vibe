/**
 * What a member's card is charged at the next renewal, in the currency it is
 * charged in. The one source for the subscription page and the reminder mail.
 *
 * The charge comes from Whop: the membership's renewal price and the currency
 * of its variant. Our payment rows can't answer this, they hold the amount
 * Whop settled with us (a $8 plan is stored as about 7.46 EUR), and the price
 * list only knows the currency of the page being read.
 *
 * The answer is kept on the membership's latest payment for the running
 * period, so Whop is asked once per period. When a part can't be verified the
 * result is null and callers show the date alone.
 */

import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import {
  getWhopPlanChangeMembership,
  getWhopVariant,
  type WhopMembership,
  whopMoneyToMinor,
  type WhopVariant,
} from "@/payment/providers/whop/api";

import {
  type RenewalCharge,
  renewalChargeSchema,
} from "./planned-change-schema";

const STORE_KEY = "renewalCharge";

/** `charge` null = asked, and Whop's data does not settle the amount. */
const storedSchema = z.object({
  at: z.iso.datetime(),
  charge: renewalChargeSchema.nullable(),
});

const toSecond = (time: number): number => Math.floor(time / 1000);

/** The fixed price this membership renews at, null when it is not certain. */
export function renewalChargeOf(
  membership: WhopMembership,
  variant: WhopVariant,
): RenewalCharge | null {
  const price = membership.renewal_price;
  const amountMinor = whopMoneyToMinor(price);
  const currency = variant.currency?.toUpperCase();
  const priceCurrency =
    price !== null && typeof price === "object" ? price.currency : undefined;
  if (
    membership.promo_code_id ||
    variant.billing_type !== "renewal" ||
    variant.adaptive_pricing_enabled !== false ||
    variant.tax_type !== "inclusive" ||
    (priceCurrency && priceCurrency.toUpperCase() !== currency)
  ) {
    return null;
  }
  const parsed = renewalChargeSchema.safeParse({ currency, amountMinor });
  return parsed.success ? parsed.data : null;
}

export async function readWhopRenewalCharge(params: {
  userId: string;
  membershipId: string;
  periodEnd: Date;
  /** False reads only what is stored, without asking Whop. */
  askProvider: boolean;
  logger: EndpointLogger;
}): Promise<RenewalCharge | null> {
  const { userId, membershipId, periodEnd, askProvider, logger } = params;
  const [anchor] = await db
    .select({
      id: paymentTransactions.id,
      stored: sql<
        (typeof paymentTransactions.$inferSelect)["metadata"]
      >`${paymentTransactions.metadata}->${STORE_KEY}::text`,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.mode, CheckoutMode.SUBSCRIPTION),
        inArray(paymentTransactions.status, [
          PaymentStatus.SUCCEEDED,
          PaymentStatus.REFUNDED,
        ]),
        sql`${paymentTransactions.metadata}->>'subscriptionId' = ${membershipId}`,
      ),
    )
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(1);
  const stored = storedSchema.safeParse(anchor?.stored);
  if (
    stored.success &&
    toSecond(Date.parse(stored.data.at)) === toSecond(periodEnd.getTime())
  ) {
    return stored.data.charge;
  }
  if (!askProvider) {
    return null;
  }

  const membership = await getWhopPlanChangeMembership(membershipId);
  const variant =
    membership.ok && membership.data.variant_id
      ? await getWhopVariant(membership.data.variant_id)
      : null;
  if (!membership.ok || !variant?.ok) {
    logger.error("Could not read the renewal price from Whop", {
      membershipId,
      status: membership.ok
        ? variant && !variant.ok
          ? variant.status
          : null
        : membership.status,
    });
    return null;
  }
  const at = Date.parse(membership.data.current_period_end ?? "");
  // Our row and Whop disagree about the period: the answer belongs to another
  // renewal date than the one being shown.
  if (toSecond(at) !== toSecond(periodEnd.getTime())) {
    return null;
  }
  const charge = renewalChargeOf(membership.data, variant.data);
  if (anchor) {
    await db
      .update(paymentTransactions)
      .set({
        metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || jsonb_build_object(${STORE_KEY}::text, ${JSON.stringify({ at: new Date(at).toISOString(), charge })}::jsonb)`,
      })
      .where(eq(paymentTransactions.id, anchor.id));
  }
  return charge;
}
