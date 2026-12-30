/**
 * What a mail may say about the reader's own plan: when it ends, and what
 * keeping it costs.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  getSubscriptionTiers,
  getTierProductForPlan,
} from "@/products/repository-client";
import { subscriptions } from "@/subscription/db";
import { BillingInterval } from "@/subscription/enum";
import { canKeepPlan } from "@/subscription/keep-plan";
import { isOneTimePlan } from "@/subscription/one-time-plan";
import { formatRenewalCharge } from "@/subscription/planned-change-format";
import { readWhopRenewalCharge } from "@/subscription/renewal-charge";

import type { ContactSnapshot } from "./eligibility";
import { EARLY_CANCEL_HOURS } from "./journeys";

export interface PlanCopyFacts {
  endsAt: Date;
  /** Cancelled within EARLY_CANCEL_HOURS of buying. */
  cancelledEarly: boolean;
  /** Paid once: nothing to keep, it can only be paid again. */
  paidOnce: boolean;
  /** What a further month costs this reader, null when it is not certain. */
  monthlyPrice: string | null;
}

export async function loadPlanCopyFacts(
  snapshot: Pick<ContactSnapshot, "planEnding" | "planEnded">,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<PlanCopyFacts | null> {
  const plan = snapshot.planEnding ?? snapshot.planEnded;
  if (!plan) {
    return null;
  }
  const facts: PlanCopyFacts = {
    endsAt: plan.endsAt,
    cancelledEarly:
      plan.cancelledAt !== null &&
      plan.cancelledAt.getTime() - plan.startedAt.getTime() <
        EARLY_CANCEL_HOURS * 3_600_000,
    paidOnce: false,
    monthlyPrice: null,
  };
  const [row] = snapshot.planEnding
    ? await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.id, plan.subscriptionId))
        .limit(1)
    : [];
  if (!row || row.billingInterval !== BillingInterval.MONTHLY) {
    return row ? { ...facts, paidOnce: isOneTimePlan(row) } : facts;
  }
  if (isOneTimePlan(row)) {
    const product = getTierProductForPlan(row.planId);
    const tier = getSubscriptionTiers(locale).find(
      ({ productId }) => productId === product,
    );
    return { ...facts, paidOnce: true, monthlyPrice: tier?.priceLabel ?? null };
  }
  if (!canKeepPlan(row) || !row.userId || !row.providerSubscriptionId) {
    return facts;
  }
  // Older members keep the price they signed up at, so the price list would lie.
  const charge = await readWhopRenewalCharge({
    userId: row.userId,
    membershipId: row.providerSubscriptionId,
    periodEnd: plan.endsAt,
    askProvider: true,
    logger,
  });
  return {
    ...facts,
    monthlyPrice: charge && formatRenewalCharge(charge, locale),
  };
}
