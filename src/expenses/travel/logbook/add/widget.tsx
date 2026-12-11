"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function VehicleTripAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      title={t("trip.title")}
      description={t("trip.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "trip.submit" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={`${t("trip.success")}: ${data.km} km`}
            />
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
      <AdminFormSection title={t("trip.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget
          fieldName="vehicleAssetId"
          field={c.vehicleAssetId}
        />
        <EntityPickerFieldWidget
          fieldName="driverEmployeeId"
          field={c.driverEmployeeId}
        />
        <DateFieldWidget fieldName="tripDate" field={c.tripDate} />
        <TextFieldWidget fieldName="route" field={c.route} />
        <SelectFieldWidget fieldName="purpose" field={c.purpose} />
        <IntFieldWidget
          fieldName="odometerStart"
          field={withValue(c.odometerStart, undefined, null)}
        />
        <IntFieldWidget
          fieldName="odometerEnd"
          field={withValue(c.odometerEnd, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="fuelLitres"
          field={withValue(c.fuelLitres, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="fuelCost"
          field={withValue(c.fuelCost, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
