import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";

import { renderInternalMail } from "@/messenger/internal-mail";
import { scopedTranslation as productTranslation } from "@/products/i18n";
import { getSubscriptionTiers } from "@/products/repository-client";

import { scopedTranslation as dossierTranslation } from "../../attempt-dossier/i18n";
import type { attemptReportMail } from "../../attempt-dossier/report";
import { PaymentRiskSignalCode } from "../../enum";
import { scopedTranslation as riskTranslation } from "../../i18n";
import { PAYMENT_RISK_SCORE_MAX } from "../../rules";
import { HoldOutcome, HoldOutcomeDB, HoldReasonDB } from "../enum";
import { scopedTranslation as holdTranslation } from "../i18n";
import { scopedTranslation } from "./i18n";

export function buildOverdueHoldMail(
  metadata: Readonly<Record<string, string | number | boolean | null>>,
  locale: CountryLanguage,
  appUrl?: string,
  report?: ReturnType<typeof attemptReportMail> | null,
): ReturnType<typeof renderInternalMail> & { subject: string } {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: holdT } = holdTranslation.scopedT(locale);
  const { t: riskT } = riskTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const number = new Intl.NumberFormat(intl);
  const userId =
    typeof metadata.holdUserId === "string" ? metadata.holdUserId : "";
  const outcome = HoldOutcomeDB.find((value) => value === metadata.holdOutcome);
  const reason = HoldReasonDB.find((value) => value === metadata.holdReason);
  const failed = !outcome;
  const needsReview =
    failed || outcome === HoldOutcome.HELD || outcome === HoldOutcome.PENDING;
  const state = outcome ? holdT(outcome) : t("mail.failed");
  const amount =
    typeof metadata.holdAmountMinor === "number" &&
    typeof metadata.holdCurrency === "string" &&
    /^[A-Z]{3}$/.test(metadata.holdCurrency)
      ? new Intl.NumberFormat(intl, {
          style: "currency",
          currency: metadata.holdCurrency,
        }).format(metadata.holdAmountMinor / 100)
      : "";
  const headline = amount
    ? t("mail.amountState", { amount, state })
    : t("mail.state", { state });
  const plan = getSubscriptionTiers(locale).find(
    (tier) =>
      tier.planId === metadata.holdPlanId ||
      tier.productId === metadata.holdProductId,
  );
  const ageMinutes =
    typeof metadata.holdAgeMs === "number"
      ? Math.floor(metadata.holdAgeMs / 60_000)
      : null;
  const duration = (value: number, unit: "hour" | "minute"): string =>
    new Intl.NumberFormat(intl, {
      style: "unit",
      unit,
      unitDisplay: "short",
    }).format(value);
  const age =
    ageMinutes === null
      ? ""
      : [
          ageMinutes >= 60 ? duration(Math.floor(ageMinutes / 60), "hour") : "",
          ageMinutes % 60 > 0 ? duration(ageMinutes % 60, "minute") : "",
        ]
          .filter(Boolean)
          .join(" ");
  const signals = [
    metadata.holdSignal1,
    metadata.holdSignal2,
    metadata.holdSignal3,
  ].flatMap((signal) => {
    const key = Object.values(PaymentRiskSignalCode).find(
      (code) => code === signal,
    );
    return key ? [riskT(key)] : [];
  });
  const overview = [reason ? holdT(reason) : "", ...signals].filter(Boolean);
  return {
    subject: `[finance] ${headline}`,
    ...renderInternalMail({
      locale,
      headline,
      tables: report?.tables,
      figures: [
        ...(report?.figures ?? []),
        { label: t("mail.age"), value: age },
        {
          label: t("mail.risk"),
          value:
            typeof metadata.holdRiskScore === "number"
              ? `${number.format(metadata.holdRiskScore)} / ${number.format(PAYMENT_RISK_SCORE_MAX)}`
              : "",
        },
        { label: t("mail.account"), value: userId.slice(0, 8) },
        {
          label: t("mail.plan"),
          value: plan ? productTranslation.scopedT(locale).t(plan.name) : "",
        },
      ],
      sections: [{ title: t("mail.why"), paragraphs: overview }],
      buttons:
        appUrl && userId
          ? [
              {
                label: dossierTranslation.scopedT(locale).t("title"),
                href: adminToolUrl(appUrl, locale, "payment-attempt-dossier", {
                  userId,
                }),
              },
            ]
          : [],
      action: {
        title: t(needsReview ? "mail.needs" : "mail.done"),
        text: t(
          needsReview
            ? "mail.review"
            : outcome === HoldOutcome.VOIDED
              ? "mail.voidNext"
              : "mail.handled",
        ),
      },
    }),
  };
}
