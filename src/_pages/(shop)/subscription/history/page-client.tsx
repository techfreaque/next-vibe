"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";
import { useMemo } from "react";

import { scopedTranslation as accountTranslation } from "@/credits/account/i18n";
import { ManageBillingButton } from "@/credits/account/manage-billing";
import { InitialCreditBalanceContext } from "@/credits/balance-context";
import { CreditsTabHeaderContent } from "@/credits/credits-tab-header";
import type { CreditsGetResponseOutput } from "@/credits/definition";
import creditsHistoryDefinition, {
  type CreditsHistoryGetResponseOutput,
} from "@/credits/history/definition";
import { LowCreditPackNudgeContext } from "@/credits/low-credit-pack-nudge-context";
import type { LowCreditPackNudgeData } from "@/credits/low-credit-pack-nudge-threshold";
import { RefundAppeals } from "@/payment/risk/appeal/customer";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";

import { SubscriptionFrame } from "../_components/frame";
import { HISTORY_PAGE_SIZE } from "./constants";

interface Props {
  locale: CountryLanguage;
  user: JwtPayloadType;
  packNudge: LowCreditPackNudgeData | null;
  hasLedger: boolean;
  initialCredits: CreditsGetResponseOutput | null;
  initialSubscription: SubscriptionGetResponseOutput | null;
  initialHistory: CreditsHistoryGetResponseOutput | null;
  platform: Platform;
}

const PATH_TO_TAB: Record<string, string> = {
  "subscription/create": "buy",
};

export function HistoryPageClient({
  locale,
  user,
  packNudge,
  hasLedger,
  initialCredits,
  initialSubscription,
  initialHistory,
  platform,
}: Props): JSX.Element {
  const logger = useLogger();
  const router = useRouter();
  const { t } = accountTranslation.scopedT(locale);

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

  if (!hasLedger) {
    return (
      <SubscriptionFrame
        locale={locale}
        active="history"
        title={t("history")}
        subtitle={t("historyNote")}
      >
        <CreditsTabHeaderContent
          activeTab="history"
          initialBalance={undefined}
          user={user}
          locale={locale}
          logger={logger}
          onTabChange={(tab) => router.push(`/${locale}/subscription/${tab}`)}
        />
        <P className="m-0 mt-10 text-base text-muted-foreground">{t("none")}</P>
      </SubscriptionFrame>
    );
  }

  return (
    <SubscriptionFrame
      locale={locale}
      active="history"
      title={t("history")}
      subtitle={t("historyNote")}
      subscription={initialSubscription}
    >
      {/* A refund is news: it stands before the list. */}
      <RefundAppeals user={user} locale={locale} platform={platform} />
      <InitialCreditBalanceContext.Provider value={initialCredits ?? undefined}>
        <LowCreditPackNudgeContext.Provider value={packNudge}>
          <EndpointsPage
            urlNavigation
            logger={logger}
            endpoint={creditsHistoryDefinition}
            user={user}
            locale={locale}
            platform={platform}
            endpointOptions={{
              read: {
                initialData: initialHistory ?? undefined,
                initialState: {
                  // An admin opens their own ledger; looking up others is one tap.
                  targetUserId:
                    !user.isPublic && user.roles.includes(UserRole.ADMIN)
                      ? user.id
                      : undefined,
                  grouped: true,
                  targetLeadId: undefined,
                  target: undefined,
                  packId: undefined,
                  typeFilter: undefined,
                  from: undefined,
                  to: undefined,
                  paginationInfo: { page: 1, limit: HISTORY_PAGE_SIZE },
                },
                queryOptions: { staleTime: 10_000 },
              },
            }}
            navigationOverride={navigationOverride}
          />
        </LowCreditPackNudgeContext.Provider>
      </InitialCreditBalanceContext.Provider>
      {initialSubscription?.hasSubscription && (
        <Div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-8">
          <Span className="text-base text-muted-foreground">
            {t("invoicesNote")}
          </Span>
          <ManageBillingButton
            locale={locale}
            user={user}
            logger={logger}
            subscription={initialSubscription}
          />
        </Div>
      )}
    </SubscriptionFrame>
  );
}
