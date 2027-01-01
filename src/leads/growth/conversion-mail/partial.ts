/**
 * The ops mail of a crypto underpayment that bought part of its purchase. The
 * caller credits a payment once, so this sends once.
 */

import "server-only";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { PaymentProvider } from "@/payment/enum";
import { scopedTranslation as paymentScopedTranslation } from "@/payment/i18n";
import type { SubscriptionPlanValue } from "@/subscription/enum";
import { scopedTranslation as subscriptionScopedTranslation } from "@/subscription/i18n";

import { ConversionKind } from "./conversion.email";
import { scopedTranslation } from "./i18n";
import { sendConversionAdminMail } from "./send";

export async function sendPartialPaymentAdminMail(
  sale: {
    userId: string;
    invoiceId: string;
    amount: number;
    currency: string | undefined;
    credits: number;
    /** Set when the underpaid purchase was a plan */
    plan?: typeof SubscriptionPlanValue;
  },
  logger: EndpointLogger,
): Promise<void> {
  const locale = getInternalMailLocale();
  const credits = creditsScopedTranslation
    .scopedT(locale)
    .t("email.creditPack.admin.offer", {
      credits: Math.round(sale.credits).toLocaleString(
        stableIntlLocale(locale),
      ),
    });
  const offer = [
    sale.plan
      ? subscriptionScopedTranslation.scopedT(locale).t(sale.plan)
      : null,
    credits,
    scopedTranslation.scopedT(locale).t("value.partialPayment"),
  ]
    .filter(Boolean)
    .join(" · ");
  await sendConversionAdminMail(
    {
      kind: sale.plan ? ConversionKind.SUBSCRIPTION_NEW : ConversionKind.PACK,
      userId: sale.userId,
      offer,
      amountMinor: Math.round(sale.amount * 100),
      currency: sale.currency,
      provider: paymentScopedTranslation
        .scopedT(locale)
        .t(PaymentProvider.NOWPAYMENTS),
      providerSessionId: sale.invoiceId,
    },
    logger,
  );
}
