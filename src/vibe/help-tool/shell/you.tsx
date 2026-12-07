"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { CircleUserRound } from "next-vibe/ui/components/icons/CircleUserRound";
import { Languages } from "next-vibe/ui/components/icons/Languages";
import { LogOut } from "next-vibe/ui/components/icons/LogOut";
import { Moon } from "next-vibe/ui/components/icons/Moon";
import { Sun } from "next-vibe/ui/components/icons/Sun";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { useThemeToggle } from "next-vibe/ui/components/theme-provider";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { type JSX, useId } from "react";

import { useLogout } from "@/user/private/logout/hooks";
import { useUser } from "@/user/private/me/hooks";

import { scopedTranslation } from "./i18n";

interface Preference {
  label: string;
  value?: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}

function PreferenceSelect({
  label,
  value,
  options,
  onChange,
}: Preference): JSX.Element {
  const id = useId();
  return (
    <Div className="flex min-w-0 flex-wrap items-center justify-between gap-2 px-4 py-3">
      <Label htmlFor={id} className="text-sm font-medium">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="min-h-10 w-full sm:max-w-64">
          <SelectValue placeholder={label}>
            {options.find((option) => option.value === value)?.label}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );
}

export function ToolsYou({
  locale,
  user,
  logger,
  contextCaption,
  localeLabel,
  preferences,
  onAccount,
  onLocale,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  contextCaption: string;
  localeLabel: string;
  preferences: readonly Preference[];
  onAccount: () => void;
  onLocale: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { theme, onToggleTheme, isMounted } = useThemeToggle();
  const { user: profile } = useUser(user, logger);
  const handleLogout = useLogout(logger, user);
  const displayName =
    profile?.privateName?.trim() || profile?.publicName?.trim() || t("account");
  const email = profile?.email?.trim() || undefined;
  const isDark = isMounted && theme === "dark";

  return (
    <Div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6 sm:px-8 sm:py-8">
      <H1 className="text-[22px] font-semibold tracking-tight lg:text-[28px]">
        {t("youDestination")}
      </H1>
      <Div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <Div className="flex min-w-0 items-center gap-3">
          <CircleUserRound
            className="size-11 shrink-0 rounded-full bg-primary/10 p-2.5 text-primary"
            aria-hidden="true"
          />
          <Div className="min-w-0 flex-1 space-y-0.5">
            <H2 className="truncate border-0 p-0 text-base font-semibold">
              {displayName}
            </H2>
            {email && (
              <P className="truncate text-sm text-muted-foreground">{email}</P>
            )}
            <P className="text-xs text-muted-foreground">{contextCaption}</P>
          </Div>
        </Div>
        <Div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          <Button
            type="button"
            variant="outline"
            className="min-h-10 gap-2"
            onClick={onAccount}
          >
            {t("profileSettings")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </Div>
      </Div>
      <Div className="divide-y rounded-xl border bg-card">
        <H2 className="px-4 py-3 text-sm font-semibold">{t("preferences")}</H2>
        {preferences.map((preference) => (
          <PreferenceSelect key={preference.label} {...preference} />
        ))}
        <Div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <P className="text-sm font-medium">{t("theme")}</P>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleTheme}
            suppressHydrationWarning
            className="min-h-10 gap-2 px-3"
          >
            {isDark ? (
              <Moon className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Sun className="size-4 shrink-0" aria-hidden="true" />
            )}
            <Span suppressHydrationWarning>
              {isDark ? t("themeDark") : t("themeLight")}
            </Span>
          </Button>
        </Div>
        <Div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <P className="text-sm font-medium">{t("language")}</P>
          <Button
            type="button"
            variant="ghost"
            className="min-h-10 max-w-full gap-2"
            onClick={onLocale}
          >
            <Languages className="size-4 shrink-0" aria-hidden="true" />
            {localeLabel}
          </Button>
        </Div>
      </Div>
      {!user.isPublic && (
        <Div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
          <Div className="min-w-0">
            <P className="text-sm font-medium">{t("session")}</P>
            {email && (
              <P className="truncate text-xs text-muted-foreground">{email}</P>
            )}
          </Div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10 shrink-0 gap-2"
            onClick={handleLogout}
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            {t("signOut")}
          </Button>
        </Div>
      )}
    </Div>
  );
}
