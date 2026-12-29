"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  AnalyticsToolbar,
  type AnalyticsWindowValue,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AnalyticsGranularity,
  AnalyticsRange,
} from "next-vibe/unified-ui/analytics/enum";
import type { JSX } from "react";

import { ReportAnalyticsPeriod } from "@/finance/report-analytics-period";
import { reportDay } from "@/finance/report-period";

import type definition from "./definition";

const WINDOW_FIELDS = ["range", "granularity", "from", "to"] as const;

function PeriodToolbar(): JSX.Element {
  const shown = useWidgetValue<typeof definition.GET>()?.window;
  const form = useWidgetForm<typeof definition.GET>();
  const submit = useWidgetOnSubmit();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const read = useWidgetEndpointMutations()?.read;
  const chosen: AnalyticsWindowValue = {
    range: form.watch("range"),
    granularity: form.watch("granularity"),
    from: form.watch("from"),
    to: form.watch("to"),
  };
  const choose = (patch: AnalyticsWindowValue): void => {
    for (const field of WINDOW_FIELDS) {
      if (patch[field] !== undefined) {
        form.setValue(field, patch[field], { shouldDirty: true });
      }
    }
    submit?.();
  };
  return (
    <AnalyticsToolbar
      rangeControls={
        <ReportAnalyticsPeriod {...chosen} applied={shown} onChange={choose} />
      }
      locale={locale}
      value={chosen}
      onChange={choose}
      period={shown}
      onRefresh={() => void read?.refetch()}
      isLoading={read?.isFetching ?? false}
    >
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => {
          const today = reportDay(new Date());
          choose({
            range: AnalyticsRange.CUSTOM,
            from: today,
            to: today,
            granularity: AnalyticsGranularity.DAY,
          });
        }}
      >
        {t("get.widget.today")}
      </Button>
    </AnalyticsToolbar>
  );
}

export function BusinessOverviewWidget(): JSX.Element {
  return <SenseDashboardWidget filters={<PeriodToolbar />} />;
}
