"use client";

import { BreakdownTable } from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import {
  createContext,
  type JSX,
  type ReactNode,
  useContext,
  useState,
} from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { cn } from "../../../unified-ui/_shared/cn";
import type { SenseColumn, SenseLink } from "../../views/contracts/schema";
import { scopedTranslation } from "../i18n";
import type { SenseDisplay } from "../schema";
import {
  cellUnit,
  formatCell,
  formatUnit,
  isNumeric,
  shownColumns,
  unitFormat,
  unitValue,
} from "./format";
import {
  type DisplayProps,
  Note,
  opener,
  type Result,
  ROW,
  Section,
} from "./frame";

type RowsResult = Result<"groups"> | Result<"records">;
type Row = RowsResult["rows"][number];

/** Not a column id a source can use. */
const ACTIONS_COLUMN = "$actions";

interface RowsProps extends Omit<DisplayProps<"records">, "result"> {
  result: RowsResult;
  display: SenseDisplay;
  /** Rows shown before "Show all". Such a table can be sorted. */
  preview?: number;
  /** `tableKey` of its block: finds the order its source keeps. */
  source?: string;
}

export interface Order {
  column: string;
  descending: boolean;
}

/** A table that shows a part of its rows: the source sorts all of them. */
interface SourceTable {
  /** Columns the source can sort by. The others have a plain heading. */
  columns: readonly string[];
  order: Order;
}

export function tableKey({
  tool,
  figure,
}: {
  tool: string;
  figure: string;
}): string {
  return `${tool}:${figure}`;
}

/** Tables not listed here hold every row and are sorted where they are shown. */
export const SourceOrderContext = createContext<{
  tables: ReadonlyMap<string, SourceTable>;
  onOrder: (table: string, order: Order) => void;
} | null>(null);

export function Ranking({
  result,
  display,
  heading,
  locale,
  onOpen,
}: RowsProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const columns = shownColumns(result.columns);
  const name = columns.find((column) => !isNumeric(column));
  const numbers = columns.filter(isNumeric);
  return (
    <BreakdownTable
      className="h-full @max-md:[&_th]:px-1.5 @max-md:[&_td]:px-1.5"
      title={heading}
      subtitle={result.note}
      dimensionLabel={name?.label ?? ""}
      columns={numbers.map((column) => ({
        key: column.id,
        label: column.label ?? "",
        // Mixed currencies are drawn as a table, so the first row speaks for all.
        ...unitFormat(
          result.rows[0] ? cellUnit(column, result.rows[0]) : column.unit,
        ),
      }))}
      rows={result.rows.map((row) => ({
        id: row.key,
        label: name ? formatCell(name, row, locale) : row.key,
        marker:
          row.link && onOpen ? (
            <ChevronRight
              className="size-3 shrink-0 text-primary"
              aria-hidden="true"
            />
          ) : undefined,
        values: Object.fromEntries(
          numbers.map((column) => {
            const value = row.cells[column.id];
            return [
              column.id,
              typeof value === "boolean"
                ? null
                : unitValue(value, cellUnit(column, row)),
            ];
          }),
        ),
        onClick: opener(row.link, onOpen),
      }))}
      showShare={display === "share"}
      locale={locale}
      emptyLabel={t("view.empty")}
    />
  );
}

function pill(
  column: SenseColumn,
  row: Row,
  locale: CountryLanguage,
): ReactNode {
  const text = formatCell(column, row, locale);
  return text === "–" ? null : (
    <StatusPill
      key={column.id}
      status={text}
      variant={row.tone ? TONE_VARIANT[row.tone] : "info"}
    />
  );
}

const TONE_VARIANT = {
  good: "success",
  warning: "warning",
  critical: "danger",
  quiet: "muted",
} as const satisfies Record<string, StatusPillVariant>;

/** Of several actions the first is the one people come for. */
function rowActions(row: Row, onOpen: (link: SenseLink) => void): ReactNode {
  return row.actions?.map((link, index, all) => (
    <Button
      key={`${link.tool}:${index}`}
      type="button"
      size="sm"
      variant={index === 0 && all.length > 1 ? "default" : "outline"}
      onClick={(event) => {
        event.stopPropagation();
        onOpen(link);
      }}
    >
      {link.label}
    </Button>
  ));
}

function rowActionCell(
  row: Row,
  onOpen: (link: SenseLink) => void,
): JSX.Element {
  return (
    <Div className="flex justify-end gap-2">{rowActions(row, onOpen)}</Div>
  );
}

function tableCell(
  column: SenseColumn,
  row: Row,
  locale: CountryLanguage,
): ReactNode {
  if (column.type === "status") {
    return pill(column, row, locale);
  }
  const value = formatCell(column, row, locale);
  return column.type === "timestamp" ? (
    <Span className="whitespace-nowrap">{value}</Span>
  ) : (
    value
  );
}

/** Rows without a value stay at the end in both directions. */
export function sortRows(rows: readonly Row[], order: Order): Row[] {
  const sign = order.descending ? -1 : 1;
  return rows.toSorted((left, right) => {
    const a = left.cells[order.column] ?? null;
    const b = right.cells[order.column] ?? null;
    if (a === null || b === null) {
      return a === b ? 0 : a === null ? 1 : -1;
    }
    return typeof a === "number" && typeof b === "number"
      ? sign * (a - b)
      : sign * String(a).localeCompare(String(b), undefined, { numeric: true });
  });
}

const MAX_FACTS = 5;

/** A table of one row: its facts in one line instead of a frame and a header. */
function OneRow({
  result,
  row,
  heading,
  locale,
  onOpen,
}: Pick<RowsProps, "result" | "heading" | "locale" | "onOpen"> & {
  row: Row;
}): JSX.Element {
  const columns = shownColumns(result.columns);
  const name = columns.find((column) => !isNumeric(column));
  const label = name ? formatCell(name, row, locale) : "–";
  // Every amount beside it already carries the currency.
  const isCurrency = columns.some(
    ({ currencyColumn }) =>
      currencyColumn && row.cells[currencyColumn] === label,
  );
  const facts = columns.filter(
    (column) => column !== name && formatCell(column, row, locale) !== "–",
  );
  return (
    <ListItem
      className="bg-card"
      wrapTitle
      wrapSubtitle
      title={heading}
      subtitle={
        [isCurrency || label === "–" ? undefined : label, result.note]
          .filter(Boolean)
          .join(" · ") || undefined
      }
      meta={
        facts.length > 0 ? (
          <Div className="flex min-w-0 flex-wrap items-baseline gap-x-5 gap-y-1">
            {facts.map((column) => (
              <Span key={column.id} className="tabular-nums">
                {column.label && column.label !== heading
                  ? `${column.label} `
                  : ""}
                {column.type === "status" ? (
                  pill(column, row, locale)
                ) : (
                  <Span className="text-sm font-semibold text-foreground">
                    {formatCell(column, row, locale)}
                  </Span>
                )}
              </Span>
            ))}
          </Div>
        ) : undefined
      }
      onClick={opener(row.link, onOpen)}
    />
  );
}

function fitsOneLine({
  rows,
  columns,
  footer,
  link,
  filteredTotal,
}: RowsResult): boolean {
  const [row] = rows;
  return (
    rows.length === 1 &&
    filteredTotal <= 1 &&
    row !== undefined &&
    !row.detail &&
    !row.actions?.length &&
    !row.marked &&
    !footer &&
    !link?.label &&
    shownColumns(columns).length <= MAX_FACTS + 1
  );
}

export function Rows({
  result,
  display,
  preview,
  source,
  heading,
  locale,
  onOpen,
}: RowsProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const sources = useContext(SourceOrderContext);
  const [expanded, setExpanded] = useState<string>();
  const [allRows, setAllRows] = useState(false);
  const [ownOrder, setOwnOrder] = useState<Order>();
  const columns = shownColumns(result.columns);
  const sourceTable = source ? sources?.tables.get(source) : undefined;
  const order = sourceTable?.order ?? ownOrder;
  const sorted = ownOrder ? sortRows(result.rows, ownOrder) : result.rows;
  const shown = allRows ? sorted : sorted.slice(0, preview);
  const sortBy = (column: SenseColumn): void => {
    const next = {
      column: column.id,
      // Numbers and dates start with the largest, names with A.
      descending:
        order?.column === column.id
          ? !order.descending
          : isNumeric(column) || column.type === "timestamp",
    };
    if (source && sourceTable) {
      sources?.onOrder(source, next);
    } else {
      setOwnOrder(next);
    }
  };
  // A list leads with who or what it is about, a date follows below.
  const name = columns.find(({ type }) => type !== "timestamp") ?? columns[0];
  const rest = columns.filter((column) => column !== name);
  const count =
    result.filteredTotal > result.rows.length || display === "list"
      ? formatUnit(result.filteredTotal, undefined, locale)
      : undefined;
  const frame = {
    heading,
    count,
    note: result.note,
    link: result.link,
    onOpen,
  };
  if (result.rows.length === 0 || !name) {
    return (
      <Section {...frame} note={undefined}>
        <Note>{result.note || t("view.empty")}</Note>
      </Section>
    );
  }
  const [only] = result.rows;
  if (only && display === "table" && fitsOneLine(result)) {
    return (
      <OneRow
        result={result}
        row={only}
        heading={heading}
        locale={locale}
        onOpen={onOpen}
      />
    );
  }
  // Without a name, the first number that has a value leads the row.
  const nameless = isNumeric(name);
  const numbers = (nameless ? columns : rest).filter(isNumeric);
  // A table on a phone keeps every number of the wide one. A list shows one.
  const showsAll = display !== "list" && numbers.length > 1;
  // Compact tables keep column labels so the amount still has a meaning.
  const amounts = (row: Row): string[] =>
    numbers
      .filter(({ id }) => {
        const value = row.cells[id];
        return (
          typeof value === "number" ||
          (typeof value === "string" && value.trim() !== "")
        );
      })
      .map((column) => {
        const value = formatCell(column, row, locale);
        const isMoney = column.currencyColumn || column.unit?.kind === "money";
        return column === numbers[0] && isMoney && display === "list"
          ? value
          : `${column.label ?? ""} ${value}`.trim();
      });
  const hasActions =
    onOpen !== undefined && result.rows.some((row) => row.actions?.length);
  const footer: Row | undefined = result.footer
    ? { key: "$footer", cells: result.footer }
    : undefined;
  const detailButton = (row: Row, compact: boolean): ReactNode => {
    if (!row.detail) {
      return null;
    }
    const open = expanded === row.key;
    const Icon = open ? ChevronDown : ChevronRight;
    return (
      <Button
        type="button"
        size={compact ? "icon" : "sm"}
        variant="ghost"
        aria-expanded={open}
        aria-label={compact ? row.detail.label : undefined}
        className="h-auto min-h-8 whitespace-normal text-start"
        onClick={(event) => {
          event.stopPropagation();
          setExpanded(open ? undefined : row.key);
        }}
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {!compact && formatCell(name, row, locale)}
      </Button>
    );
  };
  const detail = (row: Row): ReactNode =>
    row.detail && expanded === row.key ? (
      <Rows
        heading={row.detail.label}
        display="table"
        locale={locale}
        onOpen={onOpen}
        alert={false}
        result={{
          kind: "records",
          columns: row.detail.columns,
          rows: row.detail.rows,
          filteredTotal: row.detail.rows.length,
          nextCursor: null,
        }}
      />
    ) : null;
  const list = (
    <Div className="divide-y">
      {[...shown, ...(footer ? [footer] : [])].map((row) => {
        const lines = amounts(row);
        const title = nameless
          ? (lines.shift() ?? "–")
          : formatCell(name, row, locale);
        const values = lines
          .slice(0, showsAll ? undefined : 1)
          .map((text, index) => (
            <Span
              key={text}
              className={
                index === 0 ? "text-sm" : "text-xs text-muted-foreground"
              }
            >
              {text}
            </Span>
          ));
        return (
          <Div
            key={row.key}
            className={cn(
              row === footer ? "bg-muted/30" : "flex min-w-0 flex-col",
              row.marked && "bg-warning/10",
            )}
          >
            <ListItem
              className={ROW}
              wrapTitle={display === "table"}
              wrapSubtitle={display === "table"}
              title={title}
              subtitle={rest
                .filter(
                  (column) =>
                    !isNumeric(column) &&
                    column.type !== "status" &&
                    !column.compactLine,
                )
                .map((column) => {
                  const value = formatCell(column, row, locale);
                  return value !== "–" && column.compactLabel && column.label
                    ? `${column.label}: ${value}`
                    : value;
                })
                .filter((text) => text !== "–")
                .join(" · ")}
              badges={rest
                .filter(({ type }) => type === "status")
                .map((column) => pill(column, row, locale))}
              meta={
                display === "table" && showsAll && values.length > 0 ? (
                  <Div className="flex min-w-0 flex-col gap-1 tabular-nums [overflow-wrap:anywhere]">
                    {values}
                  </Div>
                ) : undefined
              }
              trailing={
                !(display === "table" && showsAll) && values.length > 0 ? (
                  <Div className="flex max-w-40 flex-col items-end text-end tabular-nums">
                    {values}
                  </Div>
                ) : undefined
              }
              onClick={opener(row.link, onOpen)}
              actions={detailButton(row, true)}
            />
            {rest
              .filter(({ id, compactLine }) => compactLine && row.cells[id])
              .map((column) => (
                <Span key={column.id} className="px-3 pb-3 text-sm">
                  {formatCell(column, row, locale)}
                </Span>
              ))}
            {onOpen && row.actions?.length ? (
              <Div className="flex flex-wrap gap-2 px-3 pb-3">
                {rowActions(row, onOpen)}
              </Div>
            ) : null}
            {detail(row)}
          </Div>
        );
      })}
    </Div>
  );
  return (
    <Section {...frame}>
      {display === "list" ? (
        list
      ) : (
        <RecordTable
          plain
          label={heading}
          columns={[
            ...columns.map((column) => ({
              id: column.id,
              label: column.label ?? "",
              numeric: isNumeric(column),
              ...(preview && (sourceTable?.columns.includes(column.id) ?? true)
                ? {
                    sort: {
                      label: t("view.sortBy", { column: column.label ?? "" }),
                      direction:
                        order?.column !== column.id
                          ? undefined
                          : order.descending
                            ? ("descending" as const)
                            : ("ascending" as const),
                      onSort: () => sortBy(column),
                    },
                  }
                : {}),
            })),
            ...(hasActions
              ? [{ id: ACTIONS_COLUMN, label: "", numeric: true }]
              : []),
          ]}
          rows={shown.map((row) => ({
            id: row.key,
            onOpen: opener(row.link, onOpen),
            expanded: detail(row),
            marked: row.marked,
            cells: {
              ...Object.fromEntries(
                columns.map((column) => [
                  column.id,
                  column === name && row.detail
                    ? detailButton(row, false)
                    : tableCell(column, row, locale),
                ]),
              ),
              ...(onOpen && hasActions
                ? { [ACTIONS_COLUMN]: rowActionCell(row, onOpen) }
                : {}),
            },
          }))}
          footer={
            footer
              ? Object.fromEntries(
                  columns.map((column) => [
                    column.id,
                    tableCell(column, footer, locale),
                  ]),
                )
              : undefined
          }
          compact={list}
        />
      )}
      {preview !== undefined && result.rows.length > preview && (
        <Div className="flex justify-center p-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-expanded={allRows}
            onClick={() => setAllRows(!allRows)}
          >
            {allRows
              ? t("view.fewerRows")
              : t(
                  result.filteredTotal > result.rows.length
                    ? "view.firstRows"
                    : "view.allRows",
                  { count: result.rows.length },
                )}
          </Button>
        </Div>
      )}
    </Section>
  );
}
