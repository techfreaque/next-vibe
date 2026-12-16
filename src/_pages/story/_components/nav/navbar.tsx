import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { StandardUserType } from "next-vibe/identity/user/types";
import { Div } from "next-vibe/ui/components/div";
import { Nav } from "next-vibe/ui/components/nav";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { LocalePicker } from "../../../_components/locale-picker";
import { Logo } from "../../../_components/logo";
import { ThemeToggle } from "../../../_components/theme-toggle";
import { SITE_CONTAINER } from "../../constants";
import { AppEntryButton } from "./app-entry-button";
import { AuthButtons } from "./auth-buttons";
import { MobileMenuClient } from "./mobile-menu-client";
import type { NavItemType } from "./nav-constants";
import { Notifications } from "./notifications";
import { OverflowNav } from "./overflow-nav";
import { UserMenu } from "./user-menu";

interface NavbarProps {
  user: JwtPayloadType;
  userProfile: StandardUserType | undefined;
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
              : "max-[340px]:[&_a>span]:hidden",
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

          <LocalePicker locale={locale} user={user} />

          {/* Auth buttons display logic */}
          {!hideUserMenu && (
            <>
              {!user.isPublic ? (
                <>
                  <Notifications locale={locale} user={user} />
                  {/* Returning user: straight into the app, one click */}
                  <AppEntryButton locale={locale} />
                  <UserMenu
                    user={user}
                    userProfile={userProfile}
                    locale={locale}
                    hasSubscription={hasSubscription}
                  />
                </>
              ) : (
                <AuthButtons locale={locale} />
              )}
            </>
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
