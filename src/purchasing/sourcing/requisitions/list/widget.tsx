"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { cellButton, cellPill, requisitionVariant } from "../../widget-parts";
import type definition from "./definition";

export function RequisitionsWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;
  const companyId = form?.watch("companyId");
  const rows = data?.requisitions ?? [];

  const openCreate = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      push(def.default.POST, { data: { companyId } });
    })();
  };
  const openOne = (requisitionId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[requisitionId]/definition");
      push(def.default.GET, { urlPathParams: { requisitionId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("requisitions.list.title")}
      description={t("requisitions.list.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "requisitions.list.show" }}
        />
      }
      secondaryActions={
        data?.canBuy ? (
          <Button size="sm" onClick={openCreate}>
            {t("requisitions.list.new")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
          <RecordTable
            label={t("fields.requisitions")}
            empty={{
              title: t("requisitions.list.empty"),
              message: t("requisitions.list.emptyMessage"),
            }}
            compact={
              <DetailGrid columns={1}>
                {rows.map((row) => (
                  <DetailField
                    key={row.id}
                    label={`${row.requisitionNumber} · ${row.title}`}
                    value={`${t(row.status)} · ${formatMoney(row.estimatedTotal, row.currency, intlLocale)}`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "number", label: t("fields.requisitionNumber") },
              { id: "title", label: t("fields.title") },
              { id: "requestedBy", label: t("fields.requestedBy") },
              { id: "neededBy", label: t("fields.neededBy") },
              { id: "total", label: t("fields.estimatedTotal"), numeric: true },
              { id: "status", label: t("fields.status") },
              { id: "next", label: t("fields.result") },
              { id: "action", label: "" },
            ]}
            rows={rows.map((row) => ({
              id: row.id,
              onOpen: (): void => openOne(row.id),
              cells: {
                number: row.requisitionNumber,
                title: row.title,
                requestedBy: row.requestedBy ?? "-",
                neededBy: row.neededBy ?? "-",
                total: formatMoney(
                  row.estimatedTotal,
                  row.currency,
                  intlLocale,
                ),
                status: cellPill(
                  row.status,
                  t(row.status),
                  requisitionVariant(row.status),
                ),
                next: row.purchaseOrderNumber ?? row.rfqNumber ?? "-",
                action: cellButton(t("requisitions.list.open"), (): void =>
                  openOne(row.id),
                ),
              },
            }))}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("requisitions.list.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="status" field={c.status} />
        <BooleanFieldWidget fieldName="mine" field={c.mine} />
      </AdminFormSection>
    </AdminForm>
  );
}
