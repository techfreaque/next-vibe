/**
 * Server side of the API unlock rules (./rules.ts): reads the facts from our
 * payment, credit, key and verification records, caches unlocked accounts
 * briefly, memoizes the decision per /v1 request (gate + output bound share
 * one lookup) and alerts when a locked account reaches its allowance.
 */

import "server-only";

import { randomInt } from "node:crypto";

import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { coreClientEnv } from "next-vibe/core/env-client";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { remoteConnections } from "next-vibe/remote-connection/db";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { spendableCryptoCredits } from "@/credits/funding";
import { CreditUsageChannel } from "@/credits/usage-channel";
import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  paymentDisputes,
  paymentRefunds,
  paymentTransactions,
} from "@/payment/db";
import { PaymentProvider, PaymentStatus, RefundStatus } from "@/payment/enum";
import {
  loadPaymentRiskRequirement,
  type PaymentRiskRequirement,
} from "@/payment/risk/status";

import { userApiKeys } from "../db";
import { apiKeysEnv } from "../env";
import { spendDayOf } from "../spend";
import {
  CARD_PROVIDERS,
  loadCardVerificationWindow,
} from "./card-verification-evidence";
import {
  API_UNLOCK_ALERT_RECIPIENTS,
  API_UNLOCK_APPEAL_COOLDOWN_DAYS,
  API_UNLOCK_CODE_PREFIX,
  API_UNLOCK_CODE_TTL_HOURS,
} from "./constants";
import {
  apiUnlockAlertClaims,
  apiUnlockCodes,
  apiUnlockSettings,
  apiUnlockVerifications,
} from "./db";
import {
  ApiUnlockHold,
  ApiUnlockSource,
  ApiVerificationKind,
  ApiVerificationStatus,
} from "./enum";
import { scopedTranslation } from "./i18n";
import {
  type ApiUnlockConfig,
  type ApiUnlockDecision,
  type ApiUnlockFacts,
  type AppealDecision,
  createSelfieCode,
  decideApiUnlock,
  decideAppeal,
  effectiveCardWaitDays,
  isSelfieCodeLive,
  selfieCodeExpiresAt,
  waitingPeriodStart,
} from "./rules";
import type { ApiUnlockStatus } from "./schema";

/** Card-capable providers: their payments can be charged back. */
const verificationDecidedAt = sql`coalesce(${apiUnlockVerifications.decidedAt}, ${apiUnlockVerifications.createdAt})`;

/** Ordinary unlocks can be cached briefly. Payment risk is checked first. */
const UNLOCKED_CACHE_TTL_MS = 60 * 1000;
const unlockedCache = new Map<
  string,
  { at: number; decision: Extract<ApiUnlockDecision, { unlocked: true }> }
>();

/** Decision per /v1 request, so gate and output bound query once. */
const perRequest = new WeakMap<Request, Promise<ApiUnlockDecision>>();

export function apiUnlockConfig(): ApiUnlockConfig {
  return {
    cardWaitDays: apiKeysEnv.API_UNLOCK_CARD_WAIT_DAYS,
    windowCredits: apiKeysEnv.API_UNLOCK_WINDOW_CREDITS,
    idCheckEnabled: apiKeysEnv.API_UNLOCK_ID_CHECK_ENABLED,
  };
}

export function resetApiUnlockCache(userId?: string): void {
  if (userId) {
    unlockedCache.delete(userId);
  } else {
    unlockedCache.clear();
  }
}

export function isAdminUser(user: JwtPrivatePayloadType): boolean {
  return user.roles.includes(UserPermissionRole.ADMIN);
}

/** The admin-set waiting period of the account; null = the global one. */
export async function loadCardWaitDaysOverride(
  userId: string,
  reader: Pick<typeof db, "select"> = db,
): Promise<number | null> {
  const [row] = await reader
    .select({ days: apiUnlockSettings.cardWaitDaysOverride })
    .from(apiUnlockSettings)
    .where(eq(apiUnlockSettings.userId, userId))
    .limit(1);
  return row?.days ?? null;
}

/** Facts the rules need. Spend and trusted credits only when they matter. */
async function loadApiUnlockFacts(
  userId: string,
  isAdmin: boolean,
  requirement: PaymentRiskRequirement,
  now: Date,
  cardVerificationUntil: Date | null,
  reader: Pick<typeof db, "select"> = db,
): Promise<ApiUnlockFacts> {
  const { elevated, manualRequiredAt } = requirement;
  const [verification] = await reader
    .select({ status: apiUnlockVerifications.status })
    .from(apiUnlockVerifications)
    .where(
      and(
        eq(apiUnlockVerifications.userId, userId),
        ne(apiUnlockVerifications.kind, ApiVerificationKind.REFUND_APPEAL),
        manualRequiredAt
          ? gt(verificationDecidedAt, manualRequiredAt.toISOString())
          : undefined,
        inArray(apiUnlockVerifications.status, [
          ApiVerificationStatus.APPROVED,
          ApiVerificationStatus.REJECTED,
        ]),
      ),
    )
    .orderBy(
      desc(verificationDecidedAt),
      desc(apiUnlockVerifications.createdAt),
      desc(apiUnlockVerifications.id),
    )
    .limit(1);
  const hasPendingIdCheck =
    !elevated &&
    verification?.status !== ApiVerificationStatus.APPROVED &&
    (await hasPendingVerification(userId, reader));
  const facts: ApiUnlockFacts = {
    isAdmin,
    hasElevatedPaymentRisk: elevated,
    hasPendingIdCheck,
    cardVerificationUntil,
    firstCardPaymentAt: null,
    lastRefundOrDisputeAt: null,
    firstCardPaymentAfterRefundAt: null,
    latestVerification: verification?.status ?? null,
    hasRejectedVerification:
      verification?.status === ApiVerificationStatus.REJECTED,
    trustedCredits: 0,
    apiSpentTotal: 0,
    apiSpentInWindow: 0,
    cardWaitDaysOverride: await loadCardWaitDaysOverride(userId, reader),
  };
  if (
    verification?.status !== ApiVerificationStatus.APPROVED &&
    (elevated || hasPendingIdCheck)
  ) {
    facts.spendableCryptoCredits = await spendableCryptoCredits(
      reader,
      userId,
      now,
    );
    return facts;
  }
  if (isAdmin || verification?.status === ApiVerificationStatus.APPROVED) {
    return facts;
  }
  const [cardRow] = await reader
    .select({
      firstAt: sql<Date | null>`min(${paymentTransactions.createdAt})`.mapWith(
        paymentTransactions.createdAt,
      ),
      // A refunded transaction carries its refund time in updatedAt.
      refundedAt:
        sql<Date | null>`max(CASE WHEN ${paymentTransactions.status} = ${PaymentStatus.REFUNDED} THEN ${paymentTransactions.updatedAt} END)`.mapWith(
          paymentTransactions.updatedAt,
        ),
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
  const [refund] = await reader
    .select({
      at: sql<Date | null>`max(${paymentRefunds.createdAt})`.mapWith(
        paymentRefunds.createdAt,
      ),
    })
    .from(paymentRefunds)
    .where(
      and(
        eq(paymentRefunds.userId, userId),
        // A failed or canceled refund gave nothing back.
        inArray(paymentRefunds.status, [
          RefundStatus.PENDING,
          RefundStatus.SUCCEEDED,
        ]),
      ),
    );
  const [dispute] = await reader
    .select({
      at: sql<Date | null>`max(${paymentDisputes.createdAt})`.mapWith(
        paymentDisputes.createdAt,
      ),
    })
    .from(paymentDisputes)
    .where(eq(paymentDisputes.userId, userId));
  const firstAt = cardRow?.firstAt ? new Date(cardRow.firstAt) : null;
  const refundTimes = [cardRow?.refundedAt, refund?.at, dispute?.at]
    .filter((value): value is Date => Boolean(value))
    .map((value) => new Date(value).getTime());
  const lastRefundOrDisputeAt =
    refundTimes.length > 0 ? new Date(Math.max(...refundTimes)) : null;
  let firstCardPaymentAfterRefundAt: Date | null = null;
  if (lastRefundOrDisputeAt) {
    // The next card purchase after a refund starts a fresh waiting period.
    const [after] = await reader
      .select({
        at: sql<Date | null>`min(${paymentTransactions.createdAt})`.mapWith(
          paymentTransactions.createdAt,
        ),
      })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.userId, userId),
          inArray(paymentTransactions.provider, CARD_PROVIDERS),
          eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
          gt(paymentTransactions.createdAt, lastRefundOrDisputeAt),
        ),
      );
    firstCardPaymentAfterRefundAt = after?.at ? new Date(after.at) : null;
  }

  facts.firstCardPaymentAt = firstAt;
  facts.lastRefundOrDisputeAt = lastRefundOrDisputeAt;
  facts.firstCardPaymentAfterRefundAt = firstCardPaymentAfterRefundAt;
  // Spend and trusted credits only change the outcome of a locked account.
  const preview = decideApiUnlock(facts, apiUnlockConfig(), now);
  const windowStart = waitingPeriodStart(facts) ?? firstAt;
  if (preview.unlocked || !windowStart) {
    return facts;
  }

  const cryptoSessions = reader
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
  const [trusted] = await reader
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
  return {
    ...facts,
    trustedCredits: Number(trusted?.credits ?? 0),
    ...(await loadApiSpend(
      userId,
      windowStart,
      Number(trusted?.credits ?? 0) > 0,
      reader,
    )),
  };
}

async function loadApiSpend(
  userId: string,
  windowStart: Date,
  countTrustedSpend: boolean,
  reader: Pick<typeof db, "select">,
): Promise<Pick<ApiUnlockFacts, "apiSpentTotal" | "apiSpentInWindow">> {
  // Key counters cover older usage formats and debits on shared wallets. For
  // keys that predate the window, only attributed debits in the window count.
  // The legacy daily counter also covers spend on a complete day in the window.
  const attributedSpend = reader
    .select({
      amount: sql<number>`coalesce(sum(-${creditTransactions.amount}), 0)`,
    })
    .from(creditTransactions)
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        sql`${creditTransactions.amount} < 0`,
        sql`${creditTransactions.createdAt} >= ${windowStart.toISOString()}::timestamp`,
        sql`${creditTransactions.metadata}->>'apiKeyId' = ${userApiKeys.id}::text`,
      ),
    );
  const [spend] = await reader
    .select({
      total: sql<string | null>`sum(${userApiKeys.spentTotal})`,
      inWindow: sql<string | null>`sum(case
        when ${userApiKeys.createdAt} >= ${windowStart.toISOString()}::timestamp
          then ${userApiKeys.spentTotal}
        else greatest((${attributedSpend}), case
          when ${userApiKeys.spendDay} > ${spendDayOf(windowStart)} then ${userApiKeys.spendInDay}
          else 0 end)
        end)`,
    })
    .from(userApiKeys)
    .where(eq(userApiKeys.userId, userId));
  // Remote inference has no API key. The ledger records the connection and
  // payer, including free debits drawn from shared lead wallets. The wallet
  // still identifies prior paid usage after a connection is removed.
  const ownedConnections = await reader
    .select({ id: remoteConnections.id })
    .from(remoteConnections)
    .where(eq(remoteConnections.userId, userId));
  const inWindow = sql`${creditTransactions.createdAt} >= ${windowStart.toISOString()}::timestamp`;
  const [remote] = await reader
    .select({
      total: sql<string | null>`sum(-${creditTransactions.amount})`,
      inWindow: sql<
        string | null
      >`sum(-${creditTransactions.amount}) filter (where ${inWindow})`,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        sql`${creditTransactions.amount} < 0`,
        sql`${creditTransactions.metadata}->>'channel' = ${CreditUsageChannel.REMOTE}`,
        countTrustedSpend ? undefined : inWindow,
        or(
          eq(creditWallets.userId, userId),
          // Only on demand: with this branch the query reads every usage debit.
          ownedConnections.length > 0
            ? inArray(
                sql<string>`${creditTransactions.metadata}->>'remoteConnectionId'`,
                ownedConnections.map(({ id }) => id),
              )
            : undefined,
        ),
      ),
    );
  return {
    apiSpentTotal: Number(spend?.total ?? 0) + Number(remote?.total ?? 0),
    apiSpentInWindow:
      Number(spend?.inWindow ?? 0) + Number(remote?.inWindow ?? 0),
  };
}

export async function getApiUnlockDecision(
  userId: string,
  isAdmin: boolean,
  now: Date = new Date(),
  reader: Pick<typeof db, "select"> = db,
): Promise<{ decision: ApiUnlockDecision; facts: ApiUnlockFacts | null }> {
  const config = apiUnlockConfig();
  const [requirement, cardVerificationUntil] = await Promise.all([
    loadPaymentRiskRequirement(userId, reader),
    loadCardVerificationWindow(userId, config.cardWaitDays, now, reader),
  ]);
  const { elevated } = requirement;
  const cached = unlockedCache.get(userId);
  if (
    !elevated &&
    !cardVerificationUntil &&
    cached &&
    !(await hasPendingVerification(userId, reader)) &&
    isAdmin === (cached.decision.source === ApiUnlockSource.ADMIN) &&
    now.getTime() - cached.at < UNLOCKED_CACHE_TTL_MS
  ) {
    return { decision: cached.decision, facts: null };
  }
  if (elevated || cardVerificationUntil) {
    unlockedCache.delete(userId);
  }
  const facts = await loadApiUnlockFacts(
    userId,
    isAdmin,
    requirement,
    now,
    cardVerificationUntil,
    reader,
  );
  const decision = decideApiUnlock(facts, config, now);
  if (!elevated && !cardVerificationUntil && decision.unlocked) {
    unlockedCache.set(userId, { at: now.getTime(), decision });
  }
  return { decision, facts };
}

/** An ID check or appeal of the account waits for a decision. */
export async function hasPendingVerification(
  userId: string,
  reader: Pick<typeof db, "select"> = db,
): Promise<boolean> {
  const [pending] = await reader
    .select({ id: apiUnlockVerifications.id })
    .from(apiUnlockVerifications)
    .where(
      and(
        eq(apiUnlockVerifications.userId, userId),
        ne(apiUnlockVerifications.kind, ApiVerificationKind.REFUND_APPEAL),
        eq(apiUnlockVerifications.status, ApiVerificationStatus.PENDING),
      ),
    )
    .limit(1);
  return pending !== undefined;
}

/**
 * Appeal eligibility of an account whose unlock decision is known: reads the
 * open review and the newest decided appeal.
 */
export async function getAppealDecision(
  userId: string,
  decision: ApiUnlockDecision,
  hasRejectedVerification: boolean,
  now: Date = new Date(),
): Promise<AppealDecision> {
  if (decision.unlocked || !hasRejectedVerification) {
    return decideAppeal(
      {
        unlocked: decision.unlocked,
        hasRejectedVerification,
        hasPending: false,
        lastAppealDecidedAt: null,
      },
      API_UNLOCK_APPEAL_COOLDOWN_DAYS,
      now,
    );
  }
  const hasPending = await hasPendingVerification(userId);
  const [lastAppeal] = await db
    .select({ decidedAt: apiUnlockVerifications.decidedAt })
    .from(apiUnlockVerifications)
    .where(
      and(
        eq(apiUnlockVerifications.userId, userId),
        eq(apiUnlockVerifications.kind, ApiVerificationKind.APPEAL),
        isNotNull(apiUnlockVerifications.decidedAt),
      ),
    )
    .orderBy(desc(apiUnlockVerifications.decidedAt))
    .limit(1);
  return decideAppeal(
    {
      unlocked: false,
      hasRejectedVerification,
      hasPending,
      lastAppealDecidedAt: lastAppeal?.decidedAt ?? null,
    },
    API_UNLOCK_APPEAL_COOLDOWN_DAYS,
    now,
  );
}

/** The account's selfie code if it is still valid; null = none or expired. */
export async function getLiveSelfieCode(
  userId: string,
  now: Date = new Date(),
): Promise<{ code: string; expiresAt: Date } | null> {
  const [row] = await db
    .select({ code: apiUnlockCodes.code, expiresAt: apiUnlockCodes.expiresAt })
    .from(apiUnlockCodes)
    .where(eq(apiUnlockCodes.userId, userId))
    .limit(1);
  return row && isSelfieCodeLive(row.expiresAt, now) ? row : null;
}

/** The valid selfie code of the account, issuing a fresh one if needed. */
export async function issueSelfieCode(
  userId: string,
  now: Date = new Date(),
): Promise<{ code: string; expiresAt: Date }> {
  const live = await getLiveSelfieCode(userId, now);
  if (live) {
    return live;
  }
  const fresh = {
    code: createSelfieCode(API_UNLOCK_CODE_PREFIX, randomInt),
    expiresAt: selfieCodeExpiresAt(now, API_UNLOCK_CODE_TTL_HOURS),
  };
  await db
    .insert(apiUnlockCodes)
    .values({ userId, ...fresh, createdAt: now })
    .onConflictDoUpdate({
      target: apiUnlockCodes.userId,
      set: { ...fresh, createdAt: now },
    });
  return fresh;
}

/** Used up: the next attempt gets a new code. */
export async function deleteSelfieCode(userId: string): Promise<void> {
  await db.delete(apiUnlockCodes).where(eq(apiUnlockCodes.userId, userId));
}

/** Status for the API keys page, the unlock page, CLI and MCP. */
export async function getApiUnlockStatus(
  user: JwtPrivatePayloadType,
  now: Date = new Date(),
): Promise<ApiUnlockStatus> {
  const config = apiUnlockConfig();
  const [requirement, cardVerificationUntil] = await Promise.all([
    loadPaymentRiskRequirement(user.id),
    loadCardVerificationWindow(user.id, config.cardWaitDays, now, db),
  ]);
  const facts = await loadApiUnlockFacts(
    user.id,
    isAdminUser(user),
    requirement,
    now,
    cardVerificationUntil,
  );
  const decision = decideApiUnlock(facts, config, now);
  const paymentRiskHold =
    !decision.unlocked && decision.hold === ApiUnlockHold.PAYMENT_RISK;
  const appeal = await getAppealDecision(
    user.id,
    decision,
    facts.hasRejectedVerification,
    now,
  );
  // A code is shown only while a document upload is actually possible.
  const canUpload =
    config.idCheckEnabled &&
    !decision.unlocked &&
    (facts.hasRejectedVerification
      ? appeal.allowed
      : !(await hasPendingVerification(user.id)));
  const selfieCode = canUpload ? await issueSelfieCode(user.id, now) : null;
  const verified = decision.source === ApiUnlockSource.VERIFIED;
  const [verification] = await db
    .select({
      id: apiUnlockVerifications.id,
      kind: apiUnlockVerifications.kind,
      status: apiUnlockVerifications.status,
      documentType: apiUnlockVerifications.documentType,
      submittedAt: apiUnlockVerifications.createdAt,
      decidedAt: apiUnlockVerifications.decidedAt,
      rejectReason: sql<null>`null`,
      reviewer: apiUnlockVerifications.reviewer,
    })
    .from(apiUnlockVerifications)
    .where(
      and(
        eq(apiUnlockVerifications.userId, user.id),
        ne(apiUnlockVerifications.kind, ApiVerificationKind.REFUND_APPEAL),
        requirement.manualRequiredAt
          ? or(
              eq(apiUnlockVerifications.status, ApiVerificationStatus.PENDING),
              gt(
                verificationDecidedAt,
                requirement.manualRequiredAt.toISOString(),
              ),
            )
          : undefined,
        verified
          ? eq(apiUnlockVerifications.status, ApiVerificationStatus.APPROVED)
          : undefined,
      ),
    )
    .orderBy(
      desc(verified ? verificationDecidedAt : apiUnlockVerifications.createdAt),
      desc(apiUnlockVerifications.createdAt),
      desc(apiUnlockVerifications.id),
    )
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
    hold: decision.unlocked ? null : decision.hold,
    waitDays: decision.unlocked
      ? effectiveCardWaitDays(facts, config)
      : decision.cardWaitDays,
    windowCreditLimit: paymentRiskHold ? 0 : config.windowCredits,
    windowCreditsUsed: facts.apiSpentInWindow,
    trustedCreditsLeft: decision.unlocked ? 0 : decision.trustedCreditsLeft,
    idCheckEnabled: config.idCheckEnabled,
    appealAllowed: appeal.allowed,
    appealAvailableAt: appeal.allowed ? null : appeal.availableAt,
    selfieCode: selfieCode?.code ?? null,
    selfieCodeExpiresAt: selfieCode?.expiresAt ?? null,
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
 *
 * An account locked by a refund or dispute (AWAITING_CARD_PAYMENT) did not
 * use anything up: the refund locked it. Ops hear that once per lock, not per
 * refused attempt or day (prod 2026-12-18: a protectively refunded account
 * was reported as "used up its waiting-period allowance").
 */
export async function reportLockedCapReached(
  user: JwtPrivatePayloadType,
  decision: Extract<ApiUnlockDecision, { unlocked: false }>,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<void> {
  if (decision.hold === ApiUnlockHold.PAYMENT_RISK) {
    return;
  }
  const refundLock = decision.hold === ApiUnlockHold.AWAITING_CARD_PAYMENT;
  const lockedSince = decision.holdSince?.toISOString() ?? null;
  const marker = refundLock
    ? `refund-lock:${lockedSince ?? "unknown"}`
    : `allowance:${spendDayOf(now)}`;
  const config = apiUnlockConfig();
  const details = {
    userId: user.id,
    windowCreditLimit: config.windowCredits,
    unlocksAt: decision.unlocksAt?.toISOString() ?? null,
    hold: decision.hold,
    lockedSince,
    trustedCreditsLeft: decision.trustedCreditsLeft,
    windowCreditsLeft: decision.windowCreditsLeft,
    allowanceRemaining: decision.allowanceRemaining,
  };
  const allowanceExhausted = decision.allowanceRemaining <= 0;
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const intlLocale = stableIntlLocale(locale);
  const number = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 2,
  });
  const timeZone = getDefaultTimezone(locale);
  const timestamp = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  });
  const date = (value: Date): string =>
    `${timestamp.format(value)} (${timeZone})`;
  const subject = t(
    refundLock
      ? "lockedOpsMail.refundSubject"
      : allowanceExhausted
        ? "lockedOpsMail.capSubject"
        : "lockedOpsMail.insufficientSubject",
  );
  const mail = renderInternalMail({
    locale,
    headline: t(
      refundLock
        ? "lockedOpsMail.refundIntro"
        : allowanceExhausted
          ? "lockedOpsMail.capIntro"
          : "lockedOpsMail.insufficientIntro",
    ),
    figures: refundLock
      ? decision.holdSince
        ? [
            {
              label: t("lockedOpsMail.lockedSince"),
              value: date(decision.holdSince),
            },
          ]
        : []
      : [
          {
            label: t("lockedOpsMail.allowance"),
            value: number.format(decision.allowanceRemaining),
            comparison: `${t("lockedOpsMail.window")} ${number.format(config.windowCredits)}`,
          },
          {
            label: t("lockedOpsMail.unlockAt"),
            value: decision.unlocksAt
              ? date(decision.unlocksAt)
              : t(
                  decision.hold === ApiUnlockHold.REJECTED_CHECK
                    ? "lockedOpsMail.rejected"
                    : "lockedOpsMail.waiting",
                ),
          },
        ],
    action: {
      title: t("lockedOpsMail.action"),
      text: refundLock
        ? `${t("lockedOpsMail.unlockCondition")} ${t("lockedOpsMail.supportReview")}`
        : t("lockedOpsMail.supportReview"),
    },
    buttons: [
      {
        label: t("reviewMail.open"),
        href: adminToolUrl(
          coreClientEnv.NEXT_PUBLIC_APP_URL,
          locale,
          "payment-attempt-dossier",
          { userId: user.id },
        ),
      },
    ],
    details: [{ label: t("lockedOpsMail.user"), value: user.id.slice(0, 8) }],
  });
  try {
    // Commit the claim before SMTP: a second node or a restart must not
    // repeat a delivery whose outcome may be ambiguous.
    const [claim] = await db
      .insert(apiUnlockAlertClaims)
      .values({ userId: user.id, marker })
      .onConflictDoNothing()
      .returning({ marker: apiUnlockAlertClaims.marker });
    if (!claim) {
      return;
    }

    const { EmailSendingRepository } =
      await import("@/messenger/providers/email/smtp-client/email-sending/repository");
    const { CampaignType } = await import("@/messenger/accounts/enum");
    let acceptedRecipients = 0;
    for (const to of API_UNLOCK_ALERT_RECIPIENTS) {
      const sent = await EmailSendingRepository.sendEmail(
        {
          ...mail,
          subject: `${subject} (${user.id.slice(0, 8)})`,
          toEmail: to,
          toName: to,
          locale,
          campaignType: CampaignType.SYSTEM,
          skipRateLimitCheck: true,
        },
        logger,
        locale,
      );
      if (sent.success && sent.data.result.accepted.includes(to)) {
        acceptedRecipients++;
      } else {
        logger.error("Locked API cap alert mail failed", {
          ...details,
          to,
          error: sent.success
            ? "SMTP did not accept the recipient"
            : sent.message,
        });
      }
    }
    if (acceptedRecipients === API_UNLOCK_ALERT_RECIPIENTS.length) {
      if (refundLock) {
        logger.info(
          "Locked API account refused after a refund or dispute",
          details,
        );
      } else if (allowanceExhausted) {
        logger.info(
          "Locked API account reached its /v1 waiting-period allowance",
          details,
        );
      } else {
        logger.info(
          OperationalOutcome.API_LOCKED_ALLOWANCE_INSUFFICIENT,
          details,
        );
      }
    }
  } catch (error) {
    logger.error("Locked API cap alert failed", parseError(error), details);
  }
}
