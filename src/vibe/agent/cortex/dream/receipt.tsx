"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { WidgetData } from "next-vibe/core/utils/json";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";
import type { z } from "zod";

import { FileNameLink } from "../_shared/file-name-link";
import { RelativeDate } from "../_shared/relative-date";
import { scopedTranslation } from "../i18n";
import { scopedTranslation as revisionsTranslation } from "../revisions/i18n";
import { UndoChangeButton } from "../revisions/undo/widget";
import type { memoryRunSchema } from "./constants";
import { DreamLine } from "./line/widget";

const FACTS_BETWEEN = " · ";

/** What the person reads in the morning: what was read, changed and left. */
export function MemoryRunReceipt({
  run,
  text,
  credits,
  at,
  canUndo,
  undoLabel,
  framed = true,
}: {
  run: z.infer<typeof memoryRunSchema>;
  text: WidgetData;
  credits: WidgetData;
  /** Shown where the receipt stands without its run around it. */
  at?: Date;
  canUndo: boolean;
  /** Where the receipt stands under the name of its run. */
  undoLabel?: string;
  /** Off where a section with its own title holds it. */
  framed?: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const [showNumbers, setShowNumbers] = useState(false);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tr } = revisionsTranslation.scopedT(locale);
  const intlLocale = stableIntlLocale(locale);
  const number = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 2,
  });
  const facts = [
    `${t("dream.receipt.messages")}: ${number.format(run.messages)}`,
    `${t("dream.receipt.files")}: ${number.format(run.files)}`,
    ...(typeof credits === "number"
      ? [`${t("dream.receipt.credits")}: ${number.format(credits)}`]
      : []),
    ...(run.changedCount === undefined
      ? []
      : [`${t("dream.receipt.changed")}: ${number.format(run.changedCount)}`]),
  ];
  const Arrow = showNumbers ? ChevronDown : ChevronRight;
  const doubts = run.lines?.filter(({ doubt }) => doubt) ?? [];
  const others = run.lines?.filter(({ doubt }) => !doubt) ?? [];
  return (
    <Div
      className={cn(
        "flex min-w-0 flex-col gap-3",
        framed && "rounded-lg border p-3",
      )}
    >
      {at && (
        <Div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Span className="text-sm font-medium">
            {t("dream.receipt.lastRun")}
          </Span>
          <RelativeDate
            at={at}
            locale={locale}
            className="text-xs text-muted-foreground"
          />
        </Div>
      )}
      {run.changedCount === undefined && (text || !run.lines?.length) && (
        <Span className="whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
          {typeof text === "string" && run.changed.length > 0
            ? text
            : t("dream.receipt.unchanged")}
        </Span>
      )}
      {[
        {
          title: t("dream.receipt.doubts"),
          why: t("dream.receipt.doubtsWhy"),
          lines: doubts,
        },
        {
          title: t("dream.receipt.lines"),
          why: t("dream.receipt.linesWhy"),
          lines: others,
        },
      ].map(
        ({ title, why, lines }) =>
          lines.length > 0 && (
            <Div
              key={title}
              className={cn(
                "flex min-w-0 flex-col gap-3",
                // Waits for the person: nothing else here does.
                lines.some(({ state }) => state === "open") &&
                  "rounded-lg border bg-muted/40 p-3",
              )}
            >
              <Div className="flex flex-col gap-0.5">
                <Span className="text-sm font-medium">{title}</Span>
                <Span className="text-xs text-muted-foreground">{why}</Span>
              </Div>
              {lines.map((line) => (
                <DreamLine key={line.id} line={line} />
              ))}
            </Div>
          ),
      )}
      {run.changed.length > 0 && (
        <Div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 text-xs">
          <Span className="font-medium">{t("dream.receipt.changed")}</Span>
          {run.changed.map((path) => (
            <FileNameLink key={path} path={path} className="max-w-full py-1" />
          ))}
        </Div>
      )}
      {run.documents && run.documents.length > 0 && (
        <Div className="flex min-w-0 flex-col gap-1">
          <Span className="text-xs font-medium">
            {t("dream.receipt.documents")}
          </Span>
          {run.documents.map(({ path, credits: price }) => (
            <Span key={path} className="text-xs text-muted-foreground">
              <FileNameLink path={path} />
              {`: ${t("dream.receipt.documentCredits", { credits: number.format(price) })}`}
            </Span>
          ))}
        </Div>
      )}
      {run.more && (
        <Span className="text-sm text-muted-foreground">
          {t("dream.receipt.more")}
        </Span>
      )}
      {canUndo && run.changeId && (
        // Takes back the whole night, not one of the answers above.
        <Div className="border-t pt-3">
          <UndoChangeButton
            changeId={run.changeId}
            prominent
            label={
              undoLabel ??
              (run.changed.length > 1
                ? tr("widget.undoFiles", { count: run.changed.length })
                : tr("widget.undoChange"))
            }
          />
        </Div>
      )}
      <Div className="flex flex-col items-start gap-1 text-xs text-muted-foreground">
        <Button
          type="button"
          variant="link"
          size="unset"
          aria-expanded={showNumbers}
          onClick={() => setShowNumbers(!showNumbers)}
          className="gap-1 whitespace-normal text-left text-xs font-normal text-muted-foreground"
        >
          <Arrow className="h-3.5 w-3.5 shrink-0" />
          {t("dream.receipt.numbers")}
        </Button>
        {showNumbers ? <Span>{facts.join(FACTS_BETWEEN)}</Span> : null}
      </Div>
    </Div>
  );
}
