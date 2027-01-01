"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "./i18n";

export interface ToolsScopeCaptionProps {
  locale: CountryLanguage;
  scope: string;
  className?: string;
}

/** Says for which company or account a search looks. */
export function ToolsScopeCaption({
  locale,
  scope,
  className,
}: ToolsScopeCaptionProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Section
      ariaLabel={t("scope.label")}
      className={cn(
        "min-w-0 text-[11px] leading-4 text-muted-foreground sm:text-xs",
        className,
      )}
    >
      <Span className="min-w-0 break-words font-medium text-foreground">
        {scope}
      </Span>
    </Section>
  );
}
