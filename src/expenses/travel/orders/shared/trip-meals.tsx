"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import type { JSX } from "react";

import { scopedTranslation } from "../../i18n";
import type update from "../[orderId]/update/definition";
import { tripDays } from "./price";
import { tripRequestFields as c } from "./trip-request-fields";

/** Meals somebody else paid. Nobody gets more of one kind than the trip has days. */
export function TripMeals({
  departAt: saved,
}: {
  /** The departure, where the form does not ask for it. */
  departAt?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const form = useWidgetForm<typeof update.POST>();
  const [departAt, returnAt, breakfasts, lunches, dinners] = form.watch([
    "departAt",
    "returnAt",
    "breakfasts",
    "lunches",
    "dinners",
  ]);
  const days = tripDays(departAt ?? saved, returnAt);
  const problem = (count: number | undefined): string | undefined =>
    days !== undefined && (count ?? 0) > days
      ? t("create.tooManyMeals", { days })
      : undefined;
  return (
    <>
      <IntFieldWidget
        fieldName="breakfasts"
        field={withValue(c.breakfasts, undefined, null)}
        problem={problem(breakfasts)}
      />
      <IntFieldWidget
        fieldName="lunches"
        field={withValue(c.lunches, undefined, null)}
        problem={problem(lunches)}
      />
      <IntFieldWidget
        fieldName="dinners"
        field={withValue(c.dinners, undefined, null)}
        problem={problem(dinners)}
      />
    </>
  );
}
