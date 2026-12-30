"use client";

import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  downloadFile,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";
import {
  formatDocMonth,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef, useState } from "react";

import { FileDropArea } from "@/finance/file-drop-area";

import batchDefinition from "../[batchId]/definition";
import { payrollCsvLabels } from "../csv-columns";
import {
  formatCentsDecimal,
  inspectPayrollCsv,
  parsePayrollImportPayload,
  payrollPeople,
  SAMPLE_SYNTHETIC_PAYROLL_CSV,
  translateParseFailure,
} from "../parser";
import { PayrollCsvMapping } from "./csv-mapping";
import type definition from "./definition";
import { ManualPayrollLines } from "./manual-lines";

export function PayrollImportWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { push, replace, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const web =
    platform === Platform.NEXT_PAGE ||
    platform === Platform.ELECTRON ||
    platform === Platform.FRAME;
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  const [unreadableFile, setUnreadableFile] = useState(false);
  const fileRead = useRef(0);
  const companyId = form.watch("companyId");
  const sourceFormat = form.watch("sourceFormat") ?? "CSV_STANDARD";
  const rawPayload = form.watch("rawPayload");
  const sourceFileName = form.watch("sourceFileName");
  const manualLines = form.watch("manualLines");
  const currency = form.watch("currency");

  const openedBatch = useRef<string>(undefined);
  useEffect(() => {
    if (!interactive || !data?.id || openedBatch.current === data.id) {
      return;
    }
    openedBatch.current = data.id;
    replace(batchDefinition.GET, { urlPathParams: { batchId: data.id } });
  }, [data?.id, interactive, replace]);

  // Live client-side verification with the same pure engine as the server.
  const livePreview = useMemo(() => {
    if (sourceFormat === "MANUAL_SUMMARY") {
      if (typeof manualLines !== "string" || manualLines.trim().length === 0) {
        return null;
      }
      return parsePayrollImportPayload({ sourceFormat, manualLines });
    }
    if (
      typeof rawPayload !== "string" ||
      (!sourceFileName && rawPayload.trim().length === 0)
    ) {
      return null;
    }
    return parsePayrollImportPayload({ sourceFormat, rawPayload });
  }, [manualLines, rawPayload, sourceFormat, sourceFileName]);

  const csvForMapping =
    web &&
    sourceFormat === "CSV_STANDARD" &&
    livePreview?.ok === false &&
    livePreview.code === "INVALID_HEADER" &&
    rawPayload
      ? inspectPayrollCsv(rawPayload)
      : undefined;
  const sample = (): string =>
    payrollCsvLabels[getLanguageFromLocale(locale)].join(",") +
    SAMPLE_SYNTHETIC_PAYROLL_CSV.slice(
      SAMPLE_SYNTHETIC_PAYROLL_CSV.indexOf("\n"),
    );

  const money = (cents: number, code: string | undefined): string =>
    formatMoney(formatCentsDecimal(cents), code, locale);

  const insertSample = (): void => {
    fileRead.current += 1;
    setUnreadableFile(false);
    form.setValue("sourceFormat", "CSV_STANDARD", { shouldDirty: true });
    form.setValue("sourceFileName", undefined);
    form.setValue("rawPayload", sample(), {
      shouldDirty: true,
    });
  };

  const readFile = async (file: File | undefined): Promise<void> => {
    if (!file) {
      return;
    }
    const version = ++fileRead.current;
    setUnreadableFile(false);
    const text = await file.text().catch(() => undefined);
    if (version !== fileRead.current) {
      return;
    }
    if (text === undefined) {
      setUnreadableFile(true);
      form.setValue("rawPayload", undefined, { shouldDirty: true });
      form.setValue("sourceFileName", undefined);
      return;
    }
    form.setValue(
      "sourceFormat",
      /^\s*[[{]/.test(text) ? "JSON_V1" : "CSV_STANDARD",
      {
        shouldDirty: true,
      },
    );
    form.setValue("rawPayload", text, { shouldDirty: true });
    form.setValue("sourceFileName", file.name, { shouldDirty: true });
  };

  const openList = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../list/definition");
      push(def.default.GET, {
        data: companyId ? { companyId } : undefined,
      });
    })();
  };

  const openStatement = (batchId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[batchId]/definition");
      push(def.default.GET, { urlPathParams: { batchId } });
    })();
  };

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("import.widget.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      title={t("import.title")}
      description={data?.id ? undefined : t("import.description")}
      backButton={backButton}
    >
      {data?.id ? (
        <Div className="flex flex-col gap-3">
          <ResultBanner
            variant={data.isBalanced ? "success" : "warning"}
            title={
              data.isBalanced
                ? t("import.widget.reconciledTitle")
                : t("import.widget.draftTitle")
            }
            message={
              data.isBalanced
                ? t("statement.savedSummary", {
                    month: formatDocMonth(data.payrollPeriodResponse, locale),
                    employees: data.employeeCount,
                  })
                : formatDocMonth(data.payrollPeriodResponse, locale)
            }
          >
            {!data.isBalanced && (
              <Div className="flex flex-col gap-1 text-xs">
                <Span className="font-medium">
                  {t("list.widget.discrepancyMessage", {
                    amount: money(
                      Math.abs(data.discrepancyCents),
                      data.currencyResponse,
                    ),
                  })}
                </Span>
                {data.discrepantLines.map((line) => (
                  <Span key={line.employeeRef}>
                    {`${line.employeeRef}: ${money(line.lineDiscrepancyCents, data.currencyResponse)}`}
                  </Span>
                ))}
              </Div>
            )}
            {interactive && (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openStatement(data.id)}
                >
                  {t("statement.viewStatement")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={openList}
                >
                  {t("import.widget.backToList")}
                </Button>
              </Div>
            )}
          </ResultBanner>
          <P className="text-xs text-muted-foreground">{data.disclaimer}</P>
        </Div>
      ) : (
        <Div className="flex flex-col gap-4">
          {interactive && web && sourceFormat !== "MANUAL_SUMMARY" && (
            <FileDropArea
              accept=".csv,.json,.txt,text/csv,text/plain,application/json"
              chooseLabel={t("import.widget.chooseFile")}
              replaceLabel={t("import.widget.otherFile")}
              hint={t("import.widget.dropHint")}
              fileName={sourceFileName || undefined}
              error={
                unreadableFile
                  ? t("statement.unreadableFile")
                  : livePreview?.ok === false && !csvForMapping
                    ? translateParseFailure(
                        t,
                        livePreview.code,
                        livePreview.lineNumber,
                      )
                    : form.formState.errors.rawPayload?.message
              }
              onFile={(file) => void readFile(file)}
            />
          )}
          {csvForMapping && (
            <PayrollCsvMapping
              key={JSON.stringify(csvForMapping.headers)}
              csv={csvForMapping}
              onApply={(value) =>
                form.setValue("rawPayload", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
          )}
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <Div className="grid gap-3 @lg:grid-cols-2">
            <TextFieldWidget
              fieldName="payrollPeriod"
              field={field.children.payrollPeriod}
            />
            <TextFieldWidget
              fieldName="payDate"
              field={field.children.payDate}
            />
          </Div>
          {sourceFormat === "MANUAL_SUMMARY" && (
            <ManualPayrollLines
              locale={locale}
              currency={currency}
              onChange={(value) => {
                form.setValue("manualLines", value, { shouldDirty: true });
                form.setValue("sourceFileName", undefined);
              }}
            />
          )}
          {livePreview?.ok && (
            <SectionGroup title={t("payments.recognised")}>
              <Div className="flex flex-col divide-y">
                {payrollPeople(livePreview.data.lines).map((person) => (
                  <Div
                    key={person.employeeRef}
                    className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 text-sm first:pt-0 last:pb-0"
                  >
                    <Span className="font-medium break-words">
                      {person.employeeRef}
                    </Span>
                    <Div className="flex flex-wrap gap-x-3 gap-y-1 tabular-nums">
                      <Span>
                        {`${t("statement.employerCost")} · ${money(person.employerCostCents, currency)}`}
                      </Span>
                      <Span>
                        {`${t("payments.payout")} · ${money(person.netPayableCents, currency)}`}
                      </Span>
                    </Div>
                  </Div>
                ))}
              </Div>
              <P className="text-base font-semibold">
                {`${t("payments.totalCost")} · ${money(livePreview.data.totals.totalEmployerCostCents, currency)}`}
              </P>
              {!livePreview.data.totals.isBalanced && (
                <ResultBanner
                  variant="warning"
                  title={t("import.widget.liveUnbalanced")}
                  message={t("list.widget.discrepancyMessage", {
                    amount: money(
                      Math.abs(livePreview.data.totals.discrepancyCents),
                      currency,
                    ),
                  })}
                />
              )}
              {interactive && (
                <SubmitButtonWidget<typeof definition.POST>
                  field={{ text: "import.widget.submit" as const }}
                />
              )}
            </SectionGroup>
          )}
          {livePreview?.ok === false && sourceFormat === "MANUAL_SUMMARY" && (
            <ResultBanner
              variant="danger"
              title={t("import.widget.liveInvalid")}
              message={translateParseFailure(
                t,
                livePreview.code,
                livePreview.lineNumber,
              )}
            />
          )}
          <SectionGroup
            title={t("payments.more")}
            collapsible
            defaultOpen={!web || sourceFormat === "MANUAL_SUMMARY"}
          >
            {interactive && sourceFormat === "CSV_STANDARD" && (
              <Div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={insertSample}
                >
                  {t("import.widget.insertSample")}
                </Button>
                {supportsTextFileDownload && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      downloadFile(
                        t("statement.exampleFileName"),
                        `﻿${sample()}`,
                        "text/csv;charset=utf-8",
                      )
                    }
                  >
                    {t("import.widget.downloadSample")}
                  </Button>
                )}
              </Div>
            )}

            <SelectFieldWidget
              fieldName="sourceFormat"
              field={field.children.sourceFormat}
            />
            {sourceFormat !== "MANUAL_SUMMARY" && (
              <>
                <TextareaFieldWidget
                  fieldName="rawPayload"
                  field={field.children.rawPayload}
                />
                {sourceFormat === "CSV_STANDARD" && (
                  <P className="min-w-0 basis-full text-xs text-muted-foreground">
                    {t("import.widget.csvHeaderHint")}
                  </P>
                )}
              </>
            )}
            <CurrencySelectFieldWidget
              emptyIsCompanyCurrency
              fieldName="currency"
              field={field.children.currency}
            />
            <TextFieldWidget
              fieldName="sourceFileName"
              field={field.children.sourceFileName}
            />
            <TextareaFieldWidget
              fieldName="notes"
              field={field.children.notes}
            />
          </SectionGroup>
        </Div>
      )}
    </AdminForm>
  );
}
