"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Iframe } from "next-vibe/ui/components/iframe";
import { Image } from "next-vibe/ui/components/image";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  downloadFromUrl,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";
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
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { scopedTranslation as archiveTranslation } from "@/finance/document-archive/i18n";
import { MAX_ORIGINAL_BYTES } from "@/finance/document-archive/limits";
import { DocumentField } from "@/finance/document-form";
import { FileDropArea } from "@/finance/file-drop-area";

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
  const response = useWidgetValue<Endpoint>();
  const locale = useWidgetLocale();
  const { t: archiveT } = archiveTranslation.scopedT(locale);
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
  const [supplier, setSupplier] = useState<PickedCustomer>();
  const [fileError, setFileError] = useState(false);
  const [pickedFile, setPickedFile] = useState<File>();
  const [hasPickedFile, setHasPickedFile] = useState(false);
  const [submittedFile, setSubmittedFile] = useState<File>();
  const result =
    !interactive ||
    !hasPickedFile ||
    (pickedFile && submittedFile === pickedFile)
      ? response
      : undefined;
  const [documentPreview, setDocumentPreview] = useState<{
    url: string;
    mimeType: string;
  }>();
  const previewUrl = useRef<string | undefined>(undefined);
  useEffect(
    () => (): void => {
      reader.current?.abort();
      if (previewUrl.current) {
        URL.revokeObjectURL(previewUrl.current);
      }
    },
    [],
  );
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
    if (submitting) {
      return;
    }
    setHasPickedFile(true);
    setSubmittedFile(undefined);
    const previousReader = reader.current;
    reader.current = null;
    previousReader?.abort();
    setPickedFile(undefined);
    if (previewUrl.current) {
      URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = undefined;
    }
    setDocumentPreview(undefined);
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
      const signature = atob(contents.slice(0, 12));
      const mimeType = signature.startsWith("%PDF-")
        ? "application/pdf"
        : signature.startsWith("\x89PNG\r\n\x1a\n")
          ? "image/png"
          : signature.startsWith("\xff\xd8\xff")
            ? "image/jpeg"
            : undefined;
      if (!mimeType) {
        setFileError(true);
        return;
      }
      setPickedFile(file);
      if (supportsTextFileDownload) {
        const url = URL.createObjectURL(new Blob([file], { type: mimeType }));
        previewUrl.current = url;
        setDocumentPreview({ url, mimeType });
      }
      form.setValue("file", contents, { shouldDirty: true });
      form.setValue("filename", file.name, { shouldDirty: true });
    });
    nextReader.readAsDataURL(file);
  };

  const run = (dryRun: boolean): void => {
    setSubmittedFile(pickedFile);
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
        <Div className="flex flex-col gap-5">
          {!companyId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          {supportsTextFileDownload ? (
            <FileDropArea
              accept=".pdf,application/pdf,image/jpeg,image/png"
              chooseLabel={t("widget.choose")}
              replaceLabel={t("widget.otherFile")}
              hint={t("widget.dropHint")}
              fileName={pickedFile?.name}
              error={fileError ? t("errors.notPdf") : undefined}
              disabled={submitting}
              onFile={pick}
            />
          ) : (
            <P>{t("fields.file.description")}</P>
          )}
          {companyId && (!vendorId || supplier) && (
            <DocumentField label={t("fields.vendorId.label")}>
              <CustomerPicker
                companyId={companyId}
                partnerRole="supplier"
                selected={supplier}
                disabled={submitting}
                onSelect={(next) => {
                  setSupplier(next);
                  form.setValue("vendorId", next.id, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }}
              />
            </DocumentField>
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
        <Div className="grid items-start gap-4 lg:grid-cols-2">
          {documentPreview && filename && (
            <Div className="flex min-w-0 flex-col gap-2">
              <Div className="flex flex-wrap items-center justify-between gap-2">
                <Span className="break-all text-sm font-medium">
                  {filename}
                </Span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => downloadFromUrl(filename, documentPreview.url)}
                >
                  {archiveT("actions.download")}
                </Button>
              </Div>
              {documentPreview.mimeType === "application/pdf" ? (
                <Iframe
                  title={filename}
                  src={documentPreview.url}
                  sandbox={null}
                  width="100%"
                  height="560"
                  className="rounded-md border bg-card"
                />
              ) : (
                <Div className="relative min-h-96 w-full overflow-hidden rounded-md border">
                  <Image
                    alt={filename}
                    src={documentPreview.url}
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </Div>
              )}
            </Div>
          )}
          <Div className="flex min-w-0 flex-col gap-3">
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
              <AccountFieldWidget
                fieldName="debitAccountId"
                field={field.children.debitAccountId}
                prefer={["EXPENSE"]}
                companyId={companyId}
              />
            </Div>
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
            disabled={submitting || !vendorId}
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
