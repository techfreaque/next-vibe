"use client";

/**
 * Buying a plan, without any layout: re-checks the subscription, then opens
 * the hosted card checkout directly or asks for another payment method. Use
 * inside the subscription create widget (it submits that widget's form).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { executeQuery } from "next-vibe/unified-ui/hooks/query-executor";
import { useEffect, useRef, useState } from "react";

import {
  isCardPaymentsBlockedError,
  resolveCheckoutMethodVisibility,
} from "@/payment/checkout/card-access";
import {
  CRYPTO_FALLBACK_MIN_USD,
  cryptoAmountUsd,
} from "@/payment/checkout/crypto-coins";
import { PaymentProvider, type PaymentProviderValue } from "@/payment/enum";
import { navigateToCheckout } from "@/payment/utils/redirect";
import { getTierProductForPlan } from "@/products/repository-client";

import subscriptionDefinitions, {
  type SubscriptionGetResponseOutput,
} from "../definition";
import {
  BillingInterval,
  type SubscriptionPlanValue,
  SubscriptionStatus,
} from "../enum";
import type definition from "./definition";
import type { PlanInterval } from "./plan-picker";

/** The provider a card button opens without asking; null = no card checkout. */
export function directCardProvider(
  visibility: ReturnType<typeof resolveCheckoutMethodVisibility>,
): typeof PaymentProviderValue | null {
  return visibility.showWhopOption
    ? PaymentProvider.WHOP
    : (visibility.cardProvider ?? null);
}

export type CheckoutMethod = "card" | "crypto" | "other";

interface PlanCheckout {
  /**
   * "card" opens the hosted checkout, "crypto" goes to the crypto step,
   * "other" asks for the method.
   */
  startPlan: (
    plan: typeof SubscriptionPlanValue,
    interval: PlanInterval,
    method?: CheckoutMethod,
  ) => void;
  /** Pay with a known provider, e.g. one more month of a plan paid once. */
  openPlanCheckout: (
    plan: typeof SubscriptionPlanValue,
    interval: PlanInterval,
    provider: typeof PaymentProviderValue,
    prefillPaymentEmail: boolean,
    payOnce: boolean,
  ) => void;
  /** The dialog for "other" payment methods. */
  methodDialog: {
    open: boolean;
    setOpen: (open: boolean) => void;
    cryptoOnly: boolean;
    plan: { plan: typeof SubscriptionPlanValue; interval: PlanInterval } | null;
    amountUsd: number;
    select: (
      provider: typeof PaymentProviderValue,
      prefillPaymentEmail: boolean,
      payOnce?: boolean,
    ) => void;
  };
  busy: boolean;
  /** The re-check before checkout failed. */
  checkError: string;
  /** The last try broke off (connection, our server): it can be repeated. */
  brokeOff: boolean;
  /** The server refused cards for this account. */
  refusedCard: boolean;
  onCardRefused: () => void;
  checkoutProviders: SubscriptionGetResponseOutput["checkoutProviders"];
  nowPaymentsAcceptsCards: boolean;
  cardPaymentsBlocked: boolean;
  upiAvailable: boolean;
  cryptoMinUsd: number;
}

export function usePlanCheckout({
  locale,
  user,
  logger,
  subscription: currentSubscription,
  refetchSubscription,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  subscription: SubscriptionGetResponseOutput | undefined;
  refetchSubscription: () => void;
}): PlanCheckout {
  const isAuthenticated = !user.isPublic;
  const form = useWidgetForm();
  const onSubmit = useWidgetOnSubmit();
  const subSubmitting = useWidgetIsSubmitting();
  const subResponse = useWidgetResponse();
  const subValue = useWidgetValue<typeof definition.POST>();

  // The plan the user picked, waiting for a payment method.
  const [pendingPlan, setPendingPlan] = useState<{
    plan: typeof SubscriptionPlanValue;
    interval: PlanInterval;
    cryptoOnly: boolean;
  } | null>(null);
  const [isSubProviderModalOpen, setIsSubProviderModalOpen] = useState(false);
  const [checkingSubscription, setCheckingSubscription] = useState(false);
  const subscriptionAction = useRef(false);
  const [subscriptionCheckError, setSubscriptionCheckError] = useState("");
  const [cardBlockedFromError, setCardBlockedFromError] = useState(false);
  // Providers from the re-check on subscribe; fresher than the cached read.
  const [liveCheckout, setLiveCheckout] = useState<{
    providers: (typeof PaymentProviderValue)[];
    nowPaymentsAcceptsCards: boolean;
    cardPaymentsBlocked: boolean | undefined;
    cryptoMinUsd: number | undefined;
    upiAvailable: boolean;
  } | null>(null);
  const checkoutProviders =
    liveCheckout?.providers ?? currentSubscription?.checkoutProviders;
  const nowPaymentsAcceptsCards =
    liveCheckout?.nowPaymentsAcceptsCards ??
    currentSubscription?.nowPaymentsAcceptsCards === true;
  const upiAvailable =
    liveCheckout?.upiAvailable ?? currentSubscription?.upiAvailable === true;
  // Crypto floor from the live NOWPayments minimums: below it no coin takes
  // the amount. The coin itself is picked on the NOWPayments page.
  const cryptoMinUsd =
    (liveCheckout
      ? liveCheckout.cryptoMinUsd
      : currentSubscription?.cryptoMinUsd) ?? CRYPTO_FALLBACK_MIN_USD;

  // Crypto plans are one-off invoices, checked against the crypto floor.
  const pendingTierProductId = pendingPlan
    ? getTierProductForPlan(pendingPlan.plan)
    : null;
  const pendingPlanUsd =
    pendingPlan && pendingTierProductId
      ? cryptoAmountUsd(
          pendingTierProductId,
          pendingPlan.interval === BillingInterval.YEARLY ? "year" : "month",
        )
      : 0;

  const refusedCard =
    cardBlockedFromError || isCardPaymentsBlockedError(subResponse);
  const cardPaymentsBlocked =
    refusedCard ||
    (liveCheckout?.cardPaymentsBlocked ??
      currentSubscription?.cardPaymentsBlocked) === true;

  // Subscription submit — uses widget's own form/submit from context
  useEffect(() => {
    if (subValue?.checkoutUrl) {
      navigateToCheckout(subValue.checkoutUrl, locale, logger);
    }
  }, [subValue?.checkoutUrl, locale, logger]);

  const handleSubscribe = (
    plan: typeof SubscriptionPlanValue,
    interval: PlanInterval,
    method: CheckoutMethod = "other",
  ): void => {
    if (
      !isAuthenticated ||
      subscriptionAction.current ||
      subSubmitting ||
      subValue?.checkoutUrl
    ) {
      return;
    }

    subscriptionAction.current = true;
    setCheckingSubscription(true);
    setSubscriptionCheckError("");
    // The button only shows when the cached subscription read says "none",
    // but that read can be stale or failed (prod: a user subscribed on Nov 7,
    // got "already subscribed" from checkout on Nov 8). Re-check before
    // opening checkout; an active subscription flips the card to the
    // "already subscribed" state instead of a doomed checkout.
    void executeQuery({
      endpoint: subscriptionDefinitions.GET,
      logger,
      user,
      locale,
      requestData: undefined,
      pathParams: undefined,
    })
      .then((fresh) => {
        if (!fresh.success) {
          setSubscriptionCheckError(fresh.message);
          return undefined;
        }
        if (
          fresh.data.checkoutProviders ||
          fresh.data.cardPaymentsBlocked !== undefined
        ) {
          setLiveCheckout({
            providers:
              fresh.data.checkoutProviders ??
              currentSubscription?.checkoutProviders ??
              [],
            nowPaymentsAcceptsCards:
              fresh.data.nowPaymentsAcceptsCards === true,
            cardPaymentsBlocked: fresh.data.cardPaymentsBlocked,
            cryptoMinUsd: fresh.data.cryptoMinUsd,
            upiAvailable: fresh.data.upiAvailable === true,
          });
        }
        if (
          fresh.data.status === SubscriptionStatus.ACTIVE ||
          fresh.data.status === SubscriptionStatus.TRIALING
        ) {
          // Recovered: the cached read was stale and showed a subscribe button
          // to an already-subscribed user.
          logger.warn("Subscribe clicked with stale subscription cache", {
            component: "usePlanCheckout",
            operation: "handleSubscribe",
            freshStatus: fresh.data.status,
          });
          // Sync the cached read so the card switches to "already subscribed".
          refetchSubscription();
          return undefined;
        }
        const visibility = resolveCheckoutMethodVisibility({
          checkoutProviders:
            fresh.data.checkoutProviders ??
            currentSubscription?.checkoutProviders,
          nowPaymentsAcceptsCards: fresh.data.nowPaymentsAcceptsCards === true,
          cardPaymentsBlocked:
            cardPaymentsBlocked || fresh.data.cardPaymentsBlocked === true,
        });
        const provider = directCardProvider(visibility);
        if (method === "card" && provider) {
          return openPlanCheckout(plan, interval, provider, true, false);
        }
        setPendingPlan({ plan, interval, cryptoOnly: method === "crypto" });
        setIsSubProviderModalOpen(true);
        return undefined;
      })
      .finally(() => {
        subscriptionAction.current = false;
        setCheckingSubscription(false);
      });
  };

  const openPlanCheckout = (
    plan: typeof SubscriptionPlanValue,
    interval: PlanInterval,
    provider: typeof PaymentProviderValue,
    prefillPaymentEmail: boolean,
    payOnce: boolean,
  ): void => {
    form.setValue("plan", plan, { shouldDirty: true });
    form.setValue("billingInterval", interval, { shouldDirty: true });
    form.setValue("provider", provider, { shouldDirty: true });
    form.setValue("prefillPaymentEmail", prefillPaymentEmail, {
      shouldDirty: true,
    });
    form.setValue("payOnce", payOnce, { shouldDirty: true });
    return onSubmit?.();
  };

  const handleSubProviderSelect = (
    provider: typeof PaymentProviderValue,
    prefillPaymentEmail: boolean,
    payOnce = false,
  ): void => {
    setIsSubProviderModalOpen(false);
    if (pendingPlan) {
      openPlanCheckout(
        pendingPlan.plan,
        pendingPlan.interval,
        provider,
        prefillPaymentEmail,
        payOnce,
      );
    }
  };

  return {
    startPlan: handleSubscribe,
    openPlanCheckout,
    methodDialog: {
      open: isSubProviderModalOpen,
      setOpen: setIsSubProviderModalOpen,
      cryptoOnly: pendingPlan?.cryptoOnly === true,
      plan: pendingPlan,
      amountUsd: pendingPlanUsd,
      select: handleSubProviderSelect,
    },
    busy:
      checkingSubscription ||
      subSubmitting === true ||
      Boolean(subValue?.checkoutUrl),
    checkError: subscriptionCheckError,
    brokeOff:
      subscriptionCheckError !== "" ||
      (subResponse?.success === false &&
        subResponse.errorType.errorCode >= 500),
    refusedCard,
    onCardRefused: () => setCardBlockedFromError(true),
    checkoutProviders,
    nowPaymentsAcceptsCards,
    cardPaymentsBlocked,
    upiAvailable,
    cryptoMinUsd,
  };
}
