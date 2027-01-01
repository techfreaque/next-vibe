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
import { useFillFromSaved } from "next-vibe/unified-ui/hooks/use-fill-from-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useTravelOrder } from "../../shared/order-summary";
import { TripEstimate } from "../../shared/trip-estimate";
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
  useFillFromSaved(form, order, (fill, record) => {
    fill("purpose", record.purpose);
    fill("destination", record.destination);
    fill("destinationCountry", record.destinationCountry);
    fill("departAt", new Date(record.departAt));
    fill("returnAt", new Date(record.returnAt));
    fill("transport", record.transport);
    fill("vehicleId", record.vehicleId ?? undefined);
    fill("distanceKm", record.distanceKm || undefined);
    fill("breakfasts", record.meals.breakfasts);
    fill("lunches", record.meals.lunches);
    fill("dinners", record.meals.dinners);
    fill("advance", record.advanceCents / 100);
    fill(
      "foreignDailyRate",
      record.foreignDailyRateCents === null
        ? undefined
        : record.foreignDailyRateCents / 100,
    );
  });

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
      about={order ? `${order.destination} · ${order.employeeName}` : undefined}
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
      {interactive && order ? (
        <TripEstimate
          companyId={order.companyId}
          saved={{
            ...order,
            receipts: order.payback.receipts,
            receiptFiles: order.payback.receiptFiles,
          }}
          person={order.isOwn ? { you: true } : { name: order.employeeName }}
        />
      ) : null}
    </AdminForm>
  );
}
