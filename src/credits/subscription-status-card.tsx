"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Bitcoin } from "next-vibe/ui/components/icons/Bitcoin";
import { CreditCard } from "next-vibe/ui/components/icons/CreditCard";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { P } from "next-vibe/ui/components/typography";
import { assignUrl, getCurrentOrigin } from "next-vibe/ui/lib/location";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import { scopedTranslation as appScopedTranslation } from "@/_pages/i18n";
import { scopedTranslation as pageSubscriptionScopedTranslation } from "@/_pages/subscription/i18n";
import { resolveCheckoutMethodVisibility } from "@/payment/checkout/card-access";
import type { PaymentProviderValue } from "@/payment/enum";
import { PaymentProvider } from "@/payment/enum";
import { scopedTranslation as paymentScopedTranslation } from "@/payment/i18n";
import { useCustomerPortal } from "@/payment/portal/hooks";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getSubscriptionTiers,
  getTierProductForPlan,
} from "@/products/repository-client";
import { SubscriptionAutoRenewSwitch } from "@/subscription/cancel/widget";
import { PlannedSubscriptionChange } from "@/subscription/create/plan-timing";
import { type SubscriptionGetResponseOutput } from "@/subscription/definition";
import { SubscriptionStatus } from "@/subscription/enum";
import { scopedTranslation as subscriptionScopedTranslation } from "@/subscription/i18n";
import { KeepPlanButton } from "@/subscription/keep-plan-button";
import { PaidOnceNotice } from "@/subscription/paid-once-notice";
import { SubscriptionPastDueNotice } from "@/subscription/past-due-notice";
import providerSwitchDefinitions from "@/subscription/provider-switch/definition";
import { useProviderSwitchOffer } from "@/subscription/provider-switch/hooks";
import { scopedTranslation as providerSwitchScopedTranslation } from "@/subscription/provider-switch/i18n";

interface SubscriptionStatusCardProps {
  locale: CountryLanguage;
  initialSubscription: SubscriptionGetResponseOutput;
  user: JwtPayloadType;
  logger: EndpointLogger;
}

function getSubscriptionProviderIcon(
  provider: typeof PaymentProviderValue | undefined,
): JSX.Element {
  if (provider === PaymentProvider.NOWPAYMENTS) {
    return <Bitcoin className="h-5 w-5 text-orange-500" />;
  }
  return <CreditCard className="h-5 w-5 text-primary" />;
}

export function SubscriptionStatusCard({
  locale,
  initialSubscription,
  user,
  logger,
}: SubscriptionStatusCardProps): JSX.Element {
  const { t } = pageSubscriptionScopedTranslation.scopedT(locale);
  const { t: appT } = appScopedTranslation.scopedT(locale);
  const { t: subscriptionT } = subscriptionScopedTranslation.scopedT(locale);
  const { t: paymentT } = paymentScopedTranslation.scopedT(locale);
  const { t: productsT } = productsScopedTranslation.scopedT(locale);
  const { t: switchT } = providerSwitchScopedTranslation.scopedT(locale);
  const portal = useCustomerPortal(logger, user);

  const { status, billingInterval, currentPeriodStart } = initialSubscription;

  // Card plans on the paused processor get the "move your plan" card above
  // this one; it renders nothing until a switch provider is live.
  const canMoveProvider =
    initialSubscription.hasSubscription &&
    initialSubscription.provider === PaymentProvider.STRIPE &&
    status !== SubscriptionStatus.CANCELED;
  const { live: moveOfferLive, pastDue: moveOfferPastDue } =
    useProviderSwitchOffer(logger, user, canMoveProvider);

  if (!initialSubscription.hasSubscription || !status || !billingInterval) {
    return <Div />;
  }

  const tierProduct = initialSubscription.plan
    ? getTierProductForPlan(initialSubscription.plan)
    : null;
  const tier = tierProduct
    ? getSubscriptionTiers(locale).find(
        (entry) => entry.productId === tierProduct,
      )
    : undefined;

  const isCanceled = status === SubscriptionStatus.CANCELED;
  // Nobody canceled a plan that ran out (unpaid renewal, one-time plan).
  const ranOut = isCanceled && !initialSubscription.canceledAt;
  const isWhop = initialSubscription.provider === PaymentProvider.WHOP;
  const cancelAt =
    initialSubscription.cancelAt ??
    (initialSubscription.cancelAtPeriodEnd
      ? initialSubscription.currentPeriodEnd
      : undefined);
  const isCanceling =
    !isCanceled && (initialSubscription.cancelAtPeriodEnd || Boolean(cancelAt));
  const isPastDue = status === SubscriptionStatus.PAST_DUE || moveOfferPastDue;
  const canTurnOffRenewal =
    isWhop &&
    !initialSubscription.oneTime &&
    !isCanceling &&
    Boolean(initialSubscription.providerSubscriptionId);
  const showEndDate = isCanceling || !isPastDue || canTurnOffRenewal;
  const checkoutVisibility = resolveCheckoutMethodVisibility({
    checkoutProviders: initialSubscription.checkoutProviders,
    nowPaymentsAcceptsCards:
      initialSubscription.nowPaymentsAcceptsCards === true,
    cardPaymentsBlocked: initialSubscription.cardPaymentsBlocked === true,
  });

  const getProviderName = (provider?: string): string => {
    if (provider === PaymentProvider.NOWPAYMENTS) {
      return paymentT(PaymentProvider.NOWPAYMENTS);
    }
    if (provider === PaymentProvider.WHOP) {
      return paymentT(PaymentProvider.WHOP);
    }
    return paymentT(PaymentProvider.STRIPE);
  };

  const handleManageSubscription = async (): Promise<void> => {
    if (initialSubscription.provider === PaymentProvider.NOWPAYMENTS) {
      alert(t("subscription.manage.nowpayments.info"));
      return;
    }

    portal.create.setValue(
      "returnUrl",
      `${getCurrentOrigin()}/${locale}/subscription`,
    );
    await portal.create.submitForm({
      onSuccess: ({ responseData }) => {
        if (responseData.customerPortalUrl) {
          assignUrl(responseData.customerPortalUrl);
        }
      },
      onError: ({ error }) => {
        alert(error.message ?? t("subscription.manage.portal.error"));
      },
    });
  };

  return (
    <>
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
      <Card className="border-2 border-primary">
        <CardHeader>
          <Div className="flex flex-wrap items-start justify-between gap-3">
            <Div className="flex flex-col gap-1">
              <CardTitle className="flex items-center gap-3">
                <Div className="p-2 rounded-lg bg-primary/10">
                  <CreditCard className="h-6 w-6 text-primary" />
                </Div>
                {t("subscription.title")}
              </CardTitle>
              <CardDescription>
                {tier
                  ? subscriptionT("tiers.picked", {
                      plan: productsT(tier.name),
                      credits: tier.creditsLabel,
                    })
                  : t("subscription.description")}
              </CardDescription>
            </Div>
            <Div className="flex flex-wrap gap-2">
              <Badge
                className={
                  isCanceled
                    ? "bg-destructive text-destructive-foreground"
                    : isCanceling || isPastDue
                      ? "bg-warning text-warning-foreground"
                      : "bg-success text-success-foreground"
                }
              >
                {isCanceled
                  ? subscriptionT(ranOut ? "canceled.title" : status)
                  : isCanceling
                    ? subscriptionT("enums.status.canceling")
                    : subscriptionT(
                        isPastDue ? SubscriptionStatus.PAST_DUE : status,
                      )}
              </Badge>
              <Badge variant="outline" className="flex items-center gap-1">
                {getSubscriptionProviderIcon(initialSubscription.provider)}
                {getProviderName(initialSubscription.provider)}
              </Badge>
            </Div>
          </Div>
        </CardHeader>
        <CardContent>
          {isCanceled ? (
            <Div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {initialSubscription.canceledAt && (
                <Div className="p-4 rounded-lg bg-accent border">
                  <Div className="text-sm text-muted-foreground mb-1">
                    {t("subscription.canceledOn")}
                  </Div>
                  <Div className="text-lg font-semibold">
                    {formatSimpleDate(
                      new Date(initialSubscription.canceledAt),
                      locale,
                    )}
                  </Div>
                </Div>
              )}
              <Div className="p-4 rounded-lg bg-accent border">
                <Div className="text-sm text-muted-foreground mb-1">
                  {t("subscription.endedOn")}
                </Div>
                <Div className="text-lg font-semibold">
                  {initialSubscription.endedAt
                    ? formatSimpleDate(
                        new Date(initialSubscription.endedAt),
                        locale,
                      )
                    : initialSubscription.currentPeriodEnd
                      ? formatSimpleDate(
                          new Date(initialSubscription.currentPeriodEnd),
                          locale,
                        )
                      : appT("common.notAvailable")}
                </Div>
              </Div>
            </Div>
          ) : (
            <Div
              className={
                showEndDate
                  ? "grid grid-cols-1 md:grid-cols-3 gap-4"
                  : "grid grid-cols-1 md:grid-cols-2 gap-4"
              }
            >
              <Div className="p-4 rounded-lg bg-accent border">
                <Div className="text-sm text-muted-foreground mb-1">
                  {t("subscription.billingInterval")}
                </Div>
                <Div className="text-lg font-semibold capitalize">
                  {initialSubscription.oneTime
                    ? subscriptionT("response.oneTime")
                    : subscriptionT(billingInterval)}
                </Div>
              </Div>
              <Div className="p-4 rounded-lg bg-accent border">
                <Div className="text-sm text-muted-foreground mb-1">
                  {t("subscription.currentPeriodStart")}
                </Div>
                <Div className="text-lg font-semibold">
                  {currentPeriodStart
                    ? formatSimpleDate(new Date(currentPeriodStart), locale)
                    : appT("common.notAvailable")}
                </Div>
              </Div>
              {showEndDate && (
                <Div className="p-4 rounded-lg bg-accent border">
                  <Div className="text-sm text-muted-foreground mb-1">
                    {isCanceling || initialSubscription.oneTime
                      ? t("subscription.endsOn")
                      : t("subscription.nextBillingDate")}
                  </Div>
                  <Div className="text-lg font-semibold">
                    {isCanceling
                      ? cancelAt
                        ? formatSimpleDate(new Date(cancelAt), locale)
                        : appT("common.notAvailable")
                      : initialSubscription.currentPeriodEnd
                        ? formatSimpleDate(
                            new Date(initialSubscription.currentPeriodEnd),
                            locale,
                          )
                        : appT("common.notAvailable")}
                  </Div>
                  {canTurnOffRenewal && (
                    <Div className="mt-2">
                      <SubscriptionAutoRenewSwitch
                        locale={locale}
                        user={user}
                        logger={logger}
                        platform={Platform.NEXT_PAGE}
                      />
                    </Div>
                  )}
                </Div>
              )}
            </Div>
          )}

          <PlannedSubscriptionChange
            subscription={initialSubscription}
            locale={locale}
            user={user}
            logger={logger}
          />

          {isCanceling && (
            <Div className="mt-4 p-4 rounded-lg bg-warning/10 border border-warning/30">
              <Div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
                <Div className="text-sm text-warning">
                  <Div className="font-semibold mb-1">
                    {t("subscription.cancellation.title")}
                  </Div>
                  <Div>
                    {t("subscription.cancellation.description", {
                      date: cancelAt
                        ? formatSimpleDate(new Date(cancelAt), locale)
                        : appT("common.notAvailable"),
                    })}
                  </Div>
                  {tier && initialSubscription.canKeep && (
                    <KeepPlanButton
                      locale={locale}
                      user={user}
                      logger={logger}
                      subscription={initialSubscription}
                      planName={productsT(tier.name)}
                    />
                  )}
                </Div>
              </Div>
            </Div>
          )}

          {initialSubscription.oneTime && !isCanceled && !isCanceling && (
            <PaidOnceNotice
              locale={locale}
              endsAt={initialSubscription.currentPeriodEnd}
              canPayAgain={
                initialSubscription.canPayAgain === true &&
                !checkoutVisibility.cardPaymentsBlocked
              }
            />
          )}

          {isPastDue && (
            <SubscriptionPastDueNotice
              locale={locale}
              gracePeriodEndsAt={initialSubscription.gracePeriodEndsAt}
              retryPaymentUrl={initialSubscription.retryPaymentUrl}
              cardCountry={initialSubscription.cardCountry}
              switchAvailable={moveOfferLive}
              cardPaymentsBlocked={checkoutVisibility.cardPaymentsBlocked}
              cryptoAvailable={checkoutVisibility.showCryptoOption}
              onUpdatePaymentMethod={handleManageSubscription}
            />
          )}

          {isCanceled && (
            <Div className="mt-4 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
              <Div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <Div className="text-sm text-destructive">
                  <Div className="font-semibold mb-1">
                    {ranOut
                      ? subscriptionT("canceled.title")
                      : t("subscription.canceled.title")}
                  </Div>
                  <Div>
                    {ranOut
                      ? subscriptionT("canceled.description")
                      : t("subscription.canceled.description")}
                  </Div>
                </Div>
              </Div>
            </Div>
          )}

          {!isCanceled && (
            <Div className="mt-6 pt-4 border-t flex flex-col gap-2">
              {moveOfferLive && (
                <P className="m-0 text-sm text-muted-foreground">
                  {switchT("manage.moveFirst")}
                </P>
              )}
              <Button
                type="button"
                onClick={handleManageSubscription}
                variant={isWhop ? "ghost" : "outline"}
                className="w-full h-auto min-h-10 whitespace-normal"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                {moveOfferLive
                  ? switchT("manage.cancelOld")
                  : initialSubscription.provider === PaymentProvider.NOWPAYMENTS
                    ? t("subscription.manage.nowpayments.button")
                    : isWhop
                      ? subscriptionT("manage.whop.button")
                      : t("subscription.manage.stripe.button")}
              </Button>
            </Div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
