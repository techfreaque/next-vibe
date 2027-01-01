"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useFillFromSaved } from "next-vibe/unified-ui/hooks/use-fill-from-saved";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import { TravelTransport } from "../../../enum";
import { useTravelOrder } from "../../shared/order-summary";
import { paybackOf } from "../../shared/price";
import { TravelDateTime } from "../../shared/travel-date-time";
import { TripEstimate } from "../../shared/trip-estimate";
import { TripPaybackView } from "../../shared/trip-payback";
import type definition from "./definition";

export function TravelOrderSettleWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const { order } = useTravelOrder(form.watch("orderId"));
  // Start from what was planned: only what turned out different is changed.
  useFillFromSaved(form, order, (fill, record) => {
    fill("returnAt", new Date(record.returnAt));
    fill("distanceKm", record.distanceKm);
    fill("breakfasts", record.meals.breakfasts);
    fill("lunches", record.meals.lunches);
    fill("dinners", record.meals.dinners);
  });
  const person = order
    ? order.isOwn
      ? ({ you: true } as const)
      : { name: order.employeeName }
    : undefined;

  const openReport = (reportId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("@/expenses/report/[reportId]/get/definition");
      push(def.default.GET, { urlPathParams: { reportId } });
    })();
  };

  return (
    <AdminForm
      about={order ? `${order.destination} · ${order.employeeName}` : undefined}
      title={t("settle.title")}
      description={t("settle.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "settle.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={t("settle.success")}
              message={t("next.draftHelp")}
            >
              <Button
                size="sm"
                onClick={() => openReport(data.expenseReportId)}
              >
                {t("settle.openReport")}
              </Button>
            </ResultBanner>
            <TripPaybackView
              payback={paybackOf({
                ...data.order,
                days: data.days,
                receipts: order?.payback.receipts ?? [],
              })}
              currency={data.order.currency}
              person={person}
              companyCar={
                data.order.transport === TravelTransport.COMPANY_VEHICLE
              }
            />
          </>
        ) : undefined
      }
    >
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <TravelDateTime fieldName="returnAt" field={c.returnAt} />
        {!order || order.transport === TravelTransport.PRIVATE_CAR ? (
          <IntFieldWidget
            fieldName="distanceKm"
            field={withValue(c.distanceKm, undefined, null)}
          />
        ) : null}
      </Div>
      <AdminFormSection title={t("settle.meals")}>
        <Div className="grid min-w-0 gap-4 @lg:grid-cols-3">
          <IntFieldWidget
            fieldName="breakfasts"
            field={withValue(c.breakfasts, undefined, null)}
          />
          <IntFieldWidget
            fieldName="lunches"
            field={withValue(c.lunches, undefined, null)}
          />
          <IntFieldWidget
            fieldName="dinners"
            field={withValue(c.dinners, undefined, null)}
          />
        </Div>
      </AdminFormSection>
      {order && data === undefined ? (
        <TripEstimate
          companyId={order.companyId}
          saved={{ ...order, receipts: order.payback.receipts }}
          person={person}
        />
      ) : null}
      <AdminFormMore title={t("settle.accounts")}>
        <AccountFieldWidget
          fieldName="perDiemAccountId"
          field={c.perDiemAccountId}
          prefer={["EXPENSE"]}
        />
        <AccountFieldWidget
          fieldName="mileageAccountId"
          field={c.mileageAccountId}
          prefer={["EXPENSE"]}
        />
      </AdminFormMore>
    </AdminForm>
  );
}
