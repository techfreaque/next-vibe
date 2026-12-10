"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { supportsTextFileDownload } from "next-vibe/ui/lib/download";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { MAX_ORIGINAL_BYTES } from "@/finance/document-archive/limits";

import type definitions from "./definition";
import type { SupplierInvoiceUploadOutput } from "./definition";
import { UploadOutcome } from "./enum";

type Endpoint = typeof definitions.POST;
type Match = SupplierInvoiceUploadOutput["bankMatches"][number];

export function SupplierInvoiceUploadWidget({
  field,
}: {
  field: Endpoint["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Endpoint>();
  const form = useWidgetForm<Endpoint>();
  const result = useWidgetValue<Endpoint>();
  const navigation = useWidgetNavigation();
  const onSubmit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting() === true;
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const [companyId, vendorId, filename] = form.watch([
    "companyId",
    "vendorId",
    "filename",
  ]);
  const reader = useRef<FileReader | null>(null);
  const [pending, setPending] = useState(false);
  const [fileError, setFileError] = useState(false);
  const saved =
    result?.outcome === UploadOutcome.CREATED ||
    result?.outcome === UploadOutcome.LINKED ||
    result?.outcome === UploadOutcome.EXISTING;

  // Carry what was read into the form so a correction only touches one field.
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

  const pick = (file: File | undefined): void => {
    reader.current?.abort();
    reader.current = null;
    form.setValue("file", "", { shouldDirty: true });
    form.setValue("filename", undefined, { shouldDirty: true });
    for (const name of [
      "reference",
      "date",
      "currency",
      "grossAmount",
      "taxAmount",
      "bankDraftBillId",
    ] as const) {
      form.setValue(name, undefined);
    }
    setPending(false);
    setFileError(false);
    if (!file) {
      return;
    }
    if (
      !file.size ||
      file.size > MAX_ORIGINAL_BYTES ||
      file.name.length > 145
    ) {
      setFileError(true);
      return;
    }
    const nextReader = new FileReader();
    reader.current = nextReader;
    setPending(true);
    nextReader.addEventListener("loadend", () => {
      if (reader.current !== nextReader) {
        return;
      }
      const contents =
        typeof nextReader.result === "string"
          ? nextReader.result.split(",")[1]
          : undefined;
      setPending(false);
      if (!contents) {
        setFileError(true);
        return;
      }
      form.setValue("file", contents, { shouldDirty: true });
      form.setValue("filename", file.name, { shouldDirty: true });
    });
    nextReader.readAsDataURL(file);
  };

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
      ? t("widget.sameDay")
      : match.dayDistance > 0
        ? t("widget.daysAfter", { days: match.dayDistance })
        : t("widget.daysBefore", { days: -match.dayDistance });

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
      />
      <FormAlertWidget field={{}} />

      {interactive && !saved && (
        <Div className="flex flex-col gap-3">
          {!companyId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          {!vendorId && (
            <EntityPickerFieldWidget
              fieldName="vendorId"
              field={field.children.vendorId}
              listData={{ companyId }}
            />
          )}
          {supportsTextFileDownload ? (
            <Div className="flex flex-col gap-1.5">
              <Label htmlFor="supplier-invoice-file">
                {t("fields.file.label")}
              </Label>
              <Input
                id="supplier-invoice-file"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(event) => pick(event.target.files?.[0])}
              />
              <Span className="text-xs text-muted-foreground">
                {t("fields.file.description")}
              </Span>
              {fileError && (
                <P className="text-destructive">{t("errors.notPdf")}</P>
              )}
            </Div>
          ) : (
            <P>{t("fields.file.description")}</P>
          )}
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
            title={t(result.outcome)}
            message={
              result.issue
                ? t(result.issue)
                : result.missing.length > 0
                  ? t("widget.missingHint")
                  : undefined
            }
          />
          {result.missing.length > 0 && (
            <Div className="flex flex-wrap items-center gap-1.5 text-sm">
              <Span className="text-muted-foreground">
                {t("response.missing")}:
              </Span>
              {result.missing.map((missing) => (
                <StatusPill
                  key={missing}
                  status={missing}
                  variant="warning"
                  label={t(missing)}
                />
              ))}
            </Div>
          )}
        </Div>
      )}

      {interactive && result && !saved && (
        <Div className="flex flex-col gap-3">
          <Span className="text-sm font-medium">{t("widget.readTitle")}</Span>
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
            <EntityPickerFieldWidget
              fieldName="debitAccountId"
              field={field.children.debitAccountId}
              listData={{ companyId, postableOnly: true }}
            />
          </Div>
        </Div>
      )}

      {result && (
        <Div className="flex flex-col gap-2">
          <Span className="text-sm font-medium">
            {t("widget.paymentTitle")}
          </Span>
          {result.bankMatches.length === 0 ? (
            <P className="text-sm text-muted-foreground">
              {t("widget.noMatches")}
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
                      label={t(match.kind)}
                    />
                    {interactive && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openLine(match.lineId)}
                      >
                        {t("widget.openBankLine")}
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
            {t("widget.openBill")}
          </Button>
        </Div>
      )}

      {interactive && !saved && filename && !pending && (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={result ? "outline" : "default"}
            disabled={submitting}
            onClick={() => run(true)}
          >
            {t("widget.submitPreview")}
          </Button>
          {result && result.missing.length === 0 && (
            <Button
              type="button"
              disabled={submitting}
              onClick={() => run(false)}
            >
              {t("widget.submitSave")}
            </Button>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
