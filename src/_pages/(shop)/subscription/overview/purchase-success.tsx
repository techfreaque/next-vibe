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
import { useViewerDay } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX, ReactNode } from "react";
import { useEffect, useState } from "react";

import type { CreditsGetResponseOutput } from "@/credits/definition";
import { useCredits } from "@/credits/hooks";
import { RENEWAL_REMINDER_DAYS } from "@/payment/customer-notice/renewal-reminder/constants";
import { PaymentProvider } from "@/payment/enum";
import { formatCreditRounded } from "@/products/credit-money";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getSubscriptionTiers,
  getTierProductForPlan,
} from "@/products/repository-client";
import { type ChatReturn, readChatReturn } from "@/subscription/chat-return";
import { BillingInterval, SubscriptionStatus } from "@/subscription/enum";
import { useSubscription } from "@/subscription/hooks";
import { scopedTranslation as subscriptionScopedTranslation } from "@/subscription/i18n";
import { ONE_TIME_PLAN_DAYS } from "@/subscription/one-time-plan";
import { useCheckoutRefresh } from "@/subscription/use-checkout-refresh";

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
      <Span className="text-[15px] text-muted-foreground">{label}</Span>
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
  const viewerDay = useViewerDay(locale);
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

  const [chat, setChat] = useState<ChatReturn | null>(null);
  useEffect(() => {
    void (async (): Promise<void> => setChat(await readChatReturn(logger)))();
  }, [logger]);

  const isPlan = paymentType === "subscription";
  const planActive =
    subscription?.hasSubscription === true &&
    (subscription.status === SubscriptionStatus.ACTIVE ||
      subscription.status === SubscriptionStatus.TRIALING);
  // Plan credits land as an expiring subscription pack in the same webhook
  // that activates the plan; until the balance shows them, say so.
  const creditsBooked = !isPlan || (planActive && (balance?.expiring ?? 0) > 0);

  useCheckoutRefresh(
    credits?.read?.refetch,
    creditsBooked ? false : PENDING_POLL_MS,
  );

  const tierProduct = subscription?.plan
    ? getTierProductForPlan(subscription.plan)
    : null;
  const tier = tierProduct
    ? getSubscriptionTiers(locale).find(
        (entry) => entry.productId === tierProduct,
      )
    : undefined;
  const periodEnd = subscription?.currentPeriodEnd
    ? viewerDay(new Date(subscription.currentPeriodEnd))
    : null;
  const renews =
    subscription?.cancelAtPeriodEnd !== true && !subscription?.oneTime;
  // Only Whop renewals get our reminder mail (Stripe is paused, crypto
  // renewals are paid by hand).
  const showReminder =
    isPlan && renews && subscription?.provider === PaymentProvider.WHOP;

  return (
    <Card className="mx-4 shadow-none">
      <CardContent className="flex flex-col gap-5 p-5 sm:p-8">
        <Div className="flex items-center gap-3">
          <CheckCircle className="h-8 w-8 shrink-0" />
          <Div className="min-w-0">
            <P className="m-0 text-[15px] text-muted-foreground">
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
                    className="flex items-center gap-1 text-[15px] font-normal"
                    data-testid="purchase-credits-booked"
                  >
                    <CheckCircle className="h-4 w-4" />
                    {t("subscription.purchaseSuccess.creditsAdded")}
                  </Span>
                ) : (
                  <Span
                    className="flex items-center gap-1 text-[15px] font-normal text-muted-foreground"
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
                {formatCreditRounded(balance.total, locale)}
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
            className="text-[15px] text-muted-foreground"
            data-testid="purchase-paid-once"
          >
            {subscriptionT("payOnce.status", { date: periodEnd })}
          </Span>
        )}
        {showReminder && (
          <Div
            className="flex items-start gap-2 text-[15px] text-muted-foreground"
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
          {chat?.unsent && (
            <Div
              data-testid="purchase-chat-unsent"
              className="m-0 text-center text-[15px] text-muted-foreground"
            >
              {t("plansPage.chatUnsent")}
            </Div>
          )}
          <Div data-testid="purchase-continue" className="w-full sm:w-auto">
            <Button
              asChild
              size="lg"
              className="h-auto min-h-12 w-full whitespace-normal text-base sm:w-auto sm:min-w-64"
            >
              <Link href={chat?.path ?? `/${locale}/threads/private/new`}>
                {t(
                  chat
                    ? "plansPage.chatBack"
                    : "subscription.purchaseSuccess.startChatting",
                )}
              </Link>
            </Button>
          </Div>
          {isPlan && (
            <Link
              href={`/${locale}/subscription/overview`}
              className="text-[15px] text-muted-foreground underline-offset-4 hover:underline"
            >
              {t("subscription.purchaseSuccess.manage")}
            </Link>
          )}
        </Div>
      </CardContent>
    </Card>
  );
}
