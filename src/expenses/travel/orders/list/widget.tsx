"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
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
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import type { JSX } from "react";

import { TravelOrderStatus, TravelOrderStatusDB } from "../../enum";
import { countryName, TravelOrderSummary } from "../../use-travel-order";
import { money, wallClock } from "../../widget-parts";
import type definition from "./definition";

type Order = NonNullable<
  typeof definition.GET.types.ResponseOutput
>["orders"][number];

const STATUS_LOOK = {
  [TravelOrderStatus.REQUESTED]: "warning",
  [TravelOrderStatus.APPROVED]: "info",
  [TravelOrderStatus.REJECTED]: "muted",
  [TravelOrderStatus.SETTLED]: "success",
} as const;

export function TravelOrdersListWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.GET>();
  const [companyId, filter] = form.watch(["companyId", "status"]);
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();
  const c = field.children;

  const openDecide = (orderId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[orderId]/decide/definition");
      push(def.default.POST, { urlPathParams: { orderId } });
    })();
  };
  const openSettle = (orderId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[orderId]/settle/definition");
      push(def.default.POST, { urlPathParams: { orderId } });
    })();
  };
  const openReport = (reportId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("@/expenses/report/[reportId]/get/definition");
      push(def.default.GET, { urlPathParams: { reportId } });
    })();
  };

  const openCreate = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      push(def.default.POST, { data: { companyId } });
    })();
  };
  const openLogbook = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../../logbook/list/definition");
      push(def.default.GET, { data: { companyId } });
    })();
  };

  const orders = data?.orders ?? [];

  const statusPill = (order: Order): JSX.Element => (
    <StatusPill
      status={order.status}
      label={t(order.status)}
      variant={STATUS_LOOK[order.status]}
    />
  );
  const rowActions = (order: Order): JSX.Element | null => {
    const reportId = order.expenseReportId;
    if (!interactive) {
      return null;
    }
    if (order.status === TravelOrderStatus.REQUESTED) {
      return (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => openDecide(order.id)}
        >
          {t("list.decide")}
        </Button>
      );
    }
    if (order.status === TravelOrderStatus.APPROVED) {
      return (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => openSettle(order.id)}
        >
          {t("settle.titleShort")}
        </Button>
      );
    }
    return reportId ? (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => openReport(reportId)}
      >
        {t("fields.expenseReport")}
      </Button>
    ) : null;
  };

  const summary = (order: (typeof orders)[number]): JSX.Element => (
    <TravelOrderSummary order={order} />
  );

  return (
    <AdminReport
      title={t("list.title")}
      description={t("list.description")}
      runFor={companyId ? `${companyId}|${filter ?? ""}` : undefined}
      submit={null}
      actions={
        interactive ? (
          <>
            <Button type="button" variant="outline" onClick={openLogbook}>
              {t("logbook.titleShort")}
            </Button>
            <Button type="button" onClick={openCreate}>
              {t("create.titleShort")}
            </Button>
          </>
        ) : undefined
      }
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          {interactive ? (
            <Div className="col-span-full flex flex-wrap items-center gap-1">
              {[undefined, ...TravelOrderStatusDB].map((value) => (
                <Button
                  key={value ?? "all"}
                  type="button"
                  size="sm"
                  aria-pressed={value === filter}
                  variant={value === filter ? "secondary" : "ghost"}
                  onClick={() =>
                    form.setValue("status", value, { shouldDirty: true })
                  }
                >
                  {value ? t(value) : t("list.all")}
                </Button>
              ))}
            </Div>
          ) : (
            <SelectFieldWidget fieldName="status" field={c.status} />
          )}
        </>
      }
    >
      {data ? (
        <RecordTable
          label={t("fields.orders")}
          empty={{
            title: t(filter ? "list.noMatch" : "list.empty"),
            message: filter ? undefined : t("create.description"),
          }}
          compact={
            <Div className="divide-y rounded-lg border">
              {orders.map((order) => (
                <Div key={order.id} className="flex flex-col gap-3 p-3">
                  <Div className="flex flex-wrap items-center justify-between gap-2">
                    <Span className="font-medium">
                      {`${order.orderNumber}, ${order.employeeName}`}
                    </Span>
                    {statusPill(order)}
                  </Div>
                  {summary(order)}
                  {rowActions(order)}
                </Div>
              ))}
            </Div>
          }
          columns={[
            { id: "number", label: t("fields.orderNumber") },
            { id: "employee", label: t("fields.employeeId") },
            { id: "destination", label: t("fields.destination") },
            { id: "departAt", label: t("fields.departAt") },
            { id: "status", label: t("fields.status") },
            { id: "total", label: t("fields.total"), numeric: true },
            ...(interactive ? [{ id: "actions", label: t("list.next") }] : []),
          ]}
          rows={orders.map((order) => ({
            id: order.id,
            cells: {
              number: order.orderNumber,
              employee: order.employeeName,
              destination: `${order.destination}, ${countryName(order.destinationCountry, locale)}`,
              departAt: wallClock(order.departAt, locale),
              status: statusPill(order),
              total: money(
                order.perDiemCents + order.mileageCents,
                order.currency,
                intlLocale,
              ),
              actions: rowActions(order),
            },
            expanded: summary(order),
          }))}
        />
      ) : null}
    </AdminReport>
  );
}
