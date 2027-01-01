"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { FieldProblemsProvider } from "next-vibe/unified-ui/_shared/field-problems";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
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
import type { VehicleLogbookResponse } from "../list/definition";
import { DriveDateFit, reading } from "./date-fit";
import type { driveRequestFields } from "./drive-fields";
import { readingProblem } from "./odometer";
import { TravelOrderSelect } from "./order-select";

/** What the end box says about the two readings, and whether it stops saving. */
export function useReadingProblem(): {
  text: string | undefined;
  blocks: boolean;
} {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof update.POST>();
  const [first, last] = form.watch(["odometerStart", "odometerEnd"]);
  const start = reading(first);
  const end = reading(last);
  const left = Boolean(form.formState.touchedFields.odometerEnd);
  const problem = readingProblem(start, end, !left);
  const km = (value: number): string =>
    new Intl.NumberFormat(toIntlLocale(locale)).format(value);
  return {
    text:
      start === undefined || end === undefined || !problem
        ? undefined
        : problem === "below"
          ? t("trip.endBelowStart", { km: km(start) })
          : t("trip.longDrive", { km: km(end - start) }),
    blocks: start !== undefined && end !== undefined && end < start,
  };
}

/** The questions about a drive: the same for a new and a corrected one. */
export function DriveFields({
  fields: c,
  companyId,
  vehicleId,
  tripId,
  book,
  driver,
  fixedOrder = false,
}: {
  fields: typeof driveRequestFields;
  companyId: string | undefined;
  vehicleId: string | undefined;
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
  const { text: problem } = useReadingProblem();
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
            <TravelOrderSelect companyId={companyId} vehicleId={vehicleId} />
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
        <FieldProblemsProvider value={{ odometerEnd: problem }}>
          <IntFieldWidget
            fieldName="odometerEnd"
            field={withValue(c.odometerEnd, undefined, null)}
          />
        </FieldProblemsProvider>
      </Div>
      {interactive && (
        <DriveDateFit
          book={book}
          companyId={companyId}
          tripId={tripId}
          saveAnywayField={c.saveAnyway}
        />
      )}
    </>
  );
}
