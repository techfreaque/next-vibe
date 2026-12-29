import { render } from "@react-email/render";
import { expect, it } from "bun:test";

import { HoldOutcome, HoldReason } from "@/payment/risk/hold-review/enum";
import { PAID_NET_CASH_PER_CREDIT_USD } from "@/vibe/agent/models/pricing/provider-margin";

import { composeFinanceAlertMail } from "./alert-mail";
import { AlertSeverity, FinanceAlertType, FinanceAlertTypeDB, FinanceSource } from "./enum";
import { scopedTranslation } from "./i18n";
import { detectBalanceRunway, detectEmptyHostAccounts } from "./logic";
import { evaluateMargins } from "./margin-guard/logic";
import { buildMarginGuardMail } from "./margin-guard/mail";

it("renders each finance alert from named evidence without dumping its metadata", async () => {
  for (const type of FinanceAlertTypeDB) {
    const mail = composeFinanceAlertMail({
      type,
      subject: FinanceSource.NANO_GPT,
      severity: AlertSeverity.WARNING,
      dedupKey: `test:${type}`,
      message: "private application detail",
      metadata: {
        privateField: "private application detail",
        balanceUsd: 12.48,
        checkoutsStarted: 5,
        coverageMarginPct: -20,
        spendUsd: 27,
        cancellationCount: 6,
        trailingAvg: 0.29,
        disputeCount: 3,
        refundRatePct: 12,
        upstreamCostUsd: 20,
      },
    }, "en-US");
    expect(mail.subject.startsWith("[finance]")).toBe(true);
    expect(mail.text).toContain("What to do");
    if (type === FinanceAlertType.CANCELLATION_SPIKE) {
      expect(mail.subject).toContain("Paid subscription exit spike");
      expect(mail.subject).toContain("Paid subscriptions ended 6");
      expect(mail.text).toContain("0.29");
      expect(mail.text).toContain("failed renewals and expired prepaid terms");
    }
    expect(mail.text).not.toContain("private application detail");
    expect(mail.text).not.toContain("privateField");
    expect(await render(mail.jsx)).not.toContain("private application detail");
  }
});

it("says that the router's own host accounts are empty, not ours", () => {
  const alert = detectEmptyHostAccounts(FinanceSource.OPEN_UNCENSORED, "OpenUncensored", [
    { model: "fixture", hosts: ["cheap"], was: { input: 0.39, output: 1.32 }, now: { host: "dear", input: 1, output: 2 } },
  ]);
  if (!alert) {
    expect.unreachable("an empty host raises an alert");
  }
  const { text } = composeFinanceAlertMail(alert, "en-US");
  expect(text).toContain("fixture $0.39/$1.32 → $1.00/$2.00 (dear)");
  expect(text).toContain("write to OpenUncensored");
  expect(text).not.toContain("top up");
  expect(detectEmptyHostAccounts(FinanceSource.OPEN_UNCENSORED, "OpenUncensored", [])).toBeNull();
});

it("routes overdue Whop holds through the decided-payment mail", () => {
  const mail = composeFinanceAlertMail({
    type: FinanceAlertType.CHECKOUT_STALL,
    subject: "payments",
    severity: AlertSeverity.CRITICAL,
    dedupKey: "whop-hold-overdue:pay_example",
    message: "prior overdue warning",
    metadata: {
      holdOutcome: HoldOutcome.VOIDED,
      holdReason: HoldReason.CHECKOUT_POLICY,
      holdAmountMinor: 2000,
      holdCurrency: "USD",
      holdRiskScore: 91,
      holdAgeMs: 8_520_000,
      paymentId: "pay_example",
    },
  }, "en-US");
  expect(mail.subject).toContain("Voided, nothing charged");
  expect(mail.text).toContain("No further action");
  expect(mail.text).not.toContain("pay_example");
  expect(mail.text).not.toContain("prior overdue warning");
});

it("renders the same debit split in the mail for every supported language", async () => {
  for (const locale of ["en-US", "de-DE", "pl-PL", "fr-FR", "it-IT", "sk-SK", "hi-IN", "pt-BR", "id-ID", "es-ES"] as const) {
    const mail = composeFinanceAlertMail({
      type: FinanceAlertType.BALANCE_DRAIN,
      subject: FinanceSource.VENICE,
      severity: AlertSeverity.CRITICAL,
      dedupKey: "test:drain",
      message: "",
      metadata: {
        spendBasis: "provider-api",
        spendUsd: 8,
        explainedUsd: 4,
        unexplainedUsd: 3,
        timingUsd: 1,
        ledgerAvailable: true,
        sharedKey: true,
      },
    }, locale);
    const money = new Intl.NumberFormat(locale, { style: "currency", currency: "USD" });
    expect(mail.text).toContain(money.format(3));
    expect(mail.text).toContain(money.format(4));
    expect(mail.text).toContain(money.format(1));
    expect(mail.text).not.toContain("{{");
    expect(await render(mail.jsx)).toContain(money.format(3));
  }
});

it.each([
  {
    balanceUsd: 30.50,
    autoTopUp: { triggerUsd: 25, failed: false },
    action: null,
  },
  {
    balanceUsd: 24.50,
    autoTopUp: { triggerUsd: 25, failed: false },
    action: "The balance is below the $25.00 automatic top-up trigger.",
  },
  {
    balanceUsd: 30.50,
    autoTopUp: { triggerUsd: 25, failed: true },
    action: "The last automatic top-up failed.",
  },
  {
    balanceUsd: 30.50,
    autoTopUp: undefined,
    action: "Top up or identify the traffic that is using the balance.",
  },
])("renders the runway action for $autoTopUp at $balanceUsd", async ({
  balanceUsd,
  autoTopUp,
  action,
}) => {
  const { t } = scopedTranslation.scopedT("en-US");
  const alert = detectBalanceRunway(
    {
      provider: FinanceSource.OPEN_UNCENSORED,
      providerLabel: "OpenUncensored",
      balanceUsd,
      autoTopUp,
      spendUsd: 1.41,
      elapsedHours: 0.25,
      minSpikeUsd: 2,
    },
    t,
  );
  if (action === null) {
    expect(alert).toBeNull();
    return;
  }
  if (!alert) {
    expect(alert).not.toBeNull();
    return;
  }
  const mail = composeFinanceAlertMail(alert, "en-US");
  expect(alert.message).toContain(action);
  expect(mail.text).toContain(action);
  expect(await render(mail.jsx)).toContain(action);
});

it("identifies which costs pushed the provider over the margin floor in the mail", async () => {
  const providers = [{
    label: "uncensored.ai",
    walletHours: 24,
    walletCashFactor: 1,
    walletUsd: 45.9,
    ledgerCostUsd: 43.3,
    absorbedCostUsd: 0.65,
    ownerUsageUsd: 0.65,
    credits: 64.4591 / PAID_NET_CASH_PER_CREDIT_USD,
  }];
  const { below } = evaluateMargins({ providers, models: [] });
  const mail = buildMarginGuardMail({
    from: new Date("2026-12-27T00:00:00Z"),
    to: new Date("2026-12-28T00:00:00Z"),
    below,
    providers,
    models: [],
    cutOffCarried: [],
    listPriceGaps: [],
  }, "en-US", "https://example.test");
  expect(mail.text).toContain("Unexplained wallet debits");
  expect(mail.text).toContain("$1.95");
  expect(mail.text).toContain("Of which owner usage: $0.65");
  expect(await render(mail.jsx)).toContain("Unexplained wallet debits");
});

it("names model, host and both costs when only the list price is wrong", () => {
  const mail = buildMarginGuardMail({
    from: new Date("2026-12-27T00:00:00Z"),
    to: new Date("2026-12-28T00:00:00Z"),
    below: [],
    providers: [],
    models: [],
    cutOffCarried: [],
    listPriceGaps: [{
      modelId: "kimi-k3",
      apiProvider: "openrouter",
      host: "Particle AI",
      answers: 4,
      billedUsd: 0.17,
      carriedUsd: 0.1,
    }],
  }, "en-US", "https://example.test");
  expect(mail.subject).toBe("[unbottled] Hosts billing above our list price: 1");
  for (const part of ["Kimi K3", "Particle AI", "$0.07", "$0.17", "$0.10"]) {
    expect(mail.text).toContain(part);
  }
  expect(mail.text).not.toContain("What pushed margin below target");
});
