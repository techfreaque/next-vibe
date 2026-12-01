/**
 * How people can pay right now, as one localized phrase ("card via Whop or
 * crypto via NOWPayments"). Read from the providers that may open a new
 * checkout, with the same card pick the buy page makes, so public copy never
 * names a paused provider or two card processors at once.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";

import { PaymentProvider } from "@/payment/enum";
import {
  getConfiguredCheckoutProviders,
  nowPaymentsAcceptsCards,
} from "@/payment/providers/availability";
import { resolveCardCheckoutProvider } from "@/payment/providers/card-provider";

import { scopedTranslation } from "./i18n";

export function paymentMethodsLabel(locale: CountryLanguage): string {
  const { t } = scopedTranslation.scopedT(locale);
  const providers = getConfiguredCheckoutProviders();
  const card = resolveCardCheckoutProvider(providers);
  const labels: string[] = [];
  if (card === PaymentProvider.STRIPE) {
    labels.push(t("payment.stripe"));
  } else if (card === PaymentProvider.WHOP) {
    labels.push(t("payment.whop"));
  }
  if (providers.includes(PaymentProvider.NOWPAYMENTS)) {
    labels.push(
      nowPaymentsAcceptsCards()
        ? t("payment.nowpaymentsCards")
        : t("payment.nowpayments"),
    );
  }
  return new Intl.ListFormat(getLanguageFromLocale(locale), {
    type: "disjunction",
  }).format(labels);
}
