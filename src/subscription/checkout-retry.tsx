"use client";

/**
 * "Your payment didn't go through": shown on the subscription pages when the
 * buyer's latest checkout (last 24 h) was declined or left unfinished, or
 * when a provider sent them back with a failed/canceled status. Says why
 * (decline reason from the provider's code), then offers the two ways out
 * side by side: card again (same provider page, other card) and crypto
 * (NOWPayments). Whop retries reopen checkout with the same selection.
 * A payment still held in our risk review shows the calm confirming state
 * instead. When a review refuses a payment, the buyer can ask for an ID check.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { CreditCard } from "next-vibe/ui/components/icons/CreditCard";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Smartphone } from "next-vibe/ui/components/icons/Smartphone";
import { X } from "next-vibe/ui/components/icons/X";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { JSX } from "react";
import { useEffect, useState } from "react";

import { scopedTranslation as pageTranslation } from "@/_pages/(shop)/subscription/i18n";
import { scopedTranslation as accountTranslation } from "@/credits/account/i18n";
import purchaseDefinitions from "@/credits/purchase/definition";
import {
  buildCardPaymentAppealPath,
  checkoutRetryMethodsKey,
  isCardPaymentsBlockedError,
  resolveCheckoutMethodVisibility,
} from "@/payment/checkout/card-access";
import { CardPaymentsBlockedNotice } from "@/payment/checkout/card-blocked-notice";
import { CryptoCheckoutOption } from "@/payment/checkout/crypto-checkout-option";
import {
  CRYPTO_FALLBACK_MIN_USD,
  cryptoAmountUsd,
} from "@/payment/checkout/crypto-coins";
import { declineReason } from "@/payment/checkout/decline-reason";
import { scopedTranslation as checkoutScopedTranslation } from "@/payment/checkout/i18n";
import { PaymentProvider, type PaymentProviderValue } from "@/payment/enum";
import { navigateToCheckout } from "@/payment/utils/redirect";
import { usePriceLocale } from "@/products/account-currency";
import { scopedTranslation as productTranslation } from "@/products/i18n";
import { ProductIds, productsRepository } from "@/products/platform-products";
import {
  formatPriceLabel,
  getSubscriptionTiers,
  getTierProductForPlan,
} from "@/products/repository-client";

import { CheckoutConfirming } from "./checkout-confirming";
import { CheckoutProcessing } from "./checkout-processing";
import subscriptionCreateDefinitions from "./create/definition";
import { scopedTranslation as planTranslation } from "./create/plans-page/i18n";
import { PageError } from "./create/plans-page/page-error";
import { PlansDisclosure } from "./create/plans-page/plans-disclosure";
import type { SubscriptionGetResponseOutput } from "./definition";
import { BillingInterval } from "./enum";
import { useSubscription } from "./hooks";
import { ONE_TIME_PLAN_DAYS } from "./one-time-plan";

export type CheckoutReturnStatus = "failed" | "canceled";
export type CheckoutRetryKind = "subscription" | "credits";

/** A purchase that was started and never paid, and can go on by card. */
export function waitingCheckout(
  data: SubscriptionGetResponseOutput | undefined,
  /** Also one the bank refused: it can be tried again. */
  withRefused = false,
): NonNullable<SubscriptionGetResponseOutput["unpaidCheckout"]> | null {
  const checkout = data?.unpaidCheckout;
  const canGoOn =
    checkout?.status === "pending" ||
    (withRefused &&
      checkout?.status === "failed" &&
      declineReason(checkout.failureCode) !== "reviewVoided");
  if (!checkout || !canGoOn || data?.cardPaymentsBlocked) {
    return null;
  }
  const { showWhopOption, cardProvider } = resolveCheckoutMethodVisibility({
    checkoutProviders: data?.checkoutProviders,
    nowPaymentsAcceptsCards: data?.nowPaymentsAcceptsCards === true,
    cardPaymentsBlocked: false,
  });
  return showWhopOption || cardProvider !== null ? checkout : null;
}

interface CheckoutRetryProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  /** Status the provider sent the buyer back with (URL), if any. */
  returnStatus?: CheckoutReturnStatus | null;
  /** What the returning checkout was for (URL `type`). */
  returnKind?: CheckoutRetryKind;
  /** Whop payment reference, if present on an explicit return. */
  returnPaymentId?: string | null;
  compact?: boolean;
  /** The page around it already says that cards are turned off. */
  cardNoticeShown?: boolean;
  /** The page has this plan picked with its own pay button: no second one. */
  pickedBelow?: boolean;
  /** The page asks for the email first: an open checkout waits, one notice. */
  emailFirst?: boolean;
  /** Overview: what can be tried again stands below the balance, a payment on
      its way goes first. */
  only?: "again" | "running";
  /** Closed by hand: the page gives the main button back to its own offer. */
  onDismiss?: () => void;
}

export function CheckoutRetry({
  locale,
  user,
  logger,
  returnStatus = null,
  returnKind = "subscription",
  returnPaymentId = null,
  compact = false,
  cardNoticeShown = false,
  pickedBelow = false,
  emailFirst = false,
  only,
  onDismiss,
}: CheckoutRetryProps): JSX.Element | null {
  const { t } = checkoutScopedTranslation.scopedT(locale);
  const { t: pageT } = pageTranslation.scopedT(locale);
  const { t: planT } = planTranslation.scopedT(locale);
  const { t: accountT } = accountTranslation.scopedT(locale);
  const { t: productT } = productTranslation.scopedT(locale);
  const [dismissed, setDismissed] = useState(false);
  const dismiss = (): void => {
    setDismissed(true);
    onDismiss?.();
  };

  const subscription = useSubscription(logger, user);
  const data = subscription.read?.data;
  const priceLocale = usePriceLocale(locale, data?.accountCurrency);
  const latest = data?.unpaidCheckout;
  const unpaid =
    returnStatus &&
    latest &&
    (latest.kind !== returnKind ||
      (returnPaymentId &&
        latest.paymentId &&
        latest.paymentId !== returnPaymentId))
      ? undefined
      : latest;

  const packEndpoint = useEndpoint(purchaseDefinitions, {}, logger, user);
  const planEndpoint = useEndpoint(
    subscriptionCreateDefinitions,
    {},
    logger,
    user,
  );
  const packResponse = packEndpoint.create?.response;
  const planResponse = planEndpoint.create?.response;
  const packBlockedError = isCardPaymentsBlockedError(packResponse);
  const planBlockedError = isCardPaymentsBlockedError(planResponse);
  const checkoutUrl =
    (packResponse?.success === true ? packResponse.data.checkoutUrl : null) ??
    (planResponse?.success === true ? planResponse.data.checkoutUrl : null);
  const submitError =
    packResponse?.success === false && !packBlockedError
      ? packResponse.message
      : planResponse?.success === false && !planBlockedError
        ? planResponse.message
        : null;
  const submitting =
    (packEndpoint.create?.isSubmitting ?? false) ||
    (planEndpoint.create?.isSubmitting ?? false) ||
    Boolean(checkoutUrl);

  useEffect(() => {
    if (checkoutUrl) {
      navigateToCheckout(checkoutUrl, locale, logger);
    }
  }, [checkoutUrl, locale, logger]);

  const again = unpaid?.status === "pending" || unpaid?.status === "failed";
  if (only && (only === "again") !== again) {
    return null;
  }

  if (!user.isPublic && unpaid?.status === "processing") {
    return (
      <CheckoutProcessing
        checkout={unpaid}
        cardAvailable={
          data?.checkoutProviders?.includes(PaymentProvider.WHOP) === true
        }
        locale={locale}
        user={user}
        logger={logger}
      />
    );
  }

  if (
    user.isPublic ||
    dismissed ||
    (subscription.read?.isLoading && !data) ||
    (!unpaid && !returnStatus)
  ) {
    return null;
  }

  if (unpaid?.status === "confirming") {
    return <CheckoutConfirming locale={locale} user={user} logger={logger} />;
  }

  const failed = unpaid?.status === "failed" || returnStatus === "failed";
  const kind: CheckoutRetryKind = unpaid?.kind ?? returnKind;
  const quantity = unpaid?.quantity ?? 1;
  const planId = unpaid?.planId;
  const interval = unpaid?.billingInterval ?? BillingInterval.MONTHLY;
  const tierProductId = planId ? getTierProductForPlan(planId) : null;
  // Never start checkout with a guessed pack size, plan or interval.
  const canResubmit =
    kind === "credits"
      ? unpaid?.quantity !== undefined
      : Boolean(planId && tierProductId && unpaid?.billingInterval);
  const reason = declineReason(unpaid?.failureCode);
  const riskRefused = reason === "reviewVoided";
  const cardPaymentsBlocked =
    packBlockedError || planBlockedError || data?.cardPaymentsBlocked === true;
  // An open checkout only leads back to the card page. Without cards the page
  // around it sells the same thing for crypto already.
  if (!failed && (emailFirst || (cardNoticeShown && cardPaymentsBlocked))) {
    return null;
  }
  const visibility = resolveCheckoutMethodVisibility({
    checkoutProviders: data?.checkoutProviders,
    nowPaymentsAcceptsCards: data?.nowPaymentsAcceptsCards === true,
    cardPaymentsBlocked: cardPaymentsBlocked || riskRefused,
  });
  const showUpi =
    visibility.showWhopOption &&
    data?.upiAvailable === true &&
    kind === "subscription" &&
    interval === BillingInterval.MONTHLY;
  const cardProvider =
    visibility.showWhopOption && unpaid?.provider === PaymentProvider.WHOP
      ? PaymentProvider.WHOP
      : unpaid?.payOnce
        ? null
        : visibility.cardProvider;
  const resumesWhop = cardProvider === PaymentProvider.WHOP;
  const methodsKey = canResubmit
    ? checkoutRetryMethodsKey(kind, { ...visibility, cardProvider })
    : null;
  const amountUsd =
    kind === "credits"
      ? cryptoAmountUsd(ProductIds.CREDIT_PACK, "one_time") * quantity
      : tierProductId
        ? cryptoAmountUsd(
            tierProductId,
            interval === BillingInterval.YEARLY ? "year" : "month",
          )
        : 0;

  const startCheckout = (
    provider: typeof PaymentProviderValue,
    prefillPaymentEmail: boolean,
    payOnce = provider === PaymentProvider.WHOP && unpaid?.payOnce === true,
  ): void => {
    if (kind === "credits") {
      const form = packEndpoint.create?.form;
      form?.setValue("productId", ProductIds.CREDIT_PACK);
      form?.setValue("quantity", quantity);
      form?.setValue("provider", provider);
      form?.setValue("prefillPaymentEmail", prefillPaymentEmail);
      void packEndpoint.create?.onSubmit?.();
      return;
    }
    if (!planId) {
      return;
    }
    const form = planEndpoint.create?.form;
    form?.setValue("plan", planId, { shouldDirty: true });
    form?.setValue("billingInterval", interval, { shouldDirty: true });
    form?.setValue("provider", provider, { shouldDirty: true });
    form?.setValue("prefillPaymentEmail", prefillPaymentEmail, {
      shouldDirty: true,
    });
    form?.setValue("payOnce", payOnce, { shouldDirty: true });
    void planEndpoint.create?.onSubmit?.();
  };

  const tier = getSubscriptionTiers(priceLocale).find(
    ({ productId }) => productId === tierProductId,
  );
  const pack =
    productsRepository.getProducts(priceLocale)[ProductIds.CREDIT_PACK];
  const yearly = interval === BillingInterval.YEARLY;
  // What was being bought, in the words of the Plans page.
  const item = !canResubmit
    ? null
    : kind === "credits"
      ? `${accountT("line", {
          total: (pack.credits * quantity).toLocaleString(toIntlLocale(locale)),
        })}, ${formatPriceLabel(pack.price * quantity, pack.currency, locale)}`
      : tier
        ? `${productT(tier.name)}, ${
            yearly && tier.yearlyPriceLabel
              ? tier.yearlyPriceLabel
              : tier.priceLabel
          } ${planT(yearly ? "perYear" : "perMonth")}`
        : null;

  const buyHref = `/${locale}/subscription/buy${
    compact ? (kind === "credits" ? "#pack-card" : "#billing-offers") : ""
  }`;
  const upiOption = showUpi && (
    <Button
      type="button"
      variant="outline"
      data-testid="checkout-retry-upi"
      className="h-auto justify-start whitespace-normal p-4"
      disabled={submitting}
      onClick={() => startCheckout(PaymentProvider.WHOP, true, true)}
    >
      <Smartphone className="mr-3 h-6 w-6 shrink-0 text-primary" />
      <Div className="min-w-0 text-left">
        <Div className="font-semibold">{t("availability.upiLabel")}</Div>
        <Div className="text-sm text-muted-foreground">
          {t("availability.upiDescription", {
            days: ONE_TIME_PLAN_DAYS,
          })}
        </Div>
      </Div>
    </Button>
  );
  const cryptoOption = (
    <CryptoCheckoutOption
      locale={locale}
      amountUsd={amountUsd}
      minimumUsd={data?.cryptoMinUsd ?? CRYPTO_FALLBACK_MIN_USD}
      acceptsCards={visibility.cryptoAcceptsCards}
      title={t("retry.payCrypto")}
      description={compact ? null : t("retry.payCryptoHint")}
      belowMinimumNotice={t("availability.cryptoAmountBelowMinimum")}
      onSelect={(prefillEmail) =>
        startCheckout(PaymentProvider.NOWPAYMENTS, prefillEmail)
      }
    />
  );

  return (
    <Div
      role="alert"
      data-testid="checkout-retry"
      data-status={failed ? "failed" : "pending"}
      className={
        compact
          ? "relative flex flex-col gap-3 rounded-xl border bg-card p-4 sm:p-5"
          : "mx-4 mb-4 flex flex-col gap-4 rounded-xl border border-warning/40 bg-warning/10 p-4 sm:p-5"
      }
    >
      <Div className="flex items-start gap-3">
        <AlertCircle
          className={
            compact ? "hidden" : "mt-0.5 h-5 w-5 shrink-0 text-warning"
          }
        />
        <Div className="flex min-w-0 flex-1 flex-col gap-1">
          <Span className={cn("text-base font-semibold", compact && "pr-8")}>
            {compact && item
              ? t(failed ? "retry.failedItem" : "retry.pendingItem", { item })
              : failed
                ? t("retry.failedTitle")
                : t("retry.pendingTitle")}
          </Span>
          <Span className={compact ? "text-[15px]" : "text-sm"}>
            {failed
              ? unpaid?.bankDebit !== undefined
                ? t("processing.failed")
                : `${t(`retry.reason.${riskRefused || reason === "security" ? "other" : reason}`)} ${t("retry.nothingCharged")}`
              : compact
                ? t("retry.nothingCharged")
                : `${t("retry.nothingCharged")} ${t("retry.pendingBody")}`}
          </Span>
          {failed && riskRefused && (
            <Link
              href={buildCardPaymentAppealPath(locale)}
              className="w-fit text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80"
              data-testid="checkout-retry-id-check"
            >
              {t("retry.idCheck")}
            </Link>
          )}
        </Div>
        {compact && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-2 top-2 h-10 w-10 sm:right-4 sm:top-4"
            aria-label={t("retry.dismiss")}
            onClick={dismiss}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </Div>

      {cardPaymentsBlocked && !riskRefused && !cardNoticeShown && (
        <CardPaymentsBlockedNotice
          locale={locale}
          cryptoAvailable={visibility.showCryptoOption}
        />
      )}

      {submitError && <PageError message={submitError} />}

      {riskRefused && !compact ? null : canResubmit &&
        compact &&
        !riskRefused ? (
        cardProvider !== null ? (
          <Div
            className={cn(
              "flex flex-wrap items-start gap-2",
              // Alone, the link lines up with the text above it.
              pickedBelow && "-ml-2",
            )}
          >
            {!pickedBelow && (
              <Button
                type="button"
                // What was started comes first. Beside the plans a refused
                // payment leaves the main button to them.
                variant={
                  emailFirst || (failed && !only) ? "outline" : "default"
                }
                data-testid="checkout-retry-card"
                className="h-auto min-h-11 whitespace-normal px-5 text-base"
                disabled={submitting}
                onClick={() => startCheckout(cardProvider, true)}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4 shrink-0" />
                )}
                {submitting
                  ? t("retry.opening")
                  : t(resumesWhop ? "retry.resumeCheckout" : "retry.retryCard")}
              </Button>
            )}
            {(upiOption || visibility.showCryptoOption) && (
              <PlansDisclosure inline label={pageT("plansPage.other")}>
                <Div className="grid gap-2">
                  {upiOption}
                  {visibility.showCryptoOption && cryptoOption}
                  {methodsKey && (
                    <Span className="max-w-prose text-[15px] text-muted-foreground">
                      {t(methodsKey)}
                    </Span>
                  )}
                </Div>
              </PlansDisclosure>
            )}
          </Div>
        ) : visibility.showCryptoOption ? (
          <Div className="overflow-hidden rounded-lg border">
            {cryptoOption}
          </Div>
        ) : null
      ) : canResubmit && !riskRefused ? (
        (cardProvider !== null || visibility.showCryptoOption) && (
          <Div className="grid gap-3 sm:grid-cols-2">
            {upiOption}
            {cardProvider !== null && (
              <Button
                type="button"
                variant="outline"
                data-testid="checkout-retry-card"
                className="h-auto justify-start whitespace-normal p-4"
                disabled={submitting}
                onClick={() => startCheckout(cardProvider, true)}
              >
                {submitting ? (
                  <Loader2 className="mr-3 h-6 w-6 shrink-0 animate-spin" />
                ) : (
                  <CreditCard className="mr-3 h-6 w-6 shrink-0 text-primary" />
                )}
                <Div className="min-w-0 text-left">
                  <Div className="font-semibold">
                    {submitting
                      ? t("retry.opening")
                      : t(
                          resumesWhop
                            ? "retry.resumeCheckout"
                            : "retry.retryCard",
                        )}
                  </Div>
                  <Div className="text-sm text-muted-foreground">
                    {t(
                      resumesWhop
                        ? "retry.resumeCheckoutHint"
                        : "retry.retryCardHint",
                    )}
                  </Div>
                </Div>
              </Button>
            )}
            {visibility.showCryptoOption && cryptoOption}
          </Div>
        )
      ) : !cardPaymentsBlocked || visibility.showCryptoOption ? (
        <Button
          asChild
          variant={compact ? "outline" : "link"}
          className={
            compact
              ? "h-auto min-h-11 w-fit whitespace-normal px-5 text-base"
              : "h-auto w-fit p-0 text-sm font-medium underline"
          }
        >
          <Link href={buyHref} data-testid="checkout-retry-buy-link">
            {t(kind === "credits" ? "retry.seePacks" : "retry.seePlans")}
          </Link>
        </Button>
      ) : null}

      {!compact && (
        <Div className="flex flex-wrap items-end justify-between gap-3">
          {methodsKey ? (
            <Span className="max-w-prose text-xs text-muted-foreground">
              {t(methodsKey)}
            </Span>
          ) : (
            <Span />
          )}
          <Button type="button" variant="ghost" size="sm" onClick={dismiss}>
            {t("retry.dismiss")}
          </Button>
        </Div>
      )}
    </Div>
  );
}
