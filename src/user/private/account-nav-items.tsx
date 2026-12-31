import { Key } from "next-vibe/ui/components/icons/Key";
import { Settings } from "next-vibe/ui/components/icons/Settings";
import { ShoppingCart } from "next-vibe/ui/components/icons/ShoppingCart";
import { Sparkles } from "next-vibe/ui/components/icons/Sparkles";
import { TrendingUp } from "next-vibe/ui/components/icons/TrendingUp";

import {
  itemsOnSite,
  type NavItemType,
} from "@/_pages/(unbottled)/story/_components/nav/nav-constants";

export const accountNavItems: NavItemType[] = itemsOnSite([
  {
    icon: <Sparkles className="h-4 w-4" />,
    title: "nav.unbottledHome",
    href: "/story",
  },
  {
    icon: <Settings className="h-4 w-4" />,
    title: "nav.profile",
    href: "/user/settings",
  },
  {
    icon: <ShoppingCart className="h-4 w-4" />,
    title: "nav.subscription",
    href: "/subscription/overview",
  },
  {
    icon: <TrendingUp className="h-4 w-4" />,
    title: "nav.referral",
    href: "/user/referral",
  },
  {
    icon: <Key className="h-4 w-4" />,
    title: "nav.apiKeys",
    href: "/user/api-keys",
  },
]);
