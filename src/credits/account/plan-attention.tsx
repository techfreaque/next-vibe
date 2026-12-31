"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import { resolveCheckoutMethodVisibility } from "@/payment/checkout/card-access";
import {
  CRYPTO_FALLBACK_MIN_USD,
  minCryptoPacks,
} from "@/payment/checkout/crypto-coins";
import { PaymentProvider } from "@/payment/enum";
import { usePriceLocale } from "@/products/account-currency";
import {
  formatPriceLabel,
  ProductIds,
  productsRepository,
} from "@/products/repository-client";
import { scopedTranslation as plansPageTranslation } from "@/subscription/create/plans-page/i18n";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";
import { SubscriptionStatus } from "@/subscription/enum";
import { SubscriptionPastDueNotice } from "@/subscription/past-due-notice";
import providerSwitchDefinitions from "@/subscription/provider-switch/definition";
import { useProviderSwitchOffer } from "@/subscription/provider-switch/hooks";

import { useManageSubscription } from "./manage-billing";

/** What needs the customer now (failed renewal, plan to move). */
export function PlanAttention({
  locale,
  user,
  logger,
  subscription,
  onPayCrypto,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  subscription: SubscriptionGetResponseOutput;
  /** Set on the Plans page: opens the crypto step of the pack there. */
  onPayCrypto?: () => void;
}): JSX.Element | null {
  const { manage, note } = useManageSubscription({
    locale,
    user,
    logger,
    subscription,
  });
  const canMoveProvider =
    subscription.hasSubscription &&
    subscription.provider === PaymentProvider.STRIPE &&
    subscription.status !== SubscriptionStatus.CANCELED;
  const { live, pastDue } = useProviderSwitchOffer(
    logger,
    user,
    canMoveProvider,
  );
  const visibility = resolveCheckoutMethodVisibility({
    checkoutProviders: subscription.checkoutProviders,
    nowPaymentsAcceptsCards: subscription.nowPaymentsAcceptsCards === true,
    cardPaymentsBlocked: subscription.cardPaymentsBlocked === true,
  });
  const priceLocale = usePriceLocale(locale, subscription.accountCurrency);
  const pack =
    productsRepository.getProducts(priceLocale)[ProductIds.CREDIT_PACK];
  const packs = minCryptoPacks(
    subscription.cryptoMinUsd ?? CRYPTO_FALLBACK_MIN_USD,
  );
  return (
    <>
      {(subscription.status === SubscriptionStatus.PAST_DUE || pastDue) && (
        <SubscriptionPastDueNotice
          onPlansPage
          locale={locale}
          gracePeriodEndsAt={subscription.gracePeriodEndsAt}
          retryPaymentUrl={subscription.retryPaymentUrl}
          cardCountry={subscription.cardCountry}
          switchAvailable={live}
          cardPaymentsBlocked={visibility.cardPaymentsBlocked}
          cryptoAvailable={visibility.showCryptoOption}
          onUpdatePaymentMethod={manage}
          onPayCrypto={onPayCrypto}
          cryptoPackLabel={plansPageTranslation
            .scopedT(locale)
            .t("cryptoPacks", {
              credits: new Intl.NumberFormat(toIntlLocale(locale)).format(
                pack.credits * packs,
              ),
              price: formatPriceLabel(
                pack.price * packs,
                pack.currency,
                locale,
              ),
            })}
          note={note}
        />
      )}
      {canMoveProvider && (
        <EndpointsPage
          logger={logger}
          endpoint={providerSwitchDefinitions}
          forceMethod="GET"
          locale={locale}
          user={user}
          platform={Platform.NEXT_PAGE}
        />
      )}
    </>
  );
}
