"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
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

import logbookDefinition from "../logbook/list/definition";
import type definition from "./definition";

export function FleetVehicleWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const interactive = useWidgetIsInteractive();
  const [companyId, assetId] = useWidgetForm<typeof definition.POST>().watch([
    "companyId",
    "assetId",
  ]);
  const book = useApiQuery({
    endpoint: logbookDefinition.GET,
    requestData: {
      companyId: companyId ?? "",
      vehicleAssetId: assetId ?? "",
    },
    options: { enabled: interactive && Boolean(companyId && assetId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data;
  return (
    <AdminForm
      title={t("vehicle.title")}
      description={t("vehicle.description")}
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
            title={`${data.vehicleName}: ${t("vehicle.success")}`}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("vehicle.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget
          fieldName="assetId"
          field={c.assetId}
          showPrefilled
          selectedLabel={book?.vehicleName}
        />
        <TextFieldWidget fieldName="plate" field={c.plate} />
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
        <DateFieldWidget
          fieldName="businessUseFrom"
          utcCalendarDay
          field={c.businessUseFrom}
        />
      </AdminFormSection>
      <AdminFormMore title={t("motorTax.title")}>
        <NumberFieldWidget
          fieldName="annualTaxBase"
          presentation="money"
          field={withValue(c.annualTaxBase, undefined, null)}
        />
        <DateFieldWidget
          utcCalendarDay
          fieldName="businessUseTo"
          field={c.businessUseTo}
        />
      </AdminFormMore>
    </AdminForm>
  );
}
