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
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { billDateToday } from "@/payment/bill/create/dates";

import { TripPurpose } from "../../enum";
import { useTravelOrder } from "../../orders/shared/order-summary";
import { FleetVehiclePicker } from "../../vehicles/picker";
import logbookDefinition from "../list/definition";
import { DriveFields, useCarBook } from "../shared/drive-form";
import { LogbookFindings } from "../shared/findings";
import { clearReadings } from "../shared/use-book-readings";
import type definition from "./definition";

export function VehicleTripAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.POST>();
  const readingsForm = useWidgetForm();
  const [companyId, vehicleAssetId, travelOrderId] = form.watch([
    "companyId",
    "vehicleAssetId",
    "travelOrderId",
  ]);
  const fromTravelOrder = Boolean(form.formState.defaultValues?.travelOrderId);
  const { order } = useTravelOrder(fromTravelOrder ? travelOrderId : undefined);
  const book = useCarBook(companyId, vehicleAssetId);
  const own = book?.ownEmployee ?? undefined;
  // Whoever travels or enters the drive usually drove. It can be changed.
  const driver = fromTravelOrder
    ? order && { id: order.employeeId, name: order.employeeName }
    : own;
  const driverId = driver?.id;
  useEffect(() => {
    if (!interactive || data) {
      return;
    }
    if (!form.getValues("tripDate")) {
      form.setValue("tripDate", billDateToday());
    }
    if (!form.getValues("purpose")) {
      form.setValue("purpose", TripPurpose.BUSINESS);
    }
    if (driverId && !form.getFieldState("driverEmployeeId").isDirty) {
      form.setValue("driverEmployeeId", driverId);
    }
  }, [data, driverId, form, interactive]);
  const openCar = (): void => {
    void import("../../vehicles/definition").then(({ default: def }) =>
      push(def.POST, {
        data: { companyId, assetId: vehicleAssetId },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const openSaved = (): void => {
    if (travelOrderId) {
      void import("../../orders/[orderId]/get/definition").then(
        ({ default: def }) =>
          push(def.GET, { urlPathParams: { orderId: travelOrderId } }),
      );
    } else {
      push(logbookDefinition.GET, { data: { companyId, vehicleAssetId } });
    }
  };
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
          <>
            <ResultBanner
              variant="success"
              title={`${t("trip.success")}: ${data.km} km`}
              message={
                travelOrderId
                  ? t("get.companyCarHelp")
                  : t("trip.savedWithoutOrder")
              }
            >
              {interactive && (
                <Button type="button" onClick={openSaved}>
                  {travelOrderId ? t("get.openTrip") : t("logbook.show")}
                </Button>
              )}
            </ResultBanner>
            {data.finding ? (
              <LogbookFindings
                findings={[data.finding]}
                car={{ companyId, vehicleAssetId }}
              />
            ) : null}
          </>
        ) : undefined
      }
    >
      {interactive && book && vehicleAssetId && book.plate === null ? (
        <ResultBanner
          variant="warning"
          title={t("errors.vehicleNotRegistered")}
        >
          <Button type="button" size="sm" onClick={openCar}>
            {t("vehicle.title")}
          </Button>
        </ResultBanner>
      ) : null}
      {fromTravelOrder && book?.vehicleName ? (
        <Div className="text-sm">
          {t("fields.vehicleAssetId")}: {book.vehicleName}
          {book.plate ? ` (${book.plate})` : ""}
        </Div>
      ) : (
        <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <FleetVehiclePicker
            companyId={companyId}
            onVehicleChange={() => clearReadings(readingsForm)}
          />
        </Div>
      )}
      <DriveFields
        fields={c}
        companyId={companyId}
        vehicleAssetId={vehicleAssetId}
        book={book}
        driver={driver}
        fixedOrder={fromTravelOrder}
      />
    </AdminForm>
  );
}
