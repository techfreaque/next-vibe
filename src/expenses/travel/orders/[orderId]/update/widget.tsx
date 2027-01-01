"use client";

import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import { useTravelOrder } from "../../shared/order-summary";
import { TripExtras, TripFields } from "../../shared/trip-form";
import type definition from "./definition";

export function TravelOrderUpdateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const { order, problem } = useTravelOrder(form.watch("orderId"));
  const c = field.children;
  const filledFor = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!order || filledFor.current === order.id) {
      return;
    }
    filledFor.current = order.id;
    form.setValue("purpose", order.purpose);
    form.setValue("destination", order.destination);
    form.setValue("destinationCountry", order.destinationCountry);
    form.setValue("departAt", new Date(order.departAt));
    form.setValue("returnAt", new Date(order.returnAt));
    form.setValue("transport", order.transport);
    form.setValue("vehicleAssetId", order.vehicleAssetId ?? undefined);
    form.setValue("distanceKm", order.distanceKm);
    form.setValue("breakfasts", order.meals.breakfasts);
    form.setValue("lunches", order.meals.lunches);
    form.setValue("dinners", order.meals.dinners);
    form.setValue("advance", order.advanceCents / 100);
    form.setValue(
      "foreignDailyRate",
      order.foreignDailyRateCents === null
        ? undefined
        : order.foreignDailyRateCents / 100,
    );
  }, [form, order]);

  // Nobody types into fields that the saved trip is about to fill.
  if (interactive && !order) {
    return (
      <AdminForm title={t("update.title")}>
        {problem ? (
          <ResultBanner variant="warning" title={problem} />
        ) : (
          <LoadingBlock />
        )}
      </AdminForm>
    );
  }

  return (
    <AdminForm
      about={order ? `${order.orderNumber} · ${order.employeeName}` : undefined}
      title={t("update.title")}
      description={t("update.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "update.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("update.success")}
            message={`${data.order.orderNumber}: ${t(data.order.status)}`}
          />
        ) : undefined
      }
    >
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <TripFields fields={c} companyId={order?.companyId} />
      </Div>
      <TripExtras fields={c} />
    </AdminForm>
  );
}
