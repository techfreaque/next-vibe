"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import type { JSX } from "react";

import { scopedTranslation } from "../../i18n";
import type update from "../[tripId]/update/definition";
import logbookDefinition, {
  type VehicleLogbookResponse,
} from "../list/definition";
import { DriveDateFit } from "./date-fit";
import type { driveRequestFields } from "./drive-fields";
import { TravelOrderSelect } from "./order-select";

/** The whole book of a car: what is next on the odometer is decided in it. */
export function useCarBook(
  companyId: string | undefined,
  vehicleAssetId: string | undefined,
): VehicleLogbookResponse | undefined {
  const interactive = useWidgetIsInteractive();
  return useApiQuery({
    endpoint: logbookDefinition.GET,
    requestData: {
      companyId: companyId ?? "",
      vehicleAssetId: vehicleAssetId ?? "",
    },
    options: { enabled: interactive && Boolean(companyId && vehicleAssetId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data;
}

/** The questions about a drive: the same for a new and a corrected one. */
export function DriveFields({
  fields: c,
  companyId,
  vehicleAssetId,
  tripId,
  book,
  driver,
  fixedOrder = false,
}: {
  fields: typeof driveRequestFields;
  companyId: string | undefined;
  vehicleAssetId: string | undefined;
  tripId?: string;
  book: VehicleLogbookResponse | undefined;
  /** The driver the form starts with. */
  driver?: { id: string; name: string };
  /** Opened from a business trip: purpose and trip are settled. */
  fixedOrder?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const interactive = useWidgetIsInteractive();
  const driverEmployeeId =
    useWidgetForm<typeof update.POST>().watch("driverEmployeeId");
  return (
    <>
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <DateFieldWidget
          fieldName="tripDate"
          utcCalendarDay
          field={{ ...c.tripDate, placeholder: "trip.chooseDate" }}
        />
        <EntityPickerFieldWidget
          fieldName="driverEmployeeId"
          field={c.driverEmployeeId}
          selectedLabel={
            driverEmployeeId === driver?.id ? driver?.name : undefined
          }
        />
        <TextFieldWidget fieldName="route" field={c.route} />
        <TextFieldWidget fieldName="occasion" field={c.occasion} />
      </Div>
      {!fixedOrder && (
        <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
          <SelectFieldWidget fieldName="purpose" field={c.purpose} />
          {interactive && (
            <TravelOrderSelect
              companyId={companyId}
              vehicleAssetId={vehicleAssetId}
            />
          )}
        </Div>
      )}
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
      {/* Last, so that the way out stands beside the button that refuses. */}
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <IntFieldWidget
          fieldName="odometerStart"
          field={withValue(c.odometerStart, undefined, null)}
        />
        <IntFieldWidget
          fieldName="odometerEnd"
          field={withValue(c.odometerEnd, undefined, null)}
        />
      </Div>
      {interactive && (
        <DriveDateFit
          drives={book?.trips}
          tripId={tripId}
          saveAnywayField={c.saveAnyway}
        />
      )}
    </>
  );
}
