"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { type JSX, useEffect } from "react";

import { TravelTransport } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { FleetVehiclePicker } from "../../vehicles/picker";
import type update from "../[orderId]/update/definition";
import { TravelDateTime } from "./travel-date-time";
import { TripDistance } from "./trip-distance";
import { useHomeCountry } from "./trip-estimate";
import { TripMeals } from "./trip-meals";
import type { tripRequestFields } from "./trip-request-fields";

/** Where, when and how: the same questions for a new and a changed trip. */
export function TripFields({
  fields: c,
  companyId,
}: {
  fields: typeof tripRequestFields;
  companyId: string | undefined;
}): JSX.Element {
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof update.POST>();
  const [transport, destinationCountry] = form.watch([
    "transport",
    "destinationCountry",
  ]);
  const homeCountry = useHomeCountry(companyId);
  const abroad = Boolean(
    homeCountry && destinationCountry && destinationCountry !== homeCountry,
  );
  // Most trips stay in the company's own country.
  useEffect(() => {
    if (homeCountry && !form.getValues("destinationCountry")) {
      form.setValue("destinationCountry", homeCountry);
    }
  }, [form, homeCountry]);

  return (
    <>
      <TextFieldWidget fieldName="purpose" field={c.purpose} />
      <TextFieldWidget fieldName="destination" field={c.destination} />
      <CountrySelectFieldWidget
        fieldName="destinationCountry"
        field={{ ...c.destinationCountry, description: undefined }}
      />
      <TravelDateTime fieldName="departAt" field={c.departAt} />
      <TravelDateTime fieldName="returnAt" field={c.returnAt} />
      <SelectFieldWidget fieldName="transport" field={c.transport} />
      {interactive && transport === TravelTransport.COMPANY_VEHICLE ? (
        <FleetVehiclePicker companyId={companyId} owner="company" canAdd />
      ) : null}
      {!interactive || transport === TravelTransport.PRIVATE_CAR ? (
        <>
          <TripDistance fields={c} />
          <FleetVehiclePicker companyId={companyId} owner="private" optional />
        </>
      ) : null}
      {!interactive || abroad ? (
        <NumberFieldWidget
          fieldName="foreignDailyRate"
          presentation="money"
          field={withValue(c.foreignDailyRate, undefined, null)}
        />
      ) : null}
    </>
  );
}

/** What changes the allowance but is rarely needed. */
export function TripExtras({
  fields: c,
}: {
  fields: typeof tripRequestFields;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return (
    <AdminFormMore title={t("create.more")}>
      <TripMeals />
      <NumberFieldWidget
        fieldName="advance"
        presentation="money"
        field={withValue(c.advance, undefined, null)}
      />
    </AdminFormMore>
  );
}
