"use client";

import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useFillFromSaved } from "next-vibe/unified-ui/hooks/use-fill-from-saved";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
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

import { VehicleOwnership } from "../enum";
import logbookDefinition from "../logbook/list/definition";
import { useCarBook } from "../logbook/shared/use-car-book";
import type definition from "./definition";

function day(iso: string | null): Date | undefined {
  return iso ? new Date(iso) : undefined;
}

/** A car in three answers; what the tax and the books need waits below. */
export function FleetVehicleWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const interactive = useWidgetIsInteractive();
  const { replace } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const [companyId, vehicleId, ownership] = form.watch([
    "companyId",
    "vehicleId",
    "ownership",
  ]);
  const car = useCarBook(companyId, vehicleId)?.car ?? undefined;
  useFillFromSaved(form, car, (fill, saved) => {
    fill("name", saved.name);
    fill("plate", saved.plate);
    fill("ownership", saved.ownership);
    fill("firstOdometer", saved.firstOdometer ?? undefined);
    fill("firstOdometerOn", day(saved.firstOdometerOn));
    fill("assetId", saved.assetId ?? undefined);
    fill("fuel", saved.fuel ?? undefined);
    fill("powerKw", saved.powerKw ?? undefined);
    fill("engineCc", saved.engineCc ?? undefined);
    fill("firstRegistration", day(saved.firstRegistration));
    fill(
      "annualTaxBase",
      saved.annualTaxBaseCents === null
        ? undefined
        : saved.annualTaxBaseCents / 100,
    );
    fill("businessUseFrom", day(saved.businessUseFrom));
    fill("businessUseTo", day(saved.businessUseTo));
  });
  useEffect(() => {
    if (interactive && !vehicleId && !form.getValues("firstOdometerOn")) {
      form.setValue("firstOdometerOn", billDateToday());
    }
  }, [form, interactive, vehicleId]);
  useOpenSaved(data?.id, (id) =>
    replace(logbookDefinition.GET, { data: { companyId, vehicleId: id } }),
  );

  const title = t(vehicleId ? "vehicle.editTitle" : "vehicle.title");
  // Nobody types into fields that the saved car is about to fill.
  if (interactive && vehicleId && !car && !data) {
    return (
      <AdminForm title={title}>
        <LoadingBlock />
      </AdminForm>
    );
  }
  return (
    <AdminForm
      title={title}
      description={vehicleId ? undefined : t("vehicle.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "vehicle.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("vehicle.success")}
            message={data.vehicleName}
          />
        ) : undefined
      }
    >
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="name" field={c.name} />
        <TextFieldWidget fieldName="plate" field={c.plate} />
        <SelectFieldWidget fieldName="ownership" field={c.ownership} />
        <IntFieldWidget
          fieldName="firstOdometer"
          field={withValue(c.firstOdometer, undefined, null)}
        />
        <DateFieldWidget
          fieldName="firstOdometerOn"
          utcCalendarDay
          field={c.firstOdometerOn}
        />
      </Div>
      <AdminFormMore title={t("vehicle.more")}>
        {ownership === VehicleOwnership.BOUGHT ? (
          <EntityPickerFieldWidget
            fieldName="assetId"
            field={c.assetId}
            selectedLabel={car?.assetName ?? undefined}
          />
        ) : null}
        <SelectFieldWidget fieldName="fuel" field={c.fuel} />
        <IntFieldWidget
          fieldName="powerKw"
          field={withValue(c.powerKw, undefined, null)}
        />
        <IntFieldWidget
          fieldName="engineCc"
          field={withValue(c.engineCc, undefined, null)}
        />
        <DateFieldWidget
          fieldName="firstRegistration"
          utcCalendarDay
          field={c.firstRegistration}
        />
        <NumberFieldWidget
          fieldName="annualTaxBase"
          presentation="money"
          field={withValue(c.annualTaxBase, undefined, null)}
        />
        <DateFieldWidget
          fieldName="businessUseFrom"
          utcCalendarDay
          field={c.businessUseFrom}
        />
        <DateFieldWidget
          fieldName="businessUseTo"
          utcCalendarDay
          field={c.businessUseTo}
        />
      </AdminFormMore>
    </AdminForm>
  );
}
