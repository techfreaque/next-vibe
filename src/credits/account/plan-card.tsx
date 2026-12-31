"use client";

/** Which plan it is, when it renews and for how much, and how to change it. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EarlyTaps } from "next-vibe/ui/components/early-taps";
import { Link } from "next-vibe/ui/components/link";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useViewerDay } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX, ReactNode } from "react";

import { scopedTranslation as pageTranslation } from "@/_pages/(shop)/subscription/i18n";
import { PaymentProvider } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import { usePriceLocale } from "@/products/account-currency";
import { FREE_CREDIT_MAX_TOTAL } from "@/products/constants";
import {
  getPricingParams,
  getTierProductForPlan,
} from "@/products/repository-client";
import { SubscriptionAutoRenewSwitch } from "@/subscription/cancel/widget";
import { PlannedSubscriptionChange } from "@/subscription/create/plan-timing";
import { scopedTranslation as plansPageTranslation } from "@/subscription/create/plans-page/i18n";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";
import { SubscriptionStatus } from "@/subscription/enum";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";
import { KeepPlanButton, planNameOf } from "@/subscription/keep-plan-offer";
import { PaidOnceNotice } from "@/subscription/paid-once-notice";
import { getPlanOfferState } from "@/subscription/plan-offers";
import { PlanUnknownNotice } from "@/subscription/plan-unknown-notice";
import { useProviderSwitchOffer } from "@/subscription/provider-switch/hooks";
import { scopedTranslation as switchTranslation } from "@/subscription/provider-switch/i18n";

import { AccountCard } from "./account-card";
import { scopedTranslation } from "./i18n";
import { ManageBillingButton } from "./manage-billing";
import { PlanNextDate } from "./plan-next-date";

interface PlanProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  subscription: SubscriptionGetResponseOutput;
}

export function PlanCard({
  subscription,
  unreadable,
  checkoutNotice,
  ...viewer
}: Omit<PlanProps, "subscription"> & {
  /** undefined: not known yet, or it could not be read. */
  subscription: SubscriptionGetResponseOutput | undefined;
  unreadable: boolean;
  /** A purchase that was started and not paid. */
  checkoutNotice: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(viewer.locale);
  return (
    <AccountCard
      title={
        <H2 className="m-0 border-0 p-0 text-base font-medium text-muted-foreground">
          {t("planTitle")}
        </H2>
      }
    >
      {!subscription ? (
        unreadable ? (
          <PlanUnknownNotice {...viewer} />
        ) : (
          <Skeleton className="h-28 rounded-lg" />
        )
      ) : !subscription.hasSubscription ? (
        <NoPlan locale={viewer.locale} />
      ) : subscription.status === SubscriptionStatus.CANCELED ? (
        <EndedPlan {...viewer} subscription={subscription} />
      ) : (
        <RunningPlan {...viewer} subscription={subscription} />
      )}
      {checkoutNotice && <Div className="empty:hidden">{checkoutNotice}</Div>}
    </AccountCard>
  );
}

function PlanName({ children }: { children: ReactNode }): JSX.Element {
  return (
    <Span className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
      {children}
    </Span>
  );
}

function NoPlan({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: plansT } = plansPageTranslation.scopedT(locale);
  const pricing = getPricingParams(usePriceLocale(locale));
  return (
    <>
      <PlanName>{t("freeAccount")}</PlanName>
      <Facts
        facts={[
          {
            label: t("withNewsletter"),
            value: plansT("creditsMonthly", { credits: FREE_CREDIT_MAX_TOTAL }),
          },
          {
            label: t("plansFrom"),
            value: `${pricing.planPriceMin} ${plansT("perMonth")}`,
          },
        ]}
      />
      <Link
        href={`/${locale}/subscription/buy`}
        className="self-start py-1 text-base underline underline-offset-4"
      >
        {t("seePlans")}
      </Link>
    </>
  );
}

function Facts({
  facts,
}: {
  facts: { label: string; value: string | undefined }[];
}): JSX.Element {
  return (
    <Div className="divide-y border-y">
      {facts.map(
        ({ label, value }) =>
          value && (
            <Div
              key={label}
              className="flex items-baseline justify-between gap-6 py-3 text-base"
            >
              <Span className="text-muted-foreground">{label}</Span>
              <Span className="whitespace-nowrap text-right">{value}</Span>
            </Div>
          ),
      )}
    </Div>
  );
}

function RunningPlan({
  locale,
  user,
  logger,
  subscription,
}: PlanProps): JSX.Element {
  const viewerDay = useViewerDay(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: pageT } = pageTranslation.scopedT(locale);
  const { t: plansT } = plansPageTranslation.scopedT(locale);
  const { t: subscriptionT } = subscriptionTranslation.scopedT(locale);
  const { t: paymentT } = paymentTranslation.scopedT(locale);
  const { t: switchT } = switchTranslation.scopedT(locale);
  const { status, provider, billingInterval, currentPeriodStart, oneTime } =
    subscription;
  const isWhop = provider === PaymentProvider.WHOP;
  // The offer to move an old card plan stands above the cards.
  const move = useProviderSwitchOffer(
    logger,
    user,
    provider === PaymentProvider.STRIPE,
  );
  const canceling =
    subscription.cancelAtPeriodEnd === true || Boolean(subscription.cancelAt);
  const pastDue = status === SubscriptionStatus.PAST_DUE || move.pastDue;
  const name = planNameOf(subscription, locale) ?? pageT("subscription.title");
  const offer = getPlanOfferState({ isPublic: user.isPublic, subscription });
  const canChange =
    !canceling &&
    offer.mode === "topUp" &&
    (offer.canSwitchTier || (isWhop && offer.changePath === "yearlyAtRenewal"));
  const canCancel =
    isWhop &&
    !oneTime &&
    !canceling &&
    Boolean(subscription.providerSubscriptionId);

  const facts = [
    {
      label: t("interval"),
      value: oneTime
        ? subscriptionT("response.oneTime")
        : billingInterval && subscriptionT(billingInterval),
    },
    {
      label: t("since"),
      value: currentPeriodStart
        ? viewerDay(new Date(currentPeriodStart))
        : undefined,
    },
    { label: t("paidWith"), value: provider && paymentT(provider) },
  ];

  return (
    <>
      <Div className="flex flex-col gap-2">
        <Div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <PlanName>{name}</PlanName>
          {/* A canceled plan says its last day instead of a status. */}
          {!canceling && status && (
            <Span
              className={cn(
                "text-base",
                pastDue ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {pastDue ? plansT("member.failed") : subscriptionT(status)}
            </Span>
          )}
        </Div>
        {(!move.pastDue || canceling) && (
          <PlanNextDate
            locale={locale}
            subscription={subscription}
            className="sm:text-lg"
          />
        )}
        <PlannedSubscriptionChange
          subscription={subscription}
          locale={locale}
          user={user}
          logger={logger}
        />
        {oneTime && !canceling && (
          <PaidOnceNotice
            endShown
            locale={locale}
            endsAt={subscription.currentPeriodEnd}
            canPayAgain={
              subscription.canPayAgain === true &&
              subscription.cardPaymentsBlocked !== true
            }
          />
        )}
        {canceling && !subscription.canKeep && !move.live && (
          <P
            data-testid="plan-cant-keep"
            className="m-0 text-[15px] leading-normal text-muted-foreground"
          >
            {plansT("member.cantKeep", { plan: name })}
          </P>
        )}
        {move.live && (
          <P className="m-0 text-[15px] text-muted-foreground">
            {switchT("manage.moveFirst")}
          </P>
        )}
      </Div>
      {subscription.canKeep && (
        <KeepPlanButton
          locale={locale}
          user={user}
          logger={logger}
          subscription={subscription}
        />
      )}
      <Facts facts={facts} />
      <EarlyTaps className="mt-auto flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
        {canChange && (
          <Button
            asChild
            variant="outline"
            className="h-auto min-h-11 whitespace-normal px-5 text-base"
          >
            <Link href={`/${locale}/subscription/buy#change-plan`}>
              {t("change")}
            </Link>
          </Button>
        )}
        <ManageBillingButton
          locale={locale}
          user={user}
          logger={logger}
          subscription={subscription}
          label={
            move.live
              ? switchT("manage.cancelOld")
              : provider === PaymentProvider.NOWPAYMENTS
                ? pageT("subscription.manage.nowpayments.button")
                : undefined
          }
        />
        {canCancel && (
          <SubscriptionAutoRenewSwitch
            locale={locale}
            user={user}
            logger={logger}
            platform={Platform.NEXT_PAGE}
            compact
            label={t("cancel")}
            plan={
              !pastDue && subscription.currentPeriodEnd
                ? {
                    name,
                    until: viewerDay(new Date(subscription.currentPeriodEnd)),
                  }
                : undefined
            }
          />
        )}
      </EarlyTaps>
    </>
  );
}

/** The plan is over: when, what became of its credits, and the ways on. */
function EndedPlan({
  locale,
  user,
  logger,
  subscription,
}: PlanProps): JSX.Element {
  const viewerDay = useViewerDay(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: plansT } = plansPageTranslation.scopedT(locale);
  const { t: subscriptionT } = subscriptionTranslation.scopedT(locale);
  const plan = planNameOf(subscription, locale);
  const product = subscription.plan && getTierProductForPlan(subscription.plan);
  const end = subscription.endedAt ?? subscription.currentPeriodEnd;
  return (
    <Div data-testid="plan-ended" className="flex flex-col gap-3">
      <Span className="text-2xl font-semibold leading-tight tracking-tight text-balance">
        {plan && end
          ? plansT("member.endedOn", { plan, date: viewerDay(new Date(end)) })
          : subscriptionT("canceled.title")}
      </Span>
      <P className="m-0 text-base text-muted-foreground">
        {plansT("member.endedNote")}
      </P>
      <Div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {plan && product && (
          <Button asChild variant="outline" className="h-11 px-5 text-base">
            <Link href={`/${locale}/subscription/buy?offer=${product}`}>
              {plansT("member.again", { plan })}
            </Link>
          </Button>
        )}
        <Button asChild variant="outline" className="h-11 px-5 text-base">
          <Link href={`/${locale}/subscription/buy`}>{t("seePlans")}</Link>
        </Button>
        {/* Crypto plans have no page of their own at the provider. */}
        {subscription.provider !== PaymentProvider.NOWPAYMENTS && (
          <ManageBillingButton
            locale={locale}
            user={user}
            logger={logger}
            subscription={subscription}
          />
        )}
      </Div>
    </Div>
  );
}
