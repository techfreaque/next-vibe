"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { AnalyticsToolbar } from "next-vibe/ui/components/analytics";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { AbuseGroupBy } from "../enum";
import {
  type LeadSegmentFilters,
  SEGMENT_KEYS,
  type SegmentFilterKey,
} from "../filters";
import {
  CompactSelect,
  segmentChips,
  SegmentFilterPanel,
  useLeadAnalyticsT,
} from "../widget-parts";
import type definition from "./definition";

const THRESHOLDS = [3, 5, 10, 25, 50, 100] as const;

export function AbuseReportWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const st = useLeadAnalyticsT(locale);
  const onSubmit = useWidgetOnSubmit();
  const { endpointMutations } = useWidgetContext();
  const isLoading = endpointMutations?.read?.isFetching ?? false;
  const filters: LeadSegmentFilters = {
    traffic: form.watch("traffic"),
    botFamily: form.watch("botFamily"),
    channelType: form.watch("channelType"),
    channel: form.watch("channel"),
    source: form.watch("source"),
    medium: form.watch("medium"),
    campaign: form.watch("campaign"),
    referrerHost: form.watch("referrerHost"),
    landingPath: form.watch("landingPath"),
    refCode: form.watch("refCode"),
    country: form.watch("country"),
    localeCountry: form.watch("localeCountry"),
    device: form.watch("device"),
    browser: form.watch("browser"),
    os: form.watch("os"),
    browserLanguage: form.watch("browserLanguage"),
    ipPrefix: form.watch("ipPrefix"),
    uaFingerprint: form.watch("uaFingerprint"),
  };
  const submit = (): void => {
    onSubmit?.();
  };
  const removeFilter = (key: SegmentFilterKey): void => {
    form.setValue(key, undefined, { shouldDirty: true });
    submit();
  };
  const clearFilters = (): void => {
    for (const key of SEGMENT_KEYS) {
      form.setValue(key, undefined, { shouldDirty: true });
    }
    submit();
  };
  const period = value?.window;
  const toolbar = (
    <AnalyticsToolbar
      locale={locale}
      period={period}
      isLoading={isLoading}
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
        if (patch.granularity !== undefined) {
          form.setValue("granularity", patch.granularity, {
            shouldDirty: true,
          });
        }
        if (patch.from !== undefined) {
          form.setValue("from", patch.from, { shouldDirty: true });
        }
        if (patch.to !== undefined) {
          form.setValue("to", patch.to, { shouldDirty: true });
        }
        submit();
      }}
      filters={segmentChips(filters, st, removeFilter)}
      onClearFilters={clearFilters}
    >
      <Div className="flex flex-wrap items-center gap-3">
        <CompactSelect
          label={st("leadAnalytics.abuse.groupBy.label")}
          value={
            form.watch("groupBy") ??
            value?.groupByUsed ??
            AbuseGroupBy.IP_PREFIX
          }
          options={[
            {
              value: AbuseGroupBy.IP_PREFIX,
              label: st(AbuseGroupBy.IP_PREFIX),
            },
            {
              value: AbuseGroupBy.UA_FINGERPRINT,
              label: st(AbuseGroupBy.UA_FINGERPRINT),
            },
          ]}
          onChange={(next) => {
            form.setValue("groupBy", next, { shouldDirty: true });
            submit();
          }}
        />
        <CompactSelect
          label={t("get.fields.minLeads.label")}
          value={String(form.watch("minLeads") ?? value?.minLeadsUsed ?? 10)}
          options={THRESHOLDS.map((threshold) => ({
            value: String(threshold),
            label: t("widget.thresholdOption", { count: threshold }),
          }))}
          onChange={(next) => {
            form.setValue("minLeads", Number(next), { shouldDirty: true });
            submit();
          }}
        />
      </Div>
    </AnalyticsToolbar>
  );
  if (!value) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader size="page" title={t("get.title")} />
        {toolbar}
        <LoadingBlock message={t("widget.loading")} />
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={t("get.title")} />
      {toolbar}
      <SectionGroup
        title={t("widget.filtersTitle")}
        subtitle={t("widget.filtersSubtitle")}
        collapsible
        defaultOpen={false}
      >
        <SegmentFilterPanel onApply={submit} applyLabel={t("widget.apply")} />
      </SectionGroup>
      <SenseDashboardWidget inline filters={<></>} />
    </WidgetShell>
  );
}
