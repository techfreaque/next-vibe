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
import type { JSX } from "react";

type ShownRow = CortexDiffRow & {
  isHeading?: boolean;
  /** One row of a table. */
  cells?: string[] | null;
};
type ShownKind = Exclude<CortexDiffRow["kind"], "hunk">;

const SIGN: Record<ShownKind, string> = { add: "+", remove: "−", context: "" };

const ROW_STYLE: Record<ShownKind, string> = {
  add: "bg-primary/10",
  remove: "bg-muted/60 text-muted-foreground",
  context: "text-muted-foreground",
};

const WORD_STYLE: Partial<Record<CortexDiffRow["kind"], string>> = {
  add: "rounded-sm bg-primary/25 font-medium",
  remove: "line-through",
};

const TABLE_RULE = /^\s*\|[\s:|-]+\|\s*$/;
const TABLE_ROW = /^\s*\|.*\|\s*$/;
const cellsOf = (line: string): string[] =>
  line
    .split("|")
    .slice(1, -1)
    .map((cell) => cell.replaceAll("**", "").trim());
const isRemoved = ({ kind }: ShownRow): boolean => kind === "remove";
const HEADER_LINE = /^(?:---|(?:pinned|priority|tags): .*)$/;

/**
 * How it was and how it is, one below the other, with the lines around it. The
 * header line that makes a note a rule reads as what it does.
 */
export function DiffView({
  diff,
  locale,
  removedLabel,
  addedLabel,
  nothingAfter,
  emptyLabel,
  truncatedLabel,
}: {
  diff: CortexDiff | null;
  locale: CountryLanguage;
  /** What the lines that go are called, and those that come. */
  removedLabel: string;
  addedLabel: string;
  /** What stands there when every line goes. Else nobody sees what comes. */
  nothingAfter?: string;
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
  if (nothingAfter && rows.length > 0 && rows.every(isRemoved)) {
    rows.push({
      kind: "add",
      text: nothingAfter,
      oldLine: null,
      newLine: null,
    });
  }
  const words = wordParts(rows);
  const said = (
    [
      ["remove", removedLabel],
      ["add", addedLabel],
    ] as const
  ).filter(([kind]) => rows.some((row) => row.kind === kind));
  if (rows.length === 0) {
    return (
      <Span className="text-xs italic text-muted-foreground">{emptyLabel}</Span>
    );
  }
  return (
    <Div className="flex flex-col gap-1.5">
      <Div className="flex flex-wrap gap-2 text-xs font-medium">
        {said.map(([kind, label]) => (
          <Span
            key={kind}
            className={cn("rounded px-2 py-0.5", ROW_STYLE[kind])}
          >
            {`${SIGN[kind]} ${label}`}
          </Span>
        ))}
      </Div>
      <Div className="overflow-hidden rounded-lg border py-1 text-sm leading-6">
        {rows.map((row, index) =>
          row.kind === "hunk" ? (
            // Where lines were left out.
            index > 0 && <Div key={`hunk-${index}`} className="border-t" />
          ) : (
            <Div
              key={`${row.kind}-${row.oldLine ?? ""}-${row.newLine ?? ""}-${index}`}
              className={cn("flex gap-2 px-3", ROW_STYLE[row.kind])}
            >
              {row.kind !== "context" && rows[index - 1]?.kind !== row.kind ? (
                // To see it is the sign, named once above.
                <Span className="sr-only">
                  {`${row.kind === "add" ? addedLabel : removedLabel}: `}
                </Span>
              ) : null}
              <Span
                aria-hidden="true"
                className="w-3 shrink-0 select-none text-center font-medium"
              >
                {row.text.trim() || !wordsChanged ? SIGN[row.kind] : null}
              </Span>
              {row.cells ? (
                <Div className="flex min-w-0 flex-1 gap-3">
                  {row.cells.map((cell, column) => (
                    <Span
                      // oxlint-disable-next-line react/no-array-index-key -- cells have no id
                      key={column}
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
                  {words.get(index)?.map(({ text, changed }, part) => (
                    <Span
                      // oxlint-disable-next-line react/no-array-index-key -- parts have no id
                      key={part}
                      className={changed ? WORD_STYLE[row.kind] : undefined}
                    >
                      {text}
                    </Span>
                  )) ?? row.text}
                </Span>
              )}
            </Div>
          ),
        )}
      </Div>
      {diff?.truncated ? (
        <Span className="text-xs text-muted-foreground">{truncatedLabel}</Span>
      ) : null}
    </Div>
  );
}
