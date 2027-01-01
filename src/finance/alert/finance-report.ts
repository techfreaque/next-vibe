import "server-only";

import { TARGET_NET_MARGIN } from "next-vibe/agent/models/pricing/provider-margin";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";

import { alertFormats } from "@/messenger/alert-cases/format";
import {
  type AlertContext,
  type AlertFigure,
  type AlertReport,
  type AlertStep,
  defineAlert,
  toolCall,
} from "@/messenger/alert-cases/report";
import { getInternalMailModelName } from "@/messenger/internal-mail-model-name";
import revenueDefinition from "@/payment/analytics/revenue/definition";
import billDefinition from "@/payment/bill/list/definition";
import checkoutDefinition from "@/payment/checkout-health/definition";
import { BillListStatus, PaymentProviderDB } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import oversightDefinition from "@/payment/risk/oversight/definition";
import { OversightView } from "@/payment/risk/oversight/enum";
import subscriptionDefinition from "@/subscription/admin/list/definition";
import { SubscriptionFocus } from "@/subscription/admin/list/enum";

import absorbedDefinition from "../absorbed-costs/definition";
import { FinanceAlertType, FinanceSourceDB, IngestScope } from "../enum";
import ingestDefinition from "../ingest/definition";
import marginDefinition from "../margin-guard/definition";
import { providerLabel } from "../sources/providers";
import {
  type AlertItem,
  type FinanceAlertFacts,
  financeAlertFactsSchema,
} from "./facts";
import { type FinanceAlertT, scopedTranslation } from "./i18n";

type Case =
  | "margin"
  | "listPrice"
  | "dayMargin"
  | "billingGap"
  | "refunds"
  | "disputes"
  | "cancellations"
  | "supplier"
  | "checkout";

const CASES: Partial<Record<AlertItem["type"], Case>> = {
  [FinanceAlertType.BILLING_GAP]: "billingGap",
  [FinanceAlertType.REFUND_SPIKE]: "refunds",
  [FinanceAlertType.DISPUTE_SPIKE]: "disputes",
  [FinanceAlertType.CANCELLATION_SPIKE]: "cancellations",
  [FinanceAlertType.SUPPLIER_BANK_GAP]: "supplier",
  [FinanceAlertType.CHECKOUT_STALL]: "checkout",
};

/** What a case says beyond its fixed texts. */
interface CaseFacts {
  kind: Case;
  values: Record<string, string>;
  effects: AlertFigure[];
  /** Overrides the fixed cause of the case. */
  cause?: string;
  /** Overrides the fixed consequence of the case. */
  ifNothing?: string;
  proof: string[];
  tables?: AlertReport["tables"];
}

type Formats = ReturnType<typeof alertFormats>;

const metric = ({ metadata }: AlertItem, ...keys: string[]): number => {
  const value = keys
    .map((key) => metadata[key])
    .find((entry) => typeof entry === "number");
  return typeof value === "number" ? value : 0;
};

function marginFacts(
  facts: Extract<FinanceAlertFacts, { about: "margin" }>,
  t: FinanceAlertT,
  format: Formats,
): CaseFacts {
  const { usd, precise, percent, number, day } = format;
  const below = facts.below.toSorted((a, b) => b.missingUsd - a.missingUsd);
  const gaps = facts.gaps.toSorted(
    (a, b) => b.billedUsd - b.listedUsd - (a.billedUsd - a.listedUsd),
  );
  const [worst] = below;
  const [worstGap] = gaps;
  const missing = worst
    ? below.reduce((sum, finding) => sum + finding.missingUsd, 0)
    : gaps.reduce((sum, gap) => sum + gap.billedUsd - gap.listedUsd, 0);
  const rate = (value: number | null): string =>
    value === null ? t("nothingEarned") : percent.format(value);
  return {
    kind: worst ? "margin" : "listPrice",
    values: {
      day: day(facts.day),
      name: worst?.name ?? worstGap?.name ?? "",
      host: worstGap?.host ?? "",
      margin: worst ? rate(worst.netMargin) : "",
      target: percent.format(TARGET_NET_MARGIN),
      count: number.format(below.length || gaps.length),
      missing: usd.format(missing),
    },
    effects: [
      { label: t("figures.missing"), value: usd.format(missing) },
      ...(worst
        ? [
            {
              label: t("figures.margin", { name: worst.name }),
              value: rate(worst.netMargin),
              normal: percent.format(TARGET_NET_MARGIN),
            },
          ]
        : []),
    ],
    cause: worst && t(`marginCauses.${worst.cause}`),
    proof: [],
    tables: [
      ...(below.length
        ? [
            {
              title: t("tables.below"),
              columns: [
                "",
                t("tables.margin"),
                t("tables.cost"),
                t("tables.earned"),
                t("tables.why"),
              ],
              rows: below.map((finding) => [
                finding.name,
                rate(finding.netMargin),
                usd.format(finding.costUsd),
                usd.format(finding.earnedUsd),
                t(`marginCauses.${finding.cause}`),
              ]),
            },
          ]
        : []),
      ...(gaps.length
        ? [
            {
              title: t("tables.gaps"),
              columns: [
                "",
                t("tables.host"),
                t("tables.listed"),
                t("tables.billed"),
                t("tables.answers"),
              ],
              rows: gaps.map((gap) => [
                gap.name,
                gap.host,
                precise.format(gap.listedUsd),
                precise.format(gap.billedUsd),
                number.format(gap.answers),
              ]),
            },
          ]
        : []),
    ],
  };
}

function findingFacts(
  items: readonly AlertItem[],
  context: AlertContext,
  t: FinanceAlertT,
  format: Formats,
): CaseFacts | null {
  const { usd, precise, percent, number, day, time } = format;
  const item = items.toSorted((a, b) => b.subject.localeCompare(a.subject))[0];
  if (!item) {
    return null;
  }
  const { metadata, subject } = item;
  const text = (key: string): string => {
    const value = metadata[key];
    return typeof value === "string" ? value : "";
  };
  const kind = CASES[item.type] ?? "dayMargin";
  const stored = text("day") || text("spendDay");
  const values = { day: stored ? day(stored) : "" };
  switch (kind) {
    case "billingGap": {
      const rows = items
        .map((entry) => ({
          name:
            typeof entry.metadata.model === "string"
              ? (getInternalMailModelName(entry.metadata.model) ??
                entry.metadata.model)
              : t("allModels"),
          billed: metric(entry, "providerUsd", "actualUsd", "upstreamCostUsd"),
          booked: metric(entry, "ledgerUsd", "attemptUsd", "internalBilledUsd"),
          day: entry.metadata.day ?? entry.metadata.spendDay,
        }))
        .toSorted(
          (a, b) =>
            Math.abs(b.billed - b.booked) - Math.abs(a.billed - a.booked),
        );
      const billed = rows.reduce((sum, row) => sum + row.billed, 0);
      const booked = rows.reduce((sum, row) => sum + row.booked, 0);
      const source = FinanceSourceDB.find(
        (key) => key === metadata.provider || key === subject,
      );
      return {
        kind,
        values: {
          ...values,
          provider: source ? providerLabel(source) : t("allProviders"),
          amount: usd.format(Math.abs(billed - booked)),
          count: number.format(rows.length),
          name: rows[0].name,
        },
        cause: t(
          rows.every((row) => row.booked === 0)
            ? "cause.nothingBooked"
            : billed > booked
              ? "cause.bookedLess"
              : "cause.bookedMore",
        ),
        ifNothing:
          booked > billed ? t("ifNothing.bookedMore") : undefined,
        effects: [
          { label: t("figures.billed"), value: usd.format(billed) },
          { label: t("figures.booked"), value: usd.format(booked) },
        ],
        proof: [],
        tables: [
          {
            title: t("tables.perModel"),
            columns: [
              "",
              t("figures.billed"),
              t("figures.booked"),
              t("tables.difference"),
            ],
            rows: rows.map((row) => [
              row.name,
              precise.format(row.billed),
              precise.format(row.booked),
              precise.format(row.billed - row.booked),
            ]),
          },
        ],
      };
    }
    case "refunds":
      return {
        kind,
        values: {
          ...values,
          rate: percent.format(metric(item, "refundRatePct") / 100),
          amount: usd.format(metric(item, "customerRefundsUsd")),
          refunded: number.format(metric(item, "cohortRefundedCount")),
          paid: number.format(metric(item, "cohortPaidCount")),
        },
        effects: [
          {
            label: t("figures.refunded"),
            value: usd.format(metric(item, "customerRefundsUsd")),
          },
          {
            label: t("figures.sales"),
            value: usd.format(metric(item, "grossRevenueUsd")),
          },
          {
            label: t("figures.protective"),
            value: usd.format(metric(item, "protectiveRefundsUsd")),
          },
        ],
        proof: [],
      };
    case "disputes":
      return {
        kind,
        values: {
          ...values,
          count: number.format(metric(item, "disputeCount")),
          amount: usd.format(metric(item, "disputesUsd")),
        },
        effects: [
          {
            label: t("figures.disputes"),
            value: number.format(metric(item, "disputeCount")),
          },
          {
            label: t("figures.atRisk"),
            value: usd.format(metric(item, "disputesUsd")),
          },
        ],
        proof: [],
      };
    case "cancellations":
      return {
        kind,
        values: {
          ...values,
          count: number.format(metric(item, "cancellationCount")),
          normal: number.format(metric(item, "trailingAvg")),
        },
        effects: [
          {
            label: t("figures.ended"),
            value: number.format(metric(item, "cancellationCount")),
            normal: number.format(metric(item, "trailingAvg")),
          },
        ],
        proof: [],
      };
    case "supplier":
      return {
        kind,
        values: {
          supplier: subject,
          count: number.format(metric(item, "receiptCount")),
          since: text("oldest") ? day(text("oldest")) : "",
        },
        effects: [
          {
            label: t("figures.receipts"),
            value: number.format(metric(item, "receiptCount")),
          },
        ],
        proof: [],
      };
    case "checkout": {
      const source = PaymentProviderDB.find((key) => key === subject);
      const hours = metric(item, "hoursSinceLastPaid");
      const declines = metric(item, "bankDeclines");
      return {
        kind,
        values: {
          provider: source
            ? paymentTranslation.scopedT(context.locale).t(source)
            : subject,
          lasts: format.duration(hours),
          buyers: number.format(metric(item, "buyersStarted")),
          normal: percent.format(metric(item, "baselineConversion")),
          declines: number.format(declines),
        },
        cause: t(declines > 0 ? "cause.declined" : "cause.notReached", {
          declines: number.format(declines),
        }),
        effects: [
          {
            label: t("figures.buyers"),
            value: number.format(metric(item, "buyersStarted")),
          },
          {
            label: t("figures.paying"),
            value: percent.format(0),
            normal: percent.format(metric(item, "baselineConversion")),
          },
        ],
        proof: text("lastPaidAt")
          ? [
              t("proof.lastPaid", {
                time: time.format(new Date(text("lastPaidAt"))),
              }),
            ]
          : [],
      };
    }
    default: {
      const margin = metric(item, "coverageMarginUsd");
      return {
        kind: "dayMargin",
        values: {
          ...values,
          margin: percent.format(metric(item, "coverageMarginPct") / 100),
          amount: usd.format(margin),
        },
        effects: [
          {
            label: t("figures.cost"),
            value: usd.format(metric(item, "upstreamCostUsd")),
          },
          {
            label: t("figures.earned"),
            value: usd.format(metric(item, "coverageUsd", "internalBilledUsd")),
          },
        ],
        proof: [],
      };
    }
  }
}

function caseSteps(
  kind: Case,
  facts: FinanceAlertFacts,
  context: AlertContext,
  t: FinanceAlertT,
): AlertStep[] {
  const step = (
    key:
      | "margins"
      | "absorbed"
      | "reconcile"
      | "refunds"
      | "disputes"
      | "cancellations"
      | "supplier"
      | "checkout"
      | "attempts",
    { command, href }: ReturnType<typeof toolCall>,
  ): AlertStep => ({
    title: t(`steps.${key}.title`),
    effect: t(`steps.${key}.effect`),
    command,
    link: { label: t(`steps.${key}.link`), href },
  });
  const margins = step(
    "margins",
    toolCall(marginDefinition.POST, { dryRun: true }, context),
  );
  const absorbed = step(
    "absorbed",
    toolCall(absorbedDefinition.GET, { days: 7 }, context),
  );
  const [item] = facts.about === "findings" ? facts.items : [];
  switch (kind) {
    case "margin":
    case "listPrice":
      return [
        {
          title: t("steps.prices.title"),
          effect: t("steps.prices.effect"),
          // Prices live in the code, so this one runs where the code is.
          command: "vibe update-model-prices",
        },
        margins,
        absorbed,
      ];
    case "dayMargin":
      return [margins, absorbed];
    case "billingGap":
      return [
        step(
          "reconcile",
          toolCall(
            ingestDefinition.POST,
            { scope: IngestScope.ALL, dryRun: true, windowDays: 3 },
            context,
          ),
        ),
        absorbed,
      ];
    case "refunds":
      return [
        step(
          "refunds",
          toolCall(
            revenueDefinition.GET,
            {
              range: AnalyticsRange.LAST_7_DAYS,
              evidence: { metric: "refunds", page: 1 },
            },
            context,
          ),
        ),
      ];
    case "disputes":
      return [
        step(
          "disputes",
          toolCall(
            oversightDefinition.GET,
            { view: OversightView.DISPUTES },
            context,
          ),
        ),
      ];
    case "cancellations":
      return [
        step(
          "cancellations",
          toolCall(
            subscriptionDefinition.GET,
            {
              searchFilters: { focus: SubscriptionFocus.CANCELED_RECENTLY },
            },
            context,
          ),
        ),
      ];
    case "supplier": {
      const companyId = item?.metadata.companyId;
      return [
        step(
          "supplier",
          toolCall(
            billDefinition.GET,
            {
              companyId: typeof companyId === "string" ? companyId : undefined,
              search: item?.subject,
              status: BillListStatus.AWAITING_BANK,
            },
            context,
          ),
        ),
      ];
    }
    default:
      return [
        step(
          "attempts",
          toolCall(
            oversightDefinition.GET,
            { view: OversightView.PAYMENTS },
            context,
          ),
        ),
        step(
          "checkout",
          toolCall(checkoutDefinition.POST, { dryRun: true }, context),
        ),
      ];
  }
}

function compose(facts: FinanceAlertFacts, context: AlertContext): AlertReport {
  const { t } = scopedTranslation.scopedT(context.locale);
  const format = alertFormats(context.locale);
  const found =
    facts.about === "margin"
      ? marginFacts(facts, t, format)
      : findingFacts(facts.items, context, t, format);
  const solved = context.solvedAt !== null;
  const kind = found?.kind ?? "dayMargin";
  const values = found?.values ?? {};
  const subject = t(`cases.${kind}.subject`, values);
  return {
    subject: solved ? t("over.named", { subject }) : subject,
    summary: t(solved ? "over.summary" : `cases.${kind}.summary`, values),
    effects: found?.effects ?? [],
    cause: {
      text: found?.cause ?? t(`cases.${kind}.cause`, values),
      proof: found?.proof ?? [],
    },
    steps: solved ? [] : caseSteps(kind, facts, context, t),
    ifNothing: solved
      ? ""
      : (found?.ifNothing ?? t(`cases.${kind}.ifNothing`, values)),
    details: [],
    tables: found?.tables,
  };
}

const HOURLY = 3 * 60;
/** Checked once a day, so the next word comes a day later. */
const DAILY = 26 * 60;

export const financeAlert = defineAlert({
  schema: financeAlertFactsSchema,
  tag: "finance",
  compose,
  /** One refund is a customer, not a spike: on a quiet day it is half the sales. */
  appOnly: (facts) =>
    facts.about === "findings" &&
    facts.items.every(
      (item) =>
        item.type === FinanceAlertType.REFUND_SPIKE &&
        metric(item, "cohortRefundedCount", "customerRefundCount") === 1,
    ),
  quietMinutes: (facts) => {
    const type = facts.about === "findings" ? facts.items[0]?.type : undefined;
    return type === FinanceAlertType.SUPPLIER_BANK_GAP ||
      type === FinanceAlertType.CHECKOUT_STALL
      ? HOURLY
      : DAILY;
  },
});
