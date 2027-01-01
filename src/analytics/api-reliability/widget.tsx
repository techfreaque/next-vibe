"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import type { JSX } from "react";

import { AlertKind } from "@/messenger/alert-cases/enum";
import { OpenAlertCases } from "@/messenger/alert-cases/open-cases";

import type definition from "./definition";

export function V1RequestOutcomesWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <SenseDashboardWidget
      filters={
        <>
          <OpenAlertCases kinds={[AlertKind.MODEL]} />
          <Div className="max-w-xs">
            <NumberFieldWidget fieldName="hours" field={field.children.hours} />
            {data && (
              <Span className="text-sm text-muted-foreground">
                {t("get.since")} {formatTimestamp(data.since, locale)}
              </Span>
            )}
          </Div>
        </>
      }
    />
  );
}
