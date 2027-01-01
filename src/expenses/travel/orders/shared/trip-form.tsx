"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { type JSX, useEffect } from "react";

import companyDefinition from "@/companies/[companyId]/get/definition";

import { TravelTransport } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { FleetVehiclePicker } from "../../vehicles/picker";
import type update from "../[orderId]/update/definition";
import { TravelDateTime } from "./travel-date-time";
import type { tripRequestFields } from "./trip-request-fields";

/** Where, when and how: the same questions for a new and a changed trip. */
export function TripFields({
  fields: c,
  companyId,
}: {
  fields: typeof tripRequestFields;
  companyId: string | undefined;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof update.POST>();
  const [transport, destinationCountry] = form.watch([
    "transport",
    "destinationCountry",
  ]);
  const homeCountry = useApiQuery({
    endpoint: companyDefinition.GET,
    urlPathParams: { companyId: companyId ?? "" },
    options: { enabled: interactive && Boolean(companyId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.country;
  const abroad = Boolean(
    homeCountry && destinationCountry && destinationCountry !== homeCountry,
  );
  const companyCar = transport === TravelTransport.COMPANY_VEHICLE;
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
      {companyCar && interactive ? (
        <Div className="flex flex-col gap-2">
          <FleetVehiclePicker companyId={companyId} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => {
              void import("../../vehicles/definition").then(
                ({ default: def }) =>
                  push(def.POST, {
                    data: { companyId },
                    popNavigationOnSuccess: 1,
                  }),
              );
            }}
          >
            {t("vehicle.title")}
          </Button>
        </Div>
      ) : null}
      {!interactive || transport === TravelTransport.PRIVATE_CAR ? (
        <IntFieldWidget
          fieldName="distanceKm"
          field={withValue(c.distanceKm, undefined, null)}
        />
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
      <IntFieldWidget
        fieldName="breakfasts"
        field={withValue(c.breakfasts, undefined, null)}
      />
      <IntFieldWidget
        fieldName="lunches"
        field={withValue(c.lunches, undefined, null)}
      />
      <IntFieldWidget
        fieldName="dinners"
        field={withValue(c.dinners, undefined, null)}
      />
      <NumberFieldWidget
        fieldName="advance"
        presentation="money"
        field={withValue(c.advance, undefined, null)}
      />
    </AdminFormMore>
  );
}
