"use client";

import { useProviderAvailability } from "next-vibe/agent/availability/env-availability-store";
import { scopedTranslation as changelogTranslation } from "next-vibe/agent/models/public-catalog/changelog/i18n";
import { scopedTranslation } from "next-vibe/agent/models/public-catalog/i18n";
import { ModelCatalog } from "next-vibe/agent/models/public-catalog/model-catalog";
import {
  CATALOG_TYPE_ORDER,
  type CatalogEntry,
  type CatalogType,
  listAllCatalogEntries,
} from "next-vibe/agent/models/public-catalog/model-catalog-entries";
import { MODEL_CHANGELOG_PATH } from "next-vibe/agent/models/public-catalog/model-changelog-paths";
import { Div } from "next-vibe/ui/components/div";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import type { JSX, ReactNode } from "react";
import { useMemo, useState } from "react";

import { configScopedTranslation } from "@/env/i18n";

import {
  CardLink,
  CONTAINER,
  Cta,
  CtaBand,
  PageHero,
} from "../story/_shared/marketing";
import type { ModelsIndexPageData } from "./page";

const SEARCH_INPUT_ID = "models-search";

function matchesQuery(entry: CatalogEntry, query: string): boolean {
  if (query.length === 0) {
    return true;
  }
  const haystack =
    `${entry.name} ${entry.labName} ${entry.modelId}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .every((word) => haystack.includes(word));
}

export function ModelsIndexClient({
  locale,
  chatModelCount,
  mediaModelCounts,
  researchLinks,
  directorySection,
}: Pick<
  ModelsIndexPageData,
  "locale" | "chatModelCount" | "mediaModelCounts"
> & {
  researchLinks: ReactNode;
  /** Server-rendered link list of every model page, below the catalog. */
  directorySection: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const { t: changelogT } = changelogTranslation.scopedT(locale);
  const [query, setQuery] = useState("");

  // Only models whose provider API key is configured on this instance.
  const availability = useProviderAvailability();
  const allEntries = useMemo(
    () => listAllCatalogEntries({ availability }),
    [availability],
  );
  const entriesByType = useMemo(() => {
    const trimmed = query.trim();
    const result: Partial<Record<CatalogType, CatalogEntry[]>> = {};
    for (const type of CATALOG_TYPE_ORDER) {
      const entries = (allEntries[type] ?? []).filter((entry) =>
        matchesQuery(entry, trimmed),
      );
      if (entries.length > 0 || trimmed.length === 0) {
        result[type] = entries;
      }
    }
    return result;
  }, [allEntries, query]);

  return (
    <Div>
      <PageHero
        eyebrow={t("index.eyebrow", {
          chat: chatModelCount,
          ...mediaModelCounts,
        })}
        title={t("index.title", { appName: configT("appName") })}
        subtitle={t("index.subtitle")}
      >
        <Div className="mt-8 max-w-xl">
          <Label htmlFor={SEARCH_INPUT_ID} className="sr-only">
            {t("index.searchLabel")}
          </Label>
          <Div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id={SEARCH_INPUT_ID}
              type="text"
              value={query}
              onChangeText={setQuery}
              placeholder={t("index.searchPlaceholder")}
              aria-label={t("index.searchLabel")}
              autoComplete="off"
              className="h-12 bg-card pl-10 text-base"
            />
          </Div>
          <Div className="mt-3 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
            <CardLink
              href={`/${locale}${MODEL_CHANGELOG_PATH}`}
              label={changelogT("index.link")}
            />
            <Span>{changelogT("index.hint")}</Span>
          </Div>
        </Div>
      </PageHero>

      <Div className={`${CONTAINER} py-12 md:py-16`}>
        <Div className="mb-4 flex flex-wrap gap-x-6">{researchLinks}</Div>
        <ModelCatalog
          locale={locale}
          entriesByType={entriesByType}
          linkModels
          flush
          emptyText={t("index.noResults", { query: query.trim() })}
        />
      </Div>

      {directorySection}

      <CtaBand
        title={t("index.ctaTitle")}
        subtitle={t("index.ctaSubtitle")}
        actions={
          <Cta
            href={`/${locale}/threads/private/new`}
            label={t("index.ctaButton")}
          />
        }
      />
    </Div>
  );
}
