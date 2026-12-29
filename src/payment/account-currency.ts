/**
 * The currency an account pays its plan in. Prices follow it on every page,
 * and so does the checkout: a page address says which language someone reads,
 * not what their card is billed in.
 *
 * Whop payment rows can't answer this, they hold the amount Whop settled with
 * us (a $8 plan is stored in euros). The variant the member bought can; its
 * currency never changes, so it is asked once and kept on the payment.
 */

import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { priceLocaleFor } from "@/products/price-locale";

import { paymentTransactions } from "./db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "./enum";
import {
  getWhopPlanChangeMembership,
  getWhopVariant,
} from "./providers/whop/api";

const STORE_KEY = "chargeCurrency";

const storedSchema = z.string().length(3);

/** Null without a plan payment, or while Whop has not answered. */
export async function readAccountCurrency(params: {
  userId: string;
  /** False reads only what is stored, without asking Whop. */
  askProvider: boolean;
  logger: EndpointLogger;
}): Promise<string | null> {
  const { userId, askProvider, logger } = params;
  const [last] = await db
    .select({
      id: paymentTransactions.id,
      provider: paymentTransactions.provider,
      currency: paymentTransactions.currency,
      membershipId: sql<
        string | null
      >`${paymentTransactions.metadata}->>'subscriptionId'`,
      stored: sql<
        string | null
      >`${paymentTransactions.metadata}->>${STORE_KEY}::text`,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.mode, CheckoutMode.SUBSCRIPTION),
        inArray(paymentTransactions.status, [
          PaymentStatus.SUCCEEDED,
          PaymentStatus.REFUNDED,
        ]),
      ),
    )
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(1);
  if (!last) {
    return null;
  }
  if (last.provider !== PaymentProvider.WHOP) {
    return last.currency;
  }
  const stored = storedSchema.safeParse(last.stored);
  if (stored.success) {
    return stored.data;
  }
  if (!askProvider || !last.membershipId) {
    return null;
  }
  const membership = await getWhopPlanChangeMembership(last.membershipId);
  const variant =
    membership.ok && membership.data.variant_id
      ? await getWhopVariant(membership.data.variant_id)
      : null;
  const currency = storedSchema.safeParse(
    variant?.ok ? variant.data.currency?.toUpperCase() : null,
  );
  if (!currency.success) {
    logger.error("Could not read the currency of a plan from Whop", {
      membershipId: last.membershipId,
      status: membership.ok
        ? variant && !variant.ok
          ? variant.status
          : null
        : membership.status,
    });
    return null;
  }
  await db
    .update(paymentTransactions)
    .set({
      metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || jsonb_build_object(${STORE_KEY}::text, ${currency.data}::text)`,
    })
    .where(eq(paymentTransactions.id, last.id));
  return currency.data;
}

/** Where a checkout reads its price: the list the page showed. */
export async function accountPriceLocale(
  userId: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<CountryLanguage> {
  return priceLocaleFor(
    locale,
    await readAccountCurrency({ userId, askProvider: true, logger }),
  );
}
