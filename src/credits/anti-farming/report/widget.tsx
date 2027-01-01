"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetEndpointMutations,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import type { JSX } from "react";

import { AlertKind } from "@/messenger/alert-cases/enum";
import { OpenAlertCases } from "@/messenger/alert-cases/open-cases";

import type definition from "./definition";

export function AntiFarmingReportWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const read = useWidgetEndpointMutations()?.read;

  return (
    <SenseDashboardWidget
      filters={
        <>
          <Div className="flex flex-wrap items-end gap-3">
            <NavigateButtonWidget field={field.children.backButton} />
            <NumberFieldWidget fieldName="days" field={field.children.days} />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void read?.refetch()}
            >
              {t("widget.refresh")}
            </Button>
          </Div>
          <FormAlertWidget field={field.children.formAlert} />
          <OpenAlertCases kinds={[AlertKind.SIGNUPS]} />
          {data && (
            <P className="text-xs text-muted-foreground">
              {t("widget.windowLine", {
                days: data.window.days,
                from: formatTimestamp(data.window.from, locale),
                month: data.window.month,
              })}
            </P>
          )}
        </>
      }
    />
  );
}
