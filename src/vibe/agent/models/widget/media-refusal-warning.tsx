import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { formatCreditPrice } from "@/products/credit-money";

import { scopedTranslation } from "../i18n";
import { type MediaRefusalQuote } from "../pricing/media-refusal";

export function MediaRefusalWarning({
  quote,
  locale,
  className,
  isAdmin = false,
}: {
  quote?: MediaRefusalQuote;
  /** Only an admin learns which provider bills the refusal. */
  isAdmin?: boolean;
  locale: CountryLanguage;
  className?: string;
}): JSX.Element | null {
  if (!quote) {
    return null;
  }
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Span
      className={cn(
        "block whitespace-normal text-xs text-amber-700 dark:text-amber-300",
        className,
      )}
    >
      {isAdmin
        ? t("mediaRefusal.warning", {
            provider: quote.provider,
            credits: formatCreditPrice(quote.credits, locale),
          })
        : t("mediaRefusal.warningNoProvider", {
            credits: formatCreditPrice(quote.credits, locale),
          })}
    </Span>
  );
}
