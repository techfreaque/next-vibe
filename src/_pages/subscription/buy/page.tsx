export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";

import type { CreditsGetResponseOutput } from "@/credits/definition";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { resolveBillingLowCreditPackNudge } from "@/credits/low-credit-pack-nudge";
import type { LowCreditPackNudgeData } from "@/credits/low-credit-pack-nudge-threshold";
import type { PublicCapGetResponseOutput } from "@/credits/public-cap/definition";
import { scopedTranslation as capScopedTranslation } from "@/credits/public-cap/i18n";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import { CreditRepository } from "@/credits/repository";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";

import { generateSubscriptionMetadata } from "../metadata";
import {
  loadCreditsUsed,
  loadInitialSubscription,
  subscriptionLoader,
} from "../shared-loader";
import { BuyPageClient } from "./page-client";

interface PageProps {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return generateSubscriptionMetadata(locale, "buyCredits");
}

export interface BuyPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  initialCredits: CreditsGetResponseOutput | null;
  initialSubscription: SubscriptionGetResponseOutput | null;
  packNudge: LowCreditPackNudgeData | null;
  publicCap: PublicCapGetResponseOutput | null;
  /** null when not known. */
  usedLast30Days: number | null;
  platform: Platform;
}

export async function tanstackLoader({
  params,
  searchParams,
}: PageProps): Promise<BuyPageData> {
  const { locale } = await params;
  const query = await searchParams;
  const data = await subscriptionLoader({
    locale,
    searchParams: query,
  });
  if (data.user.isPublic) {
    return {
      ...data,
      initialCredits: null,
      initialSubscription: null,
      packNudge: null,
      publicCap: null,
      usedLast30Days: null,
    };
  }

  const { t } = creditsScopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const isAdmin = data.user.roles.includes(UserRole.ADMIN);
  const [balance, initialSubscription, usedLast30Days, cap] = await Promise.all(
    [
      CreditRepository.getCreditBalanceForUser(data.user, locale, logger, t),
      loadInitialSubscription(data.user, locale),
      loadCreditsUsed(data.user, locale, "last30Days"),
      isAdmin
        ? PublicCapRepository.getStatus(
            logger,
            capScopedTranslation.scopedT(locale).t,
          )
        : null,
    ],
  );
  const initialCredits = balance.success ? balance.data : null;
  const packNudge = await resolveBillingLowCreditPackNudge({
    user: data.user,
    locale,
    surface: "billing_buy",
    balanceTotal: initialCredits?.total,
    logger,
  });
  return {
    ...data,
    initialCredits,
    initialSubscription,
    packNudge,
    publicCap: cap?.success ? cap.data : null,
    usedLast30Days,
  };
}

export function TanstackPage({
  locale,
  user,
  initialCredits,
  initialSubscription,
  packNudge,
  publicCap,
  usedLast30Days,
  platform,
}: BuyPageData): JSX.Element {
  return (
    <BuyPageClient
      locale={locale}
      user={user}
      initialCredits={initialCredits}
      initialSubscription={initialSubscription}
      packNudge={packNudge}
      publicCap={publicCap}
      usedLast30Days={usedLast30Days}
      platform={platform}
    />
  );
}

export default async function BuyPage({
  params,
  searchParams,
}: PageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
