"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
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
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { TravelOrderStatus } from "../../enum";
import { money, wallClock } from "../../widget-parts";
import type definition from "./definition";

type Order = NonNullable<
  typeof definition.GET.types.ResponseOutput
>["orders"][number];

export function TravelOrdersListWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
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

  const orders = data?.orders ?? [];

  const renderDetails = (order: Order): JSX.Element => (
    <Div className="flex flex-col gap-3">
      <DetailGrid columns={2}>
        <DetailField label={t("fields.purpose")} value={order.purpose} />
        <DetailField
          label={t("fields.returnAt")}
          value={wallClock(order.returnAt)}
        />
        <DetailField label={t("fields.transport")} value={t(order.transport)} />
        <DetailField
          label={t("fields.perDiem")}
          value={money(order.perDiemCents, order.currency, intlLocale)}
        />
        <DetailField
          label={t("fields.mileage")}
          value={money(order.mileageCents, order.currency, intlLocale)}
        />
        <DetailField
          label={t("fields.advance")}
          value={money(order.advanceCents, order.currency, intlLocale)}
        />
      </DetailGrid>
      <Div className="flex flex-wrap gap-2">
        {order.status === TravelOrderStatus.REQUESTED ? (
          <Button size="sm" onClick={() => openDecide(order.id)}>
            {t("decide.titleShort")}
          </Button>
        ) : null}
        {order.status === TravelOrderStatus.APPROVED ? (
          <Button size="sm" onClick={() => openSettle(order.id)}>
            {t("settle.titleShort")}
          </Button>
        ) : null}
        {order.expenseReportId ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (order.expenseReportId) {
                openReport(order.expenseReportId);
              }
            }}
          >
            {t("settle.openReport")}
          </Button>
        ) : null}
      </Div>
    </Div>
  );

  return (
    <AdminForm
      title={t("list.title")}
      description={t("list.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "list.show" }}
        />
      }
      result={
        data ? (
          <RecordTable
            label={t("fields.orders")}
            empty={{ title: t("list.empty"), message: t("list.description") }}
            compact={
              <DetailGrid columns={1}>
                {orders.map((order) => (
                  <DetailField
                    key={order.id}
                    label={`${order.orderNumber} ${order.employeeName}`}
                    value={`${order.destination} · ${t(order.status)}`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "number", label: t("fields.orderNumber") },
              { id: "employee", label: t("fields.employeeId") },
              { id: "destination", label: t("fields.destination") },
              { id: "departAt", label: t("fields.departAt") },
              { id: "status", label: t("fields.status") },
              { id: "total", label: t("fields.total"), numeric: true },
            ]}
            rows={orders.map((order) => ({
              id: order.id,
              cells: {
                number: order.orderNumber,
                employee: order.employeeName,
                destination: `${order.destination} (${order.destinationCountry})`,
                departAt: wallClock(order.departAt),
                status: t(order.status),
                total: money(
                  order.perDiemCents + order.mileageCents,
                  order.currency,
                  intlLocale,
                ),
              },
              expanded: renderDetails(order),
            }))}
          />
        ) : (
          <ResultBanner variant="info" title={t("list.description")} />
        )
      }
    >
      <AdminFormSection title={t("list.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="status" field={c.status} />
      </AdminFormSection>
    </AdminForm>
  );
}
