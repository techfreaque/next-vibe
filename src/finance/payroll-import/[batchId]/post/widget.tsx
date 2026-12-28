"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatDocMonth,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useState } from "react";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import { payrollBatchStatusLabelKey, payrollLegLabelKey } from "../../enum";
import listDefinition from "../../list/definition";
import { formatCentsDecimal } from "../../parser";
import type definition from "./definition";

export function PayrollPostWidget({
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

  const batchId = form.watch("batchId");
  const action = form.watch("action") ?? "POST";
  const idempotencyKey = form.watch("idempotencyKey");

  // A fresh replay key per page load makes an accidental double click safe.
  useEffect(() => {
    if (interactive && !idempotencyKey) {
      form.setValue("idempotencyKey", crypto.randomUUID());
    }
  }, [form, idempotencyKey, interactive]);

  const toolCompanyId = useToolCompanyId();
  const activeCompanyId = useWorkspaceCompany()?.active?.id;
  const companyId = toolCompanyId ?? activeCompanyId;
  // Opened from the list, the action is already chosen.
  const [askAction] = useState(() => !batchId);
  const batch = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: { companyId, page: 1, pageSize: 100 },
    options: { enabled: interactive && !data && Boolean(batchId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.batches.find((item) => item.id === batchId);

  const openList = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../../list/definition");
      push(def.default.GET);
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
      {t("post.widget.back")}
    </Button>
  ) : undefined;

  const submitText =
    action === "REVERSE"
      ? ("post.widget.submitReverse" as const)
      : ("post.widget.submitPost" as const);

  return (
    <AdminForm
      title={t("post.title")}
      description={t("post.description")}
      backButton={backButton}
      primaryAction={
        data?.id || !interactive ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: submitText }}
          />
        )
      }
    >
      {data?.id ? (
        <Div className="flex flex-col gap-3">
          <ResultBanner
            variant="success"
            title={t("post.success.title")}
            message={t("post.widget.postedSummary", {
              batchNumber: data.batchNumber,
              status: t(payrollBatchStatusLabelKey(data.status)),
              gross: formatMoney(
                formatCentsDecimal(data.totalGrossCents),
                data.currency,
                locale,
              ),
            })}
          >
            {interactive && (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={openList}
                >
                  {t("post.widget.viewList")}
                </Button>
              </Div>
            )}
          </ResultBanner>

          {data.journalLines.length > 0 && (
            <Div className="flex flex-col gap-1">
              <P className="text-sm font-medium">
                {t("post.widget.journalHeading")}
              </P>
              {data.journalLines.map((line) => (
                <Div
                  key={`${line.side}-${line.accountCode}-${line.legKey ?? ""}`}
                  className="flex items-center justify-between gap-3 rounded-md border px-2.5 py-1.5 text-xs"
                >
                  <Span>
                    {`${line.side === "DEBIT" ? t("list.widget.sideDebit") : t("list.widget.sideCredit")} · ${line.accountCode} ${line.accountName}${line.legKey ? ` · ${t(payrollLegLabelKey(line.legKey))}` : ""}`}
                  </Span>
                  <Span className="font-medium">
                    {formatMoney(
                      formatCentsDecimal(line.amountCents),
                      data.currency,
                      locale,
                    )}
                  </Span>
                </Div>
              ))}
            </Div>
          )}
          <P className="text-xs text-muted-foreground">{data.disclaimer}</P>
        </Div>
      ) : (
        <Div className="flex flex-col gap-4">
          <ResultBanner
            variant="info"
            title={t("list.widget.disclaimerTitle")}
            message={t("disclaimer")}
          />

          {!batchId && (
            <EntityPickerFieldWidget
              fieldName="batchId"
              field={{ ...field.children.batchId, hidden: false }}
            />
          )}

          {batch && (
            <DetailGrid>
              <DetailField
                label={batch.batchNumber}
                value={formatDocMonth(batch.payrollPeriod, locale)}
              />
              <DetailField
                label={t("list.response.payDate")}
                value={formatDocDate(batch.payDate, locale)}
              />
              <DetailField
                label={t("list.response.totalGross")}
                value={formatMoney(
                  formatCentsDecimal(batch.totalGrossCents),
                  batch.currency,
                  locale,
                )}
              />
              <DetailField
                label={t("list.response.totalNetPayable")}
                value={formatMoney(
                  formatCentsDecimal(batch.totalNetPayableCents),
                  batch.currency,
                  locale,
                )}
              />
            </DetailGrid>
          )}

          {askAction && (
            <SelectFieldWidget
              fieldName="action"
              field={field.children.action}
            />
          )}

          {batch && action === "POST" && batch.glPreview.length > 0 && (
            <RecordTable
              compact={null}
              label={t("list.widget.previewHeading")}
              columns={[
                { id: "account", label: t("list.widget.previewHeading") },
                { id: "debit", label: t("list.widget.sideDebit") },
                { id: "credit", label: t("list.widget.sideCredit") },
              ]}
              rows={batch.glPreview.map((leg) => {
                const amount = formatMoney(
                  formatCentsDecimal(leg.amountCents),
                  batch.currency,
                  locale,
                );
                return {
                  id: leg.legKey,
                  cells: {
                    account: `${leg.accountCode ?? "?"} ${leg.accountName ?? ""} · ${t(payrollLegLabelKey(leg.legKey))}`,
                    debit: leg.side === "DEBIT" ? amount : "",
                    credit: leg.side === "CREDIT" ? amount : "",
                  },
                };
              })}
            />
          )}

          {action === "REVERSE" && (
            <>
              <TextFieldWidget
                fieldName="reversalDate"
                field={field.children.reversalDate}
              />
              <TextareaFieldWidget
                fieldName="reversalReason"
                field={field.children.reversalReason}
              />
            </>
          )}

          <P className="text-xs text-muted-foreground">
            {t("post.widget.glNotice")}
          </P>
        </Div>
      )}
    </AdminForm>
  );
}
