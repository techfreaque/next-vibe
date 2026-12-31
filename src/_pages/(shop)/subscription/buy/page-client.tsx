"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";
import { useMemo } from "react";

import { InitialCreditBalanceContext } from "@/credits/balance-context";
import type { CreditsGetResponseOutput } from "@/credits/definition";
import { LowCreditPackNudgeContext } from "@/credits/low-credit-pack-nudge-context";
import type { LowCreditPackNudgeData } from "@/credits/low-credit-pack-nudge-threshold";
import type { PublicCapGetResponseOutput } from "@/credits/public-cap/definition";
import subscriptionCreateDefinition from "@/subscription/create/definition";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";

import { SubscriptionFrame } from "../_components/frame";

interface Props {
  locale: CountryLanguage;
  user: JwtPayloadType;
  initialCredits: CreditsGetResponseOutput | null;
  initialSubscription: SubscriptionGetResponseOutput | null;
  packNudge: LowCreditPackNudgeData | null;
  publicCap: PublicCapGetResponseOutput | null;
  usedLast30Days: number | null;
  platform: Platform;
}

const PATH_TO_TAB: Record<string, string> = {
  "credits/history": "history",
};

export function BuyPageClient({
  locale,
  user,
  initialCredits,
  initialSubscription,
  packNudge,
  publicCap,
  usedLast30Days,
  platform,
}: Props): JSX.Element {
  const logger = useLogger();
  const router = useRouter();

  const navigationOverride = useMemo(
    () => ({
      push: (
        endpoint: CreateApiEndpointAny,
        options?: Parameters<UseNavigationStackReturn["push"]>[1],
        nativePush?: UseNavigationStackReturn["push"],
      ): void => {
        const tab = PATH_TO_TAB[endpoint.path.slice(0, 2).join("/")];
        if (tab) {
          router.push(`/${locale}/subscription/${tab}`);
        } else if (nativePush) {
          nativePush(endpoint, options);
        }
      },
      pop: (): void => {
        router.push(`/${locale}/subscription/overview`);
      },
      canGoBack: false,
    }),
    [locale, router],
  );

  return (
    <SubscriptionFrame
      locale={locale}
      active="buy"
      subscription={initialSubscription}
      publicCap={publicCap}
      usedLast30Days={usedLast30Days}
    >
      <InitialCreditBalanceContext.Provider value={initialCredits ?? undefined}>
        <LowCreditPackNudgeContext.Provider value={packNudge}>
          <EndpointsPage
            urlNavigation
            logger={logger}
            endpoint={subscriptionCreateDefinition}
            user={user}
            locale={locale}
            platform={platform}
            navigationOverride={navigationOverride}
          />
        </LowCreditPackNudgeContext.Provider>
      </InitialCreditBalanceContext.Provider>
    </SubscriptionFrame>
  );
}
