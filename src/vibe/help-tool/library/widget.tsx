"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowLeft } from "next-vibe/ui/components/icons/ArrowLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Input } from "next-vibe/ui/components/input";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { Nav } from "next-vibe/ui/components/nav";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, type ReactNode, useId, useMemo, useState } from "react";

import paymentsDefinition from "@/payment/processor/definition";
import { ProcessorView } from "@/payment/processor/enum";

import type { UiJobId } from "../../core/definition/endpoints-meta";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { cn } from "../../unified-ui/_shared/cn";
import { Icon } from "../../unified-ui/widgets/form-fields/icon-field/icon-component";
import {
  catalogJobs,
  directoryShortcuts,
  groupDirectoryTools,
  jobSubgroups,
} from "../jobs";
import { textRank } from "../palette/model";
import { paletteRoutes, routeKey } from "../palette/record-targets";
import { scopedTranslation } from "./i18n";
import {
  type LibraryCatalog,
  type LibraryCatalogEntry,
  libraryPageHref,
} from "./schema";
import { type LibraryView, libraryViews } from "./views";

export interface ToolsLibraryProps {
  catalog: LibraryCatalog;
  locale: CountryLanguage;
  user?: JwtPayloadType;
  job?: UiJobId;
  view?: string;
  homeShortcuts?: ReactNode;
  onSelectJob: (job?: UiJobId, view?: string) => void;
  renderView?: (view: LibraryView) => ReactNode;
  onOpenTool: (route: string, args?: Record<string, string>) => void;
}

type OpenEntry = (entry: LibraryCatalogEntry) => void;

function displayEntryTitle(
  entry: LibraryCatalogEntry,
  duplicateTitle = false,
): string {
  if (duplicateTitle && entry.fullTitle && entry.fullTitle !== entry.title) {
    return entry.fullTitle;
  }
  const trimmed = entry.title.trim();
  if (
    entry.kind === "action" &&
    trimmed &&
    !/\s/u.test(trimmed) &&
    entry.fullTitle &&
    entry.fullTitle.trim().length > trimmed.length
  ) {
    return entry.fullTitle;
  }
  return entry.title;
}

function ToolRow({
  entry,
  open,
  locale,
  titleOverride,
  context,
  current,
}: {
  entry: LibraryCatalogEntry;
  open: OpenEntry;
  locale: CountryLanguage;
  titleOverride?: string;
  context?: string;
  current?: boolean;
}): JSX.Element {
  const href = libraryPageHref(entry, locale);
  const title = titleOverride ?? displayEntryTitle(entry);
  const className = cn(
    "h-auto min-h-11 w-full min-w-0 justify-start gap-2 whitespace-normal px-3 py-2 text-start text-sm font-normal lg:min-h-8 lg:py-1.5",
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
        {visible.map((entry) => {
          const isDuplicateTitle =
            (sharedTitles.get(entry.title)?.length ?? 0) > 1;
          const resolvedTitle = displayEntryTitle(entry, isDuplicateTitle);
          return (
            <Li key={entry.route}>
              <ToolRow
                entry={entry}
                open={open}
                locale={locale}
                titleOverride={resolvedTitle}
                context={
                  isDuplicateTitle && resolvedTitle === entry.title
                    ? (entry.directoryDescription ?? entry.description)
                    : undefined
                }
              />
            </Li>
          );
        })}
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

function matchesTool(entry: LibraryCatalogEntry, query: string): boolean {
  return [
    entry.title,
    entry.fullTitle ?? "",
    entry.categoryLabel,
    entry.sectionLabel ?? "",
    entry.directoryDescription ?? entry.description,
    ...(entry.keywords ?? []),
    ...(entry.aliases ?? []),
  ].some((field) => textRank(field, query) > 0);
}

function LibraryFilter({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}): JSX.Element {
  return (
    <Div className="relative min-w-0">
      <Search
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full bg-muted/25 ps-9"
      />
    </Div>
  );
}

const GROUP_VIEW_PREFIX = "group:";

function displayGroupLabel(label: string, aiMemoryLabel: string): string {
  return label === "Cortex" ? aiMemoryLabel : label;
}

function JobTools({
  title,
  question,
  tools,
  view,
  locale,
  user,
  open,
  onBack,
  onView,
  onOpenView,
  renderView,
}: {
  title: string;
  question: string;
  tools: LibraryCatalogEntry[];
  view?: string;
  locale: CountryLanguage;
  user?: JwtPayloadType;
  open: OpenEntry;
  onBack: () => void;
  onView: (view: string) => void;
  onOpenView: (view: LibraryView) => void;
  renderView?: ToolsLibraryProps["renderView"];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const [query, setQuery] = useState("");
  const value = query.trim();
  const views = libraryViews(tools, locale);
  const paymentRouteKey = routeKey(paletteRoutes.payments);
  const hasPaymentView = views.some(
    ({ entry }) =>
      entry.scope === "platform" && routeKey(entry.route) === paymentRouteKey,
  );
  const canReadPayments = Boolean(
    hasPaymentView &&
    user &&
    !user.isPublic &&
    permissionsRegistry.validateEndpointAccess(
      paymentsDefinition.GET,
      user,
      Platform.NEXT_API,
    ).allowed,
  );
  const paymentCountActor =
    user && !user.isPublic
      ? JSON.stringify([user.id, user.roles, locale])
      : "anonymous";
  const paymentCountOptions = useMemo(
    () => ({
      read: {
        formOptions: {
          autoSubmit: false,
          persistenceKey: JSON.stringify([
            "library-payment-counts-form",
            paymentCountActor,
          ]),
        },
        initialState: {
          view: ProcessorView.TRANSACTIONS,
          status: undefined,
          query: undefined,
          page: 1,
          limit: 1,
          transactionId: undefined,
          userId: undefined,
          provider: undefined,
          kind: undefined,
          currency: undefined,
          from: undefined,
          to: undefined,
          processing: undefined,
        },
        queryOptions: {
          enabled: canReadPayments,
          queryKey: JSON.stringify([
            "library-payment-counts",
            paymentCountActor,
          ]),
        },
      },
    }),
    [canReadPayments, paymentCountActor],
  );
  const paymentCountsQuery = useEndpoint(
    paymentsDefinition,
    paymentCountOptions,
    logger,
    user ?? { isPublic: true, leadId: "", roles: [] },
  ).read;
  const paymentStatusCounts =
    canReadPayments && !paymentCountsQuery.isLoadingFresh
      ? paymentCountsQuery.data?.statusCounts
      : undefined;
  const paymentViewCounts = useMemo(() => {
    const counts = new Map<string, number>();
    if (!paymentStatusCounts) {
      return counts;
    }
    const totalPayments = paymentStatusCounts.reduce(
      (sum, row) => sum + row.count,
      0,
    );
    for (const item of views) {
      if (
        item.entry.scope !== "platform" ||
        routeKey(item.entry.route) !== paymentRouteKey
      ) {
        continue;
      }
      const status = item.args?.status;
      counts.set(
        item.id,
        status
          ? (paymentStatusCounts.find((row) => row.status === status)?.count ??
              0)
          : totalPayments,
      );
    }
    return counts;
  }, [paymentRouteKey, paymentStatusCounts, views]);
  const numberFormatter = new Intl.NumberFormat(toIntlLocale(locale));
  const activeGroup = view?.startsWith(GROUP_VIEW_PREFIX)
    ? view.slice(GROUP_VIEW_PREFIX.length)
    : undefined;
  const allGroups = jobSubgroups(tools, Number.MAX_SAFE_INTEGER).groups;
  const selected =
    view === "all" || activeGroup !== undefined
      ? undefined
      : (views.find(
          ({ id, entry }) =>
            id === view || (view && entry.aliases?.includes(view)),
        ) ?? views[0]);
  const groupScoped =
    activeGroup !== undefined
      ? tools.filter(({ categoryLabel }) => categoryLabel === activeGroup)
      : tools;
  const visible = value
    ? groupScoped.filter((entry) => matchesTool(entry, value))
    : groupScoped;
  const featured = directoryShortcuts(visible, 5);
  const sections = Map.groupBy(visible, ({ sectionLabel, categoryLabel }) =>
    displayGroupLabel(sectionLabel ?? categoryLabel, t("aiMemory")),
  );
  const related = selected
    ? featured.filter((entry) => entry.route !== selected.entry.route)
    : [];
  const preview = !value && selected ? renderView?.(selected) : undefined;
  const showCatalog = Boolean(value || !selected || activeGroup !== undefined);

  return (
    <Div className="grid min-h-full w-full min-w-0 flex-1 lg:grid-cols-[minmax(12rem,15.5rem)_minmax(0,1fr)]">
      <Div className="min-w-0 border-b bg-muted/15 px-4 py-3 lg:border-b-0 lg:border-e lg:px-3 lg:py-5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="-ms-2 gap-2 px-2 text-muted-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("library")}
        </Button>
        <Div className="mb-3 mt-2 flex min-w-0 flex-wrap items-baseline justify-between gap-2">
          <H2 className="min-w-0 border-0 p-0 text-sm font-semibold">
            {title}
          </H2>
          <Span className="text-xs tabular-nums text-muted-foreground">
            {t("libraryCount", { count: tools.length })}
          </Span>
        </Div>
        <LibraryFilter label={t("filter")} value={query} onChange={setQuery} />
        <Nav
          aria-label={t("views")}
          className="-mx-1 mt-3 flex items-center gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:items-stretch lg:overflow-visible lg:px-0"
        >
          {views.length > 0 && (
            <P className="hidden px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground lg:block">
              {t("views")}
            </P>
          )}
          {views.map(({ id, title: label }) => {
            const viewCount = paymentViewCounts.get(id);
            return (
              <Button
                key={id}
                type="button"
                variant="ghost"
                size="sm"
                aria-current={
                  !value && selected?.id === id ? "page" : undefined
                }
                onClick={() => {
                  setQuery("");
                  onView(id);
                }}
                className="min-h-9 shrink-0 justify-between gap-2 rounded-lg px-2 text-start text-xs font-normal text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground lg:h-auto lg:min-w-0 lg:whitespace-normal"
              >
                <Span className="min-w-0 truncate">{label}</Span>
                {viewCount !== undefined && (
                  <Span className="shrink-0 tabular-nums text-[11px]">
                    {numberFormatter.format(viewCount)}
                  </Span>
                )}
              </Button>
            );
          })}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-current={
              !value && !selected && activeGroup === undefined
                ? "page"
                : undefined
            }
            onClick={() => {
              setQuery("");
              onView("all");
            }}
            className="min-h-9 shrink-0 justify-start rounded-lg px-2 text-start text-xs font-medium text-primary aria-[current=page]:bg-accent lg:mt-2 lg:border-t"
          >
            {t("allCount", { count: tools.length })}
          </Button>
          {allGroups.length > 1 && (
            <>
              <P className="hidden px-2 pt-3 pb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground lg:block">
                {t("groups")}
              </P>
              {allGroups.map(({ label, count }) => (
                <Button
                  key={label}
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-current={
                    !value && activeGroup === label ? "page" : undefined
                  }
                  onClick={() => {
                    setQuery("");
                    onView(`${GROUP_VIEW_PREFIX}${label}`);
                  }}
                  className="min-h-9 shrink-0 justify-between gap-2 rounded-lg px-2 text-start text-xs font-normal text-muted-foreground aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground lg:h-auto lg:min-w-0 lg:whitespace-normal"
                >
                  <Span className="min-w-0 truncate">
                    {displayGroupLabel(label, t("aiMemory"))}
                  </Span>
                  <Span className="shrink-0 tabular-nums text-[11px]">
                    {count}
                  </Span>
                </Button>
              ))}
            </>
          )}
        </Nav>
      </Div>
      <Div className="min-w-0 space-y-4 px-4 py-5 sm:px-7 lg:py-6">
        <Div className="space-y-1">
          <Div className="flex flex-wrap items-center justify-between gap-2">
            <H1 className="break-words text-[22px] font-semibold tracking-tight lg:text-[28px]">
              {activeGroup !== undefined
                ? displayGroupLabel(activeGroup, t("aiMemory"))
                : showCatalog
                  ? title
                  : selected?.title}
            </H1>
            {activeGroup !== undefined && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onView("all")}
              >
                {t("clearGroup")}
              </Button>
            )}
          </Div>
          <P className="max-w-3xl break-words text-sm text-muted-foreground">
            {showCatalog
              ? question
              : (selected?.entry.directoryDescription ??
                selected?.entry.description)}
          </P>
          <Span aria-live="polite" aria-atomic="true" className="sr-only">
            {t("count", { count: visible.length })}
          </Span>
        </Div>
        {selected && !showCatalog && (
          <>
            <Div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                data-testid={`directory-tool-${selected.entry.route}`}
                onClick={() => onOpenView(selected)}
                className="min-h-11"
              >
                {t("openView")}
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </Div>
            {preview}
            {related.length > 0 && (
              <ToolSection
                label={t("featured")}
                entries={related}
                locale={locale}
                open={open}
                filtering={false}
              />
            )}
          </>
        )}
        {showCatalog && sections.size > 0 && (
          <Div className="grid items-start gap-3 xl:grid-cols-2 2xl:grid-cols-3">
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
          <P className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">
            {t("empty")}
          </P>
        )}
      </Div>
    </Div>
  );
}

const jobOrder: readonly UiJobId[] = [
  "get-paid",
  "pay-bills",
  "close-month",
  "help-customer",
  "grow",
  "operations",
  "ai-media",
  "my-account",
];

export function ToolsLibrary({
  catalog,
  locale,
  user,
  job,
  view,
  homeShortcuts,
  onSelectJob,
  onOpenTool,
  renderView,
}: ToolsLibraryProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [query, setQuery] = useState("");
  const value = query.trim();
  const groups = groupDirectoryTools(catalog.entries, locale);
  const labels = catalogJobs(locale).toSorted(
    (left, right) => jobOrder.indexOf(left.id) - jobOrder.indexOf(right.id),
  );
  const selected = labels.find(({ id }) => id === job);
  const selectedTools = selected && groups.get(selected.id);
  const open = (
    entry: LibraryCatalogEntry,
    args?: Record<string, string>,
  ): void => {
    const companyId = entry.scope === "company" ? catalog.companyId : undefined;
    onOpenTool(entry.picker?.route ?? entry.route, {
      ...args,
      ...(companyId ? { companyId } : {}),
    });
  };
  if (selected && selectedTools) {
    return (
      <JobTools
        key={selected.id}
        title={selected.name}
        question={selected.question}
        tools={selectedTools}
        view={view}
        locale={locale}
        user={user}
        open={open}
        onBack={() => onSelectJob()}
        onView={(id) => onSelectJob(selected.id, id)}
        onOpenView={({ entry, args }) => open(entry, args)}
        renderView={renderView}
      />
    );
  }
  const orderedLabels = catalog.selfOnly
    ? labels.toSorted(
        (left, right) =>
          Number(right.id === "my-account") - Number(left.id === "my-account"),
      )
    : labels;
  const total = [...groups.values()].reduce(
    (sum, entries) => sum + entries.length,
    0,
  );
  const cards = orderedLabels.flatMap((label) => {
    const tools = groups.get(label.id);
    if (!tools) {
      return [];
    }
    const matches =
      !value || textRank(label.name, value) > 0
        ? tools
        : tools.filter((entry) => matchesTool(entry, value));
    return matches.length ? [{ ...label, tools, matches }] : [];
  });

  return (
    <Div className="mx-auto w-full max-w-[82.5rem] min-w-0 space-y-5 px-4 py-5 lg:px-8 lg:py-7">
      <Div className="grid min-w-0 items-end gap-3 md:grid-cols-[minmax(0,1fr)_minmax(14rem,22rem)]">
        <Div className="space-y-1">
          <H1 className="text-[22px] font-semibold tracking-tight lg:text-[28px]">
            {t(catalog.selfOnly ? "yourLibrary" : "library")}
          </H1>
          <P className="text-sm text-muted-foreground">
            {t("jobCount", { count: total })}
          </P>
        </Div>
        <LibraryFilter
          label={t("filterLibrary")}
          value={query}
          onChange={setQuery}
        />
      </Div>
      {cards.length > 0 ? (
        <Ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map(({ id, icon, name, question, tools, matches }) => {
            const preview = value
              ? matches.slice(0, 5)
              : directoryShortcuts(matches, 5);
            const subgroups = jobSubgroups(value ? matches : tools, 4);
            return (
              <Li
                key={id}
                className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card"
              >
                <Div className="border-b px-4 pb-3 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    data-testid={`directory-job-${id}`}
                    onClick={() => onSelectJob(id)}
                    className="-ms-2 flex h-auto min-h-10 w-[calc(100%+1rem)] min-w-0 justify-start gap-2 whitespace-normal px-2 text-start"
                  >
                    <Icon
                      icon={icon}
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <Span className="min-w-0 flex-1 break-words font-semibold">
                      {name}
                    </Span>
                    <Span className="shrink-0 text-[11px] font-normal tabular-nums text-muted-foreground">
                      {t("libraryCount", {
                        count: value ? matches.length : tools.length,
                      })}
                    </Span>
                  </Button>
                  <P className="break-words text-xs leading-relaxed text-muted-foreground">
                    {question}
                  </P>
                </Div>
                <Ul className="m-0 flex-1 list-none px-1 py-1">
                  {preview.map((entry) => (
                    <Li key={entry.route}>
                      <ToolRow entry={entry} locale={locale} open={open} />
                    </Li>
                  ))}
                </Ul>
                {subgroups.total > 10 && subgroups.groups.length > 1 && (
                  <Div className="flex flex-wrap items-center gap-1 border-t px-3 py-2">
                    {subgroups.groups.map(({ label, count }) => (
                      <Button
                        key={label}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          onSelectJob(id, `${GROUP_VIEW_PREFIX}${label}`)
                        }
                        className="h-auto rounded-md bg-muted/50 px-2 py-0.5 text-[11px] font-normal text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      >
                        <Span>{displayGroupLabel(label, t("aiMemory"))}</Span>
                        <Span className="ms-1 tabular-nums font-medium text-foreground">
                          {count}
                        </Span>
                      </Button>
                    ))}
                    {subgroups.remainder > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onSelectJob(id, "all")}
                        className="h-auto rounded-md bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-primary hover:bg-accent"
                      >
                        {t("moreCount", { count: subgroups.remainder })}
                      </Button>
                    )}
                  </Div>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onSelectJob(id, "all")}
                  className="h-auto min-h-10 justify-start rounded-none border-t px-4 text-start text-xs font-medium text-primary"
                >
                  {t("allCount", { count: tools.length })}
                </Button>
              </Li>
            );
          })}
        </Ul>
      ) : (
        <P
          aria-live="polite"
          className="rounded-lg border bg-card p-4 text-sm text-muted-foreground"
        >
          {t("empty")}
        </P>
      )}
      {!value && homeShortcuts}
    </Div>
  );
}
