import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { statusColumn, textColumn } from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";

import type { QuotaWindow } from "../../ai-stream/providers/native-agent/quota/schema";
import type { AiProvidersT } from "../i18n";
import type { UsageResponse } from "./definition";

type Records = Extract<SenseResult, { kind: "records" }>;

function windowText(
  value: QuotaWindow | null,
  title: string,
  locale: CountryLanguage,
  t: AiProvidersT,
): string {
  if (!value) {
    return t("usage.unavailable");
  }
  const used = Math.round(value.usedPercent);
  const reset = value.resetsAt
    ? formatTimestamp(value.resetsAt, locale)
    : t("usage.unavailable");
  return value.targetPercent === null
    ? t("usage.windowSummaryNoTarget", { title, used, reset })
    : t("usage.windowSummary", {
        title,
        used,
        target: `${Math.round(value.targetPercent)}%`,
        reset,
      });
}

export function quotaFigure(
  providers: UsageResponse["providers"],
  window: "weekly" | "fiveHour",
  locale: CountryLanguage,
  t: AiProvidersT,
): Records {
  const title = t(`usage.${window}`);
  const rows = providers.flatMap((provider): Records["rows"] => {
    const name = t(provider.provider);
    if (provider.accounts && provider.accounts.length > 1) {
      return provider.accounts.map((account) => ({
        key: `${provider.provider}:${account.id}`,
        cells: {
          provider: `${name} · ${account.email ?? (account.id === "main" ? t("accounts.main") : t("accounts.numbered", { number: account.id }))}`,
          quota: windowText(account[window], title, locale, t),
          ceiling: null,
          status: !account.signedIn
            ? t("accounts.signedOut")
            : account.next
              ? t("accounts.next")
              : t(`usage.reasons.${account.reason ?? "eligible"}`),
          evidence:
            [
              account.signedIn && account.stale ? t("accounts.unmeasured") : "",
              account.probeError
                ? t("usage.probeErrorSummary", {
                    error:
                      account.probeError.detail ?? account.probeError.reason,
                  })
                : "",
            ]
              .filter(Boolean)
              .join(" · ") || null,
        },
      }));
    }
    const ceiling =
      window === "weekly"
        ? provider.policy?.weeklyCeilingPercent
        : provider.policy?.fiveHourCeilingPercent;
    return [
      {
        key: provider.provider,
        cells: {
          provider: name,
          quota: windowText(provider[window], title, locale, t),
          ceiling:
            provider[window] && ceiling !== null && ceiling !== undefined
              ? t("usage.ceiling", { ceiling: Math.round(ceiling * 100) / 100 })
              : null,
          status: null,
          evidence: null,
        },
      },
    ];
  });
  const hasMultipleAccounts = providers.some(
    ({ accounts }) => (accounts?.length ?? 0) > 1,
  );
  return {
    kind: "records",
    columns: [
      textColumn("provider", t("key.provider")),
      textColumn("quota", title),
      textColumn("ceiling", t("usage.policy")),
      ...(hasMultipleAccounts
        ? [
            textColumn("status", t("usage.status")),
            textColumn("evidence", t("usage.probeError")),
          ]
        : []),
    ],
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
  };
}

export function policyFigure(
  providers: UsageResponse["providers"],
  locale: CountryLanguage,
  t: AiProvidersT,
): Records {
  return {
    kind: "records",
    columns: [
      textColumn("provider", t("key.provider")),
      textColumn("snapshot", t("usage.capturedAt")),
      statusColumn("status", t("usage.status")),
      textColumn("reserve", t("usage.reserve")),
      textColumn("override", t("usage.override")),
      textColumn("error", t("usage.probeError")),
    ],
    rows: providers.map(
      ({ provider, capturedAt, stale, probeError, policy }) => {
        const reason = policy?.reason;
        return {
          key: provider,
          cells: {
            provider: t(provider),
            snapshot: capturedAt
              ? [
                  t("usage.snapshot", { at: capturedAt }),
                  stale ? t("usage.stale") : "",
                ]
                  .filter(Boolean)
                  .join(" · ")
              : null,
            status: policy ? t(`usage.reasons.${reason ?? "eligible"}`) : null,
            reserve: policy
              ? t("usage.reserveSummary", {
                  percent: policy.effectiveReservePercent,
                })
              : null,
            override: policy?.override
              ? t("usage.overrideActive", {
                  mode: t(`usage.overrideModes.${policy.override.mode}`),
                  expiresAt: formatTimestamp(policy.override.expiresAt, locale),
                })
              : policy
                ? t("usage.overrideNone")
                : null,
            error: probeError
              ? t("usage.probeErrorSummary", {
                  error: `${probeError.reason}${probeError.commandCode === null ? "" : ` (${probeError.commandCode})`}${probeError.detail ? `: ${probeError.detail}` : ""}`,
                })
              : null,
          },
          tone:
            reason === "exhausted" || reason === "paused"
              ? "critical"
              : reason === "reserve" ||
                  reason === "pace" ||
                  reason === "source_weekly_budget"
                ? "warning"
                : reason === null
                  ? "good"
                  : "quiet",
        };
      },
    ),
    filteredTotal: providers.length,
    nextCursor: null,
  };
}
