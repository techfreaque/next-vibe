"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { cellButton, cellPill, rfqVariant } from "../../widget-parts";
import type definition from "./definition";

export function RfqsWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const companyId = form?.watch("companyId");
  const rows = data?.rfqs ?? [];

  const openCreate = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      push(def.default.POST, { data: { companyId } });
    })();
  };
  const openOne = (rfqId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[rfqId]/definition");
      push(def.default.GET, { urlPathParams: { rfqId } });
    })();
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("rfqs.list.title")}
        subtitle={t("rfqs.list.description")}
        actions={
          data?.canBuy ? (
            <Button type="button" onClick={openCreate}>
              {t("rfqs.list.new")}
            </Button>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      <Div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Div className="w-full @md:w-64">
          <SelectFieldWidget fieldName="status" field={c.status} />
        </Div>
      </Div>
      {data ? (
        <RecordTable
          label={t("fields.rfqs")}
          empty={{
            title: t("rfqs.list.empty"),
            message: t("rfqs.list.emptyMessage"),
          }}
          compact={
            <DetailGrid columns={1}>
              {rows.map((row) => (
                <DetailField
                  key={row.id}
                  label={`${row.rfqNumber} · ${row.title}`}
                  value={`${t(row.status)} · ${row.quoted}/${row.invited}`}
                />
              ))}
            </DetailGrid>
          }
          columns={[
            { id: "number", label: t("fields.rfqNumber") },
            { id: "title", label: t("fields.title") },
            { id: "due", label: t("fields.responseDue") },
            { id: "answers", label: t("fields.answers"), numeric: true },
            { id: "status", label: t("fields.status") },
            { id: "winner", label: t("fields.awardedVendor") },
            { id: "action", label: "" },
          ]}
          rows={rows.map((row) => ({
            id: row.id,
            onOpen: (): void => openOne(row.id),
            cells: {
              number: row.rfqNumber,
              title: row.requisitionNumber
                ? `${row.title} (${row.requisitionNumber})`
                : row.title,
              due: row.responseDue
                ? formatDocDate(row.responseDue, locale)
                : "-",
              answers: `${row.quoted} / ${row.invited}`,
              status: cellPill(
                row.status,
                t(row.status),
                rfqVariant(row.status),
              ),
              winner: row.awardedVendorName
                ? `${row.awardedVendorName}${row.purchaseOrderNumber ? ` · ${row.purchaseOrderNumber}` : ""}`
                : "-",
              action: cellButton(t("rfqs.list.open"), (): void =>
                openOne(row.id),
              ),
            },
          }))}
        />
      ) : (
        <LoadingBlock />
      )}
    </WidgetShell>
  );
}
