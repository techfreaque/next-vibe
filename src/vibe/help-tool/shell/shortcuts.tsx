"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { History } from "next-vibe/ui/components/icons/History";
import { Pin } from "next-vibe/ui/components/icons/Pin";
import { Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { H2 } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, useState } from "react";

import { type LibraryCatalogEntry, libraryPageHref } from "../library/schema";
import { scopedTranslation } from "./i18n";
import { shortcutTitles } from "./shortcut-model";

interface ToolsShortcutsProps {
  locale: CountryLanguage;
  pinned: readonly LibraryCatalogEntry[];
  recent: readonly LibraryCatalogEntry[];
  onOpen: (entry: LibraryCatalogEntry) => void;
  onVisitPage: (entry: LibraryCatalogEntry) => void;
}

const MAX_PREVIEW = 4;

function Shortcut({
  entry,
  title,
  locale,
  onOpen,
  onVisitPage,
}: Pick<ToolsShortcutsProps, "locale" | "onOpen" | "onVisitPage"> & {
  entry: LibraryCatalogEntry;
  title: string;
}): JSX.Element {
  const href = libraryPageHref(entry, locale);
  const className =
    "h-auto min-h-11 max-w-full shrink-0 whitespace-normal break-words text-start font-normal";
  return href ? (
    <Button asChild size="sm" variant="outline" className={className}>
      <Link href={href} onClick={() => onVisitPage(entry)}>
        {title}
      </Link>
    </Button>
  ) : (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className={className}
      onClick={() => onOpen(entry)}
    >
      {title}
    </Button>
  );
}

export function ToolsShortcuts({
  locale,
  pinned,
  recent,
  onOpen,
  onVisitPage,
}: ToolsShortcutsProps): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const [expanded, setExpanded] = useState(false);
  const pinnedPreview = expanded ? pinned : pinned.slice(0, MAX_PREVIEW);
  const pinnedRoutes = new Set(pinnedPreview.map(({ route }) => route));
  const recentPreview = recent
    .filter(({ route }) => !pinnedRoutes.has(route))
    .slice(0, MAX_PREVIEW);
  const titles = shortcutTitles([...pinned, ...recent]);
  const shortcutRow = "flex min-w-0 flex-wrap gap-1.5 px-1 pb-1.5 pt-1";
  if (!pinned.length && !recentPreview.length) {
    return null;
  }
  return (
    <Div className="grid min-w-0 gap-2 rounded-xl border bg-card p-2.5 lg:grid-cols-2">
      {pinned.length > 0 && (
        <Section
          ariaLabel={t("pinned")}
          className={cn("min-w-0", expanded && "lg:col-span-2")}
        >
          <Div className="flex min-h-11 flex-wrap items-center justify-between gap-x-1 px-1">
            <H2 className="flex min-w-0 items-center gap-2 border-0 pb-0 text-sm font-semibold">
              <Pin
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              {t("pinned")}
            </H2>
            {pinned.length > MAX_PREVIEW && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-expanded={expanded}
                className="h-auto min-h-11 max-w-full whitespace-normal px-2 text-start font-normal text-muted-foreground"
                onClick={() => setExpanded(!expanded)}
              >
                {t(expanded ? "fewerPins" : "allPins")}
              </Button>
            )}
          </Div>
          <Div className={shortcutRow}>
            {pinnedPreview.map((entry) => (
              <Shortcut
                key={entry.route}
                entry={entry}
                title={titles.get(entry.route) ?? entry.title}
                locale={locale}
                onOpen={onOpen}
                onVisitPage={onVisitPage}
              />
            ))}
          </Div>
        </Section>
      )}
      {recentPreview.length > 0 && (
        <Section ariaLabel={t("recent")} className="min-w-0">
          <H2 className="flex min-h-11 items-center gap-2 border-0 px-1 pb-0 text-sm font-semibold">
            <History
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            {t("recent")}
          </H2>
          <Div className={shortcutRow}>
            {recentPreview.map((entry) => (
              <Shortcut
                key={entry.route}
                entry={entry}
                title={titles.get(entry.route) ?? entry.title}
                locale={locale}
                onOpen={onOpen}
                onVisitPage={onVisitPage}
              />
            ))}
          </Div>
        </Section>
      )}
    </Div>
  );
}
