"use client";

import {
  useCreditSalesOn,
  useWebsiteOn,
} from "next-vibe/core/installation-modules/client-modules";
import { Coins } from "next-vibe/ui/components/icons/Coins";
import { useMemo } from "react";

import type { NavItemType } from "./nav-constants";

const limitsItem: NavItemType = {
  icon: <Coins className="h-4 w-4" />,
  title: "nav.limits",
  href: "/user/limits",
};

/** The menu without the pages this installation switched off. */
export function useOpenNavItems(items: NavItemType[]): NavItemType[] {
  const websiteOn = useWebsiteOn();
  const sellsCredits = useCreditSalesOn();
  return useMemo(() => {
    if (websiteOn && sellsCredits) {
      return items;
    }
    return items.flatMap((item): NavItemType[] => {
      if (item.children) {
        return websiteOn ? [item] : [];
      }
      if (!websiteOn && item.href.startsWith("/story")) {
        return [];
      }
      if (sellsCredits) {
        return [item];
      }
      if (item.title === "nav.subscription") {
        return [limitsItem];
      }
      return item.href.startsWith("/subscription") ||
        item.href === "/user/referral"
        ? []
        : [item];
    });
  }, [items, sellsCredits, websiteOn]);
}
