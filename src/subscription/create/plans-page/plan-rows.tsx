"use client";

/** The four plans as rows of one block, for new buyers and for members. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ChoiceRow } from "next-vibe/ui/components/choice-cards";
import { Div } from "next-vibe/ui/components/div";
import { RadioGroup } from "next-vibe/ui/components/radio-group";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation as productTranslation } from "@/products/i18n";
import {
  formatPriceLabel,
  ProductIds,
  type SubscriptionTier,
  type SubscriptionTierProductId,
} from "@/products/repository-client";

import { scopedTranslation } from "./i18n";

/** Who a plan is for, in one line. */
const FOR_WHOM = {
  [ProductIds.SUBSCRIPTION]: "forWhom.starter",
  [ProductIds.SUBSCRIPTION_PLUS]: "forWhom.plus",
  [ProductIds.SUBSCRIPTION_PRO]: "forWhom.pro",
  [ProductIds.SUBSCRIPTION_ULTRA]: "forWhom.ultra",
} as const;

const ROW =
  "flex items-center px-3 py-2.5 text-sm leading-none sm:px-7 sm:py-5";

/** The whole row, for bringing it into view. */
export function planRowId(productId: SubscriptionTierProductId): string {
  return `plan-row-${productId}`;
}

export function PlanRows({
  locale,
  tiers,
  value,
  onChange,
  yearly,
  current = null,
  currentYearly = false,
  currentOpen = false,
  ends = null,
  next = null,
}: {
  locale: CountryLanguage;
  tiers: SubscriptionTier[];
  /** null: nothing chosen yet. */
  value: SubscriptionTierProductId | null;
  /** Left out where the prices are only there to read. */
  onChange?: (tier: SubscriptionTierProductId) => void;
  yearly: boolean;
  /** The plan this member has. */
  current?: SubscriptionTierProductId | null;
  /** How they pay for it today: their own row never shows another price. */
  currentYearly?: boolean;
  /** Their own row can be tapped too: to pay again, or to keep the plan. */
  currentOpen?: boolean;
  /** The day their plan ends, where it was canceled. */
  ends?: string | null;
  /** The plan that takes over at the next renewal, and the day. */
  next?: { productId: SubscriptionTierProductId; date: string } | null;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: productT } = productTranslation.scopedT(locale);
  const tierIds = new Map<string, SubscriptionTierProductId>(
    tiers.map(({ productId }) => [productId, productId]),
  );
  const readOnly = !onChange;
  const note = (productId: SubscriptionTierProductId): string | null =>
    productId === current
      ? ends
        ? t("yourPlanUntil", { date: ends })
        : t("yourPlan")
      : productId === next?.productId
        ? t("startsOn", { date: next.date })
        : null;
  const rows = tiers.map((entry) => {
    const selected = entry.productId === value;
    const own = entry.productId === current;
    // Another billing period for their own plan: the row shows what the button
    // will charge, and what they pay today below it.
    const otherPeriod = own && selected && yearly !== currentYearly;
    const entryYearly =
      (own && !otherPeriod ? currentYearly : yearly) &&
      entry.yearlyPrice !== null;
    // The plan they have is no choice. A tap on it takes back another pick.
    const closed = own && !selected && !currentOpen;
    const mark = note(entry.productId);
    const content = (
      <Span
        className={cn(
          "grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 md:items-center md:gap-x-6",
          readOnly
            ? "md:grid-cols-[13rem_minmax(0,1fr)_auto]"
            : "md:grid-cols-[15.75rem_minmax(0,1fr)_auto]",
        )}
      >
        <Span className="flex flex-wrap items-baseline gap-x-2.5 text-lg font-semibold leading-tight tracking-tight sm:text-2xl">
          {productT(entry.name)}
          {mark && (
            <Span
              data-testid={`plan-note-${entry.productId}`}
              className="text-[15px] font-normal tracking-normal text-muted-foreground"
            >
              {mark}
            </Span>
          )}
        </Span>
        <Span className="flex items-baseline gap-1.5 whitespace-nowrap md:order-last">
          <Span className="text-xl font-semibold leading-tight tracking-tight tabular-nums sm:text-3xl">
            {entryYearly ? entry.yearlyPriceLabel : entry.priceLabel}
          </Span>
          <Span className="text-[15px] text-muted-foreground sm:text-base">
            {t(entryYearly ? "perYear" : "perMonth")}
          </Span>
        </Span>
        <Span className="col-span-2 flex flex-col text-[15px] leading-snug sm:text-base md:col-span-1">
          <Span>{t(FOR_WHOM[entry.productId])}</Span>
          <Span className="text-muted-foreground">
            {t("creditsMonthly", { credits: entry.creditsLabel })}
          </Span>
        </Span>
        {otherPeriod && (
          <Span
            data-testid="plan-pays-now"
            className="col-span-2 text-[15px] leading-snug text-muted-foreground md:order-last md:col-span-3 md:text-right"
          >
            {t("paysNow", {
              price: `${
                (currentYearly ? entry.yearlyPriceLabel : null) ??
                entry.priceLabel
              } ${t(currentYearly ? "perYear" : "perMonth")}`,
            })}
          </Span>
        )}
        {!otherPeriod && entryYearly && entry.yearlyPrice !== null && (
          <Span className="col-span-2 text-[15px] leading-snug text-muted-foreground md:order-last md:col-span-3 md:text-right">
            {t("perMonthPrice", {
              price: formatPriceLabel(
                Math.round((entry.yearlyPrice / 12) * 100) / 100,
                entry.currency,
                locale,
              ),
            })}
          </Span>
        )}
      </Span>
    );
    return (
      <Div
        key={entry.productId}
        id={planRowId(entry.productId)}
        data-testid={`plan-tier-${entry.productId}`}
        className="scroll-mb-40 scroll-mt-4 first:rounded-t-[inherit]"
      >
        {readOnly || closed ? (
          <Div
            className={cn(ROW, closed && value !== null && "cursor-pointer")}
            onClick={
              closed && value !== null
                ? (): void => onChange?.(entry.productId)
                : undefined
            }
          >
            {content}
          </Div>
        ) : (
          <ChoiceRow
            id={`plan-${entry.productId}`}
            value={entry.productId}
            className={ROW}
          >
            {content}
          </ChoiceRow>
        )}
      </Div>
    );
  });
  if (readOnly) {
    return <Div className="divide-y">{rows}</Div>;
  }
  return (
    <RadioGroup
      value={value ?? ""}
      onValueChange={(picked) => {
        const tier = tierIds.get(picked);
        if (tier) {
          onChange?.(tier);
        }
      }}
      className="gap-0 divide-y rounded-t-[inherit]"
    >
      {rows}
    </RadioGroup>
  );
}
