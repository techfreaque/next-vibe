"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetForm,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type endpoint from "./definition";
import { ABSORBED_RANGE_DAYS } from "./definition";

export function AbsorbedCostsWidget(): JSX.Element {
  const form = useWidgetForm<typeof endpoint.GET>();
  const t = useWidgetTranslation<typeof endpoint.GET>();
  const days = form.watch("days");

  return (
    <SenseDashboardWidget
      filters={
        <Div className="flex flex-wrap gap-2">
          {ABSORBED_RANGE_DAYS.map((range) => (
            <Button
              key={range}
              type="button"
              size="sm"
              variant={days === range ? "default" : "outline"}
              onClick={() =>
                form.setValue("days", range, { shouldDirty: true })
              }
            >
              {t("widget.range", { days: range })}
            </Button>
          ))}
        </Div>
      }
    />
  );
}
