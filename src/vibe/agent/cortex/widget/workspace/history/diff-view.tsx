"use client";

import {
  type CortexDiff,
  type CortexDiffRow,
  cortexDiffRows,
} from "next-vibe/agent/cortex/_shared/content-diff";
import { wordParts } from "next-vibe/agent/cortex/_shared/word-diff";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

type ShownRow = CortexDiffRow & {
  isHeading?: boolean;
  /** One row of a table. */
  cells?: string[] | null;
};
type ShownKind = Exclude<CortexDiffRow["kind"], "hunk">;

const ROW_STYLE: Record<ShownKind, string> = {
  add: "bg-primary/10",
  remove: "bg-muted/60",
  context: "text-muted-foreground",
};

const WORD_STYLE: Partial<Record<CortexDiffRow["kind"], string>> = {
  add: "rounded-sm bg-primary/25 font-medium",
  remove: "rounded-sm bg-foreground/10 font-medium text-foreground",
};

const TABLE_RULE = /^\s*\|[\s:|-]+\|\s*$/;
const TABLE_ROW = /^\s*\|.*\|\s*$/;
const cellsOf = (line: string): string[] =>
  line
    .split("|")
    .slice(1, -1)
    .map((cell) => cell.replaceAll("**", "").trim());
const HEADER_LINE = /^(?:---|(?:pinned|priority|tags): .*)$/;

const isBlank = (row: ShownRow | undefined): boolean =>
  row?.kind === "context" && row.text.trim() === "";

/**
 * How it was and how it is, side by side where there is room, with the lines around it. The
 * header line that makes a note a rule reads as what it does.
 */
export function DiffView({
  diff,
  locale,
  removedLabel,
  addedLabel,
  removedAction,
  addedAction,
  nothing,
  emptyLabel,
  truncatedLabel,
}: {
  diff: CortexDiff | null;
  locale: CountryLanguage;
  /** What the lines that go are called, and those that come. */
  removedLabel: string;
  addedLabel: string;
  /** The way to one of the two, below it. */
  removedAction?: ReactNode;
  addedAction?: ReactNode;
  /** What stands on a side without any text. */
  nothing: string;
  emptyLabel: string;
  truncatedLabel: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const all = diff ? cortexDiffRows(diff) : [];
  // Settings for the assistant matter only where no word changed.
  const wordsChanged = all.some(
    (row) =>
      (row.kind === "add" || row.kind === "remove") &&
      row.text.trim() !== "" &&
      !HEADER_LINE.test(row.text),
  );
  const rows = all.flatMap((row): ShownRow[] => {
    if (row.kind === "hunk") {
      return [row];
    }
    if (row.text === "---" || TABLE_RULE.test(row.text)) {
      return [];
    }
    const [, pinned] = /^pinned: (true|false)$/.exec(row.text) ?? [];
    const [, field] = /^((?:priority|tags): .*)$/.exec(row.text) ?? [];
    if (
      ((pinned || field) && row.kind === "context") ||
      (field && wordsChanged)
    ) {
      return [];
    }
    return [
      {
        ...row,
        isHeading: /^#{1,6} /.test(row.text),
        cells: TABLE_ROW.test(row.text) ? cellsOf(row.text) : null,
        text: pinned
          ? t(pinned === "true" ? "history.always" : "history.whenFits")
          : field
            ? `${t("details.fields")}: ${field}`
            : // Signs of lists, tables and headings and hidden hints are no part of what it says.
              row.text
                .replace(/^#{1,6} /, "")
                .replace(/^(\s*)[-*+] \[ \] /, "$1☐ ")
                .replace(/^(\s*)[-*+] \[[xX]\] /, "$1☑ ")
                .replace(/^(\s*)[-*+] /, "$1• ")
                .replaceAll(/\*\*(\S.*?)\*\*/g, "$1")
                .replace(TABLE_ROW, (line) => cellsOf(line).join(" · "))
                .replaceAll(/<!--\s*|\s*-->/g, ""),
      },
    ];
  });
  // An empty line at either end says nothing.
  while (isBlank(rows[0]) || rows[0]?.kind === "hunk") {
    rows.shift();
  }
  while (isBlank(rows.at(-1))) {
    rows.pop();
  }
  const words = wordParts(rows);
  if (rows.length === 0) {
    return (
      <Div className="flex flex-col items-start gap-1.5">
        <Span className="text-xs italic text-muted-foreground">
          {emptyLabel}
        </Span>
        {removedAction}
        {addedAction}
      </Div>
    );
  }
  const column = (
    side: "remove" | "add",
    label: string,
    action: ReactNode,
  ): JSX.Element => (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Span className="text-sm font-medium">{label}</Span>
      <Div className="overflow-hidden rounded-lg border bg-background py-2 text-sm leading-6">
        {rows.map((row, index) =>
          row.kind === "hunk" ? (
            // Where lines were left out.
            index > 0 && <Div key={`hunk-${index}`} className="my-1 border-t" />
          ) : row.kind === side || row.kind === "context" ? (
            <Div
              key={`${row.kind}-${row.oldLine ?? ""}-${row.newLine ?? ""}-${index}`}
              className={cn("flex min-h-6 px-3", ROW_STYLE[row.kind])}
            >
              {row.cells ? (
                <Div className="flex min-w-0 flex-1 gap-3">
                  {row.cells.map((cell, position) => (
                    <Span
                      // oxlint-disable-next-line react/no-array-index-key -- cells have no id
                      key={position}
                      className="min-w-0 flex-1 [overflow-wrap:anywhere]"
                    >
                      {cell}
                    </Span>
                  ))}
                </Div>
              ) : (
                <Span
                  className={cn(
                    "min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]",
                    row.isHeading && "font-semibold",
                  )}
                >
                  {words.get(index)?.map(({ text, changed }, part, parts) => (
                    <Span
                      // oxlint-disable-next-line react/no-array-index-key -- parts have no id
                      key={part}
                      className={
                        // A line that is new as a whole has its colour already.
                        changed && parts.some((other) => !other.changed)
                          ? WORD_STYLE[row.kind]
                          : undefined
                      }
                    >
                      {text}
                    </Span>
                  )) ?? row.text}
                </Span>
              )}
            </Div>
          ) : null,
        )}
        {rows.some(({ kind }) => kind === side || kind === "context") ? null : (
          <Div className="px-3 italic text-muted-foreground">{nothing}</Div>
        )}
      </Div>
      {action ? <Div>{action}</Div> : null}
    </Div>
  );
  return (
    <Div className="@container flex flex-col gap-1.5">
      <Div className="grid grid-cols-1 items-start gap-4 @xl:grid-cols-2">
        {column("remove", removedLabel, removedAction)}
        {column("add", addedLabel, addedAction)}
      </Div>
      {diff?.truncated ? (
        <Span className="text-xs text-muted-foreground">{truncatedLabel}</Span>
      ) : null}
    </Div>
  );
}
