"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useViewerDay,
  useViewerTimeZone,
} from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";

import { scopedTranslation as pageTranslation } from "@/_pages/(shop)/subscription/i18n";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";
import { SubscriptionStatus } from "@/subscription/enum";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";
import { planNameOf } from "@/subscription/keep-plan-offer";
import {
  formatPlannedChange,
  formatPlanPrice,
} from "@/subscription/planned-change-format";

/** When the plan renews and for how much, or when it ends. */
export function PlanNextDate({
  locale,
  subscription,
  named = false,
  className,
}: {
  locale: CountryLanguage;
  subscription: SubscriptionGetResponseOutput;
  /** Away from the plan's own block the line starts with its name. */
  named?: boolean;
  className?: string;
}): JSX.Element | null {
  const viewerDay = useViewerDay(locale);
  const { timeZone } = useViewerTimeZone();
  const { t } = pageTranslation.scopedT(locale);
  const { t: subscriptionT } = subscriptionTranslation.scopedT(locale);
  const { status, renewalCharge, cancelAt, cancelAtPeriodEnd, oneTime } =
    subscription;
  const canceling = cancelAtPeriodEnd || Boolean(cancelAt);
  const next = canceling
    ? (cancelAt ?? subscription.currentPeriodEnd)
    : subscription.currentPeriodEnd;
  const name = named ? planNameOf(subscription, locale) : undefined;
  const { plannedChange } = subscription;
  // In the plan's own block the planned change has a line of its own.
  if (plannedChange && !canceling && named) {
    return (
      <P className={cn("m-0 text-base", className)}>
        {name && `${name} · `}
        {subscriptionT("tiers.timing.planned", {
          plan: planNameOf({ plan: plannedChange.plan }, locale) ?? "",
          ...formatPlannedChange(
            plannedChange,
            locale,
            formatPlanPrice,
            timeZone,
          ),
        })}
      </P>
    );
  }
  if (
    !next ||
    status === SubscriptionStatus.CANCELED ||
    // The failed payment states its own date.
    (!canceling && (status === SubscriptionStatus.PAST_DUE || plannedChange))
  ) {
    return null;
  }
  const date = viewerDay(new Date(next));
  return (
    <P className={cn("m-0 text-base", className)}>
      {name && `${name} · `}
      {canceling || oneTime
        ? t("plansPage.ends", { date })
        : // The real charge from the provider, never the price list: a member
          // may pay in another currency than the page shows.
          renewalCharge
          ? t("plansPage.renews", {
              date,
              price: formatPlanPrice(
                renewalCharge.amountMinor / 100,
                renewalCharge.currency,
                locale,
              ),
            })
          : t("plansPage.renewsOn", { date })}
    </P>
  );
}
