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

type ShownKind = Exclude<CortexDiffRow["kind"], "hunk">;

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
  emptyLabel,
  truncatedLabel,
}: {
  diff: CortexDiff | null;
  locale: CountryLanguage;
  /** What the lines that go are called, and those that come. */
  removedLabel: string;
  addedLabel: string;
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
  const rows = all.flatMap((row) => {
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
                .replace(TABLE_ROW, (line) =>
                  line
                    .split("|")
                    .slice(1, -1)
                    .map((cell) => cell.trim())
                    .join(" · "),
                )
                .replaceAll(/<!--\s*|\s*-->/g, ""),
      },
    ];
  });
  const words = wordParts(rows);
  if (rows.length === 0) {
    return (
      <Span className="text-xs italic text-muted-foreground">{emptyLabel}</Span>
    );
  }
  return (
    <Div className="flex flex-col gap-1">
      <Div className="overflow-hidden rounded-lg border py-1 text-sm leading-6">
        {rows.map((row, index) =>
          row.kind === "hunk" ? (
            // Where lines were left out.
            index > 0 && <Div key={`hunk-${index}`} className="border-t" />
          ) : (
            <Div
              key={`${row.kind}-${row.oldLine ?? ""}-${row.newLine ?? ""}-${index}`}
              className={cn("px-3", ROW_STYLE[row.kind])}
            >
              {row.kind !== "context" && rows[index - 1]?.kind !== row.kind ? (
                <Div className="inline-block w-full pt-1 text-xs font-medium text-foreground">
                  {row.kind === "add" ? addedLabel : removedLabel}
                </Div>
              ) : null}
              <Span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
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
