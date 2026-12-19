import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Div } from "next-vibe/ui/components/div";
import { Nav } from "next-vibe/ui/components/nav";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { Logo } from "../../../_components/logo";
import { ThemeToggle } from "../../../_components/theme-toggle";
import { SITE_CONTAINER } from "../../constants";
import type { SiteUserProfile } from "../site-session";
import { MobileMenuClient } from "./mobile-menu-client";
import type { NavItemType } from "./nav-constants";
import { NavbarAccount, NavbarLocalePicker } from "./navbar-account";
import { OverflowNav } from "./overflow-nav";

interface NavbarProps {
  user: JwtPayloadType;
  userProfile: SiteUserProfile | undefined;
  locale: CountryLanguage;
  hasSubscription: boolean;
  navigationItems: NavItemType[];
  totalModelCount: number;
  hideUserMenu?: boolean;
}

export function Navbar({
  user,
  userProfile,
  locale,
  hasSubscription,
  navigationItems,
  totalModelCount,
  hideUserMenu = false,
}: NavbarProps): JSX.Element {
  const isLoggedIn = !hideUserMenu && !user.isPublic;

  return (
    <Div className="sticky top-0 z-50 h-(--story-navbar-height) w-full border-b border-border/60 bg-background/80 backdrop-blur-lg supports-[backdrop-filter]:bg-background/70">
      <Div
        className={cn(
          SITE_CONTAINER,
          "flex h-16 items-center justify-between gap-2",
        )}
      >
        {/* Logo */}
        <Div
          className={cn(
            "flex items-center gap-2 shrink-0",
            isLoggedIn
              ? "max-[360px]:[&_a>span]:hidden"
              : // A static page's signed-in visitor gets the wider rule from
                // the head script's hint (<html data-signed-in>).
                "max-[340px]:[&_a>span]:hidden [:root[data-signed-in]_&]:max-[360px]:[&_a>span]:hidden",
          )}
        >
          <Logo locale={locale} pathName="/story" />
        </Div>

        {/* Desktop Navigation - overflow-aware, hidden on mobile */}
        <Nav className="hidden md:flex flex-1 min-w-0 mx-4">
          <OverflowNav
            navigationItems={navigationItems}
            locale={locale}
            totalModelCount={totalModelCount}
          />
        </Nav>

        {/* Right side controls */}
        <Div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Theme toggle only visible on desktop */}
          <Div className="hidden md:block">
            <ThemeToggle locale={locale} />
          </Div>

          <NavbarLocalePicker locale={locale} user={user} />

          {/* Auth buttons display logic */}
          {!hideUserMenu && (
            <NavbarAccount
              locale={locale}
              user={user}
              userProfile={userProfile}
              hasSubscription={hasSubscription}
            />
          )}

          {/* Mobile hamburger menu */}
          <MobileMenuClient
            locale={locale}
            navigationItems={navigationItems}
            isPublic={user.isPublic}
          />
        </Div>
      </Div>
    </Div>
  );
}
