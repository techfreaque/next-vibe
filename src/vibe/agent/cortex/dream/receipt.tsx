"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { WidgetData } from "next-vibe/core/utils/json";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import type { z } from "zod";

import { useCortexViewerOrigin } from "../_shared/use-viewer-origin";
import { cortexViewerHref } from "../_shared/viewer-link";
import { scopedTranslation } from "../i18n";
import { UndoChangeButton } from "../revisions/undo/widget";
import type { memoryRunSchema } from "./constants";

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
  const origin = useCortexViewerOrigin();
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
      {run.changedCount === undefined && (
        <Span className="whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
          {typeof text === "string" && run.changed.length > 0
            ? text
            : t("dream.receipt.unchanged")}
        </Span>
      )}
      <Div className="flex flex-wrap gap-x-4 gap-y-1">
        {facts.map((fact) => (
          <Span key={fact} className="text-xs text-muted-foreground">
            {fact}
          </Span>
        ))}
      </Div>
      {run.changed.length > 0 && (
        <Div className="flex min-w-0 flex-col gap-1">
          <Span className="text-xs font-medium">
            {t("dream.receipt.changed")}
          </Span>
          {run.changed.map((path) => (
            <Link
              key={path}
              href={cortexViewerHref(locale, path, origin)}
              className="w-fit max-w-full py-1 font-mono text-xs underline underline-offset-2 [overflow-wrap:anywhere]"
            >
              {path}
            </Link>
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
