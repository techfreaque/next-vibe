"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { StatusPill } from "next-vibe/ui/components/status-pill";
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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function LandedCostsWidget({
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
  const currency = data?.currency ?? "EUR";
  const money = (amount: string): string =>
    formatMoney(amount, currency, intlLocale);

  const openAllocate = (prefill: { receipt?: string; lots?: string }): void => {
    void (async (): Promise<void> => {
      const def = await import("./allocate/definition");
      push(def.default.POST, {
        data: { companyId, preview: true, ...prefill },
      });
    })();
  };

  const bookedPill = (row: {
    journalEntryId: string | null;
    skipReason: string | null;
  }): JSX.Element => (
    <StatusPill
      status={row.journalEntryId ? "booked" : "skipped"}
      label={
        row.journalEntryId
          ? t("list.booked")
          : (row.skipReason ?? t("list.notBooked"))
      }
      variant={row.journalEntryId ? "success" : "warning"}
    />
  );

  return (
    <AdminForm
      width="wide"
      title={t("list.title")}
      description={t("list.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "list.show" }}
        />
      }
      secondaryActions={
        data?.canManage ? (
          <Button size="sm" onClick={(): void => openAllocate({})}>
            {t("list.add")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            {data.rows.length === 0 ? (
              <ResultBanner
                variant="info"
                title={t("list.empty")}
                message={t("list.emptyMessage")}
              />
            ) : (
              <RecordTable
                label={t("fields.allocations")}
                compact={
                  <DetailGrid columns={1}>
                    {data.rows.map((row) => (
                      <DetailField
                        key={row.id}
                        label={`${row.allocationDate} · ${row.reference}`}
                        value={`${money(row.amount)} · ${t(row.method)}`}
                      />
                    ))}
                  </DetailGrid>
                }
                columns={[
                  { id: "date", label: t("fields.date") },
                  { id: "reference", label: t("fields.reference") },
                  { id: "supplier", label: t("fields.supplier") },
                  { id: "method", label: t("fields.method") },
                  { id: "lots", label: t("fields.lotCount"), numeric: true },
                  { id: "amount", label: t("fields.amount"), numeric: true },
                  {
                    id: "inventory",
                    label: t("fields.inventoryAmount"),
                    numeric: true,
                  },
                  { id: "cogs", label: t("fields.cogsAmount"), numeric: true },
                  { id: "booked", label: t("fields.journalEntry") },
                ]}
                rows={data.rows.map((row) => ({
                  id: row.id,
                  cells: {
                    date: row.allocationDate,
                    reference: row.reference,
                    supplier: row.supplierName ?? "-",
                    method: t(row.method),
                    lots: String(row.lots),
                    amount: money(row.amount),
                    inventory: money(row.inventoryAmount),
                    cogs: money(row.cogsAmount),
                    booked: bookedPill(row),
                  },
                }))}
              />
            )}
            {data.lots.length > 0 ? (
              <RecordTable
                label={t("fields.lots")}
                compact={
                  <DetailGrid columns={1}>
                    {data.lots.map((row) => (
                      <DetailField
                        key={row.lotId}
                        label={`${row.lotNumber} · ${row.productName}`}
                        value={`${row.onHandQty} · ${row.unitCost ?? "-"} · +${money(row.landedSoFar)}`}
                      />
                    ))}
                  </DetailGrid>
                }
                columns={[
                  { id: "lot", label: t("fields.lotNumber") },
                  { id: "product", label: t("fields.product") },
                  { id: "warehouse", label: t("fields.warehouse") },
                  { id: "received", label: t("fields.receivedAt") },
                  { id: "receipt", label: t("fields.receipt") },
                  { id: "qty", label: t("fields.onHand"), numeric: true },
                  { id: "unit", label: t("fields.unitCost"), numeric: true },
                  {
                    id: "landed",
                    label: t("fields.landedSoFar"),
                    numeric: true,
                  },
                  { id: "action", label: "" },
                ]}
                rows={data.lots.map((lot) => ({
                  id: lot.lotId,
                  cells: {
                    lot: lot.lotNumber,
                    product: lot.productName,
                    warehouse: lot.warehouseName,
                    received: lot.receivedAt,
                    receipt: lot.sourceReference ?? "-",
                    qty: `${lot.onHandQty} / ${lot.receivedQty}`,
                    unit: lot.unitCost ?? "-",
                    landed: money(lot.landedSoFar),
                    action: data.canManage ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(): void =>
                          openAllocate(
                            lot.sourceReference
                              ? { receipt: lot.sourceReference }
                              : { lots: lot.lotNumber },
                          )
                        }
                      >
                        {t("list.addCost")}
                      </Button>
                    ) : null,
                  },
                }))}
              />
            ) : null}
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("list.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      </AdminFormSection>
    </AdminForm>
  );
}
