"use client";

import { useTranslation } from "next-vibe/core/i18n/core/client";
import { preloadClientLanguage } from "next-vibe/core/i18n/core/client-language-switch";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Globe } from "next-vibe/ui/components/icons/Globe";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import type { JSX } from "react";
import { useState } from "react";

import { STORY_DEMO_VISITOR } from "@/_pages/_components/samples/demo-visitor";
import { useLocaleChoice } from "@/vibe/ui/locale-picker/use-locale-choice";

import { scopedTranslation } from "../i18n";

/** The languages this site is written in, each under its own name. */
const LANGUAGES = [
  { code: "de", name: "Deutsch" },
  { code: "en", name: "English" },
] as const;

/** Switches the language and stays on the same page. */
export function LanguageMenu({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { country } = useTranslation();
  const { choose } = useLocaleChoice(locale, STORY_DEMO_VISITOR);
  const [open, setOpen] = useState(false);
  const current = getLanguageFromLocale(locale);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          aria-label={t("nav.language")}
          className="h-11 gap-1.5 px-2.5 text-sm font-medium uppercase sm:px-3"
        >
          <Globe className="size-[1.15rem]" />
          {current}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-40 flex-col gap-1 p-1.5">
        {LANGUAGES.map(({ code, name }) => (
          <Button
            key={code}
            variant="ghost"
            aria-current={code === current ? "true" : undefined}
            onMouseEnter={() => preloadClientLanguage(code)}
            onClick={() => {
              setOpen(false);
              choose(code, country);
            }}
            className="h-11 justify-start px-3 text-base font-medium aria-[current=true]:bg-muted"
          >
            {name}
          </Button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
