"use client";

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { supportsTextFileDownload } from "next-vibe/ui/lib/download";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatMoney,
  formatPercent,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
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
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef, useState } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";

import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { DocumentPreview } from "@/finance/document-archive/document-preview";
import {
  MAX_ORIGINAL_BYTES,
  ORIGINAL_ACCEPT,
  ORIGINAL_FILENAME,
  originalPreviewMime,
} from "@/finance/document-archive/limits";
import { DocumentField, DocumentTotalBar } from "@/finance/document-form";
import { FileDropArea } from "@/finance/file-drop-area";
import vendorDefinition from "@/purchasing/vendor/[vendorId]/get/definition";
import {
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";

import { calculateBillLine, summarizeBillLines } from "./amounts";
import { billDateToday, billDueDateFromTerms } from "./dates";
import type definition from "./definition";
import { BillLineEditor } from "./line-editor";

export function BillCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { canGoBack, pop, push, replace } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const disabled = useWidgetDisabled();
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;
  const companyId = form.watch("companyId");
  const original = form.watch("original");
  const reader = useRef<FileReader | null>(null);
  const [reading, setReading] = useState(false);
  const [fileError, setFileError] = useState(false);
  const previewUrl = useRef<string | undefined>(undefined);
  const [preview, setPreview] = useState<{ url: string; mimeType: string }>();
  const [previewOpen, setPreviewOpen] = useState(false);
  useEffect(
    () => (): void => {
      const currentReader = reader.current;
      reader.current = null;
      currentReader?.abort();
      if (previewUrl.current) {
        URL.revokeObjectURL(previewUrl.current);
      }
    },
    [],
  );

  const pickOriginal = (file: File | undefined): void => {
    const previousReader = reader.current;
    reader.current = null;
    previousReader?.abort();
    if (previewUrl.current) {
      URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = undefined;
    }
    setPreview(undefined);
    setPreviewOpen(false);
    form.setValue("original", undefined, { shouldDirty: true });
    setFileError(false);
    setReading(false);
    if (!file) {
      return;
    }
    if (
      file.size === 0 ||
      file.size > MAX_ORIGINAL_BYTES ||
      !ORIGINAL_FILENAME.test(file.name)
    ) {
      setFileError(true);
      return;
    }
    const next = new FileReader();
    reader.current = next;
    setReading(true);
    next.addEventListener("loadend", () => {
      if (reader.current !== next) {
        return;
      }
      reader.current = null;
      setReading(false);
      const contents =
        typeof next.result === "string" ? next.result.split(",")[1] : undefined;
      if (!contents) {
        setFileError(true);
        return;
      }
      const mimeType = originalPreviewMime(atob(contents.slice(0, 12)));
      if (mimeType) {
        const url = URL.createObjectURL(new Blob([file], { type: mimeType }));
        previewUrl.current = url;
        setPreview({ url, mimeType });
      }
      form.setValue(
        "original",
        { filename: file.name, file: contents },
        { shouldDirty: true, shouldValidate: true },
      );
    });
    next.readAsDataURL(file);
  };
  const needsBillNumber = Boolean(
    original && !form.watch("billNumber")?.trim(),
  );
  const billDate = useWatch({ control: form.control, name: "billDate" });
  const dueDate = useWatch({ control: form.control, name: "dueDate" });
  const vendorId = useWatch({ control: form.control, name: "vendorId" });
  const supplierName = form.watch("supplierName");
  const currency = form.watch("currency") ?? "EUR";
  const lines = form.watch("lineItems") ?? [];
  const automaticDueTime = useRef<number | undefined>(undefined);
  const appliedVendorId = useRef<string | undefined>(undefined);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  // Vendor endpoints check company membership, so every signed-in member picks.
  const canPickVendor = !user.isPublic;
  const readVendor =
    canPickVendor && isInteractive && !data?.id && Boolean(vendorId);
  const vendorOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { vendorId: vendorId ?? "" },
        queryOptions: { enabled: readVendor },
      },
    }),
    [vendorId, readVendor],
  );
  const vendorRead = useEndpoint(
    vendorDefinition,
    vendorOptions,
    logger,
    user,
  ).read;
  const vendor = vendorRead?.data?.result;
  const activeVendor =
    vendor?.isActive && vendor.companyId === companyId && vendor.id === vendorId
      ? vendor
      : undefined;
  const lineSettlement = supportsLineCentSettlement(currency)
    ? LINE_SETTLEMENT_V1
    : undefined;
  const summary = summarizeBillLines(
    lines.map((line) => calculateBillLine(line, lineSettlement)),
  );
  const money = (amount: number): string =>
    formatMoney(amount, currency, locale);

  useEffect(() => {
    if (isInteractive && !data?.id && !billDate) {
      form.setValue("billDate", billDateToday());
    }
  }, [billDate, data?.id, form, isInteractive]);

  useEffect(() => {
    if (vendor && vendor.companyId !== companyId && vendorId === vendor.id) {
      form.setValue("vendorId", undefined, { shouldDirty: true });
      form.setValue("supplierName", undefined, { shouldDirty: true });
      form.setValue("supplierVatNumber", undefined, { shouldDirty: true });
    }
  }, [companyId, form, vendor, vendorId]);

  useEffect(() => {
    if (!activeVendor || appliedVendorId.current === activeVendor.id) {
      return;
    }
    appliedVendorId.current = activeVendor.id;
    form.setValue("supplierName", activeVendor.name, { shouldDirty: true });
    if (!form.getFieldState("supplierVatNumber").isDirty) {
      form.setValue("supplierVatNumber", activeVendor.vatNumber ?? undefined);
    }
    const vendorCurrency = z
      .enum(CurrenciesArr)
      .safeParse(activeVendor.defaultCurrency);
    if (vendorCurrency.success && !form.getFieldState("currency").isDirty) {
      form.setValue("currency", vendorCurrency.data);
    }
  }, [activeVendor, form]);

  const vendorTerms = activeVendor?.defaultPaymentTermsDays;
  const vendorReady = !vendorId || Boolean(activeVendor);
  useEffect(() => {
    if (!isInteractive || data?.id || !vendorReady) {
      return;
    }
    const isManual = form.getFieldState("dueDate").isDirty;
    if (isManual && dueDate === undefined) {
      automaticDueTime.current = undefined;
      form.setValue("dueDate", null, { shouldDirty: true });
      return;
    }
    if (
      isManual ||
      dueDate === null ||
      (dueDate && new Date(dueDate).getTime() !== automaticDueTime.current)
    ) {
      return;
    }

    const suggested = billDueDateFromTerms(billDate, vendorTerms);
    if (suggested && suggested.getTime() !== automaticDueTime.current) {
      automaticDueTime.current = suggested.getTime();
      form.resetField("dueDate", { defaultValue: suggested });
    } else if (!suggested && automaticDueTime.current !== undefined) {
      automaticDueTime.current = undefined;
      form.setValue("dueDate", undefined);
    }
  }, [
    billDate,
    data?.id,
    dueDate,
    form,
    isInteractive,
    vendorReady,
    vendorTerms,
  ]);

  const supplier = supplierName
    ? {
        name: activeVendor?.name ?? supplierName,
        email: activeVendor?.email ?? null,
      }
    : undefined;
  const supplierError =
    form.formState.isSubmitted && !vendorId && !supplierName;
  const pickSupplier = (choice: PickedCustomer): void => {
    appliedVendorId.current = undefined;
    form.setValue("vendorId", choice.id, { shouldDirty: true });
    form.setValue("supplierName", choice.name, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.resetField("supplierVatNumber");
  };

  // Offered only when it would change the date.
  const suggestedDue = activeVendor
    ? billDueDateFromTerms(billDate, vendorTerms)
    : undefined;
  const applyTerms = (): void => {
    const suggested = billDueDateFromTerms(billDate, vendorTerms);
    if (suggested) {
      automaticDueTime.current = suggested.getTime();
      form.resetField("dueDate", { defaultValue: suggested });
    }
  };

  const viewBill = (billId: string): void => {
    void (async (): Promise<void> => {
      const { default: getDefinition } =
        await import("../[billId]/get/definition");
      replace(getDefinition.GET, { urlPathParams: { billId } });
    })();
  };
  useOpenSaved(data?.id, viewBill);

  const addAnother = (selectedCompanyId: string): void => {
    void (async (): Promise<void> => {
      const { default: createDefinition } = await import("./definition");
      push(createDefinition.POST, { data: { companyId: selectedCompanyId } });
    })();
  };

  if (data?.id) {
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={t("post.success.title")}
          message={`${data.supplierNameResponse} · ${formatMoney(data.total, data.currencyResponse ?? currency, locale)}`}
        >
          {isInteractive && (
            <>
              <Button type="button" size="sm" onClick={() => viewBill(data.id)}>
                {t("post.widget.viewButton")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addAnother(data.companyIdResponse)}
              >
                {t("post.widget.addAnotherButton")}
              </Button>
            </>
          )}
        </ResultBanner>
      </WidgetShell>
    );
  }

  return (
    <AdminRecordDetail
      wideBody
      title={t("post.title")}
      subtitle={t("post.description")}
      backButton={
        canGoBack ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
            <ChevronLeft className="h-4 w-4" />
            {t("post.widget.back")}
          </Button>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <Div className="flex w-full min-w-0 flex-col gap-6">
        {isInteractive && supportsTextFileDownload && (
          <DocumentField label={t("post.widget.original")}>
            <FileDropArea
              compact
              accept={ORIGINAL_ACCEPT}
              chooseLabel={t("post.widget.chooseOriginal")}
              replaceLabel={t("post.widget.replaceOriginal")}
              hint={t("post.widget.originalHint", {
                size: MAX_ORIGINAL_BYTES / (1024 * 1024),
              })}
              fileName={original?.filename}
              error={
                fileError || form.formState.errors.original
                  ? t("post.widget.originalError", {
                      size: MAX_ORIGINAL_BYTES / (1024 * 1024),
                    })
                  : undefined
              }
              disabled={disabled}
              onFile={pickOriginal}
            />
            <Div className="flex flex-wrap gap-4">
              {preview && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="px-0"
                  onClick={() => setPreviewOpen(true)}
                >
                  {t("post.widget.viewOriginal")}
                </Button>
              )}
              {(original || fileError || reading) && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="px-0"
                  disabled={disabled}
                  onClick={() => pickOriginal(undefined)}
                >
                  {t("post.widget.removeOriginal")}
                </Button>
              )}
            </Div>
            {preview && original && (
              <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                <DialogContent className="max-w-3xl">
                  <DialogTitle className="break-all">
                    {original.filename}
                  </DialogTitle>
                  <DocumentPreview
                    filename={original.filename}
                    url={preview.url}
                    mimeType={preview.mimeType}
                  />
                </DialogContent>
              </Dialog>
            )}
          </DocumentField>
        )}
        <Div className="grid min-w-0 items-start gap-4 @lg:grid-cols-2">
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          {canPickVendor && isInteractive ? (
            <DocumentField
              label={t("post.widget.supplier")}
              error={
                vendorRead?.isError || (vendor && !activeVendor)
                  ? t("post.errors.vendor")
                  : supplierError
                    ? t("post.widget.supplierMissing")
                    : undefined
              }
            >
              <CustomerPicker
                partnerRole="supplier"
                companyId={companyId}
                selected={supplier}
                disabled={disabled}
                invalid={supplierError}
                onSelect={pickSupplier}
              />
            </DocumentField>
          ) : (
            <TextFieldWidget
              fieldName="supplierName"
              field={{ ...field.children.supplierName, description: undefined }}
            />
          )}

          <DocumentField
            label={t("billNumber.label")}
            help={needsBillNumber ? t("post.widget.originalNumber") : undefined}
          >
            <TextFieldWidget
              fieldName="billNumber"
              field={{
                ...field.children.billNumber,
                label: undefined,
                description: undefined,
              }}
            />
          </DocumentField>

          <Div className="flex min-w-0 flex-col gap-1">
            <Div className="grid min-w-0 grid-cols-2 gap-3">
              <DocumentField label={t("billDate.label")}>
                <DateFieldWidget
                  fieldName="billDate"
                  utcCalendarDay
                  localizedDate
                  field={{
                    ...field.children.billDate,
                    label: undefined,
                    description: undefined,
                  }}
                />
              </DocumentField>
              <DocumentField label={t("dueDate.label")}>
                <DateFieldWidget
                  fieldName="dueDate"
                  utcCalendarDay
                  localizedDate
                  field={{
                    ...field.children.dueDate,
                    schema: dateSchema.optional(),
                    label: undefined,
                    description: undefined,
                  }}
                />
              </DocumentField>
            </Div>
            {suggestedDue &&
              dueDate &&
              new Date(dueDate).getTime() !== suggestedDue.getTime() && (
                <Button
                  type="button"
                  size="sm"
                  variant="link"
                  className="self-start px-0"
                  disabled={disabled || !billDate}
                  onClick={applyTerms}
                >
                  {t("post.widget.terms")}
                </Button>
              )}
          </Div>
        </Div>

        <BillLineEditor money={money} lineSettlement={lineSettlement} />

        <AdminFormMore
          title={t("post.widget.more")}
          expanded={Boolean(
            form.formState.errors.currency ||
            form.formState.errors.purchaseOrderId ||
            form.formState.errors.supplierVatNumber ||
            form.formState.errors.notes,
          )}
        >
          <SelectFieldWidget
            fieldName="currency"
            field={field.children.currency}
          />
          {canPickVendor && companyId && (
            <EntityPickerFieldWidget
              fieldName="purchaseOrderId"
              field={withValue(field.children.purchaseOrderId, undefined, null)}
            />
          )}
          <TextFieldWidget
            fieldName="supplierVatNumber"
            field={{
              ...field.children.supplierVatNumber,
              description: undefined,
            }}
          />
          <Div className="min-w-0 @lg:col-span-2">
            <TextareaFieldWidget
              fieldName="notes"
              field={{ ...field.children.notes, description: undefined }}
            />
          </Div>
        </AdminFormMore>

        {form.formState.isSubmitted && summary.exceedsLimit && (
          <P role="alert" className="text-sm text-destructive">
            {t("post.errors.amounts")}
          </P>
        )}
        {summary.valid && summary.total > 0 && (
          <Div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <P className="text-xs text-muted-foreground">
              {t("post.widget.supplierTotalReview")}
            </P>
            {preview && (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="px-0"
                onClick={() => setPreviewOpen(true)}
              >
                {t("post.widget.viewOriginal")}
              </Button>
            )}
          </Div>
        )}
        <DocumentTotalBar
          inline
          label={t("post.widget.total")}
          total={summary.valid ? money(summary.total) : ""}
          breakdown={
            summary.valid
              ? [
                  `${t("post.widget.net")} ${money(summary.subtotal)}`,
                  ...[...summary.taxByRate]
                    .toSorted(([left], [right]) => left - right)
                    .map(
                      ([rate, amount]) =>
                        `${t("post.widget.tax")} ${formatPercent(rate, locale)} ${money(amount)}`,
                    ),
                ].join(" · ")
              : ""
          }
        >
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.widget.submit" }}
            disabled={reading || fileError || needsBillNumber}
          />
        </DocumentTotalBar>
      </Div>
    </AdminRecordDetail>
  );
}
