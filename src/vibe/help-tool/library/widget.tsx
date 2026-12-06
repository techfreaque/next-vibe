"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Input } from "next-vibe/ui/components/input";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { getElementById } from "next-vibe/ui/lib/dom";
import { type JSX, type ReactNode, useEffect, useId, useState } from "react";

import type { UiJobId } from "../../core/definition/endpoints-meta";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { cn } from "../../unified-ui/_shared/cn";
import { Icon } from "../../unified-ui/widgets/form-fields/icon-field/icon-component";
import { catalogJobs, directoryShortcuts, groupDirectoryTools } from "../jobs";
import { textRank } from "../palette/model";
import { scopedTranslation } from "./i18n";
import {
  type LibraryCatalog,
  type LibraryCatalogEntry,
  libraryPageHref,
} from "./schema";

export interface ToolsLibraryProps {
  catalog: LibraryCatalog;
  locale: CountryLanguage;
  job?: UiJobId;
  view?: string;
  homeShortcuts?: ReactNode;
  onSelectJob: (job: UiJobId) => void;
  onOpenTool: (route: string, args?: Record<string, string>) => void;
}

type OpenEntry = (entry: LibraryCatalogEntry) => void;

function ToolRow({
  entry,
  open,
  locale,
  context,
  current,
}: {
  entry: LibraryCatalogEntry;
  open: OpenEntry;
  locale: CountryLanguage;
  context?: string;
  current?: boolean;
}): JSX.Element {
  const href = libraryPageHref(entry, locale);
  const { title } = entry;
  const className = cn(
    "h-auto min-h-11 w-full min-w-0 justify-start gap-3 whitespace-normal px-3 py-2 text-start",
    current && "bg-accent text-accent-foreground",
  );
  const content = (
    <>
      <Span className="min-w-0 flex-1 space-y-0.5">
        <Span className="block break-words">{title}</Span>
        {context && context !== title && (
          <Span className="block break-words text-xs font-normal text-muted-foreground">
            {context}
          </Span>
        )}
      </Span>
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </>
  );
  const ariaCurrent = current ? "true" : undefined;
  if (href) {
    return (
      <Button
        asChild
        variant="ghost"
        aria-current={ariaCurrent}
        data-testid={`directory-tool-${entry.route}`}
        className={className}
      >
        <Link href={href}>{content}</Link>
      </Button>
    );
  }
  return (
    <Button
      type="button"
      variant="ghost"
      aria-current={ariaCurrent}
      data-testid={`directory-tool-${entry.route}`}
      className={className}
      onClick={() => open(entry)}
    >
      {content}
    </Button>
  );
}

function ToolSection({
  label,
  entries,
  locale,
  open,
  filtering,
}: {
  label: string;
  entries: readonly LibraryCatalogEntry[];
  locale: CountryLanguage;
  open: OpenEntry;
  filtering: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const previewSize = 8;
  const visible =
    expanded || filtering ? entries : entries.slice(0, previewSize);
  const sharedTitles = Map.groupBy(entries, ({ title }) => title);
  return (
    <Div className="min-w-0 rounded-xl border bg-card">
      <H2 className="break-words border-b px-4 py-2.5 text-sm font-semibold">
        {label}
      </H2>
      <Ul id={listId} className="list-none p-1">
        {visible.map((entry) => (
          <Li key={entry.route}>
            <ToolRow
              entry={entry}
              open={open}
              locale={locale}
              context={
                (sharedTitles.get(entry.title)?.length ?? 0) > 1
                  ? (entry.directoryDescription ?? entry.description)
                  : undefined
              }
            />
          </Li>
        ))}
      </Ul>
      {!filtering && entries.length > previewSize && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-controls={listId}
          aria-expanded={expanded}
          className="m-1 min-h-11 whitespace-normal px-3 text-start"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded
            ? t("fewerInSection")
            : t("showSection", { count: entries.length })}
        </Button>
      )}
    </Div>
  );
}

function JobTools({
  title,
  tools,
  view,
  locale,
  open,
}: {
  title: string;
  tools: LibraryCatalogEntry[];
  view?: string;
  locale: CountryLanguage;
  open: OpenEntry;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [query, setQuery] = useState("");
  const headingId = useId();
  const value = query.trim();
  const visible = value
    ? tools.filter((entry) =>
        [
          entry.title,
          entry.fullTitle ?? "",
          entry.categoryLabel,
          entry.sectionLabel ?? "",
          entry.directoryDescription ?? entry.description,
          ...(entry.keywords ?? []),
          ...(entry.aliases ?? []),
        ].some((field) => textRank(field, value) > 0),
      )
    : tools;
  const current = visible.find(({ route, aliases }) =>
    view ? route === view || aliases?.includes(view) : false,
  );
  const featured = value
    ? []
    : directoryShortcuts(visible, 8).filter((entry) => entry !== current);
  const primary = current ? [current, ...featured] : featured;
  const featuredEntries = new Set(primary);
  const sections = Map.groupBy(
    visible.filter((entry) => !featuredEntries.has(entry)),
    ({ sectionLabel, categoryLabel }) => sectionLabel ?? categoryLabel,
  );

  useEffect(() => {
    getElementById(headingId)?.focus();
  }, [headingId]);

  return (
    <>
      <Div className="flex flex-wrap items-end justify-between gap-3">
        <Div id={headingId} tabIndex={-1} className="min-w-0 outline-none">
          <H1 className="break-words text-2xl font-semibold sm:text-3xl">
            {title}
          </H1>
          <Span aria-live="polite" aria-atomic="true" className="sr-only">
            {t("count", { count: visible.length })}
          </Span>
        </Div>
        {tools.length > 10 && (
          <Input
            aria-label={t("filter")}
            placeholder={t("filter")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full sm:max-w-64"
          />
        )}
      </Div>
      {primary.length > 0 && (
        <Div className="space-y-2">
          <H2 className="text-sm font-semibold">{t("featured")}</H2>
          <Ul className="grid list-none gap-1 rounded-xl border bg-card p-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {primary.map((entry) => (
              <Li key={entry.route} className="min-w-0">
                <ToolRow
                  entry={entry}
                  open={open}
                  locale={locale}
                  current={entry === current}
                />
              </Li>
            ))}
          </Ul>
        </Div>
      )}
      {sections.size > 0 && (
        <Div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...sections].map(([label, entries]) => (
            <ToolSection
              key={label}
              label={label}
              entries={entries}
              locale={locale}
              open={open}
              filtering={Boolean(value)}
            />
          ))}
        </Div>
      )}
      {visible.length === 0 && (
        <P className="text-sm text-muted-foreground">{t("empty")}</P>
      )}
    </>
  );
}

export function ToolsLibrary({
  catalog,
  locale,
  job,
  view,
  homeShortcuts,
  onSelectJob,
  onOpenTool,
}: ToolsLibraryProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const groups = groupDirectoryTools(catalog.entries, locale);
  const labels = catalogJobs(locale);
  const selected = labels.find(({ id }) => id === job);
  const selectedTools = selected && groups.get(selected.id);
  const open: OpenEntry = (entry) => {
    const companyId = entry.scope === "company" ? catalog.companyId : undefined;
    onOpenTool(
      entry.picker?.route ?? entry.route,
      companyId ? { companyId } : undefined,
    );
  };
  const orderedLabels = catalog.selfOnly
    ? labels.toSorted(
        (left, right) =>
          Number(right.id === "my-account") - Number(left.id === "my-account"),
      )
    : labels;

  return (
    <Div className="mx-auto w-full max-w-7xl min-w-0 space-y-4 px-4 py-4 sm:px-8 sm:py-6">
      {selected && selectedTools ? (
        <JobTools
          key={selected.id}
          title={selected.name}
          tools={selectedTools}
          view={view}
          locale={locale}
          open={open}
        />
      ) : (
        <>
          <H1 className="text-2xl font-semibold sm:text-3xl">
            {t(catalog.selfOnly ? "yourLibrary" : "library")}
          </H1>
          {groups.size > 0 ? (
            <Ul className="grid list-none gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {orderedLabels.map(({ id, icon, name }) => {
                const tools = groups.get(id);
                if (!tools) {
                  return null;
                }
                const highlights = directoryShortcuts(tools, 4).map(
                  ({ title }) => title,
                );
                return (
                  <Li key={id} className="min-w-0">
                    <Button
                      type="button"
                      variant="outline"
                      data-testid={`directory-job-${id}`}
                      className="h-full min-h-14 w-full min-w-0 justify-start gap-3 whitespace-normal rounded-xl bg-card px-3 py-2 text-start"
                      onClick={() => onSelectJob(id)}
                    >
                      <Icon
                        icon={icon}
                        className="size-5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <Span className="min-w-0 flex-1 space-y-0.5">
                        <Span className="block break-words font-semibold">
                          {name}
                        </Span>
                        <Span className="block break-words text-xs font-normal text-muted-foreground">
                          {highlights.join(" · ")}
                        </Span>
                      </Span>
                      <Span className="sr-only">
                        {t("allCount", { count: tools.length })}
                      </Span>
                      <ChevronRight
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </Button>
                  </Li>
                );
              })}
            </Ul>
          ) : (
            <P className="text-sm text-muted-foreground">{t("empty")}</P>
          )}
          {homeShortcuts}
        </>
      )}
    </Div>
  );
}
