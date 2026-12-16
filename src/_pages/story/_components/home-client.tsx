"use client";

import type { ModelCountsByContentLevel } from "next-vibe/agent/models/all-models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Main } from "next-vibe/ui/components/main";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { getElementById } from "next-vibe/ui/lib/dom";
import { getCurrentUrl, silentReplaceState } from "next-vibe/ui/lib/location";
import type { JSX } from "react";
import { useEffect, useState } from "react";

import { SITE_FOOTER_ID } from "../constants";
import { type ActiveSide, type SideId, SplitHero } from "./split-hero";
import { UniverseContent } from "./universe-content";

interface HomeClientProps {
  locale: CountryLanguage;
  totalToolCount: number;
  totalModelCount: number;
  totalProviderCount: number;
  modelCountsByTier: ModelCountsByContentLevel;
  hasUser: boolean;
}

function isValidTab(value: string | null): value is SideId {
  return value === "unbottled" || value === "personal";
}

function scrollToUniverse(): void {
  getElementById("universe-content")?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

export function HomeClient({
  locale,
  totalToolCount,
  totalModelCount,
  totalProviderCount,
  modelCountsByTier,
  hasUser,
}: HomeClientProps): JSX.Element {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeSide, setActiveSide] = useState<ActiveSide>(
    isValidTab(tabParam) ? tabParam : null,
  );

  // The site footer stays hidden until a tab is picked. Hidden on the client
  // only: the server HTML keeps the footer (and its "Featured on" backlinks)
  // visible to crawlers and backlink checkers that do not run JS.
  useEffect(() => {
    const el = getElementById(SITE_FOOTER_ID);
    if (el) {
      el.style.display = activeSide === null ? "none" : "";
    }
    return (): void => {
      if (el) {
        el.style.display = "";
      }
    };
  }, [activeSide]);

  // Sync active side when the ?tab= param changes (adjust state during render)
  const [prevTabParam, setPrevTabParam] = useState(tabParam);
  if (tabParam !== prevTabParam) {
    setPrevTabParam(tabParam);
    if (isValidTab(tabParam)) {
      setActiveSide(tabParam);
    }
  }

  function handleSideChange(side: ActiveSide): void {
    setActiveSide(side);
    if (side !== null) {
      const url = new URL(getCurrentUrl());
      url.searchParams.set("tab", side);
      url.hash = "universe-content";
      silentReplaceState(url.toString());
      if (side === activeSide) {
        scrollToUniverse();
      }
    } else {
      const url = new URL(getCurrentUrl());
      url.searchParams.delete("tab");
      url.hash = "";
      silentReplaceState(url.toString());
    }
  }

  return (
    <Main className="flex flex-col w-full">
      <SplitHero
        locale={locale}
        activeSide={activeSide}
        totalModelCount={totalModelCount}
        onSideChange={handleSideChange}
      />
      <UniverseContent
        locale={locale}
        totalToolCount={totalToolCount}
        totalModelCount={totalModelCount}
        totalProviderCount={totalProviderCount}
        modelCountsByTier={modelCountsByTier}
        activeSide={activeSide}
        onSideChange={handleSideChange}
        onContentReady={scrollToUniverse}
        hasUser={hasUser}
      />
    </Main>
  );
}
