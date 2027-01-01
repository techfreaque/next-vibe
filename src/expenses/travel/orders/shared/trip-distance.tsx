"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { FieldProblemsProvider } from "next-vibe/unified-ui/_shared/field-problems";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { type JSX, useEffect } from "react";

import { TripDistanceWay } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type update from "../[orderId]/update/definition";
import type { distanceFields } from "./trip-request-fields";

/** How far the own car went, and whether that is one way or the whole trip. */
export function TripDistance({
  fields: c,
}: {
  fields: typeof distanceFields;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const form = useWidgetForm<typeof update.POST>();
  const missing = form.formState.isSubmitted && !form.watch("distanceKm");
  // The box itself says which distance it wants: a missed choice is money.
  const oneWay = form.watch("distanceWay") === TripDistanceWay.ONE_WAY;
  useEffect(() => {
    if (!form.getValues("distanceWay")) {
      form.setValue("distanceWay", TripDistanceWay.BOTH);
    }
  }, [form]);
  return (
    <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:col-span-2 @lg:grid-cols-2">
      <FieldProblemsProvider
        value={{
          distanceKm: missing ? t("errors.distanceRequired") : undefined,
        }}
      >
        <IntFieldWidget
          fieldName="distanceKm"
          field={withValue(
            {
              ...c.distanceKm,
              label: oneWay
                ? ("fields.distanceKmOneWay" as const)
                : ("fields.distanceKmBoth" as const),
            },
            undefined,
            null,
          )}
        />
      </FieldProblemsProvider>
      <SelectFieldWidget fieldName="distanceWay" field={c.distanceWay} />
    </Div>
  );
}
