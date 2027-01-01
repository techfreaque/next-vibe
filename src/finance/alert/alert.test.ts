import "server-only";

import { afterEach, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { JsonValue } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";

import { alertCases } from "@/messenger/alert-cases/db";
import { AlertKind, type AlertKindValue } from "@/messenger/alert-cases/enum";
import { scopedTranslation as casesTranslation } from "@/messenger/alert-cases/i18n";
import { alertComposer } from "@/messenger/alert-cases/kinds";
import type { AlertReport } from "@/messenger/alert-cases/report";
import { AlertCasesRepository } from "@/messenger/alert-cases/repository";
import type {
  PlatformMailInput,
  PlatformMailResult,
} from "@/messenger/system-mailbox/platform-send";

import { financeProviderSnapshots } from "../db";
import { AlertSeverity, FinanceAlertType, FinanceSource } from "../enum";
import type { AlertCandidate } from "../logic";
import type { FinanceAlertFacts } from "./facts";
import { financeSignals } from "./signal";
import { lowBalanceLimit } from "./state";

const LOCALES: readonly CountryLanguage[] = [
  defaultLocale,
  "de-DE",
  "pl-PL",
  "es-ES",
  "fr-FR",
  "it-IT",
  "sk-SK",
  "hi-IN",
  "id-ID",
  "pt-BR",
];

const finding = (
  type: AlertCandidate["type"],
  subject: string,
  metadata: AlertCandidate["metadata"],
  dedupKey = `${type}:${subject}`,
  severity: AlertCandidate["severity"] = AlertSeverity.WARNING,
): AlertCandidate => ({
  type,
  subject,
  dedupKey,
  metadata,
  severity,
  message: "",
});

const gap = (model: string, providerUsd: number): AlertCandidate =>
  finding(
    FinanceAlertType.BILLING_GAP,
    `OpenRouter ${model}`,
    {
      provider: FinanceSource.OPENROUTER,
      model,
      day: "2026-12-20",
      providerUsd,
      ledgerUsd: 0,
    },
    `billing-gap:${model}`,
  );

const coveredDrain = {
  spendBasis: "usage-ledger",
  spendUsd: 3.25,
  billedUsd: 5.1,
  perHourUsd: 3.3,
  trailingAvgHourlyUsd: 0.93,
  ledgerCalls: 80,
  ledgerWallets: 12,
  topWalletSharePct: 54.68,
  balanceUsd: 24.12,
  elapsedHours: 0.98,
};

/** One finding of every case the two reports can show. */
const FINDINGS: Record<string, AlertCandidate> = {
  low: finding(FinanceAlertType.LOW_BALANCE, FinanceSource.MODELSLAB, {
    balanceUsd: 19.89,
    perHourUsd: 4.32,
    runwayHours: 4.6,
  }),
  lowCredits: finding(
    FinanceAlertType.LOW_BALANCE,
    FinanceSource.UNCENSORED_AI,
    { balanceCredits: 136, balanceUsd: 6.8, unassignedUsd: 50 },
  ),
  unreadable: finding(
    FinanceAlertType.LOW_BALANCE,
    FinanceSource.VENICE,
    { reason: "HTTP 500" },
    "stale-reading:venice",
  ),
  hosts: finding(FinanceAlertType.LOW_BALANCE, FinanceSource.OPENROUTER, {
    emptyHosts: "host-a, host-b",
    emptyHostPrices: "$0.10",
  }),
  covered: finding(
    FinanceAlertType.BALANCE_DRAIN,
    FinanceSource.VENICE,
    coveredDrain,
  ),
  loss: finding(FinanceAlertType.BALANCE_DRAIN, FinanceSource.NANO_GPT, {
    ...coveredDrain,
    spendUsd: 3.66,
    billedUsd: 3.5,
  }),
  unexplained: finding(FinanceAlertType.SPEND_SPIKE, FinanceSource.OPENROUTER, {
    spendBasis: "provider-api",
    spendUsd: 90,
    elapsedHours: 1,
    perHourUsd: 90,
  }),
  billingGap: gap("deepseek-v4-pro", 0.14),
  refunds: finding(FinanceAlertType.REFUND_SPIKE, "2026-12-04", {
    day: "2026-12-04",
    refundRatePct: 16.6,
    customerRefundsUsd: 45,
    grossRevenueUsd: 271,
  }),
  disputes: finding(FinanceAlertType.DISPUTE_SPIKE, "2026-12-04", {
    day: "2026-12-04",
    disputeCount: 2,
    disputesUsd: 40,
  }),
  cancellations: finding(FinanceAlertType.CANCELLATION_SPIKE, "2026-12-04", {
    day: "2026-12-04",
    cancellationCount: 9,
    trailingAvg: 2,
  }),
  supplier: finding(FinanceAlertType.SUPPLIER_BANK_GAP, "Fixture supplier", {
    oldest: "2026-12-10",
    receiptCount: 3,
  }),
  checkout: finding(FinanceAlertType.CHECKOUT_STALL, "card", {
    buyersStarted: 12,
    baselineConversion: 0.4,
    hoursSinceLastPaid: 7,
    bankDeclines: 3,
    lastPaidAt: "2026-12-04T10:00:00.000Z",
  }),
  dayMargin: finding(FinanceAlertType.THIN_MARGIN, "2026-12-04", {
    day: "2026-12-04",
    coverageMarginPct: 12,
    coverageMarginUsd: 9,
    upstreamCostUsd: 70,
    coverageUsd: 79,
  }),
};

const MARGIN: FinanceAlertFacts = {
  about: "margin",
  day: "2026-12-30",
  below: [
    {
      name: "Fixture model",
      cause: "paidPrice",
      netMargin: 0.12,
      costUsd: 4,
      earnedUsd: 5,
      missingUsd: 1.2,
    },
  ],
  gaps: [],
};

const compose = async (
  kind: typeof AlertKindValue,
  facts: JsonValue,
  locale = defaultLocale,
  solvedAt: Date | null = null,
): Promise<AlertReport> => {
  const report = await (await alertComposer(kind)).compose(facts, {
    caseId: crypto.randomUUID(),
    logger: createEndpointLogger(false, locale),
    locale,
    appUrl: "https://example.com",
    openedAt: new Date("2026-12-31T10:00:00Z"),
    solvedAt,
  });
  return report ?? expect.unreachable("The facts no longer fit the schema");
};

beforeAll(async () => {
  await pgliteReady;
});

describe("finance and provider reports", () => {
  it.each(Object.keys(FINDINGS))(
    "says what %s means and what to do, in every language",
    async (name) => {
      const [found] = financeSignals([FINDINGS[name]]);
      const { kind, facts } = found.signal;
      for (const locale of LOCALES) {
        const report = await compose(kind, facts, locale);
        const text = JSON.stringify(report);
        expect(text).not.toMatch(/\{\{|undefined|NaN|cases\.|steps\./);
        expect(report.subject).not.toBe("");
        expect(report.cause.text).not.toBe("");
        expect(report.ifNothing).not.toBe("");
        expect(report.steps.length).toBeGreaterThan(0);
        expect(report.steps.length).toBeLessThanOrEqual(3);
        for (const { command, link } of report.steps) {
          expect(command ?? link?.href).toBeTruthy();
        }
      }
      const end = await compose(kind, facts, defaultLocale, new Date());
      expect(end.steps).toEqual([]);
      expect(JSON.stringify(end)).not.toMatch(/\{\{|undefined|NaN/);
    },
    30_000,
  );

  it("names the model below the margin we need", async () => {
    const report = await compose(AlertKind.FINANCE, MARGIN);
    expect(report.subject).toContain("Fixture model");
    expect(report.steps[0]?.command).toBe("vibe update-model-prices");
  });

  it("keeps a single refund in the app, and mails about several", async () => {
    const { appOnly } = await alertComposer(AlertKind.FINANCE);
    const day = (refunded: number): JsonValue => {
      const [{ signal }] = financeSignals([
        finding(FinanceAlertType.REFUND_SPIKE, "2026-12-04", {
          day: "2026-12-04",
          refundRatePct: 50,
          cohortPaidCount: refunded * 2,
          cohortRefundedCount: refunded,
        }),
      ]);
      return signal.facts;
    };
    expect(appOnly(day(1))).toBe(true);
    expect(appOnly(day(2))).toBe(false);
  });

  it("puts all models of one provider and one day into one case", async () => {
    const signals = financeSignals([gap("model-a", 0.1), gap("model-b", 0.4)]);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.signal.causes).toEqual(["model-a", "model-b"]);
    const report = await compose(AlertKind.FINANCE, signals[0].signal.facts);
    expect(report.tables?.[0]?.rows).toHaveLength(2);
  });

  it("keeps a low balance and a spending rise apart, and the worse finding wins", () => {
    const signals = financeSignals([
      FINDINGS.covered,
      finding(
        FinanceAlertType.SPEND_SPIKE,
        FinanceSource.VENICE,
        { ...coveredDrain, billedUsd: 1 },
      ),
      finding(FinanceAlertType.LOW_BALANCE, FinanceSource.VENICE, {
        balanceUsd: 3,
      }),
    ]);
    expect(signals.map(({ signal }) => [signal.key, signal.severity])).toEqual([
      [`spend:${FinanceSource.VENICE}`, 2],
      [`balance:${FinanceSource.VENICE}`, 1],
    ]);
  });
});

/** Hourly readings of the last 8 days, as the balance task stores them. */
async function seedReadings(
  provider: typeof FinanceSource.MOJEEK | typeof FinanceSource.GAB,
  reading: (hoursAgo: number) => Partial<
    typeof financeProviderSnapshots.$inferInsert
  >,
): Promise<void> {
  const hour = Math.floor(Date.now() / 3_600_000) * 3_600_000;
  await db.delete(financeProviderSnapshots).where(
    eq(financeProviderSnapshots.provider, provider),
  );
  await db.insert(financeProviderSnapshots).values(
    Array.from({ length: 180 }, (_entry, hoursAgo) => {
      const at = new Date(hour - hoursAgo * 3_600_000);
      return { provider, bucketAt: at, capturedAt: at, ...reading(hoursAgo) };
    }),
  );
}

describe("a wallet that is low", () => {
  afterEach(async () => {
    await db
      .delete(financeProviderSnapshots)
      .where(
        inArray(financeProviderSnapshots.provider, [
          FinanceSource.MOJEEK,
          FinanceSource.GAB,
        ]),
      );
  });

  // Production, 2027-01-01: "Mojeek is empty in 33 days: 4.6 credits left.
  // Top up $20, lasts about 7 days."
  it("counts the days that are left, in dollars", async () => {
    await seedReadings(FinanceSource.MOJEEK, () => ({
      balanceUsd: 4.62,
      balanceNative: 4.62,
      unit: "usd",
      spendUsd: 0.13 / 24,
      elapsedHours: 1,
    }));
    const limit = await lowBalanceLimit(FinanceSource.MOJEEK, { amount: 5 });
    expect(limit.byUse).toBe(true);
    expect(limit.warning).toBeCloseTo(0.39);
    const stored = {
      provider: FinanceSource.MOJEEK,
      item: {
        ...finding(FinanceAlertType.LOW_BALANCE, FinanceSource.MOJEEK, {
          balanceCredits: 4.62,
          thresholdCredits: 5,
        }),
      },
    };
    const report = await compose(AlertKind.PROVIDER, stored);
    expect(report.summary).toBe(
      "Mojeek has $4.62 left and uses $0.13 a day. That lasts 36 days.",
    );
    expect(report.steps[0]).toMatchObject({
      title: "Top up $20.00 at Mojeek",
      effect: expect.stringContaining("lasts about 189 days"),
    });
    expect(JSON.stringify(report)).not.toMatch(/No model stops|4.6 credits/);
    const composer = await alertComposer(AlertKind.PROVIDER);
    const now = new Date();
    const seen = new Date(now.getTime() - 60 * 60_000);
    expect(await composer.isOver(stored, seen, now)).toBe(true);
  });

  it("counts a wallet without dollars in credits, by what it lost", async () => {
    await seedReadings(FinanceSource.GAB, (hoursAgo) => ({
      balanceUsd: null,
      balanceNative: 40 + hoursAgo,
      unit: "credits",
      // Our estimate is far off for such a wallet.
      spendNative: 20,
    }));
    const report = await compose(AlertKind.PROVIDER, {
      provider: FinanceSource.GAB,
      item: {
        ...finding(FinanceAlertType.LOW_BALANCE, FinanceSource.GAB, {
          balanceCredits: 40,
          thresholdCredits: 72,
        }),
      },
    });
    expect(report.summary).toContain("40 credits left");
    expect(report.summary).toContain("lasts 40 hours");
    expect(report.steps[0]?.title).not.toContain("$");
  });
});

describe("spending that our users paid for", () => {
  const { t } = casesTranslation.scopedT(defaultLocale);
  const logger = createEndpointLogger(false, defaultLocale);
  const realDeps = AlertCasesRepository.deps;
  const [covered] = financeSignals([FINDINGS.covered]);
  afterEach(async () => {
    AlertCasesRepository.deps = realDeps;
    await db
      .delete(alertCases)
      .where(eq(alertCases.caseKey, covered.signal.key));
  });

  it("shows in the app and mails only when it turns into a loss", async () => {
    const send = mock(
      async (mail: PlatformMailInput): Promise<PlatformMailResult> => ({
        ok: mail.subject !== "",
        detail: "sent",
        messageId: "<fixture@test>",
      }),
    );
    AlertCasesRepository.deps = { mails: () => true, send };
    // The check also sends what other tests left unsent in this database.
    const mails = (): PlatformMailInput[] =>
      send.mock.calls
        .map(([mail]) => mail)
        .filter(({ subject }) => subject.includes("Venice"));
    expect(await AlertCasesRepository.raise(covered.signal, logger)).toBe(
      "shown",
    );
    await AlertCasesRepository.check(logger, t);
    expect(mails()).toEqual([]);
    const list = await AlertCasesRepository.list(
      { kind: AlertKind.PROVIDER, limit: 50 },
      defaultLocale,
      logger,
      t,
    );
    expect(
      list.success &&
        list.data.cases.some(({ subject }) => subject.includes("covered")),
    ).toBe(true);

    // Free credits are no income.
    const [loss] = financeSignals([
      finding(FinanceAlertType.BALANCE_DRAIN, FinanceSource.VENICE, {
        ...coveredDrain,
        spendUsd: 11.4,
        billedUsd: 18.39,
        packCreditsUsd: 0,
        freeCreditsUsd: 18.39,
      }),
    ]);
    expect(await AlertCasesRepository.raise(loss.signal, logger)).toBe(
      "mailed",
    );
    expect(mails()[0]?.subject).toContain("$11.40 lost");
    expect(mails()[0]?.text).toContain("ran on free credits");
    // Who got a mail about it also hears that it is over.
    await AlertCasesRepository.check(
      logger,
      t,
      new Date(Date.now() + 4 * 3_600_000),
    );
    expect(mails()).toHaveLength(2);
  });
});
