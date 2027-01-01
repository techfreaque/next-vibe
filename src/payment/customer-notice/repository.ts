/**
 * Billing notices we send ourselves (system sender hi@), for providers whose
 * own customer mails are switched off (Whop: account preferences
 * cancellation / failed payment / renewal reminder / review request off).
 * Server-only.
 *
 * - receipt / refund: when the provider payment's invoice or credit note is
 *   issued (accounting capture, webhook or retry task), with a link to the
 *   issued. Claimed once per document in its metadata
 *   (`customerNoticeSentAt`), released when the send fails. Documents for
 *   payments older than NOTICE_MAX_AGE_MS (backfills, late retries) are not
 *   mailed.
 * - paymentFailed: first failed renewal charge of a plan (grace end date).
 * - cancelScheduled / planEnded: once per cancellation, from the churn alert
 *   claim; not for disputed payments (the dispute notice covers those).
 * - renewalReminder: RENEWAL_REMINDER_DAYS before each renewal, replacing
 *   Whop's own reminder (cron in renewal-reminder/, claimed once per period).
 *
 * Never throws; failures are logged.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { z } from "zod";

import { CREDIT_DECIMAL_PLACES } from "@/credits/precision";
import { configScopedTranslation } from "@/env/i18n";
import { scopedTranslation as answerTranslation } from "@/subscription/cancel/answer/i18n";
import { cancellationAnswerLink } from "@/subscription/cancel/answer/link";
import {
  REASON_KEYS,
  reasonsInOrder,
} from "@/subscription/cancel/answer/reasons";
import type { Subscription } from "@/subscription/db";
import {
  NON_CHURN_CANCELLATION_TRIGGERS,
  SubscriptionStatus,
} from "@/subscription/enum";
import { scopedTranslation as subscriptionScopedTranslation } from "@/subscription/i18n";
import {
  formatPlannedChange,
  formatRenewalCharge,
} from "@/subscription/planned-change-format";
import type {
  PlannedChange,
  RenewalCharge,
} from "@/subscription/planned-change-schema";

import { createTrackingContext } from "../../messenger/providers/email/smtp-client/components/tracking_context.email";
import { EmailSendingRepository } from "../../messenger/providers/email/smtp-client/email-sending/repository";
import {
  accountingDocumentId,
  ProviderDocumentIssuer,
} from "../accounting/sale-document";
import {
  paymentInvoiceLines,
  paymentInvoices,
  paymentTransactions,
} from "../db";
import {
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "../enum";
import { buildInvoiceViewUrl } from "../invoice/shared/view-token";
import type { PartialCreditReceipt } from "../providers/nowpayments/payment-record";
import {
  canClaimProviderDocumentNotice,
  suppressProtectiveMembershipNotice,
} from "../risk/protective-refund/notice-guard";
import {
  customerNoticeEmailTemplate,
  CustomerNoticeKind,
  type CustomerNoticeKindValue,
  type CustomerNoticeProps,
  customerNoticeSubject,
} from "./email";

/** Providers whose customers get our billing notices (name on the statement). */
const NOTICE_PROVIDERS: Partial<Record<typeof PaymentProviderValue, string>> = {
  [PaymentProvider.WHOP]: "Whop",
};

/** Receipts and refunds older than this are never mailed (backfills). */
export const NOTICE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const SENT_KEY = "customerNoticeSentAt";
const DELAYED_NOTICE_CLAIM_KEY = "delayedPaymentNoticeClaim";

const issuedLive = z.object({
  issuedBy: z.literal(ProviderDocumentIssuer.LIVE),
});

export function sendsCustomerNotices(
  provider: typeof PaymentProviderValue,
): boolean {
  return NOTICE_PROVIDERS[provider] !== undefined;
}

interface NoticeContent {
  kind: CustomerNoticeKindValue;
  itemName: string;
  amount: string;
  date: string;
  documentUrl: string;
  accountPath?: string;
  partialCrypto?: CustomerNoticeProps["partialCrypto"];
  reasonLinks?: CustomerNoticeProps["reasonLinks"];
}

export class CustomerNoticeRepository {
  static async sendPartialCryptoCredit(
    userId: string,
    receipt: PartialCreditReceipt,
    paymentId: string,
    logger: EndpointLogger,
  ): Promise<boolean> {
    return await CustomerNoticeRepository.send(
      userId,
      "NOWPayments",
      (locale) => {
        const format = new Intl.NumberFormat(toIntlLocale(locale), {
          maximumFractionDigits: CREDIT_DECIMAL_PLACES,
        });
        return {
          kind: CustomerNoticeKind.PARTIAL_CRYPTO_CREDIT,
          itemName: paymentId,
          amount: format.format(receipt.credits),
          date: "",
          documentUrl: "",
          accountPath: "user/support",
          partialCrypto:
            receipt.fullCredits !== undefined && receipt.amounts
              ? {
                  ...receipt.amounts,
                  fullCredits: format.format(receipt.fullCredits),
                  subscription: receipt.subscription ?? false,
                }
              : undefined,
        };
      },
      logger,
      { onceKey: `partial-crypto-credit:${paymentId}` },
    );
  }

  /** Notice kind for a plan whose cancellation was just claimed. */
  static cancellationKind(
    subscription: Pick<
      Subscription,
      "status" | "cancelAtPeriodEnd" | "cancelAt" | "currentPeriodEnd"
    >,
    now: Date,
  ): {
    kind:
      | typeof CustomerNoticeKind.CANCEL_SCHEDULED
      | typeof CustomerNoticeKind.PLAN_ENDED;
    date: Date;
  } {
    const accessEnd = subscription.cancelAt ?? subscription.currentPeriodEnd;
    if (
      subscription.status !== SubscriptionStatus.CANCELED &&
      subscription.cancelAtPeriodEnd &&
      accessEnd &&
      accessEnd.getTime() > now.getTime()
    ) {
      return { kind: CustomerNoticeKind.CANCEL_SCHEDULED, date: accessEnd };
    }
    return { kind: CustomerNoticeKind.PLAN_ENDED, date: now };
  }

  /**
   * Receipt (invoice) or refund (credit note) for the document issued from
   * an accounting evidence row. Idempotent per issued.
   */
  static async sendDocumentNotice(
    evidenceId: string,
    provider: typeof PaymentProviderValue,
    logger: EndpointLogger,
    now: Date = new Date(),
  ): Promise<boolean> {
    const processorName = NOTICE_PROVIDERS[provider];
    if (processorName === undefined) {
      return false;
    }
    try {
      const [issued] = await db
        .select({
          id: paymentInvoices.id,
          userId: paymentInvoices.userId,
          amount: paymentInvoices.amount,
          currency: paymentInvoices.currency,
          paidAt: paymentInvoices.paidAt,
          metadata: paymentInvoices.metadata,
        })
        .from(paymentInvoices)
        .where(
          eq(
            paymentInvoices.providerInvoiceId,
            accountingDocumentId(evidenceId),
          ),
        )
        .limit(1);
      if (!issued?.userId || !issued.paidAt) {
        return false;
      }
      // Only documents the live payment/refund path issued: backfilled
      // ones (--redate-invoices) belong to payments Whop already mailed.
      if (!issuedLive.safeParse(issued.metadata).success) {
        logger.info("Billing notice skipped: document was not issued live", {
          invoiceId: issued.id,
        });
        return false;
      }
      if (now.getTime() - issued.paidAt.getTime() > NOTICE_MAX_AGE_MS) {
        logger.info("Billing notice skipped: payment is older than a week", {
          invoiceId: issued.id,
        });
        return false;
      }
      const [line] = await db
        .select({ description: paymentInvoiceLines.description })
        .from(paymentInvoiceLines)
        .where(eq(paymentInvoiceLines.invoiceId, issued.id))
        .limit(1);
      const [claimed] = await db
        .update(paymentInvoices)
        .set({
          metadata: sql`coalesce(${paymentInvoices.metadata}, '{}'::jsonb) || jsonb_build_object(${SENT_KEY}::text, ${now.toISOString()}::text)`,
        })
        .where(
          and(
            eq(paymentInvoices.id, issued.id),
            canClaimProviderDocumentNotice(evidenceId, provider),
            sql`not (coalesce(${paymentInvoices.metadata}, '{}'::jsonb) ? ${SENT_KEY}::text)`,
          ),
        )
        .returning({ id: paymentInvoices.id });
      if (!claimed) {
        return false;
      }
      const amount = Math.abs(Number(issued.amount));
      const paidAt = issued.paidAt;
      const sent = await CustomerNoticeRepository.send(
        issued.userId,
        processorName,
        (locale) => ({
          kind:
            Number(issued.amount) < 0
              ? CustomerNoticeKind.REFUND
              : CustomerNoticeKind.RECEIPT,
          itemName: line?.description ?? "",
          amount: formatMoney(amount, issued.currency, toIntlLocale(locale)),
          date: formatDate(paidAt, locale),
          documentUrl: buildInvoiceViewUrl(issued.id),
        }),
        logger,
        {
          documentId: issued.id,
          canSend: async () => {
            const [current] = await db
              .select({ id: paymentInvoices.id })
              .from(paymentInvoices)
              .where(
                and(
                  eq(paymentInvoices.id, issued.id),
                  canClaimProviderDocumentNotice(evidenceId, provider),
                ),
              )
              .limit(1);
            return current !== undefined;
          },
        },
      );
      if (!sent) {
        await db
          .update(paymentInvoices)
          .set({
            metadata: sql`${paymentInvoices.metadata} - ${SENT_KEY}::text`,
          })
          .where(eq(paymentInvoices.id, issued.id));
      }
      return sent;
    } catch (error) {
      logger.error("Billing notice for a document could not be sent", {
        evidenceId,
        error: parseError(error),
      });
      return false;
    }
  }

  /** First failed renewal charge: plan stays active until the grace end. */
  static async sendPaymentFailed(
    subscription: Pick<Subscription, "userId" | "provider" | "planId">,
    graceEndsAt: Date,
    logger: EndpointLogger,
  ): Promise<boolean> {
    const processorName = NOTICE_PROVIDERS[subscription.provider];
    if (processorName === undefined || !subscription.userId) {
      return false;
    }
    return await CustomerNoticeRepository.send(
      subscription.userId,
      "",
      (locale) => ({
        kind: CustomerNoticeKind.PAYMENT_FAILED,
        itemName: subscriptionScopedTranslation
          .scopedT(locale)
          .t(subscription.planId),
        amount: "",
        date: formatDate(graceEndsAt, locale),
        documentUrl: "",
      }),
      logger,
    );
  }

  /** One notice per delayed checkout payment, even on duplicate deliveries. */
  static async sendDelayedPaymentFailed(
    paymentId: string,
    userId: string,
    logger: EndpointLogger,
  ): Promise<boolean> {
    const claimId = crypto.randomUUID();
    const noticeTarget = and(
      eq(paymentTransactions.provider, PaymentProvider.WHOP),
      eq(paymentTransactions.providerPaymentIntentId, paymentId),
      eq(paymentTransactions.userId, userId),
      eq(paymentTransactions.status, PaymentStatus.FAILED),
      sql`${paymentTransactions.metadata}->>${SENT_KEY} IS NULL`,
    );
    const [claimed] = await db
      .update(paymentTransactions)
      .set({
        metadata: sql`COALESCE(${paymentTransactions.metadata}, '{}'::jsonb) ||
          jsonb_build_object(${DELAYED_NOTICE_CLAIM_KEY}::text,
            jsonb_build_object('id', ${claimId}::text, 'at', now()))`,
      })
      .where(
        and(
          noticeTarget,
          sql`coalesce((${paymentTransactions.metadata}->${DELAYED_NOTICE_CLAIM_KEY}->>'at')::timestamptz < now() - interval '5 minutes', true)`,
        ),
      )
      .returning({ id: paymentTransactions.id });
    if (!claimed) {
      const [inProgress] = await db
        .select({ id: paymentTransactions.id })
        .from(paymentTransactions)
        .where(noticeTarget)
        .limit(1);
      return !inProgress;
    }

    const sent = await CustomerNoticeRepository.send(
      userId,
      "",
      () => ({
        kind: CustomerNoticeKind.DELAYED_PAYMENT_FAILED,
        itemName: "",
        amount: "",
        date: "",
        documentUrl: "",
      }),
      logger,
    );
    const released = sql`${paymentTransactions.metadata} - ${DELAYED_NOTICE_CLAIM_KEY}::text`;
    await db
      .update(paymentTransactions)
      .set({
        metadata: sent
          ? sql`(${released}) || jsonb_build_object(${SENT_KEY}::text, now())`
          : released,
      })
      .where(
        and(
          eq(paymentTransactions.id, claimed.id),
          sql`${paymentTransactions.metadata}->${DELAYED_NOTICE_CLAIM_KEY}->>'id' = ${claimId}`,
        ),
      );
    return sent;
  }

  /**
   * Plan canceled (at period end or now). Called once per cancellation
   * claim; disputed payments get the dispute notice instead.
   */
  static async sendCancellation(
    subscription: Pick<
      Subscription,
      | "userId"
      | "provider"
      | "providerSubscriptionId"
      | "id"
      | "currentPeriodStart"
      | "planId"
      | "status"
      | "cancelAtPeriodEnd"
      | "cancelAt"
      | "currentPeriodEnd"
      | "cancellationTrigger"
    >,
    logger: EndpointLogger,
    now: Date = new Date(),
    /** The cancellation nobody gave a reason for yet: the mail asks once. */
    unanswered?: string,
  ): Promise<boolean> {
    if (
      !subscription.userId ||
      NOTICE_PROVIDERS[subscription.provider] === undefined ||
      (subscription.cancellationTrigger !== null &&
        NON_CHURN_CANCELLATION_TRIGGERS.includes(
          subscription.cancellationTrigger,
        ))
    ) {
      return false;
    }
    const membership = { ...subscription, userId: subscription.userId };
    if (await suppressProtectiveMembershipNotice(membership)) {
      return false;
    }
    const { kind, date } = CustomerNoticeRepository.cancellationKind(
      subscription,
      now,
    );
    return await CustomerNoticeRepository.send(
      subscription.userId,
      "",
      (locale) => ({
        kind,
        itemName: subscriptionScopedTranslation
          .scopedT(locale)
          .t(subscription.planId),
        amount: "",
        date: formatDate(date, locale),
        documentUrl: "",
        reasonLinks: unanswered
          ? reasonsInOrder(unanswered).map((reason) => ({
              label: answerTranslation
                .scopedT(locale)
                .t(`reasons.${REASON_KEYS[reason]}`),
              href: cancellationAnswerLink(unanswered, reason, locale),
            }))
          : undefined,
      }),
      logger,
      {
        canSend: async () =>
          !(await suppressProtectiveMembershipNotice(membership)),
      },
    );
  }

  /**
   * The plan renews on its period end. The caller claims the period first
   * (renewal-reminder/repository.ts), so this only sends.
   */
  static async sendRenewalReminder(
    subscription: Pick<Subscription, "userId" | "provider" | "planId">,
    renewsAt: Date,
    logger: EndpointLogger,
    planned?: PlannedChange,
    /** The real next charge; without it the mail names only the date. */
    charge?: RenewalCharge | null,
  ): Promise<boolean> {
    const processorName = NOTICE_PROVIDERS[subscription.provider];
    if (processorName === undefined || !subscription.userId) {
      return false;
    }
    if (planned) {
      return CustomerNoticeRepository.send(
        subscription.userId,
        processorName,
        (locale) =>
          CustomerNoticeRepository.plannedContent(
            planned,
            locale,
            CustomerNoticeKind.PLAN_CHANGE_REMINDER,
          ),
        logger,
      );
    }
    return await CustomerNoticeRepository.send(
      subscription.userId,
      processorName,
      (locale) => ({
        kind: CustomerNoticeKind.RENEWAL_REMINDER,
        itemName: subscriptionScopedTranslation
          .scopedT(locale)
          .t(subscription.planId),
        amount: charge ? formatRenewalCharge(charge, locale) : "",
        date: formatDate(renewsAt, locale),
        documentUrl: "",
      }),
      logger,
    );
  }

  static async sendPlannedChangeConfirmation(
    userId: string,
    paymentId: string,
    planned: PlannedChange,
    logger: EndpointLogger,
  ): Promise<void> {
    const [claimed] = await db
      .update(paymentTransactions)
      .set({
        metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || jsonb_build_object('plannedChangeConfirmation', ${planned.quoteKey}::text)`,
      })
      .where(
        and(
          eq(paymentTransactions.id, paymentId),
          eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
          sql`${paymentTransactions.metadata}->'plannedChange'->>'quoteKey' = ${planned.quoteKey}`,
          sql`${paymentTransactions.metadata}->>'plannedChangeConfirmation' IS DISTINCT FROM ${planned.quoteKey}`,
        ),
      )
      .returning({ id: paymentTransactions.id });
    if (!claimed) {
      return;
    }
    const sent = await CustomerNoticeRepository.send(
      userId,
      "Whop",
      (locale) =>
        CustomerNoticeRepository.plannedContent(
          planned,
          locale,
          CustomerNoticeKind.PLAN_CHANGE_SCHEDULED,
        ),
      logger,
    );
    if (sent) {
      const { getInternalMailLocale } =
        await import("@/messenger/internal-mail-locale");
      const { ConversionKind } =
        await import("@/leads/growth/conversion-mail/conversion.email");
      const { sendConversionAdminMail } =
        await import("@/leads/growth/conversion-mail/send");
      const opsLocale = getInternalMailLocale();
      const { date } = formatPlannedChange(planned, opsLocale);
      await sendConversionAdminMail(
        {
          kind: ConversionKind.SUBSCRIPTION_CHANGE,
          userId,
          plannedLabel: customerNoticeEmailTemplate.scopedTranslation
            .scopedT(opsLocale)
            .t("email.planChangeScheduled.internalTitle"),
          offer: `${subscriptionScopedTranslation.scopedT(opsLocale).t(planned.plan)} · ${date}`,
          amountMinor: planned.amountMinor,
          currency: planned.currency,
          provider: "Whop",
        },
        logger,
      );
    } else {
      await db
        .update(paymentTransactions)
        .set({
          metadata: sql`${paymentTransactions.metadata} - 'plannedChangeConfirmation'`,
        })
        .where(
          and(
            eq(paymentTransactions.id, paymentId),
            sql`${paymentTransactions.metadata}->>'plannedChangeConfirmation' = ${planned.quoteKey}`,
          ),
        );
    }
  }

  private static plannedContent(
    planned: PlannedChange,
    locale: CountryLanguage,
    kind:
      | typeof CustomerNoticeKind.PLAN_CHANGE_SCHEDULED
      | typeof CustomerNoticeKind.PLAN_CHANGE_REMINDER,
  ): NoticeContent {
    const { date, price } = formatPlannedChange(planned, locale);
    return {
      kind,
      itemName: subscriptionScopedTranslation.scopedT(locale).t(planned.plan),
      amount: price,
      date,
      documentUrl: "",
    };
  }

  /** A plan paid once ends in a few days: one link to pay it again. */
  static async sendPlanEndsSoon(
    subscription: Pick<Subscription, "userId" | "provider" | "planId">,
    endsAt: Date,
    logger: EndpointLogger,
  ): Promise<boolean> {
    if (!sendsCustomerNotices(subscription.provider) || !subscription.userId) {
      return false;
    }
    return await CustomerNoticeRepository.send(
      subscription.userId,
      "",
      (locale) => ({
        kind: CustomerNoticeKind.PLAN_ENDS_SOON,
        itemName: subscriptionScopedTranslation
          .scopedT(locale)
          .t(subscription.planId),
        amount: "",
        date: formatDate(endsAt, locale),
        documentUrl: "",
        accountPath: "subscription/buy",
      }),
      logger,
    );
  }

  /** Props for one notice in the recipient's locale. */
  static buildProps(
    content: NoticeContent,
    privateName: string,
    processorName: string,
    locale: CountryLanguage,
    appUrl: string,
  ): CustomerNoticeProps {
    return {
      ...content,
      privateName,
      processorName,
      accountUrl: publicLink(`/${content.accountPath ?? "subscription"}`, {
        origin: appUrl,
        reader: locale,
      }),
    };
  }

  private static async send(
    userId: string,
    processorName: string,
    content: (locale: CountryLanguage) => NoticeContent,
    logger: EndpointLogger,
    options: {
      canSend?: () => Promise<boolean>;
      onceKey?: string;
      documentId?: string;
    } = {},
  ): Promise<boolean> {
    try {
      const [user] = await db
        .select({
          email: users.email,
          privateName: users.privateName,
          locale: users.locale,
        })
        .from(users)
        .where(eq(users.id, userId));
      if (!user?.email) {
        return false;
      }
      const locale = user.locale;
      const props = CustomerNoticeRepository.buildProps(
        content(locale),
        user.privateName,
        processorName,
        locale,
        envClient.NEXT_PUBLIC_APP_URL,
      );
      const { t } =
        customerNoticeEmailTemplate.scopedTranslation.scopedT(locale);
      const appName = configScopedTranslation.scopedT(locale).t("appName");
      if (options.canSend && !(await options.canSend())) {
        return false;
      }
      const result = await EmailSendingRepository.sendEmail(
        {
          jsx: customerNoticeEmailTemplate.component({
            props,
            t,
            locale,
            recipientEmail: user.email,
            tracking: createTrackingContext(locale, undefined, userId),
          }),
          subject: customerNoticeSubject(props.kind, t, appName, props.date),
          templateId: customerNoticeEmailTemplate.meta.id,
          toEmail: user.email,
          toName: user.privateName,
          locale,
          onceKey: options.onceKey,
          recoverableMail: options.documentId
            ? {
                key: `billing-notice:${options.documentId}`,
                resourceId: options.documentId,
                purpose: "billing-notice",
                locale,
              }
            : undefined,
        },
        logger,
        locale,
      );
      if (!result.success) {
        logger.error("Billing notice could not be sent", {
          userId,
          kind: props.kind,
          error: result.message,
        });
        return false;
      }
      logger.info("Billing notice sent", { userId, kind: props.kind });
      return true;
    } catch (error) {
      logger.error("Billing notice could not be sent", {
        userId,
        error: parseError(error),
      });
      return false;
    }
  }
}
