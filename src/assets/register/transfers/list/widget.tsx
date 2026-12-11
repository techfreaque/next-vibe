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
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AssetTransferSource } from "../../enum";
import type definition from "./definition";

function change(from: string | null, to: string | null): string {
  if (from === to) {
    return to ?? "-";
  }
  return `${from ?? "-"} → ${to ?? "-"}`;
}

export function AssetTransfersWidget({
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
  const assetId = form?.watch("assetId");
  const transfers = data?.transfers ?? [];

  const openTransfer = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      push(def.default.POST, { data: { companyId, assetId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("transfers.list.title")}
      description={t("transfers.list.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "transfers.list.show" }}
        />
      }
      secondaryActions={
        data?.canManage ? (
          <Button size="sm" variant="outline" onClick={openTransfer}>
            {t("transfers.list.newTransfer")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
          <RecordTable
            label={t("fields.transfers")}
            empty={{
              title: t("transfers.list.empty"),
              message: t("transfers.list.emptyMessage"),
            }}
            compact={
              <DetailGrid columns={1}>
                {transfers.map((row) => (
                  <DetailField
                    key={row.id}
                    label={`${row.transferDate} ${row.inventoryNumber} ${row.assetName}`}
                    value={[
                      change(row.fromLocation, row.toLocation),
                      change(row.fromResponsible, row.toResponsible),
                      row.fromDepartment || row.toDepartment
                        ? change(row.fromDepartment, row.toDepartment)
                        : null,
                      t(row.source),
                    ]
                      .filter((part) => part !== null)
                      .join(" · ")}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "date", label: t("fields.transferDate") },
              { id: "asset", label: t("fields.assetId") },
              { id: "location", label: t("fields.location") },
              { id: "person", label: t("fields.responsiblePerson") },
              { id: "department", label: t("fields.department") },
              { id: "source", label: t("fields.source") },
              { id: "reason", label: t("fields.reason") },
            ]}
            rows={transfers.map((row) => ({
              id: row.id,
              cells: {
                date: row.transferDate,
                asset: `${row.inventoryNumber} ${row.assetName}`,
                location: change(row.fromLocation, row.toLocation),
                person: change(row.fromResponsible, row.toResponsible),
                department: change(row.fromDepartment, row.toDepartment),
                source: t(row.source),
                reason:
                  row.source === AssetTransferSource.EDIT ? "-" : row.reason,
              },
            }))}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("transfers.list.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget fieldName="assetId" field={c.assetId} />
        <EntityPickerFieldWidget
          fieldName="departmentId"
          field={c.departmentId}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
