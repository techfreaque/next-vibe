"use client";

import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { getCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";

/**
 * Which country the answers below are for. A country without an address of its
 * own shows the page of its language, so the chosen country can be another one
 * than the page speaks about.
 */
export function CountryLine({
  locale,
  ownRules,
  countries,
  className,
  named = false,
}: {
  locale: CountryLanguage;
  /** The country of the page has tax rules of its own. */
  ownRules: boolean;
  /** Every country that has. */
  countries: readonly string[];
  className?: string;
  /** A headline above already names the country. */
  named?: boolean;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const { country: chosen, locale: chosenIn } = useTranslation();
  const shown = getCountryFromLocale(locale);
  const country = chosenIn === locale ? chosen : shown;
  const name = (code: string): string => formatCountryDisplayName(code, locale);
  const list = t("duties.country.list", {
    countries: countries.map(name).join(", "),
  });
  const line = (): string => {
    if (country === "GLOBAL") {
      return `${t("duties.country.open")} ${list}`;
    }
    if (!ownRules) {
      return `${t("duties.country.general", { country: name(country) })} ${list}`;
    }
    return country === shown
      ? t("duties.country.own", { country: name(country) })
      : t("duties.country.other", {
          country: name(country),
          shown: name(shown),
        });
  };
  if (named && ownRules && country === shown) {
    return null;
  }
  return (
    <P
      className={cn(
        "mb-6 max-w-[46rem] text-lg leading-relaxed text-pretty",
        className,
      )}
    >
      {line()}
    </P>
  );
}
