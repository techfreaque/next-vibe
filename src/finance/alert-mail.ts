import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import { FinanceAlertType, FinanceSource, FinanceSourceDB } from "./enum";
import { scopedTranslation } from "./i18n";
import { type AlertCandidate, formatProviderSpendAlert } from "./logic";

/** Render a stored alert's structured facts without changing its reporting text or dedup state. */
export function composeFinanceAlertMail(
  candidate: AlertCandidate,
  locale: CountryLanguage,
): { subject: string; text: string } {
  const { t } = scopedTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const usd = new Intl.NumberFormat(intl, {
    style: "currency",
    currency: "USD",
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
  const source = FinanceSourceDB.find((key) => key === candidate.subject);
  const target = /^\d{4}-\d{2}-\d{2}$/.test(candidate.subject)
    ? date.format(new Date(candidate.subject))
    : source
      ? t(source)
      : candidate.subject === "payments"
        ? ""
        : candidate.subject;
  const subject = `[finance] ${t(candidate.severity).toLocaleUpperCase(intl)}: ${[title, target].filter(Boolean).join(" · ")}`;
  const fields: ReadonlyArray<[string, string, Intl.NumberFormat, number?]> = [
    ["balanceUsd", t("alertMail.balance"), usd],
    ["balanceCredits", t("alertMail.balance"), number],
    ["thresholdUsd", t("alertMail.threshold"), usd],
    ["thresholdCredits", t("alertMail.threshold"), number],
    ["elapsedHours", t("alertMail.elapsed"), number],
    ["runwayHours", t("alertMail.runway"), number],
    ["spendUsd", t("alertMail.spend"), usd],
    ["hourlySpendCapUsd", t("alertMail.cap"), usd],
    ["internalBilledUsd", t("alertMail.billed"), usd],
    ["upstreamCostUsd", t("alertMail.cost"), usd],
    ["grossRevenueUsd", t("alertMail.charged"), usd],
    ["customerRefundsUsd", t("alertMail.refunds"), usd],
    ["refundRatePct", t("alertMail.rate"), percent, 100],
    ["disputeCount", t("alertMail.disputes"), number],
    ["cancellationCount", t("alertMail.cancellations"), number],
    ["trailingAvg", t("alertMail.average"), number],
    ["checkoutsStarted", t("alertMail.count"), number],
  ];
  const observations = fields.flatMap(
    ([key, label, formatter, divisor = 1]) => {
      const value = candidate.metadata[key];
      return typeof value === "number"
        ? [`${label}: ${formatter.format(value / divisor)}`]
        : [];
    },
  );
  const {
    unassignedUsd,
    liveBalanceUnavailable,
    model,
    day,
    providerUsd,
    ledgerUsd,
    deltaUsd,
  } = candidate.metadata;
  const precise = new Intl.NumberFormat(intl, {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });
  const balanceAction =
    liveBalanceUnavailable === true
      ? t("ingest.runway.unverified")
      : typeof unassignedUsd === "number" && unassignedUsd > 0
        ? t("ingest.runway.assign", { amount: usd.format(unassignedUsd) })
        : t("ingest.runway.topUp");
  const openRouterGap =
    candidate.metadata.provider === FinanceSource.OPENROUTER &&
    typeof model === "string" &&
    typeof day === "string" &&
    typeof providerUsd === "number" &&
    typeof ledgerUsd === "number" &&
    typeof deltaUsd === "number"
      ? t("openRouterReconciliation.gap", {
          day: date.format(new Date(day)),
          model,
          provider: precise.format(providerUsd),
          ledger: precise.format(ledgerUsd),
          delta: precise.format(deltaUsd),
        })
      : "";
  const { spendDay, actualUsd, attemptUsd, driftPercent } = candidate.metadata;
  const preciseUsd = new Intl.NumberFormat(intl, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });
  const prepaidWalletGap =
    candidate.subject === FinanceSource.OPEN_UNCENSORED &&
    candidate.type === FinanceAlertType.BILLING_GAP &&
    typeof spendDay === "string" &&
    typeof actualUsd === "number" &&
    typeof attemptUsd === "number"
      ? t("openUncensoredReconciliation.window", {
          day: date.format(new Date(spendDay)),
          outcome:
            typeof driftPercent === "number"
              ? t("openUncensoredReconciliation.drift", {
                  actual: preciseUsd.format(actualUsd),
                  recorded: preciseUsd.format(attemptUsd),
                  drift: percent.format(driftPercent / 100),
                })
              : t("openUncensoredReconciliation.zeroSpend", {
                  recorded: preciseUsd.format(attemptUsd),
                }),
        })
      : "";
  const analysis = candidate.dedupKey.startsWith("stale-reading:")
    ? t("alertMail.unavailable")
    : candidate.dedupKey.includes(":credits-exhausted:")
      ? `${t("alertMail.exhausted")} ${t("alertMail.topUp")}`
      : candidate.type === FinanceAlertType.LOW_BALANCE
        ? balanceAction
        : (formatProviderSpendAlert(candidate.type, candidate.metadata, t, {
            money: usd,
            number,
            date,
          }) ??
          (openRouterGap || prepaidWalletGap));
  const text = [
    [title, target].filter(Boolean).join(" · "),
    analysis,
    ...observations,
    "",
    t("alertMail.review"),
    "",
    t("alertMail.evidence"),
    JSON.stringify(candidate.metadata, null, 2),
  ].join("\n");
  return { subject, text };
}
