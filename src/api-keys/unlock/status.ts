/**
 * Server side of the API unlock rules (./rules.ts): reads the facts from our
 * payment, credit, key and verification records, caches unlocked accounts
 * briefly, memoizes the decision per /v1 request (gate + output bound share
 * one lookup) and alerts when a locked account hits its daily cap.
 */

import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createElement } from "react";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { paymentDisputes, paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";

import { userApiKeys } from "../db";
import { apiKeysEnv } from "../env";
import { spendDayOf } from "../spend";
import { API_UNLOCK_ALERT_RECIPIENTS } from "./constants";
import { apiUnlockVerifications } from "./db";
import {
  type ApiUnlockConfig,
  type ApiUnlockDecision,
  type ApiUnlockFacts,
  decideApiUnlock,
} from "./rules";
import type { ApiUnlockStatus } from "./schema";

/** Card-capable providers: their payments can be charged back. */
const CARD_PROVIDERS = [PaymentProvider.STRIPE, PaymentProvider.WHOP];

/** Unlocked is near-final (only a first card purchase re-locks): short cache. */
const UNLOCKED_CACHE_TTL_MS = 60 * 1000;
const unlockedCache = new Map<
  string,
  { at: number; decision: Extract<ApiUnlockDecision, { unlocked: true }> }
>();

/** Decision per /v1 request, so gate and output bound query once. */
const perRequest = new WeakMap<Request, Promise<ApiUnlockDecision>>();

/** Locked accounts already reported today ("<userId>:<day>"). */
const alertedToday = new Set<string>();

export function apiUnlockConfig(): ApiUnlockConfig {
  return {
    cardWaitDays: apiKeysEnv.API_UNLOCK_CARD_WAIT_DAYS,
    lockedDailyCredits: apiKeysEnv.API_LOCKED_DAILY_CREDITS,
  };
}

export function resetApiUnlockCache(userId?: string): void {
  if (userId) {
    unlockedCache.delete(userId);
  } else {
    unlockedCache.clear();
    alertedToday.clear();
  }
}

export function isAdminUser(user: JwtPrivatePayloadType): boolean {
  return user.roles.includes(UserPermissionRole.ADMIN);
}

/** Facts the rules need. Spend and trusted credits only when they matter. */
export async function loadApiUnlockFacts(
  userId: string,
  isAdmin: boolean,
  now: Date = new Date(),
): Promise<ApiUnlockFacts> {
  const [cardRow] = await db
    .select({
      firstAt: sql<Date | null>`min(${paymentTransactions.createdAt})`,
      refunded: sql<boolean>`coalesce(bool_or(${paymentTransactions.status} = ${PaymentStatus.REFUNDED}), false)`,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        inArray(paymentTransactions.provider, CARD_PROVIDERS),
        inArray(paymentTransactions.status, [
          PaymentStatus.SUCCEEDED,
          PaymentStatus.REFUNDED,
        ]),
      ),
    );
  const [dispute] = await db
    .select({ id: paymentDisputes.id })
    .from(paymentDisputes)
    .where(eq(paymentDisputes.userId, userId))
    .limit(1);
  const [verification] = await db
    .select({ status: apiUnlockVerifications.status })
    .from(apiUnlockVerifications)
    .where(eq(apiUnlockVerifications.userId, userId))
    .orderBy(desc(apiUnlockVerifications.createdAt))
    .limit(1);
  const firstAt = cardRow?.firstAt ? new Date(cardRow.firstAt) : null;

  const facts: ApiUnlockFacts = {
    isAdmin,
    firstCardPaymentAt: firstAt,
    hasCardRefundOrDispute: Boolean(cardRow?.refunded) || dispute !== undefined,
    latestVerification: verification?.status ?? null,
    trustedCredits: 0,
    apiSpentTotal: 0,
    apiSpentToday: 0,
  };
  // Spend and trusted credits only change the outcome of a locked account.
  const preview = decideApiUnlock(facts, apiUnlockConfig(), now);
  if (preview.unlocked) {
    return facts;
  }

  const cryptoSessions = db
    .select({
      ref: sql<string>`unnest(array[${paymentTransactions.providerSessionId}, ${paymentTransactions.providerPaymentIntentId}, ${paymentTransactions.id}::text])`,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
      ),
    );
  const [trusted] = await db
    .select({
      credits: sql<string | null>`sum(${creditTransactions.amount})`,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditWallets.userId, userId),
        inArray(creditTransactions.type, [
          CreditTransactionType.PURCHASE,
          CreditTransactionType.SUBSCRIPTION,
        ]),
        sql`(${creditTransactions.metadata} ? 'grantedBy' OR ${creditTransactions.metadata}->>'sessionId' IN (${cryptoSessions}))`,
      ),
    );
  const today = spendDayOf(now);
  const [spend] = await db
    .select({
      total: sql<string | null>`sum(${userApiKeys.spentTotal})`,
      today: sql<
        string | null
      >`sum(CASE WHEN ${userApiKeys.spendDay} = ${today} THEN ${userApiKeys.spendInDay} ELSE 0 END)`,
    })
    .from(userApiKeys)
    .where(eq(userApiKeys.userId, userId));
  return {
    ...facts,
    trustedCredits: Number(trusted?.credits ?? 0),
    apiSpentTotal: Number(spend?.total ?? 0),
    apiSpentToday: Number(spend?.today ?? 0),
  };
}

export async function getApiUnlockDecision(
  userId: string,
  isAdmin: boolean,
  now: Date = new Date(),
): Promise<{ decision: ApiUnlockDecision; facts: ApiUnlockFacts | null }> {
  const cached = unlockedCache.get(userId);
  if (cached && now.getTime() - cached.at < UNLOCKED_CACHE_TTL_MS) {
    return { decision: cached.decision, facts: null };
  }
  const facts = await loadApiUnlockFacts(userId, isAdmin, now);
  const decision = decideApiUnlock(facts, apiUnlockConfig(), now);
  if (decision.unlocked) {
    unlockedCache.set(userId, { at: now.getTime(), decision });
  }
  return { decision, facts };
}

/** Status for the API keys page, the unlock page, CLI and MCP. */
export async function getApiUnlockStatus(
  user: JwtPrivatePayloadType,
  now: Date = new Date(),
): Promise<ApiUnlockStatus> {
  const facts = await loadApiUnlockFacts(user.id, isAdminUser(user), now);
  const config = apiUnlockConfig();
  const decision = decideApiUnlock(facts, config, now);
  const [verification] = await db
    .select({
      id: apiUnlockVerifications.id,
      status: apiUnlockVerifications.status,
      documentType: apiUnlockVerifications.documentType,
      submittedAt: apiUnlockVerifications.createdAt,
      decidedAt: apiUnlockVerifications.decidedAt,
      rejectReason: apiUnlockVerifications.rejectReason,
    })
    .from(apiUnlockVerifications)
    .where(eq(apiUnlockVerifications.userId, user.id))
    .orderBy(desc(apiUnlockVerifications.createdAt))
    .limit(1);
  return {
    unlocked: decision.unlocked,
    source: decision.source,
    unlocksAt: decision.unlocked ? null : decision.unlocksAt,
    unlocksInHours:
      decision.unlocked || !decision.unlocksAt
        ? null
        : Math.max(
            1,
            Math.ceil(
              (decision.unlocksAt.getTime() - now.getTime()) / 3_600_000,
            ),
          ),
    waitDays: config.cardWaitDays,
    dailyCap: config.lockedDailyCredits,
    spentToday: facts.apiSpentToday,
    trustedCreditsLeft: decision.unlocked ? 0 : decision.trustedCreditsLeft,
    verification: verification ?? null,
  };
}

/** The decision for one /v1 request; looked up once, reused by the gate. */
export function apiUnlockForRequest(
  request: Request | undefined,
  user: JwtPrivatePayloadType,
): Promise<ApiUnlockDecision> {
  const load = (): Promise<ApiUnlockDecision> =>
    getApiUnlockDecision(user.id, isAdminUser(user)).then((r) => r.decision);
  if (!request) {
    return load();
  }
  const existing = perRequest.get(request);
  if (existing) {
    return existing;
  }
  const pending = load();
  perRequest.set(request, pending);
  return pending;
}

/**
 * Once per account and UTC day: log and mail ops that a locked account used
 * up its /v1 allowance. A string of these right after a first card purchase
 * is the fraud pattern this lock exists for.
 */
export async function reportLockedCapReached(
  user: JwtPrivatePayloadType,
  decision: Extract<ApiUnlockDecision, { unlocked: false }>,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<void> {
  const marker = `${user.id}:${spendDayOf(now)}`;
  if (alertedToday.has(marker)) {
    return;
  }
  alertedToday.add(marker);
  const config = apiUnlockConfig();
  const details = {
    userId: user.id,
    dailyCap: config.lockedDailyCredits,
    unlocksAt: decision.unlocksAt?.toISOString() ?? null,
    trustedCreditsLeft: decision.trustedCreditsLeft,
  };
  logger.warn("Locked API account reached its daily /v1 cap", details);
  const lines = [
    "A card-funded account that is not unlocked yet used up its /v1 allowance for today.",
    `User: ${user.id}`,
    `Daily cap: ${config.lockedDailyCredits} credits`,
    `Unlocks on its own: ${details.unlocksAt ?? "no (refund, dispute or rejected ID check)"}`,
    "Check the account's payments and usage. Pending ID checks: vibe --hermes --thea api-unlock-review",
  ];
  try {
    const { EmailSendingRepository } =
      await import("@/messenger/providers/email/smtp-client/email-sending/repository");
    const { CampaignType } = await import("@/messenger/accounts/enum");
    for (const to of API_UNLOCK_ALERT_RECIPIENTS) {
      const sent = await EmailSendingRepository.sendEmail(
        {
          jsx: createElement(
            "div",
            { style: { fontFamily: "sans-serif", lineHeight: "1.6" } },
            ...lines.map((line, index) =>
              createElement("p", { key: String(index) }, line),
            ),
          ),
          text: lines.join("\n\n"),
          subject: `API cap reached by a locked account (${user.id.slice(0, 8)})`,
          toEmail: to,
          toName: to,
          locale: defaultLocale,
          campaignType: CampaignType.SYSTEM,
          skipRateLimitCheck: true,
        },
        logger,
        defaultLocale,
      );
      if (!sent.success) {
        logger.error("Locked API cap alert mail failed", {
          ...details,
          to,
          error: sent.message,
        });
      }
    }
  } catch (error) {
    logger.error("Locked API cap alert failed", {
      ...details,
      ...parseError(error),
    });
  }
}
