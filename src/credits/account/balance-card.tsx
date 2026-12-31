"use client";

/** How much is left, what it is made of, and the way to more. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Progress } from "next-vibe/ui/components/progress";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { H1, P } from "next-vibe/ui/components/typography";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useViewerDay } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";
import { useState } from "react";

import { FREE_CREDIT_SIGNED_IN_TOTAL } from "@/products/constants";
import { formatCreditRounded } from "@/products/credit-money";
import {
  getSubscriptionTiers,
  getTierProductForPlan,
} from "@/products/repository-client";
import { waitingCheckout } from "@/subscription/checkout-retry";
import { CreditOffers } from "@/subscription/create/credit-offers";
import { PageError } from "@/subscription/create/plans-page/page-error";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";
import { BillingInterval, SubscriptionStatus } from "@/subscription/enum";
import { isLivePlan } from "@/subscription/plan-offers";

import creditsDefinition, {
  type CreditsGetResponseOutput,
} from "../definition";
import { FreeCreditsStatus } from "../enum";
import { scopedTranslation as creditsTranslation } from "../i18n";
import {
  LOW_CREDIT_BALANCE,
  type LowCreditPackNudgeData,
} from "../low-credit-pack-nudge-threshold";
import { AccountCard } from "./account-card";
import { scopedTranslation } from "./i18n";
import { startOfNextMonth } from "./start-of-next-month";

/** From here on the headline leaves out the cents: the parts below have them. */
const WHOLE_FROM = 100;

export function BalanceCard({
  locale,
  user,
  logger,
  initialCredits,
  subscription,
  packNudge,
  checkoutWaiting,
  usedThisMonth,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  initialCredits: CreditsGetResponseOutput | null;
  /** undefined: not known yet, or it could not be read. */
  subscription: SubscriptionGetResponseOutput | undefined;
  packNudge: LowCreditPackNudgeData | null;
  /** The plan card offers a started purchase again. */
  checkoutWaiting: boolean;
  /** null when not known. */
  usedThisMonth: number | null;
}): JSX.Element {
  const viewerDay = useViewerDay(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: creditT } = creditsTranslation.scopedT(locale);
  const { read } = useEndpoint(
    creditsDefinition,
    {
      read: {
        initialData: initialCredits ?? undefined,
        queryOptions: { staleTime: 10_000, refetchOnWindowFocus: true },
      },
      subscribeToEvents: true,
    },
    logger,
    user,
  );
  const [nextMonth] = useState(startOfNextMonth);
  const [now] = useState(Date.now);
  const balance = read?.data;
  const failed = !balance && read?.response?.success === false;
  const live = isLivePlan(subscription);
  const pastDue = subscription?.status === SubscriptionStatus.PAST_DUE;
  const confirmEmail = balance?.freeStatus === FreeCreditsStatus.VERIFY_EMAIL;
  const format = (amount: number): string =>
    formatCreditRounded(amount, locale);

  const tierProduct = subscription?.plan
    ? getTierProductForPlan(subscription.plan)
    : null;
  const tier = getSubscriptionTiers(locale).find(
    (entry) => entry.productId === tierProduct,
  );
  const refills =
    live &&
    subscription?.status === SubscriptionStatus.ACTIVE &&
    !subscription.oneTime &&
    !subscription.cancelAtPeriodEnd &&
    !subscription.cancelAt &&
    !subscription.plannedChange &&
    subscription.billingInterval === BillingInterval.MONTHLY;
  const planDate = balance?.expiresAt
    ? viewerDay(new Date(balance.expiresAt))
    : null;
  // The paid month is over and the next one is not paid yet.
  const paidUntil =
    pastDue && balance?.expiring === 0 && subscription?.currentPeriodEnd
      ? new Date(subscription.currentPeriodEnd)
      : null;
  const lapsedOn = paidUntil && paidUntil.getTime() < now ? paidUntil : null;

  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  // Running low: the way to more stands right under the number. Confirming the
  // email brings credits for free, so that comes first.
  const offersHere =
    !isAdmin &&
    balance !== undefined &&
    // What to offer depends on the plan: none while it is not known.
    subscription !== undefined &&
    // The notice about the failed payment sells the pack.
    !(pastDue && live) &&
    !confirmEmail &&
    (balance.total < LOW_CREDIT_BALANCE || (live && packNudge !== null));
  // A purchase that was started and not paid has the main button.
  const waiting =
    checkoutWaiting && !confirmEmail
      ? waitingCheckout(subscription, true)
      : null;

  // Only what holds credits, or says when new ones come.
  const parts = balance
    ? [
        ...(live || balance.expiring > 0
          ? [
              {
                key: "plan",
                label: t("plan"),
                amount: balance.expiring,
                note: !planDate
                  ? null
                  : refills && tier
                    ? t("planRefill", {
                        count: tier.creditsLabel,
                        date: planDate,
                      })
                    : t("planUntil", { date: planDate }),
                // More than one month in the account has no end to measure by.
                of:
                  tier && balance.expiring <= tier.credits
                    ? tier.credits
                    : null,
              },
            ]
          : []),
        ...(balance.permanent > 0
          ? [
              {
                key: "packs",
                label: t("packs"),
                amount: balance.permanent,
                note: t("packsNote"),
                of: null,
              },
            ]
          : []),
        {
          key: "free",
          label: t("free"),
          amount: balance.free,
          // Zero until the email is confirmed: say what brings them.
          note: t(confirmEmail ? "freeAfterEmail" : "freeNote", {
            count: format(
              balance.monthlyFreeAllowance || FREE_CREDIT_SIGNED_IN_TOTAL,
            ),
            date: viewerDay(nextMonth),
          }),
          of: null,
        },
        ...(balance.earned > 0
          ? [
              {
                key: "earned",
                label: t("earned"),
                amount: balance.earned,
                note: null,
                of: null,
              },
            ]
          : []),
      ]
    : [];

  return (
    <AccountCard
      title={
        <H1 className="m-0 text-base font-medium tracking-normal text-muted-foreground lg:text-base">
          {t("heading")}
        </H1>
      }
    >
      {balance ? (
        <Div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
          <Div className="flex min-w-0 flex-col gap-2">
            <Div
              data-testid="credits-total"
              className="text-5xl font-semibold leading-none tracking-tight tabular-nums sm:text-6xl"
            >
              {format(
                balance.total >= WHOLE_FROM
                  ? Math.floor(balance.total)
                  : balance.total,
              )}
            </Div>
            {usedThisMonth !== null && (
              <P
                data-testid="used-this-month"
                className="m-0 text-[15px] text-muted-foreground"
              >
                {t("usedMonth", { count: format(usedThisMonth) })}
              </P>
            )}
          </Div>
          {/* Nothing is sold while the plan could not be read, and the offers
              below are the way to more when they stand there. */}
          {subscription && !offersHere && (
            <Button
              asChild
              size="lg"
              // Confirming the email or paying what is due has the main button.
              variant={
                confirmEmail || pastDue || waiting ? "outline" : "default"
              }
              className="h-11 px-5 text-base max-sm:w-full"
            >
              <Link
                href={`/${locale}/subscription/buy${live ? "#pack-card" : ""}`}
              >
                {t("more")}
              </Link>
            </Button>
          )}
        </Div>
      ) : failed ? (
        <Div className="flex flex-col items-start gap-3">
          <PageError message={creditT("get.balance.loadFailed")} />
          <Button
            type="button"
            className="h-11 px-5 text-base"
            onClick={() => void read.refetch()}
          >
            {creditT("get.balance.retry")}
          </Button>
        </Div>
      ) : (
        <Skeleton className="h-16 w-56" />
      )}
      {balance && lapsedOn && (
        <P data-testid="plan-lapsed" className="m-0 text-[15px]">
          {t(
            subscription?.cardPaymentsBlocked ? "planLapsedOnly" : "planLapsed",
            { date: viewerDay(lapsedOn) },
          )}
        </P>
      )}
      {offersHere && (
        <Div data-testid="credits-low-balance" className="flex flex-col gap-3">
          <P className="m-0 text-[15px] text-muted-foreground">
            {creditT(
              live
                ? "get.balance.lowBalance.offersHint"
                : "get.balance.lowBalance.offersHintPlans",
            )}
          </P>
          <CreditOffers
            locale={locale}
            user={user}
            logger={logger}
            plain
            waiting={waiting}
          />
        </Div>
      )}
      {balance && (
        <Div className="divide-y border-t">
          {parts.map((part) => (
            <Div key={part.key} className="flex flex-col gap-2 py-3.5">
              <Div className="flex items-baseline justify-between gap-6">
                <Span className="text-base font-medium">{part.label}</Span>
                <Span className="shrink-0 text-base font-medium tabular-nums">
                  {format(part.amount)}
                </Span>
              </Div>
              {part.of !== null && (
                <Progress
                  value={(part.amount / part.of) * 100}
                  className="h-1.5"
                />
              )}
              {part.note && (
                <Span className="text-[15px] leading-snug text-muted-foreground">
                  {part.note}
                </Span>
              )}
            </Div>
          ))}
          {parts.length > 1 && (
            <P className="m-0 pt-3.5 text-[15px] leading-snug text-muted-foreground">
              {t("firstText")}
            </P>
          )}
        </Div>
      )}
    </AccountCard>
  );
}
