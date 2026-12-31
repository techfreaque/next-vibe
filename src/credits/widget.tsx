"use client";

import { useProviderAvailability } from "next-vibe/agent/availability/env-availability-store";
import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Calendar } from "next-vibe/ui/components/icons/Calendar";
import { Coins } from "next-vibe/ui/components/icons/Coins";
import { Sparkles } from "next-vibe/ui/components/icons/Sparkles";
import { Zap } from "next-vibe/ui/components/icons/Zap";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";
import { useState } from "react";

import { scopedTranslation as subscriptionT } from "@/_pages/(shop)/subscription/i18n";
import { usePriceLocale } from "@/products/account-currency";
import {
  FREE_CREDIT_ALLOWANCE,
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getPricingParams,
  getSubscriptionTiers,
  ProductIds,
  productsRepository,
} from "@/products/repository-client";

import { CreditsTabHeader } from "./credits-tab-header";
import { PriceCatalog, type PriceList, PriceNote } from "./price-catalog";

export function CreditsBalanceContainer(): JSX.Element {
  const locale = useWidgetLocale();
  return (
    <CreditsOverview
      locale={locale}
      header={<CreditsTabHeader activeTab="overview" />}
    />
  );
}

export function CreditsOverview({
  locale,
  header,
}: {
  locale: CountryLanguage;
  header: ReactNode;
}): JSX.Element {
  const availability = useProviderAvailability();
  const { locale: currentLocale } = useTranslation();
  const { t: tSub } = subscriptionT.scopedT(currentLocale);
  const { t: tProducts } = productsScopedTranslation.scopedT(currentLocale);

  const totalModelCount = getAvailableChatModelCount(false, availability);

  const priceLocale = usePriceLocale(locale);
  const [list, setList] = useState<PriceList>("text");
  const products = productsRepository.getProducts(priceLocale);
  const subscriptionProduct = products[ProductIds.SUBSCRIPTION];
  const packProduct = products[ProductIds.CREDIT_PACK];
  const planTiers = getSubscriptionTiers(priceLocale);
  const pricing = getPricingParams(priceLocale);

  const howItWorks = [
    {
      key: "expiring",
      icon: <Calendar className="h-4 w-4" />,
      tone: "bg-warning/10 text-warning",
      title: tSub("subscription.overview.howItWorks.expiring.title"),
      description:
        totalModelCount > 0
          ? tSub("subscription.overview.howItWorks.expiring.description", {
              minPrice: pricing.planPriceMin,
              maxPrice: pricing.planPriceMax,
              maxCredits: pricing.planCreditsMax,
              modelCount: totalModelCount,
            })
          : tSub("subscription.overview.howItWorks.description", {
              subCredits: subscriptionProduct.credits,
            }),
    },
    {
      key: "permanent",
      icon: <Sparkles className="h-4 w-4" />,
      tone: "bg-success/10 text-success",
      title: tSub("subscription.overview.howItWorks.permanent.title"),
      description: tSub(
        "subscription.overview.howItWorks.permanent.description",
        {
          packPrice: pricing.packPrice,
          packCredits: packProduct.credits,
        },
      ),
    },
    {
      key: "free",
      icon: <Zap className="h-4 w-4" />,
      tone: "bg-info/10 text-info",
      title: tSub("subscription.overview.howItWorks.free.title"),
      description: tSub("subscription.overview.howItWorks.free.description", {
        guest: FREE_CREDIT_ALLOWANCE.guest,
        signedIn: FREE_CREDIT_SIGNED_IN_TOTAL,
        max: FREE_CREDIT_MAX_TOTAL,
      }),
    },
  ];

  return (
    <WidgetShell className="gap-6">
      {header}

      {/* How credits work */}
      <Div className="flex flex-col gap-3">
        <Div className="flex flex-col gap-0.5 px-1">
          <H2 className="m-0 border-0 pb-0 text-lg font-semibold tracking-tight">
            {tSub("subscription.overview.howItWorks.title")}
          </H2>
          <P className="m-0 text-sm text-muted-foreground">
            {tSub("subscription.overview.howItWorks.description", {
              subCredits: subscriptionProduct.credits,
            })}
          </P>
        </Div>
        <Div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {howItWorks.map((item) => (
            <Div
              key={item.key}
              className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-sm"
            >
              <Span
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.tone}`}
              >
                {item.icon}
              </Span>
              <Div className="flex flex-col gap-1">
                <Span className="text-sm font-semibold">{item.title}</Span>
                <Span className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </Span>
              </Div>
            </Div>
          ))}
        </Div>
      </Div>

      {/* Named monthly plans (catalog-driven) */}
      <Div className="flex flex-col gap-3">
        <Div className="flex flex-col gap-0.5 px-1 sm:flex-row sm:items-baseline sm:justify-between">
          <H2 className="m-0 border-0 pb-0 text-lg font-semibold tracking-tight">
            {tSub("subscription.overview.plans.title")}
          </H2>
          <Link
            href={`/${locale}/subscription/buy`}
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {tSub("subscription.overview.plans.chooseLink")}
          </Link>
        </Div>
        <Div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {planTiers.map((tier) => (
            <Link
              key={tier.productId}
              href={`/${locale}/subscription/buy`}
              className="flex flex-col gap-1.5 rounded-xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
            >
              <Span className="text-sm font-semibold text-foreground">
                {tProducts(tier.name)}
              </Span>
              <Span className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
                {tSub("subscription.overview.plans.perMonth", {
                  price: tier.priceLabel,
                })}
              </Span>
              <Span className="text-sm tabular-nums text-muted-foreground">
                {tSub("subscription.overview.plans.creditsPerMonth", {
                  credits: tier.creditsLabel,
                })}
              </Span>
              {tier.yearlyPriceLabel !== null && (
                <Span className="text-xs tabular-nums text-muted-foreground">
                  {tSub("subscription.overview.plans.perYear", {
                    price: tier.yearlyPriceLabel,
                  })}
                </Span>
              )}
            </Link>
          ))}
        </Div>
      </Div>

      {/* Model pricing */}
      <Div
        id="model-costs"
        className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm"
      >
        <Div className="flex items-center gap-3 border-b p-5 sm:p-6">
          <Span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Coins className="h-4 w-4" />
          </Span>
          <Div className="flex flex-col gap-0.5">
            <H2 className="m-0 border-0 pb-0 text-lg font-semibold tracking-tight">
              {tSub("subscription.overview.costs.title")}
            </H2>
            <PriceNote locale={locale} list={list} className="text-sm" />
          </Div>
        </Div>
        <PriceCatalog locale={locale} onShow={setList} />
      </Div>
    </WidgetShell>
  );
}
