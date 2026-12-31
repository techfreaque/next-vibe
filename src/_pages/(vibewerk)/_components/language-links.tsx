"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { Link } from "next-vibe/ui/components/link";
import { Nav } from "next-vibe/ui/components/nav";
import { usePathname } from "next-vibe/ui/hooks/use-navigation";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

/** The languages this site is written in, each under its own name. */
const LANGUAGES = [
  { locale: "de-DE", label: "Deutsch" },
  { locale: "en-GLOBAL", label: "English" },
] as const;

/** Switches the language and stays on the same page. */
export function LanguageLinks({
  locale,
  label,
}: {
  locale: CountryLanguage;
  label: string;
}): JSX.Element {
  const path = usePathname().split("/").slice(2).join("/");
  const shown = getLanguageFromLocale(locale) === "de" ? "de-DE" : "en-GLOBAL";
  return (
    <Nav aria-label={label} className="flex gap-x-5">
      {LANGUAGES.map((language) => (
        <Link
          key={language.locale}
          href={`/${language.locale}${path ? `/${path}` : ""}`}
          ariaCurrent={language.locale === shown ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline",
            language.locale === shown
              ? "text-foreground"
              : "text-muted-foreground",
          )}
        >
          {language.label}
        </Link>
      ))}
    </Nav>
  );
}
