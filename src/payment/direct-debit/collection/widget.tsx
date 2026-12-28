"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Label } from "next-vibe/ui/components/label";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";

import overviewDefinition from "../definition";
import type definition from "./definition";

function useRunOnceFor(
  id: string | undefined,
  submit: (() => void) | undefined,
): void {
  const ranFor = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!id || !submit || ranFor.current === id) {
      return;
    }
    ranFor.current = id;
    submit();
  }, [id, submit]);
}

export function DirectDebitCollectionWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const [companyId, collectionDate, excludeInvoices, existingCollectionId] =
    form.watch([
      "companyId",
      "collectionDate",
      "excludeInvoices",
      "existingCollectionId",
    ]);
  const overview = useApiQuery({
    endpoint: overviewDefinition.GET,
    requestData: { companyId: companyId ?? "", collectionDate },
    options: {
      enabled:
        interactive && !existingCollectionId && Boolean(companyId) && !data,
    },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data;
  const candidates = overview?.candidates ?? [];
  const ready = candidates.filter((row) => row.skipReason === null);
  const left = candidates.filter((row) => row.skipReason !== null);
  const excluded = new Set(
    (excludeInvoices ?? "").split(",").filter((id) => id.length > 0),
  );
  const chosen = ready.filter((row) => !excluded.has(row.invoiceId));
  const chosenTotal = (
    chosen.reduce((sum, row) => sum + Math.round(Number(row.amount) * 100), 0) /
    100
  ).toFixed(2);
  const firstDay = overview?.collectionDateOut;
  // The list below is the preview, so the button creates the file.
  useEffect(() => {
    if (!interactive) {
      return;
    }
    form.setValue("preview", false);
    if (!collectionDate && firstDay) {
      form.setValue("collectionDate", firstDay);
    }
  }, [collectionDate, firstDay, form, interactive]);
  // An earlier file opens at once, there is nothing to choose.
  useRunOnceFor(
    interactive && companyId ? existingCollectionId : undefined,
    useWidgetOnSubmit(),
  );
  const toggle = (invoiceId: string, checked: boolean): void => {
    const next = new Set(excluded);
    if (checked) {
      next.delete(invoiceId);
    } else {
      next.add(invoiceId);
    }
    form.setValue("excludeInvoices", [...next].join(","), {
      shouldDirty: true,
    });
  };
  const money = (amount: string): string =>
    formatMoney(amount, "EUR", intlLocale);

  return (
    <AdminForm
      width="wide"
      title={t("collection.title")}
      description={t(
        interactive ? "collection.intro" : "collection.description",
      )}
      saved={
        data?.collectionNumber !== undefined && data.collectionNumber !== null
      }
      primaryAction={
        interactive ? (
          existingCollectionId || chosen.length === 0 ? undefined : (
            <SubmitButtonWidget<typeof definition.POST>
              field={{ text: "collection.create" }}
            />
          )
        ) : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "collection.submit" }}
          />
        )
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
              message={t(
                data.collectionNumber
                  ? "collection.uploadHint"
                  : "collection.summary",
                { count: data.itemCount, total: money(data.total) },
              )}
            >
              {data.content && data.fileName ? (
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
              ) : null}
            </ResultBanner>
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
      {interactive ? (
        <>
          <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={c.companyId}
            />
            <TextFieldWidget
              fieldName="collectionDate"
              field={{ ...c.collectionDate, description: undefined }}
            />
          </Div>
          {ready.length > 0 ? (
            <Div className="flex flex-col gap-2">
              <Label>{t("fields.included")}</Label>
              <Div className="divide-y rounded-lg border">
                {ready.map((row) => (
                  <Label
                    key={row.invoiceId}
                    htmlFor={`collect-${row.invoiceId}`}
                    className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 font-normal"
                  >
                    <Checkbox
                      id={`collect-${row.invoiceId}`}
                      checked={!excluded.has(row.invoiceId)}
                      onCheckedChange={(checked): void =>
                        toggle(row.invoiceId, checked)
                      }
                    />
                    <Span className="min-w-0 flex-1">
                      {`${row.invoiceNumber}, ${row.partnerName}`}
                    </Span>
                    <Span className="tabular-nums">
                      {formatMoney(row.amount, row.currency, intlLocale)}
                    </Span>
                  </Label>
                ))}
              </Div>
              <Span className="text-sm font-medium">
                {t("collection.summary", {
                  count: chosen.length,
                  total: money(chosenTotal),
                })}
              </Span>
            </Div>
          ) : overview ? (
            <EmptyBlock
              title={t("collection.nothing")}
              message={t("collection.nothingHint")}
            />
          ) : null}
          {left.length > 0 ? (
            <AdminFormMore
              title={t("collection.leftOut", { count: left.length })}
            >
              <DetailGrid columns={1}>
                {left.map((row) => (
                  <DetailField
                    key={row.invoiceId}
                    label={`${row.invoiceNumber}, ${row.partnerName}`}
                    value={row.skipReason ? t(row.skipReason) : ""}
                  />
                ))}
              </DetailGrid>
            </AdminFormMore>
          ) : null}
        </>
      ) : (
        <AdminFormSection title={t("collection.titleShort")} columns={2}>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <TextFieldWidget
            fieldName="collectionDate"
            field={c.collectionDate}
          />
          <BooleanFieldWidget fieldName="preview" field={c.preview} />
          <TextareaFieldWidget
            fieldName="excludeInvoices"
            field={c.excludeInvoices}
          />
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
