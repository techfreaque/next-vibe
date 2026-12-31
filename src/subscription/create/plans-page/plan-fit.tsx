"use client";

/** Which plan covers what this account really uses. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useContext } from "react";

import { formatCreditRounded } from "@/products/credit-money";
import { scopedTranslation as productTranslation } from "@/products/i18n";
import type { SubscriptionTier } from "@/products/repository-client";

import { PlansPageContext } from "../plans-page-context";
import { scopedTranslation } from "./i18n";
import { fittingTier } from "./plan-fit-rule";

/** undefined while there is no use to measure, or no plan is big enough. */
export function useFittingTier(
  tiers: SubscriptionTier[],
): SubscriptionTier | undefined {
  return fittingTier(tiers, useContext(PlansPageContext)?.usedLast30Days);
}

/** "You used 1,240 credits in the last 30 days. Plus covers that." */
export function UsageHint({
  locale,
  tiers,
  current,
  className,
}: {
  locale: CountryLanguage;
  tiers: SubscriptionTier[];
  /** The plan a member has: only a bigger one, or their own, is news. */
  current?: SubscriptionTier;
  className?: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: productT } = productTranslation.scopedT(locale);
  const used = useContext(PlansPageContext)?.usedLast30Days;
  const tier = useFittingTier(tiers);
  return used && tier && tier.credits >= (current?.credits ?? 0) ? (
    <P
      data-testid="plan-usage-hint"
      className={cn("m-0 text-base font-medium sm:text-lg", className)}
    >
      {t("usageHint", {
        count: formatCreditRounded(Math.ceil(used), locale),
        plan: productT(tier.name),
      })}
    </P>
  ) : null;
}
