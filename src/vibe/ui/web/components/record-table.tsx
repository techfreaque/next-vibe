import { Fragment, type JSX, type ReactNode } from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import { keepInView } from "../hooks/use-scroll-return";
import { Div } from "./div";
import { EmptyBlock, type EmptyBlockProps } from "./empty-block";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

export interface RecordTableProps {
  label: string;
  columns: readonly {
    id: string;
    label: string;
    numeric?: boolean;
    /** Supply to sort by a click on the heading. */
    sort?: {
      label: string;
      direction?: "ascending" | "descending";
      onSort: () => void;
    };
  }[];
  rows: readonly {
    id: string;
    cells: Readonly<Record<string, ReactNode>>;
    onOpen?: () => void;
    expanded?: ReactNode;
    /** Stands out among the other rows. */
    marked?: boolean;
    /** The record a form has just saved: tinted and brought into view. */
    saved?: boolean;
  }[];
  footer?: Readonly<Record<string, ReactNode>>;
  footerRows?: readonly {
    id: string;
    cells: Readonly<Record<string, ReactNode>>;
  }[];
  /** Render the table at every web width when the owner has no compact view. */
  compact: ReactNode;
  /** Without its own frame, inside a card that already has one. */
  plain?: boolean;
  /** Supply only for a loaded empty result, with localized recovery actions. */
  empty?: Pick<EmptyBlockProps, "title" | "message" | "action">;
}

/** From which width the columns fit without breaking words; below it the compact view stands in. */
function tableWidth(columns: number): { table: string; compact: string } {
  if (columns > 6) {
    return { table: "hidden @3xl:block", compact: "@3xl:hidden" };
  }
  if (columns > 4) {
    return { table: "hidden @2xl:block", compact: "@2xl:hidden" };
  }
  return { table: "hidden @lg:block", compact: "@lg:hidden" };
}

export function RecordTable({
  label,
  columns,
  rows,
  footer,
  footerRows,
  compact,
  plain = false,
  empty,
}: RecordTableProps): JSX.Element {
  if (rows.length === 0 && empty) {
    return (
      <EmptyBlock
        size="page"
        className="rounded-lg border bg-card"
        {...empty}
      />
    );
  }

  const totals = footerRows ?? (footer ? [{ id: "total", cells: footer }] : []);
  const hasCompact =
    compact !== null && compact !== undefined && compact !== false;
  const width = tableWidth(columns.length);
  return (
    <>
      <Div
        className={cn(
          "min-w-0",
          plain ? "border-b" : "rounded-lg border bg-card",
          hasCompact && width.table,
        )}
      >
        <Table scrollLabel={label}>
          <TableHeader className="bg-muted/30">
            <TableRow>
              {columns.map(({ id, label: columnLabel, numeric, sort }) => (
                <TableHead
                  key={id}
                  aria-sort={sort?.direction}
                  className={cn(
                    "px-3 py-2 align-bottom font-semibold leading-snug text-foreground/80",
                    numeric && "text-right",
                  )}
                >
                  {sort ? (
                    <button
                      type="button"
                      title={sort.label}
                      onClick={sort.onSort}
                      className="cursor-pointer font-semibold hover:text-foreground"
                    >
                      {columnLabel}
                      {sort.direction &&
                        (sort.direction === "ascending"
                          ? " \u2191"
                          : " \u2193")}
                    </button>
                  ) : (
                    columnLabel
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <Fragment key={row.id}>
                <TableRow
                  ref={row.saved ? keepInView : undefined}
                  onClick={row.onOpen}
                  className={cn(
                    "h-10",
                    row.marked && "bg-warning/10",
                    row.saved &&
                      "[&>td]:bg-primary/10 last:[&>td:first-child]:rounded-bl-lg last:[&>td:last-child]:rounded-br-lg",
                  )}
                >
                  {columns.map(({ id, numeric }) => (
                    <TableCell
                      key={id}
                      className={cn(
                        "px-3",
                        numeric
                          ? "whitespace-nowrap text-right tabular-nums"
                          : "max-w-112 [overflow-wrap:anywhere]",
                      )}
                    >
                      {row.cells[id]}
                    </TableCell>
                  ))}
                </TableRow>
                {row.expanded !== null &&
                  row.expanded !== undefined &&
                  row.expanded !== false && (
                    <TableRow>
                      <TableCell
                        colSpan={columns.length}
                        className="bg-muted/20 p-3"
                      >
                        {row.expanded}
                      </TableCell>
                    </TableRow>
                  )}
              </Fragment>
            ))}
          </TableBody>
          {totals.length > 0 && (
            <TableFooter>
              {totals.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      className={cn(
                        "px-3",
                        column.numeric
                          ? "whitespace-nowrap text-right tabular-nums"
                          : "[overflow-wrap:anywhere]",
                      )}
                    >
                      {row.cells[column.id]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableFooter>
          )}
        </Table>
      </Div>
      {hasCompact && (
        <Div
          className={cn(
            "min-w-0 max-w-full [overflow-wrap:anywhere]",
            width.compact,
          )}
        >
          {compact}
        </Div>
      )}
    </>
  );
}
