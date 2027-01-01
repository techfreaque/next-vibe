"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div, type DivKeyboardEvent } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Columns3 } from "next-vibe/ui/components/icons/Columns3";
import { Eye } from "next-vibe/ui/components/icons/Eye";
import { X } from "next-vibe/ui/components/icons/X";
import { Section } from "next-vibe/ui/components/section";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "next-vibe/ui/components/sheet";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import {
  createContext,
  Fragment,
  type JSX,
  type ReactNode,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import { z } from "zod";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { cn } from "../../_shared/cn";
import { EmptyListContext } from "../../_shared/empty-list";
import {
  ControlPanel,
  ControlPanelPager,
  ControlPanelSelection,
  type ControlPanelSelectionAction,
  type ControlPanelViewMode,
  ControlPanelViewSwitcher,
} from "../control-panel";
import { scopedTranslation } from "../control-panel/i18n";
import {
  collectResourceBulkActions,
  type ResourceBulkAction,
  ResourceBulkDialog,
  type ResourceRowBulkAction,
} from "./bulk-actions";
import { EmptyState, type ResourceEmptyView } from "./empty-state";
import { formatResourceSum } from "./format-collection-amount";
import { scopedTranslation as collectionTranslation } from "./i18n";
import {
  type ResourceColumnSum,
  type ResourceFooterTotals,
  resourceFooterTotals,
  type ResourceSumValue,
} from "./list-totals";
import { type ResourceRowAction, ResourceRowActions } from "./row-actions";

export interface ResourceColumnView {
  id: string;
  label: string;
  align: "start" | "end";
  /** "20" or "Yes" alone says nothing: a phone row has no header, so it adds the label. */
  labelled?: boolean;
  /** Enum badges: cards show them as an unlabeled tag row, like Odoo. */
  tag?: boolean;
  custom?: boolean;
  /**
   * The list footer sums this column (view.sums). `server` holds the
   * full-filter totals from the response; without it the page is summed.
   */
  total?: { server?: readonly ResourceColumnSum[]; selectionOnly?: true };
}

export interface ResourceRowLink {
  id: string;
  label: string;
  run: () => void;
}

export interface ResourceRowView {
  key: string;
  title: string;
  wrapTitle?: boolean;
  summary?: string;
  reference?: string;
  /** The column the reference comes from: shown once, not again as a fact. */
  referenceColumn?: string;
  /** The record has no name of its own: the title is a muted placeholder. */
  untitled?: boolean;
  /** Stable key of the row's group value; the kanban column it belongs to. */
  groupKey?: string;
  cells: Readonly<Record<string, ReactNode>>;
  /** Column ids without a value; cards leave them out. */
  empty?: readonly string[];
  /** Full text of plain text cells, shown as a tooltip when truncated. */
  cellText?: Readonly<Record<string, string>>;
  /** Group field rendered as a badge on cards. */
  badge?: ReactNode;
  open?: () => void;
  /** What the row opens is still loading. */
  opening?: boolean;
  links: readonly ResourceRowLink[];
  /** Values of the summed columns. */
  sums?: Readonly<Record<string, ResourceSumValue>>;
  /** Row actions that can run on a whole selection. */
  bulk?: readonly ResourceRowBulkAction[];
  /** The record's own actions (view.actions): row buttons and its menu. */
  actions?: readonly ResourceRowAction[];
}

export interface ResourceGroupView {
  key: string;
  label: string;
  /** Real total across every page (view.group.counts); page count otherwise. */
  count?: number;
}

export interface ResourcePagerView {
  from: number;
  to: number;
  total: number;
  onPrevious?: () => void;
  onNext?: () => void;
}

export interface ResourceWorkspaceProps {
  locale: CountryLanguage;
  title: string;
  primary?: ReactNode;
  actions?: ReactNode;
  search: ReactNode;
  pager?: ResourcePagerView;
  modes: readonly ControlPanelViewMode[];
  mode: ControlPanelViewMode;
  onModeChange: (mode: ControlPanelViewMode) => void;
  columns: readonly ResourceColumnView[];
  titleColumn?: string;
  referenceColumn?: string;
  priorityColumns?: readonly string[];
  defaultHiddenColumns?: readonly string[];
  /** Column of the group field; kanban columns and card badges already show it. */
  groupColumn?: string;
  rows: readonly ResourceRowView[];
  /** Ordered groups of the group field; drives kanban and grouped lists. */
  groups?: readonly ResourceGroupView[];
  /** List rows are grouped under collapsible group headers. */
  groupedList?: boolean;
  /** Calendar, pivot and graph views render their own body. */
  body?: ReactNode;
  /**
   * Kanban columns that load their own rows (view.group.filter). Returns the
   * column's cards; the page rows are then ignored for that column.
   */
  columnBody?: (group: ResourceGroupView) => ReactNode;
  /**
   * Kanban drag and drop (view.group.move): a card with this row key was
   * dropped on the column with this group key.
   */
  onMove?: (rowKey: string, groupKey: string) => void;
  /** Above the records, below the control panel: e.g. a quick-add line. */
  header?: ReactNode;
  summary?: ReactNode;
  afterRows?: ReactNode;
  totals?: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  hasResult: boolean;
  disabled?: boolean;
  /** The rows are every matching record, so page sums are full totals. */
  completeTotals?: boolean;
  /** Downloads the given rows with the given (visible) columns. */
  onExport?: (keys: readonly string[], columns: readonly string[]) => void;
  /** A bulk run ended; reload the list. */
  compactRowDetail?: true;
  selectionActions?: (
    keys: readonly string[],
  ) => readonly ControlPanelSelectionAction[];
  onBulkSettled?: () => void;
  /**
   * Mass edit of a selection (view.bulkEdit): the menu label and the dialog
   * for the selected keys; `close` gets the keys that changed.
   */
  bulkEdit?: {
    label: string;
    render: (
      keys: readonly string[],
      close: (succeeded: readonly string[]) => void,
    ) => ReactNode;
  };
  /** Tells "nothing yet" apart from "nothing matches". */
  empty?: ResourceEmptyView;
  /** A row action's confirm or input dialog. */
  dialog?: ReactNode;
}

/**
 * Field widgets render at body size with heavy badges; dense list cells and
 * cards tone them down to one 14px line.
 */
const cellContent =
  "[&_.text-base]:text-sm [&_.text-lg]:text-sm [&_.font-semibold]:font-medium";

function SelectBox({
  checked,
  label,
  onChange,
  className,
}: {
  checked: boolean | "indeterminate";
  label: string;
  onChange: () => void;
  className?: string;
}): JSX.Element {
  return (
    <Div
      className={cn(
        "flex size-8 shrink-0 items-center justify-center @max-2xl/rw:size-11 print:hidden",
        className,
      )}
      role="presentation"
      onClick={(event) => event.stopPropagation()}
    >
      <Checkbox
        checked={checked === true}
        aria-label={label}
        className={cn(
          "size-4 rounded-[3px] border-muted-foreground/60",
          checked === "indeterminate" && "bg-primary/40",
        )}
        onCheckedChange={onChange}
      />
    </Div>
  );
}

function LoadingRows(): JSX.Element {
  return (
    <Div aria-busy="true" className="flex flex-col divide-y">
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <Div key={index} className="flex flex-row items-center gap-4 px-4 py-3">
          <Skeleton className="size-4" />
          <Skeleton className="h-4 w-48 max-w-[40%]" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="ms-auto h-4 w-20" />
        </Div>
      ))}
    </Div>
  );
}

/** The title button of a phone row covers the row: links in it stay tappable. */
const LINKS_ABOVE_ROW =
  "[&_a]:relative [&_a]:z-10 [&_button]:relative [&_button]:z-10";

/** The focusable buttons of one row, once in the table and once on phones. */
const ROW_BUTTONS = [
  "open-table",
  "open-phone",
  "preview-table",
  "preview-phone",
] as const;
type RowButton = (typeof ROW_BUTTONS)[number];

/** Title link that keeps keyboard access to the record form. */
function RowTitle({
  id,
  row,
  onOpen = row.open,
  locale,
  className,
}: {
  id?: string;
  row: ResourceRowView;
  /** What a click does when the row has no page of its own. */
  onOpen?: () => void;
  locale: CountryLanguage;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const tone = row.untitled && "font-normal text-muted-foreground italic";
  const overflow = row.wrapTitle
    ? "whitespace-normal wrap-anywhere"
    : "truncate whitespace-nowrap";
  if (!onOpen) {
    return (
      <Span
        title={row.title}
        className={cn("block min-w-0 max-w-full", overflow, tone, className)}
      >
        {row.title}
      </Span>
    );
  }
  return (
    <Button
      id={id}
      type="button"
      variant="ghost"
      size="unset"
      className={cn(
        "block h-auto max-w-full min-w-0 justify-start rounded-sm p-0 text-start font-medium hover:bg-transparent hover:underline",
        overflow,
        tone,
        className,
      )}
      aria-label={t("open", { name: row.title })}
      title={row.title}
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
    >
      {row.title}
    </Button>
  );
}

/** Stacked cards: list view on phones and the ungrouped cards view. */
export function ResourceRecordCard({
  row,
  columns,
  titleColumn,
  groupColumn,
  locale,
  selected,
  onToggle,
  showAllFields,
}: {
  row: ResourceRowView;
  columns: readonly ResourceColumnView[];
  titleColumn?: string;
  groupColumn?: string;
  locale: CountryLanguage;
  selected?: boolean;
  onToggle?: () => void;
  showAllFields?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const shown = columns.filter(
    ({ id }) =>
      id !== titleColumn &&
      id !== groupColumn &&
      id !== row.referenceColumn &&
      !row.empty?.includes(id),
  );
  const tags = shown.filter(({ tag }) => tag);
  const facts = shown.filter(({ tag }) => !tag);
  const visibleTags = showAllFields ? tags : tags.slice(0, 4);
  const visibleFacts = showAllFields ? facts : facts.slice(0, 3);
  const draggable = useContext(KanbanDragContext);
  // A lone menu sits beside the title; a button needs its own line, or it
  // squeezes the title.
  const hasActionButton = row.actions?.some(
    (action) => action.placement === "button" && !action.destructive,
  );
  const actions = row.actions && row.actions.length > 0 && (
    <ResourceRowActions
      actions={row.actions}
      name={row.title}
      locale={locale}
      compact
    />
  );
  return (
    <Div
      className={cn(
        "flex min-w-0 flex-row items-start gap-2 rounded-md border bg-card p-3 shadow-xs transition-colors print:break-inside-avoid print:shadow-none",
        row.open && "cursor-pointer hover:border-primary/40",
        draggable && "active:cursor-grabbing",
        selected && "border-primary/50 bg-primary/5",
      )}
      data-resource-card=""
      draggable={draggable || undefined}
      onDragStart={
        draggable
          ? (event): void => {
              event.dataTransfer.setData(
                KANBAN_DRAG_TYPE,
                JSON.stringify({ key: row.key, group: row.groupKey ?? "" }),
              );
              event.dataTransfer.effectAllowed = "move";
            }
          : undefined
      }
      // The whole card opens the record; the title button keeps keyboard
      // access and the checkbox stops the click.
      onClick={row.open}
    >
      {onToggle && (
        <SelectBox
          checked={selected === true}
          label={t("selectRow", { name: row.title })}
          onChange={onToggle}
          className="-ms-1.5 -mt-1.5"
        />
      )}
      <Div className="flex min-w-0 flex-1 flex-col gap-1">
        <Div className="flex min-w-0 flex-row items-start justify-between gap-2">
          <RowTitle
            row={row}
            locale={locale}
            className={cn(
              "text-sm wrap-anywhere hyphens-auto whitespace-normal",
              showAllFields ? "overflow-visible" : "line-clamp-2",
            )}
          />
          {row.badge && (
            <Div className={cn("shrink-0", cellContent)}>{row.badge}</Div>
          )}
          {!hasActionButton && (
            <Div className="-me-1 -mt-1 shrink-0 print:hidden">{actions}</Div>
          )}
        </Div>
        {(row.reference ?? row.summary) && (
          <P className="break-words text-xs text-muted-foreground">
            {row.reference ?? row.summary}
          </P>
        )}
        {visibleTags.length > 0 && (
          <Div
            className={cn(
              "flex min-w-0 flex-row flex-wrap items-center gap-1",
              cellContent,
            )}
          >
            {visibleTags.map((column) => (
              <Fragment key={column.id}>{row.cells[column.id]}</Fragment>
            ))}
          </Div>
        )}
        {visibleFacts.map((column) => (
          <Div
            key={column.id}
            className="flex min-w-0 flex-row flex-wrap gap-x-2 gap-y-0.5 text-xs text-muted-foreground"
          >
            <Span className="shrink-0">{column.label}</Span>
            <Span
              className={cn(
                "min-w-0 text-foreground/80 [overflow-wrap:anywhere]",
                cellContent,
              )}
            >
              {row.cells[column.id]}
            </Span>
          </Div>
        ))}
        {hasActionButton && (
          <Div className="flex min-w-0 flex-row justify-end pt-1 print:hidden">
            {actions}
          </Div>
        )}
      </Div>
    </Div>
  );
}

/** Cards on a board that can move them are draggable. */
const KanbanDragContext = createContext(false);
const KANBAN_DRAG_TYPE = "application/x-vibe-resource-row";

const kanbanDragSchema = z.object({
  key: z.string(),
  group: z.string(),
});

/** The dragged card's row key and group key, or undefined for foreign drags. */
function readKanbanDrag(
  raw: string,
): { key: string; group: string } | undefined {
  try {
    const parsed = kanbanDragSchema.safeParse(JSON.parse(raw));
    if (parsed.success) {
      return parsed.data;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function Kanban({
  locale,
  groups,
  rows,
  columns,
  titleColumn,
  groupColumn,
  columnBody,
  onMove,
}: {
  locale: CountryLanguage;
  groups: readonly ResourceGroupView[];
  rows: readonly ResourceRowView[];
  columns: readonly ResourceColumnView[];
  titleColumn?: string;
  groupColumn?: string;
  columnBody?: (group: ResourceGroupView) => ReactNode;
  onMove?: ResourceWorkspaceProps["onMove"];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [over, setOver] = useState<string>();
  // Drop targets: every column, folded ones included, when cards can move.
  const dropTarget = (
    key: string,
  ): {
    onDragOver?: (event: {
      preventDefault: () => void;
      dataTransfer: { types: readonly string[]; dropEffect: string };
    }) => void;
    onDragLeave?: () => void;
    onDrop?: (event: {
      preventDefault: () => void;
      dataTransfer: { getData: (format: string) => string };
    }) => void;
  } =>
    onMove
      ? {
          onDragOver: (event): void => {
            if (!event.dataTransfer.types.includes(KANBAN_DRAG_TYPE)) {
              return;
            }
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
            setOver(key);
          },
          onDragLeave: (): void =>
            setOver((current) => (current === key ? undefined : current)),
          onDrop: (event): void => {
            event.preventDefault();
            setOver(undefined);
            const drag = readKanbanDrag(
              event.dataTransfer.getData(KANBAN_DRAG_TYPE),
            );
            if (drag && drag.group !== key) {
              onMove(drag.key, key);
            }
          },
        }
      : {};
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const byGroup = Map.groupBy(rows, (row) => row.groupKey ?? "");
  // With real totals every stage shows, in enum order; without them only the
  // stages present on this page can be shown honestly.
  const totals = groups.some((group) => group.count !== undefined);
  // Self-loading columns are exactly the groups; page rows play no part.
  const ordered: ResourceGroupView[] = columnBody
    ? [...groups]
    : [
        ...groups.filter((group) => totals || byGroup.has(group.key)),
        ...[...byGroup.keys()]
          .filter((key) => !groups.some((group) => group.key === key))
          .map((key): ResourceGroupView => ({ key, label: key })),
      ];
  return (
    <KanbanDragContext.Provider value={onMove !== undefined}>
      <Div
        className="flex min-h-0 min-w-0 flex-1 flex-row gap-3 overflow-x-auto pt-3 pb-2"
        data-resource-kanban=""
      >
        {ordered.map((group) => {
          const items = byGroup.get(group.key) ?? [];
          const total = group.count ?? items.length;
          if (total === 0 && items.length === 0) {
            return (
              <Div
                key={group.key}
                className={cn(
                  "flex w-10 shrink-0 flex-col items-center gap-2 rounded-md bg-muted/40 py-3 text-muted-foreground",
                  over === group.key && "bg-primary/10 ring-2 ring-primary/40",
                )}
                data-kanban-column=""
                data-kanban-folded=""
                {...dropTarget(group.key)}
                ariaLabel={`${group.label} (${number.format(0)})`}
              >
                <Span className="text-xs tabular-nums">{number.format(0)}</Span>
                <Span className="text-sm font-medium whitespace-nowrap [writing-mode:vertical-rl]">
                  {group.label}
                </Span>
              </Div>
            );
          }
          // Own-loading columns compare stage sizes; page columns show how much
          // of the stage this page holds.
          const largest = Math.max(
            1,
            ...ordered.map(({ count }) => count ?? 0),
          );
          const share = columnBody
            ? total / largest
            : total > 0
              ? Math.min(1, items.length / total)
              : 0;
          return (
            <Div
              key={group.key}
              className={cn(
                "flex w-72 shrink-0 flex-col gap-2 rounded-md @max-2xl/rw:w-[85%]",
                over === group.key && "bg-primary/5 ring-2 ring-primary/40",
              )}
              data-kanban-column=""
              {...dropTarget(group.key)}
            >
              <Div className="flex flex-row items-baseline justify-between gap-2 px-1">
                <P className="min-w-0 truncate text-base font-semibold">
                  {group.label}
                </P>
                <Span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                  {number.format(total)}
                </Span>
              </Div>
              <Div className="h-1 overflow-hidden rounded-full bg-primary/15">
                <Div
                  style={{
                    width: `${Math.max(share * 100, items.length || columnBody ? 4 : 0)}%`,
                    height: "100%",
                  }}
                >
                  <Div className="h-full rounded-full bg-primary/60" />
                </Div>
              </Div>
              {columnBody ? (
                columnBody(group)
              ) : items.length === 0 ? (
                <P className="rounded-md border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">
                  {t("notOnPage")}
                </P>
              ) : (
                <Div className="flex min-w-0 flex-col gap-2">
                  {items.map((row) => (
                    <ResourceRecordCard
                      key={row.key}
                      row={{ ...row, badge: undefined }}
                      columns={columns}
                      titleColumn={titleColumn}
                      groupColumn={groupColumn}
                      locale={locale}
                    />
                  ))}
                </Div>
              )}
            </Div>
          );
        })}
      </Div>
    </KanbanDragContext.Provider>
  );
}

function footerLabel(
  totals: ResourceFooterTotals,
  locale: CountryLanguage,
): string {
  const { t } = collectionTranslation.scopedT(locale);
  switch (totals.scope) {
    case "selection":
      return t("totalSelected");
    case "page":
      return t("totalPage");
    case "all":
    case "mixed":
    default:
      return t("totalAll");
  }
}

function FooterSums({
  sums,
  pageOnly,
  locale,
}: {
  sums: readonly ResourceColumnSum[];
  pageOnly: boolean;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = collectionTranslation.scopedT(locale);
  return (
    <Div className="flex flex-col items-end gap-0.5 tabular-nums">
      {sums.length === 0 ? (
        <Span className="text-muted-foreground">
          {formatResourceSum({ amount: "0" }, locale)}
        </Span>
      ) : (
        sums.map((sum) => (
          <Span
            key={sum.currency ?? ""}
            className="whitespace-nowrap"
            data-footer-sum=""
          >
            {formatResourceSum(sum, locale)}
          </Span>
        ))
      )}
      {pageOnly && (
        <Span className="text-xs font-normal text-muted-foreground">
          {t("totalPageOnly")}
        </Span>
      )}
    </Div>
  );
}

/**
 * The Odoo-pattern collection page generated from a resource view: one
 * control panel row, then a dense list, grouped list, kanban or cards.
 */
export function ResourceWorkspace({
  locale,
  title,
  compactRowDetail,
  primary,
  actions,
  search,
  pager,
  modes,
  mode,
  onModeChange,
  columns,
  titleColumn,
  referenceColumn,
  priorityColumns,
  defaultHiddenColumns,
  groupColumn,
  rows,
  groups,
  groupedList,
  body,
  columnBody,
  onMove,
  header,
  summary: collectionSummary,
  afterRows,
  totals,
  footer,
  loading,
  hasResult,
  disabled,
  completeTotals,
  onExport,
  onBulkSettled,
  selectionActions: customSelectionActions,
  bulkEdit,
  empty,
  dialog,
}: ResourceWorkspaceProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: collectionT } = collectionTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [hidden, setHidden] = useState<ReadonlySet<string>>(
    () => new Set(defaultHiddenColumns),
  );
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [previewState, setPreviewState] = useState<{
    key: string;
    sheet: boolean;
  }>();
  const listId = useId();
  const rowButtonId = (key: string, button: RowButton): string =>
    `${listId}-${button}-${key}`;
  const previewTrigger = useRef<string | undefined>(undefined);
  const previewRow =
    !body &&
    mode === "list" &&
    rows.find(({ key }) => key === previewState?.key);
  const previewDetail =
    previewRow && (previewRow.reference ?? previewRow.summary);
  const [compact, setCompact] = useState(true);
  const rowKeys = rows.map(({ key }) => key);
  const selectedRows = rows.filter(({ key }) => selected.has(key));
  const allSelected =
    rowKeys.length > 0 && selectedRows.length === rowKeys.length;
  const toggle = (key: string): void =>
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  const toggleAll = (): void =>
    setSelected(allSelected ? new Set() : new Set(rowKeys));
  const visibleColumns = columns.filter(
    ({ id }) =>
      id !== referenceColumn && (id === titleColumn || !hidden.has(id)),
  );
  const secondaryColumns = visibleColumns.filter(
    ({ id }) => id !== titleColumn,
  );
  const preferred = priorityColumns?.flatMap((key) =>
    secondaryColumns.filter(({ id }) => id === key),
  );
  const compactColumns = preferred?.length
    ? preferred
    : [
        ...secondaryColumns.filter(({ tag }) => tag),
        ...secondaryColumns.filter(({ tag, align }) => !tag && align === "end"),
        ...secondaryColumns.filter(({ tag, align }) => !tag && align !== "end"),
      ].slice(0, 3);
  // A board card shows what the view calls important; everything else is one
  // click away in the record.
  const boardColumns = preferred?.length ? preferred : visibleColumns;
  const tableColumns =
    previewRow && !previewState?.sheet
      ? visibleColumns.filter(
          ({ id }) =>
            id === titleColumn || compactColumns.some((item) => item.id === id),
        )
      : visibleColumns;
  const [bulkRun, setBulkRun] = useState<{
    action: ResourceBulkAction<ResourceRowView>;
    selectedCount: number;
  }>();
  const [bulkEditKeys, setBulkEditKeys] = useState<readonly string[]>();
  const single = selectedRows.length === 1 ? selectedRows[0] : undefined;
  const singleActions: ControlPanelSelectionAction[] = single
    ? [
        ...(single.open
          ? [
              {
                id: "open",
                label: t("open", { name: single.title }),
                run: single.open,
              },
            ]
          : []),
        ...single.links,
        ...(single.actions ?? []).map(({ id, label, run }) => ({
          id,
          label,
          run,
        })),
      ]
    : [];
  const bulkActions: ControlPanelSelectionAction[] = [
    ...(onExport
      ? [
          {
            id: "export",
            label: collectionT("bulkExport"),
            run: (): void =>
              onExport(
                selectedRows.map(({ key }) => key),
                visibleColumns.map(({ id }) => id),
              ),
          },
        ]
      : []),
    ...(bulkEdit
      ? [
          {
            id: "bulk-edit",
            label: bulkEdit.label,
            run: (): void =>
              setBulkEditKeys(selectedRows.map(({ key }) => key)),
          },
        ]
      : []),
    // One record keeps its normal action buttons, which open the form.
    ...collectResourceBulkActions(single ? [] : selectedRows).map((action) => ({
      id: `bulk:${action.id}`,
      label: action.label,
      detail:
        action.rows.length < selectedRows.length
          ? collectionT("bulkApplies", {
              count: number.format(action.rows.length),
              total: number.format(selectedRows.length),
            })
          : undefined,
      run: (): void =>
        setBulkRun({ action, selectedCount: selectedRows.length }),
    })),
  ];
  const selectionActions = [
    ...(customSelectionActions?.(selectedRows.map(({ key }) => key)) ?? []).map(
      (action, index) => ({ ...action, primary: index === 0 }),
    ),
    ...singleActions,
    ...(single
      ? []
      : bulkActions.filter(({ id }) => id.startsWith("bulk:")).slice(0, 1)),
  ];
  const columnToggle = columns.length > 2 && (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="unset"
          className="size-8 p-0 text-muted-foreground @max-lg/cp:size-11"
          aria-label={t("optionalColumns")}
          title={t("optionalColumns")}
        >
          <Columns3 className="size-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuCheckboxItem
          checked={compact}
          onCheckedChange={setCompact}
        >
          {collectionT("compactDensity")}
        </DropdownMenuCheckboxItem>
        <DropdownMenuLabel>{t("optionalColumns")}</DropdownMenuLabel>
        {columns
          .filter(({ id }) => id !== titleColumn && id !== referenceColumn)
          .map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              checked={!hidden.has(column.id)}
              onCheckedChange={(checked) =>
                setHidden((previous) => {
                  const next = new Set(previous);
                  if (checked) {
                    next.delete(column.id);
                  } else {
                    next.add(column.id);
                  }
                  return next;
                })
              }
            >
              {column.label}
            </DropdownMenuCheckboxItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const end = (
    <>
      {pager && mode !== "list" && (
        <ControlPanelPager
          locale={locale}
          from={pager.from}
          to={pager.to}
          total={pager.total}
          onPrevious={pager.onPrevious}
          onNext={pager.onNext}
          disabled={disabled}
        />
      )}
      <ControlPanelViewSwitcher
        locale={locale}
        modes={modes}
        active={mode}
        onChange={onModeChange}
      />
      {!body && mode === "list" && rows.length > 0 && columnToggle}
    </>
  );

  /** No row is dead: one without a page of its own shows its details. */
  const openRow =
    (row: ResourceRowView, sheet: boolean): (() => void) =>
    () => {
      if (row.open) {
        row.open();
      } else if (row.opening) {
        setEarlyClick({ key: row.key, sheet });
      } else {
        openPreview(row, sheet);
      }
    };

  const previewButton = (row: ResourceRowView, sheet: boolean): ReactNode => (
    <Button
      type="button"
      variant="ghost"
      size="unset"
      className="relative z-10 size-9 shrink-0 text-muted-foreground hover:text-primary print:hidden"
      id={rowButtonId(row.key, sheet ? "preview-phone" : "preview-table")}
      aria-label={collectionT("previewRecord", { name: row.title })}
      aria-expanded={previewRow === row}
      onClick={(event) => {
        event.stopPropagation();
        openPreview(row, sheet);
      }}
    >
      <Eye className="size-4" aria-hidden="true" />
    </Button>
  );

  const openPreview = (row: ResourceRowView, sheet: boolean): void => {
    previewTrigger.current = rowButtonId(
      row.key,
      sheet ? "preview-phone" : "preview-table",
    );
    setPreviewState((previous) =>
      previous?.key === row.key ? undefined : { key: row.key, sheet },
    );
  };

  // A click before the destinations have loaded runs as soon as they have.
  const [earlyClick, setEarlyClick] = useState<{
    key: string;
    sheet: boolean;
  }>();
  const clickedRow = rows.find(({ key }) => key === earlyClick?.key);
  const runEarlyClick = useEffectEvent((): void => {
    if (earlyClick && clickedRow) {
      setEarlyClick(undefined);
      openRow(clickedRow, earlyClick.sheet)();
    }
  });
  const earlyClickReady = Boolean(clickedRow) && !clickedRow?.opening;
  useEffect(() => {
    if (earlyClickReady) {
      runEarlyClick();
    }
  }, [earlyClickReady]);

  const closePreview = (): void => {
    setPreviewState(undefined);
    if (previewTrigger.current) {
      getElementById(previewTrigger.current)?.focus();
    }
  };

  /** J and K move between rows, Escape closes the preview beside the list. */
  const handleRowKeys = (event: DivKeyboardEvent): void => {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    ) {
      return;
    }
    if (event.key === "Escape" && previewRow && !previewState?.sheet) {
      event.preventDefault();
      closePreview();
      return;
    }
    const pressed = event.key.toLowerCase();
    const step = pressed === "j" ? 1 : pressed === "k" ? -1 : 0;
    const focused = event.target.closest?.("button")?.id;
    const button = ROW_BUTTONS.find((name) =>
      focused?.startsWith(rowButtonId("", name)),
    );
    if (!step || !button) {
      return;
    }
    const at = rowKeys.findIndex((key) => rowButtonId(key, button) === focused);
    const next = rowKeys[at + step];
    if (at >= 0 && next) {
      event.preventDefault();
      getElementById(rowButtonId(next, button))?.focus();
    }
  };

  const runFromPreview = (action: () => void): void => {
    if (previewState?.sheet) {
      previewTrigger.current = undefined;
      setPreviewState(undefined);
    }
    action();
  };

  /** Keep the column label with each figure when the table header is hidden. */
  const phoneAmounts = (row: ResourceRowView): ResourceColumnView[] =>
    compactColumns
      .filter(
        ({ tag, align, id }) =>
          (tag || align === "end") && !row.empty?.includes(id),
      )
      .slice(0, preferred?.length ? 3 : 2)
      .map((column) => ({ ...column, labelled: !column.tag }));

  const previewBody = (row: ResourceRowView): ReactNode => {
    // The next step of the record is the one main button. Its other actions
    // and links stay quiet below it, never a second time.
    const next = row.actions?.find(
      ({ placement, destructive }) => placement === "button" && !destructive,
    );
    const others = (row.actions ?? []).filter((action) => action !== next);
    const plain = secondaryColumns.filter(({ custom }) => !custom);
    // Without a page of its own this is all there is to read.
    const facts = (
      !row.open ? plain : priorityColumns ? compactColumns : plain.slice(0, 8)
    ).filter(({ id }) => !row.empty?.includes(id));
    const customFacts = previewState?.sheet
      ? secondaryColumns.filter(({ custom }) => custom)
      : [];
    return (
      <Div className="flex min-w-0 flex-col gap-4 p-4">
        <Div className="flex min-w-0 flex-col divide-y">
          {[...facts, ...customFacts].map((column) => (
            <Div
              key={column.id}
              className="flex min-w-0 items-start justify-between gap-3 py-2 text-sm"
            >
              <Span className="shrink-0 text-muted-foreground">
                {column.label}
              </Span>
              <Div className="min-w-0 break-words text-end [&_*]:text-sm">
                {row.cells[column.id]}
              </Div>
            </Div>
          ))}
        </Div>
        <Div className="flex min-w-0 flex-col gap-2">
          {next && (
            <Button
              className="w-full whitespace-normal"
              onClick={() => runFromPreview(next.run)}
            >
              {next.label}
            </Button>
          )}
          {row.open && (
            <Button
              variant={next ? "outline" : "default"}
              aria-label={t("open", { name: row.title })}
              className="w-full"
              onClick={() => {
                if (row.open) {
                  runFromPreview(row.open);
                }
              }}
            >
              {collectionT("openFromPreview")}
            </Button>
          )}
        </Div>
        {(others.length > 0 || row.links.length > 0) && (
          <Div className="flex min-w-0 flex-col items-start gap-1 border-t pt-3">
            {others.map(({ id, label, destructive, run }) => (
              <Button
                key={id}
                variant="link"
                size="unset"
                className={cn(
                  "min-h-8 max-w-full whitespace-normal text-start text-sm",
                  destructive && "text-destructive",
                )}
                onClick={() => runFromPreview(run)}
              >
                {label}
              </Button>
            ))}
            {row.links.map((link) => (
              <Button
                key={link.id}
                variant="link"
                size="unset"
                className="min-h-8 max-w-full whitespace-normal text-start text-sm"
                onClick={() => runFromPreview(link.run)}
              >
                {link.label}
              </Button>
            ))}
          </Div>
        )}
      </Div>
    );
  };

  const renderRow = (row: ResourceRowView): JSX.Element => {
    const isSelected = selected.has(row.key);
    return (
      <TableRow
        key={row.key}
        tabIndex={-1}
        onClick={openRow(row, false)}
        className={cn(
          "cursor-pointer border-b border-border/70 hover:bg-muted/60",
          compact ? "h-10" : "h-14",
          (isSelected || previewRow === row) &&
            "bg-primary/5 hover:bg-primary/10",
        )}
      >
        <TableCell className="w-10 px-2 py-0">
          <SelectBox
            checked={isSelected}
            label={t("selectRow", { name: row.title })}
            onChange={() => toggle(row.key)}
          />
        </TableCell>
        {tableColumns.map((column) => (
          <TableCell
            key={column.id}
            className={cn(
              // Beside an open preview long texts give way, so that the last
              // column is not hidden under the row's buttons.
              previewRow && !previewState?.sheet
                ? "max-w-[11rem]"
                : "max-w-[22rem]",
              "px-2 py-1.5 text-sm",
              column.align === "end" && "text-end tabular-nums",
              column.id !== titleColumn && "text-foreground/90",
            )}
          >
            {column.id === titleColumn ? (
              <Div className="min-w-0">
                <RowTitle
                  id={rowButtonId(row.key, "open-table")}
                  row={row}
                  onOpen={openRow(row, false)}
                  locale={locale}
                  className="font-semibold"
                />
                {(row.reference ??
                  (compactRowDetail ? undefined : row.summary)) && (
                  <Span className="block text-xs text-muted-foreground wrap-anywhere">
                    {row.reference ?? row.summary}
                  </Span>
                )}
              </Div>
            ) : (
              <Div
                title={row.cellText?.[column.id]}
                className={cn(
                  // One line per cell; what somebody has to act on wraps.
                  "min-w-0 truncate has-[[data-wrap]]:whitespace-normal [&_*]:max-w-full [&_:not([data-wrap],[data-wrap]_*)]:truncate",
                  cellContent,
                )}
              >
                {row.cells[column.id]}
              </Div>
            )}
          </TableCell>
        ))}
        <TableCell className="sticky right-0 w-10 bg-card px-1 py-0">
          <Div className="ml-auto flex w-max flex-row items-center justify-end gap-1">
            {row.actions && (
              <ResourceRowActions
                actions={row.actions}
                name={row.title}
                locale={locale}
              />
            )}
            {previewButton(row, false)}
          </Div>
        </TableCell>
      </TableRow>
    );
  };

  const groupRows = (): {
    group: ResourceGroupView;
    items: ResourceRowView[];
  }[] => {
    const byGroup = Map.groupBy(rows, (row) => row.groupKey ?? "");
    const ordered = [
      ...(groups ?? []).filter((group) => byGroup.has(group.key)),
      ...[...byGroup.keys()]
        .filter((key) => !(groups ?? []).some((group) => group.key === key))
        .map((key): ResourceGroupView => ({ key, label: key })),
    ];
    return ordered.map((group) => ({
      group,
      items: byGroup.get(group.key) ?? [],
    }));
  };
  const listGroups = groupedList && groups ? groupRows() : undefined;
  const groupToggle = (
    group: ResourceGroupView,
    count: number,
  ): JSX.Element => {
    const isCollapsed = collapsed.has(group.key);
    const Chevron = isCollapsed ? ChevronRight : ChevronDown;
    return (
      <Button
        type="button"
        variant="ghost"
        size="unset"
        aria-expanded={!isCollapsed}
        className="h-9 w-full justify-start gap-1.5 rounded-none px-3 text-sm font-semibold @max-2xl/rw:h-11"
        onClick={() =>
          setCollapsed((previous) => {
            const next = new Set(previous);
            if (next.has(group.key)) {
              next.delete(group.key);
            } else {
              next.add(group.key);
            }
            return next;
          })
        }
      >
        <Chevron className="size-4 shrink-0" aria-hidden="true" />
        <Span className="min-w-0 truncate">{group.label}</Span>
        <Span className="font-normal text-muted-foreground tabular-nums">
          ({number.format(group.count ?? count)})
        </Span>
      </Button>
    );
  };
  // Two plain facts under the title: a due date or a warehouse decides what to
  // do as often as the customer does.
  const phoneFacts = (row: ResourceRowView): typeof secondaryColumns =>
    (preferred?.length ? preferred : secondaryColumns)
      .filter(
        ({ tag, align, id }) =>
          !tag && align === "start" && !row.empty?.includes(id),
      )
      .slice(0, 2);
  const phoneReference = (row: ResourceRowView): JSX.Element | null => {
    const summary = [row.reference, row.summary].filter(Boolean).join(" · ");
    return summary ? (
      <Span className="max-w-full wrap-anywhere text-xs text-muted-foreground">
        {summary}
      </Span>
    ) : null;
  };
  const renderCompactRow = (row: ResourceRowView): JSX.Element => (
    <Div
      key={row.key}
      className="relative grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-1 px-2 py-2 first:rounded-t-xl last:rounded-b-xl"
      data-resource-card=""
    >
      <SelectBox
        checked={selected.has(row.key)}
        label={t("selectRow", { name: row.title })}
        onChange={() => toggle(row.key)}
        className="relative z-10 col-start-1 row-start-1"
      />
      <Div className="col-start-2 row-start-1 flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-0.5">
        <Button
          id={rowButtonId(row.key, "open-phone")}
          type="button"
          variant="ghost"
          size="unset"
          aria-label={t("open", { name: row.title })}
          className="flex h-auto w-full min-w-0 flex-col items-start justify-center gap-0.5 p-0 text-start whitespace-normal after:absolute after:inset-0"
          onClick={openRow(row, true)}
        >
          <Span
            className={cn(
              "max-w-full font-semibold wrap-anywhere",
              row.untitled && "font-normal text-muted-foreground italic",
            )}
          >
            {row.title}
          </Span>
          {phoneReference(row)}
        </Button>
        {row.actions
          ?.filter(({ showOnPhone, phoneIcon }) => showOnPhone && !phoneIcon)
          .map((action) => (
            <Button
              key={action.id}
              type="button"
              variant="outline"
              size="sm"
              className="relative z-10 min-h-9 self-start whitespace-normal"
              onClick={action.run}
            >
              {action.label}
            </Button>
          ))}
        {phoneFacts(row).length > 0 && (
          <Div
            className={cn(
              "flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground [&_*]:text-xs",
              LINKS_ABOVE_ROW,
            )}
          >
            {phoneFacts(row).map(({ id, label, labelled }) => (
              <Div key={id} className="min-w-0 wrap-anywhere">
                {labelled && <Span>{`${label}: `}</Span>}
                {row.cells[id]}
              </Div>
            ))}
          </Div>
        )}
      </Div>
      <Div
        className={cn(
          "col-start-2 col-end-4 row-start-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1",
          LINKS_ABOVE_ROW,
        )}
      >
        {phoneAmounts(row).map(({ id, label, labelled }) => (
          <Div
            key={id}
            className="min-w-0 text-xs tabular-nums wrap-anywhere [&_*]:max-w-full [&_*]:whitespace-normal"
          >
            {labelled && (
              <Span className="text-muted-foreground">{`${label} `}</Span>
            )}
            {row.cells[id]}
          </Div>
        ))}
      </Div>
      <Div className="relative z-10 col-start-3 row-start-1 flex items-center gap-1">
        {row.actions && (
          <ResourceRowActions
            actions={row.actions.filter(
              ({ showOnPhone, phoneIcon }) =>
                showOnPhone === true && phoneIcon !== undefined,
            )}
            name={row.title}
            locale={locale}
            phone
          />
        )}
        {previewButton(row, true)}
      </Div>
    </Div>
  );

  const totalColumns = tableColumns.filter(({ total }) => total);
  const footerTotals = resourceFooterTotals({
    columns: totalColumns.map(({ id, total }) => ({
      id,
      server: total?.server,
      selectionOnly: total?.selectionOnly,
    })),
    rows,
    selected,
    complete: completeTotals === true,
  });
  const footerText = footerTotals && footerLabel(footerTotals, locale);
  const pageOnly = (id: string): boolean =>
    footerTotals?.scope === "mixed" && footerTotals.cells[id]?.scope === "page";
  const firstColumn = tableColumns[0];
  const labelInFirst = firstColumn !== undefined && !firstColumn.total;
  const tableFooter = footerTotals && (
    <TableFooter className="sticky bottom-0 z-10 border-t-2 bg-muted/60 font-semibold">
      <TableRow className="h-10 hover:bg-transparent" data-resource-totals="">
        <TableCell className="w-10 px-2 py-1.5">
          {!labelInFirst && <Span className="sr-only">{footerText}</Span>}
        </TableCell>
        {tableColumns.map((column, index) => {
          const cell = footerTotals.cells[column.id];
          return (
            <TableCell
              key={column.id}
              className={cn(
                "px-2 py-1.5 text-sm",
                column.total && "text-end align-top",
              )}
            >
              {index === 0 && labelInFirst ? (
                <Span className="whitespace-nowrap">{footerText}</Span>
              ) : cell ? (
                <FooterSums
                  sums={cell.sums}
                  pageOnly={pageOnly(column.id)}
                  locale={locale}
                />
              ) : null}
            </TableCell>
          );
        })}
        <TableCell className="w-10 p-0" />
      </TableRow>
    </TableFooter>
  );
  const selectedSums = totalColumns
    .map(({ id, label }) => ({
      id,
      label,
      sums: footerTotals?.cells[id]?.sums ?? [],
    }))
    .filter(({ sums }) => sums.length > 0)
    .map(({ id, label, sums }) => (
      <Span key={id} className="inline-flex items-baseline gap-1.5 text-sm">
        <Span className="text-muted-foreground">{label}</Span>
        <Span className="font-semibold">
          <FooterSums sums={sums} pageOnly={false} locale={locale} />
        </Span>
      </Span>
    ));
  const selectionBar = selectedRows.length > 0 && (
    <Div className="sticky bottom-0 z-20 mt-2 min-w-0 rounded-t-xl border border-primary/40 bg-card p-2 shadow-lg print:hidden">
      <ControlPanelSelection
        locale={locale}
        count={selectedRows.length}
        onClear={() => setSelected(new Set())}
        actions={selectionActions}
        bulk={bulkActions.filter(
          ({ id }) => !selectionActions.some((shown) => shown.id === id),
        )}
        bulkLabel={collectionT("bulkActions")}
        selectAll={
          allSelected
            ? undefined
            : {
                label: collectionT("selectAllOnPage", {
                  count: number.format(rowKeys.length),
                }),
                run: (): void => setSelected(new Set(rowKeys)),
              }
        }
        sums={selectedSums}
      />
    </Div>
  );
  const compactTotals = footerTotals && (
    <Div
      className="flex min-w-0 flex-col gap-1 bg-muted/40 px-3 py-2 text-sm"
      data-resource-totals-compact=""
    >
      {(totalColumns.length > 1 || footerTotals.scope !== "all") && (
        <Span className="font-semibold">{footerText}</Span>
      )}
      {totalColumns.map((column) => {
        const cell = footerTotals.cells[column.id];
        return (
          <Div
            key={column.id}
            className="flex min-w-0 flex-row items-start justify-between gap-3"
          >
            <Span
              className={
                totalColumns.length > 1
                  ? "text-muted-foreground"
                  : "font-semibold"
              }
            >
              {column.label}
            </Span>
            {cell && (
              <FooterSums
                sums={cell.sums}
                pageOnly={pageOnly(column.id)}
                locale={locale}
              />
            )}
          </Div>
        );
      })}
    </Div>
  );

  const list = (
    <>
      <Div
        className="hidden min-w-0 overflow-hidden rounded-xl border bg-card @2xl/rw:block print:hidden"
        data-resource-list=""
      >
        <Table className="text-sm" scrollLabel={title}>
          <TableHeader className="sticky top-0 z-10 bg-muted/50">
            <TableRow className="h-10 border-b hover:bg-transparent">
              <TableHead className="w-10 px-2">
                <SelectBox
                  checked={
                    allSelected
                      ? true
                      : selectedRows.length > 0
                        ? "indeterminate"
                        : false
                  }
                  label={t("selectAll")}
                  onChange={toggleAll}
                />
              </TableHead>
              {tableColumns.map((column) => (
                <TableHead
                  key={column.id}
                  className={cn(
                    "h-10 px-2 text-sm font-medium text-foreground",
                    column.align === "end" && "text-end",
                  )}
                >
                  {column.label}
                </TableHead>
              ))}
              <TableHead className="sticky right-0 w-10 bg-card px-1 before:absolute before:inset-0 before:bg-muted/50 text-end" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {listGroups
              ? listGroups.map(({ group, items }) => (
                  <Fragment key={group.key}>
                    <TableRow className="h-9 border-b bg-muted/40 hover:bg-muted/60">
                      <TableCell
                        colSpan={tableColumns.length + 2}
                        className="p-0"
                      >
                        {groupToggle(group, items.length)}
                      </TableCell>
                    </TableRow>
                    {!collapsed.has(group.key) && items.map(renderRow)}
                  </Fragment>
                ))
              : rows.map(renderRow)}
          </TableBody>
          {tableFooter}
        </Table>
      </Div>
      <Div
        className="flex min-w-0 flex-col divide-y overflow-hidden rounded-xl border bg-card @2xl/rw:hidden print:block print:space-y-2"
        data-resource-list-compact=""
      >
        {listGroups
          ? listGroups.map(({ group, items }) => (
              <Div
                key={group.key}
                className="flex min-w-0 flex-col gap-2 print:block print:space-y-2"
              >
                <Div className="rounded-md border bg-muted/40">
                  {groupToggle(group, items.length)}
                </Div>
                {!collapsed.has(group.key) && items.map(renderCompactRow)}
              </Div>
            ))
          : rows.map(renderCompactRow)}
        {compactTotals}
      </Div>
    </>
  );

  const hasIndependentColumns = mode === "group" && groups && columnBody;
  const showEmpty =
    !body &&
    (!loading || hasResult) &&
    rows.length === 0 &&
    (!hasIndependentColumns || groups?.every(({ count }) => count === 0));
  const content = body ? (
    <Div className="min-w-0">{body}</Div>
  ) : showEmpty ? (
    <EmptyState locale={locale} empty={empty} />
  ) : mode === "group" && groups && columnBody ? (
    <Kanban
      locale={locale}
      groups={groups}
      rows={[]}
      columns={boardColumns}
      titleColumn={titleColumn}
      groupColumn={groupColumn}
      columnBody={columnBody}
      onMove={onMove}
    />
  ) : loading && rows.length === 0 ? (
    <LoadingRows />
  ) : mode === "group" && groups ? (
    <Kanban
      locale={locale}
      groups={groups}
      rows={rows}
      columns={boardColumns}
      titleColumn={titleColumn}
      groupColumn={groupColumn}
      columnBody={columnBody}
      onMove={onMove}
    />
  ) : mode === "cards" ? (
    <Div className="grid min-w-0 grid-cols-1 gap-2 @2xl/rw:grid-cols-2 @5xl/rw:grid-cols-3 @7xl/rw:grid-cols-4">
      {rows.map((row) => (
        <ResourceRecordCard
          key={row.key}
          row={row}
          columns={visibleColumns}
          titleColumn={titleColumn}
          groupColumn={groupColumn}
          locale={locale}
        />
      ))}
    </Div>
  ) : (
    list
  );

  return (
    <Div
      data-resource-workspace=""
      className="@container/rw flex w-full min-w-0 flex-1 flex-col"
    >
      <ControlPanel
        locale={locale}
        title={title}
        primary={
          showEmpty && empty && !empty.filtered && empty.action
            ? undefined
            : primary
        }
        actions={actions}
        center={search}
        end={end}
        below={
          totals ? (
            <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {totals}
            </Div>
          ) : undefined
        }
      />
      <Div
        className={cn(
          "flex min-h-0 min-w-0 flex-1 flex-col transition-opacity",
          loading && rows.length > 0 && "opacity-60",
        )}
        {...{ "aria-busy": loading === true }}
      >
        {header}
        {collectionSummary && (
          <EmptyListContext.Provider value={showEmpty}>
            <Div className="mb-3 empty:hidden">{collectionSummary}</Div>
          </EmptyListContext.Provider>
        )}
        <Div
          className={cn(
            "min-w-0",
            previewRow &&
              !previewState?.sheet &&
              "grid items-start gap-4 @4xl/rw:grid-cols-[minmax(0,1fr)_19rem]",
          )}
          onKeyDown={handleRowKeys}
        >
          {content}
          {previewRow && !previewState?.sheet && (
            <Section
              className="min-w-0 overflow-hidden rounded-xl border bg-card @4xl/rw:sticky @4xl/rw:top-2"
              ariaLabel={previewRow.title}
            >
              <Div className="flex items-center justify-between gap-2 border-b px-4 py-2">
                <Div className="min-w-0">
                  <P className="break-words font-semibold">
                    {previewRow.title}
                  </P>
                  {previewDetail && (
                    <P className="break-words text-xs text-muted-foreground">
                      {previewDetail}
                    </P>
                  )}
                </Div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={collectionT("closePreview")}
                  onClick={closePreview}
                >
                  <X className="size-4" />
                </Button>
              </Div>
              {previewBody(previewRow)}
            </Section>
          )}
        </Div>
        {selectionBar}
        {mode === "list" && pager && (
          <Div className="flex justify-end py-2">
            <ControlPanelPager locale={locale} {...pager} disabled={disabled} />
          </Div>
        )}
        {afterRows}
        {previewRow && previewState?.sheet && (
          <Sheet
            open
            onOpenChange={(open) => {
              if (!open) {
                setPreviewState(undefined);
              }
            }}
          >
            <SheetContent
              side="bottom"
              className="max-h-[85dvh] overflow-y-auto rounded-t-xl p-0"
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                if (previewTrigger.current) {
                  getElementById(previewTrigger.current)?.focus();
                }
              }}
            >
              <SheetTitle>
                <Span className="block px-4 pt-4 pe-12">
                  {previewRow.title}
                </Span>
              </SheetTitle>
              {previewDetail && (
                <P className="px-4 text-xs break-words text-muted-foreground">
                  {previewDetail}
                </P>
              )}
              <SheetDescription>
                <Span className="sr-only">
                  {collectionT("previewRecord", { name: previewRow.title })}
                </Span>
              </SheetDescription>
              {previewBody(previewRow)}
            </SheetContent>
          </Sheet>
        )}
      </Div>
      {footer}
      {dialog}
      {bulkEdit &&
        bulkEditKeys &&
        bulkEdit.render(bulkEditKeys, (succeeded) => {
          setBulkEditKeys(undefined);
          // Records that did not change stay selected, ready for another try.
          setSelected((previous) => {
            const next = new Set(previous);
            for (const key of succeeded) {
              next.delete(key);
            }
            return next;
          });
        })}
      {bulkRun && (
        <ResourceBulkDialog
          action={bulkRun.action}
          selectedCount={bulkRun.selectedCount}
          locale={locale}
          onSettled={() => onBulkSettled?.()}
          onClose={(succeeded) => {
            setBulkRun(undefined);
            // Failed records stay selected, ready for another try.
            setSelected((previous) => {
              const next = new Set(previous);
              for (const key of succeeded) {
                next.delete(key);
              }
              return next;
            });
          }}
        />
      )}
    </Div>
  );
}
