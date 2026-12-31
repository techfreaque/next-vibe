"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { useCreditSalesOn } from "next-vibe/core/installation-modules/client-modules";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Avatar, AvatarFallback } from "next-vibe/ui/components/avatar";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { HelpCircle } from "next-vibe/ui/components/icons/HelpCircle";
import { LogOut } from "next-vibe/ui/components/icons/LogOut";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Settings } from "next-vibe/ui/components/icons/Settings";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { Tag } from "next-vibe/ui/components/icons/Tag";
import { User } from "next-vibe/ui/components/icons/User";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { JSX } from "react";

import { useLogout } from "@/user/private/logout/hooks";

import { scopedTranslation } from "../i18n";
import type { SiteUserProfile } from "../site-session";

interface UserMenuProps {
  user: JwtPayloadType;
  userProfile: SiteUserProfile | undefined;
  locale: CountryLanguage;
  hasSubscription: boolean;
}

export function UserMenu({
  user,
  userProfile,
  locale,
}: UserMenuProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const sellsCredits = useCreditSalesOn();
  const logger = useLogger();
  const logout = useLogout(logger, user);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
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
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        {userProfile && (
          <DropdownMenuLabel className="font-normal">
            <Div className="flex flex-col gap-1">
              <P className="text-sm font-medium leading-none">
                {userProfile.privateName || userProfile.email}
              </P>
              <P className="text-xs leading-none text-muted-foreground">
                {userProfile.email}
              </P>
            </Div>
          </DropdownMenuLabel>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href={`/${locale}/threads/private/new`}>
            <MessageSquare className="mr-2 h-4 w-4" />
            <Span>{t("nav.goToApp")}</Span>
          </Link>
        </DropdownMenuItem>
        {!user.isPublic && user.roles.includes(UserRole.ADMIN) && (
          <DropdownMenuItem asChild className="cursor-pointer">
            <Link href={`/${locale}/tools`}>
              <Shield className="mr-2 h-4 w-4" />
              <Span>{t("nav.admin")}</Span>
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link
            href={`/${locale}/${sellsCredits ? "subscription/overview" : "user/limits"}`}
          >
            <Tag className="mr-2 h-4 w-4" />
            <Span>{t(sellsCredits ? "nav.pricing" : "nav.limits")}</Span>
          </Link>
        </DropdownMenuItem>
        {!user.isPublic && (
          <DropdownMenuItem asChild className="cursor-pointer">
            <Link href={`/${locale}/user/settings`}>
              <Settings className="mr-2 h-4 w-4" />
              <Span>{t("nav.settings")}</Span>
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href={`/${locale}/help`}>
            <HelpCircle className="mr-2 h-4 w-4" />
            <Span>{t("nav.help")}</Span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={logout} className="cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          <Span>{t("nav.logout")}</Span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
