"use client";

import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { FieldProblemsProvider } from "next-vibe/unified-ui/_shared/field-problems";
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
import type { JSX } from "react";

import { VehicleOwnership } from "../enum";
import logbookDefinition from "../logbook/list/definition";
import { useCarBook } from "../logbook/shared/use-car-book";
import { carName } from "../shared/car-name";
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
  const { isSubmitted } = form.formState;
  const [companyId, vehicleId, ownership, firstOdometer] = form.watch([
    "companyId",
    "vehicleId",
    "ownership",
    "firstOdometer",
  ]);
  const book = useCarBook(companyId, vehicleId);
  const car = book?.car ?? undefined;
  // A car from before this question: its book begins with its first drive.
  const starts = (book?.trips ?? [])
    .filter(({ cancelled }) => !cancelled)
    .map(({ odometerStart }) => odometerStart);
  const begins = starts.length > 0 ? Math.min(...starts) : undefined;
  useFillFromSaved(form, car, (fill, saved) => {
    fill("name", saved.name);
    fill("plate", saved.plate);
    fill("ownership", saved.ownership);
    fill("firstOdometer", saved.firstOdometer ?? begins);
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
  useOpenSaved(data?.id, (id) =>
    replace(logbookDefinition.GET, { data: { companyId, vehicleId: id } }),
  );

  const title = car ? carName(car) : t("vehicle.title");
  // Nobody types into fields that the saved car is about to fill.
  if (interactive && vehicleId && !car && !data) {
    return (
      <AdminForm title={t("vehicle.editTitle")}>
        <LoadingBlock />
      </AdminForm>
    );
  }
  return (
    <AdminForm
      title={title}
      overrideTitle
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
        <FieldProblemsProvider
          value={{
            firstOdometer:
              isSubmitted && firstOdometer === undefined
                ? t("errors.firstOdometerRequired")
                : undefined,
          }}
        >
          <IntFieldWidget
            fieldName="firstOdometer"
            field={withValue(c.firstOdometer, undefined, null)}
          />
        </FieldProblemsProvider>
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
