"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input, type InputRefObject } from "next-vibe/ui/components/input";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Summary } from "next-vibe/ui/components/summary";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useRef, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { ReviewSourceChannel } from "../enum";
import type { SupplierReviewTranslationKey } from "../i18n";
import type definition from "./definition";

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

export function ReviewIntakeWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const toolCompanyId = useToolCompanyId();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;

  const fileInputRef = useRef<InputRefObject>(null);
  const [loadedFile, setLoadedFile] = useState<{
    filename: string;
    bytes: number;
  } | null>(null);

  const handleFileChange = async (file: File | undefined): Promise<void> => {
    if (!file) {
      return;
    }
    const text = await file.text();
    form.setValue("ublXml", text, { shouldDirty: true });
    form.setValue("sourceChannel", ReviewSourceChannel.UBL_XML, {
      shouldDirty: true,
    });
    form.setValue("sourceFilename", file.name, { shouldDirty: true });
    form.setValue("sourceMimeType", file.type || "application/xml", {
      shouldDirty: true,
    });
    setLoadedFile({ filename: file.name, bytes: file.size });
  };

  const openResolve = (): void => {
    const created = data?.item;
    if (!created) {
      return;
    }
    void import("../[reviewId]/resolve/definition").then(
      ({ default: routes }) => {
        return push(routes.POST, {
          urlPathParams: { reviewId: created.id },
          data: {
            companyId: created.companyId,
            expectedRevision: created.revision,
          },
        });
      },
    );
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("intake.title")}
        subtitle={t("intake.description")}
        backButton={
          interactive && canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("intake.back")}
            </Button>
          ) : undefined
        }
      />

      {interactive && (
        <Div className="flex flex-col gap-4 rounded-lg border bg-card p-4">
          {!toolCompanyId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}

          <Div className="flex flex-wrap items-center gap-3">
            <Input
              ref={fileInputRef}
              type="file"
              accept=".xml,application/xml,text/xml"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                void handleFileChange(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click?.()}
            >
              {t("intake.uploadXml")}
            </Button>
            {loadedFile && (
              <P className="text-sm text-muted-foreground">
                {t("intake.uploadReady", {
                  filename: loadedFile.filename,
                  bytes: loadedFile.bytes,
                })}
              </P>
            )}
          </Div>

          <TextareaFieldWidget
            fieldName="ublXml"
            field={field.children.ublXml}
          />

          <Details>
            <Summary className="cursor-pointer text-sm font-medium">
              {t("fields.sourceChannel")} / {t("fields.supplierName")}
            </Summary>
            <Div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectFieldWidget
                fieldName="sourceChannel"
                field={field.children.sourceChannel}
              />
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
                fieldName="documentNumber"
                field={field.children.documentNumber}
              />
              <CurrencySelectFieldWidget
                fieldName="currency"
                field={field.children.currency}
              />
              <TextFieldWidget
                fieldName="issueDate"
                field={field.children.issueDate}
              />
              <TextFieldWidget
                fieldName="dueDate"
                field={field.children.dueDate}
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
              <TextFieldWidget
                fieldName="supplierIban"
                field={field.children.supplierIban}
              />
              <BooleanFieldWidget
                fieldName="forceDuplicate"
                field={field.children.forceDuplicate}
              />
            </Div>
          </Details>

          <FormAlertWidget field={{}} />

          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: "intake.submit",
              loadingText: "intake.submitting",
            }}
          />
        </Div>
      )}

      {data?.item && (
        <SectionGroup title={t("intake.success.title")}>
          <ResultBanner
            variant="success"
            title={t("intake.success.title")}
            message={
              data.reused
                ? t("intake.reusedNotice")
                : t("intake.success.description")
            }
          >
            <Div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="secondary">{t(data.item.status)}</Badge>
              <Badge variant="outline">{t(data.item.sourceChannel)}</Badge>
              <Badge variant="outline">
                {t("list.confidenceLabel", {
                  percent: Math.round(
                    Number(data.item.overallConfidence) * 100,
                  ),
                })}
              </Badge>
            </Div>
            {data.item.uncertaintyReasons.length > 0 && (
              <Div className="mt-2 flex flex-wrap gap-1.5">
                {data.item.uncertaintyReasons.map((reason) => {
                  const key = REASON_KEY_MAP[reason];
                  return (
                    <Badge key={reason} variant="outline">
                      {key ? t(key) : reason}
                    </Badge>
                  );
                })}
              </Div>
            )}
            {interactive && (
              <Div className="mt-3">
                <Button type="button" size="sm" onClick={openResolve}>
                  {t("intake.openReview")}
                </Button>
              </Div>
            )}
          </ResultBanner>
        </SectionGroup>
      )}
    </WidgetShell>
  );
}
