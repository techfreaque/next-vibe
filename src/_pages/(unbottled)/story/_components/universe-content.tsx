"use client";
import type { ModelCountsByContentLevel } from "next-vibe/agent/models/all-models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { lazy, Suspense, useEffect } from "react";

import { configScopedTranslation } from "@/env/i18n";

import { SITE_CONTAINER } from "../constants";
import { scopedTranslation } from "./i18n";
import type { ActiveSide, SideId } from "./split-hero";

const TabPersonal = lazy(async () => ({
  default: (await import("./tab-personal")).TabPersonal,
}));
const TabUnbottled = lazy(async () => ({
  default: (await import("./tab-unbottled")).TabUnbottled,
}));

interface UniverseContentProps {
  locale: CountryLanguage;
  totalToolCount: number;
  totalModelCount: number;
  totalProviderCount: number;
  modelCountsByTier: ModelCountsByContentLevel;
  activeSide: ActiveSide;
  onSideChange: (side: SideId) => void;
  onContentReady: () => void;
  hasUser: boolean;
}

interface TabConfig {
  id: SideId;
  label: string;
  sublabel: string;
  dot: string;
  inactiveDot: string;
  inactiveLabel: string;
  activeBar: string;
  activeBg: string;
  activeLabel: string;
  activeBadgeBg: string;
  activeBadgeBorder: string;
  activeBadgeText: string;
  inactiveBadgeBg: string;
  inactiveBadgeBorder: string;
  inactiveBadgeText: string;
}

function TabPill({
  tab,
  active,
  onClick,
}: {
  tab: TabConfig;
  active: boolean;
  onClick: () => void;
}): JSX.Element {
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "relative flex-none sm:flex-1 min-w-[100px] h-auto rounded-none px-4 py-2.5 border-0 transition-all duration-200 cursor-pointer flex-row items-center justify-center gap-2 whitespace-nowrap",
        active
          ? cn(tab.activeBg, "font-semibold")
          : "bg-transparent hover:bg-muted/40 dark:hover:bg-muted/10",
      )}
    >
      <Div
        className={cn(
          "absolute bottom-0 left-0 right-0 h-0.5 transition-all duration-200",
          active ? tab.activeBar : "opacity-0",
        )}
      />
      <Span
        className={cn(
          "w-2 h-2 rounded-full shrink-0 transition-colors duration-200",
          active ? tab.dot : tab.inactiveDot,
        )}
      />
      <Span
        className={cn(
          "text-sm font-medium tracking-tight transition-colors duration-200",
          active ? tab.activeLabel : tab.inactiveLabel,
        )}
      >
        {tab.label}
      </Span>
      <Span
        className={cn(
          "text-xs font-medium px-1.5 py-0.5 rounded-full border transition-all duration-200 hidden sm:inline-flex",
          active
            ? cn(tab.activeBadgeBg, tab.activeBadgeBorder, tab.activeBadgeText)
            : cn(
                tab.inactiveBadgeBg,
                tab.inactiveBadgeBorder,
                tab.inactiveBadgeText,
              ),
        )}
      >
        {tab.sublabel}
      </Span>
    </Button>
  );
}

function ScrollOnContentReady({ onReady }: { onReady: () => void }): null {
  useEffect(onReady, [onReady]);
  return null;
}

export function UniverseContent({
  locale,
  totalToolCount,
  totalModelCount,
  totalProviderCount,
  modelCountsByTier,
  activeSide,
  onSideChange,
  onContentReady,
  hasUser,
}: UniverseContentProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const tabs: TabConfig[] = [
    {
      id: "unbottled",
      label: t("home.splitHero.tab.unbottled", { appName }),
      sublabel: t("home.splitHero.tab.unbottledSub"),
      dot: "bg-violet-500 dark:bg-violet-400",
      inactiveDot: "bg-muted-foreground/30",
      inactiveLabel: "text-muted-foreground",
      activeBar: "bg-linear-to-r from-violet-500 to-fuchsia-500",
      activeBg: "bg-violet-50/60 dark:bg-violet-950/30",
      activeLabel: "text-violet-800 dark:text-violet-200",
      activeBadgeBg: "bg-violet-100 dark:bg-violet-500/20",
      activeBadgeBorder: "border-violet-400 dark:border-violet-500/40",
      activeBadgeText: "text-violet-700 dark:text-violet-300",
      inactiveBadgeBg: "bg-muted/50",
      inactiveBadgeBorder: "border-border/50",
      inactiveBadgeText: "text-muted-foreground",
    },
    {
      id: "personal",
      label: t("home.splitHero.tab.personal"),
      sublabel: t("home.splitHero.tab.personalSub"),
      dot: "bg-emerald-500 dark:bg-emerald-400",
      inactiveDot: "bg-muted-foreground/30",
      inactiveLabel: "text-muted-foreground",
      activeBar: "bg-linear-to-r from-emerald-500 to-teal-500",
      activeBg: "bg-emerald-50/60 dark:bg-emerald-950/30",
      activeLabel: "text-emerald-800 dark:text-emerald-200",
      activeBadgeBg: "bg-emerald-100 dark:bg-emerald-500/20",
      activeBadgeBorder: "border-emerald-400 dark:border-emerald-500/40",
      activeBadgeText: "text-emerald-700 dark:text-emerald-300",
      inactiveBadgeBg: "bg-muted/50",
      inactiveBadgeBorder: "border-border/50",
      inactiveBadgeText: "text-muted-foreground",
    },
  ];

  return (
    <Div id="universe-content" className="relative">
      {activeSide !== null && (
        <Div className="sticky top-(--story-navbar-height) z-40 bg-background border-b border-border/40">
          <Div
            className={cn(
              SITE_CONTAINER,
              "flex overflow-x-auto scrollbar-none",
            )}
          >
            {tabs.map((tab) => (
              <TabPill
                key={tab.id}
                tab={tab}
                active={activeSide === tab.id}
                onClick={() => onSideChange(tab.id)}
              />
            ))}
          </Div>
        </Div>
      )}

      <Suspense fallback={null}>
        {activeSide === "unbottled" && (
          <TabUnbottled
            locale={locale}
            totalToolCount={totalToolCount}
            totalModelCount={totalModelCount}
            totalProviderCount={totalProviderCount}
            modelCountsByTier={modelCountsByTier}
            hasUser={hasUser}
          />
        )}
        {activeSide === "personal" && (
          <TabPersonal
            locale={locale}
            totalToolCount={totalToolCount}
            hasUser={hasUser}
          />
        )}
        {activeSide !== null && (
          <ScrollOnContentReady key={activeSide} onReady={onContentReady} />
        )}
      </Suspense>
    </Div>
  );
}
