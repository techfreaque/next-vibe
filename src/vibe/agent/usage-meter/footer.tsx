"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation as policyTranslation } from "../usage-policy/i18n";
import { isSubscriptionPolicySource } from "../usage-policy/pacing";
import type { UsageMeterMetadata, UsageSource } from "./schema";
import { scopedTranslation } from "./summary/i18n";

export interface FooterSource {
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

export interface OwnerUsageSummary {
  /** One short phrase for the message metadata row, e.g. "cost $0.05". */
  compact: string;
  /** Full receipt per source: source, cost, value, local charge, quota. */
  rows: Array<{ key: string; details: string[] }>;
}

/**
 * The owner's metered receipt for a turn, worded once for every surface.
 * The compact phrase sits in the metadata row next to tokens and timing;
 * the rows are the detail behind it.
 */
export function formatOwnerUsage(
  sources: readonly FooterSource[],
  locale: CountryLanguage,
): OwnerUsageSummary | null {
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
  const compactCurrency = new Intl.NumberFormat(local, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
  const percent = new Intl.NumberFormat(local, {
    style: "percent",
    maximumFractionDigits: 3,
  });
  const amount = (
    format: Intl.NumberFormat,
    known: boolean,
    estimated: boolean,
    usd: number,
  ): string =>
    known ? `${estimated ? "≈" : ""}${format.format(usd)}` : t("unavailable");

  const rows = sources.map((row) => {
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
        amount: amount(currency, row.cashKnown, row.cashEstimated, row.cashUsd),
      }),
      t("footerValue", {
        amount: amount(
          currency,
          row.valueKnown,
          row.valueEstimated,
          row.valueUsd,
        ),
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
    return { key: `${source.kind}:${id}`, details };
  });

  const cashKnown = sources.every((row) => row.cashKnown);
  const compact = t("footerCost", {
    amount: amount(
      compactCurrency,
      cashKnown,
      sources.some((row) => row.cashEstimated),
      sources.reduce((sum, row) => sum + row.cashUsd, 0),
    ),
  });
  return { compact, rows };
}

/**
 * The receipt as a standalone block, for read-only demos that render a reply
 * without its action row. Inset like the message text so both start on the
 * same line.
 */
export function OwnerUsageFooter({
  messages,
  locale,
  className,
}: {
  messages: Parameters<typeof usageFooterSources>[0];
  locale: CountryLanguage;
  className?: string;
}): JSX.Element | null {
  const summary = formatOwnerUsage(usageFooterSources(messages), locale);
  if (!summary) {
    return null;
  }
  return (
    <Div
      className={cn(
        "flex flex-col gap-1 text-xs text-muted-foreground",
        className,
      )}
    >
      {summary.rows.map((row) => (
        <Span key={row.key}>{row.details.join(" · ")}</Span>
      ))}
    </Div>
  );
}

/**
 * The receipt inside the message metadata row: the compact cost inline, the
 * full receipt on hover or tap.
 */
export function OwnerUsageStat({
  summary,
}: {
  summary: OwnerUsageSummary;
}): JSX.Element {
  return (
    <Popover hint>
      <PopoverTrigger asChild>
        <Span className="text-muted-foreground/70 cursor-pointer hover:text-muted-foreground transition-colors">
          {summary.compact}
        </Span>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={6}
        className="w-auto min-w-40 max-w-80 p-0 text-xs"
      >
        <Div className="flex flex-col gap-2 p-3">
          {summary.rows.map((row) => (
            <Div key={row.key} className="flex flex-col gap-1">
              {row.details.map((detail, index) => (
                <Span
                  key={detail}
                  className={
                    index === 0 ? "font-medium" : "text-muted-foreground"
                  }
                >
                  {detail}
                </Span>
              ))}
            </Div>
          ))}
        </Div>
      </PopoverContent>
    </Popover>
  );
}
