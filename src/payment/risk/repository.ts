import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  lt,
  lte,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { notSignupCarryover } from "@/credits/usage-filter";
import { minorToUsd } from "@/finance/logic";
import { geoCountryForIp } from "@/leads/geo/lookup";
import { growthJourneys } from "@/leads/growth/db";
import {
  getTierCredits,
  getTierProductForPlan,
} from "@/products/repository-client";
import { subscriptions } from "@/subscription/db";

import { paymentTransactions, paymentWebhooks } from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import { decimalToMinor } from "../money";
import { crossContinentBillingMismatch, knownCountry } from "./geography";
import {
  type CardPaymentEvidence,
  loadStripeEvidence,
  loadWhopEvidence,
  paymentEvidenceDate,
  WHOP_PAYMENT_PREFIX,
  whopPaymentData,
} from "./provider-evidence";
import {
  EARLY_PURCHASE_WINDOW_MINUTES,
  LOW_USAGE_CREDITS,
  type PaymentRiskFacts,
  type PlanPaymentEvidence,
} from "./rules";
import type { CardRisk, PurchaseRisk } from "./signals";
import { usAddressMismatch } from "./us-address";

const LADDER_WINDOW_MS = EARLY_PURCHASE_WINDOW_MINUTES * 60_000;

export async function loadBillingCountries(
  userId: string,
  logger: EndpointLogger,
): Promise<Array<string | null>> {
  const [[journey], [lead]] = await Promise.all([
    db
      .select({ country: growthJourneys.firstGeoCountry })
      .from(growthJourneys)
      .where(eq(growthJourneys.userId, userId))
      .limit(1),
    db
      .select({ country: leads.geoCountry, ip: leads.ipAddress })
      .from(userLeadLinks)
      .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
      .where(eq(userLeadLinks.userId, userId))
      .orderBy(asc(userLeadLinks.linkedAt))
      .limit(1),
  ]);
  const firstCountry = knownCountry(journey?.country);
  const leadCountry = knownCountry(lead?.country);
  return [
    leadCountry ??
      (firstCountry ? null : await geoCountryForIp(lead?.ip, logger)),
    firstCountry,
  ];
}

export async function resolveCheckoutCountry(
  evidence: CardPaymentEvidence | undefined,
  logger: EndpointLogger,
): Promise<string | null> {
  return knownCountry(
    await geoCountryForIp(evidence?.checkoutIp, logger, { allowStale: true }),
  );
}

export function cardRisk(
  evidence: CardPaymentEvidence | undefined,
  countries: ReadonlyArray<string | null>,
  checkoutCountry: string | null = null,
): CardRisk | undefined {
  if (!evidence) {
    return undefined;
  }
  const billingCountry = knownCountry(evidence.country);
  const leadCountry =
    countries.map(knownCountry).find((code) => code !== null) ?? null;
  const buyerCountry = checkoutCountry ?? leadCountry;
  return {
    whopScore: evidence.riskScore ?? null,
    threeDsUnverified: evidence.threeDsVerified === false,
    countryMismatch:
      billingCountry !== null &&
      buyerCountry !== null &&
      billingCountry !== buyerCountry,
    crossContinent: crossContinentBillingMismatch(
      billingCountry,
      checkoutCountry,
      leadCountry,
    ),
    addressMismatch: billingCountry === "US" && usAddressMismatch(evidence),
    avsFailed: evidence.avsZipFailed === true,
    avsStreetFailed:
      evidence.avsAddressFailed === true && evidence.avsZipFailed !== true,
    billingNameAnomaly: evidence.billingNameIssue !== undefined,
  };
}

export async function loadConversionWhopEvidence(params: {
  userId: string;
  providerSessionId: string;
  whopPaymentId?: string;
}): Promise<CardPaymentEvidence | undefined> {
  const [payment] = await db
    .select({ id: paymentTransactions.providerPaymentIntentId })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, params.userId),
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.providerSessionId, params.providerSessionId),
        params.whopPaymentId
          ? eq(
              paymentTransactions.providerPaymentIntentId,
              params.whopPaymentId,
            )
          : undefined,
      ),
    )
    .limit(1);
  return payment?.id
    ? (await loadWhopEvidence([payment.id])).get(payment.id)
    : undefined;
}

interface PurchaseAttempt {
  at: Date;
  amountMinor: number;
  currency: string;
}

/** Longest strictly rising sequence of distinct checkouts. */
function risingAttempts(attempts: readonly PurchaseAttempt[]): number {
  const sorted = attempts
    .filter((attempt) => attempt.amountMinor > 0)
    .map((attempt) => {
      const usd = minorToUsd(attempt.amountMinor, attempt.currency);
      return {
        at: attempt.at.getTime(),
        group: usd === null ? attempt.currency : "USD",
        amount: usd ?? attempt.amountMinor,
      };
    })
    // Descending amounts for identical timestamps keep them from counting as a rise.
    .toSorted(
      (left, right) => left.at - right.at || right.amount - left.amount,
    );
  const tailsByCurrency = new Map<string, number[]>();
  let longest = 0;
  for (const { group, amount } of sorted) {
    const tails = tailsByCurrency.get(group) ?? [];
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (tails[middle] < amount) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    tails[low] = amount;
    tailsByCurrency.set(group, tails);
    longest = Math.max(longest, tails.length);
  }
  return longest;
}

interface PaidConversion {
  sessionId: string;
  amountMinor: number;
  currency: string;
  paidAt: Date;
}

export async function loadEarlyPurchaseActivity(
  userId: string,
  signedUpAt: Date,
  asOf: Date,
  conversion?: PaidConversion,
  recoveredAttemptIds: readonly string[] = [],
): Promise<{ earlyRisingAttempts: number; earlyPaidPurchases: number }> {
  const end = new Date(
    Math.min(signedUpAt.getTime() + LADDER_WINDOW_MS, asOf.getTime()),
  );
  const rows = await db
    .select({
      id: paymentTransactions.id,
      provider: paymentTransactions.provider,
      sessionId: paymentTransactions.providerSessionId,
      checkoutId: sql<
        string | null
      >`${paymentTransactions.metadata}->>'checkoutSessionId'`,
      intentId: paymentTransactions.providerPaymentIntentId,
      createdAt: paymentTransactions.createdAt,
      updatedAt: paymentTransactions.updatedAt,
      status: paymentTransactions.status,
      amount: paymentTransactions.amount,
      currency: paymentTransactions.currency,
      paidAt: sql<string | null>`${whopPaymentData}->>'paid_at'`,
    })
    .from(paymentTransactions)
    .leftJoin(
      paymentWebhooks,
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(
          paymentWebhooks.providerEventId,
          sql`${WHOP_PAYMENT_PREFIX} || ${paymentTransactions.providerPaymentIntentId}`,
        ),
        eq(paymentWebhooks.eventType, "checkout.session.completed"),
      ),
    )
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        lte(paymentTransactions.createdAt, end),
        or(
          gte(paymentTransactions.createdAt, signedUpAt),
          gte(paymentTransactions.updatedAt, signedUpAt),
        ),
        ne(paymentTransactions.mode, CheckoutMode.SETUP),
        sql`${paymentTransactions.metadata}->>'type' is distinct from 'subscription_renewal'`,
      ),
    );
  const recovered = new Set(recoveredAttemptIds);
  const recoveredCheckouts = new Set(
    rows
      .filter((row) => row.checkoutId && recovered.has(row.id))
      .map((row) => `${row.provider}:${row.checkoutId}`),
  );
  const attempts = new Map<string, PurchaseAttempt>();
  const paid = new Set<string>();
  let conversionCounted = false;
  for (const row of rows) {
    const amountMinor = decimalToMinor(row.amount) ?? 0;
    if (amountMinor <= 0) {
      continue;
    }
    const sessionId = row.checkoutId ?? row.sessionId ?? row.id;
    const checkout = `${row.provider}:${sessionId}`;
    const previous = attempts.get(checkout);
    if (
      row.createdAt >= signedUpAt &&
      !recovered.has(row.id) &&
      !(
        recoveredCheckouts.has(checkout) &&
        (row.status === PaymentStatus.PENDING ||
          row.status === PaymentStatus.PROCESSING ||
          row.status === PaymentStatus.EXPIRED)
      ) &&
      (!previous || row.createdAt < previous.at)
    ) {
      attempts.set(checkout, {
        at: row.createdAt,
        amountMinor,
        currency: row.currency.toUpperCase(),
      });
    }
    const paidAt = paymentEvidenceDate(row.paidAt) ?? row.updatedAt;
    if (
      (row.status === PaymentStatus.SUCCEEDED ||
        row.status === PaymentStatus.REFUNDED) &&
      paidAt >= signedUpAt &&
      paidAt <= end
    ) {
      paid.add(`${row.provider}:${row.intentId ?? sessionId}`);
      conversionCounted ||= row.sessionId === conversion?.sessionId;
    }
  }
  // Some flows send the conversion mail before they update the checkout row.
  const earlyConversion =
    conversion && conversion.paidAt >= signedUpAt && conversion.paidAt <= end;
  if (
    earlyConversion &&
    !rows.some(
      (row) =>
        row.sessionId === conversion.sessionId ||
        row.checkoutId === conversion.sessionId,
    )
  ) {
    attempts.set(conversion.sessionId, {
      ...conversion,
      at: conversion.paidAt,
    });
  }
  return {
    earlyRisingAttempts: risingAttempts([...attempts.values()]),
    earlyPaidPurchases:
      paid.size + (earlyConversion && !conversionCounted ? 1 : 0),
  };
}

export async function loadCreditUsageBefore(
  userId: string,
  at: Date,
): Promise<number> {
  const [row] = await db
    .select({
      spent: sql<number>`coalesce(sum(-${creditTransactions.amount}), 0)::float8`,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        lt(creditTransactions.amount, 0),
        lte(creditTransactions.createdAt, at),
        notSignupCarryover,
        or(
          eq(creditWallets.userId, userId),
          inArray(
            creditWallets.leadId,
            db
              .select({ id: userLeadLinks.leadId })
              .from(userLeadLinks)
              .where(eq(userLeadLinks.userId, userId)),
          ),
        ),
      ),
    );
  return row?.spent ?? 0;
}

const PERIOD_GRANT_KEY = /^renewal_(.+)_\d+$/u;

/**
 * A credit pack bought while the account's FIRST paid subscription period
 * runs: exactly one subscription credit grant so far (a renewal, a plan
 * switch or an upgrade adds another), from a card plan that was not moved
 * over from an earlier provider, not ended at the pack's payment time.
 * Usage counts every debit between that grant and the pack payment.
 */
export async function loadFirstPeriodSubscription(
  userId: string,
  pack: {
    id: string;
    metadata: (typeof paymentTransactions.$inferSelect)["metadata"];
  },
  paidAt: Date,
  logger: EndpointLogger,
): Promise<PaymentRiskFacts["firstPeriodSubscription"]> {
  const offer = offerSchema.safeParse(pack.metadata);
  const packCredits = offer.success ? offer.data.totalCredits : undefined;
  if (
    !offer.success ||
    offer.data.type !== "credit_pack" ||
    !packCredits ||
    packCredits <= 0
  ) {
    return undefined;
  }
  const grants = await db
    .select({
      amount: creditTransactions.amount,
      createdAt: creditTransactions.createdAt,
      sessionId: sql<
        string | null
      >`${creditTransactions.metadata}->>'sessionId'`,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditWallets.userId, userId),
        eq(creditTransactions.type, CreditTransactionType.SUBSCRIPTION),
        sql`${creditTransactions.amount} > 0`,
        lte(creditTransactions.createdAt, paidAt),
      ),
    )
    .limit(2);
  const [grant] = grants.length === 1 ? grants : [];
  const providerSubscriptionId = grant?.sessionId
    ? PERIOD_GRANT_KEY.exec(grant.sessionId)?.[1]
    : undefined;
  if (!grant || !providerSubscriptionId || grant.amount <= 0) {
    return undefined;
  }
  const [[plan], [local]] = await Promise.all([
    db
      .select({
        id: paymentTransactions.id,
        provider: paymentTransactions.provider,
        intent: paymentTransactions.providerPaymentIntentId,
      })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.userId, userId),
          eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
          inArray(paymentTransactions.provider, [
            PaymentProvider.WHOP,
            PaymentProvider.STRIPE,
          ]),
          lte(paymentTransactions.createdAt, paidAt),
          sql`${paymentTransactions.metadata}->>'type' = 'subscription'`,
          // Early Whop rows (2026-11) carry no membership id; with a single
          // period grant the plan's payment is the only candidate anyway.
          sql`coalesce(${paymentTransactions.metadata}->>'subscriptionId', ${providerSubscriptionId}) = ${providerSubscriptionId}`,
          sql`${paymentTransactions.metadata}->>'switchId' is null`,
        ),
      )
      .orderBy(
        sql`(${paymentTransactions.metadata}->>'subscriptionId') is null`,
        desc(paymentTransactions.createdAt),
      )
      .limit(1),
    db
      .select({ endedAt: subscriptions.endedAt })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, userId),
          eq(subscriptions.providerSubscriptionId, providerSubscriptionId),
        ),
      )
      .limit(1),
  ]);
  if (!plan || (local?.endedAt && local.endedAt <= paidAt)) {
    return undefined;
  }
  const [usedBefore, usedAtPack, planEvidence] = await Promise.all([
    loadCreditUsageBefore(userId, grant.createdAt),
    loadCreditUsageBefore(userId, paidAt),
    loadPlanPaymentEvidence(plan, logger),
  ]);
  return {
    usedCredits: Math.max(0, usedAtPack - usedBefore),
    grantedCredits: grant.amount,
    packCredits,
    subscriptionPaymentId: plan.id,
    grantedAt: grant.createdAt.toISOString(),
    paidAt: paidAt.toISOString(),
    ...(planEvidence && { plan: planEvidence }),
  };
}

/** 3D Secure, address check, countries and processor score of the plan payment. */
async function loadPlanPaymentEvidence(
  plan: { provider: string; intent: string | null },
  logger: EndpointLogger,
): Promise<PlanPaymentEvidence | undefined> {
  if (!plan.intent) {
    return undefined;
  }
  const evidence =
    plan.provider === PaymentProvider.WHOP
      ? (await loadWhopEvidence([plan.intent])).get(plan.intent)
      : await loadStripeEvidence(plan.intent);
  if (!evidence) {
    return undefined;
  }
  return {
    threeDsVerified: evidence.threeDsVerified ?? null,
    avsCheck: evidence.avsCheck ?? null,
    cardCountry: knownCountry(evidence.cardCountry),
    billingCountry: knownCountry(evidence.country),
    ipCountry: await resolveCheckoutCountry(evidence, logger),
    processorScore: evidence.riskScore ?? null,
  };
}

const offerSchema = z.object({
  type: z.string().nullish(),
  totalCredits: z.coerce.number().optional(),
});

/** Find the most recent settled move to a higher tier for the admin view. */
export async function loadLatestUpgradeAt(
  userId: string,
): Promise<Date | null> {
  const rows = await db
    .select({
      plan: sql<string | null>`${paymentTransactions.metadata}->>'planId'`,
      at: paymentTransactions.updatedAt,
      paidAt: sql<string | null>`${whopPaymentData}->>'paid_at'`,
    })
    .from(paymentTransactions)
    .leftJoin(
      paymentWebhooks,
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(
          paymentWebhooks.providerEventId,
          sql`${WHOP_PAYMENT_PREFIX} || ${paymentTransactions.providerPaymentIntentId}`,
        ),
        eq(paymentWebhooks.eventType, "checkout.session.completed"),
      ),
    )
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
        sql`${paymentTransactions.metadata}->>'type' = 'subscription'`,
        sql`${paymentTransactions.metadata}->>'duplicateMembership' is distinct from 'true'`,
      ),
    );
  const checkouts = rows
    .flatMap((row) => {
      const tier = row.plan ? getTierProductForPlan(row.plan) : null;
      const paidAt = paymentEvidenceDate(row.paidAt);
      return tier
        ? [{ credits: getTierCredits(tier), at: paidAt ?? row.at }]
        : [];
    })
    .toSorted((left, right) => right.at.getTime() - left.at.getTime());
  return (
    checkouts.find(
      (checkout, index) =>
        checkout.credits > (checkouts[index + 1]?.credits ?? Infinity),
    )?.at ?? null
  );
}

export async function loadPurchaseRisk(params: {
  userId: string;
  signedUpAt: Date;
  asOf: Date;
  upgradeAt: Date | null;
  conversion?: Omit<PaidConversion, "paidAt">;
  recoveredAttemptIds?: readonly string[];
}): Promise<PurchaseRisk> {
  const [activity, usage] = await Promise.all([
    loadEarlyPurchaseActivity(
      params.userId,
      params.signedUpAt,
      params.asOf,
      params.conversion
        ? { ...params.conversion, paidAt: params.asOf }
        : undefined,
      params.recoveredAttemptIds,
    ),
    params.upgradeAt
      ? loadCreditUsageBefore(params.userId, params.upgradeAt)
      : null,
  ]);
  return {
    rapidLadder:
      activity.earlyRisingAttempts >= 2 || activity.earlyPaidPurchases >= 2,
    lowUsageCredits:
      usage !== null && usage <= LOW_USAGE_CREDITS ? usage : null,
  };
}
