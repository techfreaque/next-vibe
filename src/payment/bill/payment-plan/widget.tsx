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
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import type { PlanRowOut } from "./definition-shared";
import { PlanDateSource, PlanStatus, type PlanStatusValue } from "./enum";

function statusVariant(
  status: PlanStatusValue,
): "success" | "warning" | "danger" | "info" | "muted" {
  switch (status) {
    case PlanStatus.OVERDUE:
      return "danger";
    case PlanStatus.HELD:
      return "warning";
    case PlanStatus.IN_BATCH:
      return "success";
    default:
      return "info";
  }
}

function statusCell(status: PlanStatusValue, label: string): JSX.Element {
  return (
    <StatusPill status={status} label={label} variant={statusVariant(status)} />
  );
}

function actionsCell(props: {
  changeLabel: string;
  holdLabel: string;
  onChange: () => void;
  onHold: () => void;
}): JSX.Element {
  return (
    <Div className="flex flex-wrap gap-1">
      <Button size="sm" variant="outline" onClick={props.onChange}>
        {props.changeLabel}
      </Button>
      <Button size="sm" variant="ghost" onClick={props.onHold}>
        {props.holdLabel}
      </Button>
    </Div>
  );
}

export function PaymentPlanWidget({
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
  const rows = data?.rows ?? [];
  const money = (amount: string, currency: string): string =>
    formatMoney(amount, currency, intlLocale);

  const openSchedule = (
    row: PlanRowOut,
    change: { plannedDate?: string; onHold?: boolean },
  ): void => {
    void (async (): Promise<void> => {
      const def = await import("./schedule/definition");
      push(def.default.POST, { data: { billId: row.billId, ...change } });
    })();
  };
  const openRelease = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./release/definition");
      push(def.default.POST, {
        data: { companyId, payDate: data?.today },
      });
    })();
  };
  const openBatches = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../payment-batch/list/definition");
      push(def.default.GET, { data: { companyId } });
    })();
  };
  const openBill = (billId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[billId]/get/definition");
      push(def.default.GET, { urlPathParams: { billId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("plan.title")}
      description={t("plan.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "plan.show" }}
        />
      }
      secondaryActions={
        data?.canManage ? (
          <Div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={openRelease}>
              {t("plan.release")}
            </Button>
            <Button size="sm" variant="outline" onClick={openBatches}>
              {t("plan.batches")}
            </Button>
          </Div>
        ) : undefined
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            {data.totals.length === 0 ? (
              <ResultBanner
                variant="success"
                title={t("plan.empty")}
                message={t("plan.emptyMessage")}
              />
            ) : (
              <DetailGrid columns={3}>
                {data.totals.flatMap((total) => [
                  <DetailField
                    key={`${total.currency}-due`}
                    label={`${t("fields.due")} (${total.currency})`}
                    value={money(total.due, total.currency)}
                  />,
                  <DetailField
                    key={`${total.currency}-overdue`}
                    label={t("fields.overdue")}
                    value={money(total.overdue, total.currency)}
                  />,
                  <DetailField
                    key={`${total.currency}-discounts`}
                    label={t("fields.discounts")}
                    value={money(total.discounts, total.currency)}
                  />,
                ])}
              </DetailGrid>
            )}
            {data.days.length > 0 ? (
              <RecordTable
                label={t("fields.days")}
                compact={null}
                columns={[
                  { id: "date", label: t("fields.plannedDate") },
                  { id: "bills", label: t("fields.billCount"), numeric: true },
                  { id: "amount", label: t("fields.amount"), numeric: true },
                ]}
                rows={data.days.map((day) => ({
                  id: `${day.date}-${day.currency}`,
                  cells: {
                    date: day.date,
                    bills: String(day.bills),
                    amount: money(day.amount, day.currency),
                  },
                }))}
              />
            ) : null}
            {rows.length > 0 ? (
              <RecordTable
                label={t("fields.bills")}
                compact={
                  <DetailGrid columns={1}>
                    {rows.map((row) => (
                      <DetailField
                        key={row.billId}
                        label={`${row.plannedDate} · ${row.supplierName}`}
                        value={`${money(row.plannedAmount, row.currency)} · ${t(row.status)}`}
                      />
                    ))}
                  </DetailGrid>
                }
                columns={[
                  { id: "date", label: t("fields.plannedDate") },
                  { id: "supplier", label: t("fields.supplier") },
                  { id: "bill", label: t("fields.billNumber") },
                  { id: "due", label: t("fields.dueDate") },
                  { id: "why", label: t("fields.dateSource") },
                  { id: "amount", label: t("fields.amount"), numeric: true },
                  { id: "status", label: t("fields.status") },
                  { id: "action", label: "" },
                ]}
                rows={rows.map((row) => ({
                  id: row.billId,
                  onOpen: (): void => openBill(row.billId),
                  cells: {
                    date: row.plannedDate,
                    supplier: row.supplierName,
                    bill: row.billNumber ?? "-",
                    due: row.dueDate ?? "-",
                    why:
                      row.dateSource === PlanDateSource.DISCOUNT &&
                      row.discountAmount
                        ? `${t(row.dateSource)} (-${money(row.discountAmount, row.currency)})`
                        : t(row.dateSource),
                    amount: money(row.plannedAmount, row.currency),
                    status: statusCell(
                      row.status,
                      row.batchNumber
                        ? `${t(row.status)} ${row.batchNumber}`
                        : row.approved
                          ? t(row.status)
                          : `${t(row.status)} · ${t("plan.notApproved")}`,
                    ),
                    action:
                      data.canManage && row.status !== PlanStatus.IN_BATCH
                        ? actionsCell({
                            changeLabel: t("plan.change"),
                            holdLabel:
                              row.status === PlanStatus.HELD
                                ? t("plan.unhold")
                                : t("plan.hold"),
                            onChange: (): void =>
                              openSchedule(row, {
                                plannedDate:
                                  row.plannedDate < data.today
                                    ? data.today
                                    : row.plannedDate,
                              }),
                            onHold: (): void =>
                              openSchedule(row, {
                                onHold: row.status !== PlanStatus.HELD,
                              }),
                          })
                        : null,
                  },
                }))}
              />
            ) : null}
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("plan.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="until" field={c.until} />
      </AdminFormSection>
    </AdminForm>
  );
}
