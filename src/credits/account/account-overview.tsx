"use client";

/**
 * The Overview tab of an account: how much is left beside the plan and its
 * next payment, then what the credits went to.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import type { JSX, ReactNode } from "react";

import { useSubscription } from "@/subscription/hooks";

import type { CreditsGetResponseOutput } from "../definition";
import type { CreditsHistoryGetResponseOutput } from "../history/definition";
import type { LowCreditPackNudgeData } from "../low-credit-pack-nudge-threshold";
import { BalanceCard } from "./balance-card";
import { scopedTranslation } from "./i18n";
import { PlanAttention } from "./plan-attention";
import { PlanCard } from "./plan-card";
import { RecentActivity } from "./recent-activity";

export function AccountOverview({
  locale,
  user,
  logger,
  initialCredits,
  initialHistory,
  usedThisMonth,
  packNudge,
  checkoutNotice,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  initialCredits: CreditsGetResponseOutput | null;
  initialHistory: CreditsHistoryGetResponseOutput | null;
  /** Credits used since the first of the month; null when not known. */
  usedThisMonth: number | null;
  /** Experiment #9: this member gets the pack offer before running dry. */
  packNudge: LowCreditPackNudgeData | null;
  /** A purchase that was started and not paid. */
  checkoutNotice?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const read = useSubscription(logger, user, true).read;
  const subscription = read?.data;
  const links = [
    { href: "subscription/prices", label: t("pricesLink") },
    { href: "user/api-keys", label: t("limits") },
    { href: "user/referral", label: t("earnedNote") },
  ];

  return (
    <Div className="pt-6 md:pt-10">
      {subscription?.hasSubscription && (
        <Div className="mb-6 flex flex-col gap-4 empty:hidden">
          <PlanAttention
            locale={locale}
            user={user}
            logger={logger}
            subscription={subscription}
          />
        </Div>
      )}
      <Div className="grid gap-4 md:grid-cols-2 md:gap-6">
        <BalanceCard
          locale={locale}
          user={user}
          logger={logger}
          initialCredits={initialCredits}
          subscription={subscription}
          packNudge={packNudge}
          checkoutWaiting={Boolean(checkoutNotice)}
          usedThisMonth={usedThisMonth}
        />
        <PlanCard
          locale={locale}
          user={user}
          logger={logger}
          subscription={subscription}
          unreadable={read?.response?.success === false}
          checkoutNotice={checkoutNotice}
        />
      </Div>
      <RecentActivity
        locale={locale}
        user={user}
        logger={logger}
        initialHistory={initialHistory}
      />
      <Div className="mt-8 flex flex-col items-start gap-x-8 gap-y-2 text-base sm:flex-row sm:flex-wrap">
        {links.map((link) => (
          <Link
            key={link.href}
            href={`/${locale}/${link.href}`}
            className="py-1 underline underline-offset-4"
          >
            {link.label}
          </Link>
        ))}
      </Div>
    </Div>
  );
}
