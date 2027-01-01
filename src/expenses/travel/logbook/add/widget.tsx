"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { billDateToday } from "@/payment/bill/create/dates";

import { TravelTransport, TripPurpose } from "../../enum";
import { useTravelOrder } from "../../orders/shared/order-summary";
import { carName } from "../../shared/car-name";
import { FleetVehiclePicker } from "../../vehicles/picker";
import logbookDefinition from "../list/definition";
import { DriveFields } from "../shared/drive-form";
import { useCarBook } from "../shared/use-car-book";
import { useDriveEntry } from "../shared/use-drive-entry";
import type definition from "./definition";

export function VehicleTripAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const c = field.children;
  const { push, replace } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.POST>();
  const [companyId, vehicleId, travelOrderId] = form.watch([
    "companyId",
    "vehicleId",
    "travelOrderId",
  ]);
  const fromTravelOrder = Boolean(form.formState.defaultValues?.travelOrderId);
  const { order } = useTravelOrder(fromTravelOrder ? travelOrderId : undefined);
  const book = useCarBook(companyId, vehicleId);
  const state = useDriveEntry(book);
  const own = book?.ownEmployee ?? undefined;
  // Whoever travels or enters the drive usually drove. It can be changed.
  const driver = fromTravelOrder
    ? order && { id: order.employeeId, name: order.employeeName }
    : own;
  const driverId = driver?.id;
  // Opened from a gap, the day is the question: today would be a wrong answer.
  const fromGap = form.formState.defaultValues?.odometerStart !== undefined;
  useEffect(() => {
    if (!interactive || data) {
      return;
    }
    if (!fromGap && !form.getValues("tripDate")) {
      form.setValue("tripDate", billDateToday());
    }
    if (!form.getValues("purpose")) {
      form.setValue("purpose", TripPurpose.BUSINESS);
    }
    if (driverId && !form.getFieldState("driverEmployeeId").isDirty) {
      form.setValue("driverEmployeeId", driverId);
    }
  }, [data, driverId, form, fromGap, interactive]);
  const openSaved = (): void => {
    if (travelOrderId) {
      void import("../../orders/[orderId]/get/definition").then(
        ({ default: def }) =>
          push(def.GET, { urlPathParams: { orderId: travelOrderId } }),
      );
    } else {
      push(logbookDefinition.GET, { data: { companyId, vehicleId } });
    }
  };
  // Opened by its address, the form still ends in the book or in the trip.
  useOpenSaved(data?.tripId, () => {
    if (travelOrderId) {
      void import("../../orders/[orderId]/get/definition").then(
        ({ default: def }) =>
          replace(def.GET, { urlPathParams: { orderId: travelOrderId } }),
      );
    } else {
      replace(logbookDefinition.GET, { data: { companyId, vehicleId } });
    }
  });
  return (
    <AdminForm
      about={order ? `${order.destination} · ${order.orderNumber}` : undefined}
      title={t("trip.title")}
      description={t("trip.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "trip.submit" }}
        />
      }
      // A refusal stands right above the button, beside its way out.
      status={null}
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${t("trip.success")}: ${data.tripKm} km`}
            message={
              data.other
                ? t("entry.otherNow", {
                    date: formatDocDate(data.other.tripDate, locale),
                    km: data.other.km,
                  })
                : travelOrderId &&
                    order?.transport !== TravelTransport.PRIVATE_CAR
                  ? t("get.companyCarHelp")
                  : undefined
            }
          >
            {interactive && (
              <Button type="button" onClick={openSaved}>
                {travelOrderId ? t("get.openTrip") : t("logbook.show")}
              </Button>
            )}
          </ResultBanner>
        ) : undefined
      }
    >
      {fromTravelOrder && book?.car ? (
        <Div className="text-sm">
          {t("fields.vehicleId")}: {carName(book.car)}
        </Div>
      ) : (
        <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <FleetVehiclePicker companyId={companyId} canAdd />
        </Div>
      )}
      <DriveFields
        fields={c}
        companyId={companyId}
        vehicleId={vehicleId}
        state={state}
        driver={driver}
        fixedOrder={fromTravelOrder}
      />
    </AdminForm>
  );
}
