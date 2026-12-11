"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";

import type definition from "./definition";

export function DirectDebitCollectionWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const c = field.children;
  const money = (amount: string): string =>
    formatMoney(amount, "EUR", intlLocale);

  return (
    <AdminForm
      width="wide"
      title={t("collection.title")}
      description={t("collection.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "collection.submit" }}
        />
      }
      secondaryActions={
        data?.content && data.fileName ? (
          <DocumentTextExportButton
            filename={data.fileName}
            content={data.content}
            mimeType="application/xml;charset=utf-8"
            downloadLabel={t("collection.download", {
              fileName: data.fileName,
            })}
            copyLabel={t("collection.copy")}
            copiedLabel={t("collection.copied")}
            copyErrorLabel={t("collection.copyFailed")}
          />
        ) : undefined
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <ResultBanner
              variant={data.collectionNumber ? "success" : "info"}
              title={
                data.collectionNumber
                  ? t("collection.created", { number: data.collectionNumber })
                  : t("collection.previewTitle")
              }
              message={t("collection.summary", {
                count: data.itemCount,
                total: money(data.total),
              })}
            />
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.itemCount")}
                value={String(data.itemCount)}
              />
              <DetailField
                label={t("fields.total")}
                value={money(data.total)}
              />
              <DetailField
                label={t("fields.fileName")}
                value={data.fileName ?? "-"}
              />
            </DetailGrid>
            {[
              { rows: data.included, label: t("fields.included") },
              { rows: data.skipped, label: t("fields.skipped") },
            ].map((group) =>
              group.rows.length > 0 ? (
                <RecordTable
                  key={group.label}
                  label={group.label}
                  compact={
                    <DetailGrid columns={1}>
                      {group.rows.map((row) => (
                        <DetailField
                          key={row.invoiceId}
                          label={`${row.invoiceNumber} · ${row.partnerName}`}
                          value={`${formatMoney(row.amount, row.currency, intlLocale)} · ${row.skipReason ? t(row.skipReason) : row.sequenceType ? t(row.sequenceType) : "-"}`}
                        />
                      ))}
                    </DetailGrid>
                  }
                  columns={[
                    { id: "invoice", label: t("fields.invoiceNumber") },
                    { id: "customer", label: t("fields.partnerId") },
                    { id: "mandate", label: t("fields.reference") },
                    { id: "amount", label: t("fields.amount"), numeric: true },
                    { id: "note", label: t("fields.status") },
                  ]}
                  rows={group.rows.map((row) => ({
                    id: row.invoiceId,
                    cells: {
                      invoice: row.invoiceNumber,
                      customer: row.partnerName,
                      mandate: row.mandateReference ?? "-",
                      amount: formatMoney(row.amount, row.currency, intlLocale),
                      note: row.skipReason
                        ? t(row.skipReason)
                        : row.sequenceType
                          ? t(row.sequenceType)
                          : "",
                    },
                  }))}
                />
              ) : null,
            )}
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("collection.titleShort")} columns={2}>
        <TextFieldWidget fieldName="collectionDate" field={c.collectionDate} />
        <BooleanFieldWidget fieldName="preview" field={c.preview} />
        <TextareaFieldWidget
          fieldName="excludeInvoices"
          field={c.excludeInvoices}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
