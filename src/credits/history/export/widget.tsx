/**
 * Credit History Export widget
 * Web: day range + Export button, then row count and a Download CSV button.
 * CLI: writes the CSV to ~/Downloads once the response arrives.
 * MCP / AI: row count and file name (the CSV travels in the response data).
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getRuntimeTimeZone } from "next-vibe/core/utils/time-zone";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { downloadFile } from "next-vibe/ui/lib/download";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useRef } from "react";

import { DayRangeInputs } from "@/payment/processor/list-controls";

import { CREDIT_EXPORT_MAX_ROWS, CSV_MIME_TYPE } from "./csv";
import type definition from "./definition";

export function CreditHistoryExportContainer(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const platform = useWidgetPlatform();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const { endpointMutations } = useWidgetContext();
  const isCli = isCliPlatform(platform);
  const isText = isCli || platform === Platform.MCP;
  const isFetching = endpointMutations?.read?.isFetching ?? false;
  const savedFor = useRef<string | null>(null);

  const csv = value?.csv;
  const fileName = value?.fileName;

  // CLI: save the file once per export, like a browser download.
  useEffect(() => {
    if (!isCli || !csv || !fileName || savedFor.current === csv) {
      return;
    }
    savedFor.current = csv;
    downloadFile(fileName, csv, CSV_MIME_TYPE);
  }, [isCli, csv, fileName]);

  const summary =
    value && fileName
      ? [
          value.rowCount === 0
            ? t("get.widget.empty")
            : t("get.widget.rows", {
                count: new Intl.NumberFormat(stableIntlLocale(locale)).format(
                  value.rowCount,
                ),
              }),
          ...(value.truncated
            ? [
                t("get.widget.truncated", {
                  max: new Intl.NumberFormat(stableIntlLocale(locale)).format(
                    CREDIT_EXPORT_MAX_ROWS,
                  ),
                }),
              ]
            : []),
        ]
      : [];

  if (isText) {
    return (
      <Div className="flex flex-col">
        {summary.map((line) => (
          <Span key={line}>{line}</Span>
        ))}
        {isCli && fileName && (
          <Span>{t("get.widget.saved", { fileName })}</Span>
        )}
        {!isCli && fileName && <Span>{fileName}</Span>}
      </Div>
    );
  }

  const from = form?.watch("from");
  const to = form?.watch("to");
  const canSubmit = interactive && !responseOnly && Boolean(onSubmit);

  return (
    <WidgetShell layout="page">
      <Span className="text-sm text-muted-foreground">
        {t("get.widget.intro")}
      </Span>
      {canSubmit && (
        <Div className="flex flex-wrap items-end gap-2">
          <DayRangeInputs
            fromLabel={t("get.from.label")}
            toLabel={t("get.to.label")}
            from={from}
            to={to}
            disabled={isFetching}
            onChange={(patch) => {
              if (patch.from !== undefined) {
                form.setValue("from", patch.from || undefined, {
                  shouldDirty: true,
                });
              }
              if (patch.to !== undefined) {
                form.setValue("to", patch.to || undefined, {
                  shouldDirty: true,
                });
              }
            }}
          />
          <Button
            type="submit"
            size="sm"
            disabled={isFetching}
            onClick={() => {
              form.setValue("timeZone", getRuntimeTimeZone());
              onSubmit?.();
            }}
          >
            {isFetching ? t("get.widget.exporting") : t("get.widget.button")}
          </Button>
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {csv && fileName && (
        <Div className="flex min-w-0 flex-col gap-3 rounded-lg border bg-muted/30 p-3 @md:flex-row @md:items-center">
          <Span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-background">
            <FileText className="h-5 w-5 text-muted-foreground" />
          </Span>
          <Div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <Span className="truncate font-mono text-xs">{fileName}</Span>
            {summary.map((line) => (
              <Span key={line} className="text-xs text-muted-foreground">
                {line}
              </Span>
            ))}
          </Div>
          <Button
            type="button"
            className="shrink-0"
            disabled={value.rowCount === 0}
            onClick={() => downloadFile(fileName, csv, CSV_MIME_TYPE)}
          >
            <Download className="mr-2 h-4 w-4" />
            {t("get.widget.download")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}
