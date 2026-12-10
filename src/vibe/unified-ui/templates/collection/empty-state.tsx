"use client";

import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { scopedTranslation } from "../control-panel/i18n";

export interface ResourceEmptyView {
  /** A search or filter is active: nothing matches it. */
  filtered: boolean;
  /** Nothing exists yet: the definition's own words ("No invoices yet"). */
  title?: string;
  hint?: string;
  /** The create action, shown under the text when nothing exists yet. */
  action?: ReactNode;
}

/** "Nothing yet" with the create action, or "nothing matches" when filtered. */
export function EmptyState({
  locale,
  empty,
}: {
  locale: CountryLanguage;
  empty?: ResourceEmptyView;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const fresh = empty !== undefined && !empty.filtered;
  const title = fresh ? (empty.title ?? t("nothingYet")) : t("noRecords");
  const hint = fresh
    ? (empty.hint ?? (empty.action ? undefined : t("nothingYetReadOnly")))
    : t("noRecordsHint");
  return (
    <Div
      className="flex min-h-64 flex-col items-center justify-center gap-1 px-6 py-16 text-center"
      data-resource-empty={fresh ? "fresh" : "filtered"}
    >
      <P className="text-base font-medium">{title}</P>
      {hint && <P className="max-w-sm text-sm text-muted-foreground">{hint}</P>}
      {fresh && empty.action && (
        <Div className="mt-3 flex flex-row flex-wrap justify-center gap-2">
          {empty.action}
        </Div>
      )}
    </Div>
  );
}
