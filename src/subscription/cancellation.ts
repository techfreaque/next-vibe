/**
 * Subscription cancellations: store why (provider webhooks + in-app cancel)
 * and mail the ops inboxes. A customer's own cancellation is reported with the
 * answer to "why" a little later (cancel/answer/report); every other end at
 * once.
 *
 * - Provider data only fills fields it carries, and nothing but the trigger
 *   once the plan was canceled here (the webhook echoes our own note).
 * - The alert is claimed atomically (cancellation_alerted_at IS NULL), so
 *   webhook retries, the at-period-end -> ended transition and the
 *   in-app/webhook race all send it once. Reactivation clears the claim.
 * - A plan ended because the card issuer flagged the payment (dispute or
 *   issuer-alert refund) keeps that trigger and says so in the alert, so
 *   nobody treats it as a normal churn. When the provider's cancel webhook
 *   beat the refund webhook (Whop does), the dispute handling releases the
 *   claim and a corrected alert follows.
 * - Never fails the caller.
 */

import "server-only";

import {
  and,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";

import { paymentRefunds, paymentTransactions } from "../payment/db";
import { PaymentStatus, RefundStatus } from "../payment/enum";
import { decimalToMinor, minorToDecimal } from "../payment/money";
import type { WebhookCancellationDetails } from "../payment/providers/types";
import {
  protectiveRefundCases,
  protectiveRefundMemberships,
  type protectiveRefundTriggers,
} from "../payment/risk/protective-refund/db";
import type { SubscriptionCancellation } from "./cancel/answer/db";
import { CancellationAnswerRepository } from "./cancel/answer/repository";
import {
  hasCancellationData,
  normalizeCancellation,
  type NormalizedCancellation,
} from "./cancellation-details";
import {
  type ChurnExperience,
  tryBuildChurnExperience,
} from "./cancellation-experience";
import { type CancellationAlert, composeChurnMail } from "./churn-mail/compose";
import { type Subscription, subscriptions } from "./db";
import {
  CancellationSource,
  type CancellationSourceValue,
  CancellationTrigger,
  type CancellationTriggerValue,
  DISPUTE_CANCELLATION_TRIGGERS,
  NON_CHURN_CANCELLATION_TRIGGERS,
  SubscriptionStatus,
} from "./enum";

/** Ops inboxes only (platform system mail). Never a personal address. */
export const CANCELLATION_ALERT_RECIPIENTS = [
  "hi@unbottled.ai",
  "thea@unbottled.ai",
] as const;

/**
 * Mail goes out on the production instance only: Atlas/Hermes dev, tests
 * and previews claim the alert (same state) but only log it.
 */
export const cancellationAlertConfig = {
  mailEnabled: (): boolean =>
    coreEnv.NODE_ENV === Environment.PRODUCTION && !coreEnv.IS_PREVIEW_MODE,
};

/** Ended because the card issuer flagged or disputed the payment. */
export function isDisputeTrigger(
  trigger: typeof CancellationTriggerValue | null,
): boolean {
  return trigger !== null && DISPUTE_CANCELLATION_TRIGGERS.includes(trigger);
}

/** Ended because card fraud protection issued a protective refund. */
export function isProtectiveRefundTrigger(
  trigger: typeof CancellationTriggerValue | null,
): boolean {
  return trigger === CancellationTrigger.PROTECTIVE_REFUND;
}

/** Ended by a card-issuer dispute/alert or protective refund (never customer churn). */
export function isNonChurnTrigger(
  trigger: typeof CancellationTriggerValue | null,
): boolean {
  return trigger !== null && NON_CHURN_CANCELLATION_TRIGGERS.includes(trigger);
}

/**
 * The stored trigger after a merge: a dispute or protective-refund trigger is
 * never replaced by a later normal one (the provider's own cancel webhook says
 * nothing about why we or the card issuer ended it).
 */
export function mergeTrigger(
  stored: typeof CancellationTriggerValue | null,
  incoming: typeof CancellationTriggerValue | null,
): typeof CancellationTriggerValue | null {
  if (!incoming) {
    return stored;
  }
  if (isNonChurnTrigger(stored) && !isNonChurnTrigger(incoming)) {
    return stored;
  }
  return incoming;
}

/**
 * Merge provider-reported details into the row (only non-null fields), then
 * send the churn alert once.
 */
export async function recordProviderCancellation(
  subscriptionId: string,
  details: WebhookCancellationDetails | undefined,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const normalized = normalizeCancellation(details);
    if (hasCancellationData(normalized)) {
      await storeCancellation(
        subscriptionId,
        normalized,
        CancellationSource.PROVIDER,
      );
    }
    queueCancellationAlert(subscriptionId, logger);
  } catch (error) {
    logger.error("Failed to record provider cancellation", {
      error: parseError(error),
      subscriptionId,
    });
  }
}

/**
 * In-app reason, stored before the provider call so a webhook that races
 * the cancel request already finds it.
 */
export async function storeCancellation(
  subscriptionId: string,
  value: NormalizedCancellation,
  source: typeof CancellationSourceValue,
): Promise<void> {
  const [row] = await db
    .select({
      reason: subscriptions.cancellationReason,
      feedback: subscriptions.cancellationFeedback,
      comment: subscriptions.cancellationComment,
      trigger: subscriptions.cancellationTrigger,
      source: subscriptions.cancellationSource,
    })
    .from(subscriptions)
    .where(eq(subscriptions.id, subscriptionId))
    .limit(1);
  if (!row) {
    return;
  }
  // The provider's webhook only repeats what we sent it when the plan was
  // canceled here: it never adds words in the customer's name.
  const echo =
    source === CancellationSource.PROVIDER &&
    row.source !== null &&
    row.source !== CancellationSource.PROVIDER;
  await db
    .update(subscriptions)
    .set({
      ...(!echo && {
        cancellationReason: value.reason ?? row.reason,
        cancellationFeedback: value.feedback ?? row.feedback,
        cancellationComment: value.comment ?? row.comment,
        cancellationSource: source,
      }),
      cancellationTrigger: mergeTrigger(row.trigger, value.trigger),
    })
    .where(eq(subscriptions.id, subscriptionId));
}

/** Subscription is running again: forget the old reason and alert claim. */
export async function clearCancellation(subscriptionId: string): Promise<void> {
  await db
    .update(subscriptions)
    .set({
      cancellationReason: null,
      cancellationFeedback: null,
      cancellationComment: null,
      cancellationTrigger: null,
      cancellationSource: null,
      cancellationAlertedAt: null,
    })
    .where(
      and(
        eq(subscriptions.id, subscriptionId),
        sql`(${subscriptions.cancellationAlertedAt} is not null or ${subscriptions.cancellationSource} is not null)`,
      ),
    );
  await CancellationAnswerRepository.close({ subscriptionId });
}

export interface RevenueLine {
  currency: string;
  gross: string;
  refunded: string;
  net: string;
}

/** Per-currency lifetime gross paid, refunded and net revenue for one user. */
export async function revenueToDate(userId: string): Promise<RevenueLine[]> {
  const [txRows, refundRows] = await Promise.all([
    db
      .select({
        id: paymentTransactions.id,
        currency: paymentTransactions.currency,
        amount: paymentTransactions.amount,
        status: paymentTransactions.status,
      })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.userId, userId),
          inArray(paymentTransactions.status, [
            PaymentStatus.SUCCEEDED,
            PaymentStatus.REFUNDED,
          ]),
        ),
      ),
    db
      .select({
        transactionId: paymentRefunds.transactionId,
        amount: paymentRefunds.amount,
      })
      .from(paymentRefunds)
      .where(
        and(
          eq(paymentRefunds.userId, userId),
          eq(paymentRefunds.status, RefundStatus.SUCCEEDED),
        ),
      ),
  ]);
  const refundedByTx = new Map<string, number>();
  for (const refund of refundRows) {
    const minor = decimalToMinor(refund.amount) ?? 0;
    refundedByTx.set(
      refund.transactionId,
      (refundedByTx.get(refund.transactionId) ?? 0) + minor,
    );
  }
  const totals = new Map<
    string,
    { grossMinor: number; refundedMinor: number }
  >();
  for (const tx of txRows) {
    const grossMinor = decimalToMinor(tx.amount) ?? 0;
    const recordedRefund = refundedByTx.get(tx.id) ?? 0;
    const refundedMinor =
      recordedRefund > 0
        ? Math.min(grossMinor, recordedRefund)
        : tx.status === PaymentStatus.REFUNDED
          ? grossMinor
          : 0;
    const entry = totals.get(tx.currency) ?? {
      grossMinor: 0,
      refundedMinor: 0,
    };
    entry.grossMinor += grossMinor;
    entry.refundedMinor += refundedMinor;
    totals.set(tx.currency, entry);
  }
  return [...totals.entries()]
    .toSorted(([left], [right]) => left.localeCompare(right))
    .map(([currency, { grossMinor, refundedMinor }]) => ({
      currency,
      gross: minorToDecimal(grossMinor),
      refunded: minorToDecimal(refundedMinor),
      net: minorToDecimal(grossMinor - refundedMinor),
    }));
}

/** A protective-refund case that ended this subscription. */
export interface ProtectiveRefundCancellation {
  caseId: string;
  trigger: (typeof protectiveRefundTriggers)[number];
  actorUserId: string | null;
  createdAt: Date;
}

/** Protective-refund case that claimed this subscription, if any. */
async function findProtectiveRefundCase(
  subscription: Pick<
    Subscription,
    | "id"
    | "userId"
    | "provider"
    | "providerSubscriptionId"
    | "currentPeriodStart"
  >,
): Promise<ProtectiveRefundCancellation | null> {
  if (!subscription.userId) {
    return null;
  }
  const key = subscription.providerSubscriptionId
    ? eq(
        protectiveRefundMemberships.providerSubscriptionId,
        subscription.providerSubscriptionId,
      )
    : subscription.currentPeriodStart
      ? and(
          isNull(protectiveRefundMemberships.providerSubscriptionId),
          eq(protectiveRefundMemberships.localSubscriptionId, subscription.id),
          eq(
            protectiveRefundMemberships.currentPeriodStart,
            subscription.currentPeriodStart,
          ),
        )
      : sql`false`;
  const [row] = await db
    .select({
      caseId: protectiveRefundCases.id,
      trigger: protectiveRefundCases.trigger,
      actorUserId: protectiveRefundCases.actorUserId,
      createdAt: protectiveRefundCases.createdAt,
    })
    .from(protectiveRefundMemberships)
    .innerJoin(
      protectiveRefundCases,
      eq(protectiveRefundCases.id, protectiveRefundMemberships.caseId),
    )
    .where(
      and(
        eq(protectiveRefundMemberships.userId, subscription.userId),
        eq(protectiveRefundMemberships.provider, subscription.provider),
        key,
      ),
    )
    .orderBy(desc(protectiveRefundCases.createdAt))
    .limit(1);
  return row ?? null;
}

/** A refund the provider made because the card issuer raised a dispute alert. */
export interface IssuerAlertRefund {
  providerRefundId: string;
  amount: string;
  currency: string;
  refundedAt: Date;
}

/** Newest issuer-alert refund of this user's payments since the plan started. */
async function latestIssuerAlertRefund(
  userId: string,
  since: Date,
): Promise<IssuerAlertRefund | null> {
  const [row] = await db
    .select({
      providerRefundId: paymentRefunds.providerRefundId,
      amount: paymentRefunds.amount,
      currency: paymentRefunds.currency,
      createdAt: paymentRefunds.createdAt,
    })
    .from(paymentRefunds)
    .where(
      and(
        eq(paymentRefunds.userId, userId),
        gte(paymentRefunds.createdAt, since),
        sql`(${paymentRefunds.metadata}->>'issuerAlert')::boolean is true`,
      ),
    )
    .orderBy(desc(paymentRefunds.createdAt))
    .limit(1);
  return row
    ? {
        providerRefundId: row.providerRefundId,
        amount: row.amount,
        currency: row.currency,
        refundedAt: row.createdAt,
      }
    : null;
}

/** Localized subject, summary, and both parts of the operator notice. */
export function composeCancellationAlert(
  subscription: Subscription,
  revenue: RevenueLine[] | null,
  now: Date,
  issuerRefund: IssuerAlertRefund | null = null,
  protectiveRefund: ProtectiveRefundCancellation | null = null,
  experience: ChurnExperience | null = null,
  locale: CountryLanguage = getInternalMailLocale(),
  answer: SubscriptionCancellation | null = null,
): CancellationAlert {
  return composeChurnMail(
    subscription,
    revenue,
    now,
    issuerRefund,
    protectiveRefund,
    experience,
    locale,
    [],
    answer,
  );
}

/**
 * The customer's own cancellation mail, sent with the kept alert claim so it
 * goes out once per cancellation (providers whose own mails are off).
 */
async function sendCustomerCancellationNotice(
  subscription: Subscription,
  logger: EndpointLogger,
  now: Date,
  answer: SubscriptionCancellation | null = null,
): Promise<void> {
  const { CustomerNoticeRepository } =
    await import("../payment/customer-notice/repository");
  await CustomerNoticeRepository.sendCancellation(
    subscription,
    logger,
    now,
    // Whoever gave a reason already is not asked again.
    answer && answer.reasons.length === 0 ? answer.id : undefined,
  );
}

/** Register delivery before returning from the cancellation request. */
export function queueCancellationAlert(
  subscriptionId: string,
  logger: EndpointLogger,
): void {
  trackBackgroundWork(
    (async (): Promise<void> => {
      await sendCancellationAlertOnce(subscriptionId, logger);
    })(),
  );
}

async function readAlertSource<T>(
  name: string,
  subscriptionId: string,
  logger: EndpointLogger,
  read: () => Promise<T>,
): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    logger.error("Cancellation alert source failed", {
      source: name,
      subscriptionId,
      error: parseError(error),
    });
    return null;
  }
}

/**
 * Mails the operators who left, why, and what the account went through. Only
 * logged outside production.
 * @returns false when no inbox took the mail
 */
export async function sendOperatorAlert(
  subscription: Subscription,
  logger: EndpointLogger,
  now: Date,
  issuerRefund: IssuerAlertRefund | null,
  protectiveRefund: ProtectiveRefundCancellation | null,
  answer: SubscriptionCancellation | null = null,
): Promise<boolean> {
  const { id: subscriptionId, userId } = subscription;
  // A failed part is logged and the base alert still goes out.
  const locale = getInternalMailLocale();
  const [experience, revenue] = await Promise.all([
    tryBuildChurnExperience(
      subscription,
      logger,
      now,
      locale,
      false,
      subscription,
    ),
    userId
      ? readAlertSource("revenue", subscriptionId, logger, () =>
          revenueToDate(userId),
        )
      : null,
  ]);
  const alert = composeCancellationAlert(
    subscription,
    revenue,
    now,
    issuerRefund,
    protectiveRefund,
    experience,
    locale,
    answer,
  );
  if (!cancellationAlertConfig.mailEnabled()) {
    logger.info("Cancellation alert (mail only on production)", {
      subscriptionId,
      subject: alert.subject,
    });
    return true;
  }
  const { EmailSendingRepository } =
    await import("@/messenger/providers/email/smtp-client/email-sending/repository");
  const { CampaignType } = await import("@/messenger/accounts/enum");
  const { renderChurnMail } = await import("./churn-mail/email");
  const mail = renderChurnMail(alert, locale);
  let sent = false;
  for (const to of CANCELLATION_ALERT_RECIPIENTS) {
    const result = await EmailSendingRepository.sendEmail(
      {
        ...mail,
        templateId: "cancellation-alert",
        subject: alert.subject,
        toEmail: to,
        toName: to,
        locale,
        campaignType: CampaignType.SYSTEM,
      },
      logger,
      locale,
    );
    if (result.success) {
      sent = true;
    } else {
      logger.error("Cancellation alert mail failed", {
        to,
        subscriptionId,
        error: result.message,
      });
    }
  }
  if (sent) {
    logger.info("Cancellation alert sent", {
      subscriptionId,
      userId,
      provider: subscription.provider,
      reason: subscription.cancellationReason,
      trigger: subscription.cancellationTrigger,
    });
  }
  return sent;
}

/**
 * Claim + send. On total send failure the claim is released, so the next
 * webhook for this subscription retries.
 * @returns true when the alert went out now
 */
export async function sendCancellationAlertOnce(
  subscriptionId: string,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<boolean> {
  const ownsClaim = and(
    eq(subscriptions.id, subscriptionId),
    eq(subscriptions.cancellationAlertedAt, now),
  );
  let releaseOnFailure = false;
  try {
    const [firstClaim] = await db
      .update(subscriptions)
      .set({ cancellationAlertedAt: now })
      .where(
        and(
          eq(subscriptions.id, subscriptionId),
          isNotNull(subscriptions.userId),
          isNull(subscriptions.cancellationAlertedAt),
          or(
            eq(subscriptions.cancelAtPeriodEnd, true),
            isNotNull(subscriptions.cancelAt),
            isNotNull(subscriptions.canceledAt),
            eq(subscriptions.status, SubscriptionStatus.CANCELED),
            eq(subscriptions.status, SubscriptionStatus.INCOMPLETE_EXPIRED),
          ),
        ),
      )
      .returning();
    if (!firstClaim?.userId) {
      return false;
    }
    const { userId } = firstClaim;
    releaseOnFailure = true;
    // A protective refund case or an issuer-alert refund already on file names
    // the cause, even when the provider's cancel webhook carried no reason.
    const [protectiveRefund, issuerRefund] = await Promise.all([
      readAlertSource("protective refund", subscriptionId, logger, () =>
        findProtectiveRefundCase(firstClaim),
      ),
      readAlertSource("issuer refund", subscriptionId, logger, () =>
        latestIssuerAlertRefund(userId, firstClaim.createdAt),
      ),
    ]);
    let claimed = firstClaim;
    if (
      protectiveRefund &&
      !isProtectiveRefundTrigger(firstClaim.cancellationTrigger)
    ) {
      const source =
        protectiveRefund.trigger !== "manual" && !protectiveRefund.actorUserId
          ? CancellationSource.SYSTEM
          : CancellationSource.ADMIN;
      const [marked] = await db
        .update(subscriptions)
        .set({
          cancellationTrigger: CancellationTrigger.PROTECTIVE_REFUND,
          cancellationSource: source,
        })
        .where(eq(subscriptions.id, subscriptionId))
        .returning();
      claimed = marked ?? firstClaim;
    } else if (
      issuerRefund &&
      !isNonChurnTrigger(firstClaim.cancellationTrigger)
    ) {
      const [marked] = await db
        .update(subscriptions)
        .set({ cancellationTrigger: CancellationTrigger.ISSUER_ALERT_REFUND })
        .where(eq(subscriptions.id, subscriptionId))
        .returning();
      claimed = marked ?? firstClaim;
    }
    if (isNonChurnTrigger(claimed.cancellationTrigger)) {
      // The confirmed monetary reversal owns the ops mail, even when
      // there is no local subscription to cancel.
      releaseOnFailure = false;
      await sendCustomerCancellationNotice(claimed, logger, now);
      return true;
    }
    if (claimed.cancellationTrigger === CancellationTrigger.CUSTOMER_REQUEST) {
      // The customer hears it at once. The operator mail waits for the answer
      // (cancel/answer/report).
      releaseOnFailure = false;
      const answer = await CancellationAnswerRepository.open(claimed);
      await sendCustomerCancellationNotice(claimed, logger, now, answer);
      return true;
    }
    const sent = await sendOperatorAlert(
      claimed,
      logger,
      now,
      protectiveRefund ? null : issuerRefund,
      protectiveRefund,
    );
    if (!sent) {
      await db
        .update(subscriptions)
        .set({ cancellationAlertedAt: null })
        .where(ownsClaim);
      return false;
    }
    releaseOnFailure = false;
    await sendCustomerCancellationNotice(claimed, logger, now);
    return true;
  } catch (error) {
    logger.error("Cancellation alert failed", {
      error: parseError(error),
      subscriptionId,
    });
    if (releaseOnFailure) {
      await db
        .update(subscriptions)
        .set({ cancellationAlertedAt: null })
        .where(ownsClaim)
        .catch((claimError) => {
          logger.error("Cancellation alert claim release failed", {
            subscriptionId,
            error: parseError(claimError),
          });
        });
    }
    return false;
  }
}
