"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Avatar, AvatarFallback } from "next-vibe/ui/components/avatar";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Bell } from "next-vibe/ui/components/icons/Bell";
import { User } from "next-vibe/ui/components/icons/User";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation as notificationsTranslation } from "@/notifications/i18n";
import {
  HIDE_WHEN_SIGNED_IN,
  SHOW_WHEN_SIGNED_IN,
} from "@/user/signed-in-classes";
import { LocalePicker } from "@/vibe/ui/locale-picker";

import { type SiteUserProfile, useSiteSession } from "../site-session";
import { AppEntryButton } from "./app-entry-button";
import { AuthButtons } from "./auth-buttons";
import { Notifications } from "./notifications";
import { UserMenu } from "./user-menu";

interface NavbarAccountProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  userProfile: SiteUserProfile | undefined;
  hasSubscription: boolean;
}

/**
 * Same look as the signed-in controls (Notifications, AppEntryButton,
 * UserMenu) while a static page's session is still loading. Only the app
 * link works yet; the menus need the account.
 */
function SignedInPlaceholder({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = notificationsTranslation.scopedT(locale);
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        aria-label={t("bell.label")}
        className="relative h-9 w-8 sm:w-9 p-0 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 rounded-lg group"
      >
        <Bell className="h-5 w-5 transition-colors duration-200 text-gray-600 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
      </Button>
      <AppEntryButton locale={locale} />
      <Button
        variant="ghost"
        className="relative h-8 w-8 p-0 sm:h-9 sm:w-9 rounded-full"
      >
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary text-primary-foreground">
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      </Button>
    </>
  );
}

/** Account controls of the site navbar for the resolved visitor. */
export function NavbarAccount({
  locale,
  user,
  userProfile,
  hasSubscription,
}: NavbarAccountProps): JSX.Element {
  const session = useSiteSession({ user, userProfile, totalModelCount: 0 });
  if (session.phase === "unknown") {
    // Static page before the session resolved: both variants, CSS shows the
    // one the head script's hint picked (no flash, no layout shift).
    return (
      <>
        <Div className={cn("contents", HIDE_WHEN_SIGNED_IN)}>
          <AuthButtons locale={locale} />
        </Div>
        <Div className={cn("contents", SHOW_WHEN_SIGNED_IN)}>
          <SignedInPlaceholder locale={locale} />
        </Div>
      </>
    );
  }
  if (session.user.isPublic) {
    return <AuthButtons locale={locale} />;
  }
  return (
    <>
      <Notifications locale={locale} user={session.user} />
      {/* Returning user: straight into the app, one click */}
      <AppEntryButton locale={locale} />
      <UserMenu
        user={session.user}
        userProfile={session.userProfile}
        locale={locale}
        hasSubscription={hasSubscription}
      />
    </>
  );
}

/** Locale picker that saves the choice for the resolved signed-in visitor. */
export function NavbarLocalePicker({
  locale,
  user,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
}): JSX.Element {
  const session = useSiteSession({
    user,
    userProfile: undefined,
    totalModelCount: 0,
  });
  return <LocalePicker locale={locale} user={session.user} />;
}
