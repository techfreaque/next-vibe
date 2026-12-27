import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailModelName } from "@/messenger/internal-mail-model-name";
import { PaymentProviderDB } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import { OVERDUE_WHOP_HOLD_ALERT_PREFIX } from "@/payment/risk/hold-review/sweep/constants";
import { buildOverdueHoldMail } from "@/payment/risk/hold-review/sweep/mail";

import { scopedTranslation as mailTranslation } from "./alert-mail/i18n";
import { FinanceAlertType, FinanceSourceDB } from "./enum";
import { scopedTranslation } from "./i18n";
import type { AlertCandidate } from "./logic";

/** Render a stored alert's structured facts without changing its reporting text or dedup state. */
export function composeFinanceAlertMail(
  candidate: AlertCandidate,
  locale: CountryLanguage,
): ReturnType<typeof renderInternalMail> & { subject: string } {
  if (candidate.dedupKey.startsWith(OVERDUE_WHOP_HOLD_ALERT_PREFIX)) {
    return buildOverdueHoldMail(
      candidate.metadata,
      locale,
      coreEnv.NEXT_PUBLIC_APP_URL,
    );
  }
  const { t } = scopedTranslation.scopedT(locale);
  const { t: mailT } = mailTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const usd = new Intl.NumberFormat(intl, {
    style: "currency",
    currency: "USD",
  });
  const preciseUsd = new Intl.NumberFormat(intl, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });
  const number = new Intl.NumberFormat(intl, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(intl, {
    style: "percent",
    maximumFractionDigits: 2,
  });
  const date = new Intl.DateTimeFormat(intl, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const title = t(candidate.type);
  const source = FinanceSourceDB.find(
    (key) => key === candidate.subject || key === candidate.metadata.provider,
  );
  const checkoutProvider =
    candidate.type === FinanceAlertType.CHECKOUT_STALL
      ? PaymentProviderDB.find((key) => key === candidate.subject)
      : undefined;
  const checkoutProviderName = checkoutProvider
    ? paymentTranslation.scopedT(locale).t(checkoutProvider)
    : "";
  const model = candidate.metadata.model;
  const modelName =
    typeof model === "string" ? getInternalMailModelName(model) : undefined;
  const spendDay = candidate.metadata.spendDay;
  const reconciliationDay =
    candidate.type === FinanceAlertType.BILLING_GAP &&
    typeof spendDay === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(spendDay)
      ? date.format(new Date(spendDay))
      : undefined;
  const target = /^\d{4}-\d{2}-\d{2}$/.test(candidate.subject)
    ? date.format(new Date(candidate.subject))
    : [source ? t(source) : checkoutProviderName, modelName, reconciliationDay]
        .filter(Boolean)
        .join(" · ");
  const fields: ReadonlyArray<[string, string, Intl.NumberFormat, number?]> = [
    ["netRevenueUsd", mailT("metric.charged"), usd],
    ["coverageMarginUsd", mailT("metric.margin"), usd],
    ["coverageMarginPct", mailT("metric.margin"), percent, 100],
    ["marginFloorPct", mailT("metric.threshold"), percent, 100],
    ["ledgerUsd", mailT("metric.ledger"), preciseUsd],
    ["providerUsd", mailT("metric.cost"), preciseUsd],
    ["actualUsd", mailT("metric.cost"), preciseUsd],
    ["attemptUsd", mailT("metric.ledger"), preciseUsd],
    ["deltaUsd", mailT("metric.unexplained"), preciseUsd],
    ["disputesUsd", mailT("metric.disputes"), usd],
    ["balanceUsd", mailT("metric.balance"), usd],
    ["balanceCredits", mailT("metric.balance"), number],
    ["thresholdUsd", mailT("metric.threshold"), usd],
    ["thresholdCredits", mailT("metric.threshold"), number],
    ["elapsedHours", mailT("metric.elapsed"), number],
    ["runwayHours", mailT("metric.runway"), number],
    ["spendUsd", mailT("metric.spend"), usd],
    ["hourlySpendCapUsd", mailT("metric.cap"), usd],
    ["internalBilledUsd", mailT("metric.billed"), usd],
    ["upstreamCostUsd", mailT("metric.cost"), usd],
    ["grossRevenueUsd", mailT("metric.charged"), usd],
    ["customerRefundsUsd", mailT("metric.refunds"), usd],
    ["refundRatePct", mailT("metric.rate"), percent, 100],
    ["disputeCount", mailT("metric.disputes"), number],
    ["cancellationCount", mailT("metric.cancellations"), number],
    ["trailingAvg", mailT("metric.average"), number],
    ["checkoutsStarted", mailT("metric.count"), number],
    ["buyersStarted", mailT("buyers"), number],
    ["checkoutsPaid", mailT("paid"), number],
    ["baselineConversion", mailT("metric.rate"), percent],
    ["bankDeclines", mailT("declined"), number],
    ["hoursSinceLastPaid", mailT("sincePaid"), number],
  ];
  const spendKeys = ["spendUsd", "hourlySpendCapUsd", "elapsedHours"];
  const marginKeys = [
    "coverageMarginPct",
    "coverageMarginUsd",
    "marginFloorPct",
    "internalBilledUsd",
    "upstreamCostUsd",
    "netRevenueUsd",
  ];
  const keys = {
    [FinanceAlertType.LOW_BALANCE]: [
      "balanceUsd",
      "balanceCredits",
      "thresholdUsd",
      "thresholdCredits",
      "runwayHours",
    ],
    [FinanceAlertType.SPEND_SPIKE]: spendKeys,
    [FinanceAlertType.BALANCE_DRAIN]: spendKeys,
    [FinanceAlertType.NEGATIVE_MARGIN]: marginKeys,
    [FinanceAlertType.THIN_MARGIN]: marginKeys,
    [FinanceAlertType.REFUND_SPIKE]: [
      "refundRatePct",
      "customerRefundsUsd",
      "grossRevenueUsd",
    ],
    [FinanceAlertType.DISPUTE_SPIKE]: ["disputeCount", "disputesUsd"],
    [FinanceAlertType.CANCELLATION_SPIKE]: ["cancellationCount", "trailingAvg"],
    [FinanceAlertType.BILLING_GAP]: [
      "upstreamCostUsd",
      "internalBilledUsd",
      "providerUsd",
      "ledgerUsd",
      "deltaUsd",
      "actualUsd",
      "attemptUsd",
    ],
    [FinanceAlertType.CHECKOUT_STALL]: [
      "checkoutsStarted",
      "buyersStarted",
      "checkoutsPaid",
      "bankDeclines",
      "baselineConversion",
      "hoursSinceLastPaid",
    ],
  }[candidate.type];
  const observations = keys.flatMap((key) => {
    const field = fields.find(([name]) => name === key);
    const value = candidate.metadata[key];
    if (!field || typeof value !== "number") {
      return [];
    }
    const [, label, formatter, divisor = 1] = field;
    return [{ label, value: formatter.format(value / divisor) }];
  });
  const { unassignedUsd, liveBalanceUnavailable } = candidate.metadata;
  const balanceAction =
    liveBalanceUnavailable === true
      ? t("ingest.runway.unverified")
      : typeof unassignedUsd === "number" && unassignedUsd > 0
        ? t("ingest.runway.assign", { amount: usd.format(unassignedUsd) })
        : t("ingest.runway.topUp");
  const providerName = source ? t(source) : "";
  const spendDescriptions =
    candidate.metadata.ledgerExplained === true
      ? t("spendAlert.explained", { provider: providerName })
      : candidate.metadata.providerReceiptsMatch === true
        ? t("spendAlert.receiptsExplained", { provider: providerName })
        : candidate.metadata.ledgerAboveProvider === true &&
            typeof candidate.metadata.spendUsd === "number"
          ? t("spendAlert.ledgerAboveProvider", {
              provider: providerName,
              spend: usd.format(candidate.metadata.spendUsd),
            })
          : candidate.metadata.ledgerUnderRecorded === true
            ? t("spendAlert.underRecorded", { provider: providerName })
            : t("spendAlert.unexplained", { provider: providerName });
  const describedSpend =
    providerName &&
    (candidate.type === FinanceAlertType.SPEND_SPIKE ||
      candidate.type === FinanceAlertType.BALANCE_DRAIN)
      ? spendDescriptions
      : "";
  const analysis = candidate.dedupKey.startsWith("stale-reading:")
    ? mailT("metric.unavailable")
    : candidate.dedupKey.includes(":credits-exhausted:")
      ? `${mailT("metric.exhausted")} ${mailT("metric.topUp")}`
      : describedSpend;
  const action = {
    [FinanceAlertType.LOW_BALANCE]: balanceAction,
    [FinanceAlertType.SPEND_SPIKE]: mailT("spend"),
    [FinanceAlertType.BALANCE_DRAIN]: mailT("spend"),
    [FinanceAlertType.NEGATIVE_MARGIN]: mailT("margins"),
    [FinanceAlertType.THIN_MARGIN]: mailT("margins"),
    [FinanceAlertType.REFUND_SPIKE]: mailT("refunds"),
    [FinanceAlertType.DISPUTE_SPIKE]: mailT("disputes"),
    [FinanceAlertType.CANCELLATION_SPIKE]: mailT("cancellations"),
    [FinanceAlertType.BILLING_GAP]: mailT("billing"),
    [FinanceAlertType.CHECKOUT_STALL]: mailT(
      candidate.metadata.rule === "started-none-paid-bank-declines"
        ? "checkoutDeclined"
        : "checkout",
    ),
  }[candidate.type];
  const primary = observations[0];
  const headline = [
    title,
    target,
    primary && `${primary.label} ${primary.value}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const factualSubject = `[finance] ${t(candidate.severity).toLocaleUpperCase(intl)}: ${headline}`;
  return {
    subject: factualSubject,
    ...renderInternalMail({
      locale,
      headline,
      figures: observations.slice(0, 5),
      action: {
        title: mailT("action"),
        text:
          analysis && analysis !== action ? `${analysis} ${action}` : action,
      },
      buttons: [
        {
          label: t("category"),
          href: `${coreEnv.NEXT_PUBLIC_APP_URL}/${locale}/ops/finance`,
        },
      ],
      details: observations.slice(5),
    }),
  };
}
