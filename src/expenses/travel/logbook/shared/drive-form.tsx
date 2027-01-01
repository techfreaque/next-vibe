"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { FieldProblemsProvider } from "next-vibe/unified-ui/_shared/field-problems";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import type { JSX, ReactNode } from "react";

import { TripPurpose } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { REQUIRED_MARK } from "../../shared/endpoint-basics";
import type update from "../[tripId]/update/definition";
import { missingInDrive } from "./book";
import type { driveRequestFields } from "./drive-fields";
import { DriveReadings } from "./drive-readings";
import { missingText } from "./missing-text";
import { TravelOrderSelect } from "./order-select";
import type { DriveEntryState } from "./use-drive-entry";

/** The questions about a drive: the same for a new and a corrected one. */
export function DriveFields({
  fields: c,
  companyId,
  vehicleId,
  state,
  driver,
  fixedOrder = false,
  missingReason = false,
  children,
}: {
  fields: typeof driveRequestFields;
  companyId: string | undefined;
  vehicleId: string | undefined;
  state: DriveEntryState;
  /** The driver the form starts with. */
  driver?: { id: string; name: string };
  /** Opened from a business trip: purpose and trip are settled. */
  fixedOrder?: boolean;
  /** The correction overwrites something and does not say why. */
  missingReason?: boolean;
  children?: ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof update.POST>();
  const [driverEmployeeId, purpose, route, occasion] = form.watch([
    "driverEmployeeId",
    "purpose",
    "route",
    "occasion",
  ]);
  const { isSubmitted } = form.formState;
  const business = purpose === TripPurpose.BUSINESS;
  const missing = missingInDrive({
    business,
    occasion,
    driver: driverEmployeeId,
  });
  return (
    <FieldProblemsProvider
      value={{
        ...state.problems,
        route:
          isSubmitted && business && !route?.trim()
            ? t("entry.missingRoute")
            : undefined,
        changeReason:
          isSubmitted && missingReason ? t("entry.missingReason") : undefined,
      }}
    >
      <DriveReadings fields={c} state={state} />
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <TextFieldWidget
          fieldName="route"
          field={business ? { ...c.route, theme: REQUIRED_MARK } : c.route}
        />
        <TextFieldWidget fieldName="occasion" field={c.occasion} />
        {fixedOrder ? null : (
          <SelectFieldWidget fieldName="purpose" field={c.purpose} />
        )}
        <EntityPickerFieldWidget
          fieldName="driverEmployeeId"
          field={c.driverEmployeeId}
          selectedLabel={
            driverEmployeeId === driver?.id ? driver?.name : undefined
          }
        />
        {interactive && !fixedOrder ? (
          <TravelOrderSelect companyId={companyId} vehicleId={vehicleId} />
        ) : null}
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
      {children}
      {interactive && route?.trim() && missing.length > 0 ? (
        <Div className="text-sm text-muted-foreground">
          {t("entry.stillMissing", { what: missingText(missing, locale) })}
        </Div>
      ) : null}
    </FieldProblemsProvider>
  );
}
