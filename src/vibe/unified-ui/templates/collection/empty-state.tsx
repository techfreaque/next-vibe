"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FolderOpen } from "next-vibe/ui/components/icons/FolderOpen";
import { Search } from "next-vibe/ui/components/icons/Search";
import { H2, P } from "next-vibe/ui/components/typography";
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
  clearFilters?: () => void;
  /** One view only is shown, maybe searched: name it and offer all views. */
  inView?: { search: string; view: string; showAll: () => void };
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
  const fresh = !empty?.filtered;
  const inView = fresh ? undefined : empty?.inView;
  const searched = inView?.search !== "";
  const title = fresh
    ? (empty?.title ?? t("nothingYet"))
    : inView
      ? searched
        ? t("noRecordsInView", { search: inView.search, view: inView.view })
        : t("nothingInView", { view: inView.view })
      : t("noRecords");
  const hint = fresh
    ? (empty?.hint ?? (empty?.action ? undefined : t("nothingYetReadOnly")))
    : t(
        inView
          ? searched
            ? "noRecordsInViewHint"
            : "nothingInViewHint"
          : "noRecordsHint",
      );
  const Icon = fresh ? FolderOpen : Search;
  return (
    <Div
      className="flex min-h-64 flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-card px-6 py-12 text-center"
      data-resource-empty={fresh ? "fresh" : "filtered"}
    >
      <Div className="mb-1 rounded-full bg-muted p-3 text-muted-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </Div>
      <H2 className="text-base font-semibold">{title}</H2>
      {hint && <P className="max-w-sm text-sm text-muted-foreground">{hint}</P>}
      {(inView || (!fresh && empty?.clearFilters)) && (
        <Button
          type="button"
          variant="outline"
          className="mt-2"
          onClick={inView?.showAll ?? empty?.clearFilters}
        >
          {t(
            inView
              ? searched
                ? "searchAllViews"
                : "showAllViews"
              : "clearAll",
          )}
        </Button>
      )}
      {fresh && empty?.action && (
        <Div className="mt-3 flex flex-row flex-wrap justify-center gap-2">
          {empty?.action}
        </Div>
      )}
    </Div>
  );
}
