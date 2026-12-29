"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { type JSX, useEffect, useRef } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import {
  ReviewDocumentType,
  type ReviewItemDto,
  ReviewResolveAction,
  ReviewStatus,
} from "../../enum";
import {
  DocumentLines,
  DocumentOrigin,
  DocumentProblems,
} from "../../shared/document-parts";
import definitions from "./definition";

type Endpoint = typeof definitions.POST;

/** Correct a supplier document, then turn it into a draft bill or reject it. */
export function ReviewCheckForm({
  field,
}: {
  field: Endpoint["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Endpoint>();
  const form = useWidgetForm<Endpoint>();
  const onSubmit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting() === true;
  const toolCompanyId = useToolCompanyId();
  const { push } = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const saved = useWidgetValue<Endpoint>();
  const [reviewId, formCompanyId, documentType] = form.watch([
    "reviewId",
    "companyId",
    "documentType",
  ]);
  const companyId = formCompanyId ?? toolCompanyId;
  const query = useApiQuery({
    endpoint: definitions.GET,
    urlPathParams: { reviewId: reviewId ?? "" },
    requestData: { companyId: companyId ?? "" },
    options: { enabled: interactive && Boolean(reviewId && companyId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const item: ReviewItemDto | undefined = saved?.item ?? query.data?.item;

  // Fill the form with what was read, once per version of the document.
  const filled = useRef<string | null>(null);
  useEffect(() => {
    if (!interactive || !item) {
      return;
    }
    const version = `${item.id}:${item.revision}`;
    if (filled.current === version) {
      return;
    }
    filled.current = version;
    form.setValue("expectedRevision", item.revision);
    form.setValue("documentType", item.documentType);
    for (const name of [
      "supplierName",
      "supplierVatNumber",
      "supplierRegistrationNumber",
      "supplierIban",
      "documentNumber",
      "issueDate",
      "dueDate",
      "currency",
    ] as const) {
      const value = item[name];
      if (value !== null) {
        form.setValue(name, value);
      }
    }
    for (const name of ["subtotal", "taxAmount", "totalAmount"] as const) {
      const value = item[name];
      if (value !== null) {
        form.setValue(name, Number(value));
      }
    }
  }, [form, interactive, item]);

  const submit = (
    action: (typeof ReviewResolveAction)[keyof typeof ReviewResolveAction],
  ): void => {
    form.setValue("action", action, { shouldDirty: true });
    onSubmit?.();
  };
  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then((def) =>
      push(def.default.GET, { urlPathParams: { billId } }),
    );
  };
  const recordCreditNote = (): void => {
    if (!item) {
      return;
    }
    const values = form.getValues();
    void import("@/payment/vendor-credit/create/definition").then((def) =>
      push(def.default.POST, {
        data: {
          companyId: item.companyId,
          vendorId: item.matchedVendorId ?? undefined,
          supplierName: values.supplierName,
          supplierVatNumber: values.supplierVatNumber,
          creditNoteNumber: values.documentNumber,
          ...(values.issueDate && {
            issueDate: new Date(`${values.issueDate}T00:00:00Z`),
          }),
          currency: CurrenciesArr.find((code) => code === values.currency),
          lines: item.extractedLines.map((line) => ({
            description: line.description,
            quantity: Math.abs(line.quantity) || 1,
            unitPrice: Math.abs(line.unitPrice),
            taxRate: line.taxRate,
          })),
        },
      }),
    );
  };

  const c = field.children;
  const done =
    item?.status === ReviewStatus.APPROVED_TO_DRAFT ||
    item?.status === ReviewStatus.REJECTED;
  const creditNote = documentType === ReviewDocumentType.CREDIT_NOTE;
  const billId = item?.createdBillId;
  const result =
    item?.status === ReviewStatus.APPROVED_TO_DRAFT ? (
      <ResultBanner
        variant="success"
        title={t("APPROVED_TO_DRAFT")}
        message={t("resolve.draftCreatedBanner")}
      >
        {interactive && billId ? (
          <Button
            type="button"
            size="sm"
            className="mt-2 self-start"
            onClick={() => openBill(billId)}
          >
            {t("resolve.openCreatedBill")}
          </Button>
        ) : null}
      </ResultBanner>
    ) : item?.status === ReviewStatus.REJECTED ? (
      <ResultBanner
        variant="warning"
        title={t("REJECTED")}
        message={t("resolve.rejectedBanner")}
      />
    ) : saved ? (
      <ResultBanner
        variant="success"
        title={t("resolve.correctionsSavedBanner")}
      />
    ) : undefined;

  return (
    <AdminForm
      title={t("resolve.title")}
      description={t("resolve.description")}
      saved={done}
      primaryAction={
        interactive && item ? (
          creditNote ? (
            <Button type="button" onClick={recordCreditNote}>
              {t("resolve.recordCreditNote")}
            </Button>
          ) : (
            <Button
              type="button"
              disabled={submitting}
              onClick={() => submit(ReviewResolveAction.APPROVE_TO_DRAFT)}
            >
              {t("resolve.approveButton")}
            </Button>
          )
        ) : undefined
      }
      secondaryActions={
        interactive && item ? (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => submit(ReviewResolveAction.SAVE_CORRECTIONS)}
            >
              {t("resolve.saveCorrectionsButton")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={submitting}
              onClick={() => submit(ReviewResolveAction.REJECT)}
            >
              {t("resolve.rejectButton")}
            </Button>
          </>
        ) : undefined
      }
      result={result}
    >
      {!toolCompanyId ? (
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      ) : null}
      {!item && query.isLoading ? <LoadingBlock /> : null}
      {item ? (
        <>
          {creditNote ? (
            <ResultBanner
              variant="warning"
              title={t("resolve.creditNoteTitle")}
              message={t("resolve.creditNoteHint")}
            />
          ) : null}
          <DocumentProblems item={item} />
          <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
            <TextFieldWidget fieldName="supplierName" field={c.supplierName} />
            <TextFieldWidget
              fieldName="documentNumber"
              field={c.documentNumber}
            />
            <TextFieldWidget fieldName="issueDate" field={c.issueDate} />
            <TextFieldWidget fieldName="dueDate" field={c.dueDate} />
            <NumberFieldWidget fieldName="subtotal" field={c.subtotal} />
            <NumberFieldWidget fieldName="taxAmount" field={c.taxAmount} />
            <NumberFieldWidget fieldName="totalAmount" field={c.totalAmount} />
            <CurrencySelectFieldWidget
              fieldName="currency"
              field={c.currency}
            />
            <SelectFieldWidget
              fieldName="documentType"
              field={c.documentType}
            />
          </Div>
          <DocumentLines item={item} />
          <TextareaFieldWidget
            fieldName="resolutionNote"
            field={c.resolutionNote}
          />
          <AdminFormMore title={t("resolve.more")}>
            <TextFieldWidget
              fieldName="supplierVatNumber"
              field={c.supplierVatNumber}
            />
            <TextFieldWidget
              fieldName="supplierRegistrationNumber"
              field={c.supplierRegistrationNumber}
            />
            <TextFieldWidget fieldName="supplierIban" field={c.supplierIban} />
            <TextFieldWidget
              fieldName="correctionReason"
              field={c.correctionReason}
            />
          </AdminFormMore>
          <DocumentOrigin item={item} />
        </>
      ) : null}
    </AdminForm>
  );
}
