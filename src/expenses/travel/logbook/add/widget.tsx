"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "next-vibe/ui/components/form/form";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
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

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";
import { billDateToday } from "@/payment/bill/create/dates";

import { TripPurpose } from "../../enum";
import travelOrdersDefinition from "../../orders/list/definition";
import { useTravelOrder } from "../../orders/shared/order-summary";
import { FleetVehiclePicker } from "../../vehicles/picker";
import { odometerFindingText } from "../finding";
import logbookDefinition from "../list/definition";
import { matchesTravelDrive } from "../trip-order";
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
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.POST>();
  const [
    companyId,
    vehicleAssetId,
    travelOrderId,
    driverEmployeeId,
    purpose,
    tripDate,
  ] = form.watch([
    "companyId",
    "vehicleAssetId",
    "travelOrderId",
    "driverEmployeeId",
    "purpose",
    "tripDate",
  ]);
  const fromTravelOrder = Boolean(form.formState.defaultValues?.travelOrderId);
  const disabled = useWidgetDisabled();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const day = formatAccountingDateInput(tripDate);
  const canLookUpOrders =
    interactive &&
    !fromTravelOrder &&
    Boolean(companyId && vehicleAssetId && day) &&
    purpose === TripPurpose.BUSINESS;
  const orders = useApiQuery({
    endpoint: travelOrdersDefinition.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: canLookUpOrders },
    logger,
    user,
  });
  const eligible =
    canLookUpOrders && !orders.isLoadingFresh
      ? (orders.data?.orders.filter((candidate) =>
          matchesTravelDrive(candidate, {
            vehicleAssetId,
            driverEmployeeId,
            purpose,
            tripDate: day,
          }),
        ) ?? [])
      : [];
  const invalidOrder = Boolean(
    travelOrderId &&
    !eligible.some((candidate) => candidate.id === travelOrderId),
  );
  const { order } = useTravelOrder(fromTravelOrder ? travelOrderId : undefined);
  const book = useApiQuery({
    endpoint: logbookDefinition.GET,
    requestData: {
      companyId: companyId ?? "",
      vehicleAssetId: vehicleAssetId ?? "",
    },
    options: { enabled: interactive && Boolean(companyId && vehicleAssetId) },
    logger,
    user,
  }).data;
  const lastReading = book?.lastOdometer ?? undefined;
  const travellerId = order?.employeeId;
  // Whoever travels usually drives. It stays a suggestion the person can change.
  useEffect(() => {
    if (interactive && travellerId && !form.getValues("driverEmployeeId")) {
      form.setValue("driverEmployeeId", travellerId);
    }
  }, [form, interactive, travellerId]);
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
              <ResultBanner
                variant="warning"
                title={t("logbook.check")}
                message={odometerFindingText(data.finding, locale)}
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
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        {!fromTravelOrder && (
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        )}
        {fromTravelOrder && book?.vehicleName ? (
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
          field={{ ...c.tripDate, placeholder: "trip.chooseDate" }}
        />
        <TextFieldWidget
          fieldName="route"
          field={{ ...c.route, description: "trip.routeHelp" }}
        />
        {!fromTravelOrder && (
          <SelectFieldWidget fieldName="purpose" field={c.purpose} />
        )}
        <IntFieldWidget
          fieldName="odometerStart"
          field={withValue(
            interactive && lastReading !== undefined
              ? { ...c.odometerStart, description: "trip.odometerHelp" }
              : c.odometerStart,
            undefined,
            null,
          )}
        />
        <IntFieldWidget
          fieldName="odometerEnd"
          field={withValue(c.odometerEnd, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="driverEmployeeId"
          field={c.driverEmployeeId}
          selectedLabel={
            driverEmployeeId === travellerId ? order?.employeeName : undefined
          }
        />
        {interactive && !fromTravelOrder && (
          <FormField
            control={form.control}
            name="travelOrderId"
            render={({ field: input }) => (
              <FormItem className="min-w-0">
                <FormLabel>{t("fields.travelOrderId")}</FormLabel>
                <Select
                  value={input.value ?? "standalone"}
                  disabled={disabled || (!input.value && eligible.length === 0)}
                  onValueChange={(id) =>
                    input.onChange(id === "standalone" ? undefined : id)
                  }
                >
                  <FormControl>
                    <SelectTrigger
                      className="min-w-0 [&>span]:truncate [&>svg]:shrink-0"
                      ref={input.ref}
                    >
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="standalone">
                      {t("trip.noOrder")}
                    </SelectItem>
                    {travelOrderId && invalidOrder && (
                      <SelectItem value={travelOrderId} disabled>
                        {t("trip.orderIneligible")}
                      </SelectItem>
                    )}
                    {eligible.map((candidate) => (
                      <SelectItem key={candidate.id} value={candidate.id}>
                        {`${candidate.destination} · ${candidate.orderNumber} · ${candidate.employeeName}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>{t("trip.linkHelp")}</FormDescription>
                {invalidOrder && (
                  <Div className="text-sm text-destructive">
                    {t("trip.orderIneligible")}
                  </Div>
                )}
                <FormMessage t={t} />
              </FormItem>
            )}
          />
        )}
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
