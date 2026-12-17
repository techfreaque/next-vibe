"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { scopedTranslation as policyTranslation } from "../usage-policy/i18n";
import { isSubscriptionPolicySource } from "../usage-policy/pacing";
import type { UsageMeterMetadata, UsageSource } from "./schema";
import { scopedTranslation } from "./summary/i18n";

interface FooterSource {
  source: UsageSource;
  cashUsd: number;
  cashKnown: boolean;
  cashEstimated: boolean;
  valueUsd: number;
  valueKnown: boolean;
  valueEstimated: boolean;
  weeklyPercent: number | null;
  observations: number;
}

export function usageFooterSources(
  messages: ReadonlyArray<{
    metadata?: { usageMeter?: UsageMeterMetadata | null } | null;
  }>,
): FooterSource[] {
  const sources = new Map<string, FooterSource>();
  const seen = new Set<string>();
  for (const message of messages) {
    for (const entry of Object.values(message.metadata?.usageMeter ?? {})) {
      if (seen.has(entry.id)) {
        continue;
      }
      seen.add(entry.id);
      const source = entry.source;
      const key =
        source.kind === "remote-wallet" ? source.instanceId : source.provider;
      const sourceKey = `${source.kind}:${key}`;
      const row = sources.get(sourceKey) ?? {
        source,
        cashUsd: 0,
        cashKnown: true,
        cashEstimated: false,
        valueUsd: 0,
        valueKnown: true,
        valueEstimated: false,
        weeklyPercent: null,
        observations: 0,
      };
      const cost = entry.cashCost;
      switch (cost.basis) {
        case "unavailable":
          row.cashKnown = false;
          break;
        case "mixed":
          row.cashUsd += cost.reportedUsd + cost.estimatedUsd;
          row.cashEstimated = true;
          break;
        default:
          row.cashUsd += cost.usd;
          row.cashEstimated ||= cost.basis === "estimated";
      }
      if (entry.listValue.basis === "unavailable") {
        row.valueKnown = false;
      } else {
        row.valueUsd += entry.listValue.usd;
        row.valueEstimated ||= entry.listValue.basis === "estimated-usage";
      }
      const share = entry.evidence.quotaShare;
      // A receipt without a quota measurement (null) has nothing to report on
      // the week; "unavailable" is a measurement that failed and says so.
      if (source.kind === "subscription" && share !== null) {
        // Observations may cover overlapping account windows. Only one measurement is unambiguous here.
        row.observations++;
        row.weeklyPercent =
          row.observations === 1 && share.kind === "account-window-change"
            ? share.weeklyPercent
            : null;
      }
      sources.set(sourceKey, row);
    }
  }
  return [...sources.values()];
}

export function OwnerUsageFooter({
  messages,
  locale,
}: {
  messages: Parameters<typeof usageFooterSources>[0];
  locale: CountryLanguage;
}): JSX.Element | null {
  const sources = usageFooterSources(messages);
  if (!sources.length) {
    return null;
  }
  const { t } = scopedTranslation.scopedT(locale);
  const { t: policyT } = policyTranslation.scopedT(locale);
  const local = toIntlLocale(locale);
  const currency = new Intl.NumberFormat(local, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 6,
  });
  const percent = new Intl.NumberFormat(local, {
    style: "percent",
    maximumFractionDigits: 3,
  });
  const amount = (known: boolean, estimated: boolean, usd: number): string =>
    known ? `${estimated ? "≈" : ""}${currency.format(usd)}` : t("unavailable");

  return (
    <Div className="flex flex-col gap-1 text-xs text-muted-foreground">
      {sources.map((row) => {
        const { source } = row;
        const id =
          source.kind === "remote-wallet" ? source.instanceId : source.provider;
        let sourceName = id;
        if (source.kind === "subscription") {
          const provider = isSubscriptionPolicySource(id)
            ? policyT(`sources.${id}`)
            : id;
          sourceName = t("footerSubscription", { provider });
        } else if (source.kind === "api-key") {
          sourceName = t("footerApiKey", { provider: id });
        } else if (source.kind === "remote-wallet") {
          sourceName = t("footerRemoteWallet", { instance: id });
        }
        const details = [
          t("footerVia", { source: sourceName }),
          t("footerCost", {
            amount: amount(row.cashKnown, row.cashEstimated, row.cashUsd),
          }),
          t("footerValue", {
            amount: amount(row.valueKnown, row.valueEstimated, row.valueUsd),
          }),
          t("footerNoLocalCharge"),
        ];
        if (row.observations > 0) {
          details.push(
            row.weeklyPercent === null
              ? t("footerQuotaUnavailable")
              : t("footerObservedWeek", {
                  percent: percent.format(row.weeklyPercent / 100),
                }),
          );
        }
        return <Span key={`${source.kind}:${id}`}>{details.join(" · ")}</Span>;
      })}
    </Div>
  );
}
