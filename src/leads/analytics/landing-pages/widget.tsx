"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  AnalyticsSegmented,
  AnalyticsToolbar,
} from "next-vibe/ui/components/analytics";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type definition from "./definition";
import { LandingPagesGroupBy, type LandingPagesGroupByValue } from "./enum";

const GROUP_LABEL = {
  [LandingPagesGroupBy.LANDING_PAGE]: "widget.dimension.landingPage",
  [LandingPagesGroupBy.SIGNUP_PAGE]: "widget.dimension.signupPage",
  [LandingPagesGroupBy.FIRST_MODEL]: "widget.dimension.firstModel",
} as const;

const GROUP_ORDER = [
  LandingPagesGroupBy.LANDING_PAGE,
  LandingPagesGroupBy.SIGNUP_PAGE,
  LandingPagesGroupBy.FIRST_MODEL,
] as const;

export function LandingPagesReportWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const { endpointMutations } = useWidgetContext();
  const isLoading = endpointMutations?.read?.isFetching ?? false;
  const submit = (): void => {
    onSubmit?.();
  };
  const groupBy: typeof LandingPagesGroupByValue =
    form.watch("groupBy") ??
    value?.groupByUsed ??
    LandingPagesGroupBy.LANDING_PAGE;

  const toolbar = (
    <AnalyticsToolbar
      locale={locale}
      period={value?.window}
      isLoading={isLoading}
      hideGranularity
      onRefresh={() => {
        void endpointMutations?.read?.refetch?.();
      }}
      value={{
        range: form.watch("range"),
        granularity: form.watch("granularity"),
        from: form.watch("from"),
        to: form.watch("to"),
      }}
      onChange={(patch) => {
        if (patch.range !== undefined) {
          form.setValue("range", patch.range, { shouldDirty: true });
        }
        if (patch.from !== undefined) {
          form.setValue("from", patch.from, { shouldDirty: true });
        }
        if (patch.to !== undefined) {
          form.setValue("to", patch.to, { shouldDirty: true });
        }
        submit();
      }}
    >
      <AnalyticsSegmented
        label={t("get.fields.groupBy.label")}
        value={groupBy}
        options={GROUP_ORDER.map((option) => ({
          value: option,
          label: t(GROUP_LABEL[option]),
        }))}
        onSelect={(next) => {
          form.setValue("groupBy", next, { shouldDirty: true });
          submit();
        }}
      />
    </AnalyticsToolbar>
  );

  return <SenseDashboardWidget filters={toolbar} />;
}
