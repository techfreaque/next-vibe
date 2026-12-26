"use client";

/**
 * Post-purchase view for `?payment=success`: what was bought, whether the
 * credits are booked, when the plan renews, and one way forward (chat).
 *
 * Deliberately NOT the billing-management page: the buyer who just paid
 * gets no renewal or cancel control here. When the success page reused the
 * management card, buyers switched renewal off seconds after paying
 * (scratchpad/claude/instant-cancel-1219.md). Managing stays one small link
 * away, on the normal subscription page.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Card, CardContent } from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Mail } from "next-vibe/ui/components/icons/Mail";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";
import { useEffect } from "react";

import type { CreditsGetResponseOutput } from "@/credits/definition";
import { useCredits } from "@/credits/hooks";
import { RENEWAL_REMINDER_DAYS } from "@/payment/customer-notice/renewal-reminder/constants";
import { PaymentProvider } from "@/payment/enum";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getSubscriptionTiers,
  getTierProductForPlan,
} from "@/products/repository-client";
import { BillingInterval, SubscriptionStatus } from "@/subscription/enum";
import { useSubscription } from "@/subscription/hooks";
import { scopedTranslation as subscriptionScopedTranslation } from "@/subscription/i18n";
import { ONE_TIME_PLAN_DAYS } from "@/subscription/one-time-plan";

import { scopedTranslation } from "../i18n";

/** Poll the balance while plan credits are not booked yet (webhook lag). */
const PENDING_POLL_MS = 3000;

function Row({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-0.5 border-b py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <Span className="text-sm text-muted-foreground">{label}</Span>
      <Div className="text-base font-medium sm:text-right">{children}</Div>
    </Div>
  );
}

export function PurchaseSuccessView({
  locale,
  user,
  logger,
  paymentType,
  initialCredits,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  paymentType: "subscription" | "credits";
  initialCredits: CreditsGetResponseOutput | null;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: subscriptionT } = subscriptionScopedTranslation.scopedT(locale);
  const { t: productsT } = productsScopedTranslation.scopedT(locale);
  const subscriptionRead = useSubscription(logger, user).read;
  const credits = useCredits(user, logger, initialCredits ?? undefined);

  const subscription =
    subscriptionRead?.response?.success === true
      ? subscriptionRead.response.data
      : undefined;
  const balance =
    credits?.read?.response?.success === true
      ? credits.read.response.data
      : undefined;

  const isPlan = paymentType === "subscription";
  const planActive =
    subscription?.hasSubscription === true &&
    (subscription.status === SubscriptionStatus.ACTIVE ||
      subscription.status === SubscriptionStatus.TRIALING);
  // Plan credits land as an expiring subscription pack in the same webhook
  // that activates the plan; until the balance shows them, say so.
  const creditsBooked = !isPlan || (planActive && (balance?.expiring ?? 0) > 0);

  const refetchCredits = credits?.refetchCredits;
  useEffect(() => {
    if (creditsBooked || !refetchCredits) {
      return undefined;
    }
    const timer = setInterval(refetchCredits, PENDING_POLL_MS);
    return (): void => clearInterval(timer);
  }, [creditsBooked, refetchCredits]);

  const tierProduct = subscription?.plan
    ? getTierProductForPlan(subscription.plan)
    : null;
  const tier = tierProduct
    ? getSubscriptionTiers(locale).find(
        (entry) => entry.productId === tierProduct,
      )
    : undefined;
  const periodEnd = subscription?.currentPeriodEnd
    ? formatSimpleDate(new Date(subscription.currentPeriodEnd), locale)
    : null;
  const renews =
    subscription?.cancelAtPeriodEnd !== true && !subscription?.oneTime;
  // Only Whop renewals get our reminder mail (Stripe is paused, crypto
  // renewals are paid by hand).
  const showReminder =
    isPlan && renews && subscription?.provider === PaymentProvider.WHOP;

  return (
    <Card className="mx-4 border-2 border-success/40">
      <CardContent className="flex flex-col gap-5 p-5 sm:p-8">
        <Div className="flex items-center gap-3">
          <CheckCircle className="h-8 w-8 shrink-0 text-success" />
          <Div className="min-w-0">
            <P className="m-0 text-sm text-muted-foreground">
              {t("subscription.payment.success.title")}
            </P>
            <H2 className="m-0 border-0 p-0 text-2xl font-semibold">
              {isPlan
                ? t("subscription.purchaseSuccess.planHeadline")
                : t("subscription.purchaseSuccess.packHeadline")}
            </H2>
          </Div>
        </Div>

        <Div className="flex flex-col" data-testid="purchase-success-details">
          {isPlan && tier && (
            <Row label={t("subscription.purchaseSuccess.plan")}>
              {productsT(tier.name)}
            </Row>
          )}
          {isPlan ? (
            <Row label={t("subscription.purchaseSuccess.credits")}>
              <Div className="flex flex-col sm:items-end">
                {tier && (
                  <Span>
                    {subscription?.oneTime &&
                    subscription.billingInterval !== BillingInterval.YEARLY
                      ? subscriptionT("payOnce.credits", {
                          credits: tier.creditsLabel,
                          days: ONE_TIME_PLAN_DAYS,
                        })
                      : t("subscription.purchaseSuccess.creditsMonthly", {
                          credits: tier.creditsLabel,
                        })}
                  </Span>
                )}
                {creditsBooked ? (
                  <Span
                    className="flex items-center gap-1 text-sm font-normal text-success"
                    data-testid="purchase-credits-booked"
                  >
                    <CheckCircle className="h-4 w-4" />
                    {t("subscription.purchaseSuccess.creditsAdded")}
                  </Span>
                ) : (
                  <Span
                    className="flex items-center gap-1 text-sm font-normal text-muted-foreground"
                    data-testid="purchase-credits-pending"
                  >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("subscription.purchaseSuccess.creditsPending")}
                  </Span>
                )}
              </Div>
            </Row>
          ) : (
            balance && (
              <Row label={t("subscription.purchaseSuccess.balance")}>
                {balance.total.toLocaleString(locale)}
              </Row>
            )
          )}
          {isPlan && periodEnd && (
            <Row
              label={
                renews
                  ? t("subscription.purchaseSuccess.renewsOn")
                  : t("subscription.purchaseSuccess.activeUntil")
              }
            >
              {periodEnd}
            </Row>
          )}
        </Div>

        {isPlan && subscription?.oneTime && periodEnd && (
          <Span
            className="text-sm text-muted-foreground"
            data-testid="purchase-paid-once"
          >
            {subscriptionT("payOnce.status", { date: periodEnd })}
          </Span>
        )}
        {showReminder && (
          <Div
            className="flex items-start gap-2 text-sm text-muted-foreground"
            data-testid="purchase-renewal-reminder"
          >
            <Mail className="mt-0.5 h-4 w-4 shrink-0" />
            <Span>
              {t("subscription.purchaseSuccess.reminder", {
                days: RENEWAL_REMINDER_DAYS,
              })}
            </Span>
          </Div>
        )}

        <Div className="flex flex-col items-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-auto min-h-11 w-full whitespace-normal sm:w-auto sm:min-w-64"
          >
            <Link href={`/${locale}/threads/private/new`}>
              {t("subscription.purchaseSuccess.startChatting")}
            </Link>
          </Button>
          {isPlan && (
            <Link
              href={`/${locale}/subscription/overview`}
              className="text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              {t("subscription.purchaseSuccess.manage")}
            </Link>
          )}
        </Div>
      </CardContent>
    </Card>
  );
}
