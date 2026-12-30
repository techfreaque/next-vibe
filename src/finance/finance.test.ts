/**
 * Finance monitor - unit + integration tests.
 *
 * Pure logic (margin, spike / drain thresholds, day anomalies, dedup window)
 * plus ingest against the real DB with every external call mocked: the HTTP
 * port, the Stripe port and the mailer are injected, so nothing here can reach
 * a live Stripe / provider API or send a real mail. Rows are written at a
 * fixed instant in 2031 and removed afterwards; dev data is never touched.
 */

import "server-only";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  setDefaultTimeout,
  spyOn,
} from "bun:test";
import { and, eq, gte, inArray, like, lt, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { cliEnv } from "next-vibe/platforms/cli/env";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import {
  creditHolds,
  creditTransactions,
  creditWallets,
  type UsageProviderRequest,
} from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { ChatModelId } from "@/vibe/agent/ai-stream/models-definitions";
import { providerGenerationAttempts } from "@/vibe/agent/ai-stream/provider-costs/db";
import {
  paymentRefunds,
  paymentTransactions,
  paymentWebhooks,
} from "@/payment/db";
import {
  PaymentProvider,
  PaymentStatus,
  type PaymentStatusValue,
  RefundStatus,
} from "@/payment/enum";
import { MEDIA_PROVIDER_REFUSAL_REASON } from "@/vibe/agent/models/pricing/media-refusal";
import { ApiProvider } from "@/vibe/agent/models/models";
import { VideoGenModelId } from "@/vibe/agent/media/video-generation/models";

import { FINANCE_CONFIG } from "./config";
import { listedCreditsToProviderCostUsd } from "./cost-providers";
import {
  financeAlerts,
  financeDailyRollups,
  financeOpenUncensoredBalanceSnapshots,
  financeProviderSnapshots,
  financeRevenueEvents,
  financeRevenueSnapshots,
  financeSourceStatus,
  financeThresholds,
} from "./db";
import {
  AlertSeverity,
  CostCoverage,
  FinanceAlertType,
  FinanceSource,
  IngestScope,
  type IngestScopeValue,
  RevenueEventKind,
  SourceRunStatus,
  ThresholdKey,
} from "./enum";
import { financeEnvSchema, isFinanceProductionInstance } from "./env";
import { scopedTranslation } from "./i18n";
import type { FinanceIngestResponseOutput } from "./ingest/definition";
import { tasks as financeTasks } from "./ingest/task";
import {
  classifyCostCoverage,
  computeMargin,
  DEFAULT_THRESHOLDS,
  detectDayAnomalies,
  detectBalanceRunway,
  detectProviderAnomalies,
  detectStaleReading,
  formatProviderSpendAlert,
  isDuplicateAlert,
  isRevenueDayTrusted,
  REVENUE_DAY_ALERT_TYPES,
  type LedgerUsageBreakdown,
  minorToUsd,
  repeatsDeliveredDayAlert,
  resolveThresholds,
  spendBetween,
  trailingSpendRate,
} from "./logic";
import { loadOpenRouterReceiptCost } from "./openrouter-ledger";
import {
  aggregateEvents,
  defaultFinanceDeps,
  type FinanceDeps,
  FinanceRepository,
} from "./repository";
import {
  type DashboardCredentials,
  UNCENSORED_CREDIT_UNIT,
  UNCENSORED_CREDIT_USD,
} from "./sources/dashboard";
import openRouterActivity from "./sources/fixtures/openrouter-activity.json";
import type { FinanceHttp, HttpRequest, HttpResult } from "./sources/http";
import {
  classifyLedgerRefund,
  pullStripe,
  type StripeLedgerPort,
} from "./sources/revenue";

type TestCurrency = "USD" | "EUR" | "PLN";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

describe("LOW_BALANCE_ALERT_EXTRA_TO", () => {
  const schema = financeEnvSchema.shape.LOW_BALANCE_ALERT_EXTRA_TO;

  it("defaults to an empty list and normalizes comma-separated addresses", () => {
    expect(schema.parse(undefined)).toBe("");
    expect(schema.parse(" , ")).toBe("");
    expect(schema.parse(" billing@example.com, , ops@example.com ")).toBe(
      "billing@example.com,ops@example.com",
    );
  });

  it("rejects an invalid address", () => {
    expect(
      schema.safeParse("billing@example.com,invalid-address").success,
    ).toBe(false);
  });
});

// ─── Pure logic ──────────────────────────────────────────────────────────────

describe("computeMargin", () => {
  it("nets refunds and disputes, subtracts upstream cost", () => {
    const m = computeMargin({
      grossRevenueUsd: 100,
      refundsUsd: 20,
      disputesUsd: 10,
      processorFeesUsd: 0,
      upstreamCostUsd: 28,
      internalBilledUsd: 40,
    });
    expect(m.netRevenueUsd).toBe(70);
    expect(m.grossMarginUsd).toBe(42);
    expect(m.grossMarginPct).toBe(60);
    expect(m.billingGapPct).toBe(-30);
  });

  it("subtracts processor fees from the margin", () => {
    const m = computeMargin({
      grossRevenueUsd: 100,
      refundsUsd: 0,
      disputesUsd: 0,
      processorFeesUsd: 6,
      upstreamCostUsd: 30,
      internalBilledUsd: 40,
    });
    expect(m.netRevenueUsd).toBe(100);
    expect(m.grossMarginUsd).toBe(64);
    expect(m.grossMarginPct).toBe(64);
  });

  it("has no percentage when there is no revenue", () => {
    const m = computeMargin({
      grossRevenueUsd: 0,
      refundsUsd: 0,
      disputesUsd: 0,
      processorFeesUsd: 0,
      upstreamCostUsd: 5,
      internalBilledUsd: 0,
    });
    expect(m.grossMarginUsd).toBe(-5);
    expect(m.grossMarginPct).toBeNull();
    expect(m.billingGapPct).toBeNull();
  });
});

const utcDayBounds = (
  y: number,
  m: number,
  d: number,
): { start: Date; end: Date } => ({
  start: new Date(Date.UTC(y, m, d)),
  end: new Date(Date.UTC(y, m, d + 1)),
});

describe("classifyCostCoverage", () => {
  // Prod shape: cost tracking began 2026-11-08 21:00 UTC.
  const firstHour = new Date(Date.UTC(2026, 10, 8, 21));
  const now = new Date(Date.UTC(2026, 10, 9, 13));

  it("is NONE before tracking began or when no snapshots exist", () => {
    const d = utcDayBounds(2026, 10, 7);
    expect(
      classifyCostCoverage({
        snapshotHours: 0,
        dayStart: d.start,
        dayEnd: d.end,
        firstSnapshotHour: firstHour,
        now,
        gapToleranceHours: 2,
      }),
    ).toBe(CostCoverage.NONE);
    // No snapshots anywhere yet.
    expect(
      classifyCostCoverage({
        snapshotHours: 5,
        dayStart: d.start,
        dayEnd: d.end,
        firstSnapshotHour: null,
        now,
        gapToleranceHours: 2,
      }),
    ).toBe(CostCoverage.NONE);
  });

  it("is PARTIAL on the day tracking began (straddles the start)", () => {
    const d = utcDayBounds(2026, 10, 8); // starts 00:00, before firstHour 21:00
    expect(
      classifyCostCoverage({
        snapshotHours: 2,
        dayStart: d.start,
        dayEnd: d.end,
        firstSnapshotHour: firstHour,
        now,
        gapToleranceHours: 2,
      }),
    ).toBe(CostCoverage.PARTIAL);
  });

  it("is COMPLETE on a fully-tracked day whose elapsed hours are covered", () => {
    const d = utcDayBounds(2026, 10, 9); // starts after firstHour; 13 elapsed hours by now
    expect(
      classifyCostCoverage({
        snapshotHours: 13,
        dayStart: d.start,
        dayEnd: d.end,
        firstSnapshotHour: firstHour,
        now,
        gapToleranceHours: 2,
      }),
    ).toBe(CostCoverage.COMPLETE);
  });

  it("is PARTIAL on a fully-tracked day with a wide gap in readings", () => {
    const d = utcDayBounds(2026, 10, 9);
    expect(
      classifyCostCoverage({
        snapshotHours: 5, // 13 expected, far below tolerance
        dayStart: d.start,
        dayEnd: d.end,
        firstSnapshotHour: firstHour,
        now,
        gapToleranceHours: 2,
      }),
    ).toBe(CostCoverage.PARTIAL);
  });
});

describe("minorToUsd", () => {
  it("converts cents and applies the FX rate", () => {
    expect(minorToUsd(1000, "usd")).toBe(10);
    expect(minorToUsd(1000, "EUR")).toBe(10.8);
    expect(minorToUsd(800, "GBP")).toBe(10.48);
  });
  it("returns null for a currency without a rate", () => {
    expect(minorToUsd(1000, "xyz")).toBeNull();
  });
});

describe("spendBetween", () => {
  const t0 = new Date("2031-03-04T10:00:00Z");
  const t1 = new Date("2031-03-04T12:00:00Z");
  it("prefers the provider usage counter (ignores top-ups)", () => {
    const d = spendBetween(
      { balanceUsd: 10, cumulativeUsageUsd: 100, at: t0 },
      { balanceUsd: 50, cumulativeUsageUsd: 104, at: t1 },
    );
    expect(d).toEqual({ spendUsd: 4, elapsedHours: 2 });
  });
  it("falls back to a balance drop, a balance rise counts as 0", () => {
    expect(
      spendBetween(
        { balanceUsd: 10, cumulativeUsageUsd: null, at: t0 },
        { balanceUsd: 7.5, cumulativeUsageUsd: null, at: t1 },
      )?.spendUsd,
    ).toBe(2.5);
    expect(
      spendBetween(
        { balanceUsd: 10, cumulativeUsageUsd: null, at: t0 },
        { balanceUsd: 30, cumulativeUsageUsd: null, at: t1 },
      )?.spendUsd,
    ).toBe(0);
  });
  it("cannot compare readings without common data", () => {
    expect(
      spendBetween(
        { balanceUsd: null, cumulativeUsageUsd: null, at: t0 },
        { balanceUsd: 5, cumulativeUsageUsd: null, at: t1 },
      ),
    ).toBeNull();
  });
});

describe("trailingSpendRate", () => {
  it("rates total cost over gap-free hours, never over wall-clock hours", () => {
    // The real 2026-11-09 16:00 OpenRouter window: $6.364 of cost, but one
    // overnight reading spans a 15h gap. Covered (gap-free) hours = 1.001 +
    // 1.476 + 0.517 = 2.994. True rate = 6.364 / 2.994 = ~$2.13/h - NOT the
    // 6.364 / 17.995 = ~$0.35/h the wall-clock denominator produced.
    const rate = trailingSpendRate({
      windowSpendUsd: 6.364,
      coveredHours: 2.994,
    });
    expect(rate.coverage).toBe(CostCoverage.COMPLETE);
    expect(rate.perHourUsd).toBeCloseTo(2.126, 2);
  });
  it("reports insufficient data (null rate) under a clean hour of coverage", () => {
    const rate = trailingSpendRate({ windowSpendUsd: 0.4, coveredHours: 0.5 });
    expect(rate.coverage).toBe(CostCoverage.PARTIAL);
    expect(rate.perHourUsd).toBeNull();
    const none = trailingSpendRate({ windowSpendUsd: 0, coveredHours: 0 });
    expect(none.coverage).toBe(CostCoverage.NONE);
    expect(none.perHourUsd).toBeNull();
  });
});

/** A fully-covered trailing baseline at the given $/h. */
const baselineAt = (perHourUsd: number): ReturnType<typeof trailingSpendRate> =>
  trailingSpendRate({ windowSpendUsd: perHourUsd * 48, coveredHours: 48 });

describe("detectProviderAnomalies", () => {
  const base = {
    provider: FinanceSource.OPENROUTER,
    providerLabel: "OpenRouter",
    balanceUsd: 100,
    thresholds: DEFAULT_THRESHOLDS,
    spendBasis: "provider-api" as const,
    t,
  };
  const noBaseline = trailingSpendRate({ windowSpendUsd: 0, coveredHours: 0 });

  it("uses matching response receipts independently of the unsettled wallet ledger", () => {
    const input = {
      ...base,
      spendUsd: 8.004,
      elapsedHours: 1,
      trailing: baselineAt(1),
      ledgerUsage: { ...EMPTY_LEDGER_BREAKDOWN, upstreamCostUsd: 5.5 },
    };
    const [matched] = detectProviderAnomalies({
      ...input,
      providerReceiptCostUsd: 8.002,
    });
    expect(matched).toMatchObject({
      severity: AlertSeverity.WARNING,
      metadata: {
        ledgerExplained: false,
        ledgerShortfallUsd: 2.5,
        providerReceiptsMatch: true,
        providerReceiptCostUsd: 8,
      },
    });
    expect(matched?.message).toContain("Provider receipts total $8.00");
    const [partial] = detectProviderAnomalies({
      ...input,
      providerReceiptCostUsd: 2.5,
    });
    expect(partial).toMatchObject({
      severity: AlertSeverity.CRITICAL,
      metadata: { providerReceiptsMatch: false },
    });
  });

  it("flags unverified hourly spend over the cap", () => {
    const out = detectProviderAnomalies({
      ...base,
      spendUsd: 60,
      elapsedHours: 1,
      trailing: baselineAt(40),
    });
    expect(out.map((a) => a.type)).toContain(FinanceAlertType.SPEND_SPIKE);
    expect(out[0]?.message).toContain("$60.00 remains unverified");
    expect(out[0]?.severity).toBe(AlertSeverity.CRITICAL);
    expect(out[0]?.metadata.spendBasis).toBe("provider-api");
  });

  it.each([
    { estimate: 2.46, underRecorded: true },
    { estimate: 0.01, underRecorded: false },
  ])(
    "distinguishes the OpenUncensored drain when $$estimate is estimated",
    ({ estimate, underRecorded }) => {
      const alerts = detectProviderAnomalies({
        ...base,
        provider: FinanceSource.OPEN_UNCENSORED,
        providerLabel: "OpenUncensored",
        spendUsd: 3.58,
        elapsedHours: 1.02,
        trailing: baselineAt(0.1),
        ledgerUsage: {
          upstreamCostUsd: 2.486761983,
          estimatedUpstreamCostUsd: estimate,
          billedCredits: 321.3,
          calls: 30,
          packCredits: 321.3,
          freeCredits: 0,
          walletCount: 1,
          topWallets: [],
        },
      });
      const alert = alerts.find(
        (a) => a.type === FinanceAlertType.BALANCE_DRAIN,
      );
      expect(alert).toMatchObject({
        severity: AlertSeverity.CRITICAL,
        metadata: {
          ledgerUnderRecorded: underRecorded,
          ledgerShortfallUsd: 1.09,
        },
      });
      expect(alert?.message).toContain(
        "$1.09 of this debit unexplained.",
      );
      expect(alert?.dedupKey.endsWith(":ledger-under-recorded")).toBe(
        underRecorded,
      );
      if (alert) {
        expect(formatProviderSpendAlert(alert.type, alert.metadata, t)).toBe(
          alert.message,
        );
      }
    },
  );

  it("keeps a reconciled free-tier spend spike at warning with funding evidence", () => {
    const alert = detectProviderAnomalies({
      ...base,
      spendUsd: 2.2,
      elapsedHours: 1.0148616667,
      trailing: baselineAt(0.54),
      ledgerUsage: {
        upstreamCostUsd: 2.1,
        calls: 37,
        billedCredits: 344.4,
        packCredits: 0,
        freeCredits: 344.4,
        walletCount: 21,
        topWallets: [],
      },
    }).find((candidate) => candidate.type === FinanceAlertType.BALANCE_DRAIN);
    expect(alert).toMatchObject({
      severity: AlertSeverity.WARNING,
      message: expect.stringMatching(/leaves \$0\.10 of this debit unexplained/),
      metadata: {
        ledgerAction: "reconciled-provider-debit",
        ledgerCalls: 37,
        ledgerWallets: 21,
        ledgerFreeCredits: 344.4,
        ledgerPackCredits: 0,
      },
    });
  });

  it("counts live in-flight credit holds next to the ledger without causing false ledger-above-provider alerts", () => {
    // Venice debited $4.63 in the window; $3.30 settled and a $1.30
    // wan-3-0-uncensored video hold was still in flight across the snapshot.
    const alerts = detectProviderAnomalies({
      ...base,
      thresholds: { ...DEFAULT_THRESHOLDS, hourlySpendCapUsd: 25 },
      spendUsd: 4.63,
      elapsedHours: 1,
      trailing: baselineAt(0.9),
      ledgerUsage: {
        upstreamCostUsd: 3.3,
        estimatedUpstreamCostUsd: 2.72,
        inFlightHoldCostUsd: 1.3,
        calls: 30,
        billedCredits: 558,
        packCredits: 558,
        freeCredits: 0,
        walletCount: 3,
        topWallets: [{ wallet: "user u-1", credits: 444 }],
      },
    });
    expect(alerts.length).toBeGreaterThan(0);
    for (const alert of alerts) {
      expect(alert.severity).toBe(AlertSeverity.WARNING);
      expect(alert.metadata).toMatchObject({
        ledgerExplained: true,
        ledgerAboveProvider: false,
        ledgerUnderRecorded: false,
        ledgerInFlightHoldCostUsd: 1.3,
        ledgerShortfallUsd: 0.03,
      });
    }

    // Completion-billed provider: wallet only reflects settled $3.30 even
    // while a $1.30 hold is in flight -> still explained, not ledger-above-provider.
    const completionAlerts = detectProviderAnomalies({
      ...base,
      thresholds: { ...DEFAULT_THRESHOLDS, hourlySpendCapUsd: 25 },
      spendUsd: 3.3,
      elapsedHours: 1,
      trailing: baselineAt(0.9),
      ledgerUsage: {
        upstreamCostUsd: 3.3,
        inFlightHoldCostUsd: 1.3,
        calls: 30,
        billedCredits: 558,
        packCredits: 558,
        freeCredits: 0,
        walletCount: 3,
        topWallets: [{ wallet: "user u-1", credits: 444 }],
      },
    });
    expect(completionAlerts.length).toBeGreaterThan(0);
    for (const alert of completionAlerts) {
      expect(alert.severity).toBe(AlertSeverity.WARNING);
      expect(alert.metadata).toMatchObject({
        ledgerExplained: true,
        ledgerAboveProvider: false,
        ledgerInFlightHoldCostUsd: 1.3,
      });
    }
  });

  it("counts absorbed generation attempts next to the ledger", () => {
    // Wallet $10, ledger $7 (outside the 20% tolerance alone), plus $2.40
    // of attempts OpenRouter billed that no user was charged for.
    const alerts = detectProviderAnomalies({
      ...base,
      thresholds: { ...DEFAULT_THRESHOLDS, hourlySpendCapUsd: 8 },
      spendUsd: 10,
      elapsedHours: 1,
      trailing: baselineAt(1),
      ledgerUsage: {
        upstreamCostUsd: 7,
        absorbedCostUsd: 2.4,
        calls: 2,
        billedCredits: 1300,
        packCredits: 1300,
        freeCredits: 0,
        walletCount: 1,
        topWallets: [{ wallet: "user u-1", credits: 1300 }],
      },
    });
    expect(alerts.length).toBeGreaterThan(0);
    for (const alert of alerts) {
      expect(alert.severity).toBe(AlertSeverity.WARNING);
      expect(alert.metadata).toMatchObject({
        ledgerExplained: true,
        ledgerAbsorbedCostUsd: 2.4,
        ledgerShortfallUsd: 0.6,
      });
      expect(alert.message).toContain(
        "$2.40 of it was billed by the provider for attempts no user was charged for (absorbed).",
      );
      expect(formatProviderSpendAlert(alert.type, alert.metadata, t)).toBe(
        alert.message,
      );
    }
  });

  it.each([
    {
      ledgerCost: 8,
      severity: AlertSeverity.WARNING,
      ledgerAboveProvider: false,
    },
    {
      ledgerCost: 12,
      severity: AlertSeverity.WARNING,
      ledgerAboveProvider: false,
    },
    {
      ledgerCost: 7.99,
      severity: AlertSeverity.CRITICAL,
      ledgerAboveProvider: false,
    },
    {
      ledgerCost: 12.01,
      severity: AlertSeverity.WARNING,
      ledgerAboveProvider: true,
    },
  ])(
    "classifies a $10 spike against $ledgerCost in the ledger",
    ({ ledgerCost, severity, ledgerAboveProvider }) => {
      const alerts = detectProviderAnomalies({
        ...base,
        thresholds: { ...DEFAULT_THRESHOLDS, hourlySpendCapUsd: 8 },
        spendUsd: 10,
        elapsedHours: 1,
        trailing: baselineAt(1),
        ledgerUsage: {
          upstreamCostUsd: ledgerCost,
          calls: 2,
          billedCredits: 1300,
          packCredits: 1300,
          freeCredits: 0,
          walletCount: 2,
          topWallets: [
            { wallet: "user u-1", credits: 1040 },
            { wallet: "user u-2", credits: 260 },
          ],
        },
      });
      expect(alerts.map((alert) => alert.type)).toEqual([
        FinanceAlertType.SPEND_SPIKE,
        FinanceAlertType.BALANCE_DRAIN,
      ]);
      for (const alert of alerts) {
        expect(alert.severity).toBe(severity);
        expect(alert.metadata).toMatchObject({
          ledgerUpstreamCostUsd: ledgerCost,
          ledgerAboveProvider,
        });
        if (ledgerAboveProvider) {
          expect(alert.message).toContain(
            "OpenRouter shows $10.00 in debits, below the cost recorded in the ledger.",
          );
          expect(alert.dedupKey).toEndWith(":ledger-above-provider");
          expect(formatProviderSpendAlert(alert.type, alert.metadata, t)).toBe(
            alert.message,
          );
        } else if (severity === AlertSeverity.WARNING) {
          expect(alert.message).toContain(
            "Explained by our usage:",
          );
          expect(alert.message).toContain("user u-1 80%, user u-2 20%");
        } else {
          expect(alert.message).toContain(
            "of this debit unexplained",
          );
        }
      }
    },
  );

  it("reports the observed OpenUncensored debit as a ledger discrepancy", () => {
    const [alert] = detectProviderAnomalies({
      ...base,
      provider: FinanceSource.OPEN_UNCENSORED,
      providerLabel: "OpenUncensored",
      balanceUsd: 13.68,
      spendUsd: 4.14,
      elapsedHours: 0.9856877777777778,
      trailing: baselineAt(1.31),
      ledgerUsage: {
        upstreamCostUsd: 4.9860725712,
        billedCredits: 800,
        calls: 94,
        packCredits: 800,
        freeCredits: 0,
        walletCount: 1,
        topWallets: [],
      },
    });
    expect(alert).toMatchObject({
      type: FinanceAlertType.BALANCE_DRAIN,
      severity: AlertSeverity.WARNING,
      metadata: {
        ledgerAboveProvider: true,
        ledgerExplained: false,
        ledgerShortfallUsd: 0,
      },
    });
    expect(alert?.message).toContain(
      "OpenUncensored shows $4.14 in debits, below the cost recorded in the ledger.",
    );
    expect(alert?.message).toContain("$4.99 in provider costs");
  });

  describe("ledger-estimated providers (no spend API)", () => {
    const ledgerBase = {
      ...base,
      provider: FinanceSource.UNCENSORED_AI,
      providerLabel: "uncensored.ai",
      balanceUsd: null,
      spendBasis: "usage-ledger" as const,
    };
    /** One new payer burning a $5 pack: $6.50 billed vs ~$5 upstream (~30% margin). */
    const onePayer = {
      calls: 100,
      billedCredits: 650,
      upstreamCostUsd: 5,
      packCredits: 600,
      freeCredits: 50,
      walletCount: 2,
      topWallets: [
        { wallet: "user u-1", credits: 600 },
        { wallet: "lead l-1", credits: 50 },
      ],
    };

    it("words a covered spike as a usage spike, WARNING, never key compromise", () => {
      const out = detectProviderAnomalies({
        ...ledgerBase,
        thresholds: { ...DEFAULT_THRESHOLDS, hourlySpendCapUsd: 2 },
        spendUsd: 5,
        elapsedHours: 1,
        trailing: baselineAt(0.5),
        ledgerUsage: onePayer,
      });
      expect(out.map((a) => a.type)).toEqual([
        FinanceAlertType.SPEND_SPIKE,
        FinanceAlertType.BALANCE_DRAIN,
      ]);
      for (const alert of out) {
        expect(alert.severity).toBe(AlertSeverity.WARNING);
        expect(alert.message).not.toMatch(/compromise/i);
        expect(alert.message).toContain("Usage spike on uncensored.ai");
        expect(alert.message).toContain("estimated from our own credit ledger");
        expect(alert.message).toContain("100 calls from 2 wallets");
        expect(alert.message).toContain("user u-1 92%");
        expect(alert.message).toContain(
          "Billed $6.50 in credits (pack $6.00, free $0.50) vs $5.00 estimated upstream cost",
        );
        expect(alert.message).toContain("margin 23.1%: covered");
        expect(alert.message).toContain(
          "Key theft on uncensored.ai is only visible in its own dashboard",
        );
        expect(alert.metadata.spendBasis).toBe("usage-ledger");
        expect(alert.metadata.topWalletSharePct).toBe(92.31);
        expect(alert.metadata.billedUsd).toBe(6.5);
      }
    });

    it("keeps CRITICAL as a margin problem when billing does not cover the cost", () => {
      const out = detectProviderAnomalies({
        ...ledgerBase,
        spendUsd: 30,
        elapsedHours: 1,
        trailing: noBaseline,
        ledgerUsage: { ...onePayer, billedCredits: 2000, packCredits: 1950 },
      });
      expect(out.map((a) => a.type)).toEqual([FinanceAlertType.SPEND_SPIKE]);
      expect(out[0]?.severity).toBe(AlertSeverity.CRITICAL);
      expect(out[0]?.message).not.toMatch(/compromise/i);
      expect(out[0]?.message).toContain("does NOT cover the estimated cost");
      expect(out[0]?.message).toContain("shortfall $10.00");
      expect(out[0]?.message).toContain("Margin problem");
      expect(out[0]?.message).toContain("only visible in its own dashboard");
    });

    // Prod 2026-12-30: one free Opus answer outran its allowance by $1.64 and
    // the alert sent the reader to the prices, which earned 42 %.
    it("names cost charged to nobody instead of the prices", () => {
      const out = detectProviderAnomalies({
        ...ledgerBase,
        spendUsd: 30,
        elapsedHours: 1,
        trailing: noBaseline,
        ledgerUsage: {
          ...onePayer,
          billedCredits: 2000,
          packCredits: 1950,
          absorbedCostUsd: 16,
        },
      });
      expect(out[0]?.severity).toBe(AlertSeverity.CRITICAL);
      expect(out[0]?.message).toContain("shortfall $10.00");
      expect(out[0]?.message).toContain("$16.00 of the cost was charged to nobody");
      expect(out[0]?.message).toContain("The charged usage earned 30.0%");
      expect(out[0]?.message).not.toContain("Margin problem");
      expect(out[0]?.metadata.ledgerAbsorbedCostUsd).toBe(16);
    });

    it("still alerts (WARNING) without a ledger breakdown", () => {
      const out = detectProviderAnomalies({
        ...ledgerBase,
        spendUsd: 30,
        elapsedHours: 1,
        trailing: noBaseline,
        ledgerUsage: null,
      });
      expect(out.map((a) => a.type)).toEqual([FinanceAlertType.SPEND_SPIKE]);
      expect(out[0]?.severity).toBe(AlertSeverity.WARNING);
      expect(out[0]?.message).toContain("margin unknown");
      expect(out[0]?.message).not.toMatch(/compromise/i);
    });
  });
  it("flags a drain over N x the trailing average even below the cap", () => {
    const out = detectProviderAnomalies({
      ...base,
      spendUsd: 10,
      elapsedHours: 1,
      trailing: baselineAt(1),
    });
    expect(out.map((a) => a.type)).toEqual([FinanceAlertType.BALANCE_DRAIN]);
  });
  it("counts part of an hour as money spent, not as a projected hourly rate", () => {
    const partial = { ...base, elapsedHours: 0.25, trailing: baselineAt(1) };
    // $8 in 15 minutes is $32/h: no hour has cost that much yet.
    expect(detectProviderAnomalies({ ...partial, spendUsd: 8 })).toEqual([]);
    // $30 already passed the $25 hourly cap: a stolen key alerts at once.
    expect(
      detectProviderAnomalies({ ...partial, spendUsd: 30 }).map((a) => a.type),
    ).toEqual([FinanceAlertType.SPEND_SPIKE]);
    // The hour's last reading judges the same $8 against the baseline.
    expect(
      detectProviderAnomalies({
        ...partial,
        elapsedHours: 0.96,
        spendUsd: 8,
      }).map((a) => a.type),
    ).toEqual([FinanceAlertType.BALANCE_DRAIN]);
  });
  it("stays quiet on normal spend, on a quiet account and without baseline", () => {
    expect(
      detectProviderAnomalies({
        ...base,
        spendUsd: 2.5,
        elapsedHours: 1,
        trailing: baselineAt(1),
      }),
    ).toEqual([]);
    expect(
      detectProviderAnomalies({
        ...base,
        spendUsd: 1.5,
        elapsedHours: 0.01,
        trailing: baselineAt(0.1),
      }),
    ).toEqual([]);
    expect(
      detectProviderAnomalies({
        ...base,
        spendUsd: 5,
        elapsedHours: 1,
        trailing: noBaseline,
      }),
    ).toEqual([]);
  });
  it("scales spend to dollars per hour over long gaps", () => {
    // $30 over 6h = $5/h: under the cap, 5x a $1/h baseline
    const out = detectProviderAnomalies({
      ...base,
      spendUsd: 30,
      elapsedHours: 6,
      trailing: baselineAt(1),
    });
    expect(out.map((a) => a.type)).toEqual([FinanceAlertType.BALANCE_DRAIN]);
  });

  it("does NOT alarm when a sparse window dilutes the baseline (regression)", () => {
    // Exact 2026-11-09 16:00 OpenRouter false positive: a normal $2.68/h hour
    // against a gap-diluted baseline. Correct trailing rate is ~$2.13/h over the
    // 2.994 covered hours, so $2.67/h is ~1.3x - well under the 3x drain limit.
    // The old wall-clock math made the baseline ~$0.35/h and fired an 8x CRITICAL.
    const trailing = trailingSpendRate({
      windowSpendUsd: 6.363911,
      coveredHours: 2.9939,
    });
    const out = detectProviderAnomalies({
      ...base,
      spendUsd: 2.67797,
      elapsedHours: 1.0018,
      trailing,
    });
    expect(out).toEqual([]);
  });

  it("stays silent on insufficient trailing data instead of crying wolf", () => {
    // Under a clean hour of covered data there is no meaningful baseline, so the
    // relative drain tripwire holds its fire (the absolute cap still guards).
    const trailing = trailingSpendRate({
      windowSpendUsd: 0.2,
      coveredHours: 0.5,
    });
    const out = detectProviderAnomalies({
      ...base,
      spendUsd: 10,
      elapsedHours: 1,
      trailing,
    });
    expect(out).toEqual([]);
  });

  it("still fires on a genuine sustained rate spike with a solid baseline", () => {
    // Two days of covered data at ~$0.31/h, then $30 in one hour: both the drain
    // (97x) and the absolute cap trip - real detection is intact.
    const trailing = trailingSpendRate({
      windowSpendUsd: 15,
      coveredHours: 48,
    });
    const out = detectProviderAnomalies({
      ...base,
      spendUsd: 30,
      elapsedHours: 1,
      trailing,
    });
    expect(out.map((a) => a.type)).toEqual(
      expect.arrayContaining([
        FinanceAlertType.SPEND_SPIKE,
        FinanceAlertType.BALANCE_DRAIN,
      ]),
    );
  });
});

describe("detectDayAnomalies", () => {
  const quiet: Parameters<typeof detectDayAnomalies>[0] = {
    day: "2031-03-03",
    grossRevenueUsd: 200,
    refundsUsd: 0,
    disputesUsd: 0,
    processorFeesUsd: 0,
    refundCount: 0,
    refundCohort: { paid: 20, refunded: 0 },
    disputeCount: 0,
    cancellationCount: 0,
    trailingAvgCancellations: 1,
    upstreamCostUsd: 60,
    internalBilledUsd: 80,
  };
  const types = (
    over: Partial<Parameters<typeof detectDayAnomalies>[0]>,
  ): string[] =>
    detectDayAnomalies({ ...quiet, ...over }, DEFAULT_THRESHOLDS).map(
      (a) => a.type,
    );

  it("is silent for a healthy day", () => {
    expect(types({})).toEqual([]);
  });
  it("flags negative margin", () => {
    expect(types({ upstreamCostUsd: 260 })).toContain(
      FinanceAlertType.NEGATIVE_MARGIN,
    );
  });
  it("flags thin margin below the floor, not above", () => {
    expect(types({ upstreamCostUsd: 170 })).toEqual([
      FinanceAlertType.THIN_MARGIN,
      FinanceAlertType.BILLING_GAP,
    ]);
    expect(types({ upstreamCostUsd: 100, internalBilledUsd: 100 })).toEqual([]);
    const [thin] = detectDayAnomalies(
      {
        ...quiet,
        upstreamCostUsd: 170,
        variableSpendByProvider: { secondary: 40, primary: 130 },
      },
      DEFAULT_THRESHOLDS,
    );
    expect(thin?.metadata).toMatchObject({
      largestVariableCostProvider: "primary",
      largestVariableCostUsd: 130,
    });
  });
  it("flags refund, dispute, cancellation spikes and the billing gap", () => {
    expect(types({ refundsUsd: 40, refundCohort: { paid: 20, refunded: 4 } })).toContain(FinanceAlertType.REFUND_SPIKE);
    expect(types({ disputeCount: 2, disputesUsd: 30 })).toContain(
      FinanceAlertType.DISPUTE_SPIKE,
    );
    expect(types({ cancellationCount: 6 })).toContain(
      FinanceAlertType.CANCELLATION_SPIKE,
    );
    expect(types({ cancellationCount: 2 })).not.toContain(
      FinanceAlertType.CANCELLATION_SPIKE,
    );
    expect(types({ upstreamCostUsd: 60, internalBilledUsd: 20 })).toContain(
      FinanceAlertType.BILLING_GAP,
    );
  });

  it("excludes protective refunds from refund-spike alerts and reports them separately", () => {
    // 78% total refunds, all protective -> no customer refund spike.
    expect(
      types({
        grossRevenueUsd: 200,
        refundsUsd: 156,
        protectiveRefundsUsd: 156,
        refundCount: 4,
        protectiveRefundCount: 4,
      }),
    ).not.toContain(FinanceAlertType.REFUND_SPIKE);

    // 78% total refunds, 5% customer + 73% protective -> still under 10% customer limit.
    expect(
      types({
        grossRevenueUsd: 200,
        refundsUsd: 156,
        protectiveRefundsUsd: 146,
        refundCohort: { paid: 20, refunded: 1 },
        refundCount: 5,
        protectiveRefundCount: 4,
      }),
    ).not.toContain(FinanceAlertType.REFUND_SPIKE);

    // Customer refunds above 10% alert and show protective refunds separately.
    const alerts = detectDayAnomalies(
      {
        ...quiet,
        grossRevenueUsd: 200,
        refundsUsd: 120,
        protectiveRefundsUsd: 90,
        refundCohort: { paid: 20, refunded: 3 },
        refundCount: 5,
        protectiveRefundCount: 3,
      },
      DEFAULT_THRESHOLDS,
    );
    const spike = alerts.find((a) => a.type === FinanceAlertType.REFUND_SPIKE);
    expect(spike).toBeDefined();
    expect(spike?.message).toContain("$30.00 to customers");
    expect(spike?.message).toContain("15.0%");
    expect(spike?.message).toContain("excludes $90.00 in protective refunds");
    expect(spike?.metadata).toMatchObject({
      refundsUsd: 120,
      customerRefundsUsd: 30,
      protectiveRefundsUsd: 90,
      refundRatePct: 15,
      refundCount: 5,
      customerRefundCount: 2,
      protectiveRefundCount: 3,
    });
  });

  it("splits protective and customer refunds in aggregateEvents and pullStripe", async () => {
    const day = new Date("2026-12-13T12:00:00Z");
    const agg = aggregateEvents([
      {
        source: FinanceSource.WHOP,
        kind: RevenueEventKind.CHARGE,
        externalId: "pay_1",
        amountUsd: 100,
        feeUsd: 0,
        currency: "usd",
        occurredAt: day,
      },
      {
        source: FinanceSource.WHOP,
        kind: RevenueEventKind.PROTECTIVE_REFUND,
        externalId: "rf_prot",
        amountUsd: 78,
        feeUsd: 0,
        currency: "usd",
        occurredAt: day,
      },
      {
        source: FinanceSource.WHOP,
        kind: RevenueEventKind.REFUND,
        externalId: "rf_cust",
        amountUsd: 5,
        feeUsd: 0,
        currency: "usd",
        occurredAt: day,
      },
    ]);
    const dayTotals = agg.get(FinanceSource.WHOP)?.get("2026-12-13");
    expect(dayTotals).toMatchObject({
      grossUsd: 100,
      refundsUsd: 83,
      protectiveRefundsUsd: 78,
      refundCount: 2,
      protectiveRefundCount: 1,
    });

    const stripePull = await pullStripe(
      {
        listBalanceTransactions: async () => [
          {
            id: "txn_prot",
            reportingCategory: "refund",
            amount: -2000,
            fee: 0,
            currency: "usd",
            createdUnix: Math.floor(day.getTime() / 1000),
            sourceId: "re_prot",
            chargeId: "ch_prot",
            paymentIntentId: "pi_prot",
          },
          {
            id: "txn_cust",
            reportingCategory: "refund",
            amount: -1000,
            fee: 0,
            currency: "usd",
            createdUnix: Math.floor(day.getTime() / 1000),
            sourceId: "re_cust",
            chargeId: "ch_cust",
            paymentIntentId: "pi_cust",
          },
        ],
        listCancellations: async () => [],
      },
      new Date("2026-12-12T00:00:00Z"),
      new Set(["ch_prot"]),
    );
    expect(
      stripePull.events.map((e) => ({ id: e.externalId, kind: e.kind })),
    ).toEqual([
      { id: "txn_prot", kind: RevenueEventKind.PROTECTIVE_REFUND },
      { id: "txn_cust", kind: RevenueEventKind.REFUND },
    ]);
  });

  it("never trusts an open day's revenue from an older pull (12-14 19:14 shape)", () => {
    const dayEndMs = Date.parse("2026-12-15T00:00:00Z");
    const stale = [
      {
        refreshedThisRun: false,
        lastOkAtMs: Date.parse("2026-12-14T06:17:32Z"),
      },
    ];
    // Open day: a 06:17 pull (3 of 17 charges) must not feed a 19:14 alert.
    expect(
      isRevenueDayTrusted({ isOpenDay: true, dayEndMs, sources: stale }),
    ).toBe(false);
    expect(
      isRevenueDayTrusted({
        isOpenDay: true,
        dayEndMs,
        sources: [{ refreshedThisRun: true, lastOkAtMs: null }],
      }),
    ).toBe(true);
    // Closed day: trusted once pulled after it ended, otherwise not.
    expect(
      isRevenueDayTrusted({
        isOpenDay: false,
        dayEndMs,
        sources: [{ refreshedThisRun: false, lastOkAtMs: dayEndMs + 1 }],
      }),
    ).toBe(true);
    expect(
      isRevenueDayTrusted({ isOpenDay: false, dayEndMs, sources: stale }),
    ).toBe(false);
    expect(REVENUE_DAY_ALERT_TYPES.has(FinanceAlertType.REFUND_SPIKE)).toBe(
      true,
    );
    expect(REVENUE_DAY_ALERT_TYPES.has(FinanceAlertType.BILLING_GAP)).toBe(
      false,
    );
  });

  it("classifies dashboard refunds of a protectively blocked user and dispute auto-refunds", () => {
    // 2026-12-13 prod shape: refunds issued in the Whop dashboard (webhook,
    // requested_by_customer), the block decision is only written next day.
    const ctx = {
      protectiveDecisions: new Map([
        ["user-fraud", [new Date("2026-12-14T09:00:00Z")]],
      ]),
      disputedTransactionIds: new Set(["txn-disputed"]),
    };
    const base = { protectiveCase: false };
    expect(
      classifyLedgerRefund(
        {
          ...base,
          transactionId: "t1",
          userId: "user-fraud",
          createdAt: new Date("2026-12-13T16:43:43Z"),
        },
        ctx,
      ),
    ).toBe("protective");
    expect(
      classifyLedgerRefund(
        {
          ...base,
          transactionId: "t2",
          userId: "user-ok",
          createdAt: new Date("2026-12-13T16:43:43Z"),
        },
        ctx,
      ),
    ).toBe("customer");
    // A refund long before the decision is a normal customer refund.
    expect(
      classifyLedgerRefund(
        {
          ...base,
          transactionId: "t3",
          userId: "user-fraud",
          createdAt: new Date("2026-11-20T10:00:00Z"),
        },
        ctx,
      ),
    ).toBe("customer");
    expect(
      classifyLedgerRefund(
        {
          ...base,
          transactionId: "txn-disputed",
          userId: "user-ok",
          createdAt: new Date("2026-12-14T17:17:06Z"),
        },
        ctx,
      ),
    ).toBe("dispute");
    expect(
      classifyLedgerRefund(
        {
          protectiveCase: true,
          transactionId: "txn-disputed",
          userId: null,
          createdAt: new Date("2026-12-14T17:17:06Z"),
        },
        ctx,
      ),
    ).toBe("protective");
  });

  // Free-tier / credit-prepaid economics must NOT trip the margin or billing-gap
  // alarms: cost is judged against credit-value consumed, not same-day sales.
  it("stays silent on a free-tier day: $0 sales, cost covered by credits consumed", () => {
    // 11-08 prod shape: no sales revenue, real upstream, credits consumed > cost.
    expect(
      types({
        grossRevenueUsd: 0,
        upstreamCostUsd: 0.96,
        internalBilledUsd: 7.14,
      }),
    ).toEqual([]);
  });
  it("does not cry wolf on a cold-start sampling artifact (tiny billed vs measured cost)", () => {
    // The reported false alerts: cost measured but almost nothing billed in the
    // window - a sparse-sampling / day-boundary artifact, not a per-use loss.
    expect(
      types({
        grossRevenueUsd: 0,
        upstreamCostUsd: 4.36,
        internalBilledUsd: 0.04,
      }),
    ).toEqual([]);
    expect(
      types({
        grossRevenueUsd: 0,
        upstreamCostUsd: 1.05,
        internalBilledUsd: 0.24,
      }),
    ).toEqual([]);
  });
  it("still flags genuine mis-pricing: substantive billing below upstream cost", () => {
    // Real leak: enough billed to trust the data, yet billed < cost.
    const alerts = types({
      grossRevenueUsd: 0,
      upstreamCostUsd: 60,
      internalBilledUsd: 20,
    });
    expect(alerts).toContain(FinanceAlertType.NEGATIVE_MARGIN);
    expect(alerts).toContain(FinanceAlertType.BILLING_GAP);
  });
});

describe("thresholds + dedup window", () => {
  it("an enabled override wins, a disabled one falls back", () => {
    const th = resolveThresholds([
      { key: ThresholdKey.MARGIN_FLOOR_PCT, value: 50, enabled: true },
      { key: ThresholdKey.DRAIN_MULTIPLIER, value: 9, enabled: false },
    ]);
    expect(th.marginFloorPct).toBe(50);
    expect(th.drainMultiplier).toBe(DEFAULT_THRESHOLDS.drainMultiplier);
  });
  it("suppresses a repeat inside the window only", () => {
    const now = new Date("2031-03-04T12:00:00Z");
    expect(isDuplicateAlert(null, now, 12)).toBe(false);
    expect(isDuplicateAlert(new Date("2031-03-04T03:00:00Z"), now, 12)).toBe(
      true,
    );
    expect(isDuplicateAlert(new Date("2031-03-03T23:00:00Z"), now, 12)).toBe(
      false,
    );
  });
  it("never repeats a delivered day alert with the same facts", () => {
    // Prod 2026-12-07: the 12-06 refund spike mailed at 06:17 and 19:11.
    const message =
      "Refund spike on 2031-03-03: $19.95 refunded of $150.27 charged (13.3%, limit 10%).";
    const candidate = { subject: "2031-03-03", message };
    expect(repeatsDeliveredDayAlert(undefined, candidate)).toBe(false);
    expect(
      repeatsDeliveredDayAlert({ message, delivery: "sent" }, candidate),
    ).toBe(true);
    // More refunds booked for that day later: new facts, alert again.
    expect(
      repeatsDeliveredDayAlert(
        { message: message.replace("$19.95", "$9.95"), delivery: "sent" },
        candidate,
      ),
    ).toBe(false);
    expect(
      repeatsDeliveredDayAlert(
        { message, delivery: "failed: smtp timeout" },
        candidate,
      ),
    ).toBe(false);
    // Prod 2026-12-14 JnABJjBqe7uDhEx-: a release reworded the message and
    // added facts; the shared numbers are unchanged, so it is the same alert.
    const facts = {
      day: "2031-03-03",
      refundsUsd: 19.95,
      grossRevenueUsd: 150.27,
    };
    expect(
      repeatsDeliveredDayAlert(
        { message, delivery: "sent", metadata: facts },
        {
          subject: "2031-03-03",
          message: message.replace("refunded", "customer-refunded"),
          metadata: { ...facts, customerRefundsUsd: 19.95 },
        },
      ),
    ).toBe(true);
    expect(
      repeatsDeliveredDayAlert(
        { message, delivery: "sent", metadata: facts },
        {
          subject: "2031-03-03",
          message: message.replace("refunded", "customer-refunded"),
          metadata: { ...facts, refundsUsd: 29.95 },
        },
      ),
    ).toBe(false);
    // Provider subjects (balances) keep the time window.
    expect(
      repeatsDeliveredDayAlert(
        { message, delivery: "sent" },
        { subject: "enums.source.uncensoredAi", message },
      ),
    ).toBe(false);
  });
});

// ─── Integration (real DB, mocked externals) ─────────────────────────────────

const NOW = new Date(Date.UTC(2031, 2, 4, 12, 30));
const FUTURE = new Date(Date.UTC(2031, 0, 1));

let openRouterUsage = 100;
let openRouterCredits = 500;
let nanoGptBalance = 100;
let veniceBalance: number | null = null;
let gabBalance = 1_000;
let modelsLabBalance = 100;
let observedAt = NOW;
/** Billed calls the mocked usage log reports for uncensored.ai / FreedomGPT. */
/** Who / what the mocked usage log reports for a ledger spike window. */
const EMPTY_LEDGER_BREAKDOWN: LedgerUsageBreakdown = {
  calls: 0,
  billedCredits: 0,
  upstreamCostUsd: 0,
  packCredits: 0,
  freeCredits: 0,
  walletCount: 0,
  topWallets: [],
};
let ledgerBreakdown = EMPTY_LEDGER_BREAKDOWN;
const ledgerWindows: { from: Date; to: Date }[] = [];
const httpCalls: string[] = [];
const mails: { to: string; subject: string; text: string }[] = [];

const mockHttp: FinanceHttp = async (
  request: HttpRequest,
): Promise<HttpResult> => {
  httpCalls.push(request.url);
  if (request.url.includes("openrouter.ai/api/v1/credits")) {
    return {
      status: 200,
      json: {
        // Account-wide usage includes other (dev) keys: never booked as spend.
        data: {
          total_credits: openRouterCredits,
          total_usage: openRouterUsage + 40,
        },
      },
    };
  }
  if (request.url.includes("openrouter.ai/api/v1/key")) {
    return { status: 200, json: { data: { usage: openRouterUsage } } };
  }
  if (request.url.includes("nano-gpt.com")) {
    return { status: 200, json: { usd_balance: String(nanoGptBalance) } };
  }
  if (request.url.includes("api.venice.ai")) {
    return veniceBalance === null
      ? { status: 500, json: null }
      : { status: 200, json: { data: { balances: { USD: veniceBalance } } } };
  }
  if (request.url === "https://modelslab.com/api/wallet_balance") {
    return {
      status: 200,
      json: { data: { balance: modelsLabBalance, currency: "USD" } },
    };
  }
  if (request.url === "https://gab.ai/v1/credits") {
    return {
      status: 200,
      json: {
        total_available: gabBalance,
        monthly_allotment: { total: 2_000, used: 2_000 - gabBalance },
        purchased: { available: 0 },
      },
    };
  }
  return { status: 404, json: null };
};

const stripePort: StripeLedgerPort = {
  async listBalanceTransactions() {
    const at = Math.floor(Date.UTC(2031, 2, 3, 10) / 1000);
    return [
      {
        id: "txn_t1",
        reportingCategory: "charge",
        amount: 10000,
        fee: 320,
        currency: "usd",
        createdUnix: at,
      },
      {
        id: "txn_t2",
        reportingCategory: "refund",
        amount: -2000,
        fee: 0,
        currency: "usd",
        createdUnix: at,
      },
      {
        id: "txn_t3",
        reportingCategory: "dispute",
        amount: -1000,
        fee: 1500,
        currency: "usd",
        createdUnix: at,
      },
      {
        id: "txn_t4",
        reportingCategory: "payout",
        amount: -5000,
        fee: 0,
        currency: "usd",
        createdUnix: at,
      },
      {
        id: "txn_t5",
        reportingCategory: "fee",
        amount: -100,
        fee: 0,
        currency: "usd",
        createdUnix: at,
      },
    ];
  },
  async listCancellations() {
    return [
      {
        id: "evt_t1",
        createdUnix: Math.floor(Date.UTC(2031, 2, 3, 11) / 1000),
      },
    ];
  },
};

const testDeps: FinanceDeps = {
  ...defaultFinanceDeps,
  isProduction: true,
  http: mockHttp,
  openRouterActivityKey: () => undefined,
  now: () => observedAt,
  apiKey: (source) =>
    source === FinanceSource.OPENROUTER ||
    source === FinanceSource.NANO_GPT ||
    source === FinanceSource.VENICE ||
    source === FinanceSource.UNCENSORED_AI ||
    source === FinanceSource.FREEDOM_GPT
      ? "test-key"
      : undefined,
  dashboardCredentials: () => null,
  stripePort: () => stripePort,
  nowPaymentsPort: (): null => null,
  usageLedger: {
    billedCalls: async () => 10,
    async usageBreakdown(apiProviders, from, to) {
      ledgerWindows.push({ from, to });
      return apiProviders.includes(ApiProvider.OPENROUTER)
        ? defaultFinanceDeps.usageLedger.usageBreakdown(apiProviders, from, to)
        : ledgerBreakdown;
    },
  },
  recipients: () => ["ops@example.com"],
  lowBalanceExtraRecipients: (): string[] => [],
  async sendMail(input) {
    mails.push(input);
    return { ok: true, detail: "sent" };
  },
};

function uncensoredDashboardDeps(
  readCredits: () => { wallet: number; remaining: number; allocated: number },
): Pick<FinanceDeps, "dashboardCredentials" | "http"> {
  return {
    dashboardCredentials: (source): DashboardCredentials | null =>
      source === FinanceSource.UNCENSORED_AI
        ? { email: "finance@example.test", password: "fixture-password" }
        : null,
    async http(request): Promise<HttpResult> {
      const url = new URL(request.url);
      if (url.hostname !== "mkstqjtsujvcaobdksxs.supabase.co") {
        return await mockHttp(request);
      }
      switch (url.pathname) {
        case "/auth/v1/token":
          return {
            status: 200,
            json: {
              access_token: "fixture-session",
              expires_in: 3600,
              user: { id: "70dd4cc6-9269-4eb9-8c07-49d1ff541f3c" },
            },
          };
        case "/rest/v1/rpc/get_user_credit_balance":
          return { status: 200, json: readCredits().wallet };
        default: {
          const { allocated, remaining } = readCredits();
          return {
            status: 200,
            json: [
              {
                status: "active",
                total_credits: allocated,
                credits_remaining: remaining,
              },
            ],
          };
        }
      }
    },
  };
}

/** The UTC day of NOW. */
const LEDGER_DAY = {
  from: new Date(Date.UTC(2031, 2, 4)),
  to: new Date(Date.UTC(2031, 2, 5)),
};

/**
 * Usage rows on this suite's day that a killed test run left in the dev DB
 * (2026-12-21: six OpenRouter debits and their attempts) count as provider
 * cost in every ledger window here.
 */
async function purgeLedgerDay(): Promise<void> {
  await db
    .delete(creditTransactions)
    .where(
      and(
        gte(creditTransactions.createdAt, LEDGER_DAY.from),
        lt(creditTransactions.createdAt, LEDGER_DAY.to),
      ),
    );
  await db
    .delete(providerGenerationAttempts)
    .where(
      and(
        gte(providerGenerationAttempts.createdAt, LEDGER_DAY.from),
        lt(providerGenerationAttempts.createdAt, LEDGER_DAY.to),
      ),
    );
}

async function purge(): Promise<void> {
  await db.delete(financeAlerts).where(gte(financeAlerts.createdAt, FUTURE));
  await db
    .delete(financeOpenUncensoredBalanceSnapshots)
    .where(gte(financeOpenUncensoredBalanceSnapshots.day, FUTURE));
  await db
    .delete(financeProviderSnapshots)
    .where(gte(financeProviderSnapshots.bucketAt, FUTURE));
  await db
    .delete(financeRevenueEvents)
    .where(gte(financeRevenueEvents.occurredAt, FUTURE));
  await db
    .delete(financeRevenueSnapshots)
    .where(gte(financeRevenueSnapshots.day, FUTURE));
  await db
    .delete(financeDailyRollups)
    .where(gte(financeDailyRollups.day, FUTURE));
}

async function insertPayment(
  userId: string,
  amount: string,
  currency: TestCurrency,
  status: typeof PaymentStatusValue,
  createdAt: Date,
): Promise<string> {
  const [row] = await db
    .insert(paymentTransactions)
    .values({
      userId,
      amount,
      currency,
      status,
      provider: PaymentProvider.STRIPE,
      createdAt,
    })
    .returning({ id: paymentTransactions.id });
  if (!row) {
    return expect.unreachable("failed to seed payment transaction");
  }
  return row.id;
}

async function insertRefund(
  userId: string,
  transactionId: string,
  amount: string,
  currency: TestCurrency,
  createdAt: Date,
): Promise<void> {
  await db.insert(paymentRefunds).values({
    userId,
    transactionId,
    providerRefundId: `re_test_${transactionId}`,
    amount,
    currency,
    status: RefundStatus.SUCCEEDED,
    createdAt,
  });
}

async function ingest(
  scope: typeof IngestScopeValue,
  dryRun = false,
): Promise<FinanceIngestResponseOutput> {
  const result = await FinanceRepository.ingest(
    { scope, dryRun },
    undefined,
    logger,
    t,
    defaultLocale,
  );
  if (!result.success) {
    return expect.unreachable(result.message);
  }
  return result.data;
}

async function checkAutoTopUpBalances(
  nano: number,
  venice: number,
  minutes: number,
  dryRun = false,
): Promise<FinanceIngestResponseOutput["alerts"]> {
  nanoGptBalance = nano;
  veniceBalance = venice;
  observedAt = new Date(NOW.getTime() + minutes * 60_000);
  const result = await ingest(IngestScope.BALANCES, dryRun);
  return result.alerts.filter(
    (alert) => alert.type === FinanceAlertType.LOW_BALANCE,
  );
}

async function seedPreviousReading(usage: number): Promise<void> {
  await db.insert(financeProviderSnapshots).values({
    provider: FinanceSource.OPENROUTER,
    bucketAt: new Date(Date.UTC(2031, 2, 4, 11)),
    capturedAt: new Date(Date.UTC(2031, 2, 4, 11, 30)),
    balanceUsd: 500 - usage,
    balanceNative: 500 - usage,
    unit: "usd",
    cumulativeUsageUsd: usage,
    spendUsd: 0.5,
    elapsedHours: 1,
  });
}

async function checkOpenRouterBalance(
  balance: number,
  mins: number,
  dryRun = false,
): Promise<FinanceIngestResponseOutput["alerts"][number] | undefined> {
  openRouterCredits = openRouterUsage + 40 + balance;
  observedAt = new Date(NOW.getTime() + mins * 60_000);
  const result = await ingest(IngestScope.BALANCES, dryRun);
  return result.alerts.find(
    (alert) =>
      alert.type === FinanceAlertType.LOW_BALANCE &&
      alert.subject === FinanceSource.OPENROUTER,
  );
}

const balanceDrainTitleCandidate = (
  dedupKey: string,
  message: string,
  ledgerExplained: boolean,
): Parameters<typeof FinanceRepository.raiseAlerts>[0][number] => ({
  type: FinanceAlertType.BALANCE_DRAIN,
  severity: AlertSeverity.WARNING,
  subject: FinanceSource.OPENROUTER,
  dedupKey,
  message,
  metadata: {
    spendBasis: "provider-api",
    ledgerExplained,
    ledgerUnderRecorded: false,
  },
});

// One mocked ingest runs ~14 provider reads, the rollup and the alert claims
// on PGlite (about 0.6 s). Tests that walk a balance through ten or more
// hourly runs need more than bun's 5 s default; a timed-out test keeps running
// into the next one and fails it too.
setDefaultTimeout(60_000);

describe("finance ingest (mocked externals)", () => {
  let customerId: string;
  let savedStatus: (typeof financeSourceStatus.$inferSelect)[] = [];
  let savedThresholds: (typeof financeThresholds.$inferSelect)[] = [];
  // Real readings in the dev DB would be the "previous" snapshot of every
  // test run (the test clock is past them), so a no-history test saw a
  // spend delta from a months-old dev reading. Park them for the suite.
  let savedSnapshots: (typeof financeProviderSnapshots.$inferSelect)[] = [];

  beforeAll(async () => {
    await pgliteReady;
    const customer = await createTestUser(
      `finance-customer-${crypto.randomUUID()}@example.invalid`,
    );
    if (!customer.success) {
      expect.unreachable(customer.message);
    }
    customerId = customer.data.user.id;
    FinanceRepository.deps = testDeps;
    savedStatus = await db.select().from(financeSourceStatus);
    savedThresholds = await db.select().from(financeThresholds);
    savedSnapshots = await db
      .select()
      .from(financeProviderSnapshots)
      .where(lt(financeProviderSnapshots.bucketAt, FUTURE));
    await db
      .delete(financeProviderSnapshots)
      .where(lt(financeProviderSnapshots.bucketAt, FUTURE));
    await db.delete(financeThresholds);
    await purge();
    await purgeLedgerDay();
  });

  beforeEach(async () => {
    FinanceRepository.deps = testDeps;
    await purge();
    await db.delete(financeThresholds);
    await db
      .update(financeSourceStatus)
      .set({
        lowBalanceSeverity: null,
        lowBalanceObservedAt: null,
        lowBalanceSince: null,
        lowBalanceFloorUsd: null,
      })
      .where(gte(financeSourceStatus.lastRunAt, FUTURE));
    httpCalls.length = 0;
    mails.length = 0;
    openRouterUsage = 100;
    openRouterCredits = 500;
    nanoGptBalance = 100;
    veniceBalance = 100;
    gabBalance = 1_000;
    modelsLabBalance = 100;
    observedAt = NOW;
    ledgerBreakdown = EMPTY_LEDGER_BREAKDOWN;
    ledgerWindows.length = 0;
  });

  afterAll(async () => {
    await purge();
    await db.delete(financeSourceStatus);
    if (savedStatus.length > 0) {
      await db.insert(financeSourceStatus).values(savedStatus);
    }
    await db.delete(financeThresholds);
    if (savedThresholds.length > 0) {
      await db.insert(financeThresholds).values(savedThresholds);
    }
    if (savedSnapshots.length > 0) {
      await db.insert(financeProviderSnapshots).values(savedSnapshots);
    }
    FinanceRepository.deps = defaultFinanceDeps;
    if (customerId) {
      await deleteTestUser(customerId);
    }
  });

  it("counts each matching OpenRouter response receipt once in its counter window", async () => {
    const from = new Date("2041-01-02T03:00:00Z");
    const to = new Date("2041-01-02T04:00:00Z");
    const endedAt = new Date("2041-01-02T03:20:00Z");
    const generationId = `gen-${crypto.randomUUID()}`;
    const ids = Array.from({ length: 4 }, () => crypto.randomUUID());
    const receipt = {
      apiProvider: ApiProvider.OPENROUTER,
      endedAt,
      startedAt: endedAt,
      createdAt: endedAt,
      generationId,
      reportedCostUsd: 1.25,
    };
    try {
      await db.insert(providerGenerationAttempts).values(
        ids.map((id, index): typeof providerGenerationAttempts.$inferInsert => ({
          ...receipt,
          id,
          generationId: index < 2 ? generationId : `gen-${id}`,
          costSource: index === 3 ? "estimate" : "stream-usage",
          endedAt: index === 2 ? to : endedAt,
        })),
      );
      expect(await loadOpenRouterReceiptCost(from, to)).toBe(1.25);
    } finally {
      await db.delete(providerGenerationAttempts).where(
        inArray(providerGenerationAttempts.id, ids),
      );
    }
  });

  it("reconciles a billed OpenRouter video refusal with or without a settled lookup", async () => {
    const from = new Date("2041-01-03T03:00:00Z");
    const to = new Date("2041-01-03T04:00:00Z");
    const endedAt = new Date("2041-01-03T03:20:00Z");
    const id = crypto.randomUUID();
    const walletId = crypto.randomUUID();
    const providerJobId = `gen-vid-${id}`;
    const debit = {
      walletId,
      providerJobId,
      type: CreditTransactionType.USAGE,
      amount: -1,
      balanceAfter: 0,
      createdAt: endedAt,
    };
    const evidence = {
      cost: 1,
      apiProvider: ApiProvider.OPENROUTER,
      reason: MEDIA_PROVIDER_REFUSAL_REASON,
      billingBasis: "upstream_cost",
    } satisfies NonNullable<typeof creditTransactions.$inferInsert.metadata>;
    await db.insert(creditWallets).values({ id: walletId });
    try {
      await db.insert(providerGenerationAttempts).values({
        id,
        apiProvider: ApiProvider.OPENROUTER,
        generationId: providerJobId,
        startedAt: endedAt,
        endedAt,
        createdAt: endedAt,
      });
      await db.insert(creditTransactions).values([
        { ...debit, metadata: { ...evidence, upstreamCostUsd: 0.125 } },
        { ...debit, metadata: { ...evidence, upstreamCostUsd: 0.0625 } },
        {
          ...debit,
          metadata: { ...evidence, billingBasis: "token_price", upstreamCostUsd: 1 },
        },
        {
          ...debit,
          metadata: { ...evidence, upstreamCostUsd: 1 },
          providerJobId: `${providerJobId}-unmatched`,
        },
      ]);
      expect(await loadOpenRouterReceiptCost(from, to)).toBe(0.1875);

      await db
        .update(providerGenerationAttempts)
        .set({ costSource: "generation-lookup", providerCostUsd: 0.1875 })
        .where(eq(providerGenerationAttempts.id, id));
      expect(await loadOpenRouterReceiptCost(from, to)).toBe(0.1875);
    } finally {
      await db
        .delete(creditTransactions)
        .where(eq(creditTransactions.walletId, walletId));
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
      await db
        .delete(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, id));
    }
  });

  it("reconciles daily OpenRouter activity through the finance alerts and skips a missing key", async () => {
    const day = "2031-03-03";
    const model = "deepseek/deepseek-v4.1-flash";
    const walletId = crypto.randomUUID();
    await db.insert(creditWallets).values({ id: walletId });
    try {
      await db.insert(creditTransactions).values({
        walletId,
        type: CreditTransactionType.USAGE,
        modelId: ChatModelId.DEEPSEEK_V4_1_FLASH,
        amount: -10,
        balanceAfter: 0,
        metadata: { cost: 10, apiProvider: ApiProvider.OPENROUTER, upstreamCostUsd: 0.1 },
        createdAt: new Date(day),
      });
      const missingKey = await ingest(IngestScope.ALL, true);
      expect(missingKey.openRouterActivity).toBeUndefined();
      expect(httpCalls.some((url) => url.includes("/api/v1/activity"))).toBe(false);

      let hasActivity = false;
      FinanceRepository.deps = {
        ...testDeps,
        openRouterActivityKey: () => "fixture-key",
        http: async (request) => {
          if (request.url.startsWith("https://openrouter.ai/api/v1/keys/")) {
            const hash = new URL(request.url).pathname.slice("/api/v1/keys/".length);
            expect(hash).toMatch(/^[a-f0-9]{64}$/);
            expect(request.headers["Authorization"]).toBe("Bearer fixture-key");
            return { status: 200, json: { data: { hash } } };
          }
          if (!request.url.includes("/api/v1/activity")) {
            return await mockHttp(request);
          }
          const query = new URL(request.url).searchParams;
          expect(query.get("date")).toBe(day);
          expect(query.get("api_key_hash")).toMatch(/^[a-f0-9]{64}$/);
          expect(request.headers["Authorization"]).toBe("Bearer fixture-key");
          return {
            status: 200,
            json: {
              data: hasActivity
                ? openRouterActivity.data.map((item) => ({
                    ...item,
                    date: day,
                    model,
                    model_permaslug: "deepseek/deepseek-v4.1-flash-1017",
                  }))
                : [],
            },
          };
        },
      };
      const findGap = (result: FinanceIngestResponseOutput) =>
        result.alerts.find(({ subject }) => subject === `OpenRouter ${model}`);
      const emptyActivity = await ingest(IngestScope.ALL, true);
      expect(emptyActivity.openRouterActivity).toEqual({
        status: "failed",
        httpStatus: null,
      });
      expect(findGap(emptyActivity)).toBeUndefined();

      hasActivity = true;
      const dryRun = await ingest(IngestScope.ALL, true);
      expect(dryRun.openRouterActivity).toMatchObject({
        status: "ok",
        rows: [{ day, model, providerUsd: 0.015, ledgerUsd: 0.1, outsideTolerance: true }],
      });
      expect(findGap(dryRun)?.delivery).toBe("dry-run");
      expect(mails).toHaveLength(0);

      const first = await ingest(IngestScope.ALL);
      expect(findGap(first)).toMatchObject({ severity: AlertSeverity.WARNING, delivery: "sent" });
      expect(findGap(await ingest(IngestScope.ALL))?.delivery).toBe("suppressed");
      const reconciliationMail = mails.filter(({ subject }) => subject.includes("OpenRouter") && subject.includes("Billing gap"));
      expect(reconciliationMail).toHaveLength(1);
      expect(reconciliationMail[0]?.subject).not.toContain(model);
      expect(reconciliationMail[0]?.text).toContain("-$0.0850");
    } finally {
      await db.delete(creditTransactions).where(eq(creditTransactions.walletId, walletId));
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
    }
  });

  it("prices API-less providers from the usage log and keeps going", async () => {
    veniceBalance = null;
    const data = await ingest(IngestScope.BALANCES);
    const uncensored = data.sources.find(
      (s) => s.source === FinanceSource.UNCENSORED_AI,
    );
    // No balance API: tracked from our own usage log instead of skipped.
    expect(uncensored?.status).toBe(SourceRunStatus.OK);
    expect(uncensored?.fallback).toBe(true);
    expect(uncensored?.reason).toContain("usage log");
    expect(uncensored?.spendUsd).toBeNull();
    const freedom = data.sources.find(
      (s) => s.source === FinanceSource.FREEDOM_GPT,
    );
    expect(freedom?.status).toBe(SourceRunStatus.OK);
    expect(freedom?.fallback).toBe(true);
    expect(freedom?.reason).toContain("$0.08/call");
    // No HTTP attempt was made for them
    expect(
      httpCalls.some(
        (u) => u.includes("uncensored") || u.includes("freedomgpt"),
      ),
    ).toBe(false);

    const or = data.sources.find((s) => s.source === FinanceSource.OPENROUTER);
    expect(or?.status).toBe(SourceRunStatus.OK);
    // Balance is the shared account wallet (500 - 140 account-wide usage)...
    expect(or?.balanceUsd).toBe(360);
    // ...but spend is THIS key's usage counter, never the account-wide total.
    expect(httpCalls.some((u) => u.includes("openrouter.ai/api/v1/key"))).toBe(
      true,
    );
    const [orSnap] = await db
      .select()
      .from(financeProviderSnapshots)
      .where(
        and(
          eq(financeProviderSnapshots.provider, FinanceSource.OPENROUTER),
          eq(
            financeProviderSnapshots.bucketAt,
            new Date(Date.UTC(2031, 2, 4, 12)),
          ),
        ),
      );
    expect(orSnap?.cumulativeUsageUsd).toBe(100);
    // A failing provider (Venice 500) is recorded, not thrown
    const venice = data.sources.find((s) => s.source === FinanceSource.VENICE);
    expect(venice?.status).toBe(SourceRunStatus.FAILED);
    expect(venice?.reason).toBe("HTTP 500");
    // A provider without a key is skipped
    const gab = data.sources.find((s) => s.source === FinanceSource.GAB);
    expect(gab?.status).toBe(SourceRunStatus.SKIPPED);
    expect(gab?.reason).toBe("no API key configured");
  });

  it("estimates interval spend from mixed-price provider debits and absorbed costs", async () => {
    await db.insert(financeProviderSnapshots).values({
      provider: FinanceSource.UNCENSORED_AI,
      bucketAt: new Date(Date.UTC(2031, 2, 4, 11)),
      capturedAt: new Date(Date.UTC(2031, 2, 4, 11, 30)),
      balanceUsd: null,
      balanceNative: 10,
      unit: "calls",
      cumulativeUsageUsd: 0.5,
      spendUsd: null,
      elapsedHours: null,
    });
    ledgerBreakdown = {
      ...EMPTY_LEDGER_BREAKDOWN,
      calls: 20,
      upstreamCostUsd: 1.17,
      absorbedCostUsd: 0.35,
    };
    const data = await ingest(IngestScope.BALANCES);
    const uncensored = data.sources.find(
      (s) => s.source === FinanceSource.UNCENSORED_AI,
    );
    expect(uncensored?.spendUsd).toBeCloseTo(1.52);
    const [stored] = await db
      .select()
      .from(financeProviderSnapshots)
      .where(
        and(
          eq(financeProviderSnapshots.provider, FinanceSource.UNCENSORED_AI),
          eq(
            financeProviderSnapshots.bucketAt,
            new Date(Date.UTC(2031, 2, 4, 12)),
          ),
        ),
      );
    expect(stored?.balanceNative).toBeNull();
    expect(stored?.cumulativeUsageUsd).toBeNull();
    expect(stored?.spendEvidence).toBe("usage-estimate");
  });

  it("mails the uncensored.ai API key balance below $10 and escalates below $3", async () => {
    // A legacy credit override must not be interpreted as a USD floor.
    await db.execute(sql`
      insert into ${financeThresholds} (key, value, enabled)
      values ('enums.threshold.uncensoredAiLowBalanceCredits', 100, true)
    `);
    let remaining = 200;
    FinanceRepository.deps = {
      ...testDeps,
      apiKey: (): undefined => undefined,
      ...uncensoredDashboardDeps(() => ({
        wallet: 250,
        remaining,
        allocated: 200,
      })),
      recipients: (): string[] => [...FINANCE_CONFIG.alertRecipients],
      lowBalanceExtraRecipients: (): string[] => [
        "owner@example.com",
        "HI@unbottled.ai",
        "OWNER@example.com",
        "backup@example.com",
      ],
    };

    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([]);
    // An alert under the retired credit floor must not suppress the new policy.
    await db
      .update(financeSourceStatus)
      .set({
        lowBalanceSeverity: AlertSeverity.WARNING,
        lowBalanceFloorUsd: null,
      })
      .where(eq(financeSourceStatus.source, FinanceSource.UNCENSORED_AI));
    remaining = 199;
    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([
      expect.objectContaining({
        subject: FinanceSource.UNCENSORED_AI,
        severity: AlertSeverity.WARNING,
        delivery: "sent",
      }),
    ]);
    const expectedRecipients = [
      "hi@unbottled.ai",
      "thea@unbottled.ai",
      "owner@example.com",
      "backup@example.com",
    ];
    expect(mails.map((mail) => mail.to)).toEqual(expectedRecipients);
    for (const mail of mails) {
      expect(mail.subject).toStartWith("[finance] WARNING:");
      expect(mail.text).toContain("Balance: $9.95");
      expect(mail.text).toContain("Balance: 199");
      expect(mail.text).toContain("Threshold: $10.00");
    }

    remaining = 60;
    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([
      expect.objectContaining({
        severity: AlertSeverity.WARNING,
        delivery: "suppressed",
      }),
    ]);
    remaining = 59;
    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([
      expect.objectContaining({
        severity: AlertSeverity.CRITICAL,
        delivery: "sent",
      }),
    ]);
    const criticalMails = mails.slice(expectedRecipients.length);
    expect(criticalMails.map((mail) => mail.to)).toEqual(expectedRecipients);
    for (const mail of criticalMails) {
      expect(mail.subject).toStartWith("[finance] CRITICAL:");
      expect(mail.text).toContain("Balance: $2.95");
      expect(mail.text).toContain("Balance: 59");
      expect(mail.text).toContain("Threshold: $3.00");
    }
    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([
      expect.objectContaining({ delivery: "suppressed" }),
    ]);
    expect(mails).toHaveLength(expectedRecipients.length * 2);
  });

  it("reads uncensored.ai live again before a low-balance mail and skips it after a top-up", async () => {
    // The run reads 100 credits on the key; Max assigns a top-up before the
    // mail goes out, so the recheck sees 1,100 and nothing is sent.
    let walletReads = 0;
    FinanceRepository.deps = {
      ...testDeps,
      apiKey: (): undefined => undefined,
      ...uncensoredDashboardDeps(() => {
        walletReads += 1;
        return walletReads === 1
          ? { wallet: 0, remaining: 100, allocated: 200 }
          : { wallet: 0, remaining: 1100, allocated: 1200 };
      }),
    };
    const recovered = await ingest(IngestScope.BALANCES);
    expect(walletReads).toBeGreaterThan(1);
    expect(
      recovered.alerts.filter((a) => a.subject === FinanceSource.UNCENSORED_AI),
    ).toEqual([]);
    expect(mails).toHaveLength(0);
    const [state] = await db
      .select({ severity: financeSourceStatus.lowBalanceSeverity })
      .from(financeSourceStatus)
      .where(eq(financeSourceStatus.source, FinanceSource.UNCENSORED_AI));
    expect(state?.severity ?? null).toBeNull();
  });

  it("names unassigned uncensored.ai wallet credits instead of asking for a top-up", async () => {
    FinanceRepository.deps = {
      ...testDeps,
      apiKey: (): undefined => undefined,
      ...uncensoredDashboardDeps(() => ({
        wallet: 1000,
        remaining: 136,
        allocated: 9920,
      })),
    };
    const result = await ingest(IngestScope.BALANCES);
    const alert = result.alerts.find(
      (a) => a.subject === FinanceSource.UNCENSORED_AI,
    );
    expect(alert?.delivery).toBe("sent");
    expect(alert?.message).toContain(
      "136 credits ($6.80) remaining on active API keys, below $10.00",
    );
    expect(alert?.message).toContain(
      "1000 bought credits ($50.00) sit unassigned in the account wallet: assign them to the active API key, no top-up needed.",
    );
    expect(alert?.message).not.toContain("top-up settings");
  });

  it.each([
    { wallet: 0, refreshed: 1237, message: null },
    {
      wallet: 1000,
      refreshed: 237,
      message: "balance of $11.85 on active API keys will last about 3.12 hours",
    },
  ])("rechecks uncensored.ai runway with $wallet wallet credits", async ({
    wallet,
    refreshed,
    message,
  }) => {
    await db.insert(financeProviderSnapshots).values({
      provider: FinanceSource.UNCENSORED_AI,
      bucketAt: new Date(Date.UTC(2031, 2, 4, 11)),
      capturedAt: new Date(Date.UTC(2031, 2, 4, 11, 30)),
      balanceUsd: (wallet + 313) * UNCENSORED_CREDIT_USD,
      balanceNative: wallet + 313,
      unit: UNCENSORED_CREDIT_UNIT,
      cumulativeUsageUsd: 687 * UNCENSORED_CREDIT_USD,
    });
    let reads = 0;
    FinanceRepository.deps = {
      ...testDeps,
      apiKey: (): undefined => undefined,
      ...uncensoredDashboardDeps(() => {
        const remaining = reads++ < 2 ? 237 : refreshed;
        return { wallet, remaining, allocated: remaining + 763 };
      }),
    };

    const result = await ingest(IngestScope.BALANCES);
    expect(reads).toBe(4);
    const runway = result.alerts.find(
      (alert) =>
        alert.subject === FinanceSource.UNCENSORED_AI &&
        alert.type === FinanceAlertType.LOW_BALANCE,
    );
    if (message === null) {
      expect(runway).toBeUndefined();
      expect(mails).toHaveLength(0);
    } else {
      expect(runway?.message).toContain(message);
      expect(mails.map((mail) => mail.text).join("\n")).toContain(
        "Assign the $50.00 in the account wallet to the active API key.",
      );
    }
  });

  it.each([
    {
      state: "healthy",
      triggerCents: 2500,
      failedAt: null,
      refreshed: false,
      alerts: false,
    },
    {
      state: "at the trigger",
      triggerCents: 3050,
      failedAt: null,
      refreshed: false,
      alerts: false,
    },
    {
      state: "below the trigger",
      triggerCents: 3100,
      failedAt: null,
      refreshed: false,
      alerts: true,
    },
    {
      state: "failed",
      triggerCents: 2500,
      failedAt: "2031-03-04T11:40:00Z",
      refreshed: false,
      alerts: true,
    },
    {
      state: "disabled",
      triggerCents: null,
      failedAt: null,
      refreshed: false,
      alerts: true,
    },
    {
      state: "recovered during recheck",
      triggerCents: 2500,
      failedAt: "2031-03-04T11:40:00Z",
      refreshed: true,
      alerts: false,
    },
  ])("judges OpenUncensored runway with auto top-up $state", async ({
    triggerCents,
    failedAt,
    refreshed,
    alerts,
  }) => {
    const provider = FinanceSource.OPEN_UNCENSORED;
    observedAt = new Date("2031-03-04T12:05:00Z");
    const capturedAt = new Date("2031-03-04T11:50:00Z");
    await db.insert(financeProviderSnapshots).values({
      provider,
      bucketAt: new Date("2031-03-04T11:00:00Z"),
      capturedAt,
      balanceUsd: 31.91,
      balanceNative: 31.91,
      unit: "usd",
    });
    let walletReads = 0;
    FinanceRepository.deps = {
      ...testDeps,
      apiKey: (source) => (source === provider ? "fixture-ou-key" : undefined),
      openUncensoredFundingEvidence: () => undefined,
      async http(request): Promise<HttpResult> {
        if (request.url !== "https://openuncensored.com/api/credits/balance") {
          return await mockHttp(request);
        }
        walletReads += 1;
        return {
          status: 200,
          json: {
            credits_cents: 3050,
            autopay:
              triggerCents === null
                ? null
                : {
                    threshold_cents: triggerCents,
                    amount_cents: 2500,
                    failed_at: refreshed && walletReads > 1 ? null : failedAt,
                  },
          },
        };
      },
    };

    const result = await ingest(IngestScope.BALANCES);
    const runway = result.alerts.find(
      (alert) =>
        alert.subject === provider && alert.type === FinanceAlertType.LOW_BALANCE,
    );
    if (alerts) {
      expect(runway?.message).toContain("will last about 5.41 hours");
    } else {
      expect(runway).toBeUndefined();
    }
    if (refreshed) {
      expect(walletReads).toBe(2);
    }
  });

  it("uses uncensored.ai's credit counter and falls back across a counter reset", async () => {
    await db.insert(financeThresholds).values({
      key: ThresholdKey.UNCENSORED_AI_LOW_BALANCE_USD,
      value: 2,
    });
    const previousCapture = new Date(Date.UTC(2031, 2, 4, 11, 30));
    await db.insert(financeProviderSnapshots).values({
      provider: FinanceSource.UNCENSORED_AI,
      bucketAt: new Date(Date.UTC(2031, 2, 4, 11)),
      capturedAt: previousCapture,
      balanceUsd: 3,
      balanceNative: 60,
      unit: UNCENSORED_CREDIT_UNIT,
      cumulativeUsageUsd: 2,
    });
    let allocatedCredits = 80;
    FinanceRepository.deps = {
      ...testDeps,
      ...uncensoredDashboardDeps(() => ({
        wallet: 5,
        remaining: 10,
        allocated: allocatedCredits,
      })),
      apiKey: (source): string | undefined =>
        source === FinanceSource.UNCENSORED_AI
          ? undefined
          : testDeps.apiKey(source),
      usageLedger: {
        ...testDeps.usageLedger,
        async usageBreakdown(providers, from, to): Promise<LedgerUsageBreakdown> {
          expect(providers).toEqual([ApiProvider.UNCENSORED_AI]);
          expect({ from, to }).toEqual({ from: previousCapture, to: NOW });
          return { ...EMPTY_LEDGER_BREAKDOWN, calls: 3, upstreamCostUsd: 0.15 };
        },
      },
    };
    const result = await ingest(IngestScope.BALANCES);
    expect(
      result.sources.find(
        (source) => source.source === FinanceSource.UNCENSORED_AI,
      ),
    ).toMatchObject({ balanceUsd: 0.75, spendUsd: 1.5, fallback: false });
    expect(result.alerts).toContainEqual(
      expect.objectContaining({
        subject: FinanceSource.UNCENSORED_AI,
        severity: AlertSeverity.CRITICAL,
        type: FinanceAlertType.LOW_BALANCE,
        message: expect.stringContaining(
          "10 credits ($0.50) remaining on active API keys, below $0.60",
        ),
      }),
    );
    const status = await FinanceRepository.status(t, logger);
    expect(
      status.success &&
        status.data.sources.find(
          (source) => source.source === FinanceSource.UNCENSORED_AI,
        ),
    ).toMatchObject({ balanceNative: 15, fallback: false, lastSpendUsd: 1.5 });

    allocatedCredits = 20;
    const retry = await ingest(IngestScope.BALANCES);
    expect(
      retry.sources.find(
        (source) => source.source === FinanceSource.UNCENSORED_AI,
      ),
    ).toMatchObject({
      balanceUsd: 0.75,
      spendUsd: expect.closeTo(0.15),
      fallback: true,
      reason: expect.stringContaining("dashboard usage counter decreased"),
    });
  });

  it("raises a ledger spike as a WARNING usage spike with who / what", async () => {
    // $50 in ledgered spend over one hour exceeds the configured cap.
    await db.insert(financeProviderSnapshots).values({
      provider: FinanceSource.UNCENSORED_AI,
      bucketAt: new Date(Date.UTC(2031, 2, 4, 11)),
      capturedAt: new Date(Date.UTC(2031, 2, 4, 11, 30)),
      balanceUsd: null,
      balanceNative: 10,
      unit: "calls",
      cumulativeUsageUsd: 0.5,
      spendUsd: null,
      elapsedHours: null,
    });
    ledgerBreakdown = {
      calls: 1000,
      billedCredits: 6500,
      upstreamCostUsd: 50,
      packCredits: 6500,
      freeCredits: 0,
      walletCount: 1,
      topWallets: [{ wallet: "user u-payer", credits: 6500 }],
    };
    const data = await ingest(IngestScope.BALANCES, true);
    // Breakdown window = previous reading -> now (FreedomGPT shares the mock)
    expect(ledgerWindows).toContainEqual({
      from: new Date(Date.UTC(2031, 2, 4, 11, 30)),
      to: NOW,
    });
    const spike = data.alerts.find(
      (a) =>
        a.type === FinanceAlertType.SPEND_SPIKE &&
        a.subject === FinanceSource.UNCENSORED_AI,
    );
    expect(spike?.severity).toBe(AlertSeverity.WARNING);
    expect(spike?.message).toContain("Usage spike on uncensored.ai");
    expect(spike?.message).toContain("user u-payer 100%");
    expect(spike?.message).not.toMatch(/compromise/i);
  });

  it("the live usage ledger breakdown query runs and adds up", async () => {
    const all = await defaultFinanceDeps.usageLedger.usageBreakdown(
      [ApiProvider.UNCENSORED_AI],
      new Date(Date.UTC(2020, 0, 1)),
      new Date(Date.UTC(2100, 0, 1)),
    );
    expect(all.calls).toBeGreaterThanOrEqual(0);
    expect(all.packCredits + all.freeCredits).toBeCloseTo(all.billedCredits, 1);
    expect(all.topWallets.length).toBeLessThanOrEqual(
      Math.min(all.walletCount, 3),
    );
    const none = await defaultFinanceDeps.usageLedger.usageBreakdown(
      [ApiProvider.UNCENSORED_AI],
      FUTURE,
      new Date(FUTURE.getTime() + 1000),
    );
    expect(none).toEqual({
      calls: 0,
      billedCredits: 0,
      upstreamCostUsd: 0,
      estimatedUpstreamCostUsd: 0,
      absorbedCostUsd: 0,
      inFlightHoldCostUsd: 0,
      packCredits: 0,
      freeCredits: 0,
      walletCount: 0,
      topWallets: [],
    });
  });

  it.each([
    { saleMinor: 800, expectedNetSales: 8.64 },
    { saleMinor: 0, expectedNetSales: 0 },
  ])(
    "waits for the revenue pull before alerting with net sales of $expectedNetSales",
    async ({ saleMinor, expectedNetSales }) => {
      const dayStart = new Date(Date.UTC(2031, 2, 3));
      const walletId = crypto.randomUUID();
      await db.insert(creditWallets).values({ id: walletId });
      try {
        await db.insert(creditTransactions).values({
          walletId,
          type: CreditTransactionType.USAGE,
          amount: -1839,
          balanceAfter: 0,
          createdAt: dayStart,
        });
        await db.insert(financeProviderSnapshots).values(
          Array.from(Array<undefined>(24).keys(), (hour) => {
            const bucketAt = new Date(
              dayStart.getTime() + hour * FINANCE_CONFIG.hourMs,
            );
            return {
              provider: FinanceSource.OPENROUTER,
              bucketAt,
              capturedAt: bucketAt,
              spendUsd: hour === 0 ? 15.41 : 0,
            };
          }),
        );
        await db
          .update(financeSourceStatus)
          .set({ lastOkAt: new Date(Date.UTC(2031, 2, 3, 6)) })
          .where(
            inArray(financeSourceStatus.source, [
              FinanceSource.STRIPE,
              FinanceSource.NOWPAYMENTS,
            ]),
          );

        observedAt = new Date(Date.UTC(2031, 2, 4, 0, 2));
        const beforeRevenue = await ingest(IngestScope.BALANCES);
        expect(
          beforeRevenue.alerts.find(
            (alert) => alert.type === FinanceAlertType.THIN_MARGIN,
          ),
        ).toBeUndefined();

        FinanceRepository.deps = {
          ...testDeps,
          stripePort: (): StripeLedgerPort => ({
            ...stripePort,
            async listBalanceTransactions(): ReturnType<
              StripeLedgerPort["listBalanceTransactions"]
            > {
              return saleMinor === 0
                ? []
                : [
                    {
                      id: "txn_closed_day",
                      reportingCategory: "charge",
                      amount: saleMinor,
                      fee: 0,
                      currency: "eur",
                      createdUnix: dayStart.getTime() / 1000 + 3600,
                    },
                  ];
            },
          }),
        };
        observedAt = new Date(Date.UTC(2031, 2, 4, 6));
        const afterRevenue = await ingest(IngestScope.REVENUE);
        const margin = afterRevenue.alerts.find(
          (alert) => alert.type === FinanceAlertType.THIN_MARGIN,
        );
        expect(margin).toMatchObject({
          severity: AlertSeverity.WARNING,
          delivery: "sent",
        });
        expect(margin?.message).toContain(
          `16.2% (floor 20%). Credits billed $18.39, net sales $${expectedNetSales.toFixed(2)}`,
        );

        const dryRun = await ingest(IngestScope.BALANCES, true);
        expect(
          dryRun.days.find((day) => day.day === "2031-03-03")?.netRevenueUsd,
        ).toBe(expectedNetSales);
      } finally {
        await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
      }
    },
  );

  it("is idempotent: a re-run in the same hour keeps one snapshot", async () => {
    await ingest(IngestScope.BALANCES);
    await ingest(IngestScope.BALANCES);
    const rows = await db
      .select()
      .from(financeProviderSnapshots)
      .where(
        and(
          gte(financeProviderSnapshots.bucketAt, FUTURE),
          like(financeProviderSnapshots.provider, "enums.source.openrouter"),
        ),
      );
    expect(rows).toHaveLength(1);
  });

  it("stores revenue idempotently by Stripe object id and rolls up margin", async () => {
    await seedPreviousReading(90);
    openRouterUsage = 90;
    await ingest(IngestScope.ALL);
    const second = await ingest(IngestScope.ALL);

    const events = await db
      .select()
      .from(financeRevenueEvents)
      .where(gte(financeRevenueEvents.occurredAt, FUTURE));
    // charge, refund, dispute, payout, fee, cancellation
    expect(events).toHaveLength(6);

    const snaps = await db
      .select()
      .from(financeRevenueSnapshots)
      .where(gte(financeRevenueSnapshots.day, FUTURE));
    expect(snaps).toHaveLength(1);
    expect(snaps[0]?.grossUsd).toBe(100);
    expect(snaps[0]?.refundsUsd).toBe(20);
    expect(snaps[0]?.disputesUsd).toBe(10);
    expect(snaps[0]?.netUsd).toBe(70);
    expect(snaps[0]?.payoutsUsd).toBe(50);
    // charge fee $3.20 + dispute fee $15 + account fee row $1
    expect(snaps[0]?.feesUsd).toBe(19.2);
    expect(snaps[0]?.cancellationCount).toBe(1);

    const day = second.days.find((d) => d.day === "2031-03-03");
    expect(day?.netRevenueUsd).toBe(70);
    expect(day?.processorFeesUsd).toBe(19.2);
    const stripe = second.sources.find(
      (s) => s.source === FinanceSource.STRIPE,
    );
    expect(stripe?.fallback).toBe(false);
    const rollups = await db
      .select()
      .from(financeDailyRollups)
      .where(gte(financeDailyRollups.day, FUTURE));
    expect(rollups.map((r) => r.netRevenueUsd).toSorted()).toEqual([0, 70]);
  });

  it("falls back to the local sales ledger when a processor API key is missing", async () => {
    // No Stripe / NOWPayments API key: the run must not skip revenue. It reads
    // our own succeeded payments instead (none in this 2031 window) and stays OK.
    FinanceRepository.deps = {
      ...testDeps,
      stripePort: (): null => null,
      nowPaymentsPort: (): null => null,
    };
    try {
      const data = await ingest(IngestScope.REVENUE);
      const stripe = data.sources.find(
        (s) => s.source === FinanceSource.STRIPE,
      );
      expect(stripe?.status).toBe(SourceRunStatus.OK);
      expect(stripe?.reason).toContain("FALLBACK: local sales ledger");
      expect(stripe?.fallback).toBe(true);
      expect(stripe?.events).toBe(0);
      const np = data.sources.find(
        (s) => s.source === FinanceSource.NOWPAYMENTS,
      );
      expect(np?.status).toBe(SourceRunStatus.OK);
      expect(np?.fallback).toBe(true);
      expect(np?.reason).toContain("NOWPAYMENTS_EMAIL + NOWPAYMENTS_PASSWORD");
      // The flag is persisted so finance-status and the digest show it too.
      const [npStatus] = await db
        .select()
        .from(financeSourceStatus)
        .where(eq(financeSourceStatus.source, FinanceSource.NOWPAYMENTS));
      expect(npStatus?.lastFallback).toBe(true);
    } finally {
      FinanceRepository.deps = testDeps;
    }
  });

  it("counts real succeeded payments as revenue, excluding pending / failed", async () => {
    // Seed real sales in the test window: two succeeded USD charges ($25 + $50),
    // one pending ($20, must NOT count), one EUR charge (FX -> USD), one refund.
    const day = new Date(Date.UTC(2031, 2, 3, 15));
    await insertPayment(
      customerId,
      "25.00",
      "USD",
      PaymentStatus.SUCCEEDED,
      day,
    );
    const okB = await insertPayment(
      customerId,
      "50.00",
      "USD",
      PaymentStatus.SUCCEEDED,
      day,
    );
    await insertPayment(customerId, "20.00", "USD", PaymentStatus.PENDING, day);
    await insertPayment(
      customerId,
      "10.00",
      "EUR",
      PaymentStatus.SUCCEEDED,
      day,
    );
    await insertRefund(customerId, okB, "5.00", "USD", day);

    // Realistic prod shape: the Stripe key is set but the connected account
    // returns no charges (empty / test account), so revenue must come from our
    // own succeeded payments via reconciliation.
    FinanceRepository.deps = {
      ...testDeps,
      stripePort: (): StripeLedgerPort => ({
        listBalanceTransactions: async (): Promise<[]> => [],
        listCancellations: async (): Promise<[]> => [],
      }),
      nowPaymentsPort: (): null => null,
    };
    try {
      const data = await ingest(IngestScope.REVENUE);
      const stripe = data.sources.find(
        (s) => s.source === FinanceSource.STRIPE,
      );
      expect(stripe?.status).toBe(SourceRunStatus.OK);
      // 2 USD charges + 1 EUR charge + 1 refund = 4 events; pending excluded.
      expect(stripe?.events).toBe(4);
      // API said nothing while our ledger has sales: flagged, not silent.
      expect(stripe?.fallback).toBe(true);

      const snap = await db
        .select()
        .from(financeRevenueSnapshots)
        .where(gte(financeRevenueSnapshots.day, FUTURE));
      expect(snap).toHaveLength(1);
      // 25 + 50 USD + 10 EUR * 1.08 = 85.80 gross; refund 5; net 80.80.
      expect(snap[0]?.grossUsd).toBe(85.8);
      expect(snap[0]?.refundsUsd).toBe(5);
      expect(snap[0]?.netUsd).toBe(80.8);
      expect(snap[0]?.paymentCount).toBe(3);

      const rolled = data.days.find((d) => d.day === "2031-03-03");
      expect(rolled?.netRevenueUsd).toBe(80.8);
    } finally {
      FinanceRepository.deps = testDeps;
      await db
        .delete(paymentRefunds)
        .where(gte(paymentRefunds.createdAt, FUTURE));
      await db
        .delete(paymentTransactions)
        .where(gte(paymentTransactions.createdAt, FUTURE));
    }
  });

  it("backfills a past day from the payment ledger and marks missing cost incomplete", async () => {
    // A real sale on a historical day that has NO provider cost snapshots.
    const sale = new Date(Date.UTC(2031, 2, 2, 15)); // 2031-03-02
    await insertPayment(
      customerId,
      "30.00",
      "USD",
      PaymentStatus.SUCCEEDED,
      sale,
    );
    // No processor API: the backfill falls back (flagged) to our own ledger.
    FinanceRepository.deps = {
      ...testDeps,
      stripePort: (): null => null,
      nowPaymentsPort: (): null => null,
    };
    try {
      const result = await FinanceRepository.ingest(
        {
          scope: IngestScope.ALL,
          dryRun: false,
          backfillFrom: "2031-03-01",
          backfillTo: "2031-03-03",
        },
        undefined,
        logger,
        t,
        defaultLocale,
      );
      if (!result.success) {
        return expect.unreachable(result.message);
      }
      // Three days recomputed; revenue reconstructed from the ledger.
      expect(result.data.days).toHaveLength(3);
      const day = result.data.days.find((d) => d.day === "2031-03-02");
      expect(day?.netRevenueUsd).toBe(30);
      // No cost snapshots that day: cost and margin are UNKNOWN, never a faked 0
      // or a false negative margin.
      expect(day?.costCoverage).toBe(CostCoverage.NONE);
      expect(day?.upstreamCostUsd).toBeNull();
      expect(day?.grossMarginUsd).toBeNull();

      // Persisted the same way.
      const [rollup] = await db
        .select()
        .from(financeDailyRollups)
        .where(eq(financeDailyRollups.day, new Date(Date.UTC(2031, 2, 2))));
      expect(rollup?.netRevenueUsd).toBe(30);
      expect(rollup?.upstreamCostUsd).toBeNull();
      expect(rollup?.grossMarginUsd).toBeNull();
      expect(rollup?.costCoverage).toBe(CostCoverage.NONE);
      // Backfill raises no alerts.
      expect(result.data.alertsRaised).toBe(0);
    } finally {
      FinanceRepository.deps = testDeps;
      await db
        .delete(paymentTransactions)
        .where(gte(paymentTransactions.createdAt, FUTURE));
    }
  });

  it("backfills settled Whop and NOWPayments charges and refunds once", async () => {
    const when = new Date(Date.UTC(2031, 2, 2, 15));
    const whopId = "pay_finance_full_refund";
    const cryptoId = "9876543210";
    const webhookIds = ["whop_refund_rf_finance", `${cryptoId}_refunded`];
    try {
      await db.insert(paymentTransactions).values([
        {
          provider: PaymentProvider.WHOP,
          providerPaymentIntentId: whopId,
          currency: "EUR",
          amount: "20.00",
          status: PaymentStatus.REFUNDED,
          createdAt: when,
        },
        {
          provider: PaymentProvider.NOWPAYMENTS,
          providerPaymentIntentId: cryptoId,
          currency: "USD",
          amount: "5.00",
          status: PaymentStatus.REFUNDED,
          createdAt: when,
        },
        {
          provider: PaymentProvider.WHOP,
          providerPaymentIntentId: "pay_finance_pending",
          currency: "USD",
          amount: "50.00",
          status: PaymentStatus.PENDING,
          createdAt: when,
        },
      ]);
      const refundFields = {
        eventType: "charge.refunded",
        processed: true,
        createdAt: when,
      };
      await db.insert(paymentWebhooks).values([
        {
          ...refundFields,
          providerEventId: webhookIds[0],
          data: JSON.stringify({
            id: "evt_finance",
            type: "refund.updated",
            data: {
              id: "rf_finance",
              status: "succeeded",
              amount: 24,
              payment: { id: whopId, total: 24, subtotal: 20 },
            },
          }),
        },
        {
          ...refundFields,
          providerEventId: webhookIds[1],
          data: JSON.stringify({
            payment_id: cryptoId,
            payment_status: "refunded",
          }),
        },
      ]);
      const backfill = (
        dryRun: boolean,
      ): Promise<ResponseType<FinanceIngestResponseOutput>> =>
        FinanceRepository.ingest(
          {
            scope: IngestScope.ALL,
            backfillFrom: "2031-03-02",
            backfillTo: "2031-03-02",
            dryRun,
          },
          undefined,
          logger,
          t,
          defaultLocale,
        );
      const events = (): Promise<
        (typeof financeRevenueEvents.$inferSelect)[]
      > =>
        db
          .select()
          .from(financeRevenueEvents)
          .where(
            and(
              gte(financeRevenueEvents.occurredAt, when),
              inArray(financeRevenueEvents.source, [
                FinanceSource.WHOP,
                FinanceSource.NOWPAYMENTS,
              ]),
            ),
          );
      const before = (await events()).length;
      const preview = await backfill(true);
      if (!preview.success) {
        return expect.unreachable(preview.message);
      }
      expect(preview.data.days[0]).toMatchObject({
        grossRevenueUsd: 26.6,
        refundsUsd: 26.6,
        netRevenueUsd: 0,
      });
      expect(await events()).toHaveLength(before);
      expect((await backfill(false)).success).toBe(true);
      expect((await backfill(false)).success).toBe(true);
      const stored = await events();
      expect(stored).toHaveLength(4);
      expect(stored).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            source: FinanceSource.WHOP,
            kind: RevenueEventKind.CHARGE,
            externalId: whopId,
            amountUsd: 21.6,
          }),
          expect.objectContaining({
            source: FinanceSource.WHOP,
            kind: RevenueEventKind.REFUND,
            externalId: "rf_finance",
            amountUsd: 21.6,
          }),
          expect.objectContaining({
            source: FinanceSource.NOWPAYMENTS,
            kind: RevenueEventKind.CHARGE,
            externalId: cryptoId,
            amountUsd: 5,
          }),
          expect.objectContaining({
            source: FinanceSource.NOWPAYMENTS,
            kind: RevenueEventKind.REFUND,
            externalId: cryptoId,
            amountUsd: 5,
          }),
        ]),
      );
    } finally {
      await db
        .delete(paymentWebhooks)
        .where(inArray(paymentWebhooks.providerEventId, webhookIds));
      await db
        .delete(paymentTransactions)
        .where(
          inArray(paymentTransactions.providerPaymentIntentId, [
            whopId,
            cryptoId,
            "pay_finance_pending",
          ]),
        );
    }
  });

  it("never double counts one sale seen by the local ledger and the Stripe API", async () => {
    // Prod regression: a backfill stored the sale under its payment_transactions
    // id, the live Stripe pull stored it again under the balance-transaction id,
    // and the day's revenue doubled. The window re-pull must replace, not add.
    const sale = new Date(Date.UTC(2031, 2, 3, 10));
    await insertPayment(
      customerId,
      "100.00",
      "USD",
      PaymentStatus.SUCCEEDED,
      sale,
    );
    try {
      FinanceRepository.deps = { ...testDeps, stripePort: (): null => null };
      await ingest(IngestScope.REVENUE);
      FinanceRepository.deps = testDeps;
      await ingest(IngestScope.REVENUE);
      const charges = await db
        .select()
        .from(financeRevenueEvents)
        .where(
          and(
            gte(financeRevenueEvents.occurredAt, FUTURE),
            eq(financeRevenueEvents.kind, "enums.eventKind.charge"),
          ),
        );
      expect(charges.map((c) => c.externalId)).toEqual(["txn_t1"]);
      const [snap] = await db
        .select()
        .from(financeRevenueSnapshots)
        .where(
          and(
            gte(financeRevenueSnapshots.day, FUTURE),
            eq(financeRevenueSnapshots.source, FinanceSource.STRIPE),
          ),
        );
      expect(snap?.grossUsd).toBe(100);
    } finally {
      FinanceRepository.deps = testDeps;
      await db
        .delete(paymentTransactions)
        .where(gte(paymentTransactions.createdAt, FUTURE));
    }
  });

  it("adds the flat-rate Gab plan to daily cost when its key is set", async () => {
    FinanceRepository.deps = {
      ...testDeps,
      apiKey: (source): string | undefined =>
        source === FinanceSource.GAB ? "test-key" : testDeps.apiKey(source),
    };
    try {
      await seedPreviousReading(90);
      openRouterUsage = 91;
      const data = await ingest(IngestScope.BALANCES);
      const today = data.days.find((d) => d.day === "2031-03-04");
      const [rollup] = await db
        .select()
        .from(financeDailyRollups)
        .where(eq(financeDailyRollups.day, new Date(Date.UTC(2031, 2, 4))));
      // $200/year = $16.67/month / 31 days in March = $0.54 per day, on top
      // of the measured spend.
      const spend = rollup?.perProviderSpend ?? {};
      expect(spend[FinanceSource.GAB]).toBe(0.54);
      const total = Object.values(spend).reduce((a, b) => a + b, 0);
      expect(today?.upstreamCostUsd).toBe(Math.round(total * 100) / 100);
      expect(today?.upstreamCostUsd ?? 0).toBeGreaterThanOrEqual(1.54);
    } finally {
      FinanceRepository.deps = testDeps;
    }
  });

  it("raises an unexplained-spend alert once, mails it, and dedups the repeat", async () => {
    veniceBalance = 100;
    // Previous reading one hour earlier at usage 100; now usage 190 = $90/h > $25/h cap
    await seedPreviousReading(100);
    openRouterUsage = 190;

    const first = await ingest(IngestScope.BALANCES);
    const spike = first.alerts.filter(
      (a) => a.type === FinanceAlertType.SPEND_SPIKE,
    );
    expect(spike).toHaveLength(1);
    expect(spike[0]?.delivery).toBe("sent");
    expect(spike[0]?.message).toContain("of this debit unexplained");
    // Hard cap and drain-vs-baseline both trip: two distinct alerts, two mails
    expect(mails).toHaveLength(2);
    expect(mails[0]?.to).toBe("ops@example.com");

    openRouterUsage = 260;
    const second = await ingest(IngestScope.BALANCES);
    const repeat = second.alerts.filter(
      (a) => a.type === FinanceAlertType.SPEND_SPIKE,
    );
    expect(repeat[0]?.delivery).toBe("suppressed");
    expect(second.alertsSuppressed).toBeGreaterThan(0);
    expect(mails).toHaveLength(2);

    const stored = await db
      .select()
      .from(financeAlerts)
      .where(gte(financeAlerts.createdAt, FUTURE));
    expect(
      stored.filter((a) => a.type === FinanceAlertType.SPEND_SPIKE),
    ).toHaveLength(1);
  });

  it("explains early OpenRouter debits only for locally recorded generations", async () => {
    await seedPreviousReading(100);
    openRouterUsage = 104.57787;
    const id = crypto.randomUUID();
    const generationId = `gen-vid-${id}`;
    const startedAt = new Date(Date.UTC(2031, 2, 4, 11, 45));
    let activityId = generationId;
    FinanceRepository.deps = {
      ...testDeps,
      openRouterActivityKey: () => "fixture-management-key",
      async http(request) {
        if (request.url !== "https://openrouter.ai/api/v1/analytics/query") {
          return await mockHttp(request);
        }
        return {
          status: 200,
          json: {
            data: {
              data: [{ generation_id: activityId, credits_usage: 4.577866942 }],
              metadata: { truncated: false },
            },
          },
        };
      },
    };
    try {
      await db.insert(providerGenerationAttempts).values({
        id,
        apiProvider: ApiProvider.OPENROUTER,
        generationId,
        startedAt,
        createdAt: startedAt,
      });
      const readDrain = async () =>
        (await ingest(IngestScope.BALANCES, true)).alerts.find(
          ({ type, subject }) =>
            type === FinanceAlertType.BALANCE_DRAIN &&
            subject === FinanceSource.OPENROUTER,
        );
      expect((await readDrain())?.message).toContain(
        "Provider receipts total $4.58",
      );
      activityId = "gen-unknown";
      expect((await readDrain())?.message).toContain(
        "of this debit unexplained",
      );
    } finally {
      await db.delete(providerGenerationAttempts).where(
        eq(providerGenerationAttempts.id, id),
      );
    }
  });

  it("reconciles only the covered share of a partial debit against the provider wallet", async () => {
    const walletId = crypto.randomUUID();
    const messageId = crypto.randomUUID();
    const at = new Date(Date.UTC(2041, 0, 1, 12));
    const apiProvider = ApiProvider.NANO_GPT;
    await db.insert(creditWallets).values({ id: walletId });
    try {
      await db.insert(creditTransactions).values({
        walletId,
        messageId,
        amount: -25,
        balanceAfter: 0,
        type: CreditTransactionType.USAGE,
        createdAt: at,
        metadata: {
          cost: 100,
          apiProvider,
          upstreamCostUsd: 1.5,
          fallbackCostUsd: 0.5,
          uncollectedCredits: 75,
          absorbedCostUsd: 1.5,
        },
      });
      await db.insert(providerGenerationAttempts).values({
        id: messageId,
        messageId,
        apiProvider,
        providerCostUsd: 1.5,
        absorptionReason: "wallet-shortfall",
        lookupState: "settled",
        ledgered: false,
        startedAt: at,
        nextLookupAt: at,
      });
      const ledger = await defaultFinanceDeps.usageLedger.usageBreakdown(
        [apiProvider], at, new Date(at.getTime() + 1000),
      );
      expect(ledger).toMatchObject({
        billedCredits: 25,
        upstreamCostUsd: 0.5,
        absorbedCostUsd: 1.5,
        estimatedUpstreamCostUsd: 0.125,
      });
    } finally {
      await db.delete(providerGenerationAttempts).where(eq(providerGenerationAttempts.id, messageId));
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
    }
  });

  it("includes live in-flight credit holds in usageBreakdown for the window", async () => {
    const at = new Date(Date.UTC(2031, 2, 4, 13, 0));
    const windowEnd = new Date(at.getTime() + 60_000);
    const liveHoldId = crypto.randomUUID();
    const expiredHoldId = crypto.randomUUID();
    const poolKey = `test-finance-hold-${liveHoldId}`;
    await db.insert(creditHolds).values([
      {
        id: liveHoldId,
        poolKey,
        amount: 221.824233,
        modelId: VideoGenModelId.WAN_3_0_UNCENSORED,
        createdAt: new Date(at.getTime() + 10_000),
        expiresAt: new Date(windowEnd.getTime() + 60_000),
      },
      {
        id: expiredHoldId,
        poolKey,
        amount: 100,
        modelId: VideoGenModelId.WAN_3_0_UNCENSORED,
        createdAt: new Date(at.getTime() + 5_000),
        expiresAt: new Date(windowEnd.getTime() - 1_000),
      },
    ]);
    try {
      const ledger = await defaultFinanceDeps.usageLedger.usageBreakdown(
        [ApiProvider.VENICE_AI],
        at,
        windowEnd,
      );
      expect(ledger.inFlightHoldCostUsd).toBeCloseTo(
        listedCreditsToProviderCostUsd(221.824233),
        6,
      );
    } finally {
      await db
        .delete(creditHolds)
        .where(eq(creditHolds.poolKey, poolKey));
    }
  });

  it("reconciles OpenRouter against its ledger window and still sends a later unexplained drain", async () => {
    veniceBalance = 100;
    const walletId = crypto.randomUUID();
    const start = new Date(Date.UTC(2031, 2, 4, 11, 30));
    const recordedCostUsd = 3.54;
    const recordedFallbackUsd = 0.5;
    const estimatedCostUsd =
      recordedFallbackUsd + listedCreditsToProviderCostUsd(260);
    const providerSpendUsd = recordedCostUsd + estimatedCostUsd;
    await db.insert(creditWallets).values({ id: walletId });
    try {
      const debit = {
        walletId,
        type: CreditTransactionType.USAGE,
        // A model whose primary route is OpenRouter: an old row without an
        // apiProvider is attributed through it.
        modelId: VideoGenModelId.WAN_3_0,
        balanceAfter: 0,
      };
      await db.insert(creditTransactions).values([
        {
          ...debit,
          amount: -500,
          createdAt: start,
          metadata: {
            cost: 500,
            apiProvider: ApiProvider.OPENROUTER,
            upstreamCostUsd: recordedCostUsd,
            fallbackCostUsd: recordedFallbackUsd,
          },
        },
        {
          ...debit,
          amount: -260,
          createdAt: start,
          metadata: { cost: 260 },
        },
        {
          ...debit,
          amount: -1000,
          createdAt: start,
          metadata: { cost: 1000, apiProvider: ApiProvider.UNBOTTLED },
        },
        {
          ...debit,
          amount: -1000,
          createdAt: new Date(start.getTime() - 1000),
          metadata: { cost: 1000, apiProvider: ApiProvider.OPENROUTER },
        },
        {
          ...debit,
          amount: -1000,
          createdAt: NOW,
          metadata: { cost: 1000, apiProvider: ApiProvider.OPENROUTER },
        },
      ]);
      const ledger = await defaultFinanceDeps.usageLedger.usageBreakdown(
        [ApiProvider.OPENROUTER],
        start,
        NOW,
      );
      expect(ledger).toMatchObject({
        upstreamCostUsd: expect.closeTo(providerSpendUsd),
        estimatedUpstreamCostUsd: expect.closeTo(estimatedCostUsd),
      });
      await seedPreviousReading(100);
      openRouterUsage = 100 + providerSpendUsd;

      const result = await ingest(IngestScope.BALANCES);
      const drain = result.alerts.find(
        (alert) => alert.type === FinanceAlertType.BALANCE_DRAIN,
      );
      expect(drain).toMatchObject({
        severity: AlertSeverity.WARNING,
        delivery: "sent",
      });
      expect(drain?.message).toContain(
        "Explained by our usage:",
      );
      expect(drain?.message).toContain(
        `$${providerSpendUsd.toFixed(2)} in provider costs`,
      );
      expect(drain?.message).toContain(`wallet ${walletId} 100%`);
      expect(ledgerWindows).toContainEqual({ from: start, to: NOW });

      const { t: de } = scopedTranslation.scopedT("de-DE");
      const status = await FinanceRepository.status(de, logger);
      expect(status.success).toBe(true);
      expect(
        status.success &&
          status.data.alerts.find(
            (alert) => alert.type === FinanceAlertType.BALANCE_DRAIN,
          )?.message,
      ).toContain("Unsere erfasste Nutzung erklärt die Abbuchung.");

      observedAt = new Date(NOW.getTime() + FINANCE_CONFIG.hourMs);
      openRouterUsage += 45;
      const next = await ingest(IngestScope.BALANCES);
      const unexplained = next.alerts.find(
        (alert) => alert.type === FinanceAlertType.BALANCE_DRAIN,
      );
      expect(unexplained).toMatchObject({
        severity: AlertSeverity.CRITICAL,
        delivery: "sent",
      });
      expect(unexplained?.message).toContain(
        "of this debit unexplained",
      );
    } finally {
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
    }
  });

  it("books provider spend once when an hour has four readings", async () => {
    await seedPreviousReading(100);
    // 11:30 -> 12:11, :26, :41, :56 -> 13:11, $1 of usage before each reading.
    for (const minutes of [11, 26, 41, 56, 71]) {
      observedAt = new Date(Date.UTC(2031, 2, 4, 12, minutes));
      openRouterUsage += 1;
      await ingest(IngestScope.BALANCES);
    }
    const rows = await db
      .select({
        bucketAt: financeProviderSnapshots.bucketAt,
        spendUsd: financeProviderSnapshots.spendUsd,
      })
      .from(financeProviderSnapshots)
      .where(
        and(
          eq(financeProviderSnapshots.provider, FinanceSource.OPENROUTER),
          gte(
            financeProviderSnapshots.bucketAt,
            new Date(Date.UTC(2031, 2, 4, 12)),
          ),
        ),
      )
      .orderBy(financeProviderSnapshots.bucketAt);
    expect(rows).toEqual([
      { bucketAt: new Date(Date.UTC(2031, 2, 4, 12)), spendUsd: 4 },
      { bucketAt: new Date(Date.UTC(2031, 2, 4, 13)), spendUsd: 1 },
    ]);
  });

  it("mails one credits-used-up alert per outage and never swallows the next one", async () => {
    const refuse = (minutes: number): ReturnType<
      typeof FinanceRepository.raiseProviderExhausted
    > =>
      FinanceRepository.raiseProviderExhausted(
        FinanceSource.VENICE,
        new Date(NOW.getTime() + minutes * 60_000),
        logger,
        defaultLocale,
      );
    veniceBalance = 0.4;
    // Both nodes see the first refusal at the same time.
    await Promise.all([refuse(0), refuse(0)]);
    expect(mails).toHaveLength(1);

    // Small calls still pass near zero: same outage, also after a long hold.
    veniceBalance = 0;
    ledgerBreakdown = { ...EMPTY_LEDGER_BREAKDOWN, upstreamCostUsd: 0.4 };
    expect(await refuse(3)).toBeNull();
    expect(await refuse(61)).toBeNull();
    expect(mails).toHaveLength(1);

    // $5 topped up and used up within ten minutes: a new outage.
    ledgerBreakdown = { ...EMPTY_LEDGER_BREAKDOWN, upstreamCostUsd: 5.4 };
    expect((await refuse(71))?.delivery).toBe("sent");
    expect(mails).toHaveLength(2);

    // Nobody tops up: it repeats after the 12 hour repeat window.
    ledgerBreakdown = EMPTY_LEDGER_BREAKDOWN;
    expect(await refuse(80)).toBeNull();
    expect((await refuse(71 + 12 * 60))?.delivery).toBe("sent");
    expect(mails).toHaveLength(3);
  });

  it("a dry run reports alerts but stores and sends nothing", async () => {
    await seedPreviousReading(100);
    openRouterUsage = 190;
    const data = await ingest(IngestScope.BALANCES, true);
    expect(data.dryRunResult).toBe(true);
    expect(
      data.alerts.some((a) => a.type === FinanceAlertType.SPEND_SPIKE),
    ).toBe(true);
    expect(mails).toHaveLength(0);
    const stored = await db
      .select()
      .from(financeAlerts)
      .where(gte(financeAlerts.createdAt, FUTURE));
    expect(stored).toHaveLength(0);
    const snaps = await db
      .select()
      .from(financeProviderSnapshots)
      .where(gte(financeProviderSnapshots.bucketAt, FUTURE));
    expect(snaps).toHaveLength(1); // only the seeded one
  });

  it("without a recipient the alert is still logged and recorded", async () => {
    FinanceRepository.deps = { ...testDeps, recipients: (): string[] => [] };
    try {
      await seedPreviousReading(100);
      openRouterUsage = 190;
      const data = await ingest(IngestScope.BALANCES);
      const spike = data.alerts.find(
        (a) => a.type === FinanceAlertType.SPEND_SPIKE,
      );
      expect(spike?.delivery).toContain("skipped: no recipient");
      expect(mails).toHaveLength(0);
    } finally {
      FinanceRepository.deps = testDeps;
    }
  });

  it("waits over an hour for NanoGPT and Venice auto top-ups", async () => {
    expect(await checkAutoTopUpBalances(9.75, 9.9, 0)).toEqual([]);
    expect(await checkAutoTopUpBalances(4.5, 3, 1, true)).toEqual([]);
    expect(await checkAutoTopUpBalances(4.5, 3, 1)).toEqual([]);
    expect(await checkAutoTopUpBalances(4.5, 3, 61)).toEqual([]);
    expect(mails).toHaveLength(0);

    expect(await checkAutoTopUpBalances(4.5, 3, 62)).toEqual([
      expect.objectContaining({
        subject: FinanceSource.NANO_GPT,
        severity: AlertSeverity.CRITICAL,
        delivery: "sent",
      }),
      expect.objectContaining({
        subject: FinanceSource.VENICE,
        severity: AlertSeverity.CRITICAL,
        delivery: "sent",
      }),
    ]);
    expect(
      (await checkAutoTopUpBalances(4.5, 3, 63)).map((alert) => alert.delivery),
    ).toEqual(["suppressed", "suppressed"]);

    // A recovery clears only this provider's low-balance streak.
    expect(await checkAutoTopUpBalances(5, 3, 64)).toEqual([
      expect.objectContaining({
        subject: FinanceSource.VENICE,
        delivery: "suppressed",
      }),
    ]);
    expect(await checkAutoTopUpBalances(4.9, 5, 65)).toEqual([]);
    expect(await checkAutoTopUpBalances(4.9, 5, 125)).toEqual([]);
    expect(await checkAutoTopUpBalances(4.9, 5, 126)).toEqual([
      expect.objectContaining({
        subject: FinanceSource.NANO_GPT,
        severity: AlertSeverity.CRITICAL,
        delivery: "sent",
      }),
    ]);
    expect(mails).toHaveLength(3);
  });

  it("waits for OpenRouter's grace period and resets it on recovery or a missed hour", async () => {
    expect(await checkOpenRouterBalance(4, 0)).toBeUndefined();
    expect(await checkOpenRouterBalance(4, 60)).toBeUndefined();
    expect(await checkOpenRouterBalance(4, 61, true)).toMatchObject({
      delivery: "dry-run",
    });
    expect(await checkOpenRouterBalance(4, 61)).toMatchObject({
      severity: AlertSeverity.CRITICAL,
      delivery: "sent",
    });
    expect(await checkOpenRouterBalance(4, 62)).toMatchObject({
      delivery: "suppressed",
    });
    expect(await checkOpenRouterBalance(5, 63)).toBeUndefined();
    expect(await checkOpenRouterBalance(4, 64)).toBeUndefined();
    expect(await checkOpenRouterBalance(4, 180)).toBeUndefined();
    expect(await checkOpenRouterBalance(4, 241)).toMatchObject({
      delivery: "sent",
    });
    expect(mails).toHaveLength(2);
  });

  it("uses the configured OpenRouter floor and grace period", async () => {
    await db.insert(financeThresholds).values([
      { key: ThresholdKey.OPENROUTER_AUTO_TOP_UP_FLOOR_USD, value: 7 },
      { key: ThresholdKey.OPENROUTER_AUTO_TOP_UP_GRACE_HOURS, value: 0.25 },
    ]);
    openRouterCredits = 146;
    expect((await ingest(IngestScope.BALANCES)).alerts).toHaveLength(0);
    observedAt = new Date(NOW.getTime() + 16 * 60_000);
    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([
      expect.objectContaining({
        severity: AlertSeverity.CRITICAL,
        subject: FinanceSource.OPENROUTER,
        message: expect.stringContaining("$6.00, below $7.00"),
        delivery: "sent",
      }),
    ]);
  });

  it("identifies which provider read timed out and leaves its snapshot untouched", async () => {
    FinanceRepository.deps = {
      ...testDeps,
      apiKey: (source): string | undefined =>
        source === FinanceSource.GAB ? "test-key" : testDeps.apiKey(source),
      async http(request): Promise<HttpResult> {
        if (request.url === "https://gab.ai/v1/credits") {
          return await Promise.reject(
            new DOMException("The operation timed out.", "TimeoutError"),
          );
        }
        return await mockHttp(request);
      },
    };
    const warn = spyOn(logger, "warn").mockImplementation(() => {});
    try {
      const result = await ingest(IngestScope.BALANCES);
      expect(result.sources.find((source) => source.source === FinanceSource.GAB))
        .toMatchObject({
          status: SourceRunStatus.FAILED,
          reason: "The operation timed out.",
        });
      expect(warn).toHaveBeenCalledWith(
        "[Finance] Provider balance failed",
        expect.objectContaining({
          provider: FinanceSource.GAB,
          providerStage: "balance",
          elapsedMs: expect.any(Number),
          errorName: "TimeoutError",
        }),
      );
      expect(
        await db.select({ id: financeProviderSnapshots.id })
          .from(financeProviderSnapshots)
          .where(
            and(
              eq(financeProviderSnapshots.provider, FinanceSource.GAB),
              gte(financeProviderSnapshots.bucketAt, FUTURE),
            ),
          ),
      ).toHaveLength(0);
    } finally {
      warn.mockRestore();
    }
  });

  it("tracks Gab credit charges over closed hours and alerts on its native balance", async () => {
    gabBalance = 150;
    await db.insert(financeThresholds).values({
      key: ThresholdKey.GAB_LOW_BALANCE_CREDITS,
      value: 200,
    });
    const bucketAt = new Date(Date.UTC(2031, 2, 4, 12));
    const endSeconds = bucketAt.getTime() / 1_000;
    const endDate = new Date(bucketAt.getTime() - 1_000).toISOString();
    const previousBucket = new Date(bucketAt.getTime() - FINANCE_CONFIG.hourMs);
    const startDate = previousBucket.toISOString();
    await db.insert(financeProviderSnapshots).values({
      provider: FinanceSource.GAB,
      bucketAt: previousBucket,
      capturedAt: previousBucket,
      unit: "gab-credits",
      spendNative: 0,
    });
    let usageCalls = 0;
    let failUsage = false;
    FinanceRepository.deps = {
      ...testDeps,
      apiKey: (source): string | undefined =>
        source === FinanceSource.GAB ? "test-key" : testDeps.apiKey(source),
      async http(request): Promise<HttpResult> {
        const url = new URL(request.url);
        if (url.origin !== "https://gab.ai" || url.pathname !== "/v1/usage") {
          return await mockHttp(request);
        }
        usageCalls += 1;
        expect(request.method).toBe("GET");
        expect(request.headers.Authorization).toBe("Bearer test-key");
        if (failUsage) {
          expect(url.searchParams.get("start_date")).toBe(
            bucketAt.toISOString(),
          );
          return { status: 503, json: null };
        }
        expect(url.searchParams.get("start_date")).toBe(startDate);
        expect(url.searchParams.get("end_date")).toBe(endDate);
        if (url.searchParams.get("before") === "cursor") {
          return {
            status: 200,
            json: {
              data: [{ created: endSeconds - 3_600, credits_used: 3 }],
              has_more: false,
            },
          };
        }
        return {
          status: 200,
          json: {
            data: [
              { created: endSeconds, credits_used: 99 },
              { created: endSeconds - 1, credits_used: 4 },
            ],
            has_more: true,
            last_id: "cursor",
          },
        };
      },
    };
    try {
      const result = await ingest(IngestScope.BALANCES);
      expect(usageCalls).toBe(2);
      expect(
        result.sources.find(({ source }) => source === FinanceSource.GAB),
      ).toMatchObject({
        balanceUsd: null,
        spendUsd: null,
        fallback: false,
        reason: expect.stringContaining("7 Gab credits charged"),
      });
      expect(result.alerts).toEqual([
        expect.objectContaining({
          subject: FinanceSource.GAB,
          severity: AlertSeverity.WARNING,
          message: expect.stringContaining("150 credits remaining, below 200"),
        }),
      ]);
      const status = await FinanceRepository.status(t, logger);
      expect(
        status.success &&
          status.data.sources.find(
            ({ source }) => source === FinanceSource.GAB,
          ),
      ).toMatchObject({ balanceNative: 150, lastSpendNative: 7 });

      failUsage = true;
      gabBalance = 40;
      observedAt = new Date(NOW.getTime() + FINANCE_CONFIG.hourMs);
      const duringOutage = await ingest(IngestScope.BALANCES);
      expect(duringOutage.alerts).toEqual([
        expect.objectContaining({
          subject: FinanceSource.GAB,
          severity: AlertSeverity.CRITICAL,
        }),
      ]);
      expect(
        duringOutage.sources.find(({ source }) => source === FinanceSource.GAB),
      ).toMatchObject({
        status: SourceRunStatus.OK,
        reason: expect.stringContaining("Gab usage unavailable (HTTP 503)"),
      });
    } finally {
      FinanceRepository.deps = testDeps;
    }
  });

  it.each([
    { balance: 15, ledgerSpend: 5, spend: 5, evidence: "usage-estimate" },
    { balance: 8, ledgerSpend: 12, spend: 12, evidence: "usage-estimate" },
    { balance: 5, ledgerSpend: 5.1, spend: 5, evidence: "balance-delta" },
  ])(
    "records $spend spend when a prepaid wallet ends the hour at $balance",
    async ({ balance, ledgerSpend, spend, evidence }) => {
      const start = new Date(NOW.getTime() - FINANCE_CONFIG.hourMs);
      const walletId = crypto.randomUUID();
      nanoGptBalance = balance;
      await db.insert(financeThresholds).values({
        key: ThresholdKey.HOURLY_SPEND_CAP_USD,
        value: 4,
      });
      await db.insert(financeProviderSnapshots).values({
        provider: FinanceSource.NANO_GPT,
        bucketAt: new Date(Date.UTC(2031, 2, 4, 11)),
        capturedAt: start,
        balanceUsd: 10,
      });
      await db.insert(creditWallets).values({ id: walletId });
      FinanceRepository.deps = {
        ...testDeps,
        usageLedger: defaultFinanceDeps.usageLedger,
      };
      try {
        const debit = {
          walletId,
          type: CreditTransactionType.USAGE,
          amount: -1_600,
          balanceAfter: 0,
        };
        // Both provider and capture-time boundaries matter. These are usage
        // rows only; a top-up hits the upstream wallet, not our credit ledger.
        const metadata = {
          cost: 1_600,
          apiProvider: ApiProvider.NANO_GPT,
          upstreamCostUsd: ledgerSpend,
        };
        await db.insert(creditTransactions).values([
          { ...debit, createdAt: start, metadata },
          { ...debit, createdAt: NOW, metadata },
          { ...debit, createdAt: new Date(start.getTime() - 1), metadata },
          {
            ...debit,
            createdAt: start,
            metadata: { ...metadata, apiProvider: ApiProvider.MODELSLAB },
          },
        ]);

        const first = await ingest(IngestScope.BALANCES);
        const retry = await ingest(IngestScope.BALANCES);
        for (const result of [first, retry]) {
          expect(
            result.sources.find(
              (source) => source.source === FinanceSource.NANO_GPT,
            ),
          ).toMatchObject({
            balanceUsd: balance,
            spendUsd: spend,
            fallback: evidence === "usage-estimate",
          });
        }
        const stored = await db
          .select()
          .from(financeProviderSnapshots)
          .where(
            and(
              eq(financeProviderSnapshots.provider, FinanceSource.NANO_GPT),
              eq(financeProviderSnapshots.capturedAt, NOW),
            ),
          );
        expect(stored).toMatchObject([
          { spendUsd: spend, spendEvidence: evidence },
        ]);
        expect(
          first.alerts.find(
            (alert) =>
              alert.subject === FinanceSource.NANO_GPT &&
              alert.type === FinanceAlertType.SPEND_SPIKE,
          ),
        ).toMatchObject({ severity: AlertSeverity.WARNING });
      } finally {
        await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
      }
    },
  );

  it.each([
    { posted: 2.4, billed: 2.4, severity: null },
    { posted: 12, billed: 12, severity: AlertSeverity.WARNING },
    { posted: 12, billed: 0, severity: AlertSeverity.CRITICAL },
  ])(
    "compares ModelsLab's $posted in posted debits to $billed in closed-day ledger usage",
    async ({ posted, billed, severity }) => {
      const { hourMs, dayMs } = FINANCE_CONFIG;
      const day = Date.UTC(2031, 2, 4);
      const next = new Date(day + dayMs);
      const provider = FinanceSource.MODELSLAB;
      const providerAlerts = (
        run: FinanceIngestResponseOutput,
      ): FinanceIngestResponseOutput["alerts"] =>
        run.alerts.filter((alert) => alert.subject === provider);
      FinanceRepository.deps = {
        ...testDeps,
        apiKey: (source): string | undefined =>
          source === provider ? "test-key" : undefined,
      };
      ledgerBreakdown = {
        ...EMPTY_LEDGER_BREAKDOWN,
        upstreamCostUsd: billed,
      };
      await db.insert(financeThresholds).values([
        { key: ThresholdKey.HOURLY_SPEND_CAP_USD, value: 0.4 },
        { key: ThresholdKey.DRAIN_MULTIPLIER, value: 3 },
      ]);
      const seedReadings = async (
        startHour: number,
        endHour: number,
        balanceAt: (hour: number) => number,
      ): Promise<void> => {
        const readings: (typeof financeProviderSnapshots.$inferInsert)[] = [];
        for (let hour = startHour; hour < endHour; hour += 1) {
          const at = day + hour * hourMs;
          readings.push({
            provider,
            bucketAt: new Date(at),
            capturedAt: new Date(at + hourMs / 2),
            balanceUsd: balanceAt(hour),
            // Legacy hourly ledger estimate before any wallet debit posts.
            ...(hour === 5
              ? { spendUsd: 30, spendEvidence: "usage-estimate" }
              : {}),
          });
        }
        await db.insert(financeProviderSnapshots).values(readings);
      };
      await seedReadings(-25, 12, (hour): number => (hour < -18 ? 100 : 97.6));
      for (const { hour, balance, observedDebit } of [
        { hour: 12, balance: 97.6 - posted / 2, observedDebit: posted / 2 },
        { hour: 13, balance: 117.6 - posted / 2, observedDebit: 0 },
        { hour: 14, balance: 117.6 - posted, observedDebit: posted / 2 },
      ]) {
        observedAt = new Date(day + (hour + 0.5) * hourMs);
        modelsLabBalance = balance;
        const run = await ingest(IngestScope.BALANCES);
        expect(providerAlerts(run)).toHaveLength(0);
        const source = run.sources.find((row) => row.source === provider);
        expect(source?.spendUsd).toBeCloseTo(observedDebit, 6);
        expect(source?.fallback).toBe(false);
      }
      expect(ledgerWindows).toEqual(
        Array.from({ length: 3 }, () => ({
          from: new Date(day - dayMs),
          to: new Date(day),
        })),
      );
      await seedReadings(15, 24, (): number => modelsLabBalance);

      ledgerWindows.length = 0;
      observedAt = new Date(next.getTime() + hourMs / 2);
      const alerts = providerAlerts(await ingest(IngestScope.BALANCES));
      expect(ledgerWindows).toEqual([{ from: new Date(day), to: next }]);
      if (severity === null) {
        expect(alerts).toHaveLength(0);
        return;
      }
      expect(alerts).toEqual([
        expect.objectContaining({
          type: FinanceAlertType.SPEND_SPIKE,
          severity,
          message: expect.stringContaining("$12.00 (daily cap $9.60)"),
        }),
        expect.objectContaining({
          type: FinanceAlertType.BALANCE_DRAIN,
          severity,
          message: expect.stringContaining("5.0× the daily average of $2.40"),
        }),
      ]);
      const [stored] = await db
        .select()
        .from(financeAlerts)
        .where(
          and(
            eq(financeAlerts.subject, provider),
            eq(financeAlerts.type, FinanceAlertType.BALANCE_DRAIN),
          ),
        );
      expect(stored?.metadata).toMatchObject({
        spendDay: "2031-03-04",
        spendUsd: posted,
        ledgerUpstreamCostUsd: billed,
        ledgerExplained: billed > 0,
      });
      observedAt = new Date(next.getTime() + 16 * hourMs);
      expect(
        providerAlerts(await ingest(IngestScope.BALANCES)).map(
          (alert) => alert.delivery,
        ),
      ).toEqual(["suppressed", "suppressed"]);
    },
  );

  it("reconciles daily OpenUncensored credits with actual funding and late deduplicated receipts", async () => {
    const provider = FinanceSource.OPEN_UNCENSORED;
    const open = new Date("2031-03-04T00:02:00Z");
    const close = new Date("2031-03-05T00:01:00Z");
    const posted = new Date("2031-03-05T00:03:00Z");
    const fundingAt = "2031-03-04T17:00:00Z";
    const walletId = crypto.randomUUID();
    let remaining = 12;
    let pending = 0.125;
    let creditsReads = 0;
    let funding: string | undefined;
    FinanceRepository.deps = {
      ...testDeps,
      apiKey: (source): string | undefined =>
        source === provider ? "fixture-ou-key" : undefined,
      openUncensoredFundingEvidence: (): string | undefined => funding,
      stripePort: (): null => null,
      async http(request): Promise<HttpResult> {
        if (request.url === "https://api.openuncensored.com/v1/credits") {
          creditsReads += 1;
          expect(request.headers.Authorization).toBe("Bearer fixture-ou-key");
          return {
            status: 200,
            json: {
              object: "credits",
              data: {
                remaining_usd: remaining,
                balance_usd: remaining + pending,
                pending_usage_usd: pending,
                currency: "usd",
              },
            },
          };
        }
        return {
          status: 200,
          json: {
            credits_cents: 4800,
            autopay: {
              amount_cents: 1000,
              threshold_cents: 1000,
              failed_at: fundingAt,
            },
          },
        };
      },
    };
    const providerAlert = (
      run: FinanceIngestResponseOutput,
    ): FinanceIngestResponseOutput["alerts"][number] | undefined =>
      run.alerts.find(
        ({ subject, type }) =>
          subject === provider && type === FinanceAlertType.BILLING_GAP,
      );
    await db.insert(creditWallets).values({ id: walletId });
    const previousOperatorLocale = cliEnv.VIBE_CLI_LOCALE;
    cliEnv.VIBE_CLI_LOCALE = "en-US";
    try {
      observedAt = open;
      const start = await ingest(IngestScope.BALANCES);
      expect(
        start.sources.find(({ source }) => source === provider),
      ).toMatchObject({
        balanceUsd: 48,
        reason: expect.stringContaining("auto top-up last charge FAILED"),
      });
      remaining = 15;
      pending = 0.375;
      observedAt = close;
      await ingest(IngestScope.BALANCES);
      await ingest(IngestScope.BALANCES);
      expect(creditsReads).toBe(2);

      const debit = {
        walletId,
        type: CreditTransactionType.USAGE,
        amount: -1_000,
        balanceAfter: 0,
        createdAt: posted,
      };
      const retryStartedAt = close.getTime() - 10_000;
      const attempt: UsageProviderRequest = {
        id: "ou-late-receipt",
        host: "host",
        usd: 6,
        billingBasis: "estimate",
        settlementMultiplier: 1.2,
        startedAt: retryStartedAt,
        endedAt: close.getTime() - 1,
        attempt: 1,
        status: 200,
        endedBy: "body",
        toolOutput: false,
      };
      const zeroReceipt: UsageProviderRequest = {
        ...attempt,
        id: "ou-exact-zero-receipt",
        usd: 0,
        billingBasis: "reported-cost",
        settlementMultiplier: 1,
        startedAt: close.getTime() - 20_000,
        endedAt: retryStartedAt,
        status: 500,
      };
      const metadata = {
        cost: 1_000,
        apiProvider: ApiProvider.OPENUNCENSORED,
        providerRequests: [zeroReceipt, attempt],
      };
      await db.insert(creditTransactions).values([
        { ...debit, metadata },
        { ...debit, metadata },
        {
          ...debit,
          metadata: {
            ...metadata,
            providerRequests: [
              { ...attempt, id: "ou-next-receipt", endedAt: close.getTime() },
            ],
          },
        },
      ]);

      observedAt = new Date("2031-03-05T06:00:00Z");
      const incomplete = await ingest(IngestScope.ALL);
      expect(providerAlert(incomplete)).toBeUndefined();
      expect(
        incomplete.sources.find(({ source }) => source === provider)?.reason,
      ).toContain("are unconfirmed");

      funding = JSON.stringify({
        from: "2031-03-04T00:00:00Z",
        to: "2031-03-05T00:30:00Z",
        adjustments: [{ id: "ou-funding-receipt", at: fundingAt, usd: 10 }],
      });
      const missingReceiptDebitId = crypto.randomUUID();
      await db.insert(creditTransactions).values({
        ...debit,
        id: missingReceiptDebitId,
        metadata: {
          ...metadata,
          providerRequests: [
            {
              ...attempt,
              id: null,
              status: null,
              endedBy: "transport-error",
              billingBasis: "no-charge-evidence",
              usd: 0,
            },
          ],
        },
      });
      const partial = await ingest(IngestScope.ALL, true);
      expect(providerAlert(partial)).toBeUndefined();
      expect(
        partial.sources.find(({ source }) => source === provider)?.reason,
      ).toContain("against $7.0000 in wallet spend (-14.29%)");
      await db
        .delete(creditTransactions)
        .where(eq(creditTransactions.id, missingReceiptDebitId));

      const dry = await ingest(IngestScope.ALL, true);
      expect(dry.dryRunResult).toBe(true);
      expect(providerAlert(dry)?.delivery).toBe("dry-run");
      const result = await ingest(IngestScope.ALL);
      expect(providerAlert(result)).toMatchObject({
        severity: AlertSeverity.WARNING,
        delivery: "sent",
        message: expect.stringContaining("-14.29%"),
      });
      expect(providerAlert(await ingest(IngestScope.ALL))?.delivery).toBe(
        "suppressed",
      );
      const reconciliation = mails.filter(({ text }) =>
        text.includes("OpenUncensored · Mar 4, 2031"),
      );
      expect(reconciliation).toHaveLength(1);
      expect(reconciliation[0]?.text).toContain("Provider cost: $7.0000");
      expect(reconciliation[0]?.text).toContain("Ledger cost: $6.0000");
      const stored = await db
        .select()
        .from(financeAlerts)
        .where(
          and(
            eq(financeAlerts.type, FinanceAlertType.BILLING_GAP),
            eq(financeAlerts.subject, provider),
            gte(financeAlerts.createdAt, FUTURE),
          ),
        );
      expect(stored).toHaveLength(1);
      expect(stored[0]?.metadata).toMatchObject({
        dryRun: false,
        from: open.toISOString(),
        to: close.toISOString(),
        actualUsd: 7,
        netFundingUsd: 10,
        attemptUsd: 6,
        estimateUsd: 6,
        reportedUsd: 0,
        attemptCount: 2,
      });
    } finally {
      cliEnv.VIBE_CLI_LOCALE = previousOperatorLocale;
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
    }
  });

  it("keeps the reported NanoGPT and Venice balances quiet during normal auto top-up dips", async () => {
    nanoGptBalance = 14.52;
    veniceBalance = 6.02;
    const bucketAt = new Date(Date.UTC(2031, 2, 4, 11));
    await db.insert(financeProviderSnapshots).values([
      {
        provider: FinanceSource.NANO_GPT,
        bucketAt,
        capturedAt: bucketAt,
        balanceUsd: nanoGptBalance,
        spendUsd: (nanoGptBalance / 8.7) * 7,
        elapsedHours: 1,
      },
      {
        provider: FinanceSource.VENICE,
        bucketAt,
        capturedAt: bucketAt,
        balanceUsd: veniceBalance,
        spendUsd: (veniceBalance / 23.8) * 7,
        elapsedHours: 1,
      },
    ]);

    expect((await ingest(IngestScope.BALANCES)).alerts).toHaveLength(0);
    expect(mails).toHaveLength(0);
  });

  it("uses separate NanoGPT and Venice auto top-up overrides", async () => {
    veniceBalance = 5.5;
    nanoGptBalance = 6.5;
    await db.insert(financeThresholds).values([
      { key: ThresholdKey.NANO_GPT_AUTO_TOP_UP_FLOOR_USD, value: 7 },
      { key: ThresholdKey.NANO_GPT_AUTO_TOP_UP_GRACE_HOURS, value: 0.25 },
      { key: ThresholdKey.VENICE_AUTO_TOP_UP_FLOOR_USD, value: 6 },
      { key: ThresholdKey.VENICE_AUTO_TOP_UP_GRACE_HOURS, value: 0.5 },
    ]);

    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([]);
    observedAt = new Date(NOW.getTime() + 16 * 60_000);
    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([
      expect.objectContaining({
        subject: FinanceSource.NANO_GPT,
        severity: AlertSeverity.CRITICAL,
        delivery: "sent",
      }),
    ]);
    observedAt = new Date(NOW.getTime() + 31 * 60_000);
    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([
      expect.objectContaining({
        subject: FinanceSource.NANO_GPT,
        delivery: "suppressed",
      }),
      expect.objectContaining({
        subject: FinanceSource.VENICE,
        severity: AlertSeverity.CRITICAL,
        delivery: "sent",
      }),
    ]);
  });

  it("claims one low balance crossing across concurrent ingests", async () => {
    nanoGptBalance = 4;
    expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([]);
    observedAt = new Date(NOW.getTime() + 61 * 60_000);
    const outcomes = await Promise.all([
      ingest(IngestScope.BALANCES),
      ingest(IngestScope.BALANCES),
    ]);
    const deliveries = outcomes.flatMap((outcome) =>
      outcome.alerts.map((alert) => alert.delivery),
    );
    expect(deliveries.toSorted()).toEqual(["sent", "suppressed"]);
    expect(mails).toHaveLength(1);
  });

  it("does not send low balance mail from a non-production instance", async () => {
    FinanceRepository.deps = {
      ...testDeps,
      isProduction: false,
      lowBalanceExtraRecipients: (): string[] => ["owner@example.com"],
    };
    try {
      nanoGptBalance = 0.74;
      expect((await ingest(IngestScope.BALANCES)).alerts).toEqual([]);
      observedAt = new Date(NOW.getTime() + 61 * 60_000);
      const data = await ingest(IngestScope.BALANCES);
      expect(data.alerts[0]).toMatchObject({
        type: FinanceAlertType.LOW_BALANCE,
        delivery: "skipped: no recipient (non-production instance)",
      });
      expect(mails).toHaveLength(0);
    } finally {
      FinanceRepository.deps = testDeps;
    }
  });

  it("sends balance-read failures and other critical alerts only to the standard recipients", async () => {
    FinanceRepository.deps = {
      ...testDeps,
      recipients: (): string[] => [...FINANCE_CONFIG.alertRecipients],
      lowBalanceExtraRecipients: (): string[] => ["owner@example.com"],
    };
    const stale = detectStaleReading({
      provider: FinanceSource.VENICE,
      providerLabel: "Venice",
      reason: "HTTP 500",
      lastOkAt: null,
      now: NOW,
    });
    if (!stale) {
      return expect.unreachable("Expected an alert for the missing balance");
    }

    const alerts = await FinanceRepository.raiseAlerts(
      [
        stale,
        {
          type: FinanceAlertType.BALANCE_DRAIN,
          severity: AlertSeverity.CRITICAL,
          subject: FinanceSource.OPENROUTER,
          dedupKey: "test-balance-drain",
          message: "OpenRouter spend rose above the hourly cap",
          metadata: {},
        },
        {
          type: FinanceAlertType.CANCELLATION_SPIKE,
          severity: AlertSeverity.CRITICAL,
          subject: "subscriptions",
          dedupKey: "test-cancellation-spike",
          message: "Subscription cancellations rose above the threshold",
          metadata: {},
        },
      ],
      DEFAULT_THRESHOLDS,
      false,
      NOW,
      undefined,
      logger,
      defaultLocale,
    );
    expect(alerts.map(({ delivery }) => delivery)).toEqual([
      "sent",
      "sent",
      "sent",
    ]);
    expect(mails.map(({ to }) => to)).toEqual([
      "hi@unbottled.ai",
      "thea@unbottled.ai",
      "hi@unbottled.ai",
      "thea@unbottled.ai",
      "hi@unbottled.ai",
      "thea@unbottled.ai",
    ]);
  });

  it("claims the same overdue Whop hold once across concurrent recovery triggers", async () => {
    FinanceRepository.deps = {
      ...testDeps,
      recipients: () => [...FINANCE_CONFIG.alertRecipients],
    };
    const candidate: Parameters<typeof FinanceRepository.raiseAlerts>[0][number] = {
      type: FinanceAlertType.CHECKOUT_STALL,
      severity: AlertSeverity.CRITICAL,
      subject: "payments",
      dedupKey: `whop-hold-overdue:fixture-${crypto.randomUUID()}`,
      message: "Whop card authorization was overdue",
      metadata: {
        holdOutcome: "outcome.voided",
        holdAmountMinor: 2000,
        holdCurrency: "USD",
        holdAgeMs: 8_520_000,
      },
    };
    const recover = () => FinanceRepository.raiseAlerts(
      [candidate], DEFAULT_THRESHOLDS, false, NOW, undefined, logger, defaultLocale,
    );
    const results = await Promise.all([recover(), recover()]);
    expect(results.flat().map(({ delivery }) => delivery).toSorted()).toEqual(["sent", "suppressed"]);
    expect(mails.map(({ to }) => to)).toEqual([...FINANCE_CONFIG.alertRecipients]);
    expect(mails.every(({ text }) => text.includes("No further action"))).toBe(true);
  });

  it("keeps a supplier receipt alert together through partial reconciliation", async () => {
    const dedupKey = `supplier-bank-gap:${crypto.randomUUID()}`;
    const candidate = {
      type: FinanceAlertType.SUPPLIER_BANK_GAP,
      severity: AlertSeverity.WARNING,
      subject: "Fixture supplier",
      dedupKey,
      message: "Three receipts await the bank",
      metadata: { oldest: "2026-12-10", receiptCount: 3, observedOn: "2026-12-18" },
    };
    await db.insert(financeAlerts).values({
      ...candidate,
      delivery: "sent",
      createdAt: new Date("2026-12-18T00:00:00Z"),
    });
    try {
      const updated = {
        ...candidate,
        message: "Two receipts await the bank",
        metadata: { oldest: "2026-12-12", receiptCount: 2, observedOn: "2026-12-19" },
      };
      const [continuing] = await FinanceRepository.raiseAlerts(
        [updated], DEFAULT_THRESHOLDS, false, new Date("2026-12-19T00:00:00Z"),
        undefined, logger, defaultLocale,
      );
      expect(continuing?.delivery).toBe("suppressed");
      const stored = await db.select().from(financeAlerts).where(eq(financeAlerts.dedupKey, dedupKey));
      expect(stored).toMatchObject([{ message: updated.message, metadata: updated.metadata }]);

      const [next] = await FinanceRepository.raiseAlerts(
        [{ ...candidate, metadata: { oldest: "2026-12-20", receiptCount: 1, observedOn: "2026-12-26" } }],
        DEFAULT_THRESHOLDS, true, new Date("2026-12-26T00:00:00Z"), undefined, logger, defaultLocale,
      );
      expect(next?.delivery).toBe("dry-run");
    } finally {
      await db.delete(financeAlerts).where(eq(financeAlerts.dedupKey, dedupKey));
    }
  });

  it("logs alerts under a stable title per type, severity, subject and ledger state", async () => {
    const infoTitles: string[] = [];
    const errorTitles: string[] = [];
    const alertLogger = {
      ...logger,
      info: (message: string): void => {
        infoTitles.push(message);
      },
      error: (message: string): void => {
        errorTitles.push(message);
      },
    };
    const delivered = await FinanceRepository.raiseAlerts(
      [
        balanceDrainTitleCandidate(
          "test-drain-title-a",
          "Spending $4.80/h is 6.2x the trailing average",
          true,
        ),
        balanceDrainTitleCandidate(
          "test-drain-title-b",
          "Spending $5.52/h is 10.9x the trailing average",
          true,
        ),
        balanceDrainTitleCandidate(
          "test-drain-title-c",
          "Spending $2.44/h is 59.6x the trailing average",
          false,
        ),
        {
          ...balanceDrainTitleCandidate(
            "test-drain-title-d",
            "Provider debits were $4.14",
            false,
          ),
          metadata: {
            spendBasis: "provider-api",
            ledgerExplained: false,
            ledgerAboveProvider: true,
            ledgerUnderRecorded: false,
          },
        },
      ],
      DEFAULT_THRESHOLDS,
      false,
      NOW,
      undefined,
      alertLogger,
      defaultLocale,
    );
    const infoAlerts = infoTitles.filter((title) =>
      title.startsWith("[Finance] ALERT"),
    );
    const errorAlerts = errorTitles.filter((title) =>
      title.startsWith("[Finance] ALERT"),
    );
    expect(infoAlerts).toHaveLength(2);
    expect(infoAlerts[0]).toBe(infoAlerts[1]);
    expect(infoAlerts[0]).toContain("(explained by ledger)");
    expect(errorAlerts).toHaveLength(2);
    expect(errorAlerts[0]).toContain("(unexplained)");
    expect(errorAlerts[1]).toContain("(ledger exceeds provider spend)");
    expect([...infoAlerts, ...errorAlerts].join(" ")).not.toContain("$");
    expect(delivered.map(({ delivery }) => delivery)).toEqual([
      "sent",
      "sent",
      "sent",
      "sent",
    ]);
    expect(mails).toHaveLength(4);
    const stored = await db
      .select({ delivery: financeAlerts.delivery })
      .from(financeAlerts)
      .where(eq(financeAlerts.dedupKey, "test-drain-title-a"));
    expect(stored).toEqual([{ delivery: "sent" }]);
  });

  it("keeps a delivered ModelsLab drain with unexplained spend in the error monitor", async () => {
    const alert = detectProviderAnomalies({
      provider: FinanceSource.MODELSLAB,
      providerLabel: "ModelsLab",
      spendBasis: "provider-api",
      spendDay: "2026-12-29",
      spendUsd: 4.9802,
      balanceUsd: 22.38404735,
      elapsedHours: 24,
      trailing: baselineAt(0.05),
      thresholds: DEFAULT_THRESHOLDS,
      ledgerUsage: {
        ...EMPTY_LEDGER_BREAKDOWN,
        upstreamCostUsd: 4.103859,
        estimatedUpstreamCostUsd: 4.103859,
        calls: 97,
        walletCount: 16,
      },
      t,
    }).find((candidate) => candidate.type === FinanceAlertType.BALANCE_DRAIN);
    if (!alert) {
      expect.unreachable("The closed day exceeded the drain threshold");
    }
    expect(alert).toMatchObject({
      severity: AlertSeverity.WARNING,
      metadata: {
        ledgerExplained: true,
        ledgerAction: "reconciled-provider-debit",
        unexplainedUsd: 0.88,
        timingUsd: 0,
      },
    });
    const info = mock<EndpointLogger["info"]>();
    const error = mock<EndpointLogger["error"]>();
    const delivered = await FinanceRepository.raiseAlerts(
      [alert],
      DEFAULT_THRESHOLDS,
      false,
      NOW,
      undefined,
      { ...logger, info, error },
      defaultLocale,
    );
    expect(delivered).toMatchObject([{ delivery: "sent" }]);
    expect(mails[0]?.text).toContain("Unexplained: $0.88.");
    expect(info.mock.calls.some(([message]) => message.startsWith("[Finance] ALERT"))).toBe(false);
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("(partially explained by ledger)"),
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          spendEvidence: expect.objectContaining({ unexplainedUsd: 0.88 }),
        }),
      }),
    );
  });

  it.each([
    { billedUsd: 6.55, critical: false, accepted: true, isObservation: true },
    { billedUsd: null, critical: false, accepted: true, isObservation: false },
    { billedUsd: 2, critical: true, accepted: true, isObservation: false },
    { billedUsd: 6.55, critical: false, accepted: false, isObservation: false },
  ])(
    "keeps a ledger-estimated drain in the error monitor when coverage or delivery is missing ($billedUsd, $accepted)",
    async ({ billedUsd, critical, accepted, isObservation }) => {
      if (!accepted) {
        FinanceRepository.deps = {
          ...testDeps,
          sendMail: async (): ReturnType<typeof testDeps.sendMail> => ({
            ok: false,
            detail: "SMTP test refusal",
          }),
        };
      }

      const infoTitles: string[] = [];
      const errorTitles: string[] = [];
      const dedupKey = "test-ledger-estimated-drain";
      const expectedTitle = `[Finance] ALERT ${FinanceAlertType.BALANCE_DRAIN} ${critical ? AlertSeverity.CRITICAL : AlertSeverity.WARNING}: ${FinanceSource.NANO_GPT} (ledger estimate)`;
      const [report] = await FinanceRepository.raiseAlerts(
        [
          {
            type: FinanceAlertType.BALANCE_DRAIN,
            severity: critical ? AlertSeverity.CRITICAL : AlertSeverity.WARNING,
            subject: FinanceSource.NANO_GPT,
            dedupKey,
            message: "NanoGPT usage increased above the trailing average",
            metadata: {
              spendBasis: "usage-ledger",
              spendUsd: 4.07,
              billedUsd,
              ledgerCalls: billedUsd === null ? null : 36,
            },
          },
        ],
        DEFAULT_THRESHOLDS,
        false,
        NOW,
        undefined,
        {
          ...logger,
          info: (message: string): void => {
            infoTitles.push(message);
          },
          error: (message: string): void => {
            errorTitles.push(message);
          },
        },
        defaultLocale,
      );
      expect(infoTitles).toEqual(isObservation ? [expectedTitle] : []);
      expect(errorTitles).toEqual(isObservation ? [] : [expectedTitle]);
      expect(report?.delivery).toStartWith(accepted ? "sent" : "failed:");
      const stored = await db
        .select({ delivery: financeAlerts.delivery })
        .from(financeAlerts)
        .where(eq(financeAlerts.dedupKey, dedupKey));
      expect(stored).toEqual([{ delivery: report?.delivery }]);
    },
  );

  it("keeps calendar-day alert subjects out of the error-log title and fingerprint", async () => {
    const error = mock<EndpointLogger["error"]>();
    await FinanceRepository.raiseAlerts(
      [
        {
          type: FinanceAlertType.REFUND_SPIKE,
          severity: AlertSeverity.WARNING,
          subject: "2026-12-04",
          dedupKey: "test-refund-day-1",
          message:
            "Refund spike on 2026-12-04: $45.00 refunded of $271.00 charged",
          metadata: { day: "2026-12-04", refundRatePct: 16.6 },
        },
        {
          type: FinanceAlertType.REFUND_SPIKE,
          severity: AlertSeverity.WARNING,
          subject: "2026-12-05",
          dedupKey: "test-refund-day-2",
          message:
            "Refund spike on 2026-12-05: $30.00 refunded of $200.00 charged",
          metadata: { day: "2026-12-05", refundRatePct: 15.0 },
        },
      ],
      DEFAULT_THRESHOLDS,
      false,
      NOW,
      undefined,
      { ...logger, error },
      defaultLocale,
    );
    const expectedTitle = `[Finance] ALERT ${FinanceAlertType.REFUND_SPIKE} ${AlertSeverity.WARNING}: daily`;
    expect(error).toHaveBeenCalledTimes(2);
    expect(error).toHaveBeenNthCalledWith(
      1,
      expectedTitle,
      expect.objectContaining({
        subject: "daily",
        refusalDetail: expect.objectContaining({ alertDay: "2026-12-04" }),
      }),
    );
    expect(error).toHaveBeenNthCalledWith(
      2,
      expectedTitle,
      expect.objectContaining({
        subject: "daily",
        refusalDetail: expect.objectContaining({ alertDay: "2026-12-05" }),
      }),
    );
  });

  it("uses the fixed ops inboxes as the standard recipients", () => {
    expect([...FINANCE_CONFIG.alertRecipients]).toEqual([
      "hi@unbottled.ai",
      "thea@unbottled.ai",
    ]);
  });

  // Regression 2026-11-18: Atlas dev + Hermes ran the finance crons on Stripe
  // TEST data (8 test subscriptions cancelled on 11-17) and mailed
  // "[finance] WARNING: Cancellation spike" to the ops inboxes as if from prod.
  it("non-production instances never run the crons or mail alerts", () => {
    expect(isFinanceProductionInstance).toBe(false);
    expect(defaultFinanceDeps.recipients()).toEqual([]);
    for (const task of financeTasks) {
      expect(task.enabled).toBe(false);
    }
  });
});

describe("detectStaleReading", () => {
  const now = new Date(Date.UTC(2031, 2, 4, 12));
  const base = {
    provider: FinanceSource.UNCENSORED_AI,
    providerLabel: "uncensored.ai",
    reason: "dashboard sign-in rejected (HTTP 400)",
    now,
  };

  it("stays quiet while the last good reading is recent", () => {
    expect(
      detectStaleReading({
        ...base,
        lastOkAt: new Date(now.getTime() - 90 * 60_000),
      }),
    ).toBeNull();
  });

  it("raises a critical alert once the reading is older than the window", () => {
    const alert = detectStaleReading({
      ...base,
      lastOkAt: new Date(now.getTime() - 3 * 3_600_000),
    });
    expect(alert?.severity).toBe(AlertSeverity.CRITICAL);
    expect(alert?.dedupKey).toBe(
      `stale-reading:${FinanceSource.UNCENSORED_AI}`,
    );
    expect(alert?.message).toContain("HTTP 400");
  });

  it("raises an alert when a provider never had a good reading", () => {
    expect(detectStaleReading({ ...base, lastOkAt: null })).not.toBeNull();
  });
});

describe("detectBalanceRunway", () => {
  const input = {
    provider: FinanceSource.UNCENSORED_AI,
    providerLabel: "UncensoredAI",
    minSpikeUsd: 2,
  };
  it("warns when the balance covers under six hours at the current burn", () => {
    const alert = detectBalanceRunway(
      { ...input, balanceUsd: 35.3, spendUsd: 9.35, elapsedHours: 1 },
      t,
    );
    expect(alert?.type).toBe(FinanceAlertType.LOW_BALANCE);
    expect(alert?.dedupKey).toBe(`low-balance:${FinanceSource.UNCENSORED_AI}:runway`);
  });
  it("goes critical under 1.5 hours with its own dedup key", () => {
    const alert = detectBalanceRunway(
      { ...input, balanceUsd: 8, spendUsd: 2, elapsedHours: 0.25 },
      t,
    );
    expect(alert?.severity).toBe(AlertSeverity.CRITICAL);
    expect(alert?.dedupKey).toBe(
      `low-balance:${FinanceSource.UNCENSORED_AI}:runway-critical`,
    );
    const warning = detectBalanceRunway(
      { ...input, balanceUsd: 25, spendUsd: 9, elapsedHours: 1 },
      t,
    );
    expect(warning?.severity).toBe(AlertSeverity.WARNING);
  });
  it("judges the hourly rate on a 15 minute window", () => {
    expect(
      detectBalanceRunway(
        { ...input, balanceUsd: 10, spendUsd: 1.5, elapsedHours: 0.25 },
        t,
      ),
    ).not.toBeNull();
  });
  it("still warns when missed runs stretch the window", () => {
    expect(
      detectBalanceRunway(
        { ...input, balanceUsd: 1, spendUsd: 3, elapsedHours: 5 },
        t,
      ),
    ).not.toBeNull();
  });
  it("reports the observed runway when the live balance is unavailable", () => {
    const alert = detectBalanceRunway(
      {
        ...input,
        balanceUsd: 11.85,
        spendUsd: 3.8,
        elapsedHours: 1,
        liveBalanceUnavailable: true,
      },
      t,
    );
    expect(alert?.metadata).toMatchObject({
      balanceUsd: 11.85,
      liveBalanceUnavailable: true,
    });
    expect(alert?.message).toContain("The latest balance could not be verified.");
  });
  it("stays quiet with a long runway, tiny spend or empty wallet", () => {
    expect(
      detectBalanceRunway({ ...input, balanceUsd: 100, spendUsd: 9, elapsedHours: 1 }, t),
    ).toBeNull();
    expect(
      detectBalanceRunway({ ...input, balanceUsd: 3, spendUsd: 1, elapsedHours: 1 }, t),
    ).toBeNull();
    expect(
      detectBalanceRunway({ ...input, balanceUsd: 0, spendUsd: 9, elapsedHours: 1 }, t),
    ).toBeNull();
  });
});
