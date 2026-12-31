"use client";

/** What every model and feature costs in credits, with tabs per type. */

import { useProviderAvailability } from "next-vibe/agent/availability/env-availability-store";
import { scopedTranslation as modelsTranslation } from "next-vibe/agent/models/public-catalog/i18n";
import { ModelCatalog } from "next-vibe/agent/models/public-catalog/model-catalog";
import {
  CATALOG_TYPE_ORDER,
  type CatalogEntry,
  type CatalogType,
  listAllCatalogEntries,
} from "next-vibe/agent/models/public-catalog/model-catalog-entries";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useState } from "react";

import { scopedTranslation as subscriptionT } from "@/_pages/(shop)/subscription/i18n";
import { formatCreditColumn } from "@/products/credit-money";
import { FEATURE_COSTS } from "@/products/repository-client";

import { scopedTranslation } from "./account/i18n";

const FEATURES = [
  ["braveSearchLabel", FEATURE_COSTS.BRAVE_SEARCH],
  ["mojeekSearchLabel", FEATURE_COSTS.MOJEEK_SEARCH],
  ["yepSearchLabel", FEATURE_COSTS.YEP_SEARCH],
  ["kagiSearchLabel", FEATURE_COSTS.KAGI_SEARCH],
  ["fetchUrlLabel", FEATURE_COSTS.FETCH_URL_CONTENT],
] as const;

/** The list someone has open: a model type, or the features. */
export type PriceList = CatalogType | "extra";

/** What the figures of the open list are. */
export function PriceNote({
  locale,
  list,
  className,
}: {
  locale: CountryLanguage;
  list: PriceList;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <P className={cn("m-0 text-muted-foreground", className)}>
      {t(`pricesNote.${list}`)}
    </P>
  );
}

export function PriceCatalog({
  locale,
  search = false,
  onShow,
}: {
  locale: CountryLanguage;
  /** Shows a search field over the list. */
  search?: boolean;
  onShow?: (list: PriceList) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tModels } = modelsTranslation.scopedT(locale);
  const { t: tSub } = subscriptionT.scopedT(locale);
  const availability = useProviderAvailability();
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();

  // The same models for everyone: this list is the public price list.
  const allEntries = listAllCatalogEntries({ isAdmin: false, availability });
  const entriesByType: Partial<Record<CatalogType, CatalogEntry[]>> = {};
  for (const type of CATALOG_TYPE_ORDER) {
    const entries = (allEntries[type] ?? []).filter(
      (entry) =>
        !wanted ||
        entry.name.toLowerCase().includes(wanted) ||
        entry.labName.toLowerCase().includes(wanted),
    );
    if (entries.length > 0) {
      entriesByType[type] = entries;
    }
  }

  return (
    <Div>
      {search && (
        <Input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("search")}
          aria-label={t("search")}
          className="mb-4 h-12 max-w-md text-base"
        />
      )}
      <ModelCatalog
        locale={locale}
        entriesByType={entriesByType}
        linkModels
        flush={search}
        showAll={wanted !== ""}
        plain
        onShow={onShow}
        emptyText={t("noMatch")}
        extraTab={{
          label: tSub("subscription.overview.costs.features.title"),
          content: (
            <Div className={search ? "py-6" : "p-5 sm:p-6"}>
              <P className="m-0 mb-2 text-right text-[15px] font-medium">
                {tModels("catalog.unit.feature")}
              </P>
              <Div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                {FEATURES.map(([label, value]) => (
                  <Div
                    key={label}
                    className="flex items-center justify-between gap-4 border-b border-border/60 py-3 text-base"
                  >
                    <Span className="min-w-0 font-medium">
                      {tSub(`subscription.overview.costs.features.${label}`)}
                    </Span>
                    <Span className="shrink-0 font-semibold tabular-nums">
                      {formatCreditColumn(value, locale)}
                    </Span>
                  </Div>
                ))}
              </Div>
            </Div>
          ),
        }}
      />
    </Div>
  );
}
