/**
 * Revenue Report widget (web, CLI, MCP, native via the analytics components).
 */

"use client";

import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import {
  stableIntlLocale,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import {
  type AnalyticsFilterChip,
  AnalyticsSegmented,
  BreakdownTable,
  type BreakdownTableRow,
  KpiGrid,
  KpiTile,
  TimeSeriesChart,
  type TimeSeriesChartProps,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { H2, P } from "next-vibe/ui/components/typography";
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
import { formatAnalyticsValue } from "next-vibe/unified-ui/analytics/format";
import type { BreakdownRow } from "next-vibe/unified-ui/analytics/schema";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  DashboardPaceCard,
  DashboardSignalGrid,
  type DashboardSignalItem,
} from "next-vibe/unified-ui/templates/dashboard/blocks";
import { useDashboardTemplate } from "next-vibe/unified-ui/templates/dashboard/context";
import {
  AnalyticsEvidenceRows,
  AnalyticsEvidenceSheet,
} from "next-vibe/unified-ui/templates/dashboard/evidence";
import { DashboardLayout } from "next-vibe/unified-ui/templates/dashboard/layout";
import { scopedTranslation as statesTranslation } from "next-vibe/unified-ui/templates/states/i18n";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { type JSX, useId, useMemo, useState } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";
import { reportDay, reportPeriodRange } from "@/finance/report-period";
import { ProductIds, productsRepository } from "@/products/repository-client";
import { SubscriptionStatusAdminFilter } from "@/subscription/admin/enum";
import {
  CancellationReason,
  CancellationTrigger,
  SubscriptionPlan,
  type SubscriptionPlanValue,
} from "@/subscription/enum";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";

import {
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
  type PaymentStatusValue,
} from "../../enum";
import { CHECKOUT_CONVERSION_HOURS, rollingRevenueDays } from "./constants";
import definitions, {
  type RevenueReportRequestOutput,
  type RevenueReportResponseOutput,
} from "./definition";
import { RevenueKind, type RevenueKindValue } from "./enum";
import type { RevenueReportT } from "./i18n";

const REPORT_CURRENCY = "USD";
const MIN_CHURN_SAMPLE = 20;
const DAY_MS = 86_400_000;

const collectionCategoryLabels = {
  gross: "widget.kpi.grossRevenueUsd",
  customer: "widget.costs.otherRefunds",
  protective: "widget.costs.protectiveRefunds",
  alert: "widget.costs.alertRefunds",
  processing_fee: "widget.costs.processingFees",
  refund_fee: "widget.costs.refundFees",
  dispute_fee: "widget.costs.disputeFees",
  chargeback: "widget.costs.chargebacks",
} as const;

const collectionLines = [
  { label: collectionCategoryLabels.gross, amount: "grossUsd", direction: 1 },
  {
    label: collectionCategoryLabels.customer,
    amount: "otherRefundsUsd",
    count: "customerRefundCount",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.protective,
    amount: "protectiveRefundsUsd",
    count: "protectiveRefundCount",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.alert,
    amount: "alertRefundsUsd",
    count: "alertRefundCount",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.chargeback,
    amount: "chargebacksUsd",
    count: "chargebackCount",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.processing_fee,
    amount: "processingFeesUsd",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.refund_fee,
    amount: "refundFeesUsd",
    direction: -1,
  },
  {
    label: collectionCategoryLabels.dispute_fee,
    amount: "disputeFeesUsd",
    direction: -1,
  },
  { label: "widget.costs.afterFees", amount: "afterFeesUsd", direction: 1 },
] as const;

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

type RevenueChart =
  | "collections"
  | "kind"
  | "processor"
  | "mrr"
  | "flow"
  | "churn";

interface RevenuePeriodDrill {
  chart: RevenueChart;
  from: string;
  to: string;
  previous: Pick<
    (typeof definitions.GET)["types"]["RequestOutput"],
    "range" | "from" | "to"
  >;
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

function bucketEnd(start: string, bucket: "day" | "week" | "month"): string {
  const date = new Date(`${start}T00:00:00.000Z`);
  if (bucket === "day") {
    return start;
  }
  if (bucket === "week") {
    return new Date(date.getTime() + 6 * DAY_MS).toISOString().slice(0, 10);
  }
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1) - DAY_MS,
  )
    .toISOString()
    .slice(0, 10);
}

const ALL = "all" as const;

const STATUS_VARIANT: Record<typeof PaymentStatusValue, StatusPillVariant> = {
  [PaymentStatus.PENDING]: "warning",
  [PaymentStatus.PROCESSING]: "info",
  [PaymentStatus.SUCCEEDED]: "success",
  [PaymentStatus.FAILED]: "danger",
  [PaymentStatus.CANCELED]: "muted",
  [PaymentStatus.REFUNDED]: "muted",
  [PaymentStatus.EXPIRED]: "muted",
};

const KINDS = [
  RevenueKind.ALL,
  RevenueKind.PACK,
  RevenueKind.NEW_SUBSCRIPTION,
  RevenueKind.RENEWAL,
] as const;

const PLANS: readonly string[] = Object.values(SubscriptionPlan);
const PROVIDERS: readonly string[] = Object.values(PaymentProvider);
const CANCELLATION_REASONS: readonly (typeof CancellationReason)[keyof typeof CancellationReason][] =
  Object.values(CancellationReason);

function asPlan(key: string | null): typeof SubscriptionPlanValue | undefined {
  return Object.values(SubscriptionPlan).find((plan) => plan === key);
}

function asProvider(
  key: string | null,
): typeof PaymentProviderValue | undefined {
  return Object.values(PaymentProvider).find((p) => p === key);
}

function asCancellationReason(
  key: string,
): (typeof CancellationReason)[keyof typeof CancellationReason] | undefined {
  return CANCELLATION_REASONS.find((reason) => reason === key);
}

export function RevenueReportWidget({
  field: { children },
}: {
  field: typeof definitions.GET.fields;
}): JSX.Element {
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const t = useWidgetTranslation<typeof definitions.GET>();
  const { t: subT } = subscriptionTranslation.scopedT(locale);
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
  const [mrrDetail, setMrrDetail] = useState<string>();
  const [churnSamplesOpen, setChurnSamplesOpen] = useState(false);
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

  const drillBucket = (chart: RevenueChart, start: string): void => {
    if (!value) {
      return;
    }
    const { from, to, bucket } = value.window;
    const end = bucketEnd(start, bucket);
    const fromDay = start < from ? from : start;
    const toDay = end > to ? to : end;
    setPeriodDrill({
      chart,
      from: fromDay,
      to: toDay,
      previous: activePeriod?.previous ?? {
        range: form.getValues("range"),
        from: form.getValues("from"),
        to: form.getValues("to"),
      },
    });
    form.setValue("range", AnalyticsRange.CUSTOM, { shouldDirty: true });
    form.setValue("from", fromDay, { shouldDirty: true });
    form.setValue("to", toDay, { shouldDirty: true });
    submit();
  };

  const chartPeriod = (
    chart: RevenueChart,
  ): TimeSeriesChartProps["activePeriod"] => {
    if (activePeriod?.chart !== chart) {
      return undefined;
    }
    return {
      label: formatRevenueWindow(activePeriod.from, activePeriod.to, locale),
      onRestore: () => {
        const { range, from, to } = activePeriod.previous;
        setPeriodDrill(undefined);
        form.setValue("range", range, { shouldDirty: true });
        form.setValue("from", from, { shouldDirty: true });
        form.setValue("to", to, { shouldDirty: true });
        submit();
      },
    };
  };

  const openProcessor = (
    data: {
      status?: typeof PaymentStatus.FAILED;
      provider?: typeof PaymentProviderValue;
      transactionId?: string;
    } = {},
  ): void =>
    navigate(
      async () => (await import("../../processor/definition")).default.GET,
      {
        data: data.transactionId
          ? data
          : {
              ...data,
              provider: data.provider ?? provider,
              currency,
              from: value?.window.from,
              to: value?.window.to,
            },
      },
    );

  const openSubscriptions = (
    status:
      | typeof SubscriptionStatusAdminFilter.ACTIVE
      | typeof SubscriptionStatusAdminFilter.CANCELED,
  ): void =>
    navigate(
      async () =>
        (await import("@/subscription/admin/list/definition")).default.GET,
      {
        data: { searchFilters: { status: [status] } },
      },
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
  const openEvidence = (metric: RevenueEvidenceMetric): void => {
    if (win && value?.appliedFilters) {
      setEvidence({ metric, window: win, applied: value.appliedFilters });
    }
  };
  const [reportOpenedOn] = useState(() => reportDay(new Date()));
  const collections = value?.collectionsTrend;
  const grossSeries = collections?.series.find(
    (series) => series.key === "grossRevenueUsd",
  )?.values;
  const refundsSeries = collections?.series.find(
    (series) => series.key === "refundsUsd",
  )?.values;
  const netSeries = collections?.series.find(
    (series) => series.key === "netRevenueUsd",
  )?.values;
  const hasCollections =
    !!value?.processorCosts?.length ||
    (!!kpis &&
      (kpis.grossRevenueUsd.value !== 0 || kpis.refundsUsd.value !== 0));

  const showToday = (): void => {
    const today = reportDay(new Date());
    form.setValue("range", AnalyticsRange.CUSTOM, { shouldDirty: true });
    form.setValue("from", today, { shouldDirty: true });
    form.setValue("to", today, { shouldDirty: true });
    setGranularity(AnalyticsGranularity.DAY);
  };

  const csvExport = useMemo(
    () => (value ? buildRevenueCsv(value, t) : null),
    [value, t],
  );

  const formatUsd = (amount: number): string =>
    formatMoney(amount, REPORT_CURRENCY, locale);
  const formatCount = (n: number): string =>
    formatAnalyticsValue(n, { locale });
  const formatSignedUsd = (amount: number): string =>
    amount > 0
      ? `+${formatUsd(amount)}`
      : amount < 0
        ? `-${formatUsd(Math.abs(amount))}`
        : formatUsd(0);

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

  const keyLabel = (key: string | null): string => {
    if (key === null) {
      return t("analytics.chart.none");
    }
    if (PLANS.includes(key) || PROVIDERS.includes(key)) {
      return t(asPlan(key) ?? asProvider(key) ?? PaymentProvider.STRIPE);
    }
    switch (key) {
      case "credit_pack":
        return t("widget.label.creditPack", {
          credits: new Intl.NumberFormat(intlLocale).format(
            productsRepository.getProduct(
              ProductIds.CREDIT_PACK,
              locale,
              "one_time",
            ).credits,
          ),
        });
      case "credit_pack_large":
        return t("widget.label.creditPackLarge");
      case "pack":
        return t("widget.extra.packUnknown");
      case "newSubscription":
        return t("widget.label.newSubscription");
      case "renewal":
        return t("widget.label.renewal");
      default:
        return key;
    }
  };

  const moneyColumns = [
    {
      key: "revenueUsd",
      label: t("widget.kpi.grossRevenueUsd"),
      format: "currency",
      currency: REPORT_CURRENCY,
    },
    { key: "payments", label: t("widget.extra.paid"), format: "number" },
    {
      key: "customers",
      label: t("widget.column.customers"),
      format: "number",
    },
    {
      key: "failed",
      label: t("widget.column.failed"),
      format: "number",
      secondary: true,
    },
    {
      key: "refundsUsd",
      label: t("widget.column.refundsUsd"),
      format: "currency",
      currency: REPORT_CURRENCY,
      secondary: true,
    },
  ] as const;

  const rowsFor = (
    rows: readonly BreakdownRow[],
    onPick: (key: string) => void,
    sublabel?: (row: BreakdownRow) => string | undefined,
  ): BreakdownTableRow[] =>
    rows.map((row) => ({
      id: row.key ?? "none",
      label: keyLabel(row.key),
      sublabel: sublabel?.(row),
      values: row.metrics,
      onClick:
        isInteractive && row.key !== null
          ? (): void => onPick(row.key ?? "")
          : undefined,
    }));

  const currencySublabel = (row: BreakdownRow): string | undefined => {
    const code = CurrenciesArr.find((c) => c === row.key);
    if (!code || code === REPORT_CURRENCY) {
      return undefined;
    }
    const native = formatMoney(row.metrics.amount ?? 0, code, intlLocale);
    const rate = value?.fxRates.find((r) => r.currency === code);
    return rate
      ? `${native} · ${t("widget.label.rate", {
          currency: rate.currency,
          rate: String(rate.usdRate),
        })}`
      : native;
  };

  const kindLabel = (paymentKind: typeof RevenueKindValue): string =>
    paymentKind === RevenueKind.PACK
      ? t("widget.extra.kindPack")
      : paymentKind === RevenueKind.RENEWAL
        ? t("widget.extra.kindRenewal")
        : t("widget.extra.kindNew");

  const statusMarker = (status: typeof PaymentStatusValue): JSX.Element => (
    <StatusPill
      status={status}
      label={t(status)}
      variant={STATUS_VARIANT[status]}
    />
  );

  const recentRows: BreakdownTableRow[] = (value?.recentPayments ?? []).map(
    (payment) => {
      const date = new Date(payment.createdAt).toLocaleDateString(intlLocale, {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
      const collected =
        payment.status === PaymentStatus.SUCCEEDED ||
        payment.status === PaymentStatus.REFUNDED;
      const native = formatMoney(payment.amount, payment.currency, intlLocale);
      const parts: string[] = [kindLabel(payment.kind)];
      if (payment.plan) {
        parts.push(keyLabel(payment.plan));
      }
      parts.push(t(payment.provider));
      if (!collected && !isInteractive) {
        parts.unshift(t(payment.status));
      }
      if (payment.currency !== REPORT_CURRENCY || !collected) {
        parts.push(native);
      }
      parts.push(date);
      return {
        id: payment.id,
        label:
          payment.email ?? payment.userId ?? t("widget.costs.deletedCustomer"),
        sublabel: parts.join(" · "),
        marker: statusMarker(payment.status),
        values: { usd: collected ? payment.usd : null },
        onClick: isInteractive
          ? (): void => openProcessor({ transactionId: payment.id })
          : undefined,
      };
    },
  );

  // Subscription tiles ignore payment-only filters (kind, currency): mute them then.
  const paymentOnlyFilter =
    kind === RevenueKind.NEW_SUBSCRIPTION || kind === RevenueKind.RENEWAL;
  const subTone = paymentOnlyFilter ? "muted" : undefined;
  const subHint = (hint: string): string =>
    paymentOnlyFilter ? `${hint} · ${t("widget.extra.filterIgnored")}` : hint;
  const mrrSeries =
    value?.mrrTrend.series.find((s) => s.key === "mrrUsd")?.values ?? [];
  const activeSeries =
    value?.mrrTrend.series.find((s) => s.key === "activeSubscriptions")
      ?.values ?? [];
  const kindTotal = (key: string): number =>
    (
      value?.revenueByKind.series.find((series) => series.key === key)
        ?.values ?? []
    ).reduce((sum, v) => sum + v, 0);
  const packRevenue = kindTotal("pack");
  const subscriptionRevenue =
    kindTotal("newSubscription") + kindTotal("renewal");

  // A shortcut to the same collections restricted to today.
  const paceCard = value?.todayPace ? (
    <DashboardPaceCard
      label={t("widget.todayPaceLabel", {
        day: formatDocDate(value.todayPace.day, locale),
        time: value.todayPace.asOfUtc,
      })}
      headline={t("widget.todayPaceHeadline", {
        net: formatUsd(value.todayPace.netUsd),
        count: formatCount(value.todayPace.paymentCount),
      })}
      detail={t("widget.todayPaceDetail", {
        gross: formatUsd(value.todayPace.grossUsd),
        refunds: formatUsd(value.todayPace.refundsUsd),
        protective: formatUsd(
          value.todayPace.processorTotal.protectiveRefundsUsd,
        ),
      })}
      action={
        isInteractive ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto p-0 text-xs"
            onClick={showToday}
          >
            {t("widget.todayPaceOpen")}
            <ChevronRight className="ml-0.5 size-3.5" aria-hidden="true" />
          </Button>
        ) : undefined
      }
    />
  ) : undefined;

  // MRR Movement Bridge + Cancellation Reasons + Needs you here rail
  const mrrBridge = value?.mrrBridge;
  const churnValues =
    value?.mrrTrend.series.find(({ key }) => key === "churnRate")?.values ?? [];
  const churnPoints =
    value?.mrrTrend.buckets.map((bucket, index) => ({
      bucket,
      rate: churnValues[index] ?? 0,
      sample: mrrBridge?.churnSamples[index] ?? 0,
    })) ?? [];
  const plottedChurn = churnPoints.filter(
    ({ sample }) => sample >= MIN_CHURN_SAMPLE,
  );
  const reasonLabel = (reason: string): string => {
    const key =
      asCancellationReason(reason) ??
      Object.values(CancellationTrigger).find((trigger) => trigger === reason);
    if (reason === CancellationTrigger.CUSTOMER_REQUEST) {
      return t("widget.recurring.customerNoReason");
    }
    if (key) {
      return subT(key);
    }
    if (reason === "refunded") {
      return t("widget.recurring.refunded");
    }
    if (reason === "expired") {
      return t("widget.recurring.expired");
    }
    return t("widget.cancellationUnspecified");
  };
  const lostLines =
    mrrBridge?.lines.filter(
      ({ id }) =>
        id === "left" || id === "paymentFailed" || id === "protective",
    ) ?? [];
  const cancellationReasons = value?.cancellationReasons ?? [];
  const rows =
    mrrBridge?.lines.find(({ id }) => id === mrrDetail)?.subscriptions ??
    lostLines
      .flatMap(({ subscriptions }) => subscriptions)
      .filter(({ reason }) => `reason:${reason}` === mrrDetail);
  const percent = (numerator: number, denominator: number): string =>
    formatAnalyticsValue(denominator ? numerator / denominator : null, {
      format: "percent",
      locale,
    });

  // "Needs you here" attention items derived strictly from returned metrics
  const attentionItems: DashboardSignalItem[] = kpis
    ? (() => {
        const items: DashboardSignalItem[] = [];
        if (kpis.disputes.value > 0) {
          items.push({
            id: "disputes",
            tone: "negative",
            category: t("widget.kpi.disputes"),
            title: t("widget.attentionDisputesTitle", {
              count: formatCount(kpis.disputes.value),
            }),
            detail: t("widget.attentionDisputesDetail"),
            rule: t("widget.attentionDisputesRule"),
            actionLabel: t("widget.attentionDisputesAction"),
            onAction: isInteractive ? (): void => openProcessor() : undefined,
          });
        }
        const graceCount = value?.graceSubscriptions ?? 0;
        if (kpis.failedPayments.value > 0 || graceCount > 0) {
          items.push({
            id: "failed-payments",
            tone: "warning",
            category: t("widget.kpi.failedPayments"),
            title:
              graceCount > 0
                ? t("widget.attentionFailedWithGraceTitle", {
                    failed: formatCount(kpis.failedPayments.value),
                    grace: formatCount(graceCount),
                  })
                : t("widget.attentionFailedTitle", {
                    failed: formatCount(kpis.failedPayments.value),
                  }),
            detail: t("widget.attentionFailedDetail"),
            rule: t("widget.attentionFailedRule"),
            actionLabel: t("widget.attentionFailedAction"),
            onAction: isInteractive
              ? (): void => openProcessor({ status: PaymentStatus.FAILED })
              : undefined,
          });
        }
        const refundCohort = value?.refundCohort;
        const refundRate = refundCohort?.paid
          ? refundCohort.refunded / refundCohort.paid
          : 0;
        if (refundCohort && refundRate >= 0.05) {
          items.push({
            id: "refunds",
            tone: "warning",
            category: t("widget.kpi.refundsUsd"),
            title: t("widget.recurring.refundCohort", {
              count: formatCount(refundCohort.refunded),
              base: formatCount(refundCohort.paid),
            }),
            rule: t("widget.recurring.refundCohortRule", {
              rate: percent(0.05, 1),
            }),
            detail: t("widget.recurring.refundCohortRate", {
              rate: formatAnalyticsValue(refundRate, {
                format: "percent",
                locale,
              }),
            }),
          });
        }
        if (kpis.churnedSubscriptions.value > 0) {
          items.push({
            id: "churn",
            tone: "info",
            category: t("widget.kpi.churnedSubscriptions"),
            title: t("widget.attentionChurnTitle", {
              count: formatCount(kpis.churnedSubscriptions.value),
            }),
            detail: t("widget.attentionChurnDetail"),
            rule: t("widget.attentionChurnRule"),
            actionLabel: t("widget.attentionChurnAction"),
            onAction: isInteractive
              ? (): void =>
                  openSubscriptions(SubscriptionStatusAdminFilter.CANCELED)
              : undefined,
          });
        }
        return items;
      })()
    : [];

  const processorTotal = value?.processorTotal;
  const previousProcessorTotal = value?.previousProcessorTotal;
  const totalFees = (costs: typeof processorTotal): number =>
    (costs?.processingFeesUsd ?? 0) +
    (costs?.refundFeesUsd ?? 0) +
    (costs?.disputeFeesUsd ?? 0);
  const settlementColumns = processorTotal
    ? [
        {
          id: "current",
          label: t("widget.costs.currentPeriod"),
          costs: processorTotal,
        },
        ...(previousProcessorTotal
          ? [
              {
                id: "prior",
                label: t("widget.costs.priorPeriod"),
                costs: previousProcessorTotal,
              },
            ]
          : []),
        ...[
          ...new Set([
            ...(value?.processorCosts ?? []).map((costs) => costs.provider),
            ...(value?.previousProcessorCosts ?? []).map(
              (costs) => costs.provider,
            ),
          ]),
        ].map((id) => ({
          id,
          label: keyLabel(id),
          costs: value?.processorCosts?.find((costs) => costs.provider === id),
        })),
      ]
    : [];
  const settlement = processorTotal && (
    <Div className="min-w-0 overflow-hidden rounded-xl border bg-card">
      <Div className="border-b px-4 py-3">
        <H2 className="text-sm font-semibold">{t("widget.costs.title")}</H2>
        <P className="mt-1 text-xs text-muted-foreground">
          {t("widget.costs.subtitle")}
        </P>
      </Div>
      <Table scrollLabel={t("widget.costs.title")}>
        <TableHeader>
          <TableRow>
            <TableHead>{t("widget.costs.movement")}</TableHead>
            {settlementColumns.map(({ id, label }) => (
              <TableHead key={id} className="whitespace-nowrap text-right">
                {isInteractive && asProvider(id) && !provider ? (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setProvider(asProvider(id))}
                  >
                    {label}
                  </Button>
                ) : (
                  label
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {collectionLines.map((line) => (
            <TableRow
              key={line.amount}
              className={
                line.amount === "afterFeesUsd"
                  ? "border-t bg-muted/40 font-semibold"
                  : undefined
              }
            >
              <TableHead className="h-auto min-w-36 whitespace-normal py-2 text-foreground">
                {t(line.label)}
              </TableHead>
              {settlementColumns.map(({ id, costs }) => {
                const amount = costs?.[line.amount] ?? 0;
                const count =
                  "count" in line ? (costs?.[line.count] ?? 0) : undefined;
                const retained =
                  line.amount === "protectiveRefundsUsd"
                    ? (costs?.protectiveFeesUsd ?? 0)
                    : 0;
                return (
                  <TableCell
                    key={id}
                    className={cn(
                      "whitespace-nowrap py-2 text-right tabular-nums",
                      amount * line.direction < 0 && "text-destructive",
                    )}
                  >
                    {formatUsd(amount === 0 ? 0 : amount * line.direction)}
                    {count !== undefined && count > 0 && (
                      <Span className="block text-xs font-normal text-muted-foreground">
                        {t("widget.costs.eventCount", {
                          count: formatCount(count),
                        })}
                      </Span>
                    )}
                    {retained > 0 && (
                      <Span className="block text-xs font-normal text-muted-foreground">
                        {t("widget.costs.retainedFees", {
                          amount: formatUsd(retained),
                        })}
                      </Span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <P className="border-t px-4 py-3 text-xs text-muted-foreground">
        {t("widget.costs.footer")}
      </P>
    </Div>
  );

  const whyAndAttention =
    kpis && win && value ? (
      <Div
        className={cn(
          "grid min-w-0 gap-4",
          (mrrOpen || !isInteractive) &&
            "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]",
        )}
      >
        {(mrrOpen || !isInteractive) && (
          <Div className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4">
            <Div className="space-y-0.5">
              <H2 className="text-sm font-semibold">
                {t("widget.whyMrrTitle")}
              </H2>
              <Span className="block text-xs text-muted-foreground">
                {t("widget.whyMrrSubtitle")}
              </Span>
            </Div>
            {mrrBridge && (
              <>
                <Div className="divide-y rounded-lg border">
                  {mrrBridge.lines.map((line) => {
                    const { id, subscriptions, amountUsd } = line;
                    const count = subscriptions.length;
                    const loss =
                      id === "left" ||
                      id === "paymentFailed" ||
                      id === "protective" ||
                      id === "contraction";
                    const gained =
                      id === "new" ||
                      id === "reactivated" ||
                      id === "expansion";
                    const label = t(`widget.recurring.${id}`);
                    if (
                      !count &&
                      !["opening", "closing", "scheduled", "staying"].includes(
                        id,
                      )
                    ) {
                      return null;
                    }
                    const content = (
                      <>
                        <Span className="min-w-0 flex-1 text-left">
                          {`${label} · ${id === "new" || id === "reactivated" || id === "transferIn" ? "+" : loss && id !== "contraction" ? "-" : ""}${formatCount(count)}`}
                          {id === "scheduled" && mrrBridge.lastScheduledEnd && (
                            <Span className="block text-xs text-muted-foreground">
                              {t("widget.recurring.endsBy", {
                                date: formatDocDate(
                                  mrrBridge.lastScheduledEnd.slice(0, 10),
                                  locale,
                                ),
                              })}
                            </Span>
                          )}
                        </Span>
                        <Span className="shrink-0 tabular-nums">
                          {gained || loss
                            ? formatSignedUsd(loss ? -amountUsd : amountUsd)
                            : formatUsd(amountUsd)}
                        </Span>
                      </>
                    );
                    return isInteractive && count > 0 ? (
                      <Button
                        key={id}
                        variant="ghost"
                        className="h-auto min-h-10 w-full justify-between gap-2 whitespace-normal px-3 py-2"
                        aria-expanded={mrrDetail === id}
                        onClick={() =>
                          setMrrDetail(mrrDetail === id ? undefined : id)
                        }
                      >
                        {content}
                      </Button>
                    ) : (
                      <Div
                        key={id}
                        className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                      >
                        {content}
                      </Div>
                    );
                  })}
                </Div>
                <P className="text-xs text-muted-foreground">
                  {t("widget.recurring.basis")}
                </P>
                <Div className="space-y-2 border-t pt-3">
                  <H2 className="text-sm font-semibold">
                    {t("widget.cancellationsTitle")}
                  </H2>
                  {cancellationReasons.length ? (
                    cancellationReasons.map((item) => {
                      const id = `reason:${item.reason}`;
                      const summary = `${reasonLabel(item.reason)} · ${formatCount(item.count)} · ${formatUsd(item.lostMrrUsd)}`;
                      return isInteractive ? (
                        <Button
                          key={id}
                          variant="ghost"
                          className="h-auto w-full justify-start whitespace-normal text-left"
                          aria-expanded={mrrDetail === id}
                          onClick={() =>
                            setMrrDetail(mrrDetail === id ? undefined : id)
                          }
                        >
                          {summary}
                        </Button>
                      ) : (
                        <P key={id} className="text-sm">
                          {summary}
                        </P>
                      );
                    })
                  ) : (
                    <P className="text-xs text-muted-foreground">
                      {t("widget.cancellationsEmpty")}
                    </P>
                  )}
                </Div>
                {mrrDetail && rows.length > 0 && (
                  <Div className="space-y-2 border-t pt-3">
                    <H2 className="text-sm font-semibold">
                      {t("widget.recurring.details", {
                        count: formatCount(rows.length),
                      })}
                    </H2>
                    <Div className="max-h-72 overflow-auto">
                      {rows.map((entry, index) => (
                        <Div
                          key={`${entry.subscriptionId}:${entry.at}:${index}`}
                          className="flex flex-wrap items-baseline justify-between gap-x-3 border-b py-2 text-xs"
                        >
                          <Span>
                            {`${keyLabel(entry.plan)} · ${keyLabel(entry.provider)} · ${entry.subscriptionId.slice(0, 8)}`}
                          </Span>
                          <Span>
                            {`${formatDocDate(entry.at.slice(0, 10), locale)} · ${formatUsd(entry.amountUsd)}`}
                          </Span>
                        </Div>
                      ))}
                    </Div>
                  </Div>
                )}
                <Div className="space-y-2 border-t pt-3">
                  <H2 className="text-sm font-semibold">
                    {t("widget.extra.churnChart")}
                  </H2>
                  <P className="text-sm">
                    {t("widget.recurring.churnObserved", {
                      rate: percent(mrrBridge.churn.left, mrrBridge.churn.base),
                      count: formatCount(mrrBridge.churn.left),
                      base: formatCount(mrrBridge.churn.base),
                    })}
                  </P>
                  <P className="text-sm">
                    {t("widget.recurring.churnScheduled", {
                      rate: percent(
                        mrrBridge.churn.includingScheduled,
                        mrrBridge.churn.base,
                      ),
                      count: formatCount(mrrBridge.churn.includingScheduled),
                      base: formatCount(mrrBridge.churn.base),
                    })}
                  </P>
                  <P className="text-xs text-muted-foreground">
                    {t("widget.extra.churnNote")}
                  </P>
                  {mrrBridge.churn.base < MIN_CHURN_SAMPLE && (
                    <P className="text-xs text-muted-foreground">
                      {t("widget.recurring.smallSample")}
                    </P>
                  )}
                </Div>
                <Div className="space-y-2 border-t pt-3">
                  <H2 className="text-sm font-semibold">
                    {t("widget.recurring.cohorts")}
                  </H2>
                  {mrrBridge.cohorts.map(({ week, joined, retained }) => (
                    <Div
                      key={week}
                      className="flex flex-wrap justify-between gap-x-2 text-xs"
                    >
                      <Span>{formatDocDate(week, locale)}</Span>
                      <Span>
                        {retained === null
                          ? t("widget.recurring.cohortPending", {
                              base: formatCount(joined),
                            })
                          : t("widget.recurring.cohortRetained", {
                              count: formatCount(retained),
                              base: formatCount(joined),
                            })}
                        {joined < MIN_CHURN_SAMPLE &&
                          ` · ${t("widget.recurring.smallSample")}`}
                      </Span>
                    </Div>
                  ))}
                </Div>
                <Div className="space-y-2 border-t pt-3">
                  <H2 className="text-sm font-semibold">
                    {t("widget.recurring.renewals")}
                  </H2>
                  {mrrBridge.renewals.map(({ days, due, scheduled }) => (
                    <P key={days} className="text-xs">
                      {t("widget.recurring.renewalCounts", {
                        days: formatCount(days),
                        count: formatCount(due),
                        scheduled: formatCount(scheduled),
                      })}
                    </P>
                  ))}
                </Div>
              </>
            )}
          </Div>
        )}
        <DashboardSignalGrid
          title={t("widget.needsYouTitle")}
          subtitle={
            attentionItems.length > 0
              ? t("widget.needsYouSubtitle", {
                  count: formatCount(attentionItems.length),
                })
              : undefined
          }
          signals={attentionItems}
          emptyTitle={t("widget.needsYouEmptyTitle")}
          emptyDetail={t("widget.needsYouEmptyDetail")}
          columns="stack"
        />
      </Div>
    ) : undefined;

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
      pace={paceCard}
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
      measures={
        kpis &&
        win &&
        value && (
          <KpiGrid columns={6}>
            <KpiTile
              wrapLabel
              label={t("widget.kpi.grossRevenueUsd")}
              value={kpis.grossRevenueUsd.value}
              previous={kpis.grossRevenueUsd.previous}
              onClick={
                dashboard && isInteractive && !isLoading
                  ? () => openEvidence("gross")
                  : undefined
              }
              format="currency"
              currency={REPORT_CURRENCY}
              hint={t("widget.extra.grossHint", {
                subs: formatAnalyticsValue(subscriptionRevenue, {
                  format: "currency",
                  currency: REPORT_CURRENCY,
                  locale,
                }),
                packs: formatAnalyticsValue(packRevenue, {
                  format: "currency",
                  currency: REPORT_CURRENCY,
                  locale,
                }),
              })}
              locale={locale}
              sparkline={
                grossSeries ??
                value.revenueByKind.series.reduce<number[]>(
                  (sum, s) => s.values.map((v, i) => v + (sum[i] ?? 0)),
                  [],
                )
              }
            />
            <KpiTile
              wrapLabel
              label={t("widget.kpi.refundsUsd")}
              value={kpis.refundsUsd.value}
              previous={kpis.refundsUsd.previous}
              sparkline={refundsSeries}
              onClick={
                dashboard && isInteractive && !isLoading
                  ? () => openEvidence("refunds")
                  : undefined
              }
              format="currency"
              currency={REPORT_CURRENCY}
              invertDelta
              tone={kpis.refundsUsd.value > 0 ? "warning" : undefined}
              hint={t("widget.hint.refundsUsd")}
              locale={locale}
            />
            <KpiTile
              wrapLabel
              label={t("widget.costs.totalFees")}
              value={totalFees(processorTotal)}
              previous={
                previousProcessorTotal
                  ? totalFees(previousProcessorTotal)
                  : null
              }
              onClick={
                dashboard && isInteractive && !isLoading
                  ? () => openEvidence("fees")
                  : undefined
              }
              format="currency"
              currency={REPORT_CURRENCY}
              invertDelta
              tone={totalFees(processorTotal) > 0 ? "warning" : undefined}
              hint={t("widget.costs.disputeFeeAmount", {
                amount: formatUsd(processorTotal?.disputeFeesUsd ?? 0),
              })}
              locale={locale}
            />
            <KpiTile
              wrapLabel
              label={t("widget.costs.alertRefunds")}
              value={processorTotal?.alertRefundsUsd ?? 0}
              previous={previousProcessorTotal?.alertRefundsUsd ?? null}
              onClick={
                dashboard && isInteractive && !isLoading
                  ? () => openEvidence("alerts")
                  : undefined
              }
              format="currency"
              currency={REPORT_CURRENCY}
              invertDelta
              tone={
                (processorTotal?.alertRefundCount ?? 0) > 0
                  ? "warning"
                  : undefined
              }
              hint={t("widget.costs.eventCount", {
                count: formatCount(processorTotal?.alertRefundCount ?? 0),
              })}
              locale={locale}
            />
            <KpiTile
              wrapLabel
              label={t("widget.kpi.netRevenueUsd")}
              value={kpis.netRevenueUsd.value}
              sparkline={netSeries}
              previous={kpis.netRevenueUsd.previous}
              onClick={
                dashboard && isInteractive && !isLoading
                  ? () => openEvidence("net")
                  : undefined
              }
              format="currency"
              currency={REPORT_CURRENCY}
              hint={t("widget.extra.netHint")}
              locale={locale}
            />
            <KpiTile
              wrapLabel
              label={t("widget.kpi.mrrUsd")}
              value={kpis.mrrUsd.value}
              previous={kpis.mrrUsd.previous}
              onClick={
                isInteractive && !isLoading
                  ? () => setMrrOpen((open) => !open)
                  : undefined
              }
              format="currency"
              currency={REPORT_CURRENCY}
              hint={subHint(t("widget.extra.mrrHint"))}
              tone={subTone}
              locale={locale}
              sparkline={mrrSeries}
            />
          </KpiGrid>
        )
      }
      why={
        <Div className="flex min-w-0 flex-col gap-4">
          {mrrOpen && whyAndAttention}
          {settlement}
          {!mrrOpen && whyAndAttention}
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
                openProcessor({ transactionId: id });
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
          {value.checkoutConversion && (
            <Div
              className="flex flex-col gap-3 rounded-lg border bg-card p-4"
              data-testid="checkout-conversion"
            >
              <H2 className="text-sm font-semibold">
                {t("widget.checkoutConversion.title")}
              </H2>
              <P className="text-xs text-muted-foreground">
                {t("widget.checkoutConversion.hint", {
                  hours: formatCount(CHECKOUT_CONVERSION_HOURS),
                })}
              </P>
              <Div className="grid grid-cols-3 gap-2 text-xs">
                <Span className="font-medium">
                  {t("widget.checkoutConversion.device")}
                </Span>
                <Span className="font-medium">
                  {formatRevenueWindow(win.from, win.to, locale)}
                </Span>
                <Span className="font-medium">
                  {win.previousFrom && win.previousTo
                    ? formatRevenueWindow(
                        win.previousFrom,
                        win.previousTo,
                        locale,
                      )
                    : t("widget.checkoutConversion.noComparison")}
                </Span>
                {value.checkoutConversion.map(
                  ({ device, current, previous }) => (
                    <Div
                      key={device}
                      className="col-span-3 grid grid-cols-3 gap-2 border-t pt-2 tabular-nums"
                    >
                      <Span>
                        {t(`widget.checkoutConversion.devices.${device}`)}
                      </Span>
                      <Div className="flex flex-col">
                        <Span>{percent(current.paid, current.opened)}</Span>
                        <Span className="text-muted-foreground">
                          {t("widget.checkoutConversion.counts", {
                            paid: formatCount(current.paid),
                            opened: formatCount(current.opened),
                          })}
                        </Span>
                      </Div>
                      {previous && (
                        <Div className="flex flex-col">
                          <Span>{percent(previous.paid, previous.opened)}</Span>
                          <Span className="text-muted-foreground">
                            {t("widget.checkoutConversion.counts", {
                              paid: formatCount(previous.paid),
                              opened: formatCount(previous.opened),
                            })}
                          </Span>
                        </Div>
                      )}
                    </Div>
                  ),
                )}
              </Div>
            </Div>
          )}
          {collections &&
            grossSeries &&
            refundsSeries &&
            netSeries &&
            hasCollections && (
              <TimeSeriesChart
                title={t("widget.collectionsTrend")}
                subtitle={t("widget.collectionsTrendHint")}
                legendNote={
                  processorTotal
                    ? [
                        `${t("widget.costs.totalFees")} ${formatUsd(0 - totalFees(processorTotal))}`,
                        `${t("widget.costs.chargebacks")} ${formatUsd(0 - processorTotal.chargebacksUsd)}`,
                      ].join(" · ")
                    : undefined
                }
                buckets={collections.buckets}
                bucket={win.bucket}
                series={[
                  {
                    key: "gross",
                    label: t("widget.kpi.grossRevenueUsd"),
                    values: grossSeries,
                    total: kpis?.grossRevenueUsd.value,
                  },
                  {
                    key: "refunds",
                    label: t("widget.kpi.refundsUsd"),
                    values: refundsSeries.map((amount) => 0 - amount),
                    total: kpis ? 0 - kpis.refundsUsd.value : undefined,
                    color: "negative",
                  },
                  {
                    key: "net",
                    label: t("widget.kpi.netRevenueUsd"),
                    values: netSeries,
                    total: kpis?.netRevenueUsd.value,
                  },
                ]}
                variant="bar"
                format="currency"
                currency={REPORT_CURRENCY}
                locale={locale}
                activePeriod={chartPeriod("collections")}
                onBucketClick={
                  isInteractive
                    ? (start) => drillBucket("collections", start)
                    : undefined
                }
              />
            )}
          {isInteractive && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              aria-expanded={detailsOpen}
              onClick={() => setDetailsOpen((open) => !open)}
            >
              {t(detailsOpen ? "widget.hideMetrics" : "widget.showMetrics")}
            </Button>
          )}
          {(!isInteractive || detailsOpen) && (
            <KpiGrid columns={4}>
              <KpiTile
                label={t("widget.kpi.payingCustomers")}
                value={kpis.payingCustomers.value}
                previous={kpis.payingCustomers.previous}
                format="number"
                hint={t("widget.hint.payingCustomers")}
                locale={locale}
              />
              <KpiTile
                label={t("widget.kpi.activeSubscriptions")}
                value={kpis.activeSubscriptions.value}
                previous={kpis.activeSubscriptions.previous}
                format="number"
                hint={subHint(t("widget.hint.activeSubscriptions"))}
                tone={subTone}
                sparkline={activeSeries}
                locale={locale}
                onClick={
                  isInteractive
                    ? () =>
                        openSubscriptions(SubscriptionStatusAdminFilter.ACTIVE)
                    : undefined
                }
              />
              <KpiTile
                label={t("widget.kpi.newSubscriptions")}
                value={kpis.newSubscriptions.value}
                previous={kpis.newSubscriptions.previous}
                format="number"
                hint={subHint(t("widget.hint.newSubscriptions"))}
                tone={subTone}
                locale={locale}
                onClick={
                  isInteractive
                    ? () => setKind(RevenueKind.NEW_SUBSCRIPTION)
                    : undefined
                }
              />
              <KpiTile
                label={t("widget.kpi.churnedSubscriptions")}
                value={kpis.churnedSubscriptions.value}
                previous={kpis.churnedSubscriptions.previous}
                format="number"
                invertDelta
                tone={
                  subTone ??
                  (kpis.churnedSubscriptions.value > 0 ? "warning" : undefined)
                }
                hint={subHint(t("widget.extra.churnNote"))}
                locale={locale}
                onClick={
                  isInteractive
                    ? () =>
                        openSubscriptions(
                          SubscriptionStatusAdminFilter.CANCELED,
                        )
                    : undefined
                }
              />
              <KpiTile
                label={t("widget.kpi.renewals")}
                value={kpis.renewals.value}
                previous={kpis.renewals.previous}
                format="number"
                hint={t("widget.hint.renewals")}
                locale={locale}
                onClick={
                  isInteractive ? () => setKind(RevenueKind.RENEWAL) : undefined
                }
              />
              <KpiTile
                label={t("widget.kpi.packPurchases")}
                value={kpis.packPurchases.value}
                previous={kpis.packPurchases.previous}
                format="number"
                hint={t("widget.hint.packPurchases")}
                locale={locale}
                onClick={
                  isInteractive ? () => setKind(RevenueKind.PACK) : undefined
                }
              />
              <KpiTile
                label={t("widget.kpi.failedPayments")}
                wrapLabel
                value={kpis.failedPayments.value}
                previous={kpis.failedPayments.previous}
                format="number"
                invertDelta
                tone={kpis.failedPayments.value > 0 ? "warning" : undefined}
                hint={t("widget.hint.failedPayments")}
                locale={locale}
                onClick={
                  isInteractive
                    ? () => openProcessor({ status: PaymentStatus.FAILED })
                    : undefined
                }
              />
              <KpiTile
                label={t("widget.kpi.disputes")}
                value={kpis.disputes.value}
                previous={kpis.disputes.previous}
                format="number"
                invertDelta
                tone={kpis.disputes.value > 0 ? "negative" : undefined}
                hint={t("widget.hint.disputes")}
                locale={locale}
              />
            </KpiGrid>
          )}

          <Div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <TimeSeriesChart
              title={t("widget.chart.kind")}
              buckets={value.revenueByKind.buckets}
              bucket={win.bucket}
              series={value.revenueByKind.series.map((s, index) => ({
                key: s.key,
                label:
                  s.key === "pack"
                    ? t("widget.series.pack")
                    : s.key === "renewal"
                      ? t("widget.series.renewal")
                      : t("widget.extra.firstPayments"),
                values: s.values,
                color: index === 0 ? 4 : index === 1 ? 1 : 2,
              }))}
              variant="stacked-bar"
              format="currency"
              currency={REPORT_CURRENCY}
              locale={locale}
              emptyLabel={t("widget.empty")}
              activePeriod={chartPeriod("kind")}
              onBucketClick={
                isInteractive
                  ? (start) => drillBucket("kind", start)
                  : undefined
              }
            />
            <TimeSeriesChart
              title={t("widget.chart.processor")}
              buckets={value.revenueByProcessor.buckets}
              bucket={win.bucket}
              series={value.revenueByProcessor.series.map((s) => ({
                key: s.key,
                label: keyLabel(s.key),
                values: s.values,
              }))}
              variant="stacked-bar"
              format="currency"
              currency={REPORT_CURRENCY}
              locale={locale}
              emptyLabel={t("widget.empty")}
              activePeriod={chartPeriod("processor")}
              onBucketClick={
                isInteractive
                  ? (start) => drillBucket("processor", start)
                  : undefined
              }
            />
          </Div>

          <Div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <TimeSeriesChart
              title={t("widget.extra.mrrChart")}
              subtitle={t("widget.extra.mrrNote")}
              buckets={value.mrrTrend.buckets}
              bucket={win.bucket}
              series={[
                {
                  key: "mrrUsd",
                  label: t("widget.extra.seriesMrr"),
                  values: mrrSeries,
                  color: 1,
                  aggregate: "last",
                },
              ]}
              variant="area"
              format="currency"
              currency={REPORT_CURRENCY}
              locale={locale}
              height={200}
              emptyLabel={t("widget.empty")}
              activePeriod={chartPeriod("mrr")}
              onBucketClick={
                isInteractive ? (start) => drillBucket("mrr", start) : undefined
              }
            />
            <TimeSeriesChart
              title={t("widget.chart.flow")}
              buckets={value.subscriptionFlow.buckets}
              bucket={win.bucket}
              series={value.subscriptionFlow.series.map((s) => ({
                key: s.key,
                label:
                  s.key === "new"
                    ? t("widget.series.new")
                    : t("widget.series.churned"),
                values: s.values,
                color: s.key === "new" ? "positive" : "negative",
              }))}
              variant="bar"
              format="number"
              locale={locale}
              height={200}
              emptyLabel={t("widget.empty")}
              activePeriod={chartPeriod("flow")}
              onBucketClick={
                isInteractive
                  ? (start) => drillBucket("flow", start)
                  : undefined
              }
            />
          </Div>

          <Div className="min-w-0">
            {plottedChurn.length > 1 ? (
              <TimeSeriesChart
                title={t("widget.extra.churnChart")}
                subtitle={t("widget.extra.churnNote")}
                buckets={plottedChurn.map(({ bucket }) => bucket)}
                bucket={win.bucket}
                series={[
                  {
                    key: "churnRate",
                    label: t("widget.extra.churnChart"),
                    values: plottedChurn.map(({ rate }) => rate),
                    color: "negative",
                    aggregate: "last",
                  },
                ]}
                variant="line"
                format="percent"
                locale={locale}
                height={160}
                emptyLabel={t("widget.empty")}
                activePeriod={chartPeriod("churn")}
                onBucketClick={
                  isInteractive
                    ? (start) => drillBucket("churn", start)
                    : undefined
                }
              />
            ) : (
              <P className="text-sm text-muted-foreground">
                {t("widget.recurring.smallSample")}
              </P>
            )}
            {isInteractive && (
              <Button
                variant="ghost"
                size="sm"
                aria-expanded={churnSamplesOpen}
                onClick={() => setChurnSamplesOpen(!churnSamplesOpen)}
              >
                {t("widget.recurring.sampleSizes")}
              </Button>
            )}
            {(churnSamplesOpen || !isInteractive) && (
              <Div className="max-h-56 space-y-1 overflow-auto p-2 text-xs">
                {churnPoints.map(({ bucket, rate, sample }) => (
                  <Div key={bucket} className="flex justify-between gap-2">
                    <Span>{formatDocDate(bucket, locale)}</Span>
                    <Span>
                      {t("widget.recurring.sample", {
                        rate:
                          sample >= MIN_CHURN_SAMPLE
                            ? percent(rate, 1)
                            : t("widget.recurring.smallSample"),
                        base: formatCount(sample),
                      })}
                    </Span>
                  </Div>
                ))}
              </Div>
            )}
          </Div>

          <BreakdownTable
            title={t("widget.breakdown.byPlan")}
            subtitle={
              isInteractive ? t("widget.breakdown.drillHint") : undefined
            }
            dimensionLabel={t("widget.breakdown.plan")}
            columns={moneyColumns}
            rows={rowsFor(value.byPlan, (key) => {
              const pickedPlan = asPlan(key);
              if (pickedPlan) {
                setPlan(pickedPlan);
              } else if (key === "renewal") {
                setKind(RevenueKind.RENEWAL);
              } else if (key === "newSubscription") {
                setKind(RevenueKind.NEW_SUBSCRIPTION);
              } else {
                setKind(RevenueKind.PACK);
              }
            })}
            locale={locale}
            limit={8}
            emptyLabel={t("widget.empty")}
          />
          <Div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <BreakdownTable
              title={t("widget.breakdown.byProcessor")}
              subtitle={
                isInteractive ? t("widget.breakdown.drillHint") : undefined
              }
              dimensionLabel={t("widget.breakdown.processor")}
              columns={moneyColumns}
              rows={rowsFor(value.byProcessor, (key) =>
                setProvider(asProvider(key)),
              )}
              locale={locale}
              emptyLabel={t("widget.empty")}
            />
            <BreakdownTable
              title={t("widget.breakdown.byCurrency")}
              subtitle={
                isInteractive ? t("widget.breakdown.drillHint") : undefined
              }
              dimensionLabel={t("widget.breakdown.currency")}
              columns={[
                {
                  key: "revenueUsd",
                  label: t("widget.kpi.grossRevenueUsd"),
                  format: "currency",
                  currency: REPORT_CURRENCY,
                },
                {
                  key: "refundsUsd",
                  label: t("widget.column.refundsUsd"),
                  format: "currency",
                  currency: REPORT_CURRENCY,
                },
              ]}
              rows={rowsFor(
                value.byCurrency,
                (key) => setCurrency(CurrenciesArr.find((c) => c === key)),
                currencySublabel,
              )}
              locale={locale}
              emptyLabel={t("widget.empty")}
            />
          </Div>
          <BreakdownTable
            title={t("widget.breakdown.recent")}
            subtitle={
              isInteractive ? t("widget.breakdown.recentHint") : undefined
            }
            dimensionLabel={t("widget.breakdown.payment")}
            columns={[
              {
                key: "usd",
                label: t("widget.column.usd"),
                format: "currency",
                currency: REPORT_CURRENCY,
              },
            ]}
            rows={recentRows}
            showShare={false}
            actions={
              isInteractive ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openProcessor()}
                >
                  {t("widget.extra.openAll")}
                </Button>
              ) : undefined
            }
            locale={locale}
            limit={10}
            emptyLabel={t("widget.empty")}
          />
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
