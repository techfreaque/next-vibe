import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  dateColumn,
  moneyColumns,
  moneyUnit,
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseLink,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { ProductIds, productsRepository } from "@/products/repository-client";
import {
  CancellationReason,
  CancellationTrigger,
  SubscriptionPlan,
} from "@/subscription/enum";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";

import { PaymentProvider, PaymentStatus } from "../../enum";
import { CHECKOUT_CONVERSION_HOURS } from "../revenue/constants";
import type { RevenueReportResponseOutput } from "../revenue/definition";
import { RevenueKind } from "../revenue/enum";
import type { RevenueReportT } from "../revenue/i18n";
import type { GivenBackFee } from "../revenue/repository";
import {
  collectionCategoryLabels,
  collectionLines,
} from "../revenue/settlement-lines";

export const MIN_CHURN_SAMPLE = 20;
export const USD = moneyUnit("USD");
const RATIO = { kind: "ratio" } as const;

type Report = RevenueReportResponseOutput;
type Table = Extract<SenseResult, { kind: "records" }>;
type Status = Extract<SenseResult, { kind: "status" }>;

function table(
  columns: Table["columns"],
  rows: Table["rows"],
  extras: Pick<Table, "note" | "link"> = {},
): Table {
  return {
    kind: "records",
    columns,
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    ...extras,
  };
}

function feeSum(lines: GivenBackFee[]): number {
  return Math.round(lines.reduce((sum, { usd }) => sum + usd, 0) * 100) / 100;
}

export function givenBackFeesTable(
  fees: GivenBackFee[],
  t: RevenueReportT,
): Table {
  const kinds = [...new Set(fees.map(({ kind }) => kind ?? "notStored"))];
  const rows = Map.groupBy(fees, ({ month, cause }) => `${month} ${cause}`);
  return table(
    [
      textColumn("month", t("widget.costs.givenBack.month")),
      textColumn("cause", t("widget.costs.givenBack.cause")),
      numberColumn("payments", t("widget.column.payments")),
      numberColumn("kept", t("widget.costs.givenBack.keptFees"), USD),
      numberColumn("dispute", t("widget.costs.disputeFees"), USD),
      numberColumn("total", t("widget.costs.givenBack.total"), USD),
      ...kinds.map((kind) =>
        numberColumn(kind, t(`widget.costs.givenBack.kinds.${kind}`), USD),
      ),
    ],
    [...rows].map(([key, lines]) => ({
      key,
      cells: {
        month: lines[0]?.month ?? null,
        cause: lines[0] ? t(collectionCategoryLabels[lines[0].cause]) : null,
        payments: lines[0]?.payments ?? 0,
        kept: feeSum(lines.filter(({ dispute }) => !dispute)),
        dispute: feeSum(lines.filter(({ dispute }) => dispute)),
        total: feeSum(lines),
        ...Object.fromEntries(
          kinds.map((kind) => [
            kind,
            feeSum(lines.filter((line) => (line.kind ?? "notStored") === kind)),
          ]),
        ),
      },
    })),
    { note: t("widget.costs.givenBack.note") },
  );
}

export function revenueLabel(key: string | null, t: RevenueReportT): string {
  const provider = Object.values(PaymentProvider).find(
    (value) => value === key,
  );
  const plan = Object.values(SubscriptionPlan).find((value) => value === key);
  if (provider || plan) {
    return t(provider ?? plan ?? PaymentProvider.STRIPE);
  }
  switch (key) {
    case null:
      return t("analytics.chart.none");
    case "credit_pack":
      return t("widget.extra.kindPack");
    case "credit_pack_large":
      return t("widget.label.creditPackLarge");
    case "pack":
      return t("widget.extra.packUnknown");
    case "newSubscription":
      return t("widget.label.newSubscription");
    case "planChange":
      return t("widget.series.planChange");
    case "boughtAgain":
      return t("widget.series.boughtAgain");
    case "renewal":
      return t("widget.label.renewal");
    default:
      return key;
  }
}

export function revenueTables(
  report: Report,
  t: RevenueReportT,
  locale: CountryLanguage,
  wants: (name: string) => boolean,
  reportLink: (data: SenseLink["data"]) => SenseLink,
  payments: SenseLink,
): {
  byPlan?: Table;
  byProcessor?: Table;
  byCurrency?: Table;
  recentPayments?: Table;
  settlement?: Table;
  checkoutConversion?: Table;
} {
  const breakdown = (
    dimension: "byPlan" | "byProcessor" | "byCurrency",
  ): Table | undefined => {
    if (!wants(dimension)) {
      return undefined;
    }
    const byCurrency = dimension === "byCurrency";
    const columns = [
      textColumn(
        "label",
        t(
          dimension === "byPlan"
            ? "widget.breakdown.plan"
            : byCurrency
              ? "widget.breakdown.currency"
              : "widget.breakdown.processor",
        ),
      ),
      numberColumn("revenueUsd", t("widget.kpi.grossRevenueUsd"), USD),
      numberColumn("refundsUsd", t("widget.column.refundsUsd"), USD),
      ...(byCurrency
        ? [
            ...moneyColumns("amount", t("widget.originalAmount")),
            textColumn("usdRate", t("widget.blendedRate")),
          ]
        : [
            numberColumn("payments", t("widget.extra.paid")),
            numberColumn("customers", t("widget.column.customers")),
            numberColumn("failed", t("widget.column.failed")),
          ]),
    ];
    return table(
      columns,
      report[dimension].map(({ key, metrics }) => {
        const plan = Object.values(SubscriptionPlan).find(
          (value) => value === key,
        );
        const kind =
          key === "renewal"
            ? RevenueKind.RENEWAL
            : key === "newSubscription"
              ? RevenueKind.NEW_SUBSCRIPTION
              : key === "planChange"
                ? RevenueKind.PLAN_CHANGE
                : key === "boughtAgain"
                  ? RevenueKind.BOUGHT_AGAIN
                  : RevenueKind.PACK;
        return {
          key: key ?? "none",
          cells: {
            ...metrics,
            label:
              key === "credit_pack"
                ? t("widget.label.creditPack", {
                    credits: new Intl.NumberFormat(
                      stableIntlLocale(locale),
                    ).format(
                      productsRepository.getProduct(
                        ProductIds.CREDIT_PACK,
                        locale,
                        "one_time",
                      ).credits,
                    ),
                  })
                : revenueLabel(key, t),
            currency: key,
            usdRate:
              report.fxRates
                .find(({ currency }) => currency === key)
                ?.usdRate.toFixed(4) ?? null,
          },
          link: key
            ? reportLink(
                dimension === "byPlan"
                  ? plan
                    ? { plan }
                    : { kind }
                  : byCurrency
                    ? { currency: key }
                    : { provider: key },
              )
            : undefined,
        };
      }),
      { note: t("widget.breakdown.drillHint") },
    );
  };

  const processors = [
    ...new Set([
      ...(report.processorCosts ?? []).map(({ provider }) => provider),
      ...(report.previousProcessorCosts ?? []).map(({ provider }) => provider),
    ]),
  ];
  const settlementColumns = [
    {
      id: "current",
      label: t("widget.costs.currentPeriod"),
      costs: report.processorTotal,
    },
    ...(report.previousProcessorTotal
      ? [
          {
            id: "prior",
            label: t("widget.costs.priorPeriod"),
            costs: report.previousProcessorTotal,
          },
        ]
      : []),
    ...processors.map((provider, i) => ({
      id: `provider${i}`,
      label: revenueLabel(provider, t),
      costs: report.processorCosts?.find((row) => row.provider === provider),
    })),
  ];
  const settlement =
    wants("settlement") && report.processorTotal
      ? table(
          [
            textColumn("movement", t("widget.costs.movement")),
            ...settlementColumns.flatMap(({ id, label }) => [
              numberColumn(id, label, USD),
              numberColumn(
                `${id}Count`,
                `${label} · ${t("widget.column.payments")}`,
              ),
            ]),
          ],
          collectionLines.flatMap((line) => [
            {
              key: line.amount,
              actions:
                line.amount === "grossUsd" && !report.appliedFilters.provider
                  ? processors.map((provider) => ({
                      ...reportLink({ provider }),
                      label: revenueLabel(provider, t),
                    }))
                  : undefined,
              cells: {
                movement: t(line.label),
                ...Object.fromEntries(
                  settlementColumns.flatMap(({ id, costs }) => [
                    [id, line.direction * (costs?.[line.amount] ?? 0)],
                    [
                      `${id}Count`,
                      "count" in line ? (costs?.[line.count] ?? 0) : null,
                    ],
                  ]),
                ),
              },
            },
            ...(line.amount === "protectiveRefundsUsd" &&
            settlementColumns.some(({ costs }) => costs?.protectiveFeesUsd)
              ? [
                  {
                    key: "protectiveFeesUsd",
                    cells: {
                      movement: t("widget.retainedOriginalFees"),
                      ...Object.fromEntries(
                        settlementColumns.map(({ id, costs }) => [
                          id,
                          costs?.protectiveFeesUsd ?? 0,
                        ]),
                      ),
                    },
                  },
                ]
              : []),
          ]),
          { note: t("widget.costs.footer") },
        )
      : undefined;

  const checkoutConversion =
    wants("checkoutConversion") && report.checkoutConversion
      ? table(
          [
            textColumn("device", t("widget.checkoutConversion.device")),
            numberColumn("currentRate", t("widget.costs.currentPeriod"), RATIO),
            textColumn("currentCounts", t("widget.costs.currentPeriod")),
            numberColumn("previousRate", t("widget.costs.priorPeriod"), RATIO),
            textColumn("previousCounts", t("widget.costs.priorPeriod")),
          ],
          report.checkoutConversion.map(({ device, current, previous }) => ({
            key: device,
            cells: {
              device: t(`widget.checkoutConversion.devices.${device}`),
              currentRate: ratio(current.paid, current.opened),
              currentCounts: t("widget.checkoutConversion.counts", {
                paid: String(current.paid),
                opened: String(current.opened),
              }),
              previousRate: previous
                ? ratio(previous.paid, previous.opened)
                : null,
              previousCounts: previous
                ? t("widget.checkoutConversion.counts", {
                    paid: String(previous.paid),
                    opened: String(previous.opened),
                  })
                : null,
            },
          })),
          {
            note: t("widget.checkoutConversion.hint", {
              hours: String(CHECKOUT_CONVERSION_HOURS),
            }),
          },
        )
      : undefined;

  return {
    byPlan: breakdown("byPlan"),
    byCurrency: breakdown("byCurrency"),
    byProcessor: breakdown("byProcessor"),
    settlement,
    checkoutConversion,
    recentPayments: wants("recentPayments")
      ? table(
          [
            textColumn("customer", t("widget.breakdown.payment")),
            statusColumn("status", t("widget.breakdown.payment")),
            textColumn("kind", t("widget.filter.kind")),
            textColumn("plan", t("widget.filter.plan")),
            textColumn("provider", t("widget.filter.provider")),
            ...moneyColumns("amount", t("widget.originalAmount")),
            numberColumn("usd", t("widget.column.usd"), USD),
            dateColumn("posted", "UTC"),
          ],
          report.recentPayments.map((payment) => ({
            key: payment.id,
            cells: {
              customer:
                payment.email ??
                payment.userId ??
                t("widget.costs.deletedCustomer"),
              status: t(payment.status),
              kind: t(payment.kind),
              plan: payment.plan ? revenueLabel(payment.plan, t) : null,
              provider: t(payment.provider),
              amount: payment.amount,
              currency: payment.currency,
              usd:
                payment.status === PaymentStatus.SUCCEEDED ||
                payment.status === PaymentStatus.REFUNDED
                  ? payment.usd
                  : null,
              posted: new Date(payment.createdAt).toISOString(),
            },
            link: { tool: payments.tool, data: { transactionId: payment.id } },
          })),
          { link: payments, note: t("widget.breakdown.recentHint") },
        )
      : undefined,
  };
}

export function ratio(numerator: number, denominator: number): number | null {
  return denominator ? numerator / denominator : null;
}

export function lostMovement(
  report: Report,
): NonNullable<Report["mrrBridge"]>["lines"] {
  return (
    report.mrrBridge?.lines.filter(
      ({ id }) =>
        id === "left" || id === "paymentFailed" || id === "protective",
    ) ?? []
  );
}

export function recurringTables(
  report: Report,
  t: RevenueReportT,
  locale: CountryLanguage,
  wants: (name: string) => boolean,
  detail: (id: string) => SenseLink,
): {
  mrrBridge?: Table;
  cancellationReasons?: Table;
  retentionCohorts?: Extract<SenseResult, { kind: "cohort" }>;
  upcomingRenewals?: Table;
  churnSamples?: Table;
} {
  const bridge = report.mrrBridge;
  const churn = report.mrrTrend.series.find(({ key }) => key === "churnRate");
  const subT = subscriptionTranslation.scopedT(locale).t;
  const reasonLabel = (reason: string): string => {
    const key = [
      ...Object.values(CancellationReason),
      ...Object.values(CancellationTrigger),
    ].find((value) => value === reason);
    if (reason === CancellationTrigger.CUSTOMER_REQUEST) {
      return t("widget.recurring.customerNoReason");
    }
    if (key) {
      return subT(key);
    }
    if (reason === "refunded" || reason === "expired") {
      return t(`widget.recurring.${reason}`);
    }
    return t("widget.cancellationUnspecified");
  };
  return {
    mrrBridge:
      wants("mrrBridge") && bridge
        ? table(
            [
              textColumn("movement", t("widget.costs.movement")),
              numberColumn("count", t("widget.kpi.activeSubscriptions")),
              numberColumn("amount", t("widget.kpi.mrrUsd"), USD),
              textColumn("scheduled", t("widget.recurring.scheduled")),
            ],
            bridge.lines
              .filter(
                ({ id, subscriptions }) =>
                  subscriptions.length > 0 ||
                  ["opening", "closing", "scheduled"].includes(id),
              )
              .map(({ id, amountUsd, subscriptions }) => ({
                key: id,
                cells: {
                  movement: t(`widget.recurring.${id}`),
                  count: subscriptions.length,
                  amount: [
                    "left",
                    "paymentFailed",
                    "protective",
                    "contraction",
                  ].includes(id)
                    ? -amountUsd
                    : amountUsd,
                  scheduled:
                    id === "scheduled" && bridge.lastScheduledEnd
                      ? formatDocDate(
                          bridge.lastScheduledEnd.slice(0, 10),
                          locale,
                        )
                      : null,
                },
                link: subscriptions.length ? detail(id) : undefined,
              })),
            { note: t("widget.recurring.basis") },
          )
        : undefined,
    cancellationReasons:
      wants("cancellationReasons") && report.cancellationReasons
        ? table(
            [
              textColumn("reason", t("widget.cancellationsTitle")),
              numberColumn("count", t("widget.kpi.churnedSubscriptions")),
              numberColumn("amount", t("widget.kpi.mrrUsd"), USD),
            ],
            report.cancellationReasons.map(({ reason, count, lostMrrUsd }) => ({
              key: reason,
              cells: { reason: reasonLabel(reason), count, amount: lostMrrUsd },
              link: detail(`reason:${reason}`),
            })),
          )
        : undefined,
    retentionCohorts:
      wants("retentionCohorts") && bridge
        ? {
            kind: "cohort",
            unit: { kind: "count" },
            columns: [t("widget.retainedAfter30Days")],
            rows: bridge.cohorts.map(({ week, joined, retained }) => ({
              key: week,
              label: formatDocDate(week, locale),
              size: joined,
              values: [retained],
            })),
          }
        : undefined,
    upcomingRenewals:
      wants("upcomingRenewals") && bridge
        ? table(
            [textColumn("horizon", t("widget.recurring.renewals"))],
            bridge.renewals.map(({ days, due, scheduled }) => ({
              key: String(days),
              cells: {
                horizon: t("widget.recurring.renewalCounts", {
                  days: String(days),
                  count: String(due),
                  scheduled: String(scheduled),
                }),
              },
            })),
          )
        : undefined,
    churnSamples:
      wants("churnSamples") && bridge
        ? table(
            [
              dateColumn("date", "UTC"),
              numberColumn("people", t("widget.recurring.sampleSizes")),
              numberColumn("rate", t("widget.extra.churnChart"), RATIO),
              textColumn("coverage", t("widget.extra.churnChart")),
            ],
            report.mrrTrend.buckets.map((bucket, index) => {
              const people = bridge.churnSamples[index] ?? 0;
              return {
                key: bucket,
                cells: {
                  date: `${bucket}T00:00:00.000Z`,
                  people,
                  rate:
                    people >= MIN_CHURN_SAMPLE
                      ? (churn?.values[index] ?? null)
                      : null,
                  coverage:
                    people < MIN_CHURN_SAMPLE
                      ? t("widget.recurring.smallSample")
                      : null,
                },
              };
            }),
          )
        : undefined,
  };
}

export function revenueAttention(
  report: Report,
  t: RevenueReportT,
  locale: CountryLanguage,
  payments: SenseLink,
  failed: SenseLink,
  canceled: SenseLink,
): Status {
  const { kpis, graceSubscriptions, refundCohort } = report;
  const formatCount = (value: number): string =>
    new Intl.NumberFormat(stableIntlLocale(locale)).format(value);
  const items: Status["items"] = [];
  if (kpis.disputes.value > 0) {
    items.push({
      key: "disputes",
      state: "critical",
      label: t("widget.attentionDisputesTitle", {
        count: formatCount(kpis.disputes.value),
      }),
      detail: t("widget.attentionDisputesDetail"),
      link: payments,
    });
  }
  if (kpis.failedPayments.value > 0 || graceSubscriptions) {
    const count = formatCount(kpis.failedPayments.value);
    items.push({
      key: "failed",
      state: "warning",
      label: graceSubscriptions
        ? t("widget.attentionFailedWithGraceTitle", {
            count,
            grace: formatCount(graceSubscriptions),
          })
        : t("widget.attentionFailedTitle", { count }),
      detail: t("widget.attentionFailedDetail"),
      link: failed,
    });
  }
  if (refundCohort?.paid && refundCohort.refunded / refundCohort.paid >= 0.05) {
    items.push({
      key: "refunds",
      state: "warning",
      label: t("widget.recurring.refundCohort", {
        count: formatCount(refundCohort.refunded),
        base: formatCount(refundCohort.paid),
      }),
      detail: t("widget.recurring.refundCohortRate", {
        rate: new Intl.NumberFormat(stableIntlLocale(locale), {
          style: "percent",
          maximumFractionDigits: 2,
        }).format(refundCohort.refunded / refundCohort.paid),
      }),
    });
  }
  if (kpis.churnedSubscriptions.value > 0) {
    items.push({
      key: "churn",
      state: "unknown",
      label: t("widget.attentionChurnTitle", {
        count: formatCount(kpis.churnedSubscriptions.value),
      }),
      detail: t("widget.attentionChurnDetail"),
      link: canceled,
    });
  }
  return {
    kind: "status",
    items,
    note: items.length ? undefined : t("widget.needsYouEmptyDetail"),
  };
}
