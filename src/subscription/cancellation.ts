/**
 * Subscription cancellations: store why (provider webhooks + in-app cancel)
 * and mail ONE churn alert per cancellation to the ops inboxes.
 *
 * - Provider data only fills fields it carries; an in-app reason is never
 *   wiped by a webhook without one.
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
  sql,
} from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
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
import {
  hasCancellationData,
  normalizeCancellation,
  type NormalizedCancellation,
} from "./cancellation-details";
import {
  type ChurnExperience,
  renderChurnExperience,
  tryBuildChurnExperience,
} from "./cancellation-experience";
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
import { scopedTranslation, type SubscriptionTranslationKey } from "./i18n";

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

const DAY_MS = 86_400_000;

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
    await sendCancellationAlertOnce(subscriptionId, logger);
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
  await db
    .update(subscriptions)
    .set({
      cancellationReason: value.reason ?? row.reason,
      cancellationFeedback: value.feedback ?? row.feedback,
      cancellationComment: value.comment ?? row.comment,
      cancellationTrigger: mergeTrigger(row.trigger, value.trigger),
      // In-app / admin / system stay authoritative: provider webhooks echo back.
      cancellationSource:
        source === CancellationSource.PROVIDER
          ? (row.source ?? source)
          : source,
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

export interface CancellationAlert {
  subject: string;
  body: string;
}

/** Subject and plain-text body for the operator's cancellation notice. */
export function composeCancellationAlert(
  subscription: Subscription,
  revenue: RevenueLine[],
  now: Date,
  issuerRefund: IssuerAlertRefund | null = null,
  protectiveRefund: ProtectiveRefundCancellation | null = null,
  experience: ChurnExperience | null = null,
  locale: CountryLanguage = getInternalMailLocale(),
): CancellationAlert {
  const { t } = scopedTranslation.scopedT(locale);
  const intlLocale = stableIntlLocale(locale);
  const number = new Intl.NumberFormat(intlLocale);
  const time = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  const date = (value: Date): string => `${time.format(value)} UTC`;
  const money = (value: string, currency: string): string =>
    new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      currencyDisplay: "code",
    }).format(Number(value));
  const revenueText = (key: "gross" | "refunded" | "net"): string =>
    revenue.map((line) => money(line[key], line.currency)).join(" + ") ||
    number.format(0);
  const label = (value: SubscriptionTranslationKey | null): string =>
    value ? t(value) : "-";
  const row = (key: SubscriptionTranslationKey, value: string): string =>
    `${t(key)}: ${value}`;
  const ended =
    subscription.status === SubscriptionStatus.CANCELED ||
    (!subscription.cancelAtPeriodEnd && !subscription.cancelAt);
  const accessEnds = ended
    ? (subscription.endedAt ?? now)
    : (subscription.cancelAt ?? subscription.currentPeriodEnd);
  const tenureDays = Math.max(
    0,
    Math.round((now.getTime() - subscription.createdAt.getTime()) / DAY_MS),
  );
  const plan = `${label(subscription.planId)} ${label(subscription.billingInterval).toLocaleLowerCase(intlLocale)}`;
  const provider = label(subscription.provider);
  const protective =
    protectiveRefund !== null ||
    isProtectiveRefundTrigger(subscription.cancellationTrigger);
  const disputed =
    !protective && isDisputeTrigger(subscription.cancellationTrigger);
  const protectiveActor =
    protectiveRefund && !protectiveRefund.actorUserId
      ? protectiveRefund.trigger === "blocked_card"
        ? t("churnMail.actorCard")
        : protectiveRefund.trigger === "risk_rule"
          ? t("churnMail.actorRule")
          : t("churnMail.actorAdmin")
      : t("churnMail.actorAdmin");
  const protectiveTriggerText = `${t("churnMail.protective")}, ${protectiveActor}`;
  const refundMoney = issuerRefund
    ? money(issuerRefund.amount, issuerRefund.currency)
    : null;
  const refundText = issuerRefund
    ? `${refundMoney}, ${issuerRefund.providerRefundId}`
    : null;
  const why = protective
    ? `${protectiveTriggerText}${protectiveRefund ? ` (${row("churnMail.case", protectiveRefund.caseId)})` : ""}`
    : disputed
      ? `${label(subscription.cancellationTrigger)}${refundText ? ` (${refundText})` : ""}`
      : subscription.cancellationReason || subscription.cancellationTrigger
        ? label(
            subscription.cancellationReason ?? subscription.cancellationTrigger,
          )
        : t("churnMail.unknown");
  const status = t(
    ended || protective ? "churnMail.canceled" : "churnMail.scheduled",
  );
  const subject = `[unbottled ${protective ? "protective refund" : "churn"}] ${plan} (${provider}) ${status}: ${why}`;
  const body = [
    protective
      ? t("churnMail.protectiveIntro")
      : disputed
        ? t("churnMail.disputedIntro")
        : `${plan}: ${status}.`,
    "",
    row("churnMail.plan", plan),
    row(
      "churnMail.provider",
      `${provider} (${subscription.providerSubscriptionId ?? "-"})`,
    ),
    row(
      "churnMail.status",
      `${label(subscription.status)}${ended ? "" : ` (${t("churnMail.active")})`}`,
    ),
    row("churnMail.accessEnds", accessEnds ? date(accessEnds) : "-"),
    row(
      "churnMail.subscribed",
      `${date(subscription.createdAt)} (${t("churnMail.days", { count: number.format(tenureDays) })})`,
    ),
    row("churnMail.gross", revenueText("gross")),
    row("churnMail.refunded", revenueText("refunded")),
    row("churnMail.net", revenueText("net")),
    "",
    row(
      "churnMail.trigger",
      protective
        ? protectiveTriggerText
        : label(subscription.cancellationTrigger),
    ),
    row("churnMail.reason", label(subscription.cancellationReason)),
    row("churnMail.feedback", subscription.cancellationFeedback ?? "-"),
    row("churnMail.comment", subscription.cancellationComment ?? "-"),
    row("churnMail.source", label(subscription.cancellationSource)),
    ...(protectiveRefund
      ? [row("churnMail.case", protectiveRefund.caseId)]
      : []),
    ...(issuerRefund
      ? [
          row(
            "churnMail.refund",
            `${refundMoney} (${issuerRefund.providerRefundId}) · ${date(issuerRefund.refundedAt)}`,
          ),
        ]
      : []),
    ...(experience ? ["", ...renderChurnExperience(experience, locale)] : []),
    "",
    row("churnMail.user", subscription.userId ?? "-"),
    row("churnMail.subscription", subscription.id),
  ].join("\n");
  return { subject, body };
}

/**
 * The customer's own cancellation mail, sent with the kept alert claim so it
 * goes out once per cancellation (providers whose own mails are off).
 */
async function sendCustomerCancellationNotice(
  subscription: Subscription,
  logger: EndpointLogger,
  now: Date,
): Promise<void> {
  const { CustomerNoticeRepository } =
    await import("../payment/customer-notice/repository");
  await CustomerNoticeRepository.sendCancellation(subscription, logger, now);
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
  try {
    const [firstClaim] = await db
      .update(subscriptions)
      .set({ cancellationAlertedAt: now })
      .where(
        and(
          eq(subscriptions.id, subscriptionId),
          isNotNull(subscriptions.userId),
          isNull(subscriptions.cancellationAlertedAt),
        ),
      )
      .returning();
    if (!firstClaim?.userId) {
      return false;
    }
    // A protective refund case or an issuer-alert refund already on file names
    // the cause, even when the provider's cancel webhook carried no reason.
    const [protectiveRefund, issuerRefund] = await Promise.all([
      findProtectiveRefundCase(firstClaim),
      latestIssuerAlertRefund(firstClaim.userId, firstClaim.createdAt),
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
      await sendCustomerCancellationNotice(claimed, logger, now);
      return true;
    }
    // Built after the claim: a failure logs and the base alert still goes out.
    const experience = await tryBuildChurnExperience(claimed, logger, now);
    const locale = getInternalMailLocale();
    const alert = composeCancellationAlert(
      claimed,
      await revenueToDate(firstClaim.userId),
      now,
      protectiveRefund ? null : issuerRefund,
      protectiveRefund,
      experience,
      locale,
    );
    if (!cancellationAlertConfig.mailEnabled()) {
      logger.info("Cancellation alert (mail only on production)", {
        subscriptionId,
        subject: alert.subject,
      });
      await sendCustomerCancellationNotice(claimed, logger, now);
      return true;
    }

    const { EmailSendingRepository } =
      await import("@/messenger/providers/email/smtp-client/email-sending/repository");
    const { CampaignType } = await import("@/messenger/accounts/enum");
    const { CancellationAlertMail } = await import("./cancellation-alert-mail");
    let sent = false;
    for (const to of CANCELLATION_ALERT_RECIPIENTS) {
      const result = await EmailSendingRepository.sendEmail(
        {
          jsx: CancellationAlertMail({ ...alert, locale }),
          subject: alert.subject,
          text: alert.body,
          toEmail: to,
          toName: to,
          locale,
          campaignType: CampaignType.SYSTEM,
          skipRateLimitCheck: true,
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
    if (!sent) {
      await db
        .update(subscriptions)
        .set({ cancellationAlertedAt: null })
        .where(eq(subscriptions.id, subscriptionId));
      return false;
    }
    logger.info("Cancellation alert sent", {
      subscriptionId,
      userId: claimed.userId,
      provider: claimed.provider,
      reason: claimed.cancellationReason,
      trigger: claimed.cancellationTrigger,
    });
    await sendCustomerCancellationNotice(claimed, logger, now);
    return true;
  } catch (error) {
    logger.error("Cancellation alert failed", {
      error: parseError(error),
      subscriptionId,
    });
    return false;
  }
}
