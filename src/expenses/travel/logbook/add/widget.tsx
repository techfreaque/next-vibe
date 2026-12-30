"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { billDateToday } from "@/payment/bill/create/dates";

import { TripPurpose } from "../../enum";
import { useTravelOrder } from "../../orders/shared/order-summary";
import { FleetVehiclePicker } from "../../vehicles/picker";
import logbookDefinition from "../list/definition";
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
  const [companyId, vehicleAssetId, travelOrderId] = form.watch([
    "companyId",
    "vehicleAssetId",
    "travelOrderId",
  ]);
  const { order } = useTravelOrder(travelOrderId);
  const book = useApiQuery({
    endpoint: logbookDefinition.GET,
    requestData: {
      companyId: companyId ?? "",
      vehicleAssetId: vehicleAssetId ?? "",
    },
    options: { enabled: interactive && Boolean(companyId && vehicleAssetId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data;
  const lastReading = book?.trips.at(-1)?.odometerEnd;
  // A trip starts today, for work, where the last one ended.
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
    if (
      lastReading !== undefined &&
      !form.getFieldState("odometerStart").isDirty
    ) {
      form.setValue("odometerStart", lastReading);
    }
  }, [data, form, interactive, lastReading]);
  const openCar = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../../vehicles/definition");
      push(def.default.POST, {
        data: { companyId, assetId: vehicleAssetId },
        popNavigationOnSuccess: 1,
      });
    })();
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
      saved={data !== undefined}
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={`${t("trip.success")}: ${data.km} km`}
              message={travelOrderId ? t("get.companyCarHelp") : undefined}
            >
              {interactive && (
                <Button type="button" onClick={openSaved}>
                  {travelOrderId ? t("get.openTrip") : t("logbook.show")}
                </Button>
              )}
            </ResultBanner>
            {data.finding ? (
              <ResultBanner
                variant="warning"
                title={t(data.finding.kind)}
                message={t("trip.finding", { km: data.finding.km })}
              />
            ) : null}
          </>
        ) : undefined
      }
    >
      {interactive && (!vehicleAssetId || (book && book.plate === null)) ? (
        <ResultBanner
          variant="warning"
          title={t(
            book && vehicleAssetId
              ? "errors.vehicleNotRegistered"
              : "logbook.chooseCar",
          )}
        >
          <Button type="button" size="sm" onClick={openCar}>
            {t("vehicle.title")}
          </Button>
        </ResultBanner>
      ) : null}
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        {!travelOrderId && (
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        )}
        {travelOrderId && book?.vehicleName ? (
          <Div className="text-sm">
            {t("fields.vehicleAssetId")}: {book.vehicleName}
            {book.plate ? ` (${book.plate})` : ""}
          </Div>
        ) : (
          <FleetVehiclePicker
            companyId={companyId}
            onVehicleChange={() => {
              form.resetField("odometerStart");
              form.resetField("odometerEnd");
            }}
          />
        )}
        <DateFieldWidget
          fieldName="tripDate"
          utcCalendarDay
          field={c.tripDate}
        />
        <TextFieldWidget fieldName="route" field={c.route} />
        {!travelOrderId && (
          <SelectFieldWidget fieldName="purpose" field={c.purpose} />
        )}
        <IntFieldWidget
          fieldName="odometerStart"
          field={withValue(c.odometerStart, undefined, null)}
        />
        <IntFieldWidget
          fieldName="odometerEnd"
          field={withValue(c.odometerEnd, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="driverEmployeeId"
          field={c.driverEmployeeId}
        />
      </Div>
      <AdminFormMore title={t("trip.fuel")}>
        <NumberFieldWidget
          fieldName="fuelLitres"
          presentation="quantity"
          field={withValue(c.fuelLitres, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="fuelCost"
          presentation="money"
          field={withValue(c.fuelCost, undefined, null)}
        />
      </AdminFormMore>
    </AdminForm>
  );
}
