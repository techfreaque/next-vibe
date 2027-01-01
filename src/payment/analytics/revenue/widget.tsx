/**
 * Revenue Report widget (web, CLI, MCP, native via the analytics components).
 */

"use client";

import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import {
  type AnalyticsFilterChip,
  AnalyticsSegmented,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AnalyticsGranularity,
  type AnalyticsGranularityValue,
  AnalyticsRange,
} from "next-vibe/unified-ui/analytics/enum";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useDashboardTemplate } from "next-vibe/unified-ui/templates/dashboard/context";
import {
  AnalyticsEvidenceRows,
  AnalyticsEvidenceSheet,
} from "next-vibe/unified-ui/templates/dashboard/evidence";
import { DashboardLayout } from "next-vibe/unified-ui/templates/dashboard/layout";
import { scopedTranslation as statesTranslation } from "next-vibe/unified-ui/templates/states/i18n";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { type JSX, useId, useMemo, useState } from "react";
import { z } from "zod";

import { DocumentTextExportButton } from "@/finance/document-text-export";
import { reportDay, reportPeriodRange } from "@/finance/report-period";
import {
  SubscriptionPlan,
  type SubscriptionPlanValue,
} from "@/subscription/enum";

import { PaymentProvider, type PaymentProviderValue } from "../../enum";
import { lostMovement, revenueLabel } from "../figures/tables";
import { REVENUE_REPORT_ALIAS, rollingRevenueDays } from "./constants";
import definitions, {
  type RevenueReportRequestOutput,
  type RevenueReportResponseOutput,
} from "./definition";
import { RevenueKind, type RevenueKindValue } from "./enum";
import type { RevenueReportT } from "./i18n";
import { revenueDetailBlocks, revenueMrrBlocks } from "./layout";
import { collectionCategoryLabels, collectionLines } from "./settlement-lines";

const REPORT_CURRENCY = "USD";

type RevenueEvidenceMetric = NonNullable<
  RevenueReportRequestOutput["evidence"]
>["metric"];

const revenueEvidenceLabels = {
  gross: "widget.kpi.grossRevenueUsd",
  refunds: "widget.kpi.refundsUsd",
  fees: "widget.costs.totalFees",
  alerts: "widget.costs.alertRefunds",
  net: "widget.kpi.netRevenueUsd",
} as const;

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function buildRevenueCsv(
  data: RevenueReportResponseOutput,
  t: RevenueReportT,
): {
  filename: string;
  content: string;
} {
  const lines: string[] = [
    ["section", "label", "amount_usd", "count", "refunds_usd", "notes"]
      .map(csvCell)
      .join(","),
    [
      "summary",
      t("widget.kpi.grossRevenueUsd"),
      data.kpis.grossRevenueUsd.value,
      data.kpis.payingCustomers.value,
      "",
      `${data.window.from} to ${data.window.to} UTC`,
    ]
      .map(csvCell)
      .join(","),
    [
      "summary",
      t("widget.kpi.refundsUsd"),
      data.kpis.refundsUsd.value,
      "",
      data.kpis.refundsUsd.value,
      "",
    ]
      .map(csvCell)
      .join(","),
    [
      "summary",
      t("widget.kpi.netRevenueUsd"),
      data.kpis.netRevenueUsd.value,
      "",
      "",
      "",
    ]
      .map(csvCell)
      .join(","),
    [
      "summary",
      t("widget.kpi.mrrUsd"),
      data.kpis.mrrUsd.value,
      data.kpis.activeSubscriptions.value,
      "",
      "",
    ]
      .map(csvCell)
      .join(","),
    ...[
      {
        period: t("widget.costs.currentPeriod"),
        processors: data.processorCosts ?? [],
      },
      {
        period: t("widget.costs.priorPeriod"),
        processors: data.previousProcessorCosts ?? [],
      },
    ].flatMap(({ period, processors }) =>
      processors.flatMap((row) =>
        collectionLines.map((line) =>
          [
            row.provider,
            t(line.label),
            line.direction * row[line.amount],
            "count" in line ? row[line.count] : "",
            "",
            period,
          ]
            .map(csvCell)
            .join(","),
        ),
      ),
    ),
    ...data.byPlan.map((row) =>
      [
        "plan",
        row.key ?? "none",
        row.metrics.revenueUsd ?? 0,
        row.metrics.payments ?? 0,
        row.metrics.refundsUsd ?? 0,
        "",
      ]
        .map(csvCell)
        .join(","),
    ),
    ...data.recentPayments.map((payment) =>
      [
        "payment",
        payment.id,
        payment.usd,
        1,
        "",
        `${payment.provider} ${payment.currency} ${payment.amount} ${payment.createdAt}`,
      ]
        .map(csvCell)
        .join(","),
    ),
  ];
  return {
    filename: `collections-${data.window.from}-to-${data.window.to}.csv`,
    content: `${lines.join("\n")}\n`,
  };
}

function RevenueEvidence({
  window: period,
  applied,
  metric,
  title,
  scope,
  onClose,
  onOpen,
}: {
  window: RevenueReportResponseOutput["window"];
  applied: RevenueReportResponseOutput["appliedFilters"];
  metric: RevenueEvidenceMetric;
  title: string;
  scope: string;
  onClose: () => void;
  onOpen: (transactionId: string) => void;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const [page, setPage] = useState(1);
  const key = JSON.stringify([
    "revenue-evidence",
    user.id,
    period,
    applied,
    metric,
    page,
  ]);
  const { read } = useEndpoint(
    definitions,
    {
      read: {
        formOptions: {
          persistForm: false,
          persistenceKey: key,
          autoSubmit: false,
        },
        queryOptions: { queryKey: key, gcTime: 0 },
        initialState: {
          range: AnalyticsRange.CUSTOM,
          from: period.from,
          to: period.to,
          kind: applied.kind,
          provider: applied.provider ?? undefined,
          currency: applied.currency ?? undefined,
          plan: applied.plan ?? undefined,
          includeInternal: applied.includeInternal,
          evidence: { metric, page },
        },
      },
    },
    logger,
    user,
  );
  const response = read?.response;
  const result = response?.success ? response.data.evidenceResult : undefined;
  const code =
    response?.success === false ? response.errorType.errorCode : undefined;
  const eventTime = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });

  return (
    <AnalyticsEvidenceSheet title={title} scope={scope} onClose={onClose}>
      <AnalyticsEvidenceRows
        locale={locale}
        pending={read?.isFetching ?? false}
        failed={read?.isError ?? false}
        denied={code === 401 || code === 403 || code === 404}
        result={result}
        onRetry={() => void read?.refetch()}
        onPage={setPage}
      >
        {result?.rows.map((row) => (
          <Div
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 last:border-b-0"
          >
            <Button
              type="button"
              variant="link"
              className="h-auto min-h-11 min-w-0 flex-col items-start p-0 text-left"
              onClick={() => onOpen(row.transactionId)}
            >
              {t(row.provider)}
              <Span className="text-xs text-muted-foreground">
                {`${t(collectionCategoryLabels[row.category])} · ${eventTime.format(new Date(row.at))}`}
              </Span>
            </Button>
            <Div className="flex flex-col items-end gap-1">
              <Span className="font-semibold tabular-nums">
                {formatMoney(row.usd, REPORT_CURRENCY, locale)}
              </Span>
              {row.currency !== REPORT_CURRENCY && (
                <Span className="text-xs text-muted-foreground">
                  {formatMoney(row.amount, row.currency, locale)}
                </Span>
              )}
            </Div>
          </Div>
        ))}
      </AnalyticsEvidenceRows>
    </AnalyticsEvidenceSheet>
  );
}

function RevenueMovementEvidence({
  movement,
  period,
  applied,
  onClose,
}: {
  movement: string;
  period: RevenueReportResponseOutput["window"];
  applied: RevenueReportResponseOutput["appliedFilters"];
  onClose: () => void;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const key = JSON.stringify([
    "revenue-movement",
    user.id,
    period,
    applied,
    movement,
  ]);
  const { read } = useEndpoint(
    definitions,
    {
      read: {
        formOptions: {
          persistForm: false,
          persistenceKey: key,
          autoSubmit: false,
        },
        queryOptions: { queryKey: key, gcTime: 0 },
        initialState: {
          range: AnalyticsRange.CUSTOM,
          from: period.from,
          to: period.to,
          kind: applied.kind,
          provider: applied.provider ?? undefined,
          currency: applied.currency ?? undefined,
          plan: applied.plan ?? undefined,
          includeInternal: applied.includeInternal,
          movement,
        },
      },
    },
    logger,
    user,
  );
  const report = read?.response?.success ? read.response.data : undefined;
  const rows =
    report?.mrrBridge?.lines.find(({ id }) => id === movement)?.subscriptions ??
    (report
      ? lostMovement(report)
          .flatMap(({ subscriptions }) => subscriptions)
          .filter(({ reason }) => `reason:${reason}` === movement)
      : []);
  return (
    <AnalyticsEvidenceSheet
      title={t("widget.recurring.details", { count: String(rows.length) })}
      scope={formatRevenueWindow(period.from, period.to, locale)}
      onClose={onClose}
    >
      {read?.isFetching && <LoadingBlock message={t("widget.loadingReport")} />}
      {read?.isError && (
        <ResultBanner
          variant="warning"
          title={t("get.errors.server.title")}
          message={t("get.errors.server.description")}
        >
          <Button type="button" onClick={() => void read.refetch()}>
            {t("analytics.chart.refresh")}
          </Button>
        </ResultBanner>
      )}
      {rows.map((entry, index) => (
        <Div
          key={`${entry.subscriptionId}:${entry.at}:${index}`}
          className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 text-sm"
        >
          <Span>
            {`${revenueLabel(entry.plan, t)} · ${revenueLabel(entry.provider, t)} · ${entry.subscriptionId.slice(0, 8)}`}
          </Span>
          <Span>
            {`${formatDocDate(entry.at.slice(0, 10), locale)} · ${formatMoney(entry.amountUsd, REPORT_CURRENCY, locale)}`}
          </Span>
        </Div>
      ))}
    </AnalyticsEvidenceSheet>
  );
}

interface RevenuePeriodDrill {
  from: string;
  to: string;
  previous: Pick<RevenueReportRequestOutput, "range" | "from" | "to">;
}

function formatRevenueWindow(
  from: string,
  to: string,
  locale: CountryLanguage,
): string {
  if (from === to) {
    return formatDocDate(from, locale);
  }
  const { t } = statesTranslation.scopedT(locale);
  return t("scope.range", {
    from: formatDocDate(from, locale),
    to: formatDocDate(to, locale),
  });
}

const ALL = "all" as const;

const KINDS = [
  RevenueKind.ALL,
  RevenueKind.PACK,
  RevenueKind.NEW_SUBSCRIPTION,
  RevenueKind.PLAN_CHANGE,
  RevenueKind.BOUGHT_AGAIN,
  RevenueKind.RENEWAL,
] as const;

function asPlan(key: string | null): typeof SubscriptionPlanValue | undefined {
  return Object.values(SubscriptionPlan).find((plan) => plan === key);
}

function asProvider(
  key: string | null,
): typeof PaymentProviderValue | undefined {
  return Object.values(PaymentProvider).find((p) => p === key);
}

const reportLinkData = z.object({
  range: z.enum(AnalyticsRange).optional(),
  granularity: z.enum(AnalyticsGranularity).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  drill: z.string().optional(),
  movement: z.string().optional(),
  evidence: definitions.GET.fields.children.evidence.schema,
  kind: z.enum(RevenueKind).optional(),
  provider: z.enum(PaymentProvider).optional(),
  currency: z.enum(CurrenciesArr).optional(),
  plan: z.enum(SubscriptionPlan).optional(),
});

export function RevenueReportWidget({
  field: { children },
}: {
  field: typeof definitions.GET.fields;
}): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const onSubmit = useWidgetOnSubmit();
  const value = useWidgetValue<typeof definitions.GET>();
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;
  const dashboard = useDashboardTemplate();
  const [evidence, setEvidence] = useState<{
    metric: RevenueEvidenceMetric;
    window: RevenueReportResponseOutput["window"];
    applied: RevenueReportResponseOutput["appliedFilters"];
  }>();
  const filtersId = useId();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [mrrOpen, setMrrOpen] = useState(false);
  const [mrrDetail, setMrrDetail] = useState<{
    movement: string;
    period: RevenueReportResponseOutput["window"];
    applied: RevenueReportResponseOutput["appliedFilters"];
  }>();
  const [periodDrill, setPeriodDrill] = useState<RevenuePeriodDrill>();
  const { endpointMutations } = useWidgetContext();
  const navigate = useRelatedEntityNavigation();
  const read = endpointMutations?.read;
  const isLoading = read?.isFetching ?? false;
  const failed = useWidgetResponse()?.success === false;

  // Interactive surfaces follow the form; CLI/MCP show what the server applied.
  const applied = isInteractive ? undefined : value?.appliedFilters;
  const kind = applied?.kind ?? form.watch("kind") ?? RevenueKind.ALL;
  const provider = applied
    ? (applied.provider ?? undefined)
    : form.watch("provider");
  const currency = applied
    ? (applied.currency ?? undefined)
    : form.watch("currency");
  const plan = applied ? (applied.plan ?? undefined) : form.watch("plan");
  const includeInternal =
    applied?.includeInternal ?? form.watch("includeInternal") ?? false;

  const submit = (): void => {
    onSubmit?.();
  };
  const setKind = (next: typeof RevenueKindValue): void => {
    form.setValue("kind", next, { shouldDirty: true });
    submit();
  };
  const setProvider = (next: typeof PaymentProviderValue | undefined): void => {
    form.setValue("provider", next, { shouldDirty: true });
    submit();
  };
  const setCurrency = (next: typeof currency): void => {
    form.setValue("currency", next, { shouldDirty: true });
    submit();
  };
  const setPlan = (next: typeof SubscriptionPlanValue | undefined): void => {
    form.setValue("plan", next, { shouldDirty: true });
    submit();
  };
  const setInternal = (next: boolean): void => {
    form.setValue("includeInternal", next, { shouldDirty: true });
    submit();
  };
  const setGranularity = (next: AnalyticsGranularityValue): void => {
    form.setValue("granularity", next, { shouldDirty: true });
    submit();
  };

  const applyCustomBounds = (fromDay: string, toDay: string): void => {
    setPeriodDrill(undefined);
    form.setValue("range", AnalyticsRange.CUSTOM, { shouldDirty: true });
    form.setValue("from", fromDay, { shouldDirty: true });
    form.setValue("to", toDay, { shouldDirty: true });
    submit();
  };

  const preset7d = rollingRevenueDays(7);
  const preset30d = rollingRevenueDays(30);
  const preset90d = rollingRevenueDays(90);
  const thisMonthBounds = ((): { from: string; to: string } => {
    const r = reportPeriodRange("thisMonth");
    return { from: reportDay(r.from), to: reportDay(r.to) };
  })();

  const activeRange = form.watch("range");
  const activeFrom = form.watch("from") ?? value?.window.from;
  const activeTo = form.watch("to") ?? value?.window.to;

  const activePreset = ((): "7d" | "30d" | "thisMonth" | "90d" | "custom" => {
    if (
      activeRange === AnalyticsRange.LAST_90_DAYS ||
      (activeFrom === preset90d.from && activeTo === preset90d.to)
    ) {
      return "90d";
    }
    if (activeFrom === preset7d.from && activeTo === preset7d.to) {
      return "7d";
    }
    if (activeFrom === preset30d.from && activeTo === preset30d.to) {
      return "30d";
    }
    if (
      activeFrom === thisMonthBounds.from &&
      activeTo === thisMonthBounds.to
    ) {
      return "thisMonth";
    }
    return "custom";
  })();

  const activePeriod =
    periodDrill &&
    activeRange === AnalyticsRange.CUSTOM &&
    form.watch("from") === periodDrill.from &&
    form.watch("to") === periodDrill.to
      ? periodDrill
      : undefined;

  const openProcessor = (transactionId: string): void =>
    navigate(
      async () => (await import("../../processor/definition")).default.GET,
      { data: { transactionId } },
    );

  const filters: AnalyticsFilterChip[] = [];
  if (kind !== RevenueKind.ALL) {
    filters.push({
      key: "kind",
      label: t("widget.filter.kind"),
      value: t(kind),
      onRemove: () => setKind(RevenueKind.ALL),
    });
  }
  if (provider) {
    filters.push({
      key: "provider",
      label: t("widget.filter.provider"),
      value: t(provider),
      onRemove: () => setProvider(undefined),
    });
  }
  if (currency) {
    filters.push({
      key: "currency",
      label: t("widget.filter.currency"),
      value: currency,
      onRemove: () => setCurrency(undefined),
    });
  }
  if (plan) {
    filters.push({
      key: "plan",
      label: t("widget.filter.plan"),
      value: t(plan),
      onRemove: () => setPlan(undefined),
    });
  }
  if (includeInternal) {
    filters.push({
      key: "internal",
      label: t("widget.filter.internal"),
      value: "✓",
      onRemove: () => setInternal(false),
    });
  }
  const clearFilters = (): void => {
    form.setValue("kind", RevenueKind.ALL, { shouldDirty: true });
    form.setValue("provider", undefined, { shouldDirty: true });
    form.setValue("currency", undefined, { shouldDirty: true });
    form.setValue("plan", undefined, { shouldDirty: true });
    form.setValue("includeInternal", false, { shouldDirty: true });
    submit();
  };

  const kpis = value?.kpis;
  const win = value?.window;
  const openBlockLink = (link: SenseLink): boolean => {
    if (link.tool !== REVENUE_REPORT_ALIAS || !value) {
      return false;
    }
    const state = reportLinkData.safeParse(link.data);
    if (!state.success) {
      return false;
    }
    const input = state.data;
    const window = {
      ...value.window,
      from: input.from ?? value.window.from,
      to: input.to ?? value.window.to,
    };
    if (input.evidence) {
      setEvidence({
        metric: input.evidence.metric,
        window,
        applied: value.appliedFilters,
      });
    } else if (input.movement) {
      setMrrOpen(true);
      if (input.movement !== "all") {
        setMrrDetail({
          movement: input.movement,
          period: window,
          applied: value.appliedFilters,
        });
      }
    } else if (input.drill && input.from && input.to) {
      setPeriodDrill({
        from: input.from,
        to: input.to,
        previous: activePeriod?.previous ?? {
          range: form.getValues("range"),
          from: form.getValues("from"),
          to: form.getValues("to"),
        },
      });
      form.setValue("range", AnalyticsRange.CUSTOM, { shouldDirty: true });
      form.setValue("from", input.from, { shouldDirty: true });
      form.setValue("to", input.to, { shouldDirty: true });
      submit();
    } else {
      if (input.range) {
        form.setValue("range", input.range, { shouldDirty: true });
      }
      if (input.from && input.to) {
        form.setValue("from", input.from, { shouldDirty: true });
        form.setValue("to", input.to, { shouldDirty: true });
      }
      if (input.kind) {
        form.setValue("kind", input.kind, { shouldDirty: true });
      }
      if (input.plan) {
        form.setValue("plan", input.plan, { shouldDirty: true });
      }
      if (input.provider) {
        form.setValue("provider", input.provider, { shouldDirty: true });
      }
      if (input.currency) {
        form.setValue("currency", input.currency, { shouldDirty: true });
      }
      if (input.granularity) {
        form.setValue("granularity", input.granularity, { shouldDirty: true });
      }
      setPeriodDrill(undefined);
      submit();
    }
    return true;
  };
  const [reportOpenedOn] = useState(() => reportDay(new Date()));
  const hasCollections =
    !!value?.processorCosts?.length ||
    (!!kpis &&
      (kpis.grossRevenueUsd.value !== 0 || kpis.refundsUsd.value !== 0));

  const csvExport = useMemo(
    () => (value ? buildRevenueCsv(value, t) : null),
    [value, t],
  );

  const formatUsd = (amount: number): string =>
    formatMoney(amount, REPORT_CURRENCY, locale);
  // Non-tautological answer sentence (never "$0.00, compared with $0.00.")
  const answerSentence = ((): string | undefined => {
    if (!kpis || !win) {
      return undefined;
    }
    const current = kpis.netRevenueUsd.value;
    const prior = kpis.netRevenueUsd.previous;
    const currentText = formatUsd(current);

    if (prior === null) {
      return current === 0
        ? t("widget.answerZeroNoPrior")
        : t("widget.answer", { amount: currentText });
    }
    const priorText = formatUsd(prior);
    if (current === 0 && prior === 0) {
      return t("widget.answerZeroBoth", { prior: priorText });
    }
    if (current === 0 && prior > 0) {
      return t("widget.answerZeroFromPrior", { prior: priorText });
    }
    if (prior === 0 && current > 0) {
      return t("widget.answerFromZero", {
        current: currentText,
        prior: priorText,
      });
    }
    const diff = current - prior;
    if (Math.abs(diff) < 0.005) {
      return t("widget.answerSteady", {
        current: currentText,
        prior: priorText,
      });
    }
    return t(diff > 0 ? "widget.answerUp" : "widget.answerDown", {
      current: currentText,
      change: formatUsd(Math.abs(diff)),
      prior: priorText,
    });
  })();

  return (
    <DashboardLayout
      title={t("widget.operatingTitle")}
      answer={answerSentence}
      scope={t("widget.currencyBasis")}
      scopeDetail={
        win && win.to >= reportOpenedOn
          ? t("widget.todayInProgress")
          : undefined
      }
      backButton={
        isInteractive && <NavigateButtonWidget field={children.backButton} />
      }
      controls={
        <Div className="flex min-w-0 flex-col gap-2">
          {!dashboard && win && (
            <Div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums text-muted-foreground">
              <Span className="font-medium text-foreground">
                {formatRevenueWindow(win.from, win.to, locale)}
              </Span>
              {win.to >= reportOpenedOn && (
                <Span>{t("widget.todayInProgress")}</Span>
              )}
              {win.previousFrom && win.previousTo && (
                <Span>
                  {t("analytics.chart.comparedTo", {
                    period: formatRevenueWindow(
                      win.previousFrom,
                      win.previousTo,
                      locale,
                    ),
                  })}
                </Span>
              )}
              <Span>{t("widget.currencyBasis")}</Span>
            </Div>
          )}

          {isInteractive && (
            <Div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-2">
              <Div className="flex min-w-0 flex-wrap items-center gap-1">
                {(
                  [
                    {
                      id: "7d" as const,
                      label: t("widget.preset7d"),
                      onClick: () =>
                        applyCustomBounds(preset7d.from, preset7d.to),
                    },
                    {
                      id: "30d" as const,
                      label: t("widget.preset30d"),
                      onClick: () =>
                        applyCustomBounds(preset30d.from, preset30d.to),
                    },
                    {
                      id: "thisMonth" as const,
                      label: t("widget.presetThisMonth"),
                      onClick: () =>
                        applyCustomBounds(
                          thisMonthBounds.from,
                          thisMonthBounds.to,
                        ),
                    },
                    {
                      id: "90d" as const,
                      label: t("widget.preset90d"),
                      onClick: () =>
                        applyCustomBounds(preset90d.from, preset90d.to),
                    },
                  ] as const
                ).map((preset) => (
                  <Button
                    key={preset.id}
                    type="button"
                    size="sm"
                    variant={activePreset === preset.id ? "secondary" : "ghost"}
                    disabled={isLoading}
                    onClick={preset.onClick}
                    className="h-8 px-2.5 text-xs"
                  >
                    {preset.label}
                  </Button>
                ))}
              </Div>

              <Div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant={
                    filtersOpen || filters.length > 0 ? "secondary" : "outline"
                  }
                  size="sm"
                  className="h-8 gap-1 text-xs"
                  aria-controls={filtersId}
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen((open) => !open)}
                >
                  {t("widget.filterDisclosure")}
                  <ChevronDown
                    className={cn("size-3.5", filtersOpen && "rotate-180")}
                    aria-hidden="true"
                  />
                </Button>
                <Button
                  type="button"
                  variant={includeInternal ? "secondary" : "ghost"}
                  size="sm"
                  aria-pressed={includeInternal}
                  disabled={isLoading}
                  onClick={() => setInternal(!includeInternal)}
                  className="hidden h-8 px-2.5 text-xs md:inline-flex"
                >
                  {t("widget.includeInternal")}
                </Button>
                {csvExport && (
                  <DocumentTextExportButton
                    variant="outline"
                    filename={csvExport.filename}
                    content={csvExport.content}
                    mimeType="text/csv;charset=utf-8"
                    downloadLabel={t("widget.exportCsv")}
                    copyLabel={t("widget.copyCsv")}
                    copiedLabel={t("widget.copiedCsv")}
                    copyErrorLabel={t("widget.copyFailed")}
                  />
                )}
              </Div>
            </Div>
          )}

          {filters.length > 0 && (
            <Div className="flex flex-wrap items-center gap-1.5 text-xs">
              {filters.map(({ key, label, value: filterValue, onRemove }) => (
                <Button
                  key={key}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1 rounded-full px-2.5 text-xs"
                  onClick={onRemove}
                >
                  <Span>{`${label}: ${filterValue}`}</Span>
                  <X className="size-3" aria-hidden="true" />
                </Button>
              ))}
              {isInteractive && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs text-muted-foreground"
                  onClick={clearFilters}
                >
                  {t("widget.resetFilters")}
                </Button>
              )}
            </Div>
          )}

          {isInteractive && filtersOpen && (
            <Div
              id={filtersId}
              className="flex min-w-0 flex-col gap-3 rounded-lg border bg-card p-3"
            >
              <Div className="flex flex-wrap items-center gap-3">
                <AnalyticsSegmented
                  label={t("widget.filter.kind")}
                  value={kind}
                  onSelect={setKind}
                  options={KINDS.map((option) => ({
                    value: option,
                    label: t(option),
                  }))}
                />
                <AnalyticsSegmented
                  label={t("widget.filter.provider")}
                  value={provider ?? ALL}
                  onSelect={(next) => setProvider(asProvider(next))}
                  options={[
                    { value: ALL, label: t("widget.extra.processorAll") },
                    ...Object.values(PaymentProvider).map((option) => ({
                      value: option,
                      label: t(option),
                    })),
                  ]}
                />
                <AnalyticsSegmented
                  label={t("widget.filter.currency")}
                  value={currency ?? ALL}
                  onSelect={(next) =>
                    setCurrency(CurrenciesArr.find((code) => code === next))
                  }
                  options={[
                    { value: ALL, label: t("widget.extra.currencyAll") },
                    ...CurrenciesArr.map((code) => ({
                      value: code,
                      label: code,
                    })),
                  ]}
                />
                <AnalyticsSegmented
                  label={t("widget.filter.plan")}
                  value={plan ?? ALL}
                  onSelect={(next) => setPlan(asPlan(next))}
                  options={[
                    { value: ALL, label: t("widget.planAll") },
                    ...Object.values(SubscriptionPlan).map((option) => ({
                      value: option,
                      label: t(option),
                    })),
                  ]}
                />
              </Div>

              <Div className="flex flex-wrap items-center gap-3 border-t pt-2.5">
                <Div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <Span className="text-muted-foreground">
                    {t("widget.customDates")}
                  </Span>
                  <Input
                    type="date"
                    aria-label={t("analytics.from.label")}
                    value={activeFrom ?? ""}
                    onChange={(event) => {
                      const nextFrom = event.target.value;
                      if (nextFrom && activeTo) {
                        applyCustomBounds(nextFrom, activeTo);
                      }
                    }}
                    className="h-8 w-36 text-xs"
                  />
                  <Input
                    type="date"
                    aria-label={t("analytics.to.label")}
                    value={activeTo ?? ""}
                    onChange={(event) => {
                      const nextTo = event.target.value;
                      if (activeFrom && nextTo) {
                        applyCustomBounds(activeFrom, nextTo);
                      }
                    }}
                    className="h-8 w-36 text-xs"
                  />
                </Div>
                <AnalyticsSegmented
                  label={t("analytics.granularity.label")}
                  value={form.watch("granularity") ?? AnalyticsGranularity.AUTO}
                  onSelect={(next) => setGranularity(next)}
                  options={[
                    {
                      value: AnalyticsGranularity.AUTO,
                      label: t("analytics.granularity.auto"),
                    },
                    {
                      value: AnalyticsGranularity.DAY,
                      label: t("analytics.granularity.day"),
                    },
                    {
                      value: AnalyticsGranularity.WEEK,
                      label: t("analytics.granularity.week"),
                    },
                    {
                      value: AnalyticsGranularity.MONTH,
                      label: t("analytics.granularity.month"),
                    },
                  ]}
                />
                <Button
                  type="button"
                  variant={includeInternal ? "secondary" : "outline"}
                  size="sm"
                  aria-pressed={includeInternal}
                  disabled={isLoading}
                  onClick={() => setInternal(!includeInternal)}
                  className="h-8 px-2.5 text-xs md:hidden"
                >
                  {t("widget.includeInternal")}
                </Button>
              </Div>
            </Div>
          )}
        </Div>
      }
    >
      {kpis && win && value && (
        <>
          {evidence && (
            <RevenueEvidence
              {...evidence}
              title={t(revenueEvidenceLabels[evidence.metric])}
              scope={[
                formatRevenueWindow(
                  evidence.window.from,
                  evidence.window.to,
                  locale,
                ),
                t("widget.currencyBasis"),
                "UTC",
                evidence.applied.kind !== RevenueKind.ALL
                  ? t(evidence.applied.kind)
                  : undefined,
                evidence.applied.provider
                  ? t(evidence.applied.provider)
                  : undefined,
                evidence.applied.currency
                  ? `${t("widget.filter.currency")} · ${evidence.applied.currency}`
                  : undefined,
                evidence.applied.plan ? t(evidence.applied.plan) : undefined,
                evidence.applied.includeInternal
                  ? t("widget.includeInternal")
                  : undefined,
              ]
                .filter(Boolean)
                .join(" · ")}
              onClose={() => setEvidence(undefined)}
              onOpen={(id) => {
                setEvidence(undefined);
                openProcessor(id);
              }}
            />
          )}
          <Span className="text-xs text-muted-foreground">
            {t("widget.fxNote")} {t("widget.extra.subscriptionNote")}
          </Span>
          {!hasCollections && (
            <ResultBanner
              variant="info"
              title={t("widget.empty")}
              message={t("widget.emptyHint")}
            >
              {isInteractive && (
                <Div className="flex flex-wrap gap-2">
                  {activePreset !== "90d" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        applyCustomBounds(preset90d.from, preset90d.to)
                      }
                    >
                      {t("widget.widenTo90Days")}
                    </Button>
                  )}
                  {filters.length > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={clearFilters}
                    >
                      {t("widget.resetFilters")}
                    </Button>
                  )}
                </Div>
              )}
            </ResultBanner>
          )}
          {activePeriod && (
            <Div className="flex flex-wrap items-center gap-2 text-sm">
              <Span>
                {formatRevenueWindow(
                  activePeriod.from,
                  activePeriod.to,
                  locale,
                )}
              </Span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const { range, from, to } = activePeriod.previous;
                  setPeriodDrill(undefined);
                  form.setValue("range", range, { shouldDirty: true });
                  form.setValue("from", from, { shouldDirty: true });
                  form.setValue("to", to, { shouldDirty: true });
                  submit();
                }}
              >
                {t("analytics.chart.restoreRange")}
              </Button>
            </Div>
          )}
          {value.view && (
            <SenseDashboardWidget
              inline
              filters={<></>}
              onOpenLink={openBlockLink}
              visibleBlock={(block) =>
                (block.id !== "today" || !!value.todayPace) &&
                (block.id !== "checkoutConversion" ||
                  !!value.checkoutConversion) &&
                (!isInteractive ||
                  ((!revenueDetailBlocks.has(block.id) || detailsOpen) &&
                    (!revenueMrrBlocks.has(block.id) || mrrOpen)))
              }
              footer={
                isInteractive && value.view.origin === "default" ? (
                  <Div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      aria-expanded={detailsOpen}
                      onClick={() => setDetailsOpen(!detailsOpen)}
                    >
                      {t(
                        detailsOpen
                          ? "widget.hideMetrics"
                          : "widget.showMetrics",
                      )}
                    </Button>
                    {!mrrOpen && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setMrrOpen(true)}
                      >
                        {t("widget.whyMrrTitle")}
                      </Button>
                    )}
                  </Div>
                ) : undefined
              }
            />
          )}
          {mrrDetail && (
            <RevenueMovementEvidence
              {...mrrDetail}
              onClose={() => setMrrDetail(undefined)}
            />
          )}
        </>
      )}
      {!value && isLoading && (
        <LoadingBlock message={t("widget.loadingReport")} />
      )}
      {!value && !isLoading && failed && (
        <ResultBanner
          variant="warning"
          title={t("get.errors.server.title")}
          message={t("get.errors.server.description")}
        >
          {isInteractive && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void read?.refetch()}
            >
              {t("analytics.chart.refresh")}
            </Button>
          )}
        </ResultBanner>
      )}
      {!value && !isLoading && !failed && (
        <Div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <Span>{t("widget.extra.notLoaded")}</Span>
          {isInteractive && (
            <Button type="button" size="sm" variant="outline" onClick={submit}>
              {t("analytics.chart.refresh")}
            </Button>
          )}
        </Div>
      )}
    </DashboardLayout>
  );
}
