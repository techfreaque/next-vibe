"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Pre } from "next-vibe/ui/components/pre";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Summary } from "next-vibe/ui/components/summary";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";
import { z } from "zod";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import {
  type ReviewConfidenceProvenance,
  type ReviewItemDto,
  ReviewResolveAction,
  ReviewStatus,
} from "../../enum";
import type { SupplierReviewTranslationKey } from "../../i18n";
import resolveDefinition from "./definition";

const REASON_KEY_MAP: Readonly<Record<string, SupplierReviewTranslationKey>> = {
  missing_supplier_name: "reasons.missing_supplier_name",
  missing_document_number: "reasons.missing_document_number",
  missing_issue_date: "reasons.missing_issue_date",
  missing_total_amount: "reasons.missing_total_amount",
  missing_currency: "reasons.missing_currency",
  missing_lines: "reasons.missing_lines",
  line_sum_mismatch: "reasons.line_sum_mismatch",
  tax_total_mismatch: "reasons.tax_total_mismatch",
  payable_total_mismatch: "reasons.payable_total_mismatch",
  tax_subtotal_mismatch: "reasons.tax_subtotal_mismatch",
  line_price_mismatch: "reasons.line_price_mismatch",
  buyer_vat_mismatch: "reasons.buyer_vat_mismatch",
  unresolved_supplier: "reasons.unresolved_supplier",
  possible_duplicate: "reasons.possible_duplicate",
  low_extraction_confidence: "reasons.low_extraction_confidence",
  invalid_date: "reasons.invalid_date",
  invalid_amount: "reasons.invalid_amount",
};

const PROVENANCE_KEY_MAP: Readonly<
  Record<ReviewConfidenceProvenance, SupplierReviewTranslationKey>
> = {
  ubl_xml: "provenance.ubl_xml",
  vendor_directory_match: "provenance.vendor_directory_match",
  manual_correction: "provenance.manual_correction",
  extracted_unverified: "provenance.extracted_unverified",
  missing: "provenance.missing",
};

const FIELD_LABEL_MAP: Readonly<Record<string, SupplierReviewTranslationKey>> =
  {
    supplierName: "fields.supplierName",
    supplierVatNumber: "fields.supplierVatNumber",
    supplierRegistrationNumber: "fields.supplierRegistrationNumber",
    supplierIban: "fields.supplierIban",
    documentNumber: "fields.documentNumber",
    issueDate: "fields.issueDate",
    dueDate: "fields.dueDate",
    currency: "fields.currency",
    subtotal: "fields.subtotal",
    taxAmount: "fields.taxAmount",
    totalAmount: "fields.totalAmount",
    lines: "resolve.linesSection",
    buyerVatNumber: "fields.supplierVatNumber",
  };

function scoreBadgeVariant(
  score: number,
): "default" | "secondary" | "destructive" | "outline" {
  if (score >= 0.85) {
    return "secondary";
  }
  if (score >= 0.6) {
    return "outline";
  }
  return "destructive";
}

export function ReviewResolveWidget({
  field,
}: {
  field:
    | (typeof resolveDefinition.POST)["fields"]
    | (typeof resolveDefinition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof resolveDefinition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof resolveDefinition.POST>();
  const onSubmit = useWidgetOnSubmit();
  const isSubmitting = useWidgetIsSubmitting();
  const toolCompanyId = useToolCompanyId();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;

  const postValue = useWidgetValue<typeof resolveDefinition.POST>();
  const reviewId = form.watch("reviewId");
  const companyId = form.watch("companyId") ?? toolCompanyId;

  const canReadDetail =
    interactive &&
    !postValue?.item &&
    z.uuid().safeParse(reviewId).success &&
    z.uuid().safeParse(companyId).success;

  const detailOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { reviewId: reviewId ?? "" },
        initialState: { companyId: companyId ?? "" },
        queryOptions: { enabled: canReadDetail },
      },
    }),
    [canReadDetail, companyId, reviewId],
  );

  const detailQuery = useEndpoint(
    resolveDefinition,
    detailOptions,
    logger,
    user,
  ).read;

  const activeItem: ReviewItemDto | undefined =
    postValue?.item ?? detailQuery?.data?.item;

  const seededRevisionRef = useRef<string | null>(null);
  useEffect(() => {
    if (!interactive || !activeItem) {
      return;
    }
    const marker = `${activeItem.id}:${activeItem.revision}`;
    if (seededRevisionRef.current === marker) {
      return;
    }
    seededRevisionRef.current = marker;
    form.setValue("expectedRevision", activeItem.revision);
    form.setValue("documentType", activeItem.documentType);
    if (activeItem.supplierName !== null) {
      form.setValue("supplierName", activeItem.supplierName);
    }
    if (activeItem.supplierVatNumber !== null) {
      form.setValue("supplierVatNumber", activeItem.supplierVatNumber);
    }
    if (activeItem.supplierRegistrationNumber !== null) {
      form.setValue(
        "supplierRegistrationNumber",
        activeItem.supplierRegistrationNumber,
      );
    }
    if (activeItem.supplierIban !== null) {
      form.setValue("supplierIban", activeItem.supplierIban);
    }
    if (activeItem.documentNumber !== null) {
      form.setValue("documentNumber", activeItem.documentNumber);
    }
    if (activeItem.issueDate !== null) {
      form.setValue("issueDate", activeItem.issueDate);
    }
    if (activeItem.dueDate !== null) {
      form.setValue("dueDate", activeItem.dueDate);
    }
    if (activeItem.currency !== null) {
      form.setValue("currency", activeItem.currency);
    }
    if (activeItem.subtotal !== null) {
      form.setValue("subtotal", Number(activeItem.subtotal));
    }
    if (activeItem.taxAmount !== null) {
      form.setValue("taxAmount", Number(activeItem.taxAmount));
    }
    if (activeItem.totalAmount !== null) {
      form.setValue("totalAmount", Number(activeItem.totalAmount));
    }
  }, [activeItem, form, interactive]);

  const isFinalized =
    activeItem?.status === ReviewStatus.APPROVED_TO_DRAFT ||
    activeItem?.status === ReviewStatus.REJECTED;

  const submitAction = (
    action: (typeof ReviewResolveAction)[keyof typeof ReviewResolveAction],
  ): void => {
    if (activeItem) {
      form.setValue("expectedRevision", activeItem.revision);
    }
    form.setValue("action", action, { shouldDirty: true });
    onSubmit?.();
  };

  const openCreatedBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then(
      ({ default: routes }) => {
        return push(routes.GET, { urlPathParams: { billId } });
      },
    );
  };

  const isPostField = "action" in field.children;
  const confidenceEntries = Object.entries(activeItem?.fieldConfidences ?? {});

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("resolve.title")}
        subtitle={
          activeItem
            ? `${activeItem.supplierName ?? t("reasons.missing_supplier_name")} · ${activeItem.documentNumber ?? t("reasons.missing_document_number")}`
            : t("resolve.description")
        }
        backButton={
          interactive && canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("resolve.back")}
            </Button>
          ) : undefined
        }
      />

      {!activeItem && detailQuery?.isLoading && (
        <LoadingBlock message={t("list.loading")} />
      )}

      <FormAlertWidget field={{}} />

      {activeItem && (
        <>
          <Div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                activeItem.status === ReviewStatus.APPROVED_TO_DRAFT
                  ? "default"
                  : activeItem.status === ReviewStatus.REJECTED
                    ? "destructive"
                    : "secondary"
              }
            >
              {t(activeItem.status)}
            </Badge>
            <Badge variant="outline">{t(activeItem.sourceChannel)}</Badge>
            <Badge variant="outline">{t(activeItem.documentType)}</Badge>
            <Badge
              variant={scoreBadgeVariant(Number(activeItem.overallConfidence))}
            >
              {t("list.confidenceLabel", {
                percent: Math.round(Number(activeItem.overallConfidence) * 100),
              })}
            </Badge>
            <Badge variant="outline">
              {t("list.revisionLabel", { revision: activeItem.revision })}
            </Badge>
          </Div>

          {activeItem.status === ReviewStatus.APPROVED_TO_DRAFT && (
            <ResultBanner
              variant="success"
              title={t("resolve.success.title")}
              message={t("resolve.draftCreatedBanner")}
            >
              {interactive && activeItem.createdBillId && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (activeItem.createdBillId) {
                      openCreatedBill(activeItem.createdBillId);
                    }
                  }}
                >
                  {t("resolve.openCreatedBill")}
                </Button>
              )}
            </ResultBanner>
          )}

          {activeItem.status === ReviewStatus.REJECTED && (
            <ResultBanner
              variant="warning"
              title={t("REJECTED")}
              message={t("resolve.rejectedBanner")}
            />
          )}

          {activeItem.duplicateCandidateBillIds.length > 0 && (
            <SectionGroup title={t("resolve.duplicateSection")}>
              <Div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                <P className="font-medium">
                  {t("list.duplicateAlert", {
                    count: activeItem.duplicateCandidateBillIds.length,
                  })}
                </P>
                <Div className="mt-2 flex flex-wrap gap-2">
                  {activeItem.duplicateCandidateBillIds.map((billId) => (
                    <Button
                      key={billId}
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openCreatedBill(billId)}
                    >
                      {billId.slice(0, 8)}
                    </Button>
                  ))}
                </Div>
              </Div>
            </SectionGroup>
          )}

          {activeItem.uncertaintyReasons.length > 0 && (
            <SectionGroup title={t("resolve.uncertaintySection")}>
              <Div className="flex flex-wrap gap-2">
                {activeItem.uncertaintyReasons.map((reason) => {
                  const key = REASON_KEY_MAP[reason];
                  return (
                    <Badge key={reason} variant="destructive">
                      {key ? t(key) : reason}
                    </Badge>
                  );
                })}
              </Div>
            </SectionGroup>
          )}

          <SectionGroup title={t("resolve.fieldConfidenceSection")}>
            <DetailGrid columns={3}>
              {confidenceEntries.map(([fieldKey, entry]) => {
                const labelKey = FIELD_LABEL_MAP[fieldKey];
                const provKey = PROVENANCE_KEY_MAP[entry.provenance];
                const reasonKey = entry.reason
                  ? REASON_KEY_MAP[entry.reason]
                  : undefined;
                return (
                  <DetailField
                    key={fieldKey}
                    label={labelKey ? t(labelKey) : fieldKey}
                    value={
                      <Div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={scoreBadgeVariant(entry.score)}>
                          {Math.round(entry.score * 100)}%
                        </Badge>
                        <Badge variant="outline">
                          {provKey ? t(provKey) : entry.provenance}
                        </Badge>
                        {reasonKey && (
                          <Badge variant="destructive">{t(reasonKey)}</Badge>
                        )}
                      </Div>
                    }
                  />
                );
              })}
            </DetailGrid>
          </SectionGroup>

          <SectionGroup title={t("resolve.linesSection")}>
            {activeItem.extractedLines.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("resolve.noLines")}
              </P>
            ) : (
              activeItem.extractedLines.map((line, index) => (
                <Div
                  key={`${line.description}-${String(index)}`}
                  className="flex flex-col gap-1 border-t py-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <Div className="min-w-0">
                    <P className="font-medium break-words">
                      {line.description}
                    </P>
                    <P className="text-xs text-muted-foreground">
                      {`${line.quantity} × ${
                        activeItem.currency
                          ? formatMoney(
                              line.unitPrice,
                              activeItem.currency,
                              locale,
                            )
                          : line.unitPrice
                      } · ${t("fields.taxAmount")} ${Math.round(line.taxRate * 100)}%${
                        line.vatCategory ? ` (${line.vatCategory})` : ""
                      }`}
                    </P>
                  </Div>
                  <P className="font-medium tabular-nums">
                    {activeItem.currency
                      ? formatMoney(line.lineTotal, activeItem.currency, locale)
                      : line.lineTotal}
                  </P>
                </Div>
              ))
            )}
          </SectionGroup>

          {activeItem.rawPayloadText && (
            <SectionGroup title={t("resolve.originalPayloadSection")}>
              <P className="text-xs text-muted-foreground">
                {t("list.sha256Label", { digest: activeItem.sourceSha256 })}
              </P>
              <Details>
                <Summary className="cursor-pointer text-sm font-medium">
                  {activeItem.sourceFilename ??
                    t("resolve.originalPayloadSection")}
                </Summary>
                <Pre className="mt-2 max-h-80 overflow-auto rounded-md border bg-muted/40 p-3 text-xs">
                  {activeItem.rawPayloadText}
                </Pre>
              </Details>
            </SectionGroup>
          )}

          {interactive && isPostField && !isFinalized && (
            <SectionGroup title={t("resolve.editFieldsSection")}>
              <Div className="flex flex-col gap-4 rounded-lg border bg-card p-4">
                {!toolCompanyId && (
                  <EntityPickerFieldWidget
                    fieldName="companyId"
                    field={field.children.companyId}
                  />
                )}
                <Div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SelectFieldWidget
                    fieldName="documentType"
                    field={field.children.documentType}
                  />
                  <TextFieldWidget
                    fieldName="supplierName"
                    field={field.children.supplierName}
                  />
                  <TextFieldWidget
                    fieldName="supplierVatNumber"
                    field={field.children.supplierVatNumber}
                  />
                  <TextFieldWidget
                    fieldName="supplierRegistrationNumber"
                    field={field.children.supplierRegistrationNumber}
                  />
                  <TextFieldWidget
                    fieldName="supplierIban"
                    field={field.children.supplierIban}
                  />
                  <TextFieldWidget
                    fieldName="documentNumber"
                    field={field.children.documentNumber}
                  />
                  <TextFieldWidget
                    fieldName="issueDate"
                    field={field.children.issueDate}
                  />
                  <TextFieldWidget
                    fieldName="dueDate"
                    field={field.children.dueDate}
                  />
                  <CurrencySelectFieldWidget
                    fieldName="currency"
                    field={field.children.currency}
                  />
                  <NumberFieldWidget
                    fieldName="subtotal"
                    field={field.children.subtotal}
                  />
                  <NumberFieldWidget
                    fieldName="taxAmount"
                    field={field.children.taxAmount}
                  />
                  <NumberFieldWidget
                    fieldName="totalAmount"
                    field={field.children.totalAmount}
                  />
                </Div>

                <TextFieldWidget
                  fieldName="correctionReason"
                  field={field.children.correctionReason}
                />
                <TextareaFieldWidget
                  fieldName="resolutionNote"
                  field={field.children.resolutionNote}
                />

                <Div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      submitAction(ReviewResolveAction.APPROVE_TO_DRAFT)
                    }
                  >
                    {t("resolve.approveButton")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() =>
                      submitAction(ReviewResolveAction.SAVE_CORRECTIONS)
                    }
                  >
                    {t("resolve.saveCorrectionsButton")}
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={isSubmitting}
                    onClick={() => submitAction(ReviewResolveAction.REJECT)}
                  >
                    {t("resolve.rejectButton")}
                  </Button>
                </Div>
              </Div>
            </SectionGroup>
          )}

          <SectionGroup title={t("resolve.correctionsSection")}>
            {activeItem.correctionHistory.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("resolve.noCorrections")}
              </P>
            ) : (
              activeItem.correctionHistory.map((entry, index) => (
                <Div
                  key={`${entry.field}-${entry.correctedAt}-${String(index)}`}
                  className="border-t py-2 text-sm"
                >
                  <P className="font-medium">
                    {`${entry.field}: ${entry.before ?? "—"} → ${entry.after ?? "—"}`}
                  </P>
                  <P className="text-xs text-muted-foreground">
                    {`${entry.reason} · ${formatDocDate(entry.correctedAt, locale)}`}
                  </P>
                </Div>
              ))
            )}
          </SectionGroup>
        </>
      )}
    </WidgetShell>
  );
}
