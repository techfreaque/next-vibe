"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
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
    <AdminForm
      width="wide"
      title={t("rfqs.list.title")}
      description={t("rfqs.list.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "rfqs.list.show" }}
        />
      }
      secondaryActions={
        data?.canBuy ? (
          <Button size="sm" onClick={openCreate}>
            {t("rfqs.list.new")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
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
                due: row.responseDue ?? "-",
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
        ) : undefined
      }
    >
      <AdminFormSection title={t("rfqs.list.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="status" field={c.status} />
      </AdminFormSection>
    </AdminForm>
  );
}
