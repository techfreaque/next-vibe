"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { CircleUserRound } from "next-vibe/ui/components/icons/CircleUserRound";
import { Languages } from "next-vibe/ui/components/icons/Languages";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { type JSX, useId } from "react";

import { ThemeToggle } from "@/_pages/_components/theme-toggle";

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
  contextCaption,
  localeLabel,
  preferences,
  onAccount,
  onLocale,
}: {
  locale: CountryLanguage;
  contextCaption: string;
  localeLabel: string;
  preferences: readonly Preference[];
  onAccount: () => void;
  onLocale: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6 sm:px-8 sm:py-8">
      <H1 className="text-[22px] font-semibold tracking-tight lg:text-[28px]">
        {t("youDestination")}
      </H1>
      <Div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4 sm:p-5">
        <CircleUserRound
          className="size-11 shrink-0 rounded-full bg-primary/10 p-2.5 text-primary"
          aria-hidden="true"
        />
        <Div className="min-w-0 flex-1">
          <H2 className="border-0 p-0 text-base font-semibold">
            {t("account")}
          </H2>
          <P className="text-sm text-muted-foreground">{contextCaption}</P>
        </Div>
        <Button
          type="button"
          variant="outline"
          className="min-h-11 gap-2"
          onClick={onAccount}
        >
          {t("profileSettings")}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </Div>
      <Div className="divide-y rounded-xl border bg-card">
        <H2 className="px-4 py-3 text-sm font-semibold">{t("preferences")}</H2>
        {preferences.map((preference) => (
          <PreferenceSelect key={preference.label} {...preference} />
        ))}
        <Div className="flex items-center justify-between gap-2 px-4 py-2">
          <P className="text-sm font-medium">{t("theme")}</P>
          <ThemeToggle locale={locale} />
        </Div>
        <Div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
          <P className="text-sm font-medium">{t("language")}</P>
          <Button
            type="button"
            variant="ghost"
            className="min-h-11 max-w-full gap-2"
            onClick={onLocale}
          >
            <Languages className="size-4 shrink-0" aria-hidden="true" />
            {localeLabel}
          </Button>
        </Div>
      </Div>
    </Div>
  );
}
