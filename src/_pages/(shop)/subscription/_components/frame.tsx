"use client";

/**
 * Shared frame of the credits pages: the four tabs on top, then the page
 * title. The widgets inside leave their own header out (PlansPageContext).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Nav } from "next-vibe/ui/components/nav";
import { H1, P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";
import { useEffect, useMemo } from "react";

import { SITE_CONTAINER } from "@/_pages/(unbottled)/story/constants";
import { scopedTranslation as accountTranslation } from "@/credits/account/i18n";
import type { PublicCapGetResponseOutput } from "@/credits/public-cap/definition";
import { rememberChat } from "@/subscription/chat-return";
import { PlansPageContext } from "@/subscription/create/plans-page-context";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";
import { InitialSubscriptionContext } from "@/subscription/initial-subscription-context";

import { scopedTranslation } from "../i18n";

type SubscriptionTab = "overview" | "buy" | "prices" | "history";

export function SubscriptionFrame({
  locale,
  active,
  title,
  subtitle,
  returnNotice = false,
  subscription = null,
  publicCap = null,
  usedLast30Days = null,
  children,
}: {
  locale: CountryLanguage;
  active: SubscriptionTab;
  /** Left out where the page brings its own headline. */
  title?: string;
  subtitle?: string;
  returnNotice?: boolean;
  /** The plan from the page loader. */
  subscription?: SubscriptionGetResponseOutput | null;
  /** Admins only: the free pool from the page loader. */
  publicCap?: PublicCapGetResponseOutput | null;
  /** Plans only: names the plan that fits. */
  usedLast30Days?: number | null;
  children: ReactNode;
}): JSX.Element {
  const logger = useLogger();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: accountT } = accountTranslation.scopedT(locale);
  // Where people came from, before a checkout takes them away.
  useEffect(() => {
    void rememberChat(logger);
  }, [logger]);
  const context = useMemo(
    () => ({ returnNotice, publicCap, usedLast30Days }),
    [returnNotice, publicCap, usedLast30Days],
  );

  const tabs: { id: SubscriptionTab; label: string }[] = [
    { id: "overview", label: t("subscription.tabs.overview") },
    { id: "buy", label: t("subscription.tabs.plans") },
    { id: "prices", label: accountT("prices") },
    { id: "history", label: t("subscription.tabs.history") },
  ];

  return (
    <InitialSubscriptionContext.Provider value={subscription}>
      <PlansPageContext.Provider value={context}>
        <Div
          data-testid="credits-page"
          className={cn(SITE_CONTAINER, "pb-16 md:pb-24")}
        >
          <Nav
            aria-label={accountT("tabs")}
            className="-mx-4 flex justify-between gap-2 overflow-x-auto px-4 sm:justify-start shadow-[inset_0_-1px_0_hsl(var(--border))] sm:mx-0 sm:gap-8 sm:px-0"
          >
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                href={`/${locale}/subscription/${tab.id}`}
                className={cn(
                  "flex h-12 shrink-0 items-center border-b-2 text-[15px] font-medium no-underline transition-colors sm:h-14 sm:text-base",
                  tab.id === active
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </Link>
            ))}
          </Nav>
          {title && (
            <Div className="pt-6 sm:pt-8 md:pt-14">
              <H1 className="m-0 text-3xl font-semibold tracking-tight text-balance md:text-5xl">
                {title}
              </H1>
              {subtitle && (
                <P className="m-0 mt-3 max-w-2xl text-base text-muted-foreground md:text-lg">
                  {subtitle}
                </P>
              )}
            </Div>
          )}
          {children}
        </Div>
      </PlansPageContext.Provider>
    </InitialSubscriptionContext.Provider>
  );
}
