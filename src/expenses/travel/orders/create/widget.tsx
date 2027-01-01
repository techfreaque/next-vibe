"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { TravelTransport } from "../../enum";
import { paybackOf } from "../shared/price";
import { TripEstimate } from "../shared/trip-estimate";
import { TripExtras, TripFields } from "../shared/trip-form";
import { TripPaybackView } from "../shared/trip-payback";
import type definition from "./definition";

export function TravelOrderCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const { push, replace } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const [companyId, employeeId] = useWidgetForm<typeof definition.POST>().watch(
    ["companyId", "employeeId"],
  );
  const openTrip = (orderId: string): void => {
    void import("../[orderId]/get/definition").then(({ default: def }) =>
      push(def.GET, { urlPathParams: { orderId } }),
    );
  };
  // Saved means opened, also when the form was reached by its address.
  useOpenSaved(data?.order.id, (orderId) => {
    void import("../[orderId]/get/definition").then(({ default: def }) =>
      replace(def.GET, { urlPathParams: { orderId } }),
    );
  });
  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "create.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={t("create.success")}
              message={`${data.order.destination} · ${data.order.orderNumber} · ${t(data.order.status)}`}
            >
              {interactive && (
                <Button type="button" onClick={() => openTrip(data.order.id)}>
                  {t("get.openTrip")}
                </Button>
              )}
            </ResultBanner>
            <TripPaybackView
              payback={paybackOf({
                ...data.order,
                days: data.days,
                receipts: [],
                receiptFiles: 0,
              })}
              currency={data.order.currency}
              companyCar={
                data.order.transport === TravelTransport.COMPANY_VEHICLE
              }
            />
            <Div className="text-xs text-muted-foreground">
              {t("payback.basis", { basis: data.legalBasis })}
            </Div>
          </>
        ) : undefined
      }
    >
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget
          fieldName="employeeId"
          field={{ ...c.employeeId, emptyLabel: "create.forMe" }}
        />
        <TripFields fields={c} companyId={companyId} />
      </Div>
      <TripExtras fields={c} />
      {interactive ? (
        <TripEstimate
          companyId={companyId}
          person={employeeId ? undefined : { you: true }}
        />
      ) : null}
    </AdminForm>
  );
}
