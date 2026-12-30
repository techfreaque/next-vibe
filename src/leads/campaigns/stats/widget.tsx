/**
 * Campaign performance widget (campaign-stats).
 * Web: engine status first (is mail leaving at all), queue health, then
 * sent/opened/clicked over time, problems and breakdowns per journey
 * variant, stage and locale. Tiles, bars and rows drill into campaign-queue.
 * CLI/MCP: the analytics components render tables and compact text.
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatLocaleDisplayName } from "next-vibe/core/i18n/core/display-names";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import {
  type AnalyticsFilterChip,
  AnalyticsToolbar,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { CheckCircle2 } from "next-vibe/ui/components/icons/CheckCircle2";
import { Filter } from "next-vibe/ui/components/icons/Filter";
import { List } from "next-vibe/ui/components/icons/List";
import { XCircle } from "next-vibe/ui/components/icons/XCircle";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Pre } from "next-vibe/ui/components/pre";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import type React from "react";
import { useState } from "react";

import type { CampaignQueueGetRequestOutput } from "../queue/definition";
import { QueueDelivery } from "../queue/enum";
import type definition from "./definition";
import type { CampaignAutomation } from "./definition";
import { formatWhen } from "./labels";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

type QueueDrill = Partial<CampaignQueueGetRequestOutput>;
type StatsT = ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;

const TASK_STATE_VARIANT: Record<
  CampaignAutomation["state"],
  "success" | "warning" | "danger" | "muted"
> = {
  running: "success",
  failing: "danger",
  disabled: "warning",
  dryRun: "warning",
  delayed: "warning",
  waiting: "warning",
  missing: "muted",
};

function taskStateVariant(
  state: CampaignAutomation["state"],
): "success" | "warning" | "danger" | "muted" {
  return TASK_STATE_VARIANT[state];
}

function dispatcherStatus(
  dispatcher: CampaignAutomation,
  locale: CountryLanguage,
  t: StatsT,
): {
  title: string;
  detail: string;
  tone: "warning" | "destructive" | "success";
} {
  const statusByState: Record<
    CampaignAutomation["state"],
    () => {
      title: string;
      detail: string;
      tone: "warning" | "destructive" | "success";
    }
  > = {
    missing: () => ({
      title: t("widget.engine.offTitle"),
      detail: t("widget.engine.missingSummary"),
      tone: "warning",
    }),
    disabled: () => ({
      title: t("widget.engine.offTitle"),
      detail: t("widget.engine.disabledSummary"),
      tone: "warning",
    }),
    dryRun: () => ({
      title: t("widget.engine.dryRun"),
      detail: t("widget.engine.dryRunNote"),
      tone: "warning",
    }),
    delayed: () => ({
      title: t("widget.engine.delayed"),
      detail: t("widget.engine.delayedNote"),
      tone: "warning",
    }),
    waiting: () => ({
      title: t("widget.engine.waiting"),
      detail: t("widget.engine.waitingNote"),
      tone: "warning",
    }),
    failing: () => ({
      title: t("widget.engine.failingTitle", {
        count: dispatcher.consecutiveFailures,
      }),
      detail: dispatcher.lastError ?? t("widget.engine.noError"),
      tone: "destructive",
    }),
    running: () => ({
      title: t("widget.engine.onTitle"),
      detail: t("widget.engine.on", {
        last: formatWhen(dispatcher.lastRunAt, locale),
        next: formatWhen(dispatcher.nextRunAt, locale),
      }),
      tone: "success",
    }),
  };
  return statusByState[dispatcher.state]();
}

function EngineStatus({
  dispatcher,
  tasks,
  dueNow,
  dueLeads,
  lastSentAt,
  sent24h,
  t,
  locale,
  onOpenQueue,
  onOpenDispatcher,
}: {
  dispatcher: CampaignAutomation;
  tasks: readonly CampaignAutomation[];
  dueNow: number;
  dueLeads: number;
  lastSentAt: string | null;
  sent24h: number;
  t: StatsT;
  locale: CountryLanguage;
  onOpenQueue: () => void;
  onOpenDispatcher: () => void;
}): React.JSX.Element {
  const [showDetails, setShowDetails] = useState(false);
  const { title, detail, tone } = dispatcherStatus(dispatcher, locale, t);
  const off = dispatcher.state === "missing" || dispatcher.state === "disabled";
  return (
    <Alert
      variant={tone}
      icon={
        tone === "success"
          ? CheckCircle2
          : tone === "destructive"
            ? XCircle
            : AlertTriangle
      }
    >
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <Div className="flex flex-col gap-2">
          <Span className="[overflow-wrap:anywhere]">{detail}</Span>
          {showDetails && (
            <Div className="flex flex-col gap-2">
              <Span className="text-xs">
                {lastSentAt
                  ? t("widget.engine.lastSend", {
                      when: formatWhen(lastSentAt, locale),
                      count: sent24h,
                    })
                  : t("widget.engine.neverSent")}
                {off && sent24h > 0 ? ` ${t("widget.engine.otherPath")}` : ""}
                {tasks.some(
                  (task) =>
                    task.id === "campaign-starter" &&
                    (task.state === "missing" || task.state === "disabled"),
                )
                  ? ` ${t("widget.engine.starterOff")}`
                  : ""}
              </Span>
              <Div className="flex flex-wrap items-center gap-1.5">
                {tasks.map((task) => (
                  <StatusPill
                    key={task.id}
                    status={task.state}
                    label={`${task.id}: ${t(`widget.engine.state.${task.state}`)}`}
                    variant={taskStateVariant(task.state)}
                  />
                ))}
              </Div>
            </Div>
          )}
          <Div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {dueNow > 0 && (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-6 px-1 text-xs"
                onClick={onOpenQueue}
              >
                {t("widget.engine.openDue", { count: dueLeads })}
              </Button>
            )}
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-6 px-1 text-xs"
              onClick={onOpenDispatcher}
            >
              {t("widget.engine.openDispatcher")}
            </Button>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-6 px-1 text-xs"
              aria-expanded={showDetails}
              onClick={() => setShowDetails((shown) => !shown)}
            >
              {t("widget.engine.details")}
            </Button>
          </Div>
        </Div>
      </AlertDescription>
    </Alert>
  );
}

export function CampaignStatsWidget({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const children = field.children;
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const value = useWidgetValue<typeof definition.GET>();
  const { endpointMutations } = useWidgetContext();
  const navigate = useRelatedEntityNavigation();
  const [showFilters, setShowFilters] = useState(false);

  const submit = (): void => {
    onSubmit?.();
  };

  const journeyVariant = form.watch("journeyVariant");
  const stage = form.watch("stage");
  const localeFilter = form.watch("locale");
  const base: QueueDrill = {
    journeyVariant,
    stage,
    locale: localeFilter || undefined,
  };

  const openQueue = (extra: QueueDrill): void => {
    navigate(() => import("../queue/definition").then((m) => m.default.GET), {
      data: { ...base, ...extra },
    });
  };

  const chips: AnalyticsFilterChip[] = [];
  if (
    journeyVariant &&
    journeyVariant !== "enums.emailJourneyVariantFilter.all"
  ) {
    chips.push({
      key: "journeyVariant",
      label: t("get.fields.journeyVariant.label"),
      value: t(journeyVariant),
      onRemove: () => {
        form.setValue("journeyVariant", undefined, { shouldDirty: true });
        submit();
      },
    });
  }
  if (stage && stage !== "enums.emailCampaignStageFilter.all") {
    chips.push({
      key: "stage",
      label: t("get.fields.stage.label"),
      value: t(stage),
      onRemove: () => {
        form.setValue("stage", undefined, { shouldDirty: true });
        submit();
      },
    });
  }
  if (localeFilter) {
    chips.push({
      key: "locale",
      label: t("get.fields.locale.label"),
      value: formatLocaleDisplayName(localeFilter, locale),
      onRemove: () => {
        form.setValue("locale", "", { shouldDirty: true });
        submit();
      },
    });
  }

  const toolbar = (
    <AnalyticsToolbar
      locale={locale}
      period={value?.window}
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
        if ("from" in patch) {
          form.setValue("from", patch.from, { shouldDirty: true });
        }
        if ("to" in patch) {
          form.setValue("to", patch.to, { shouldDirty: true });
        }
        submit();
      }}
      onRefresh={() => {
        void endpointMutations?.read?.refetch?.();
      }}
      isLoading={endpointMutations?.read?.isLoading === true}
      filters={chips}
      onClearFilters={() => {
        form.setValue("journeyVariant", undefined, { shouldDirty: true });
        form.setValue("stage", undefined, { shouldDirty: true });
        form.setValue("locale", "", { shouldDirty: true });
        submit();
      }}
    >
      <Button
        type="button"
        variant={showFilters ? "secondary" : "outline"}
        size="sm"
        className="h-7 gap-1 text-xs"
        onClick={() => setShowFilters((v) => !v)}
        aria-expanded={showFilters}
      >
        <Filter className="h-3.5 w-3.5" />
        {t("widget.filters")}
      </Button>
    </AnalyticsToolbar>
  );

  const filters = showFilters && (
    <Div className="grid grid-cols-1 gap-3 rounded-lg border p-3 @sm:grid-cols-3">
      <SelectFieldWidget
        fieldName="journeyVariant"
        field={children.journeyVariant}
      />
      <SelectFieldWidget fieldName="stage" field={children.stage} />
      <TextFieldWidget fieldName="locale" field={children.locale} />
    </Div>
  );
  const formAlert = (
    <Div className="min-w-0 [overflow-wrap:anywhere]">
      <FormAlertWidget field={children.formAlert} />
    </Div>
  );

  if (!value) {
    return (
      <WidgetShell className="min-w-0">
        <WidgetHeader
          title={t("widget.title")}
          backButton={<NavigateButtonWidget field={children.backButton} />}
        />
        {toolbar}
        {filters}
        {endpointMutations?.read?.isLoading !== false ? (
          <LoadingBlock message={t("widget.loading")} />
        ) : (
          <>
            <EmptyBlock
              title={t("get.errors.server.title")}
              action={{
                label: t("analytics.chart.refresh"),
                onClick: () => {
                  void endpointMutations?.read?.refetch?.();
                },
              }}
            />
            {formAlert}
          </>
        )}
      </WidgetShell>
    );
  }

  const { engine, queue, kpis } = value;
  const sendingOff =
    engine.dispatcher.state === "missing" ||
    engine.dispatcher.state === "disabled";
  const dashboard = value.view ? (
    <SenseDashboardWidget
      inline
      filters={
        <>
          {toolbar}
          {filters}
        </>
      }
    />
  ) : undefined;

  if (isCliPlatform(platform) || platform === Platform.MCP) {
    const status = dispatcherStatus(engine.dispatcher, locale, t);
    return (
      <Div className="flex flex-col gap-4">
        <Pre>
          {engine.tasks
            .map(
              (task) => `${task.id}: ${t(`widget.engine.state.${task.state}`)}`,
            )
            .join(" | ")}
        </Pre>
        <Pre>
          {status.title}. {status.detail}{" "}
          {queue.lastSentAt
            ? t("widget.engine.lastSend", {
                when: formatWhen(queue.lastSentAt, locale),
                count: queue.sent24h,
              })
            : t("widget.engine.neverSent")}
          {sendingOff && queue.sent24h > 0
            ? ` ${t("widget.engine.otherPath")}`
            : ""}
        </Pre>
        {!dashboard && toolbar}
        {dashboard}
      </Div>
    );
  }

  return (
    <WidgetShell className="min-w-0">
      <WidgetHeader
        title={t("widget.title")}
        backButton={<NavigateButtonWidget field={children.backButton} />}
        actions={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-1"
            onClick={() => openQueue({})}
          >
            <List className="h-4 w-4" />
            <Span className="text-xs">{t("widget.openQueue")}</Span>
          </Button>
        }
      />
      {!dashboard && toolbar}
      {!dashboard && filters}
      {formAlert}
      {dashboard}
      {kpis.sent.value === 0 && <EmptyBlock title={t("widget.noSends")} />}
      <EngineStatus
        dispatcher={engine.dispatcher}
        tasks={engine.tasks}
        dueNow={queue.dueNow}
        dueLeads={queue.dueLeads}
        lastSentAt={queue.lastSentAt}
        sent24h={queue.sent24h}
        t={t}
        locale={locale}
        onOpenQueue={() => openQueue({ delivery: QueueDelivery.DUE_NOW })}
        onOpenDispatcher={() =>
          navigate(
            () =>
              import("../email-campaigns/definition").then(
                (m) => m.default.GET,
              ),
            {},
          )
        }
      />
      <Span className="text-xs text-muted-foreground">
        {t("widget.definitions")}
      </Span>
    </WidgetShell>
  );
}
