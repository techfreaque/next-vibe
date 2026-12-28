"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { WidgetData } from "next-vibe/core/utils/json";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import type { z } from "zod";

import { FileNameLink } from "../_shared/file-name-link";
import { scopedTranslation } from "../i18n";
import { UndoChangeButton } from "../revisions/undo/widget";
import type { memoryRunSchema } from "./constants";
import { DreamLine } from "./line/widget";

/** What the person reads in the morning: what was read, changed and left. */
export function MemoryRunReceipt({
  run,
  text,
  credits,
  at,
  canUndo,
}: {
  run: z.infer<typeof memoryRunSchema>;
  text: WidgetData;
  credits: WidgetData;
  /** Shown where the receipt stands without its run around it. */
  at?: Date;
  canUndo: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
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
  const doubts = run.lines?.filter(({ doubt }) => doubt) ?? [];
  const others = run.lines?.filter(({ doubt }) => !doubt) ?? [];
  return (
    <Div className="flex min-w-0 flex-col gap-3 rounded-lg border p-3">
      {at && (
        <Div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Span className="text-sm font-medium">
            {t("dream.receipt.lastRun")}
          </Span>
          <Span className="text-xs text-muted-foreground">
            {new Date(at).toLocaleString(intlLocale, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </Span>
        </Div>
      )}
      {run.changedCount === undefined && (text || !run.lines?.length) && (
        <Span className="whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
          {typeof text === "string" && run.changed.length > 0
            ? text
            : t("dream.receipt.unchanged")}
        </Span>
      )}
      <Div className="flex flex-col gap-x-4 gap-y-1 sm:flex-row sm:flex-wrap">
        {facts.map((fact) => (
          <Span key={fact} className="text-xs text-muted-foreground">
            {fact}
          </Span>
        ))}
      </Div>
      {[
        {
          title: t("dream.receipt.doubts"),
          why: t("dream.receipt.doubtsWhy"),
          lines: doubts,
        },
        { title: t("dream.receipt.lines"), why: null, lines: others },
      ].map(
        ({ title, why, lines }) =>
          lines.length > 0 && (
            <Div key={title} className="flex min-w-0 flex-col gap-2">
              <Div className="flex flex-col gap-0.5">
                <Span className="text-xs font-medium">{title}</Span>
                {why && (
                  <Span className="text-xs text-muted-foreground">{why}</Span>
                )}
              </Div>
              {lines.map((line) => (
                <DreamLine key={line.id} line={line} />
              ))}
            </Div>
          ),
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
      {run.changed.length > 0 && (
        <Div className="flex min-w-0 flex-col gap-1">
          <Span className="text-xs font-medium">
            {t("dream.receipt.changed")}
          </Span>
          {run.changed.map((path) => (
            <FileNameLink
              key={path}
              path={path}
              className="w-fit max-w-full py-1 text-xs"
            />
          ))}
        </Div>
      )}
      {run.more && (
        <Span className="text-sm text-muted-foreground">
          {t("dream.receipt.more")}
        </Span>
      )}
      {canUndo && run.changeId && (
        <UndoChangeButton
          changeId={run.changeId}
          label={t("dream.receipt.undo")}
        />
      )}
    </Div>
  );
}
