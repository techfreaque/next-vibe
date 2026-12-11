"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { JsonFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/json-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { payrollBatchStatusLabelKey } from "../enum";
import {
  formatCentsDecimal,
  parsePayrollImportPayload,
  SAMPLE_SYNTHETIC_PAYROLL_CSV,
} from "../parser";
import type definition from "./definition";

export function PayrollImportWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  const companyId = form.watch("companyId");
  const sourceFormat = form.watch("sourceFormat") ?? "CSV_STANDARD";
  const rawPayload = form.watch("rawPayload");
  const manualLines = form.watch("manualLines");
  const currency = form.watch("currency");

  // Live client-side verification with the same pure engine as the server.
  const livePreview = useMemo(() => {
    if (sourceFormat === "MANUAL_SUMMARY") {
      if (typeof manualLines !== "string" || manualLines.trim().length === 0) {
        return null;
      }
      return parsePayrollImportPayload({ sourceFormat, manualLines });
    }
    if (typeof rawPayload !== "string" || rawPayload.trim().length === 0) {
      return null;
    }
    return parsePayrollImportPayload({ sourceFormat, rawPayload });
  }, [manualLines, rawPayload, sourceFormat]);

  const money = (cents: number, code: string | undefined): string =>
    formatMoney(formatCentsDecimal(cents), code, locale);

  const insertSample = (): void => {
    form.setValue("sourceFormat", "CSV_STANDARD", { shouldDirty: true });
    form.setValue("rawPayload", SAMPLE_SYNTHETIC_PAYROLL_CSV, {
      shouldDirty: true,
    });
  };

  const openList = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../list/definition");
      push(def.default.GET, {
        data: companyId ? { companyId } : undefined,
      });
    })();
  };

  const openPost = (batchId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[batchId]/post/definition");
      push(def.default.POST, {
        urlPathParams: { batchId },
        data: { action: "POST" },
      });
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
      description={t("import.description")}
      backButton={backButton}
      primaryAction={
        data?.id || !interactive ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "import.widget.submit" as const }}
          />
        )
      }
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
            message={t("import.widget.resultSummary", {
              batchNumber: data.batchNumber,
              status: t(payrollBatchStatusLabelKey(data.status)),
              employees: data.employeeCount,
              gross: money(data.totalGrossCents, data.currencyResponse),
              net: money(data.totalNetPayableCents, data.currencyResponse),
            })}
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
                {data.isBalanced && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => openPost(data.id)}
                  >
                    {t("import.widget.reviewAndPost")}
                  </Button>
                )}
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
          <FormAlertWidget field={{}} />
          <ResultBanner
            variant="info"
            title={t("list.widget.disclaimerTitle")}
            message={t("disclaimer")}
          />
          <Div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
            <SelectFieldWidget
              fieldName="sourceFormat"
              field={field.children.sourceFormat}
            />
            <TextFieldWidget
              fieldName="payrollPeriod"
              field={field.children.payrollPeriod}
            />
            <TextFieldWidget
              fieldName="payDate"
              field={field.children.payDate}
            />
            <TextFieldWidget
              fieldName="currency"
              field={field.children.currency}
            />
            <TextFieldWidget
              fieldName="sourceFileName"
              field={field.children.sourceFileName}
            />
          </Div>

          {sourceFormat === "MANUAL_SUMMARY" ? (
            <JsonFieldWidget
              fieldName="manualLines"
              field={field.children.manualLines}
            />
          ) : (
            <Div className="flex flex-col gap-2">
              <TextareaFieldWidget
                fieldName="rawPayload"
                field={field.children.rawPayload}
              />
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
                  <Span className="text-xs text-muted-foreground">
                    {t("import.widget.csvHeaderHint")}
                  </Span>
                </Div>
              )}
            </Div>
          )}

          {livePreview &&
            (livePreview.ok ? (
              <ResultBanner
                variant={
                  livePreview.data.totals.isBalanced ? "success" : "warning"
                }
                title={
                  livePreview.data.totals.isBalanced
                    ? t("import.widget.liveBalanced")
                    : t("import.widget.liveUnbalanced")
                }
                message={t("import.widget.liveSummary", {
                  employees: livePreview.data.totals.employeeCount,
                  gross: money(
                    livePreview.data.totals.totalGrossCents,
                    currency,
                  ),
                  net: money(
                    livePreview.data.totals.totalNetPayableCents,
                    currency,
                  ),
                  discrepancy: money(
                    Math.abs(livePreview.data.totals.discrepancyCents),
                    currency,
                  ),
                })}
              />
            ) : (
              <ResultBanner
                variant="danger"
                title={t("import.widget.liveInvalid")}
                message={t("import.widget.liveInvalidMessage", {
                  line: livePreview.lineNumber ?? 0,
                })}
              />
            ))}

          <Div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <TextFieldWidget
              fieldName="idempotencyKey"
              field={field.children.idempotencyKey}
            />
            <TextareaFieldWidget
              fieldName="notes"
              field={field.children.notes}
            />
          </Div>
        </Div>
      )}
    </AdminForm>
  );
}
