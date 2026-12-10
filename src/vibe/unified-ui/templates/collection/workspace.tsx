"use client";

import {
  type UiActionEvaluation,
  type UiActionRequest,
} from "next-vibe/core/definition/ui-action-result";
import { type CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  type SenseView,
  useSenseView,
} from "next-vibe/dataflow/views/saved/use-sense-view";
import {
  type SenseTableQuery,
  type SenseTableResult,
  type SenseTableRow,
} from "next-vibe/dataflow/views/table/schema";
import {
  SenseTable,
  type SenseTableColumn,
  type SenseTableProps,
} from "next-vibe/dataflow/views/table/widget";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div, type DivKeyboardEvent } from "next-vibe/ui/components/div";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Filter } from "next-vibe/ui/components/icons/Filter";
import { Nav } from "next-vibe/ui/components/nav";
import { Section } from "next-vibe/ui/components/section";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "next-vibe/ui/components/sheet";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useWindowSize } from "next-vibe/ui/hooks/use-window-size";
import { addWindowListener, getElementById } from "next-vibe/ui/lib/dom";
import {
  getCurrentPathname,
  getCurrentSearch,
} from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useWidgetUser } from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  type JSX,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { useToolPageFrame } from "../control-panel/context";
import { ToolPageCaption } from "../control-panel/frame";
import { EmptyState, type ResourceEmptyView } from "./empty-state";
import { scopedTranslation } from "./i18n";
import {
  type CollectionAmount,
  collectionAmounts,
  type CollectionRecord,
  collectionRecordKey,
  collectionSelectionScope,
  eligibleCollectionBulkAction,
  toggleCollectionSelection,
} from "./model";
import { useCollectionPage } from "./page-context";

export interface CollectionRow {
  record: CollectionRecord;
  title: string;
  detail?: string;
  compactSummary?: ReactNode;
  facts: readonly { label: string; value: ReactNode }[];
  table: SenseTableRow;
  amount?: CollectionAmount;
  open?: () => void;
  pick?: () => void;
  actions?: ReactNode;
}

interface CollectionView {
  id: string;
  label: string;
  count?: number;
  active: boolean;
  apply: () => void;
  applyWithQuery?: (query: SenseTableQuery) => void;
}

interface CollectionBulkAction {
  request: UiActionRequest;
  evaluation: UiActionEvaluation;
  label: string;
  skipped?: readonly string[];
  run: () => void;
}

interface CollectionPreference {
  layout?: string;
  readFilters: () => SenseView["filters"];
  apply: (view: SenseView, query: SenseTableQuery) => void;
}

export interface CollectionWorkspaceProps {
  viewId: string;
  scopeKey: string;
  companyId?: string;
  instanceId?: string;
  locale: CountryLanguage;
  question: string;
  summary: string;
  scope: readonly string[];
  totals?: { label: string; values: readonly CollectionAmount[] };
  views: readonly CollectionView[];
  rows: readonly CollectionRow[];
  columns: readonly SenseTableColumn[];
  identityColumn?: string;
  capabilities?: SenseTableProps["capabilities"];
  result: Omit<SenseTableResult, "rows">;
  pageSize: number;
  query: SenseTableQuery;
  onQueryChange: (query: SenseTableQuery) => void;
  searchField?:
    | { label: string; placeholder?: string; maxLength?: number }
    | false;
  filters?: ReactNode;
  toolbarLeading?: ReactNode;
  layoutOptions?: ReactNode;
  buttons?: ReactNode;
  loading?: boolean;
  exportError?: boolean;
  paging?: ReactNode;
  footer?: ReactNode;
  returnFocus?: boolean;
  renderCell?: SenseTableProps["renderCell"];
  renderRows?: SenseTableProps["renderRows"];
  preferenceControls?: CollectionPreference;
  selectionMode?: "multiple" | "picker";
  /**
   * Nothing exists yet (not filtered): show the shared "nothing yet" state
   * with the create action instead of an empty table. Filtered results keep
   * the table's own "no matching rows" with Edit filters.
   */
  empty?: ResourceEmptyView;
  bulkActions?: (
    records: readonly CollectionRecord[],
  ) => readonly CollectionBulkAction[];
}

export function formatCollectionAmount(
  { amount, currency }: CollectionAmount,
  locale: CountryLanguage,
): string {
  const [whole = "0", rawFraction = ""] = amount.split(".");
  const fraction =
    rawFraction.length > 2
      ? rawFraction.replace(/0+$/u, "").padEnd(2, "0")
      : rawFraction;
  const number = whole === "-0" ? -0 : BigInt(whole);
  const precision = fraction ? 1 : 0;
  const intlLocale = toIntlLocale(locale);
  const digits = new Intl.NumberFormat(intlLocale, { useGrouping: false });
  const localizedFraction = Array.from(fraction, (digit) =>
    digits.format(Number(digit)),
  ).join("");
  const formatter = new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency,
    currencyDisplay: "code",
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
  return formatter
    .formatToParts(number)
    .map((part) => (part.type === "fraction" ? localizedFraction : part.value))
    .join("");
}

const contextSeparator = " · ";
let returnAnchor: { dataset: string; key: string } | undefined;
let removeReturnListener: (() => void) | undefined;

function rememberRecordFocus(dataset: string, key: string): void {
  returnAnchor = undefined;
  removeReturnListener?.();
  const pathname = getCurrentPathname();
  const search = getCurrentSearch();
  removeReturnListener = addWindowListener("popstate", () => {
    if (getCurrentPathname() === pathname && getCurrentSearch() === search) {
      returnAnchor = { dataset, key };
      removeReturnListener?.();
      removeReturnListener = undefined;
    }
  });
}

export function CollectionWorkspace({
  viewId,
  scopeKey,
  companyId,
  instanceId,
  locale,
  question,
  summary,
  scope,
  totals,
  views,
  rows,
  columns,
  identityColumn = columns[0]?.id,
  capabilities,
  result,
  pageSize,
  query,
  onQueryChange,
  searchField,
  filters,
  toolbarLeading,
  layoutOptions,
  buttons,
  loading,
  exportError,
  paging,
  footer,
  returnFocus,
  renderCell,
  renderRows,
  preferenceControls,
  selectionMode,
  bulkActions,
  empty,
}: CollectionWorkspaceProps): JSX.Element {
  const frame = useToolPageFrame();
  const { t } = scopedTranslation.scopedT(locale);
  const collectionPage = useCollectionPage();
  const workspace = collectionPage && selectionMode !== "picker";
  const preference = useSenseView(viewId, { companyId, instanceId });
  const user = useWidgetUser();
  const activeView = views.find(({ active }) => active);
  const dataset = JSON.stringify([
    viewId,
    scopeKey,
    companyId,
    instanceId,
    activeView?.id,
  ]);
  const selectionScope = collectionSelectionScope(dataset, query);
  const [activeScope, setActiveScope] = useState(selectionScope);
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [peekKey, setPeekKey] = useState<string>();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const panelId = useId();
  const anchor = useRef<{
    key: string;
    index: number;
    trigger: "open" | "peek";
  }>(undefined);
  const restoreDockedFocus = useRef(false);
  const id = useId();
  const { width } = useWindowSize();
  const recordsByKey = useMemo(
    () => new Map(rows.map((row) => [collectionRecordKey(row.record), row])),
    [rows],
  );
  const rowKeys = useMemo(() => [...recordsByKey.keys()], [recordsByKey]);
  const visibleSelected =
    selectionMode === "multiple" && selectionScope === activeScope
      ? rowKeys.filter((key) => selected.has(key))
      : [];
  if (activeScope !== selectionScope) {
    setActiveScope(selectionScope);
    setSelected(new Set());
    setPeekKey(undefined);
  } else if (!loading && visibleSelected.length !== selected.size) {
    setSelected(new Set(visibleSelected));
  }
  const peek =
    activeScope === selectionScope && peekKey
      ? recordsByKey.get(peekKey)
      : undefined;
  if (!loading && peekKey && !peek) {
    setPeekKey(undefined);
  }
  const docked = width >= 1024;
  useEffect(() => {
    if (docked && peekKey) {
      getElementById(`${id}-peek-close`)?.focus();
    }
  }, [docked, id, peekKey]);
  const visibleRecords = visibleSelected.flatMap((key) => {
    const row = recordsByKey.get(key);
    return row ? [row] : [];
  });
  const records = visibleRecords.map(({ record }) => record);
  const selectedTotals = collectionAmounts(
    visibleRecords.flatMap(({ amount }) => (amount ? [amount] : [])),
  );
  const actions =
    loading || !records.length ? [] : (bulkActions?.(records) ?? []);
  const allSelected =
    rowKeys.length > 0 && visibleSelected.length === rowKeys.length;
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const list = new Intl.ListFormat(toIntlLocale(locale));
  const money = (values: readonly CollectionAmount[]): string =>
    list.format(values.map((amount) => formatCollectionAmount(amount, locale)));
  const rowId = useCallback(
    (key: string, compact: boolean, action: "open" | "peek"): string =>
      `${id}-${compact ? "card" : "row"}-${action}-${encodeURIComponent(key)}`,
    [id],
  );
  const focusRow = useCallback(
    (key: string, compact: boolean, action: "open" | "peek"): boolean => {
      const target = getElementById(rowId(key, compact, action));
      if (!target?.getClientRects().length || target.matches(":disabled")) {
        return false;
      }
      target.focus();
      return true;
    },
    [rowId],
  );
  useEffect(() => {
    if (!returnFocus || loading || returnAnchor?.dataset !== dataset) {
      return;
    }
    const { key } = returnAnchor;
    if (focusRow(key, true, "open") || focusRow(key, false, "open")) {
      returnAnchor = undefined;
      return;
    }
    const resultsRegion = getElementById(`${id}-results`);
    if (!recordsByKey.has(key) && resultsRegion?.getClientRects().length) {
      returnAnchor = undefined;
      resultsRegion.focus();
    }
  }, [dataset, focusRow, id, loading, recordsByKey, returnFocus]);
  const restorePeekFocus = useCallback((): void => {
    const previous = anchor.current;
    anchor.current = undefined;
    if (previous) {
      const nearest = rowKeys[Math.min(previous.index, rowKeys.length - 1)];
      for (const key of new Set([previous.key, nearest])) {
        if (
          key &&
          (focusRow(key, true, previous.trigger) ||
            focusRow(key, false, previous.trigger) ||
            focusRow(
              key,
              true,
              previous.trigger === "open" ? "peek" : "open",
            ) ||
            focusRow(key, false, previous.trigger === "open" ? "peek" : "open"))
        ) {
          return;
        }
      }
    }
    const fallback =
      getElementById(`${id}-options`) ?? getElementById(`${id}-results`);
    fallback?.focus();
  }, [focusRow, id, rowKeys]);
  useEffect(() => {
    if (!peekKey && restoreDockedFocus.current) {
      restoreDockedFocus.current = false;
      restorePeekFocus();
    }
  }, [peekKey, restorePeekFocus]);
  const revealPeek = (key: string, trigger: "open" | "peek" = "peek"): void => {
    if (peekKey === key) {
      closeDockedPeek();
      return;
    }
    anchor.current = { key, index: rowKeys.indexOf(key), trigger };
    setPeekKey(key);
  };
  const closeDockedPeek = (): void => {
    restoreDockedFocus.current = true;
    setPeekKey(undefined);
  };
  const handleKeys = (event: DivKeyboardEvent): void => {
    if (
      loading ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    ) {
      return;
    }
    const step = event.key.toLowerCase();
    if (step !== "j" && step !== "k" && !(workspace && step === " ")) {
      return;
    }
    const target = event.target.closest?.("button");
    if (
      !target ||
      target.closest('[role="dialog"]') !==
        event.currentTarget.closest?.('[role="dialog"]') ||
      target.closest(
        '[contenteditable="true"], [role="combobox"], [role="listbox"], [role="menu"], [role="grid"]',
      )
    ) {
      return;
    }
    const compact = target.id.startsWith(`${id}-card-`);
    const at = rowKeys.findIndex(
      (key) =>
        rowId(key, compact, "open") === target.id ||
        rowId(key, compact, "peek") === target.id,
    );
    const next = at >= 0 ? rowKeys[at + (step === "j" ? 1 : -1)] : undefined;
    const action = target.id.startsWith(
      `${id}-${compact ? "card" : "row"}-peek-`,
    )
      ? "peek"
      : "open";
    if (step === " ") {
      const key = rowKeys[at];
      const row = key ? recordsByKey.get(key) : undefined;
      if (
        key &&
        row &&
        action === "open" &&
        (row.facts.length || row.detail || row.actions)
      ) {
        event.preventDefault();
        revealPeek(key, "open");
      }
      return;
    }
    if (
      next &&
      (focusRow(next, compact, action) ||
        focusRow(next, compact, action === "peek" ? "open" : "peek"))
    ) {
      event.preventDefault();
    }
  };
  const updateQuery = (next: SenseTableQuery): void => {
    if (collectionSelectionScope(dataset, next) !== selectionScope) {
      setSelected(new Set());
      setPeekKey(undefined);
    }
    onQueryChange(next);
  };
  const applyPersonal = (): void => {
    const personal = preference.saved;
    if (!personal) {
      return;
    }
    const savedSort = personal.table?.sort;
    const next = {
      ...query,
      sort:
        capabilities?.sort === false
          ? query.sort
          : columns.some(
                ({ id: columnId, sortable }) =>
                  columnId === savedSort?.column && sortable !== false,
              )
            ? savedSort
            : undefined,
      columns:
        capabilities?.columns === false
          ? query.columns
          : personal.table?.columns?.filter((columnId) =>
              columns.some((column) => column.id === columnId),
            ),
      page: 1,
      export: undefined,
    };
    if (preferenceControls) {
      preferenceControls.apply(personal, next);
      return;
    }
    const view = views.find(
      ({ id: candidate }) => candidate === personal.layout,
    );
    if (view?.applyWithQuery && !view.active) {
      view.applyWithQuery(next);
      return;
    }
    if (view && !view.active) {
      view.apply();
    }
    updateQuery(next);
  };
  const peekContents = peek && (
    <Div className="flex min-w-0 flex-col gap-3">
      <DetailGrid
        columns={1}
        className={cn(
          workspace &&
            "divide-y gap-y-0 [&>*]:grid [&>*]:grid-cols-[minmax(5rem,1fr)_minmax(0,2fr)] [&>*]:gap-x-3 [&>*]:py-2",
        )}
      >
        {peek.facts.map(({ label, value }) => (
          <DetailField key={label} label={label} value={value} />
        ))}
      </DetailGrid>
      {!loading && (
        <Div className="flex flex-row flex-wrap gap-2">
          {(selectionMode === "picker" ? peek.pick : peek.open) && (
            <Button
              type="button"
              className="min-h-11"
              onClick={() => {
                if (returnFocus) {
                  rememberRecordFocus(
                    dataset,
                    collectionRecordKey(peek.record),
                  );
                }
                const open = selectionMode === "picker" ? peek.pick : peek.open;
                open?.();
              }}
            >
              {t(selectionMode === "picker" ? "pick" : "openRecord")}
              {workspace && (
                <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
              )}
            </Button>
          )}
          {peek.actions}
        </Div>
      )}
    </Div>
  );
  const canSaveView =
    selectionMode !== "picker" &&
    !user.isPublic &&
    (preferenceControls !== undefined ||
      views.length > 0 ||
      (capabilities?.sort !== false &&
        columns.some(({ sortable }) => sortable !== false)) ||
      (capabilities?.columns !== false && columns.length > 1));
  const saveView = (): void => {
    preference.save({
      layout: preferenceControls?.layout ?? activeView?.id,
      filters: preferenceControls?.readFilters(),
      table: {
        sort: capabilities?.sort === false ? undefined : query.sort,
        columns: capabilities?.columns === false ? undefined : query.columns,
      },
    });
  };

  const savedViews = (desktop: boolean): JSX.Element | null => {
    if (!views.length && !preference.saved && !(desktop && canSaveView)) {
      return null;
    }
    return (
      <Nav
        aria-label={t("views")}
        data-collection-views={
          workspace ? (desktop ? "rail" : "tabs") : undefined
        }
        className={
          desktop
            ? "hidden min-w-0 flex-col gap-1 @4xl:flex"
            : cn(
                "flex min-w-0 flex-row gap-1.5 overflow-x-auto p-0.5",
                workspace && "@4xl:hidden",
              )
        }
      >
        {desktop && (
          <P className="px-2 pb-2 text-xs font-medium text-muted-foreground">
            {t("views")}
          </P>
        )}
        {views.map((view) => (
          <Button
            key={view.id}
            type="button"
            size="sm"
            variant={view.active ? "secondary" : desktop ? "ghost" : "outline"}
            aria-pressed={view.active}
            onClick={view.apply}
            className={cn(
              "min-h-11 shrink-0 text-start",
              desktop
                ? "h-auto w-full justify-between gap-2 whitespace-normal px-2 py-2"
                : "whitespace-nowrap",
              view.active &&
                workspace &&
                "border border-primary/30 bg-primary/10 text-primary hover:bg-primary/15",
            )}
          >
            <Span className="min-w-0 [overflow-wrap:anywhere]">
              {view.label}
            </Span>
            {view.count !== undefined && (
              <Span className="shrink-0 rounded bg-background/70 px-1.5 text-xs text-muted-foreground tabular-nums">
                {number.format(view.count)}
              </Span>
            )}
          </Button>
        ))}
        {preference.saved && (
          <Button
            type="button"
            size="sm"
            variant={desktop ? "ghost" : "outline"}
            className={cn("min-h-11 shrink-0", desktop && "justify-start px-2")}
            onClick={applyPersonal}
          >
            {t("personalView")}
          </Button>
        )}
        {desktop && canSaveView && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="min-h-11 justify-start px-2 text-muted-foreground"
            disabled={!preference.loaded}
            onClick={saveView}
          >
            {t("saveView")}
          </Button>
        )}
      </Nav>
    );
  };
  const hasScope = scope.some(Boolean);
  const amounts = totals ? collectionAmounts(totals.values) : [];
  const rail = workspace && (views.length > 0 || Boolean(preference.saved));
  const caption = (
    <>
      {workspace ? (
        <Div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <P className="min-w-0 text-sm leading-5 font-medium tabular-nums">
            {summary}
          </P>
          {totals && amounts.length > 0 && (
            <P className="min-w-0 text-sm leading-6">
              <Span className="text-muted-foreground">
                {totals.label}
                {contextSeparator}
              </Span>
              {list
                .formatToParts(
                  amounts.map((amount) =>
                    formatCollectionAmount(amount, locale),
                  ),
                )
                .map(({ type, value }, index) => (
                  <Span
                    key={`${type}-${index}`}
                    className={
                      type === "element"
                        ? "inline-block rounded-md border bg-card px-2 font-semibold tabular-nums"
                        : "text-muted-foreground"
                    }
                  >
                    {value}
                  </Span>
                ))}
            </P>
          )}
        </Div>
      ) : totals && amounts.length > 0 ? (
        <P className="text-sm font-medium tabular-nums">
          {[totals.label, money(amounts)].join(contextSeparator)}
        </P>
      ) : null}
      {hasScope && (
        <P className="text-xs leading-relaxed text-muted-foreground">
          {scope.filter(Boolean).join(contextSeparator)}
        </P>
      )}
    </>
  );
  return (
    <WidgetShell
      layout="page"
      className={cn(
        "min-w-0",
        !frame &&
          workspace &&
          "[&>div]:pt-3 [&>div]:pb-24 @lg:[&>div]:pb-8 @lg:[&>div]:pt-6",
      )}
      scroll={false}
    >
      <Div
        data-collection-workspace={workspace || undefined}
        className={cn(
          "flex min-w-0 flex-col",
          workspace ? "gap-2 @lg:gap-4" : "gap-2",
        )}
      >
        {frame ? (
          <>
            <WidgetHeader size="page" title={question} actions={buttons} />
            <ToolPageCaption>{caption}</ToolPageCaption>
          </>
        ) : (
          <Div
            className={cn(
              workspace &&
                "flex min-w-0 flex-col gap-1 border-b pb-2 @lg:gap-2 @lg:pb-4",
            )}
          >
            <WidgetHeader
              size="page"
              title={question}
              actions={buttons}
              border={false}
              className={cn(
                workspace && "[&_h1]:text-[1.5rem] @xl:[&_h1]:text-[1.875rem]",
              )}
            />
            {caption}
          </Div>
        )}
        <Div
          className={cn(
            "min-w-0",
            rail &&
              "@4xl:grid @4xl:grid-cols-[minmax(10rem,16%)_minmax(0,1fr)] @4xl:gap-5",
          )}
        >
          {rail && (
            <Div className="hidden min-w-0 border-e pe-3 @4xl:block">
              {savedViews(true)}
            </Div>
          )}
          <Div
            className={
              peek && docked
                ? "grid min-w-0 items-start grid-cols-[minmax(0,1fr)_minmax(15rem,29%)] gap-4"
                : "min-w-0"
            }
          >
            <Div
              id={`${id}-results`}
              tabIndex={-1}
              className="min-w-0 [&_tr:focus-within]:outline [&_tr:focus-within]:-outline-offset-2 [&_tr:focus-within]:outline-ring"
              onKeyDown={handleKeys}
            >
              {empty && !empty.filtered && !loading && rows.length === 0 ? (
                <EmptyState locale={locale} empty={empty} />
              ) : (
                <SenseTable
                  locale={locale}
                  appearance={workspace ? "collection" : undefined}
                  pageSize={pageSize}
                  columns={columns}
                  identityColumn={identityColumn}
                  capabilities={capabilities}
                  query={query}
                  result={{
                    ...result,
                    rows: [...recordsByKey].map(([key, { table }]) => ({
                      ...table,
                      key,
                    })),
                  }}
                  onChange={updateQuery}
                  totalLabel={summary}
                  renderToolbar={({ search, options, counts, selectPage }) => (
                    <Div
                      className={cn(
                        "flex min-w-0 flex-col gap-2 pb-2",
                        !workspace && "border-b",
                      )}
                    >
                      {savedViews(false)}
                      {layoutOptions}
                      {toolbarLeading && (
                        <Div
                          className={cn(
                            "flex min-w-0 flex-wrap items-center gap-2",
                            workspace &&
                              "@max-md:[&>div:not(:has(>:not(button)))]:flex-nowrap @max-md:[&>div:not(:has(>:not(button)))]:overflow-x-auto @max-md:[&>div:not(:has(>:not(button)))>button]:shrink-0",
                          )}
                        >
                          {toolbarLeading}
                        </Div>
                      )}
                      <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2 empty:hidden max-[359px]:flex-col max-[359px]:items-stretch">
                        {search}
                        {(filters || options || canSaveView) && (
                          <Button
                            id={`${id}-options`}
                            type="button"
                            variant="outline"
                            size="sm"
                            className="min-h-11 max-w-full shrink-0 whitespace-normal text-start max-[359px]:self-start"
                            aria-expanded={optionsOpen}
                            {...{ "aria-controls": panelId }}
                            onClick={() => setOptionsOpen(!optionsOpen)}
                          >
                            <Filter className="size-4" aria-hidden="true" />
                            {t("options")}
                          </Button>
                        )}
                      </Div>
                      {/* Keep legacy filter fields in the current form while the panel is closed. */}
                      <Div
                        id={panelId}
                        className={
                          optionsOpen
                            ? "flex min-w-0 flex-col gap-3 rounded-lg border p-3"
                            : "hidden"
                        }
                      >
                        {filters}
                        {options}
                        {canSaveView && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="min-h-11 self-start"
                            disabled={!preference.loaded}
                            onClick={saveView}
                          >
                            {t("saveView")}
                          </Button>
                        )}
                        {rowKeys.length > 1 && (
                          <P className="text-xs text-muted-foreground">
                            {t(workspace ? "workspaceRowKeys" : "rowKeys")}
                          </P>
                        )}
                      </Div>
                      <Div className="flex min-w-0 flex-row flex-wrap items-center justify-between gap-x-3 gap-y-1 empty:hidden">
                        {!workspace && counts}
                        {selectPage}
                      </Div>
                      <Div
                        className={cn(
                          workspace &&
                            records.length > 0 &&
                            !loading &&
                            "rounded-lg border border-primary/30 bg-primary/5 p-3",
                        )}
                      >
                        <Div
                          {...{ "aria-live": "polite", "aria-atomic": true }}
                          className={
                            records.length && !loading ? "text-sm" : "sr-only"
                          }
                        >
                          {records.length > 0 &&
                            !loading &&
                            t("selected", {
                              count: number.format(records.length),
                            })}
                        </Div>
                        {records.length > 0 && !loading && (
                          <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2">
                            {selectedTotals.length > 0 && (
                              <Span className="text-sm tabular-nums">
                                {money(selectedTotals)}
                              </Span>
                            )}
                            {actions.map((action) => (
                              <Div key={action.label} className="min-w-0">
                                {eligibleCollectionBulkAction(
                                  records,
                                  action.request,
                                  action.evaluation,
                                ) && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    className="min-h-11"
                                    onClick={action.run}
                                  >
                                    {action.label}
                                  </Button>
                                )}
                                {action.skipped &&
                                  action.skipped.length > 0 && (
                                    <P className="text-xs text-muted-foreground">
                                      {t("skipped", {
                                        names: list.format(action.skipped),
                                      })}
                                    </P>
                                  )}
                              </Div>
                            ))}
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="min-h-11"
                              onClick={() => setSelected(new Set())}
                            >
                              {t("clearSelection")}
                            </Button>
                          </Div>
                        )}
                      </Div>
                    </Div>
                  )}
                  rowIdentity={({ key }) => {
                    const row = recordsByKey.get(key);
                    if (!row) {
                      return undefined;
                    }
                    const open =
                      selectionMode === "picker" ? row.pick : row.open;
                    return {
                      title: row.title,
                      detail: row.detail,
                      summary: row.compactSummary,
                      active: peek === row,
                      open: open && {
                        id: (compact) => rowId(key, compact, "open"),
                        label: t(
                          selectionMode === "picker"
                            ? "pickNamed"
                            : "openNamed",
                          {
                            name: row.title,
                          },
                        ),
                        run: () => {
                          if (returnFocus) {
                            rememberRecordFocus(dataset, key);
                          }
                          open();
                        },
                      },
                      peek:
                        row.facts.length || row.detail || row.actions
                          ? {
                              label: t("peekNamed", { name: row.title }),
                              id: (compact) => rowId(key, compact, "peek"),
                              run: () => revealPeek(key),
                            }
                          : undefined,
                    };
                  }}
                  rowSelection={
                    selectionMode === "multiple"
                      ? ({ key }) => {
                          const row = recordsByKey.get(key);
                          return (
                            row && {
                              label: t("selectRow", { name: row.title }),
                              checked: visibleSelected.includes(key),
                              onChange: () =>
                                setSelected((previous) =>
                                  toggleCollectionSelection(
                                    previous,
                                    row.record,
                                  ),
                                ),
                            }
                          );
                        }
                      : undefined
                  }
                  pageSelection={
                    selectionMode === "multiple"
                      ? {
                          label: t("selectPage"),
                          checked: allSelected,
                          onChange: () =>
                            setSelected(new Set(allSelected ? [] : rowKeys)),
                        }
                      : undefined
                  }
                  renderCell={renderCell}
                  renderRows={renderRows}
                  searchField={searchField}
                  emptyAction={
                    filters
                      ? {
                          label: t("editFilters"),
                          onClick: () => {
                            setOptionsOpen(true);
                            getElementById(`${id}-options`)?.focus();
                          },
                        }
                      : undefined
                  }
                  isLoading={loading}
                  exportError={exportError}
                  exportFilename={`${viewId}.csv`}
                  exportScope={dataset}
                />
              )}
              {paging}
              {footer}
            </Div>
            {peek && docked && (
              <Section
                ariaLabel={peek.title}
                className={cn(
                  "min-w-0 rounded-lg border bg-card p-4",
                  workspace &&
                    "sticky top-3 border-t-2 border-t-primary/60 shadow-sm",
                )}
              >
                <Div
                  className="min-w-0 space-y-3"
                  onKeyDown={(event) => {
                    if (
                      event.key === "Escape" &&
                      !event.defaultPrevented &&
                      event.target.closest?.('[role="dialog"]') ===
                        event.currentTarget.closest?.('[role="dialog"]')
                    ) {
                      closeDockedPeek();
                    }
                  }}
                >
                  <Div
                    className={cn(
                      "flex flex-row items-start justify-between gap-2",
                      workspace && "items-center border-b pb-2",
                    )}
                  >
                    <H2 className="min-w-0 text-base font-semibold [overflow-wrap:anywhere]">
                      {peek.title}
                    </H2>
                    <Button
                      id={`${id}-peek-close`}
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="min-h-11"
                      onClick={closeDockedPeek}
                    >
                      {t("close")}
                    </Button>
                  </Div>
                  {peek.detail && (
                    <P className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
                      {peek.detail}
                    </P>
                  )}
                  {peekContents}
                </Div>
              </Section>
            )}
          </Div>
        </Div>
      </Div>
      <Sheet
        open={Boolean(peek) && !docked}
        onOpenChange={(open) => {
          if (!open) {
            setPeekKey(undefined);
          }
        }}
      >
        {peek && !docked && (
          <SheetContent
            side="bottom"
            className={cn(
              "space-y-4 overflow-y-auto rounded-t-xl [&>button:first-child]:size-11",
              workspace
                ? "h-[min(100dvh,48rem)] max-h-[100dvh] border-t-2 border-t-primary/60 bg-card"
                : "max-h-[90dvh]",
            )}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              const dockedClose = getElementById(`${id}-peek-close`);
              if (dockedClose) {
                dockedClose.focus();
              } else {
                restorePeekFocus();
              }
            }}
          >
            <SheetTitle className="pe-8 [overflow-wrap:anywhere]">
              {peek.title}
            </SheetTitle>
            <SheetDescription className="text-start [overflow-wrap:anywhere]">
              {peek.detail ?? t("recordDetails")}
            </SheetDescription>
            {peekContents}
          </SheetContent>
        )}
      </Sheet>
    </WidgetShell>
  );
}
