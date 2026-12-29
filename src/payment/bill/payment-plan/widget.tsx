"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { PlanDateSource, PlanStatus, type PlanStatusValue } from "./enum";
import type { PlanRowOut } from "./shared/endpoint-basics";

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

const supplier = (row: PlanRowOut): JSX.Element => (
  <Div className="flex min-w-0 flex-col">
    <Span className="font-semibold wrap-anywhere">{row.supplierName}</Span>
    <Span className="text-xs text-muted-foreground">{row.billNumber}</Span>
  </Div>
);

export function PaymentPlanWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const [companyId, until] = form.watch(["companyId", "until"]);
  const rows = data?.rows ?? [];
  const money = (amount: string, currency: string): string =>
    formatMoney(amount, currency, intlLocale);
  const day = (date: string): string => formatDocDate(date, locale);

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

  // The bank account belongs to the supplier: once there, every bill has it.
  const openSupplier = (partnerId: string): void => {
    void import("@/contacts/partner/[partnerId]/update/definition").then(
      (def) => push(def.default.PATCH, { urlPathParams: { partnerId } }),
    );
  };

  const canChange = (row: PlanRowOut): boolean =>
    interactive &&
    data?.canManage === true &&
    row.status !== PlanStatus.IN_BATCH;
  const rowActions = (row: PlanRowOut): JSX.Element | null => {
    const withoutIban = row.hasIban ? null : row.vendorId;
    return data && canChange(row) ? (
      <Div className="flex flex-wrap gap-1">
        {withoutIban ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={(): void => openSupplier(withoutIban)}
          >
            {t("plan.addIban")}
          </Button>
        ) : null}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={(): void =>
            openSchedule(row, {
              plannedDate:
                row.plannedDate < data.today ? data.today : row.plannedDate,
            })
          }
        >
          {t("plan.change")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={(): void =>
            openSchedule(row, { onHold: row.status !== PlanStatus.HELD })
          }
        >
          {row.status === PlanStatus.HELD ? t("plan.unhold") : t("plan.hold")}
        </Button>
      </Div>
    ) : null;
  };
  const why = (row: PlanRowOut): string =>
    row.dateSource === PlanDateSource.DISCOUNT && row.discountAmount
      ? `${t(row.dateSource)} (-${money(row.discountAmount, row.currency)})`
      : t(row.dateSource);
  // What keeps a bill out of the next payment run, before someone creates it.
  const blockers = (row: PlanRowOut): string =>
    row.status === PlanStatus.IN_BATCH
      ? ""
      : [
          row.approved ? null : t("plan.notApproved"),
          row.hasIban ? null : t("release.reasons.noIban"),
          row.holdReason,
        ]
          .filter(Boolean)
          .join(" · ");
  const status = (row: PlanRowOut): JSX.Element => (
    <Div className="flex min-w-0 flex-col items-start gap-0.5">
      <StatusPill
        status={row.status}
        label={
          row.batchNumber
            ? `${t(row.status)} ${row.batchNumber}`
            : t(row.status)
        }
        variant={statusVariant(row.status)}
      />
      {blockers(row) ? (
        <Span className="text-xs text-muted-foreground">{blockers(row)}</Span>
      ) : null}
    </Div>
  );
  const openRow = (row: PlanRowOut): (() => void) | undefined =>
    interactive ? (): void => openBill(row.billId) : undefined;

  return (
    <AdminReport
      title={t("plan.title")}
      description={t("plan.description")}
      runFor={companyId ? `${companyId}|${until ?? ""}` : undefined}
      submit={null}
      actions={
        interactive && data?.canManage ? (
          <>
            <Button type="button" variant="outline" onClick={openBatches}>
              {t("plan.batches")}
            </Button>
            {rows.length > 0 ? (
              <Button type="button" onClick={openRelease}>
                {t("plan.release")}
              </Button>
            ) : null}
          </>
        ) : undefined
      }
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <TextFieldWidget fieldName="until" field={c.until} />
        </>
      }
    >
      {data && data.totals.length === 0 ? (
        <ResultBanner
          variant="success"
          title={t("plan.empty")}
          message={t("plan.emptyMessage")}
        />
      ) : null}
      {data?.totals.map((total) => (
        <DetailGrid key={total.currency} columns={3}>
          <DetailField
            label={
              data.totals.length > 1
                ? `${t("fields.due")} (${total.currency})`
                : t("fields.due")
            }
            value={money(total.due, total.currency)}
          />
          <DetailField
            label={t("fields.overdue")}
            value={money(total.overdue, total.currency)}
          />
          <DetailField
            label={t("fields.discounts")}
            value={money(total.discounts, total.currency)}
          />
        </DetailGrid>
      ))}
      {data && rows.length > 0 ? (
        <RecordTable
          label={t("fields.bills")}
          compact={
            <Div className="divide-y rounded-lg border">
              {rows.map((row) => (
                <Div key={row.billId} className="flex flex-col gap-2 p-3">
                  <Div className="flex items-start justify-between gap-3">
                    {interactive ? (
                      <Button
                        type="button"
                        variant="link"
                        className="h-auto min-w-0 justify-start p-0 text-left font-semibold whitespace-normal wrap-anywhere"
                        onClick={(): void => openBill(row.billId)}
                      >
                        {row.supplierName}
                      </Button>
                    ) : (
                      <Span className="min-w-0 font-semibold wrap-anywhere">
                        {row.supplierName}
                      </Span>
                    )}
                    <Span className="shrink-0 font-semibold tabular-nums">
                      {money(row.plannedAmount, row.currency)}
                    </Span>
                  </Div>
                  <Span className="text-xs text-muted-foreground">
                    {[
                      row.billNumber,
                      `${t("fields.plannedDate")}: ${day(row.plannedDate)}`,
                      why(row),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Span>
                  {status(row)}
                  {rowActions(row)}
                </Div>
              ))}
            </Div>
          }
          columns={[
            { id: "supplier", label: t("fields.supplier") },
            { id: "date", label: t("fields.plannedDate") },
            { id: "why", label: t("fields.dateSource") },
            { id: "due", label: t("fields.dueDate") },
            { id: "amount", label: t("fields.amount"), numeric: true },
            { id: "status", label: t("fields.status") },
            ...(rows.some(canChange) ? [{ id: "action", label: "" }] : []),
          ]}
          rows={rows.map((row) => ({
            id: row.billId,
            onOpen: openRow(row),
            cells: {
              supplier: supplier(row),
              date: day(row.plannedDate),
              why: why(row),
              due: row.dueDate ? day(row.dueDate) : "-",
              amount: money(row.plannedAmount, row.currency),
              status: status(row),
              action: rowActions(row),
            },
          }))}
        />
      ) : null}
      {data && data.days.length > 1 ? (
        <SectionGroup title={t("fields.days")}>
          <RecordTable
            label={t("fields.days")}
            compact={null}
            columns={[
              { id: "date", label: t("fields.plannedDate") },
              { id: "bills", label: t("fields.billCount"), numeric: true },
              { id: "amount", label: t("fields.amount"), numeric: true },
            ]}
            rows={data.days.map((entry) => ({
              id: `${entry.date}-${entry.currency}`,
              cells: {
                date: day(entry.date),
                bills: String(entry.bills),
                amount: money(entry.amount, entry.currency),
              },
            }))}
          />
        </SectionGroup>
      ) : null}
    </AdminReport>
  );
}
