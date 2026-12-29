"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Label } from "next-vibe/ui/components/label";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import type { JSX, ReactNode } from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import type { SenseTableQuery, SenseTableRow } from "./schema";
import type { SenseTableT } from "./toolbar";
import type {
  SenseTableColumn,
  SenseTableProps,
  SenseTableRowIdentity,
  SenseTableSelection,
} from "./widget";

export function SenseTableSelectionControl({
  id,
  selection,
  disabled,
  showLabel,
  busy,
}: {
  id: string;
  selection: SenseTableSelection;
  disabled?: boolean;
  showLabel?: boolean;
  busy?: boolean;
}): JSX.Element {
  const unavailable = busy ?? false;
  return (
    <Div className="flex shrink-0 flex-row items-center gap-2">
      <Checkbox
        id={id}
        disabled={disabled}
        checked={selection.checked}
        onCheckedChange={() => {
          if (!unavailable) {
            selection.onChange();
          }
        }}
        {...{ "aria-disabled": unavailable || disabled }}
        className="relative size-6 @max-lg:after:absolute @max-lg:after:-inset-2.5 @max-lg:after:content-['']"
      />
      <Label
        htmlFor={id}
        className={showLabel ? "min-h-11 content-center text-sm" : "sr-only"}
      >
        {selection.label}
      </Label>
    </Div>
  );
}

interface RowPresentation {
  row: SenseTableRow;
  values: readonly { column: SenseTableColumn; text: string }[];
  selection?: SenseTableSelection;
  identity?: SenseTableRowIdentity;
}

function RowIdentity({
  identity,
  compact,
  disabled,
  busy,
  collection,
}: {
  identity: SenseTableRowIdentity;
  compact: boolean;
  disabled?: boolean;
  busy: boolean;
  collection: boolean;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-1 flex-col items-start [overflow-wrap:anywhere]">
      {identity.open ? (
        <Button
          id={identity.open.id(compact)}
          type="button"
          variant="link"
          disabled={disabled}
          aria-label={identity.open.label}
          {...{ "aria-disabled": busy || disabled }}
          onClick={() => {
            if (!busy) {
              identity.open?.run();
            }
          }}
          className={cn(
            "h-auto min-h-11 max-w-full justify-start whitespace-normal px-0 text-start leading-snug",
            collection &&
              "font-semibold text-foreground hover:text-primary @lg:min-h-7",
          )}
        >
          {identity.title}
        </Button>
      ) : (
        <Span className="py-2 text-sm font-medium">{identity.title}</Span>
      )}
      {compact && identity.detail && (
        <Span
          className={cn(
            "text-muted-foreground",
            collection ? "pb-1 text-xs" : "text-sm",
          )}
        >
          {identity.detail}
        </Span>
      )}
      {compact && !collection && identity.summary}
    </Div>
  );
}

export function SenseTableRows({
  id,
  appearance,
  t,
  rows,
  columns,
  identityColumn,
  numberFormat,
  onRowClick,
  rowButtonId,
  rowIdentity,
  renderCell,
  cards,
  rowSelection,
  rowsDisabled,
  pageSelection,
  sort,
  isLoading,
  emptyAction,
  emptyHint,
}: Pick<
  SenseTableProps,
  | "appearance"
  | "columns"
  | "onRowClick"
  | "rowButtonId"
  | "rowIdentity"
  | "renderCell"
  | "rowSelection"
  | "rowsDisabled"
  | "pageSelection"
  | "isLoading"
  | "emptyAction"
> & {
  id: string;
  t: SenseTableT;
  rows: readonly SenseTableRow[];
  identityColumn?: string;
  numberFormat: Intl.NumberFormat;
  sort?: SenseTableQuery["sort"];
  cards?: boolean;
  emptyHint?: string;
}): JSX.Element {
  const collection = appearance === "collection";
  const formatCell = (row: SenseTableRow, column: SenseTableColumn): string => {
    const cell = Object.hasOwn(row.cells, column.id)
      ? (row.cells[column.id] ?? null)
      : null;
    if (column.format) {
      return column.format(cell);
    }
    if (cell === null) {
      return t("missing");
    }
    if (typeof cell === "boolean") {
      return t(cell ? "yes" : "no");
    }
    return typeof cell === "number" ? numberFormat.format(cell) : cell;
  };
  const displayRows: RowPresentation[] = rows.map((row) => ({
    row,
    identity: rowIdentity?.(row),
    selection: rowSelection?.(row),
    values: columns.map((column) => ({
      column,
      text: formatCell(row, column),
    })),
  }));
  const rowControls = (
    { row, identity, selection, values }: RowPresentation,
    compact: boolean,
  ): JSX.Element => {
    const title =
      values.find(({ column }) => column.id === identityColumn)?.text ??
      values[0]?.text;
    const preview = identity?.peek;
    return (
      <Div className="flex min-w-0 flex-row items-center gap-2">
        {selection && (
          <SenseTableSelectionControl
            id={`${id}-${compact ? "card" : "table"}-select-${row.key}`}
            selection={selection}
            disabled={rowsDisabled}
            busy={isLoading}
          />
        )}
        {identity && (
          <RowIdentity
            identity={identity}
            compact={compact}
            disabled={rowsDisabled}
            busy={isLoading ?? false}
            collection={collection}
          />
        )}
        {preview && (
          <Button
            id={preview.id(compact)}
            type="button"
            size="sm"
            variant={collection && !compact ? "ghost" : "outline"}
            disabled={rowsDisabled}
            aria-label={preview.label}
            title={collection && !compact ? preview.label : undefined}
            aria-expanded={collection ? identity?.active : undefined}
            className={cn(
              "min-h-11 shrink-0",
              collection &&
                !compact &&
                "w-11 p-0 text-muted-foreground hover:text-foreground",
              collection && compact && "px-2.5 text-xs",
            )}
            {...{ "aria-disabled": isLoading || rowsDisabled }}
            onClick={() => {
              if (!isLoading) {
                preview.run();
              }
            }}
          >
            {collection && !compact ? (
              <ChevronRight className="size-4" aria-hidden="true" />
            ) : (
              t("peek")
            )}
          </Button>
        )}
        {!identity && onRowClick && (
          <Button
            id={rowButtonId?.(row, compact)}
            type="button"
            variant={compact ? "outline" : "link"}
            disabled={rowsDisabled}
            className="h-auto min-h-11 max-w-full whitespace-normal text-start [overflow-wrap:anywhere]"
            aria-label={title ? t("openNamed", { value: title }) : t("open")}
            onClick={() => onRowClick(row)}
          >
            {compact ? t("open") : title || t("open")}
          </Button>
        )}
      </Div>
    );
  };

  const controlsColumn =
    columns.find(({ id: columnId }) => columnId === identityColumn)?.id ??
    columns[0]?.id;
  const compact = (
    <Div
      data-collection-rows={collection ? "cards" : undefined}
      className={
        cards
          ? "grid min-w-0 gap-2 @lg:grid-cols-2 @4xl:grid-cols-3"
          : collection
            ? "flex min-w-0 flex-col divide-y overflow-hidden rounded-lg border bg-card"
            : "flex min-w-0 flex-col gap-2"
      }
    >
      {displayRows.map((entry) => (
        <Div
          key={entry.row.key}
          className={cn(
            "flex min-w-0 flex-col gap-2 px-3 py-2",
            !collection || cards ? "rounded-lg border bg-card" : "px-4",
            collection && entry.identity?.active && "bg-primary/10",
            collection &&
              "focus-within:relative focus-within:z-10 focus-within:ring-2 focus-within:ring-inset focus-within:ring-ring",
          )}
        >
          {!entry.identity && (
            <DetailGrid columns={2}>
              {entry.values.map(({ column, text }) => (
                <DetailField
                  key={column.id}
                  label={column.label}
                  value={renderCell?.(entry.row, column) ?? text}
                />
              ))}
            </DetailGrid>
          )}
          {(entry.identity || entry.selection || onRowClick) &&
            rowControls(entry, true)}
          {collection && entry.identity?.summary && (
            <Div className="min-w-0 pb-1 text-xs text-muted-foreground">
              {entry.identity.summary}
            </Div>
          )}
        </Div>
      ))}
    </Div>
  );
  const cells = (
    entry: RowPresentation,
  ): { column: SenseTableColumn; content: ReactNode }[] =>
    entry.values.map(({ column, text }) => ({
      column,
      content:
        column.id === controlsColumn &&
        (entry.identity || entry.selection || onRowClick) ? (
          <>
            {rowControls(entry, false)}
            {!entry.identity && !onRowClick && text}
          </>
        ) : (
          (renderCell?.(entry.row, column) ?? text)
        ),
    }));

  if (!rowIdentity || columns.length === 0) {
    return (
      <RecordTable
        label={t("table")}
        columns={columns}
        rows={displayRows.map((entry) => ({
          id: entry.row.key,
          cells: Object.fromEntries(
            cells(entry).map(({ column, content }) => [column.id, content]),
          ),
        }))}
        empty={{ title: t("empty"), message: emptyHint, action: emptyAction }}
        compact={compact}
      />
    );
  }
  if (rows.length === 0) {
    return (
      <EmptyBlock
        size="page"
        className="rounded-lg border bg-card"
        title={t("empty")}
        message={emptyHint}
        action={emptyAction}
      />
    );
  }
  if (cards) {
    return compact;
  }
  const wide = columns.length > 4;
  return (
    <>
      <Div
        data-collection-rows={collection ? "table" : undefined}
        className={wide ? "hidden @2xl:block" : "hidden @lg:block"}
      >
        <Div className="min-w-0 rounded-lg border bg-card">
          <Table scrollLabel={t("table")}>
            <TableHeader className={collection ? "bg-card" : "bg-muted/30"}>
              <TableRow>
                {columns.map(({ id: column, label, numeric }) => (
                  <TableHead
                    key={column}
                    aria-sort={
                      sort?.column === column
                        ? sort.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                    className={
                      numeric
                        ? "px-3 py-2 text-end font-semibold"
                        : "px-3 py-2 font-semibold"
                    }
                  >
                    <Div
                      className={
                        numeric
                          ? "flex flex-row items-center justify-end gap-2"
                          : "flex flex-row items-center gap-2"
                      }
                    >
                      {pageSelection && column === controlsColumn && (
                        <SenseTableSelectionControl
                          id={`${id}-table-select-page`}
                          selection={pageSelection}
                          busy={isLoading}
                          disabled={rowsDisabled}
                        />
                      )}
                      <Span>{label}</Span>
                    </Div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayRows.map((entry) => (
                <TableRow
                  key={entry.row.key}
                  className={cn(
                    "h-10",
                    collection &&
                      entry.identity?.active &&
                      "bg-primary/10 hover:bg-primary/10",
                  )}
                >
                  {cells(entry).map(({ column, content }) => (
                    <TableCell
                      key={column.id}
                      className={
                        column.numeric
                          ? "whitespace-nowrap px-3 text-end tabular-nums"
                          : column.nowrap
                            ? "whitespace-nowrap px-3"
                            : "max-w-112 whitespace-normal px-3 [overflow-wrap:break-word]"
                      }
                    >
                      {content}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Div>
      </Div>
      <Div className={wide ? "min-w-0 @2xl:hidden" : "min-w-0 @lg:hidden"}>
        {compact}
      </Div>
    </>
  );
}
