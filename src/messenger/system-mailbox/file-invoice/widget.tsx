/**
 * Platform Mailbox - File PDF attachment as supplier invoice widget
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { type JSX, useEffect } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import { UploadOutcome } from "@/finance/supplier-evidence/upload/enum";
import { scopedTranslation as uploadTranslation } from "@/finance/supplier-evidence/upload/i18n";

import type definitions from "./definition";
import type { SystemMailFileInvoiceOutput } from "./definition";

type Endpoint = typeof definitions.POST;
type Match = SystemMailFileInvoiceOutput["bankMatches"][number];

function formatBytes(size: number): string {
  if (size >= 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (size >= 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${size} B`;
}

export function SystemMailFileInvoiceWidget({
  field,
}: {
  field: Endpoint["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Endpoint>();
  const { t: uploadT } = uploadTranslation.scopedT(useWidgetLocale());
  const form = useWidgetForm<Endpoint>();
  const result = useWidgetValue<Endpoint>();
  const navigation = useWidgetNavigation();
  const onSubmit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting() === true;
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const [companyId] = form.watch(["companyId"]);

  const saved =
    result?.outcome === UploadOutcome.CREATED ||
    result?.outcome === UploadOutcome.LINKED ||
    result?.outcome === UploadOutcome.EXISTING;

  const extracted = result?.extracted;
  useEffect(() => {
    if (!extracted) {
      return;
    }
    if (extracted.reference) {
      form.setValue("reference", extracted.reference);
    }
    if (extracted.date) {
      form.setValue("date", extracted.date);
    }
    if (extracted.currency) {
      form.setValue("currency", extracted.currency);
    }
    if (extracted.grossAmount) {
      form.setValue("grossAmount", extracted.grossAmount);
    }
    if (extracted.taxAmount) {
      form.setValue("taxAmount", extracted.taxAmount);
    }
    if (extracted.debitAccountId) {
      form.setValue("debitAccountId", extracted.debitAccountId);
    }
  }, [extracted, form]);

  const run = (dryRun: boolean): void => {
    form.setValue("dryRun", dryRun, { shouldDirty: true });
    onSubmit?.();
  };

  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, { urlPathParams: { billId } }),
    );
  };

  const openLine = (lineId: string): void => {
    void import("@/finance/bank/candidates/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, { data: { companyId, lineId } }),
    );
  };

  const when = (match: Match): string =>
    match.dayDistance === 0
      ? uploadT("widget.sameDay")
      : match.dayDistance > 0
        ? uploadT("widget.daysAfter", { days: match.dayDistance })
        : uploadT("widget.daysBefore", { days: -match.dayDistance });

  return (
    <WidgetShell layout="page" className="gap-4">
      <WidgetHeader
        size="page"
        title={t("ops.fileInvoice.title")}
        subtitle={t("ops.fileInvoice.description")}
        backButton={<NavigateButtonWidget field={field.children.backButton} />}
      />
      <FormAlertWidget field={{}} />

      {interactive && !saved && (
        <Div className="flex flex-col gap-3">
          <Div className="grid gap-3 sm:grid-cols-3">
            <NumberFieldWidget
              fieldName="messageUid"
              field={field.children.messageUid}
            />
            <NumberFieldWidget
              fieldName="uidValidity"
              field={field.children.uidValidity}
            />
            <TextFieldWidget fieldName="partId" field={field.children.partId} />
          </Div>
          <Div className="grid gap-3 sm:grid-cols-2">
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
            <EntityPickerFieldWidget
              fieldName="vendorId"
              field={field.children.vendorId}
              listData={{ companyId }}
            />
          </Div>
          <TextFieldWidget
            fieldName="filename"
            field={field.children.filename}
          />
        </Div>
      )}

      {result && (
        <Div className="flex flex-col gap-3">
          <ResultBanner
            variant={
              saved
                ? "success"
                : result.outcome === UploadOutcome.NEEDS_FIELDS
                  ? "warning"
                  : "info"
            }
            title={uploadT(result.outcome)}
            message={
              result.issue
                ? uploadT(result.issue)
                : result.missing.length > 0
                  ? uploadT("widget.missingHint")
                  : undefined
            }
          />
          <SectionGroup title={t("ops.fileInvoice.widget.attachmentSummary")}>
            <DetailGrid columns={2}>
              <DetailField
                label={t("message.response.attachments.filename")}
                value={result.storedFilename}
              />
              <DetailField
                label={t("message.response.attachments.partId")}
                value={result.attachmentPartId}
                mono
              />
              <DetailField
                label={t("message.response.attachments.mimeType")}
                value={result.mimeType}
                mono
              />
              <DetailField
                label={t("message.response.attachments.size")}
                value={formatBytes(result.size)}
              />
              <DetailField
                label={t("ops.fileInvoice.response.documentSha256")}
                value={result.documentSha256}
                mono
              />
              {result.billId && (
                <DetailField
                  label={t("ops.fileInvoice.response.billId")}
                  value={result.billId}
                  mono
                />
              )}
              {result.archivedOriginalId && (
                <DetailField
                  label={t("ops.fileInvoice.response.archivedOriginalId")}
                  value={result.archivedOriginalId}
                  mono
                />
              )}
            </DetailGrid>
          </SectionGroup>

          <SectionGroup title={uploadT("widget.readTitle")}>
            <DetailGrid columns={2}>
              <DetailField
                label={t("ops.fileInvoice.fields.reference.label")}
                value={result.extracted.reference ?? "—"}
              />
              <DetailField
                label={t("ops.fileInvoice.fields.date.label")}
                value={result.extracted.date ?? "—"}
              />
              <DetailField
                label={t("ops.fileInvoice.fields.currency.label")}
                value={result.extracted.currency ?? "—"}
              />
              <DetailField
                label={t("ops.fileInvoice.fields.grossAmount.label")}
                value={result.extracted.grossAmount ?? "—"}
              />
              <DetailField
                label={t("ops.fileInvoice.fields.taxAmount.label")}
                value={result.extracted.taxAmount ?? "—"}
              />
            </DetailGrid>
          </SectionGroup>

          {result.missing.length > 0 && (
            <Div className="flex flex-wrap items-center gap-1.5 text-sm">
              <Span className="text-muted-foreground">
                {t("ops.fileInvoice.response.missing")}:
              </Span>
              {result.missing.map((missing) => (
                <StatusPill
                  key={missing}
                  status={missing}
                  variant="warning"
                  label={uploadT(missing)}
                />
              ))}
            </Div>
          )}
        </Div>
      )}

      {interactive && result && !saved && (
        <Div className="flex flex-col gap-3">
          <Span className="text-sm font-medium">
            {uploadT("widget.readTitle")}
          </Span>
          <Div className="grid gap-3 sm:grid-cols-2">
            <TextFieldWidget
              fieldName="reference"
              field={field.children.reference}
            />
            <TextFieldWidget fieldName="date" field={field.children.date} />
            <CurrencySelectFieldWidget
              fieldName="currency"
              field={field.children.currency}
            />
            <TextFieldWidget
              fieldName="grossAmount"
              field={field.children.grossAmount}
            />
            <TextFieldWidget
              fieldName="taxAmount"
              field={field.children.taxAmount}
            />
            <AccountFieldWidget
              fieldName="debitAccountId"
              field={field.children.debitAccountId}
              prefer={["EXPENSE"]}
              companyId={companyId}
            />
          </Div>
        </Div>
      )}

      {result && (
        <Div className="flex flex-col gap-2">
          <Span className="text-sm font-medium">
            {uploadT("widget.paymentTitle")}
          </Span>
          {result.bankMatches.length === 0 ? (
            <P className="text-sm text-muted-foreground">
              {uploadT("widget.noMatches")}
            </P>
          ) : (
            <Div className="divide-y rounded-sm border">
              {result.bankMatches.map((match) => (
                <Div
                  key={match.lineId}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
                >
                  <Div className="flex min-w-0 flex-col gap-0.5">
                    <Span className="font-medium tabular-nums">
                      {[
                        `${Math.abs(Number(match.amount)).toFixed(2)} ${match.currency}`,
                        match.bookedDate,
                      ].join(" · ")}
                    </Span>
                    <Span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
                      {[match.counterparty, match.description, when(match)]
                        .filter(Boolean)
                        .join(" · ")}
                    </Span>
                  </Div>
                  <Div className="flex flex-wrap items-center gap-1.5">
                    <StatusPill
                      status={match.kind}
                      variant="muted"
                      label={uploadT(match.kind)}
                    />
                    {interactive && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openLine(match.lineId)}
                      >
                        {uploadT("widget.openBankLine")}
                      </Button>
                    )}
                  </Div>
                </Div>
              ))}
            </Div>
          )}
        </Div>
      )}

      {interactive && saved && result?.billId && (
        <Div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => openBill(result.billId ?? "")}>
            {uploadT("widget.openBill")}
          </Button>
        </Div>
      )}

      {interactive && !saved && (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={result ? "outline" : "default"}
            disabled={submitting}
            onClick={() => run(true)}
          >
            {uploadT("widget.submitPreview")}
          </Button>
          {result && result.missing.length === 0 && (
            <Button
              type="button"
              disabled={submitting}
              onClick={() => run(false)}
            >
              {uploadT("widget.submitSave")}
            </Button>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
