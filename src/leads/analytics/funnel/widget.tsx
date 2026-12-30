"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  AnalyticsToolbar,
  BreakdownTable,
} from "next-vibe/ui/components/analytics";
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

import {
  DIMENSION_LABEL,
  type LeadDrillFilters,
  type LeadSegmentFilters,
  SEGMENT_KEYS,
  type SegmentFilterKey,
} from "../filters";
import {
  dimensionFilter,
  DimensionTabs,
  dimensionValueLabel,
  noneRowHint,
  segmentChips,
  SegmentFilterPanel,
  useLeadAnalyticsT,
  useLeadDrill,
} from "../widget-parts";
import type definition from "./definition";

export function FunnelReportWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const st = useLeadAnalyticsT(locale);
  const onSubmit = useWidgetOnSubmit();
  const { endpointMutations } = useWidgetContext();
  const drill = useLeadDrill();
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
  const dimension = form.watch("dimension") ?? value?.dimensionUsed;
  const period = value?.window;
  const inWindow: LeadDrillFilters = period
    ? { createdFrom: period.from, createdTo: period.to }
    : {};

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
    />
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

  const stepLabel: Record<string, string> = {
    leads: st("leadAnalytics.metrics.leads"),
    humans: st("leadAnalytics.metrics.notBotLeads"),
    firstChats: st("leadAnalytics.metrics.firstChats"),
    signups: st("leadAnalytics.metrics.signups"),
    payers: st("leadAnalytics.metrics.payers"),
  };
  const usedDimension = dimension ?? value.dimensionUsed;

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
      {value.view && <SenseDashboardWidget inline />}

      <SignupStepsSection
        value={value}
        usedDimension={usedDimension}
        t={t}
        st={st}
        locale={locale}
      />

      <WallStepsSection
        value={value}
        usedDimension={usedDimension}
        t={t}
        st={st}
        locale={locale}
      />

      <Div className="flex min-w-0 flex-col gap-2">
        <DimensionTabs
          value={usedDimension}
          t={st}
          ariaLabel={st("leadAnalytics.dimension.label")}
          onChange={(next) => {
            form.setValue("dimension", next, { shouldDirty: true });
            submit();
          }}
        />
        <BreakdownTable
          title={t("widget.segmentsTitle")}
          subtitle={t("widget.segmentsSubtitle")}
          dimensionLabel={st(DIMENSION_LABEL[usedDimension])}
          locale={locale}
          shareKey="humans"
          limit={15}
          emptyLabel={t("widget.empty")}
          columns={[
            { key: "leads", label: stepLabel.leads, secondary: true },
            { key: "humans", label: stepLabel.humans },
            { key: "firstChats", label: stepLabel.firstChats, secondary: true },
            { key: "signups", label: stepLabel.signups },
            {
              key: "signupRate",
              label: t("widget.signupRate"),
              format: "percent",
            },
            { key: "payers", label: stepLabel.payers },
            {
              key: "overall",
              label: t("widget.overallShort"),
              format: "percent",
            },
          ]}
          rows={value.segments.map((row) => ({
            id: row.key ?? "(none)",
            label: dimensionValueLabel(row.key, st),
            sublabel: noneRowHint(row.key, st),
            values: row.metrics,
            onClick: () =>
              drill({
                ...filters,
                ...dimensionFilter(usedDimension, row.key),
                ...inWindow,
              }),
          }))}
        />
      </Div>
    </WidgetShell>
  );
}

type FunnelValue = NonNullable<
  ReturnType<typeof useWidgetValue<typeof definition.GET>>
>;

/** Signup confirmation steps: started, mail, bounce/expiry, confirmed. */
function SignupStepsSection({
  value,
  usedDimension,
  t,
  st,
  locale,
}: {
  value: FunnelValue;
  usedDimension: FunnelValue["dimensionUsed"];
  t: ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;
  st: ReturnType<typeof useLeadAnalyticsT>;
  locale: ReturnType<typeof useWidgetLocale>;
}): JSX.Element {
  const label: Record<string, string> = {
    started: t("widget.started"),
    emailSent: t("widget.emailSent"),
    bounced: t("widget.bounced"),
    expired: t("widget.expired"),
    reminded: t("widget.reminded"),
    confirmed: t("widget.confirmed"),
  };
  return (
    <SectionGroup
      title={t("widget.signupTitle")}
      subtitle={
        value.signupTrackedSince && value.signupTrackedSince > value.window.from
          ? t("widget.signupTrackedHint", { date: value.signupTrackedSince })
          : t("widget.signupSubtitle")
      }
    >
      <BreakdownTable
        title={t("widget.signupSegmentsTitle")}
        subtitle={t("widget.signupSegmentsSubtitle")}
        dimensionLabel={st(DIMENSION_LABEL[usedDimension])}
        locale={locale}
        shareKey="started"
        limit={10}
        emptyLabel={t("widget.signupEmpty")}
        columns={[
          { key: "started", label: label.started },
          { key: "emailSent", label: label.emailSent, secondary: true },
          { key: "bounced", label: label.bounced, secondary: true },
          { key: "expired", label: label.expired, secondary: true },
          { key: "reminded", label: label.reminded, secondary: true },
          { key: "confirmed", label: label.confirmed },
          {
            key: "confirmRate",
            label: t("widget.confirmRate"),
            format: "percent",
          },
        ]}
        rows={value.signupSegments.map((row) => ({
          id: row.key ?? "(none)",
          label: dimensionValueLabel(row.key, st),
          sublabel: noneRowHint(row.key, st),
          values: row.metrics,
        }))}
      />
    </SectionGroup>
  );
}

/** Conversion walls: out of credits (guest / account), 18+ consent declined. */
function WallStepsSection({
  value,
  usedDimension,
  t,
  st,
  locale,
}: {
  value: FunnelValue;
  usedDimension: FunnelValue["dimensionUsed"];
  t: ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;
  st: ReturnType<typeof useLeadAnalyticsT>;
  locale: ReturnType<typeof useWidgetLocale>;
}): JSX.Element {
  const label: Record<string, string> = {
    creditWallGuests: t("widget.creditWallGuests"),
    creditWallAccounts: t("widget.creditWallAccounts"),
    consentDeclined: t("widget.consentDeclined"),
  };
  return (
    <SectionGroup
      title={t("widget.wallTitle")}
      subtitle={
        value.wallTrackedSince && value.wallTrackedSince > value.window.from
          ? t("widget.wallTrackedHint", { date: value.wallTrackedSince })
          : t("widget.wallSubtitle")
      }
    >
      <BreakdownTable
        title={t("widget.wallSegmentsTitle")}
        subtitle={t("widget.wallSegmentsSubtitle")}
        dimensionLabel={st(DIMENSION_LABEL[usedDimension])}
        locale={locale}
        shareKey="creditWallGuests"
        limit={10}
        emptyLabel={t("widget.wallEmpty")}
        columns={[
          { key: "creditWallGuests", label: label.creditWallGuests },
          { key: "creditWallAccounts", label: label.creditWallAccounts },
          { key: "consentDeclined", label: label.consentDeclined },
        ]}
        rows={value.wallSegments.map((row) => ({
          id: row.key ?? "(none)",
          label: dimensionValueLabel(row.key, st),
          sublabel: noneRowHint(row.key, st),
          values: row.metrics,
        }))}
      />
    </SectionGroup>
  );
}
