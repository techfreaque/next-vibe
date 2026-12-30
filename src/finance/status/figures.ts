import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  context,
  moneyUnit,
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseResult,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";

import { formatFinanceAlertSource } from "../alert-display";
import { FINANCE_CONFIG } from "../config";
import { FINANCE_THRESHOLDS_SET_ALIAS } from "../constants";
import { FinanceSource, SourceRunStatus } from "../enum";
import { type FinanceT, scopedTranslation } from "../i18n";
import { dayKey, startOfUtcDay } from "../logic";
import type { FinanceStatusResponseOutput } from "./definition";

type Row = Extract<SenseResult, { kind: "records" }>["rows"][number];

function records(
  columns: Extract<SenseResult, { kind: "records" }>["columns"],
  rows: Row[],
  note?: string,
): Extract<SenseResult, { kind: "records" }> {
  return {
    kind: "records",
    columns,
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    note,
  };
}

function quotaClosedText(reason: string | null, t: FinanceT): string {
  switch (reason) {
    case "pace":
      return t("status.widget.quota.pace");
    case "exhausted":
    case "reserve":
      return t("status.widget.quota.exhausted");
    case "stale":
      return t("status.widget.quota.stale");
    case "no-reading":
      return t("status.widget.quota.noReading");
    default:
      return t("status.widget.quota.other");
  }
}

export function financeStatusFigures(
  data: FinanceStatusResponseOutput,
  locale: CountryLanguage,
  range: { from: Date; to: Date },
): Partial<FinanceStatusResponseOutput> {
  const { t } = scopedTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 1,
  });
  const usd = moneyUnit("USD");
  const ratio = { kind: "ratio" } as const;
  const money = (value: number): string => formatMoney(value, "USD", locale);
  const when = (iso: string | null): string =>
    iso
      ? new Date(iso).toLocaleString(stableIntlLocale(locale))
      : t("status.widget.never");
  const stale = (iso: string | null, cadence: number): boolean =>
    iso !== null && Date.parse(data.asOf) - Date.parse(iso) > 2 * cadence;
  const value = (
    amount: number | null,
    unit: SenseUnit,
    note?: string,
  ): Extract<SenseResult, { kind: "scalar" }> => ({
    kind: "scalar",
    current: { value: amount, state: amount === null ? "missing" : "ready" },
    baseline: null,
    unit,
    ...context({ range, note }),
  });
  const { week } = data;
  const financeBasis = t("status.widget.margin.basis", {
    free: money(week.freeListUsd),
  });
  const cashBasis = t("status.widget.margin.cash", {
    net: money(week.cashNetUsd),
    fees: money(week.processorFeesUsd),
  });
  const sources = data.sources.map((source) => {
    const revenue =
      source.source === FinanceSource.STRIPE ||
      source.source === FinanceSource.NOWPAYMENTS;
    const statement = source.snapshotAt
      ? t("status.widget.snapshot", { when: when(source.snapshotAt) })
      : null;
    const status = [
      source.status ? t(source.status) : t("status.widget.neverRun"),
      ...(stale(
        revenue ? source.lastOkAt : source.snapshotAt,
        revenue ? FINANCE_CONFIG.dayMs : FINANCE_CONFIG.hourMs,
      )
        ? [t("status.widget.stale")]
        : []),
      ...(revenue && source.fallback
        ? [t("status.widget.revenue.fallback")]
        : []),
    ].join(" · ");
    const balance =
      source.balanceUsd !== null
        ? money(source.balanceUsd)
        : source.balanceNative !== null
          ? `${number.format(source.balanceNative)} ${source.unit ?? ""}`.trim()
          : t("status.widget.noBalance");
    const amount =
      source.lastSpendNative === null
        ? null
        : `${number.format(source.lastSpendNative)} ${source.unit ?? ""}`.trim();
    const previousDay =
      source.source === FinanceSource.FREEDOM_GPT && source.snapshotAt
        ? dayKey(
            new Date(
              startOfUtcDay(new Date(source.snapshotAt)).getTime() -
                FINANCE_CONFIG.dayMs,
            ),
          )
        : null;
    const spending = [
      ...(source.lastSpendUsd === null
        ? []
        : [
            t(
              source.fallback
                ? "status.widget.providers.lastSpendEstimate"
                : "status.widget.providers.lastSpend",
              {
                amount: money(source.lastSpendUsd),
              },
            ),
          ]),
      ...(amount === null
        ? []
        : [
            previousDay
              ? t("status.widget.providers.previousDaySpend", {
                  amount,
                  day: formatDocDate(previousDay, locale),
                })
              : t("status.widget.providers.lastNativeSpend", { amount }),
          ]),
      ...(source.lastSpendUsd === null && amount === null
        ? [t("status.widget.providers.noSpend")]
        : []),
    ].join(" · ");
    const row: Row = {
      key: source.source,
      tone: source.status === SourceRunStatus.FAILED ? "critical" : "quiet",
      cells: {
        name: t(source.source),
        status,
        reading: revenue ? null : statement,
        balance: revenue ? null : balance,
        spend: revenue ? null : spending,
        synced: t("status.widget.lastSuccessful", {
          when: when(source.lastOkAt),
        }),
        reason: source.reason,
      },
    };
    return { row, revenue };
  });
  const sourceNames = [
    textColumn("name", t("status.response.sources")),
    statusColumn("status", t("status.response.asOf")),
  ];
  const sourceDetails = [
    textColumn("synced", t("status.response.lastSuccessfulIngestAt")),
    textColumn("reason", t("status.response.sources")),
  ];
  return {
    financeEarned: value(week.earnedUsd, usd, financeBasis),
    financeCost: value(week.providerCostUsd, usd),
    financeMargin: value(week.aiMarginUsd, usd),
    financeMarginRate: value(
      week.aiMarginPct === null ? null : week.aiMarginPct / 100,
      ratio,
    ),
    financePaidRate: value(
      week.paidMarginPct === null ? null : week.paidMarginPct / 100,
      ratio,
    ),
    financeDaily: {
      ...records(
        [
          textColumn("day", t("status.response.days")),
          numberColumn("earned", t("status.widget.margin.earned"), usd),
          numberColumn("cost", t("status.widget.margin.cost"), usd),
          numberColumn("margin", t("status.widget.margin.margin"), usd),
          numberColumn("rate", t("status.widget.margin.pct"), ratio),
          numberColumn(
            "cash",
            t("status.widget.margin.cashDay", { net: "" }).trim(),
            usd,
          ),
        ],
        data.days.map((day) => ({
          key: day.day,
          cells: {
            day: formatDocDate(day.day, locale),
            earned: day.earnedUsd,
            cost: day.providerCostUsd,
            margin: day.aiMarginUsd,
            rate: day.aiMarginPct === null ? null : day.aiMarginPct / 100,
            cash: day.cashNetUsd,
          },
        })),
        data.days.length ? cashBasis : t("status.widget.margin.empty"),
      ),
      ...context({ range }),
    },
    financeIngest: records(
      [textColumn("event", t("status.response.asOf"))],
      [
        {
          key: "attempt",
          cells: {
            event: t("status.widget.lastIngest", {
              when: when(data.lastIngestAt),
            }),
          },
        },
        {
          key: "success",
          cells: {
            event: t("status.widget.lastSuccessful", {
              when: when(data.lastSuccessfulIngestAt),
            }),
          },
        },
      ],
    ),
    financeProviders: records(
      [
        ...sourceNames,
        textColumn("balance", t("status.widget.providers.title")),
        textColumn("spend", t("status.widget.margin.cost")),
        textColumn("reading", t("status.response.asOf")),
        ...sourceDetails,
      ],
      sources.filter(({ revenue }) => !revenue).map(({ row }) => row),
      sources.some(({ revenue }) => !revenue)
        ? undefined
        : t("status.widget.noSources"),
    ),
    financeRevenue: records(
      [...sourceNames, ...sourceDetails],
      sources.filter(({ revenue }) => revenue).map(({ row }) => row),
      sources.some(({ revenue }) => revenue)
        ? undefined
        : t("status.widget.noSources"),
    ),
    financeQuotas: data.quotaRoutes.length
      ? records(
          [
            textColumn("plan", t("status.response.quotaRoutes")),
            statusColumn("access", t("status.widget.quota.title")),
            textColumn("reading", t("status.response.asOf")),
          ],
          data.quotaRoutes.map((quota) => ({
            key: quota.provider,
            tone: quota.open ? "good" : "quiet",
            cells: {
              plan: t("status.widget.quota.usage", {
                provider: quota.provider,
                used:
                  quota.usedCredits === null
                    ? "?"
                    : number.format(quota.usedCredits),
                plan: number.format(quota.planCredits),
                pace:
                  quota.paceLimitCredits === null
                    ? "?"
                    : number.format(quota.paceLimitCredits),
                reserve: number.format(quota.reserveCredits),
              }),
              access: quota.open
                ? t("status.widget.quota.open")
                : quotaClosedText(quota.closedReason, t),
              reading: [
                ...(quota.burning ? [t("status.widget.quota.burn")] : []),
                t("status.widget.quota.resets", { when: when(quota.resetsAt) }),
                ...(quota.readAt
                  ? [t("status.widget.snapshot", { when: when(quota.readAt) })]
                  : []),
              ].join(" · "),
            },
          })),
        )
      : undefined,
    financeAlerts: records(
      [
        textColumn("message", t("status.widget.alerts.title")),
        statusColumn("type", t("status.response.alerts")),
        textColumn("date", t("status.response.asOf")),
        textColumn("delivery", t("status.response.sources")),
      ],
      data.alerts.map((alert) => ({
        key: alert.id,
        tone:
          alert.severity === "enums.severity.critical" ? "critical" : "quiet",
        cells: {
          message: formatFinanceAlertSource(alert.message, t),
          type: t(alert.type),
          date: when(alert.createdAt),
          delivery: alert.delivery,
        },
      })),
      data.alerts.length ? undefined : t("status.widget.alerts.empty"),
    ),
    financeThresholds: records(
      [
        textColumn("name", t("status.widget.thresholds.title")),
        textColumn("kind", t("status.response.thresholds")),
        numberColumn("value", t("thresholds.fields.value.label")),
      ],
      data.thresholds.map((threshold) => ({
        key: threshold.key,
        cells: {
          name: t(threshold.key),
          kind: [
            t(
              threshold.enabled
                ? "status.widget.thresholds.custom"
                : "status.widget.thresholds.default",
            ),
            ...(threshold.note ? [threshold.note] : []),
          ].join(" · "),
          value: threshold.value,
        },
        actions: [
          {
            tool: FINANCE_THRESHOLDS_SET_ALIAS,
            label: t("status.widget.thresholds.edit"),
            overlay: true,
            data: {
              key: threshold.key,
              value: threshold.value,
              enabled: true,
              ...(threshold.note ? { note: threshold.note } : {}),
            },
          },
        ],
      })),
      t("status.widget.thresholds.hint"),
    ),
  };
}
