"use client";

import { scopedTranslation } from "next-vibe/agent/media-studio/history/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

export function DeletedMediaPlaceholder({
  locale,
  unavailable,
}: {
  locale: CountryLanguage;
  unavailable?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="rounded-lg border border-border/50 bg-muted px-3 py-2 text-sm text-muted-foreground">
      <Span>{t(unavailable ? "delete.unavailable" : "delete.deleted")}</Span>
    </Div>
  );
}
