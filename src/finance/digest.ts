/**
 * Finance digest for the daily ops email.
 *
 * Pure collection over a minimal query surface (no DB import, no server-only)
 * so the report composer and tests share it. Every number is read from the
 * finance_* tables or the credit tables. A source that has not reported yet is
 * labeled with the exact env key that unblocks it - never a fabricated figure.
 */

/* eslint-disable i18next/no-literal-string */

import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import { CreditTransactionType } from "@/credits/enum";
import { notSignupCarryoverRaw } from "@/credits/usage-filter";
import { CREDIT_VALUE_USD } from "@/products/constants";

import { FINANCE_CONFIG } from "./config";
import {
  FinanceSource,
  RevenueEventKind,
  RevenueSources,
  SourceRunStatus,
} from "./enum";

import { scopedTranslation } from "./i18n";

export type DigestRow = Record<string, string | number | null>;

export interface DigestQueryRunner {
  tableExists(table: string): Promise<boolean>;
  rows(query: string, since: Date): Promise<DigestRow[]>;
}

/** Env keys that switch a revenue source from the local fallback to its API. */
const FALLBACK_KEYS: Readonly<Record<string, string>> = {
  [FinanceSource.STRIPE]: "STRIPE_SECRET_KEY",
  [FinanceSource.NOWPAYMENTS]:
    "NOWPAYMENTS_API_KEY + NOWPAYMENTS_EMAIL + NOWPAYMENTS_PASSWORD",
};

/** Env key that unblocks each revenue source. */
const REVENUE_KEY: Readonly<Record<string, string>> = {
  [FinanceSource.STRIPE]: "STRIPE_SECRET_KEY",
  [FinanceSource.NOWPAYMENTS]: "NOWPAYMENTS_API_KEY",
};

const LABELS: Readonly<Record<string, string>> = {
  [FinanceSource.STRIPE]: "Stripe",
  [FinanceSource.NOWPAYMENTS]: "NOWPayments",
  [FinanceSource.WHOP]: "Whop",
  [FinanceSource.OPENROUTER]: "OpenRouter",
  [FinanceSource.NANO_GPT]: "NanoGPT",
  [FinanceSource.VENICE]: "Venice",
  [FinanceSource.UNCENSORED_AI]: "uncensored.ai",
  [FinanceSource.GAB]: "Gab AI",
  [FinanceSource.FREEDOM_GPT]: "FreedomGPT",
  [FinanceSource.MODELSLAB]: "ModelsLab",
  [FinanceSource.AIMLAPI]: "AI/ML API",
  [FinanceSource.EDEN_AI]: "Eden AI",
  [FinanceSource.MOJEEK]: "Mojeek",
  [FinanceSource.YEP]: "Yep",
  [FinanceSource.BRAVE]: "Brave Search",
  [FinanceSource.KAGI]: "Kagi",
  [FinanceSource.OPEN_UNCENSORED]: "OpenUncensored",
};

function num(row: DigestRow | undefined, key: string): number | null {
  const value = row?.[key];
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function text(row: DigestRow | undefined, key: string): string {
  const value = row?.[key];
  return value === null || value === undefined ? "" : String(value);
}

export function usd(value: number): string {
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function label(source: string): string {
  return LABELS[source] ?? source;
}

function monthStartIso(now: Date): string {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  ).toISOString();
}

/** Lines for the "Finance" section of the daily email. */
export async function collectFinanceDigestLines(
  run: DigestQueryRunner,
  now: Date,
  since: Date,
  locale: CountryLanguage = defaultLocale,
): Promise<string[]> {
  const { t } = scopedTranslation.scopedT(locale);
  const intlLocale = stableIntlLocale(locale);
  const currency = new Intl.NumberFormat(intlLocale, {
    currency: "USD",
    style: "currency",
  });
  const money = (value: number): string => currency.format(value);
  const whole = (value: number): string =>
    Math.round(value).toLocaleString(intlLocale);
  const fractional = (value: number): string =>
    value.toLocaleString(intlLocale, { maximumFractionDigits: 1 });
  const need = (source: string): string =>
    source === FinanceSource.WHOP
      ? t("dailyDigest.ledger")
      : (REVENUE_KEY[source] ?? source);
  const lines: string[] = [];
  const month = monthStartIso(now);

  // Revenue + upstream cost, month to date.
  const [mtd] = await run.rows(
    `SELECT coalesce(sum(net_revenue_usd), 0) AS net, coalesce(sum(upstream_cost_usd), 0) AS cost, coalesce(sum(processor_fees_usd), 0) AS fees FROM finance_daily_rollups WHERE day >= '${month}'`,
    since,
  );
  const sourceRows = await run.rows(
    `SELECT source, last_status, last_reason, last_ok_at, last_fallback FROM finance_source_status`,
    since,
  );
  const revenueBlocked = RevenueSources.filter((source) => {
    const row = sourceRows.find((r) => text(r, "source") === source);
    return text(row, "last_status") !== SourceRunStatus.OK;
  });
  const net = num(mtd, "net") ?? 0;
  const cost = num(mtd, "cost") ?? 0;
  const fees = num(mtd, "fees") ?? 0;
  if (revenueBlocked.length === RevenueSources.length) {
    lines.push(
      t("dailyDigest.unverified", {
        sources: revenueBlocked.map(need).join(" + "),
      }),
    );
  } else {
    lines.push(t("dailyDigest.net", { amount: money(net) }));
    for (const source of revenueBlocked) {
      lines.push(
        `  ${t("dailyDigest.awaiting", { provider: label(source), source: need(source) })}`,
      );
    }
    for (const row of sourceRows) {
      const source = text(row, "source");
      const fallback = text(row, "last_fallback");
      if (
        RevenueSources.some((s) => s === source) &&
        (fallback === "true" || fallback === "t")
      ) {
        lines.push(
          `  ${t("dailyDigest.fallback", { provider: label(source), key: FALLBACK_KEYS[source] ?? t("dailyDigest.credentials") })}`,
        );
      }
    }
  }
  lines.push(
    t(cost > 0 ? "dailyDigest.cost" : "dailyDigest.zeroCost", {
      amount: money(cost),
    }),
  );
  if (fees > 0) {
    lines.push(t("dailyDigest.fees", { amount: money(fees) }));
  }
  if (await run.tableExists("finance_revenue_events")) {
    const [refundsMtd] = await run.rows(
      `SELECT coalesce(sum(amount_usd) FILTER (WHERE kind = '${RevenueEventKind.REFUND}'), 0) AS customer, coalesce(sum(amount_usd) FILTER (WHERE kind = '${RevenueEventKind.PROTECTIVE_REFUND}'), 0) AS protective FROM finance_revenue_events WHERE occurred_at >= '${month}'`,
      since,
    );
    const customerRefunds = num(refundsMtd, "customer") ?? 0;
    const protectiveRefunds = num(refundsMtd, "protective") ?? 0;
    if (customerRefunds > 0 || protectiveRefunds > 0) {
      lines.push(
        t("dailyDigest.refunds", {
          customer: money(customerRefunds),
          protective: money(protectiveRefunds),
        }),
      );
    }
  }
  // Cash arrives in lumps (monthly / yearly plans, packs) while providers bill
  // per call, so cash in minus provider cost is not a margin. The AI margin
  // (credits consumed at their paid price minus provider cost) is in the
  // Finance graph.
  lines.push(t("dailyDigest.margin"));

  // Provider spend (last window) + latest balances.
  const [spend] = await run.rows(
    `SELECT sum(spend_usd) AS spent, count(spend_usd) AS readings FROM finance_provider_snapshots WHERE captured_at >= '{{since}}'`,
    since,
  );
  const spent = num(spend, "spent");
  lines.push(
    spent === null
      ? t("dailyDigest.missingSpend")
      : t("dailyDigest.spend", { amount: money(spent) }),
  );
  const balances = await run.rows(
    `SELECT DISTINCT ON (provider) provider, balance_usd, balance_native, unit, captured_at FROM finance_provider_snapshots ORDER BY provider, captured_at DESC`,
    since,
  );
  for (const row of balances) {
    const provider = text(row, "provider");
    const balanceUsd = num(row, "balance_usd");
    const native = num(row, "balance_native");
    const unit = text(row, "unit");
    if (balanceUsd !== null) {
      lines.push(
        `  ${t("dailyDigest.balance", { provider: label(provider), amount: money(balanceUsd) })}`,
      );
    } else if (provider === FinanceSource.GAB && native !== null) {
      lines.push(
        `  ${t("dailyDigest.flat", { provider: label(provider), amount: money(FINANCE_CONFIG.fixedMonthlyCostUsd.gab), credits: fractional(native) })}`,
      );
    } else if (unit === "calls" && native !== null) {
      lines.push(
        `  ${t("dailyDigest.calls", { provider: label(provider), count: whole(native) })}`,
      );
    } else if (native !== null) {
      lines.push(
        `  ${t("dailyDigest.native", { provider: label(provider), count: fractional(native), unit })}`,
      );
    }
  }
  for (const row of sourceRows) {
    const source = text(row, "source");
    const isProvider = !RevenueSources.some((s) => s === source);
    if (
      isProvider &&
      text(row, "last_status") !== SourceRunStatus.OK &&
      !balances.some((b) => text(b, "provider") === source)
    ) {
      lines.push(
        `  ${t("dailyDigest.noBalance", { provider: label(source), reason: text(row, "last_reason").slice(0, 80) || t("dailyDigest.neverRun") })}`,
      );
    }
  }

  // Free-tier cap utilization.
  if (await run.tableExists("public_free_tier_daily_cap")) {
    const [cap] = await run.rows(
      `SELECT spend_today, cap_amount FROM public_free_tier_daily_cap LIMIT 1`,
      since,
    );
    const used = num(cap, "spend_today");
    const limit = num(cap, "cap_amount");
    if (used !== null && limit !== null && limit > 0) {
      lines.push(
        t("dailyDigest.cap", {
          used: whole(used),
          limit: whole(limit),
          percent: (used / limit).toLocaleString(intlLocale, {
            style: "percent",
          }),
        }),
      );
    }
  }

  // Credit liability: paid user wallets only. Lead wallets hold the capped free pool.
  if (await run.tableExists("credit_wallets")) {
    const [wallets] = await run.rows(
      `SELECT coalesce(sum(balance) FILTER (WHERE user_id IS NOT NULL), 0) AS owed, count(*) FILTER (WHERE user_id IS NOT NULL AND balance > 0) AS holders, coalesce(sum(free_credits_remaining) FILTER (WHERE lead_id IS NOT NULL), 0) AS free_pool FROM credit_wallets`,
      since,
    );
    const owed = num(wallets, "owed") ?? 0;
    lines.push(
      t("dailyDigest.liability", {
        credits: whole(owed),
        amount: money(owed * CREDIT_VALUE_USD),
        holders: whole(num(wallets, "holders") ?? 0),
      }),
    );
    lines.push(
      t("dailyDigest.pool", { credits: whole(num(wallets, "free_pool") ?? 0) }),
    );
  }

  // Active users + usage in the window.
  if (
    (await run.tableExists("credit_transactions")) &&
    (await run.tableExists("credit_wallets"))
  ) {
    const [active] = await run.rows(
      `SELECT count(DISTINCT w.user_id) AS users, count(DISTINCT w.id) AS wallets, coalesce(-sum(t.amount), 0) AS spent FROM credit_transactions t JOIN credit_wallets w ON w.id = t.wallet_id WHERE t.type = '${CreditTransactionType.USAGE}' AND ${notSignupCarryoverRaw("t")} AND t.created_at >= '{{since}}'`,
      since,
    );
    lines.push(
      t("dailyDigest.active", {
        users: whole(num(active, "users") ?? 0),
        wallets: whole(num(active, "wallets") ?? 0),
        credits: whole(num(active, "spent") ?? 0),
      }),
    );
  }

  // Threshold breaches = alerts raised in the window.
  const alerts = await run.rows(
    `SELECT severity, message FROM finance_alerts WHERE created_at >= '{{since}}' ORDER BY created_at DESC LIMIT 5`,
    since,
  );
  if (alerts.length === 0) {
    lines.push(t("dailyDigest.noBreaches"));
  } else {
    lines.push(t("dailyDigest.breaches", { count: whole(alerts.length) }));
    for (const alert of alerts) {
      const critical = text(alert, "severity").endsWith("critical");
      lines.push(
        `  ${t(critical ? "dailyDigest.critical" : "dailyDigest.warning")}: ${text(alert, "message").slice(0, 140)}`,
      );
    }
  }
  return lines;
}
